// JOONG 미니게임 온라인 중계 서버 (Cloudflare Worker + Durable Object)
// 방마다 Durable Object 하나가 WebSocket 허브가 된다. 프로토콜 문서는 server/README.md 참고.
//   /room/<CODE>         : 증강 윷놀이가 쓰던 옛 경로 (= /room/yut/<CODE>)
//   /room/<game>/<CODE>  : 게임마다 방 이름이 겹치지 않는 경로
// 게임 규칙은 방장 브라우저가 처리하고, 서버는 메시지만 전달한다.
//   방장  → 서버: {to:'*'|cid, d}  (전체 또는 한 명에게), {kick:cid}
//   손님  → 서버: 아무 JSON       → 방장에게 {t:'from', cid, d}
//   서버  → 방장: {t:'welcome', clients}, {t:'left', cid}, {t:'taken'}
//   서버  → 손님: {t:'joined'}, {t:'nohost'}, {t:'hostgone'}, {t:'hostback'}
// 방장 없는 저장형 방(role=peer): 서버가 리더 한 명을 정하고, 리더가 보낸 상태를 DO 저장소에 보관한다.
//   peer → 서버: {to:'*'|cid, d}, {save:<JSON>} (리더만)
//   서버 → peer: {t:'hello', you, leader, peers, state, rev, savedAt, now}, {t:'peers', peers, leader},
//               {t:'from', cid, d}, {t:'saved', rev, savedAt}, {t:'noroom'}, {t:'full'}, {t:'error', why}

const LEGACY_RE = /^\/room\/([A-Z0-9]{4,8})$/;
const GAME_RE = /^\/room\/([a-z0-9][a-z0-9-]{0,23})\/([A-Z0-9]{4,12})$/;
const LEGACY_GAME = 'yut'; // 옛 경로 /room/<CODE> 는 이 게임의 방이다

// 경로 → Durable Object 이름. 윷놀이는 옛 이름(코드 그대로)을 유지해 기존 방과 섞이지 않게 한다.
function roomName(pathname) {
  let m = pathname.match(LEGACY_RE);
  if (m) return m[1];
  m = pathname.match(GAME_RE);
  if (!m) return null;
  return m[1] === LEGACY_GAME ? m[2] : m[1] + ':' + m[2];
}
const CID_RE = /^[a-z0-9]{4,24}$/i;
const MAX_MSG = 256 * 1024;
const MAX_STATE = 100 * 1024;        // peer 방 저장 상태 최대 크기(JSON 문자열 기준)
const MAX_PEERS = 16;
const ROOM_TTL = 30 * 24 * 3600 * 1000; // 아무도 안 들어오면 30일 뒤 저장 상태 삭제

function originAllowed(req, env) {
  const origin = req.headers.get('Origin');
  if (!origin) return true; // 브라우저가 아닌 도구
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (list.includes(origin)) return true;
  try {
    const u = new URL(origin);
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return true;
  } catch (e) {}
  return false;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/health') return new Response('ok');
    const name = roomName(url.pathname);
    if (!name) return new Response('joong relay', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    if (!originAllowed(req, env)) return new Response('origin not allowed', { status: 403 });
    const stub = env.ROOMS.get(env.ROOMS.idFromName(name));
    return stub.fetch(req);
  }
};

export class Room {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    // 'ping' 에는 DO를 깨우지 않고 바로 'pong'으로 답한다
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  tags(ws) { try { return this.ctx.getTags(ws); } catch (e) { return []; } }
  cidOf(ws) { const t = this.tags(ws).find(x => x.startsWith('c:')); return t ? t.slice(2) : null; }
  hosts(except) { return this.ctx.getWebSockets('host').filter(w => w !== except); }
  clients(except) { return this.ctx.getWebSockets('client').filter(w => w !== except); }
  clientsByCid(cid, except) { return this.ctx.getWebSockets('c:' + cid).filter(w => w !== except && this.tags(w).includes('client')); }
  send(ws, obj) { try { ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); } catch (e) {} }
  shut(ws, code, why) { try { ws.close(code, why); } catch (e) {} }

  // ---------- peer 방 (방장 없음, 서버 저장) ----------
  peers(except) { return this.ctx.getWebSockets('peer').filter(w => w !== except); }
  joinedAt(ws) { try { return (ws.deserializeAttachment() || {}).j || 0; } catch (e) { return 0; } }
  // 리더 = 접속 중인 peer 가운데 가장 먼저 붙은 사람
  leaderWs(except) {
    let best = null;
    for (const w of this.peers(except)) if (!best || this.joinedAt(w) < this.joinedAt(best)) best = w;
    return best;
  }
  peerInfo(except) {
    const list = this.peers(except).sort((a, b) => this.joinedAt(a) - this.joinedAt(b));
    const lead = list[0];
    return { peers: list.map(w => this.cidOf(w)), leader: lead ? this.cidOf(lead) : null };
  }
  async touch() { await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL); }

  async acceptPeer(server, cid, create) {
    const saved = await this.ctx.storage.get('peerState');
    const others = this.peers().filter(w => this.cidOf(w) !== cid);
    const reject = (t, code) => {
      this.ctx.acceptWebSocket(server, ['reject']);
      this.send(server, { t });
      this.shut(server, code, t);
    };
    if (!saved && !others.length && !create) return reject('noroom', 4004);
    if (others.length >= MAX_PEERS) return reject('full', 4003);
    for (const w of this.peers()) if (this.cidOf(w) === cid) this.shut(w, 4000, 'replaced');
    this.ctx.acceptWebSocket(server, ['peer', 'c:' + cid]);
    this.seq = Math.max((this.seq || 0) + 1, Date.now() * 1000);
    server.serializeAttachment({ j: this.seq });
    const info = this.peerInfo();
    this.send(server, {
      t: 'hello', you: cid, leader: info.leader, peers: info.peers,
      state: saved ? saved.state : null, rev: saved ? saved.rev : 0, savedAt: saved ? saved.savedAt : 0, now: Date.now(),
    });
    for (const w of this.peers(server)) this.send(w, { t: 'peers', ...info });
    await this.touch();
  }

  async peerMessage(ws, m) {
    const cid = this.cidOf(ws);
    if (m && 'save' in m) {
      if (this.leaderWs() !== ws) return; // 리더가 아니면 무시
      const json = JSON.stringify(m.save);
      if (json === undefined || json.length > MAX_STATE) { this.send(ws, { t: 'error', why: 'too_big' }); return; }
      const prev = await this.ctx.storage.get('peerState');
      const rec = { state: m.save, rev: (prev ? prev.rev : 0) + 1, savedAt: Date.now() };
      await this.ctx.storage.put('peerState', rec);
      await this.touch();
      this.send(ws, { t: 'saved', rev: rec.rev, savedAt: rec.savedAt });
      return;
    }
    if (!m || m.d === undefined) return;
    const out = { t: 'from', cid, d: m.d };
    const targets = m.to === '*' ? this.peers(ws) : this.peers(ws).filter(w => this.cidOf(w) === String(m.to));
    for (const w of targets) this.send(w, out);
  }

  peerGone(ws) {
    if (!this.peers(ws).length) return;
    const info = this.peerInfo(ws);
    for (const w of this.peers(ws)) this.send(w, { t: 'peers', ...info });
  }

  async alarm() {
    // 마지막 활동 뒤 30일 동안 아무도 없으면 저장 상태를 지운다. 누가 접속해 있으면 미룬다.
    if (this.peers().length) { await this.touch(); return; }
    await this.ctx.storage.deleteAll();
  }

  async fetch(req) {
    const url = new URL(req.url);
    const role = url.searchParams.get('role');
    const cid = url.searchParams.get('cid') || '';
    if (!CID_RE.test(cid) || (role !== 'host' && role !== 'client' && role !== 'peer')) return new Response('bad request', { status: 400 });

    const [client, server] = Object.values(new WebSocketPair());

    if (role === 'peer') {
      await this.acceptPeer(server, cid, url.searchParams.get('create') === '1');
      return new Response(null, { status: 101, webSocket: client });
    }

    if (role === 'host') {
      const others = this.hosts().filter(w => this.cidOf(w) !== cid);
      if (others.length) {
        // 이미 다른 사람이 연 방 코드
        this.ctx.acceptWebSocket(server, ['reject']);
        this.send(server, { t: 'taken' });
        this.shut(server, 4001, 'taken');
        return new Response(null, { status: 101, webSocket: client });
      }
      for (const w of this.hosts()) this.shut(w, 4000, 'replaced'); // 같은 방장이 다시 연결
      this.ctx.acceptWebSocket(server, ['host', 'c:' + cid]);
      this.send(server, { t: 'welcome', clients: this.clients().map(w => this.cidOf(w)) });
      for (const w of this.clients()) this.send(w, { t: 'hostback' });
    } else {
      if (!this.hosts().length) {
        this.ctx.acceptWebSocket(server, ['reject']);
        this.send(server, { t: 'nohost' });
        this.shut(server, 4004, 'nohost');
        return new Response(null, { status: 101, webSocket: client });
      }
      this.ctx.acceptWebSocket(server, ['client', 'c:' + cid]);
      for (const w of this.clientsByCid(cid, server)) this.shut(w, 4000, 'replaced');
      this.send(server, { t: 'joined' });
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    const tags = this.tags(ws);
    let m;
    try { m = JSON.parse(msg); } catch (e) { return; }
    if (tags.includes('peer')) return this.peerMessage(ws, m);
    if (tags.includes('host')) {
      if (m && typeof m.kick === 'string') {
        for (const w of this.clientsByCid(m.kick)) this.shut(w, 4002, 'kicked');
        return;
      }
      if (!m || m.d === undefined) return;
      const out = JSON.stringify(m.d);
      const targets = m.to === '*' ? this.clients() : this.clientsByCid(String(m.to));
      for (const w of targets) this.send(w, out);
    } else if (tags.includes('client')) {
      const cid = this.cidOf(ws);
      for (const h of this.hosts()) this.send(h, { t: 'from', cid, d: m });
    }
  }

  webSocketClose(ws, code, reason) { this.gone(ws); this.shut(ws, 1000, 'bye'); }
  webSocketError(ws) { this.gone(ws); }

  gone(ws) {
    const tags = this.tags(ws);
    if (tags.includes('peer')) return this.peerGone(ws);
    if (tags.includes('host')) {
      if (!this.hosts(ws).length) for (const w of this.clients()) this.send(w, { t: 'hostgone' });
    } else if (tags.includes('client')) {
      const cid = this.cidOf(ws);
      if (this.clientsByCid(cid, ws).length) return; // 같은 사람이 새로 연결됨
      for (const h of this.hosts()) this.send(h, { t: 'left', cid });
    }
  }
}
