/* 덩굴 너머 · 화면·소리·네트워크 (M1.5 버섯 농장 + 턴제) */
'use strict';
const R = RULES, fmt = R.fmt;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } }, del(k) { try { localStorage.removeItem(k) } catch (e) { } } };
const now = () => Date.now();

/* ---------- 그림 ---------- */
const ASSET = '../../assets/furry/', CH = '../chars/', OWN = ['meril', 'annaeyang', 'luna'];
const FULL = id => (OWN.includes(id) ? CH : ASSET) + 'full/' + id + '.webp';
const FACE = id => (OWN.includes(id) ? CH : ASSET) + 'face/' + id + '.webp';
const IMG = {};
function pic(src) { if (!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i } return IMG[src] }
[...R.HERO_IDS, ...Object.keys(R.FOES)].forEach(id => pic(FULL(id)));
const HERO_H = { hipsel: 330, hanato: 300, luna: 320, annaeyang: 310, meril: 300 };
const FOE_H = { ghost: 190, willow: 260, spider: 190, knot: 450, thistle: 200, ivy: 560, shaman: 250 };

const ICON = {
  coin: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e8b03a" stroke="#2b2118" stroke-width="2"/><rect x="8.5" y="8.5" width="7" height="7" fill="#2b2118"/></svg>',
  thread: '<svg class="ico" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="4" fill="#8a5c3a"/><rect x="5" y="18" width="14" height="4" fill="#8a5c3a"/><rect x="7" y="6" width="10" height="12" fill="#c8432a"/><path d="M7 9h10M7 12h10M7 15h10" stroke="#f6ecd4" stroke-width="1.5"/></svg>',
  medal: '<svg class="ico" viewBox="0 0 24 24"><path d="M7 1h10l-3 9h-4z" fill="#c8432a"/><circle cx="12" cy="15" r="7" fill="#e8b03a" stroke="#2b2118" stroke-width="2"/><path d="M12 11l1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 17.2l-2.5 1.4.6-2.8L8 13.9l2.8-.3z" fill="#2b2118"/></svg>',
};
// 스킬·보급 아이콘: 색 면 위에 단순한 도형 하나
const GLYPH = {
  sword: 'M30 6 L36 12 L18 30 L22 34 L18 38 L13 33 L8 38 L4 34 L9 29 L4 24 L8 20 L12 24 Z', shield: 'M21 4 L36 9 V22 C36 31 29 36 21 39 C13 36 6 31 6 22 V9 Z',
  heart: 'M21 37 L6 22 C0 14 10 4 21 14 C32 4 42 14 36 22 Z', wave: 'M2 26 C8 12 14 12 21 24 C27 34 33 34 40 20 V38 H2 Z', moon: 'M28 4 A17 17 0 1 0 38 30 A13 13 0 1 1 28 4 Z',
  bell: 'M21 4 C12 4 10 14 10 24 L5 31 H37 L32 24 C32 14 30 4 21 4 Z M17 33 A4 4 0 0 0 25 33 Z', wing: 'M21 20 C10 2 0 8 4 20 C0 30 12 38 21 24 C30 38 42 30 38 20 C42 8 32 2 21 20 Z',
  star: 'M21 3 L26 16 L40 16 L29 24 L33 38 L21 30 L9 38 L13 24 L2 16 L16 16 Z', drop: 'M21 3 C30 16 34 22 34 28 A13 13 0 0 1 8 28 C8 22 12 16 21 3 Z', fist: 'M8 14 H34 V30 C34 36 28 38 21 38 C14 38 8 36 8 30 Z M12 6 H18 V14 H12 Z M20 5 H26 V14 H20 Z M28 7 H33 V14 H28 Z',
};
const SK_ICON = { taunt: ['#8a5c3a', 'shield'], bash: ['#c8432a', 'fist'], endure: ['#3f6f45', 'heart'], flurry: ['#c8432a', 'sword'], cutvine: ['#3f6f45', 'sword'], duel: ['#e8b03a', 'star'],
  vital: ['#6b4fa0', 'sword'], dust: ['#6b4fa0', 'wing'], dance: ['#2b2118', 'moon'], poultice: ['#3f6f45', 'heart'], bell: ['#e8b03a', 'bell'], wake: ['#c8432a', 'star'],
  tide: ['#2f5f8a', 'wave'], mist: ['#5f8aa0', 'drop'], fullmoon: ['#2b3a66', 'moon'],
  touch: ['#c8432a', 'fist'], oil: ['#e8b03a', 'drop'], whet: ['#6a5640', 'sword'], tea: ['#3f6f45', 'drop'], bane: ['#2b2118', 'star'], stew: ['#c8432a', 'heart'], ret: ['#3f6f45', 'wing'], boss: ['#c8432a', 'star'] };
function glyph(id, cls) { const [c, g] = SK_ICON[id] || ['#6a5640', 'star']; return `<svg class="${cls || 'ic'}" viewBox="0 0 42 42"><rect width="42" height="42" fill="${c}"/><path d="${GLYPH[g]}" fill="#f6ecd4"/></svg>` }

/* ---------- 설정·소리 ---------- */
const SET = Object.assign({ vol: 70, shake: true }, (() => { try { return JSON.parse(store.get('gv2_set') || '{}') } catch (e) { return {} } })());
function saveSet() { store.set('gv2_set', JSON.stringify(SET)) }
const SND = { ctx: null, last: {},
  init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { } },
  tone(f, d, type, vol, delay, f2) { const c = this.ctx; if (!c || !SET.vol) return; const t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((vol || .1) * SET.vol / 70, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02) },
  play(k, gap) { const t = performance.now(); if (gap && t - (this.last[k] || 0) < gap) return; this.last[k] = t;
    switch (k) {
      case 'touch': this.tone(520 + Math.random() * 80, .07, 'triangle', .07, 0, 320); break;
      case 'hit': this.tone(300 + Math.random() * 60, .05, 'square', .02, 0, 180); break;
      case 'crit': this.tone(880, .1, 'triangle', .08, 0, 1500); this.tone(1320, .16, 'sine', .06, .05); break;
      case 'kill': this.tone(240, .09, 'square', .03, 0, 100); this.tone(700, .1, 'triangle', .05, .04, 1100); break;
      case 'coin': this.tone(1500 + Math.random() * 300, .06, 'sine', .035); break;
      case 'skill': this.tone(200, .22, 'sawtooth', .035, 0, 900); this.tone(900, .18, 'sine', .05, .1, 1400); break;
      case 'heal': [660, 880, 1100].forEach((f, i) => this.tone(f, .14, 'sine', .05, i * .05)); break;
      case 'hurt': this.tone(160, .1, 'sawtooth', .04, 0, 90); break;
      case 'down': [330, 262, 196].forEach((f, i) => this.tone(f, .2, 'triangle', .06, i * .1)); break;
      case 'vine': this.tone(140, .25, 'sawtooth', .05, 0, 320); break;
      case 'pop': this.tone(900, .05, 'square', .04, 0, 400); break;
      case 'wave': this.tone(392, .12, 'triangle', .05); this.tone(523, .16, 'triangle', .05, .1); break;
      case 'boss': [196, 185, 196, 147].forEach((f, i) => this.tone(f, .3, 'sawtooth', .06, i * .16)); break;
      case 'weak': [784, 988, 1319].forEach((f, i) => this.tone(f, .12, 'triangle', .06, i * .05)); break;
      case 'win': [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.tone(f, .22, 'triangle', .07, i * .07)); break;
      case 'click': this.tone(680, .04, 'square', .03); break;
      case 'buy': [523, 659, 784].forEach((f, i) => this.tone(f, .12, 'triangle', .06, i * .045)); break;
      case 'no': this.tone(200, .12, 'square', .03, 0, 150); break;
      case 'tally': this.tone(1000 + Math.random() * 200, .03, 'square', .02); break;
      case 'lv': [523, 659, 784, 1047, 1568].forEach((f, i) => this.tone(f, .18, 'sine', .07, i * .06)); break;
    } } };


/* ---------- 상태 ---------- */
const CID = (() => { let c = store.get('gv2_cid'); if (!c || !/^[a-z0-9]{6,24}$/.test(c)) { c = ''; while (c.length < 10) c += Math.random().toString(36).slice(2); c = c.slice(0, 10); store.set('gv2_cid', c) } return c })();
let myName = (store.get('gv2_name') || '').slice(0, 10) || '농장지기';
let S = null, slot = -1, scr = 'title', B = null, out = null, owners = {}, paused = false, dormant = false;
const VER = '20261218-005210';   // 판 번호. ver.txt 와 같다
let EX = null, LOG = [], PRES = {}, seenBid = 0;   // 원정 모집 상태, 소식, 다른 사람의 위치
let RS = null;                                 // 리더가 아닐 때 리더가 보내 주는 상태
const COLORS = ['#c8432a', '#2f5f8a', '#e8b03a', '#6b4fa0'];
const NET = { mode: 'solo', link: null, raw: null, code: null, lost: false, players: [], leader: null, peers: [] };
const ui = { tab: 'gens', qty: '1', pick: -1, kind: 'stage', sel: null, arm: null, evq: [], pend: { n: 0, c: 0 }, tally: null };
const isClient = () => NET.mode === 'client';
const cur = () => isClient() ? (RS && RS.S) : S;
const players = () => isClient() ? (RS ? RS.players : []) : NET.players;
const slotKey = i => 'gv3_slot_' + i;
function save() { if (!S || slot < 0 || dormant || isClient()) return; S.saved = now(); store.set(slotKey(slot), JSON.stringify(S)); store.set('gv3_last', String(slot)) }
function readSlot(i) { try { const g = JSON.parse(store.get(slotKey(i)) || 'null'); return g && typeof g === 'object' && g.v === 3 ? g : null } catch (e) { return null } }
const nameOf = cid => cid === CID ? myName : ((players().find(p => p.cid === cid) || {}).name || '친구');
const colorOf = cid => (players().find(p => p.cid === cid) || {}).color || '#f6ecd4';
const exName = () => { const g = cur(); return !EX || !g ? '' : EX.kind === 'raid' ? `레이드 Lv ${g.raid.lv + 1}` : `스테이지 ${g.stage + 1}` };
const bName = () => !B ? '' : B.kind === 'raid' ? `레이드 Lv ${B.lv + 1}` : `스테이지 ${B.n}`;
const ul = w => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를');   // 을/를
function logAdd(x) { const l = LOG[LOG.length - 1]; if (l && l.x === x) { l.t = now(); return } LOG.push({ t: now(), x }); if (LOG.length > 6) LOG.shift() }
const hostNow = () => isClient() && RS ? now() + (RS.off || 0) : now();
function chorusN() { const t = hostNow(); let n = 0; for (const p of players()) if (p.last > t - R.CHORUS_WINDOW) n++; return Math.max(1, n) }

/* ---------- 알림 ---------- */
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400) }
let banT;
function banner(big, small, ms) { const b = $('#banner'); b.querySelector('b').textContent = big; const s = b.querySelector('span'); s.textContent = small || ''; s.classList.toggle('hidden', !small); b.classList.add('show'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('show'), ms || 1400) }
function msg(html) { $('#msgSheet').innerHTML = html; openOv('msg') }
function openOv(id) { document.querySelectorAll('.ov').forEach(o => o.classList.toggle('on', o.id === 'ov-' + id)); paused = NET.mode === 'solo' && !!id }
function ovOpen() { return !!document.querySelector('.ov.on') }
function dur(s) { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}시간 ${m}분` : `${m}분` }

/* ---------- 화면 전환 ---------- */
function show(name) {
  scr = name; setTimeout(renderChat, 0); document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
  shopKey = ''; hudKey = ''; nums = []; parts = [];
  if (name === 'title') renderTitle(); if (name === 'base') renderFarm(); if (name === 'prep') renderPrep(); if (name === 'battle') updateHud(); if (name === 'result') renderResult(); if (name === 'board') renderBoard(); if (name === 'log') renderLog(); if (name === 'hall') renderHall();
}
let goTo = null;   // 화면을 바꾸는 중이면 가려는 곳
function go(name, cb) { const f = $('#fade'); f.classList.add('on'); goTo = name; setTimeout(() => { if (cb) cb(); if (goTo === name) goTo = null; else return; show(name); sendCur(true); if (NET.mode === 'host') sendState(); requestAnimationFrame(() => f.classList.remove('on')) }, 230) }

/* ---------- 타이틀 ---------- */
function slotSummary(g) { if (!g) return '<h3>빈 자리</h3><p>새 농장을 엽니다</p>'; const lv = Object.values(g.heroes || {}).reduce((m, h) => Math.max(m, h.lv), 1); return `<h3>버섯 농장</h3>${g.room ? `<p style="color:var(--accent);font-weight:700">서버 농장 · ${esc(g.room)}</p>` : ''}<p>버섯 ${fmt(g.mush || 0)}</p><p>스테이지 ${g.stage || 0} 돌파</p><p>레이드 Lv ${(g.raid && g.raid.lv) || 0}</p><p>영웅 최고 Lv ${lv}</p>` }
function renderTitle() {
  const last = store.get('gv3_last'); $('#tContinue').disabled = !(last !== null && readSlot(+last));
  $('#slots').innerHTML = [0, 1, 2].map(i => { const g = readSlot(i); return `<button class="slot paper btn" style="display:block" data-act="slot" data-i="${i}"><div style="font:700 18px var(--label);color:var(--muted)">저장 ${i + 1}</div>${slotSummary(g)}${g ? `<span class="del" data-act="delSlot" data-i="${i}">지우기</span>` : ''}</button>` }).join('');
  $('#nameIn').value = myName;
}
function loadSlot(i) {
  const g = readSlot(i), want = WANT_HOST || (g && g.room); WANT_HOST = '';
  if (g && want && /^[A-Z0-9]{4}$/.test(want)) { toast('서버 농장 ' + want + '에 연결하는 중…'); enterRoom(want, { create: true, local: g, slot: i }); return }
  slot = i; const t = now(); S = g ? R.fix(g, t) : R.fresh(t);
  const off = g ? R.offline(S, t) : null; S.saved = t; owners = {}; NET.players = [{ cid: CID, name: myName, last: 0, color: COLORS[0] }]; save();
  go('base', () => { if (off) setTimeout(() => offMsg(off), 400) });
}
function offMsg(off) { msg(`<h2>다녀오셨어요</h2><p>자리를 비운 ${dur(off.sec)} 동안 버섯밭과 소동물들이 버섯을 모아 두었어요.</p><p style="font:400 54px var(--disp);color:var(--accent)">+${fmt(off.amt)}</p><button class="btn hot disp" data-act="closeOv">고마워!</button>`) }

/* ---------- 농장 ---------- */
const GEN_COL = { pot: '#c8432a', log: '#c9a06a', shelf: '#8a5c3a', house: '#6b4fa0', squirrel: '#c9783a', hedgehog: '#8a6a4a', mole: '#5a5560', raccoon: '#8a8f98', cave: '#3a4a6a', owl: '#b08a5a', tree: '#3f8f5a', deer: '#b98552', well: '#5a9fd6', fox: '#e0762a', cloud: '#dfe9f5', bear: '#7a5236', crystal: '#7fd6d0', crane: '#f0f0f0', meteor: '#f2c84b', dragon: '#3fa07a', fall: '#7fd0f0', rabbit: '#f4efe4', sun: '#f2a23a', shep: '#c8b8ff', time: '#5a6a8a', phoenix: '#ff7a2a', world: '#2f7a48', whale: '#2f5f8a', dream: '#ff8fb3', spirit: '#3fd0c0', origin: '#b03c62', cat: '#e8b03a' };
function genIcon(id) {
  const g = R.GENS.find(x => x.id === id), c = GEN_COL[id];
  if (g.kind === 'm') return `<svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#ead9b2"/><path d="M10 40 C10 14 62 14 62 40 C52 47 20 47 10 40Z" fill="${c}" stroke="#2b2118" stroke-width="3"/><circle cx="26" cy="30" r="5" fill="#f6ecd4"/><circle cx="44" cy="27" r="4" fill="#f6ecd4"/><rect x="28" y="42" width="16" height="22" rx="6" fill="#f6ecd4" stroke="#2b2118" stroke-width="3"/></svg>`;
  return `<svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#ead9b2"/><circle cx="20" cy="20" r="9" fill="${c}" stroke="#2b2118" stroke-width="3"/><circle cx="52" cy="20" r="9" fill="${c}" stroke="#2b2118" stroke-width="3"/><circle cx="36" cy="40" r="24" fill="${c}" stroke="#2b2118" stroke-width="3"/><ellipse cx="36" cy="47" rx="12" ry="9" fill="#f6ecd4"/><circle cx="27" cy="36" r="3.5" fill="#2b2118"/><circle cx="45" cy="36" r="3.5" fill="#2b2118"/><ellipse cx="36" cy="43" rx="3" ry="2.2" fill="#2b2118"/></svg>`;
}
let shopKey = '';
function renderFarm() {
  const g = cur(); if (!g) return; const t = hostNow();
  $('#mushNum').textContent = fmt(Math.floor(g.mush)); const n = chorusN();
  $('#mushRate').textContent = `초당 ${fmt(R.mps(g, t))} · 한 번에 ${fmt(R.clickValue(g, t, n))}`;
  let b = ''; if (g.clickUntil > t) b += `<span>신들린 손놀림 ×10 · ${Math.ceil((g.clickUntil - t) / 1000)}초</span>`; if (g.prodUntil > t) b += `<span>버섯 잔치 ×5 · ${Math.ceil((g.prodUntil - t) / 1000)}초</span>`; if (n > 1) b += `<span>합창 ×${R.chorusMult(g, n).toFixed(2)}</span>`;
  if ($('#farmBuffs').innerHTML !== b) $('#farmBuffs').innerHTML = b;
  const ST = { base: '농장', prep: '원정 준비', battle: '전투 중', result: '전투 결과', board: '계획판', log: '통나무', hall: '회관' }, pl = players(), ph = NET.mode === 'solo' ? '' : pl.map(p => { const pr = PRES[p.cid], st = p.cid === CID ? scr : pr && now() - pr.t < 8000 ? pr.s : ''; return `<span class="${p.last > t - R.CHORUS_WINDOW ? 'on' : ''}" style="--pc:${p.color}">${esc(p.name)}${p.cid === CID ? ' (나)' : ''}${ST[st] ? ' · ' + ST[st] : ''}</span>` }).join('');
  if ($('#farmPlayers').innerHTML !== ph) $('#farmPlayers').innerHTML = ph;
  $('#farmHint').classList.toggle('hidden', g.stats.clicks >= 5);
  $('#roomTag').classList.toggle('hidden', NET.mode === 'solo');
  if (NET.mode !== 'solo') { const h = `<span>방 코드</span><span class="code">${esc(NET.code || '')}</span>${NET.lost ? '<span style="color:var(--accent)">다시 연결하는 중…</span>' : ''}`; if ($('#roomTag').innerHTML !== h) $('#roomTag').innerHTML = h }
  const ro = false; $('#farmRo').classList.toggle('hidden', NET.mode === 'solo'); $('#coopBtn').classList.toggle('hidden', NET.mode !== 'solo');
  const busy = !!EX || !!(B && !B.end), sb = `스테이지 ${g.stage + 1} 도전<small>${R.regionOf(g.stage + 1)}${(g.stage + 1) % 5 === 0 ? ' · 보스' : ''}</small>`; if ($('#stageBtn').innerHTML !== sb) $('#stageBtn').innerHTML = sb;
  $('#stageBtn').disabled = busy; $('#raidBtn').disabled = busy || !R.raidOpen(g);
  $('#raidBtn').textContent = R.raidOpen(g) ? `레이드 Lv ${g.raid.lv + 1} (${Math.ceil(g.raid.hp / R.raidHp(g.raid.lv) * 100)}%)` : '레이드 (스테이지 5 뒤)';
  // 원정 알림: 가고 싶은 사람만 간다
  let xt = '';
  if (EX && !EX.members.includes(CID)) xt = `<span>${esc(nameOf(EX.by))}님이 <b>${exName()}</b> 원정대를 모으는 중 · ${EX.members.length}명</span><button class="btn hot disp" data-act="exJoin">함께 가기</button>`;
  else if (B && !B.end) xt = `<span><b>${bName()}</b> 전투 중 · ${B.turn}턴째 · ${(B.members || []).map(c => esc(nameOf(c))).join(', ')}</span><button class="btn hot disp" data-act="spec">${(B.members || []).includes(CID) ? '전투로 돌아가기' : '구경하기'}</button>`;
  const xe = $('#exTag'); xe.classList.toggle('hidden', !xt); if (xe.dataset.k !== xt) { xe.dataset.k = xt; xe.innerHTML = xt }
  const fh = LOG.filter(l => t - l.t < 30000).map(l => `<div>${esc(l.x)}</div>`).join(''); if ($('#feed').innerHTML !== fh) $('#feed').innerHTML = fh;
  // 상점
  const list = $('#shopList'); $('#qty').classList.toggle('hidden', ui.tab !== 'gens'); { const ab = $('#autoBuyBtn'); ab.classList.toggle('hidden', !R.plv(g, 'steward')); ab.classList.toggle('on', !!g.autoBuy); ab.textContent = g.autoBuy ? '집사 켜짐' : '집사 꺼짐' }
  if (ui.tab === 'gens') {
    const vis = R.GENS.map((G, i) => g.gens[i] > 0 || i === 0 || g.total >= G.cost * 0.3), firstLock = vis.indexOf(false);
    const key = 'g' + vis.join('') + ui.qty;
    if (key !== shopKey) { shopKey = key; list.innerHTML = R.GENS.map((G, i) => vis[i] ? `<div class="row" data-i="${i}">${genIcon(G.id)}<div><b>${G.name}</b><em></em><p></p></div><button class="buy" data-act="buy" data-i="${i}"></button></div>` : i === firstLock ? `<div class="row lock"><svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#d9cdb0"/></svg><div><b>???</b><p>버섯을 ${fmt(G.cost * 0.3)} 모으면 나타나요</p></div><button class="buy" disabled>${fmt(G.cost)}</button></div>` : '').join('') + '<div class="shopNote">버섯밭과 소동물은 쉬지 않고 버섯을 모아요. 농장을 돌아다니는 소동물은 쓰다듬으면 선물을 줘요.</div>' }
    list.querySelectorAll('.row[data-i]').forEach(r => { const i = +r.dataset.i, G = R.GENS[i], own = g.gens[i]; let q = ui.qty === 'max' ? R.maxBuy(i, own, g.mush) : +ui.qty; const sq = Math.max(1, q), c = R.genCost(i, own, sq);
      r.querySelector('em').textContent = own || ''; r.querySelector('p').textContent = `${G.kind === 'a' ? '소동물' : '버섯밭'} · 하나당 초당 ${fmt(R.genRate(g, i))}${own ? ` · 합계 ${fmt(R.genRate(g, i) * own)}` : ''}`;
      const bt = r.querySelector('.buy'); bt.disabled = g.mush < c || (ui.qty === 'max' && q < 1); const h = `${fmt(c)}<small>${sq > 1 ? sq + (G.kind === 'a' ? '마리 들이기' : '개 들이기') : G.kind === 'a' ? '데려오기' : '들이기'}</small>`; if (bt.innerHTML !== h) bt.innerHTML = h });
  } else if (ui.tab === 'ups') {
    const av = R.UPGRADES.filter(u => !R.hasU(g, u.id) && u.req(g)).sort((a, b) => a.cost - b.cost), key = 'u' + av.map(u => u.id).join();
    if (key !== shopKey) { shopKey = key; list.innerHTML = (av.length ? av.map(u => `<div class="row">${u.kind === 'tier' ? genIcon(u.icon) : glyph(u.kind === 'click' ? 'touch' : u.kind === 'all' ? 'fullmoon' : 'mist')}<div><b style="font-size:23px">${u.name}</b><p>${u.desc}</p></div><button class="buy" data-act="upg" data-id="${u.id}">${fmt(u.cost)}<small>사기</small></button></div>`).join('') : '<div class="shopNote">지금 살 수 있는 강화가 없어요. 버섯밭이나 소동물을 10, 25, 50, 100씩 채우면 새 강화가 열려요.</div>') }
    list.querySelectorAll('.buy[data-id]').forEach(bt => { bt.disabled = g.mush < R.UPG[bt.dataset.id].cost });
  } else if (ui.tab === 'season') {
    const gain = R.sporeGain(g), key = 's' + R.PERKS.map(P => R.plv(g, P.id)).join() + (g.seasons | 0);
    if (key !== shopKey) { shopKey = key; list.innerHTML = `<div class="seasonBox"><b class="disp">${R.SEASON_NAMES[(g.seasons | 0) % 4]} · ${(g.seasons | 0) + 1}번째 계절</b><p id="seaInfo"></p><button class="buy" data-act="season" id="seaBtn"></button></div>` + R.PERKS.map(P => `<div class="row" data-p="${P.id}">${glyph('fullmoon')}<div><b style="font-size:24px">${P.name}</b><em></em><p>${P.desc}</p></div><button class="buy" data-act="perk" data-id="${P.id}"></button></div>`).join('') + '<div class="shopNote">계절을 넘기면 버섯, 버섯밭·소동물, 강화, 영웅 레벨, 스테이지가 처음으로 돌아가고 포자를 받는다. 도감, 통나무, 마을, 계획판, 훈장, 의뢰는 남는다. 포자는 가지고만 있어도 하나에 수확 +1%.</div>' }
    $('#seaInfo').innerHTML = `포자 <b>${fmt(g.spore || 0)}</b> · 지금까지 ${fmt(g.sporeAll || 0)}개 (수확 +${fmt(g.sporeAll || 0)}%)<br>이번 계절에 모은 버섯 ${fmt(g.total)}`; const sb2 = $('#seaBtn'); sb2.disabled = gain < 1; const sh = gain < 1 ? `${fmt(R.SEASON_MIN)}부터<small>넘길 수 있어요</small>` : `포자 +${fmt(gain)}<small>계절 넘기기</small>`; if (sb2.innerHTML !== sh) sb2.innerHTML = sh;
    list.querySelectorAll('.row[data-p]').forEach(r => { const P = R.PERK[r.dataset.p], lv = R.plv(g, P.id), mx = lv >= P.max, c = P.cost(lv); r.querySelector('em').textContent = `${lv}/${P.max}`; const bt = r.querySelector('.buy'); bt.disabled = mx || (g.spore || 0) < c; const h = mx ? '끝' : `포자 ${fmt(c)}<small>익히기</small>`; if (bt.innerHTML !== h) bt.innerHTML = h });
  } else if (ui.tab === 'town') {
    const key = 't' + R.TOWN.map(T => R.tlv(g, T.id)).join();
    if (key !== shopKey) { shopKey = key; list.innerHTML = R.TOWN.map(T => `<div class="row" data-t="${T.id}"><svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#ead9b2"/><path d="M12 36 L36 12 L60 36 V62 H12Z" fill="${{ bell: '#e8b03a', mill: '#c9a06a', inn: '#c8432a', dojo: '#8a5c3a', spa: '#7fb0e0', market: '#d9903a', library: '#6b4fa0', lamp: '#f2c84b', bakery: '#e9b97a', garden: '#ff8fb3', clock: '#5a6a8a', wellt: '#3f9fb0', statue: '#f2c84b', harbor: '#2f5f8a' }[T.id]}" stroke="#2b2118" stroke-width="3"/><rect x="29" y="42" width="14" height="20" fill="#2b2118"/></svg><div><b style="font-size:24px">${T.name}</b><em></em><p></p><span class="tbar"><i></i></span></div><button class="buy" data-act="give" data-id="${T.id}"></button></div>`).join('') + '<div class="shopNote">모은 버섯을 다 같이 보태 마을을 짓는다. 한 번 누르면 가진 버섯의 4분의 1을 보탠다. 다 차면 건물이 한 단계 오르고 효과는 영원히 남는다.</div>' }
    list.querySelectorAll('.row[data-t]').forEach(r => { const T = R.TOWNS[r.dataset.t], lv = R.tlv(g, T.id), t = (g.town && g.town[T.id]) || { paid: 0 }, done = lv >= T.max, need = done ? 0 : R.townCost(T.id, lv), amt = Math.min(need - t.paid, g.mush * .25);
      r.querySelector('em').textContent = `Lv ${lv}/${T.max}${done ? '' : ` · ${fmt(t.paid)} / ${fmt(need)}`}`; r.querySelector('p').textContent = `단계마다 ${T.desc}`; r.querySelector('.tbar i').style.width = (done ? 100 : t.paid / need * 100) + '%';
      const bt = r.querySelector('.buy'); bt.disabled = done || amt < 1; const h = done ? '완성' : `${fmt(amt)}<small>보태기</small>`; if (bt.innerHTML !== h) bt.innerHTML = h });
  } else {
    const key = 'h' + g.party.join();
    if (key !== shopKey) { shopKey = key; list.innerHTML = R.HERO_IDS.map(h => { const H = R.HEROES[h]; return `<div class="row" data-h="${h}" data-tip="${esc(`<b>${H.name} · ${H.cls}</b>${H.skills.map(s => `<em>${s.name} (행동력 ${s.ap})</em> ${s.desc}`).join('<br>')}`)}"><img class="ic" src="${FACE(h)}" alt=""><div><b>${H.name}</b><em></em><p></p></div><button class="buy" data-act="lv" data-id="${h}"></button></div>` }).join('') + '<div class="shopNote">버섯을 먹여 영웅을 키우면 스테이지와 레이드에서 더 강해져요. 편성은 도전 준비 화면에서 바꿔요.</div>' }
    list.querySelectorAll('.row[data-h]').forEach(r => { const h = r.dataset.h, H = R.HEROES[h], lv = g.heroes[h].lv, c = R.lvCost(lv); r.querySelector('em').textContent = 'Lv ' + lv; r.querySelector('p').textContent = `${H.cls} · 체력 ${fmt(H.hp * R.lvMult(lv))} · 공격 ${fmt(H.atk * R.lvMult(lv))}${g.party.includes(h) ? ' · 편성 중' : ''}`; const bt = r.querySelector('.buy'); bt.disabled = g.mush < c; const t2 = `${fmt(c)}<small>레벨 올리기</small>`; if (bt.innerHTML !== t2) bt.innerHTML = t2 });
  }
  $('#hallDot').classList.toggle('hidden', !((g.quests || []).some(q => q.have >= q.need) || (g.jars || []).some(j => j && t - j.at >= 1.8e6)));
  { const tn = now(); $('#logDot').classList.toggle('hidden', !(g.log && g.log.slots.some(sl => R.ripe(sl, tn)))) }
  $('#upDot').classList.toggle('hidden', ui.tab === 'ups' || !R.UPGRADES.some(u => !R.hasU(g, u.id) && u.req(g) && g.mush >= u.cost));
  $('#heroDot').classList.toggle('hidden', ui.tab === 'heroes' || !g.party.some(h => g.mush >= R.lvCost(g.heroes[h].lv) * 3));
}
function flashRow(sel) { const r = document.querySelector(sel); if (!r) return; r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash') }
// 농장 행동 (사기·쓰다듬기·황금 송로). 리더 브라우저가 처리한다
function farmAct(a) { if (isClient()) { if (!NET.link || !NET.link.send(a)) toast('서버와 연결되지 않았어요'); return } const r = doFarm(a, CID); if (typeof r === 'string') { toast(r); SND.play('no') } }
function doFarm(a, cid) {
  const t = now(); let r = null;
  if (a.t === 'buy') { r = R.buyGen(S, a.i | 0, a.q === 'max' ? 'max' : (a.q | 0) || 1); if (typeof r !== 'string') { SND.play('buy'); flashRow(`.row[data-i="${a.i | 0}"]`); spritesKey = ''; const G = R.GENS[a.i | 0]; logAdd(`${nameOf(cid)}님이 ${ul(G.name)} ${G.kind === 'a' ? '데려왔어요' : '들였어요'}`) } }
  else if (a.t === 'upg') { r = R.buyUpg(S, String(a.id)); if (typeof r !== 'string') { SND.play('lv'); logAdd(`${nameOf(cid)}님이 강화 「${R.UPG[a.id].name}」을 샀어요`) } }
  else if (a.t === 'lv') { r = R.lvHero(S, String(a.id)); if (typeof r !== 'string') { SND.play('buy'); flashRow(`.row[data-h="${a.id}"]`); logAdd(`${nameOf(cid)}님이 ${R.HEROES[a.id].name}의 레벨을 올렸어요`) } }
  else if (a.t === 'harv' || a.t === 'harvAll') { const list = a.t === 'harv' ? [R.harvest(S, t, a.i | 0)].filter(Boolean) : R.harvestAll(S, t); if (!list.length) return null; R.credit(S, cid, nameOf(cid), 'harv', list.length); list.filter(x => x.first).forEach(x => logAdd(`${nameOf(cid)}님이 ${ul(R.SP[x.sp].name)} 처음 땄어요!`)); if (cid === CID) harvFx(list); else hostSend({ to: cid, d: { t: 'hfx', r: list } }); saveSoon(); sendState(); if (scr === 'log') renderLog(); return list }
  else if (a.t === 'logUp') { r = R.buyLogUp(S, String(a.k)); if (typeof r !== 'string') { SND.play('lv'); logAdd(`${nameOf(cid)}님이 통나무를 가꿨어요: ${R.LOGUP[a.k].name}`); R.logTick(S, t); if (scr === 'log') renderLog() } }
  else if (a.t === 'autoBuy') { S.autoBuy = !S.autoBuy; r = { on: S.autoBuy }; logAdd(`${nameOf(cid)}님이 농장 집사를 ${S.autoBuy ? '켰어요' : '껐어요'}`) }
  else if (a.t === 'season') { if (EX || (B && !B.end)) return '원정이 끝난 뒤에 넘길 수 있어요'; r = R.newSeason(S, t); if (typeof r !== 'string') { spritesKey = ''; shopKey = ''; logAdd(`${nameOf(cid)}님이 계절을 넘겼어요. 포자 +${fmt(r.g)}`); hostSend({ to: '*', d: { t: 'seasonfx', g: r.g } }); seasonFx(r.g); save(); srvSave() } }
  else if (a.t === 'perk') { r = R.buyPerk(S, String(a.id)); if (typeof r !== 'string') { SND.play('lv'); logAdd(`${nameOf(cid)}님이 포자로 「${R.PERK[a.id].name}」을 익혔어요`) } }
  else if (a.t === 'claim') { r = R.claim(S, a.i | 0); if (typeof r !== 'string') { SND.play('win'); logAdd(`${nameOf(cid)}님이 의뢰를 끝냈어요: ${r.text}${r.medal ? ' · 훈장 +1' : ''}`); tell(cid, `의뢰 보상 +${fmt(r.mush)}${r.medal ? ' · 훈장 +1' : ''}`) } }
  else if (a.t === 'jarPut') { r = R.jarPut(S, t, a.i | 0, +a.f || .5); if (typeof r !== 'string') { SND.play('buy'); logAdd(`${nameOf(cid)}님이 항아리에 ${fmt(r.amt)} 담갔어요`) } }
  else if (a.t === 'jarOpen') { r = R.jarOpen(S, t, a.i | 0); if (typeof r !== 'string') { SND.play(r.m > 1 ? 'win' : 'buy'); if (r.m > 1) logAdd(`${nameOf(cid)}님이 ${r.h >= 1 ? Math.floor(r.h) + '시간' : Math.floor(r.h * 60) + '분'} 묵힌 항아리를 열었어요: +${fmt(r.got)}${r.lucky ? ' · 대박!' : ''}`); tell(cid, r.m > 1 ? `잘 익었어요! ×${(r.m * (r.lucky ? 2 : 1)).toFixed(2)} · +${fmt(r.got)}${r.lucky ? ' · 대박!' : ''}` : '덜 익어서 담근 만큼만 돌려받았어요') } }
  else if (a.t === 'give') { r = R.give(S, String(a.id), .25); if (typeof r !== 'string') { R.credit(S, cid, nameOf(cid), 'give', r.amt); SND.play('buy'); const T = R.TOWNS[a.id]; logAdd(r.up ? `${T.name} Lv ${r.lv} 완성! (${nameOf(cid)}님이 마지막 버섯을 보탰어요)` : `${nameOf(cid)}님이 ${T.name}에 ${fmt(r.amt)} 보탰어요`); if (r.up) { hostSend({ to: '*', d: { t: 'townfx', name: T.name, lv: r.lv } }); townFx(T.name, r.lv) } } }
  else if (a.t === 'pet') { r = R.pet(S, t, a.i | 0); if (r) { petFx(a.i | 0, r.got); hostSend({ to: '*', d: { t: 'petfx', i: a.i | 0, got: r.got } }) } return r }
  else if (a.t === 'gold') { r = R.pickGold(S, t, a.id | 0); if (r) { goldFx(r); hostSend({ to: '*', d: { t: 'goldfx', r } }); logAdd(`${nameOf(cid)}님이 황금 송로를 캤어요: ${r.name}`) } return r }
  if (typeof r !== 'string') { saveSoon(); renderFarm(); sendState() }
  return r;
}
let saveT; function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 800) }
function tell(cid, x) { if (cid === CID) toast(x); else hostSend({ to: cid, d: { t: 'toast', x } }) }
function seasonFx(g) { SND.play('win'); spritesKey = ''; shopKey = ''; banner('새 계절!', '포자 +' + fmt(g), 2600); openOv('') }
function harvFx(list) { SND.play('buy'); const sum = list.reduce((a, x) => a + x.got, 0), nw = list.filter(x => x.first); toast(list.length === 1 ? `${R.SP[list[0].sp].name} +${fmt(sum)}${nw.length ? ' · 도감에 새로 올랐어요!' : ''}` : `${list.length}개 수확 +${fmt(sum)}${nw.length ? ` · 새 버섯 ${nw.length}종!` : ''}`); if (nw.length) SND.play('win') }
function townFx(name, lv) { SND.play('win'); banner(`${name} Lv ${lv}`, '마을이 한 단계 자랐어요', 1800) }
// 돌발 이벤트: 누른 횟수가 모두 이벤트에 쌓인다
function tapEvt(cid, n) {
  R.credit(S, cid, nameOf(cid), 'click', n); const r = R.evtHit(S, now(), cid, n); if (!r) return;
  for (const c in r.by) R.credit(S, c, nameOf(c), 'evt', 1);
  const ee = { end: true, win: true, k: r.k, reward: r.reward, top: nameOf(r.top) }; logAdd(`${r.k === 'boar' ? '멧돼지를 쫓아냈어요' : '버섯 비를 다 주워 담았어요'}! +${fmt(r.reward)} · 가장 많이 누른 사람은 ${ee.top}님`); hostSend({ to: '*', d: { t: 'evfx', e: ee } }); evtFx(ee); sendState();
}
function evtFx(e) {
  if (e.start) { SND.play('boss', 300); if (e.k === 'boar') banner('멧돼지 습격!', '다 같이 그루터기를 눌러 쫓아내요', 2400); else banner('버섯 비!', '누르기 4배 · 다 같이 눌러 주워 담아요', 2400); shake = 14 }
  else if (e.win) { SND.play('win'); banner(e.k === 'boar' ? '멧돼지 격퇴!' : '풍년이다!', '+' + fmt(e.reward) + ' 버섯', 2200); if (scr === 'base') burst(610, 620, 30) }
  else toast(e.k === 'boar' ? '멧돼지가 버섯을 조금 집어 먹고 달아났어요' : '버섯 비가 그쳤어요');
}
function goldFx(r) { SND.play('win'); banner(r.name, r.amt ? '+' + fmt(r.amt) + ' 버섯' : r.desc, 1800); if (r.amt) burst(610, 620, 26) }
function petFx(i, got) { const sp = sprites.find(s => s.i === i); const x = sp ? sp.x : 610, y = sp ? sp.y : 800; if (sp) sp.heart = 1.2; num('+' + fmt(got), x, y - 70, 34, '#ff8fa3'); SND.play('heal', 100); for (let k = 0; k < 5; k++) parts.push({ x, y: y - 40, vx: (Math.random() - .5) * 200, vy: -200 - Math.random() * 200, life: .7, c: '#ff8fa3', s: 12 }) }

/* ---------- 도전 준비 ---------- */
const SLOT_POS = [[60, 40], [60, 340], [440, 40], [440, 340]];
function ownerName(h) { const c = owners[h]; if (!c) return null; const p = players().find(p => p.cid === c); return c === CID ? '나' : p ? p.name : '친구' }
function renderPrep() {
  const g = cur(); if (!g || !EX) return; const ro = false, multi = NET.mode !== 'solo', kind = EX.kind;
  const n = kind === 'raid' ? null : g.stage + 1, foes = kind === 'raid' ? ['ivy'] : R.stageFoes(n);
  $('#prepTitle').textContent = kind === 'raid' ? `레이드 · 아이비른 Lv ${g.raid.lv + 1}` : `스테이지 ${n} · ${R.regionOf(n)}`;
  const cnt = {}; foes.forEach(f => cnt[f] = (cnt[f] || 0) + 1);
  $('#prepSub').textContent = `상대: ${Object.keys(cnt).map(f => R.FOES[f].name + (cnt[f] > 1 ? ' ' + cnt[f] : '')).join(', ')} · 랜턴 ${R.lanternMax(g, kind)}턴 안에 ${kind === 'raid' ? `최대한 깎기 (남은 체력 ${Math.ceil(g.raid.hp / R.raidHp(g.raid.lv) * 100)}%)` : '모두 물리치기'}`;
  $('#form').innerHTML = `<div class="rowLab" style="position:absolute;left:60px;top:0">뒷줄 (안전)</div><div class="rowLab" style="position:absolute;left:440px;top:0">앞줄 (적과 맞붙음)</div><div class="disp" style="position:absolute;left:720px;top:290px;font-size:34px;color:var(--accent)">적 ▶</div>`
    + g.party.map((h, i) => { const H = R.HEROES[h], on = ownerName(h); return `<button class="fslot paper btn ${ui.pick === i ? 'pick' : ''}" data-act="pickSlot" data-i="${i}" style="position:absolute;left:${SLOT_POS[i][0]}px;top:${SLOT_POS[i][1] + 34}px;display:block"><img src="${FACE(h)}" alt=""><b>${H.name}</b><span>${H.cls} · Lv ${g.heroes[h].lv}</span>${multi ? `<span class="own ${on ? '' : 'ai'}">${on ? esc(on) : '자동'}</span>` : ''}</button>` }).join('');
  $('#roster').innerHTML = R.HERO_IDS.map(h => { const H = R.HEROES[h], inP = g.party.includes(h), mine = owners[h] === CID, taken = owners[h] && !mine;
    return `<div class="hcard paper thin ${inP ? 'inParty' : ''}" data-act="pickHero" data-id="${h}" data-tip="${esc(`<b>${H.name} · ${H.cls}</b>${H.skills.map(s => `<em>${s.name} (행동력 ${s.ap})</em> ${s.desc}`).join('<br>')}`)}"><img src="${FACE(h)}" alt=""><div><b>${H.name}</b><span class="cls">${H.cls} · ${H.role} · ${H.row === 'front' ? '앞줄' : '뒷줄'} 추천</span><p>Lv ${g.heroes[h].lv} · ${H.skills.map(s => s.name).join(' · ')}</p></div>${!inP ? '<span style="font-size:17px;color:var(--muted);text-align:center">대기 중</span>' : multi ? `<button class="btn ${mine ? 'hot' : 'ink'} disp mine" data-act="claim" data-id="${h}" ${taken ? 'disabled' : ''}>${mine ? '내가 지휘' : taken ? esc(ownerName(h)) : '내가 맡기'}</button>` : '<span style="font-size:17px;color:var(--accent);text-align:center;font-weight:700">편성 중</span>'}</div>` }).join('');
  $('#startBtn').classList.toggle('hidden', ro); $('#backBtn').classList.toggle('hidden', ro);
  $('#prepNote').innerHTML = ro ? '' : (multi ? `함께 가는 사람: <b>${EX.members.map(c => esc(nameOf(c))).join(', ')}</b>. 맡고 싶은 영웅의 <b>내가 맡기</b>를 누르세요. 남은 영웅은 원정대원이 나눠 맡아요. 농장에 남은 사람은 끌려오지 않아요.<br>` : '') + '자리를 누른 다음 오른쪽에서 영웅을 고르면 편성이 바뀌어요. 턴마다 영웅 하나에 행동력 3점이 주어져요.';
}

/* ---------- 전투 HUD ---------- */
let hudKey = '';
const mine = h => h && h.owner === CID;
function canAct(h) { return B && B.phase === 'party' && h && !h.down && !h.done && h.ap > 0 }
function pickSel() { if (!B) return; const c = B.heroes.find(h => h.id === ui.sel); if (c && mine(c) && canAct(c)) return; const n = B.heroes.find(h => mine(h) && canAct(h)); ui.sel = n ? n.id : (B.heroes.find(mine) || B.heroes[0]).id; ui.arm = null }
function updateHud() {
  if (!B || scr !== 'battle') return; pickSel();
  $('#lanTxt').textContent = `랜턴 ${B.lantern}턴`; let lp = ''; for (let i = 0; i < B.lmax; i++) lp += `<i class="${i < B.lantern ? '' : 'off'}"></i>`; if ($('#lanPips').innerHTML !== lp) $('#lanPips').innerHTML = lp;
  $('#hStage b').textContent = B.kind === 'raid' ? `레이드 · 아이비른 Lv ${B.lv + 1}` : `스테이지 ${B.n} · ${R.regionOf(B.n)}`; $('#hStage span').textContent = `${B.turn}턴째${B.q.length ? ` · 증원 ${B.q.length}` : ''}`;
  const boss = B.foes.find(e => e.type === 'ivy'); $('#hRaid').classList.toggle('hidden', B.kind !== 'raid');
  if (B.kind === 'raid') { const hp = boss ? boss.hp : 0, mx = R.raidHp(B.lv); $('#hRaid i').style.width = (hp / mx * 100) + '%'; $('#hRaid span').textContent = `${fmt(hp)} / ${fmt(mx)}` }
  const ph = $('#hPhase'); ph.classList.toggle('enemy', B.phase === 'enemy'); ph.textContent = (B.members && !B.members.includes(CID) ? '구경 · ' : '') + (B.phase === 'enemy' ? '적의 차례' : B.phase === 'end' ? '끝' : '우리 차례' + (B.left != null ? ` · ${Math.ceil(B.left)}초` : ''));
  const multi = NET.mode !== 'solo';
  $('#party').innerHTML = B.heroes.map(h => { const H = R.HEROES[h.id]; let aps = ''; const mx = Math.max(R.AP, h.ap); for (let i = 0; i < mx; i++) aps += `<i class="${i < h.ap ? '' : 'off'}"></i>`;
    const st = h.down ? `쓰러짐 ${h.down}턴` : h.bind ? '묶임' : h.slow ? '둔화' : h.buf.taunt ? '도발' : h.buf.endure ? '버티기' : h.buf.dodge ? '회피' : h.buf.moon ? '보름달' : '';
    return `<button class="pc paper thin ${ui.sel === h.id ? 'sel' : ''} ${h.down ? 'down' : ''} ${h.done || !h.ap ? 'done' : ''}" data-act="selHero" data-id="${h.id}"><img src="${FACE(h.id)}" alt=""><b>${H.name}</b><span class="cls">${H.cls} · Lv ${h.lv}</span><span class="aps">${aps}</span><span class="bar"><i style="width:${h.hp / h.mhp * 100}%"></i></span><span class="hpn">${fmt(h.hp)} / ${fmt(h.mhp)}</span><span class="st">${st}</span>${multi ? `<span class="own ${mine(h) ? 'me' : ''}">${mine(h) ? '나' : esc((players().find(p => p.cid === h.owner) || {}).name || '자동')}</span>` : ''}</button>` }).join('');
  const h = B.heroes.find(x => x.id === ui.sel), H = h && R.HEROES[h.id], ok = mine(h) && canAct(h);
  const A = h ? [{ id: 'atk', name: '기본 공격', ap: 1, desc: '공격력만큼 피해를 준다', a: 'atk' }].concat(H.skills.map((s, k) => Object.assign({ a: k }, s))) : [];
  $('#acts').innerHTML = A.map((s, k) => { const cd = s.a === 'atk' ? 0 : h.cd[s.a], no = !ok || cd > 0 || h.ap < s.ap; let c = ''; for (let i = 0; i < s.ap; i++) c += '<i></i>';
    return `<button class="ab paper thin ${ui.arm === s.a ? 'arm' : ''} ${no ? 'no' : ''}" data-act="doAct" data-a="${s.a}" data-tip="${esc(`<b>${s.name}</b>${s.desc}<br><em>행동력 ${s.ap}${s.cd ? ` · 다시 쓰기까지 ${s.cd}턴` : ''}</em>`)}">${glyph(s.id === 'atk' ? 'flurry' : s.id)}<span class="nm">${s.name}</span><span class="key">${k + 1}</span><span class="cost">${c}</span>${cd > 0 ? `<span class="cdm">${cd}</span>` : ''}</button>` }).join('');
  const myTurn = B.phase === 'party' && B.heroes.some(x => mine(x) && !x.done && !x.down);
  $('#endBtn').disabled = !myTurn; const au = !!(B.auto && B.auto[CID]); $('#autoBtn').classList.toggle('on', au); $('#autoBtn').textContent = `자동 전투 ${au ? '켜짐' : '꺼짐'} (A)`;
  const hint = $('#aimHint'); hint.classList.toggle('hidden', ui.arm == null); if (ui.arm != null && h) { const s = ui.arm === 'atk' ? { tg: 'foe', name: '기본 공격' } : H.skills[ui.arm]; hint.textContent = `${s.name}: ${s.tg === 'foe' ? '칠 적을' : s.tg === 'down' ? '쓰러진 동료를' : '동료를'} 고르세요 (Esc 취소)` }
}
function tryAct(a) {
  if (!B) return; const h = B.heroes.find(x => x.id === ui.sel); if (!mine(h) || !canAct(h)) { SND.play('no'); return }
  const s = a === 'atk' ? { tg: 'foe', ap: 1 } : R.HEROES[h.id].skills[a]; if (!s) return;
  if (a !== 'atk' && h.cd[a] > 0) { toast(`${h.cd[a]}턴 뒤에 쓸 수 있어요`); SND.play('no'); return } if (h.ap < s.ap) { toast('행동력이 모자라요'); SND.play('no'); return }
  if (s.tg === 'none') { sendAct(h.id, a, 0); return }
  const c = s.tg === 'foe' ? R.targets(B, h).map(e => e.id) : s.tg === 'down' ? B.heroes.filter(x => x.down).map(x => x.id) : null;
  if (c && !c.length) { toast(s.tg === 'down' ? '쓰러진 동료가 없어요' : '칠 수 있는 적이 없어요'); SND.play('no'); return }
  if (c && c.length === 1) { sendAct(h.id, a, c[0]); return }
  ui.arm = ui.arm === a ? null : a; SND.play('click'); updateHud();
}
function sendAct(hid, a, tid) { ui.arm = null; if (isClient()) { NET.link && NET.link.send({ t: 'act', h: hid, a, tid }); return } hostBattle({ t: 'act', h: hid, a, tid }, CID) }
function hostBattle(d, cid) {
  if (!B || B.end) return;
  if (d.t === 'act') { const h = B.heroes.find(x => x.id === d.h); if (!h || h.owner !== cid) return; const r = R.act(B, String(d.h), d.a === 'atk' ? 'atk' : d.a | 0, d.tid); if (typeof r === 'string') { if (cid === CID) { toast(r); SND.play('no') } else hostSend({ to: cid, d: { t: 'err', msg: r } }) } }
  else if (d.t === 'end') R.endTurn(B, cid);
  else if (d.t === 'auto') { B.auto[cid] = !!d.on }
  if (!B.end && B.phase === 'party' && R.partyDone(B)) { stepT = 0; turnT = 0; R.beginEnemy(B) }
  drain(); flush();
}
function drain() { if (B && B.ev.length) { ui.evq = ui.evq.concat(B.ev); B.ev = [] } }

/* ---------- 결과 ---------- */
function renderResult() {
  const o = out; if (!o) return; const g = cur();
  $('#resPaper').innerHTML = `<h2>${o.kind === 'raid' ? (o.win ? '레이드 성공!' : '레이드 결과') : o.win ? '돌파!' : '물러남'}</h2>${o.win ? '<div id="resStamp" class="slap">승리</div>' : ''}<div id="resWhy">${o.text} · ${o.turn}턴</div>
    <div class="tally"><span>받은 버섯</span><b data-v="${Math.round(o.mush)}">0</b></div>
    <div class="tally ${o.medals ? 'gold' : ''}"><span>${ICON.medal}훈장</span><b data-v="${o.medals}">0</b></div>
    <div class="tally"><span>준 피해</span><b data-v="${o.dealt}">0</b></div>
    ${o.kind === 'raid' && !o.win ? `<div class="tally"><span>아이비른의 남은 체력</span><b data-v="${o.left}">0</b></div>` : ''}
    <div id="resUps"><span style="font-size:21px;color:var(--muted);line-height:1.5">${o.win ? (o.kind === 'stage' ? `지금 버섯 수확 배율 ×${(R.stageMult(g) * R.raidMult(g)).toFixed(2)}` : '레이드를 깰 때마다 농장 전체가 크게 자라요') : '막혔다면 농장에서 버섯밭과 소동물을 늘리고, 영웅에게 버섯을 먹여 레벨을 올려 보세요.'}</span></div>
    <button class="btn hot disp" id="resBtn" data-act="base">농장으로</button>`;
  ui.tally = { t0: performance.now() }; SND.play(o.win ? 'win' : 'down');
}
function tickTally() { if (!ui.tally || scr !== 'result') return; const p = Math.min(1, (performance.now() - ui.tally.t0) / 1100); document.querySelectorAll('.tally b').forEach(b => { b.textContent = fmt(Math.round(+b.dataset.v * (1 - (1 - p) ** 3))) }); if (p < 1) SND.play('tally', 60); else ui.tally = null }

/* ---------- 버섯 통나무와 도감 (냅두면 자란다) ---------- */
function mushSvg(X, dark, cls) {
  const cap = dark ? '#5d4c3c' : X.cap, stem = dark ? '#74624e' : '#f6ecd4', sp = dark || !X.spot ? '' : X.spot, st = 'stroke="#2b2118" stroke-width="3" stroke-linejoin="round"';
  const one = k => k === 1 ? `<rect x="32" y="42" width="16" height="28" rx="7" fill="${stem}" ${st}/><path d="M4 42 C14 20 66 20 76 42 C60 51 20 51 4 42Z" fill="${cap}" ${st}/>${sp ? `<circle cx="28" cy="34" r="4" fill="${sp}"/><circle cx="50" cy="32" r="5" fill="${sp}"/>` : ''}`
    : k === 2 ? `<rect x="33" y="46" width="14" height="26" rx="6" fill="${stem}" ${st}/><path d="M20 48 C23 22 35 7 40 4 C45 7 57 22 60 48 C51 55 29 55 20 48Z" fill="${cap}" ${st}/>${sp ? `<circle cx="36" cy="30" r="4" fill="${sp}"/><circle cx="46" cy="40" r="3.5" fill="${sp}"/>` : ''}`
    : `<rect x="30" y="42" width="20" height="30" rx="8" fill="${stem}" ${st}/><path d="M10 44 C10 10 70 10 70 44 C58 53 22 53 10 44Z" fill="${cap}" ${st}/>${sp ? `<circle cx="28" cy="30" r="5" fill="${sp}"/><circle cx="48" cy="26" r="4" fill="${sp}"/><circle cx="54" cy="40" r="3" fill="${sp}"/>` : ''}`;
  const body = X.shape === 3 ? `<g transform="translate(-4 22) scale(.62)">${one(0)}</g><g transform="translate(34 24) scale(.6)">${one(0)}</g><g transform="translate(13 2) scale(.72)">${one(0)}</g>` : one(X.shape);
  return `<svg class="${cls || ''}" viewBox="0 0 80 76">${body}</svg>`;
}
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
function renderLog() {
  const g = cur(); if (!g || !g.log) return; const t = hostNow(), n = R.logSlots(g), sl = g.log.slots; let ripeN = 0;
  let h = ''; for (let i = 0; i < n; i++) { const x = sl[i]; if (!x || !R.SP[x.sp]) { h += '<div class="lslot"></div>'; continue } const X = R.SP[x.sp], known = g.dex[x.sp] > 0, rp = R.ripe(x, t), p = Math.min(1, (t - x.at) / x.dur); if (rp) ripeN++;
    h += `<button class="lslot ${rp ? 'ripe' : ''} r${X.rar}" data-act="harv" data-i="${i}" ${rp ? '' : 'disabled'}><span class="mw" style="transform:scale(${(.3 + .7 * p).toFixed(2)})">${mushSvg(X, !known && !rp)}</span><b>${rp ? (known ? X.name : '새 버섯!') : known ? X.name : '???'}</b>${rp ? `<i class="rr">${R.RAR_NAME[X.rar]} · 따기</i>` : `<i>${mmss(x.at + x.dur - t)}</i><span class="tbar"><i style="width:${(p * 100).toFixed(0)}%"></i></span>`}</button>` }
  if ($('#logWood').innerHTML !== h) $('#logWood').innerHTML = h;
  $('#logSub').textContent = `냅두면 자라요. 자리 ${n}개 · 다 자란 버섯 ${ripeN}개${R.lup(g, 'auto') ? ' · 수확 바구니가 알아서 따는 중' : ''}`; $('#harvAll').disabled = !ripeN;
  const uh = R.LOG_UPS.map(u => { const lv = R.lup(g, u.id), mx = lv >= u.max, c = u.cost(lv); return `<div class="lup"><b>${u.name}</b><em>${lv}/${u.max}</em><p>${u.desc}</p><button class="buy" data-act="logUp" data-k="${u.id}" ${mx || g.mush < c ? 'disabled' : ''}>${mx ? '끝' : fmt(c)}</button></div>` }).join('');
  if ($('#logUps').innerHTML !== uh) $('#logUps').innerHTML = uh;
  const dh = `<h3>버섯 도감 <span>${R.dexFound(g)} / ${R.SPECIES.length}</span></h3><p class="dsum">버섯 수확 보너스 <b>+${(R.dexBonus(g) * 100).toFixed(0)}%</b> · 새로 찾으면 2%, 별마다 1% (10·50·200개)</p><div class="dgrid">` + R.SPECIES.map(X => { const c = g.dex[X.id] || 0, st = R.dexStars(g, X.id); return `<div class="dc r${X.rar} ${c ? '' : 'un'}">${mushSvg(X, !c)}<b>${c ? X.name : '???'}</b><i>${c ? `${fmt(c)}개 ${'★'.repeat(st)}${'☆'.repeat(3 - st)}` : R.RAR_NAME[X.rar]}</i></div>` }).join('') + '</div>';
  if ($('#dex').innerHTML !== dh) $('#dex').innerHTML = dh;
}

/* ---------- 마을 회관: 숙성 항아리, 의뢰, 기여 순위 ---------- */
const agoTxt = ms => { const m = Math.floor(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분` };
function renderHall() {
  const g = cur(); if (!g) return; const t = hostNow(), cap = R.jarCap(g);
  const jh = '<h3>숙성 항아리</h3><p class="hsub">버섯을 담가 두면 오래 둘수록 불어나요. 30분부터 익기 시작하고 이틀이면 다 익어요. 열 때 열에 한 번은 대박(2배).</p>' + [0, 1, 2].map(i => { const j = (g.jars || [])[i];
    if (!j) return `<div class="jar"><div class="jpot empty"></div><div class="jinfo"><b>빈 항아리</b><p>한 번에 ${fmt(cap)}까지 담을 수 있어요</p><div class="jbtn"><button class="buy" data-act="jarPut" data-i="${i}" data-f="0.5" ${g.mush < 2 ? 'disabled' : ''}>절반 담그기</button><button class="buy" data-act="jarPut" data-i="${i}" data-f="1" ${g.mush < 2 ? 'disabled' : ''}>가득 담그기</button></div></div></div>`;
    const el = t - j.at, h = el / 3.6e6, m = R.jarMult(h), ripe = h >= .5, nx = [[.5, '30분'], [2, '2시간'], [8, '8시간'], [24, '하루'], [48, '이틀']].find(x => h < x[0]);
    return `<div class="jar"><div class="jpot ${ripe ? 'ripe' : ''}"><i style="height:${Math.min(100, 20 + h / 48 * 80).toFixed(0)}%"></i></div><div class="jinfo"><b>${fmt(j.amt)} 담금 · ${agoTxt(el)}째</b><p>${ripe ? `지금 열면 <em>×${m.toFixed(2)}</em> · ${fmt(j.amt * m)}` : `아직 덜 익었어요 · ${Math.ceil(30 - el / 60000)}분 뒤부터 불어나요`}${nx ? `<br>${nx[1]}째에는 ×${R.jarMult(nx[0]).toFixed(2)}` : '<br>다 익었어요'}</p><div class="jbtn"><button class="buy ${ripe ? 'hotb' : ''}" data-act="jarOpen" data-i="${i}">${ripe ? '열기' : '그냥 꺼내기'}</button></div></div></div>` }).join('');
  if ($('#hallJars').innerHTML !== jh) $('#hallJars').innerHTML = jh;
  const qh = `<h3>의뢰 게시판</h3><p class="hsub">다 같이 채워요. 끝낼 때마다 버섯과 도장 하나, 도장 셋마다 훈장 하나. 지금 도장 ${(g.stamp | 0) % 3} / 3</p>` + (g.quests || []).map((q, i) => { const done = q.have >= q.need; return `<div class="quest ${done ? 'done' : ''}"><b>${R.QUEST[q.type].text(q.need)}</b><span class="tbar"><i style="width:${(q.have / q.need * 100).toFixed(0)}%"></i></span><p>${fmt(q.have)} / ${fmt(q.need)}</p><button class="buy ${done ? 'hotb' : ''}" data-act="claim" data-i="${i}" ${done ? '' : 'disabled'}>${done ? '보상 받기' : '진행 중'}</button></div>` }).join('');
  if ($('#hallQuests').innerHTML !== qh) $('#hallQuests').innerHTML = qh;
  const W = Object.entries(g.who || {}).map(([cid, w]) => Object.assign({ cid }, w)), top = k => { const b = W.slice().sort((a, b) => (b[k] || 0) - (a[k] || 0))[0]; return b && b[k] > 0 ? b.cid : null }, T = { click: top('click'), give: top('give'), harv: top('harv'), evt: top('evt') }, TN = { click: '손가락왕', give: '큰손', harv: '버섯박사', evt: '해결사' };
  const rh = '<h3>기여 순위</h3><p class="hsub">이 농장에서 누가 무엇을 얼마나 했는지예요.</p><div class="rk head"><span>이름</span><span>누르기</span><span>보탬</span><span>수확</span><span>이벤트</span></div>' + (W.length ? W.sort((a, b) => (b.click || 0) - (a.click || 0)).slice(0, 6).map(w => `<div class="rk ${w.cid === CID ? 'me' : ''}"><span>${esc(w.name || '친구')}${Object.keys(T).filter(k => T[k] === w.cid).map(k => `<i>${TN[k]}</i>`).join('')}</span><span>${fmt(w.click || 0)}</span><span>${fmt(w.give || 0)}</span><span>${fmt(w.harv || 0)}</span><span>${fmt(w.evt || 0)}</span></div>`).join('') : '<p class="hsub">아직 기록이 없어요. 눌러 보세요.</p>');
  const got = g.ach || [], ah = `<h3 style="margin-top:22px">업적 <span style="font-size:26px;color:var(--accent)">${got.length} / ${R.ACH.length}</span></h3><p class="hsub">하나마다 버섯 수확 +1%. 지금 +${got.length}%. 올려 보면 조건이 보여요.</p><div class="achs">` + R.ACH.map(a => `<i class="${got.includes(a.id) ? 'on' : ''}" data-tip="${esc(`<b>${a.name}</b>${a.desc}`)}"></i>`).join('') + '</div>';
  if ($('#hallRank').innerHTML !== rh + ah) $('#hallRank').innerHTML = rh + ah;
}

/* ---------- 계획판 ---------- */
function renderBoard() {
  const g = cur(); if (!g) return; const ro = false;
  let h = R.NODE_COLS.map((c, i) => `<div class="colLab disp" style="position:absolute;left:${140 + i * 300}px">${c}</div>`).join('');
  h += R.NODES.map(n => { const done = R.has(g, n.id), open = R.nodeOpen(g, n.id), x = 150 + n.col * 300, y = 840 - n.row * 128;
    return (n.row ? `<div style="position:absolute;left:${x + 118}px;top:${y + 108}px;width:4px;height:20px;background:${done ? 'var(--accent)' : 'var(--muted)'}"></div>` : '') + `<button class="note ${done ? 'done' : open ? 'open' : 'lockd'}" style="position:absolute;left:${x}px;top:${y}px" data-act="node" data-id="${n.id}" ${!open || ro ? 'disabled' : ''}><b>${n.name}</b><span>${done ? '열었어요' : `${ICON.medal}${n.cost}`}</span></button>` }).join('');
  $('#brdNodes').innerHTML = h;
  $('#brdSide').innerHTML = `<h3>훈장</h3><div id="brdMedal">${ICON.medal}${g.medals}</div><p style="font-size:19px;color:var(--muted);line-height:1.5">보스 스테이지(5의 배수)를 넘으면 1개, 레이드를 깨면 2개를 얻어요. 아래 쪽지부터 차례로 열 수 있어요.</p>
    <h3 style="margin-top:26px">지금 내 농장</h3><dl><dt>초당 버섯</dt><dd>${fmt(R.baseMps(g))}</dd><dt>돌파한 스테이지</dt><dd>${g.stage}</dd><dt>스테이지 배율</dt><dd>×${R.stageMult(g).toFixed(2)}</dd><dt>레이드 배율</dt><dd>×${R.raidMult(g).toFixed(2)}</dd><dt>누른 횟수</dt><dd>${fmt(g.stats.clicks)}</dd><dt>쓰다듬은 횟수</dt><dd>${fmt(g.stats.pets)}</dd><dt>황금 송로</dt><dd>${fmt(g.stats.golds)}</dd><dt>연 쪽지</dt><dd>${g.nodes.length} / ${R.NODES.length}</dd></dl>`;
  $('#brdBack').classList.toggle('hidden', ro);
}

/* ---------- 캔버스: 공통 ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d'), BG = {};
let parts = [], nums = [], shake = 0, lastT = performance.now();
function drawImg(im, cx, by, h, flip, alpha) { if (!im.complete || !im.naturalWidth) return 0; const w = h * im.naturalWidth / im.naturalHeight; ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.translate(cx, by); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); return w }
function bar(x, y, w, h, p, col) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, p)), h); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h) }
function label(t, x, y, size, col, stroke, font) { ctx.font = `${size}px ${font || '"Black Han Sans","Noto Sans KR",sans-serif'}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = '#2b2118'; ctx.strokeText(t, x, y) } ctx.fillStyle = col; ctx.fillText(t, x, y) }
function puff(x, y, n, cols) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 500, vy: -200 - Math.random() * 400, life: .5 + Math.random() * .3, c: cols[i % cols.length], s: 8 + Math.random() * 12 }) }
function num(t, x, y, size, c, extra) { if (nums.length > 70) nums.shift(); nums.push(Object.assign({ t: String(t), x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 24, size, c, life: .9, max: .9, rot: (Math.random() - .5) * .2 }, extra)) }
function burst(x, y, n) { for (let i = 0; i < n; i++) parts.push({ sx: x + (Math.random() - .5) * 160, sy: y + (Math.random() - .5) * 60, x, y, to: [250, 80], life: .6 + Math.random() * .4, max: 1, mush: 1, c: ['#c8432a', '#c9a06a', '#f6ecd4'][i % 3] }) }
function drawMush(x, y, s, cap, squash) { const q = squash || 0; ctx.save(); ctx.translate(x, y); ctx.scale(1 + q * .18, 1 - q * .2); ctx.fillStyle = '#f6ecd4'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-s * .22, -s * .62, s * .44, s * .62, s * .14); ctx.fill(); ctx.stroke(); ctx.fillStyle = cap; ctx.beginPath(); ctx.moveTo(-s * .62, -s * .56); ctx.bezierCurveTo(-s * .62, -s * 1.3, s * .62, -s * 1.3, s * .62, -s * .56); ctx.bezierCurveTo(s * .3, -s * .42, -s * .3, -s * .42, -s * .62, -s * .56); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f6ecd4'; ctx.beginPath(); ctx.arc(-s * .22, -s * .86, s * .1, 0, 7); ctx.arc(s * .18, -s * .92, s * .08, 0, 7); ctx.fill(); ctx.restore() }
function drawFx(dt) {
  parts = parts.filter(p => (p.life -= dt) > 0); parts.forEach(p => { if (p.to) { const k = 1 - p.life / p.max, e = k * k; p.x = p.sx + (p.to[0] - p.sx) * e; p.y = p.sy + (p.to[1] - p.sy) * e - Math.sin(k * Math.PI) * 140 } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt } ctx.globalAlpha = Math.min(1, p.life * 3); if (p.mush) drawMush(p.x, p.y, 26, p.c); else { ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s) } }); ctx.globalAlpha = 1;
  nums = nums.filter(n => (n.life -= dt) > 0); nums.forEach(n => { const k = 1 - n.life / n.max; ctx.globalAlpha = Math.min(1, n.life * 3); const s = n.size * (k < .12 ? .6 + k * 4 : 1.08 - k * .1); ctx.save(); ctx.translate(n.x, n.y - k * 80); ctx.rotate(n.rot); if (n.d20) { ctx.fillStyle = '#e8b03a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + k * 6; ctx.lineTo(-s * .95 + Math.cos(a) * 24, -s * .4 + Math.sin(a) * 24) } ctx.closePath(); ctx.fill(); ctx.stroke(); label('20', -s * .95, -s * .4 + 9, 22, '#2b2118') } label(n.t, 0, 0, s, n.c, Math.max(5, s * .16)); ctx.restore() }); ctx.globalAlpha = 1;
}
function bgForest(key) {
  if (BG[key]) return BG[key]; const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, key === 'title' ? '#13261b' : '#1f3a2a'); g.addColorStop(1, '#2b4a36'); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
  const pines = (y, col, n, h, off) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const px = i * (1920 / (n - 1)) - 40 + (i % 2) * 46 + off, hh = h * (0.85 + ((i * 37) % 10) / 30); x.beginPath(); x.moveTo(px, y - hh); x.lineTo(px + hh * .4, y); x.lineTo(px - hh * .4, y); x.fill() } };
  pines(600, '#152b1f', 13, 340, 0); pines(660, '#183020', 15, 250, 60);
  x.fillStyle = '#2d5538'; x.fillRect(0, 640, 1920, 440); x.fillStyle = '#376544'; [[120, 700, 420, 56], [1080, 770, 520, 64], [640, 830, 300, 40], [1500, 690, 300, 40]].forEach(r => x.fillRect(...r));
  return BG[key] = c;
}
function bgFarm() {
  if (BG.farm) return BG.farm; const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#f3e9cf'); g.addColorStop(1, '#e8dcbf'); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
  const pines = (y, col, n, h, off) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const px = i * (1920 / (n - 1)) - 40 + (i % 2) * 46 + off, hh = h * (0.85 + ((i * 37) % 10) / 30); x.beginPath(); x.moveTo(px, y - hh); x.lineTo(px + hh * .4, y); x.lineTo(px - hh * .4, y); x.fill() } };
  pines(500, '#b7c79a', 14, 230, 0); pines(520, '#9cb183', 12, 170, 70);
  x.fillStyle = '#a9c47a'; x.fillRect(0, 500, 1920, 580); x.fillStyle = '#9ab86c'; [[60, 560, 380, 40], [760, 600, 420, 46], [300, 900, 520, 50], [900, 960, 300, 40]].forEach(r => x.fillRect(...r));
  x.fillStyle = '#d6c08c'; x.beginPath(); x.ellipse(610, 880, 520, 150, 0, 0, 7); x.fill();
  x.fillStyle = '#8a5c3a'; for (let i = 0; i < 16; i++) { x.fillRect(20 + i * 82, 470, 12, 60) } x.fillRect(0, 486, 1300, 10); x.fillRect(0, 510, 1300, 8);
  return BG.farm = c;
}
function drawTitle(t) { ctx.drawImage(bgForest('title'), 0, 0); drawImg(pic(FULL('hanato')), 1500 + Math.sin(t / 900) * 6, 1040 + Math.sin(t / 700) * 8, 860); drawImg(pic(FULL('luna')), 1160, 1060 + Math.sin(t / 800 + 1) * 8, 560, false, .95); for (let i = 0; i < 5; i++) drawMush(760 + i * 70 + (i % 2) * 20, 1010 - (i % 3) * 14, 44 + (i % 3) * 12, ['#c8432a', '#c9a06a', '#6b4fa0'][i % 3]) }

/* ---------- 캔버스: 농장 ---------- */
const STUMP = [610, 720], MUSH_AT = [[-90, -30, 62, 0], [10, -52, 86, 1], [100, -22, 58, 2], [-30, 10, 50, 1], [60, 22, 46, 0], [-140, 12, 40, 2], [150, 18, 38, 1], [-60, -70, 44, 2], [70, -84, 40, 0]];
let squash = 0, sprites = [], spritesKey = '';
function syncSprites(g) { const key = g.gens.join(); if (key === spritesKey) return; spritesKey = key; const old = sprites; sprites = []; const hi = R.GENS.map((G, i) => i).filter(i => i >= 8 && R.GENS[i].kind === 'a' && g.gens[i] > 0).slice(-6); R.GENS.forEach((G, i) => { if (G.kind !== 'a') return; const n = i < 8 ? Math.min(2, g.gens[i]) : hi.includes(i) ? 1 : 0; for (let k = 0; k < n; k++) sprites.push(old.find(s => s.i === i && s.k === k) || { i, k, x: 150 + Math.random() * 950, y: 880 + Math.random() * 50, tx: 0, ty: 0, wait: Math.random() * 2, flip: false, heart: 0 }) }) }
function drawAnimal(sp, t) {
  const id = R.GENS[sp.i].id, c = GEN_COL[id], hop = sp.wait > 0 ? 0 : Math.abs(Math.sin(t / 110 + sp.k)) * 10; ctx.save(); ctx.translate(sp.x, sp.y - hop); if (sp.flip) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, hop + 4, 38, 9, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  if (id === 'squirrel') { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.bezierCurveTo(-74, -20, -66, -84, -30, -70); ctx.bezierCurveTo(-46, -50, -28, -30, -22, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -22, 26, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(20, -46, 18, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(14, -74); ctx.lineTo(22, -62); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f6ecd4'; ctx.beginPath(); ctx.ellipse(6, -16, 12, 13, 0, 0, 7); ctx.fill() }
  else if (id === 'hedgehog') { ctx.fillStyle = '#5a4030'; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI, r = i % 2 ? 44 : 34; ctx.lineTo(-6 + Math.cos(a) * r, -8 + Math.sin(a) * r) } ctx.lineTo(30, -4); ctx.lineTo(-40, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e9d2a8'; ctx.beginPath(); ctx.ellipse(24, -14, 22, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); drawMush(-14, -40, 20, '#c8432a') }
  else if (id === 'mole') { ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 16, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -18, 26, 28, 0, Math.PI, 0); ctx.lineTo(26, -4); ctx.lineTo(-26, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff9fb0'; ctx.beginPath(); ctx.arc(10, -26, 6, 0, 7); ctx.fill(); ctx.stroke() }
  else { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-38, -22, 22, 10, -.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b2118'; ctx.fillRect(-52, -30, 6, 14); ctx.fillRect(-40, -34, 6, 14); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -24, 30, 26, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(22, -50, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.ellipse(24, -50, 16, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(8, -64); ctx.lineTo(10, -78); ctx.lineTo(20, -68); ctx.fill(); ctx.stroke() }
  if (id !== 'hedgehog' && id !== 'mole') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(id === 'raccoon' ? 28 : 26, id === 'raccoon' ? -51 : -48, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(id === 'raccoon' ? 29 : 27, id === 'raccoon' ? -51 : -48, 2.4, 0, 7); ctx.fill() } else { ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(id === 'mole' ? -4 : 30, id === 'mole' ? -30 : -18, 3, 0, 7); ctx.fill() }
  ctx.restore();
}
// 지은 건물이 울타리 너머에 실제로 선다. 단계가 오를수록 커진다
const TOWN_COL = { bell: '#e8b03a', mill: '#c9a06a', inn: '#c8432a', dojo: '#8a5c3a', spa: '#7fb0e0', market: '#d9903a', library: '#6b4fa0', lamp: '#f2c84b', bakery: '#e9b97a', garden: '#ff8fb3', clock: '#5a6a8a', wellt: '#3f9fb0', statue: '#f2c84b', harbor: '#2f5f8a' };
function drawTown(g, t) {
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3;
  R.TOWN.forEach((T, i) => { const lv = R.tlv(g, T.id); if (!lv) return; const x = 70 + i * 84, by = 470, tall = ['bell', 'clock', 'lamp'].includes(T.id), w = tall ? 30 : 50 + lv * 2, h = (tall ? 62 : 30) + lv * (tall ? 9 : 5), c = TOWN_COL[T.id];
    if (T.id === 'statue') { ctx.fillStyle = '#b9b2a6'; ctx.fillRect(x - 16, by - 14, 32, 14); ctx.strokeRect(x - 16, by - 14, 32, 14); drawMush(x, by - 14, 20 + lv * 4, '#f2c84b'); return }
    if (T.id === 'garden') { for (let k = 0; k < 3 + lv; k++) { const fx = x - 26 + k * 9, fy = by - 6 - (k % 2) * 6; ctx.fillStyle = ['#ff8fb3', '#fff27a', '#bfe3ff'][k % 3]; ctx.beginPath(); ctx.arc(fx, fy, 5, 0, 7); ctx.fill(); ctx.stroke() } return }
    if (T.id === 'wellt') { ctx.fillStyle = '#9a8e84'; ctx.fillRect(x - 18, by - 22, 36, 22); ctx.strokeRect(x - 18, by - 22, 36, 22); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 24, by - 34 - lv * 3); ctx.lineTo(x, by - 52 - lv * 4); ctx.lineTo(x + 24, by - 34 - lv * 3); ctx.closePath(); ctx.fill(); ctx.stroke(); return }
    ctx.fillStyle = '#f1e2c4'; ctx.fillRect(x - w / 2, by - h, w, h); ctx.strokeRect(x - w / 2, by - h, w, h);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w / 2 - 6, by - h); ctx.lineTo(x, by - h - (tall ? 22 : 20 + lv * 2)); ctx.lineTo(x + w / 2 + 6, by - h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b2118'; ctx.fillRect(x - 5, by - 16, 10, 16);
    if (T.id === 'mill') { ctx.save(); ctx.translate(x, by - h - 4); ctx.rotate(t / 900); ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 - lv * 2); ctx.stroke() } ctx.restore(); ctx.lineWidth = 3 }
    if (T.id === 'lamp') { ctx.fillStyle = `rgba(255,225,120,${.5 + Math.sin(t / 400) * .3})`; ctx.beginPath(); ctx.arc(x, by - h + 12, 14, 0, 7); ctx.fill() }
    if (T.id === 'clock' || T.id === 'bell') { ctx.fillStyle = '#fff9e8'; ctx.beginPath(); ctx.arc(x, by - h + 16, 9, 0, 7); ctx.fill(); ctx.stroke() }
  });
}
function drawEvt(g, t, hn) {
  const e = g.evt; if (!e || e.until <= hn) return; const p = Math.min(1, e.cnt / e.goal), left = Math.ceil((e.until - hn) / 1000);
  if (e.k === 'boar') { const x = 900 + Math.sin(t / 90) * 5 - p * 60, y = 790 + Math.abs(Math.sin(t / 140)) * -10; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, 800, 110, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b4a36'; ctx.beginPath(); ctx.ellipse(x + 20, y - 62, 104, 66, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x - 70, y - 54, 54, 46, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e9b0a0'; ctx.beginPath(); ctx.ellipse(x - 112, y - 46, 20, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 96, y - 34); ctx.lineTo(x - 104, y - 66); ctx.lineTo(x - 84, y - 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b2118'; ctx.beginPath(); ctx.arc(x - 78, y - 70, 6, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 96, y - 88); ctx.lineTo(x - 66, y - 80); ctx.stroke(); ctx.fillStyle = '#4a3226'; ctx.fillRect(x - 20, y - 14, 18, 22); ctx.fillRect(x + 60, y - 14, 18, 22) }
  else for (let i = 0; i < 16; i++) { const fx = 120 + ((i * 137) % 1000), ph = ((t / 1000 * (0.5 + (i % 5) * 0.12)) + i * 0.37) % 1; drawMush(fx + Math.sin(t / 300 + i) * 10, 200 + ph * 760, 22 + (i % 3) * 6, ['#c8432a', '#e8b03a', '#b03c62'][i % 3]) }
  const bx = 300, by = 250, bw = 620; ctx.fillStyle = 'rgba(43,33,24,.85)'; ctx.fillRect(bx - 10, by - 44, bw + 20, 84); bar(bx, by, bw, 24, p, e.k === 'boar' ? '#e0583a' : '#e8b03a');
  label(`${e.k === 'boar' ? '멧돼지 습격' : '버섯 비'} · 다 같이 눌러요 ${e.cnt} / ${e.goal} · ${left}초`, bx + bw / 2, by - 12, 26, '#f6ecd4', 0, '"Noto Sans KR",sans-serif');
}
function heart(x, y, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + s * .9); ctx.bezierCurveTo(x - s * 1.4, y - s * .2, x - s * .6, y - s * 1.1, x, y - s * .3); ctx.bezierCurveTo(x + s * .6, y - s * 1.1, x + s * 1.4, y - s * .2, x, y + s * .9); ctx.fill(); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.stroke() }
function drawFarm(t, dt) {
  const g = cur(); ctx.drawImage(bgFarm(), 0, 0); if (!g) return; const hn = hostNow(); syncSprites(g);
  const tag = (txt, x, y) => { ctx.font = '700 18px "Noto Sans KR",sans-serif'; const w = ctx.measureText(txt).width + 22; ctx.fillStyle = '#f6ecd4'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.fillRect(x - w / 2, y - 22, w, 30); ctx.strokeRect(x - w / 2, y - 22, w, 30); ctx.fillStyle = '#2b2118'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y) };
  // 버섯밭들
  if (g.gens[4]) { ctx.fillStyle = '#8a5c3a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; for (let r = 0; r < 3; r++) { ctx.fillRect(90, 560 + r * 44, 260, 12); ctx.strokeRect(90, 560 + r * 44, 260, 12); for (let i = 0; i < 5; i++) drawMush(120 + i * 50, 560 + r * 44, 22, '#8a5c3a') } ctx.fillRect(84, 540, 12, 150); ctx.fillRect(344, 540, 12, 150); tag(`표고 선반 ${g.gens[4]}`, 220, 720) }
  if (g.gens[6]) { ctx.fillStyle = 'rgba(200,225,235,.75)'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(880, 690); ctx.lineTo(880, 590); ctx.lineTo(1010, 520); ctx.lineTo(1140, 590); ctx.lineTo(1140, 690); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(1010, 520); ctx.lineTo(1010, 690); ctx.moveTo(880, 590); ctx.lineTo(1140, 590); ctx.stroke(); for (let i = 0; i < 4; i++) drawMush(915 + i * 62, 688, 30, '#6b4fa0'); tag(`달버섯 온실 ${g.gens[6]}`, 1010, 724) }
  if (g.gens[0]) { for (let i = 0; i < Math.min(4, g.gens[0]); i++) { const x = 150 + i * 66, y = 820 + (i % 2) * 20; ctx.fillStyle = '#b9703a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 24, y - 30); ctx.lineTo(x + 24, y - 30); ctx.lineTo(x + 17, y + 6); ctx.lineTo(x - 17, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); drawMush(x, y - 30, 26, '#c8432a') } tag(`송이 화분 ${g.gens[0]}`, 250, 888) }
  if (g.gens[2]) { ctx.fillStyle = '#b98552'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(880, 800, 250, 56, 28); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e9d2a8'; ctx.beginPath(); ctx.ellipse(1128, 828, 16, 28, 0, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 5; i++) drawMush(910 + i * 46, 802, 24, '#c9a06a'); tag(`느타리 통나무 ${g.gens[2]}`, 1005, 892) }
  drawTown(g, t);
  if (g.gens[10]) { drawMush(712, 640, 128, '#3f8f5a'); for (let i = 0; i < 4; i++) drawMush(660 + i * 34, 520 + (i % 2) * 14, 16, '#c8432a'); tag(`천년 버섯나무 ${g.gens[10]}`, 730, 462) }
  if (g.gens[8]) { ctx.fillStyle = '#6a6470'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(470, 640, 100, 92, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#231b17'; ctx.beginPath(); ctx.ellipse(470, 640, 62, 58, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(191,227,255,${.5 + Math.sin(t / 300 + i * 1.7) * .4})`; ctx.beginPath(); ctx.arc(436 + i * 17, 612 - (i % 3) * 12, 4, 0, 7); ctx.fill() } tag(`반딧불 동굴 ${g.gens[8]}`, 440, 540) }
  // 그루터기
  const [sx, sy] = STUMP; squash = Math.max(0, squash - dt * 6);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(sx, sy + 96, 230, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5c3a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx - 190, sy); ctx.lineTo(sx - 210, sy + 96); ctx.quadraticCurveTo(sx, sy + 130, sx + 210, sy + 96); ctx.lineTo(sx + 190, sy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c9a06a'; ctx.beginPath(); ctx.ellipse(sx, sy, 190, 50, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#a8804e'; ctx.lineWidth = 4; [130, 80, 36].forEach(r => { ctx.beginPath(); ctx.ellipse(sx, sy, r, r * .26, 0, 0, 7); ctx.stroke() });
  const cnt = Math.min(MUSH_AT.length, 3 + Math.floor(Math.log10(g.total + 1)));
  MUSH_AT.slice(0, cnt).sort((a, b) => a[1] - b[1]).forEach(([dx, dy, s, c], i) => drawMush(sx + dx, sy + dy + 6, s * (1 + Math.sin(t / 600 + i) * .02), ['#c8432a', '#d9903a', '#b03c62'][c], squash));
  // 소동물
  for (const sp of sprites) { if (sp.wait > 0) { sp.wait -= dt; if (sp.wait <= 0) { sp.tx = 130 + Math.random() * 1000; sp.ty = 790 + Math.random() * 140; if (Math.hypot(sp.tx - sx, sp.ty - sy - 60) < 250) sp.ty = 900 + Math.random() * 30 } } else { const dx = sp.tx - sp.x, dy = sp.ty - sp.y, d = Math.hypot(dx, dy); if (d < 6) sp.wait = 1 + Math.random() * 3; else { sp.x += dx / d * 70 * dt; sp.y += dy / d * 70 * dt; sp.flip = dx < 0 } } }
  sprites.slice().sort((a, b) => a.y - b.y).forEach(sp => { drawAnimal(sp, t); if (sp.heart > 0) { sp.heart -= dt; heart(sp.x, sp.y - 110 - (1.2 - sp.heart) * 30, 14, '#ff8fa3') } else if ((g.pets[sp.i] || 0) <= hn && sp.k === 0) heart(sp.x, sp.y - 104 + Math.sin(t / 250) * 5, 10, '#ffd0d8') });
  // 황금 송로
  drawEvt(g, t, hn);
  if (g.gold && g.gold.until > hn) { const x = g.gold.x * 1200, y = g.gold.y * 1080, p = .5 + Math.sin(t / 120) * .5; ctx.fillStyle = `rgba(255,220,110,${.25 + p * .25})`; ctx.beginPath(); ctx.arc(x, y - 40, 70 + p * 10, 0, 7); ctx.fill(); drawMush(x, y, 60 + p * 4, '#f2c84b'); label('황금 송로!', x, y - 100, 28, '#f2c84b', 6) }
  for (const cid in PRES) { const p = PRES[cid]; if (cid === CID || p.s !== 'base' || now() - p.t > 6000 || !players().some(q => q.cid === cid)) continue;
    p.dx = p.dx === undefined ? p.x : p.dx + (p.x - p.dx) * Math.min(1, dt * 12); p.dy = p.dy === undefined ? p.y : p.dy + (p.y - p.dy) * Math.min(1, dt * 12);
    ctx.fillStyle = colorOf(cid); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p.dx, p.dy); ctx.lineTo(p.dx + 8, p.dy + 28); ctx.lineTo(p.dx + 22, p.dy + 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    label(nameOf(cid), p.dx + 40, p.dy + 50, 18, '#fff', 5, '"Noto Sans KR",sans-serif');
    if (p.say && now() - p.sayT < 5000) { ctx.font = '700 20px "Noto Sans KR",sans-serif'; const w = ctx.measureText(p.say).width + 24; ctx.fillStyle = '#f6ecd4'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.fillRect(p.dx + 20, p.dy - 44, w, 34); ctx.strokeRect(p.dx + 20, p.dy - 44, w, 34); ctx.fillStyle = '#2b2118'; ctx.textAlign = 'left'; ctx.fillText(p.say, p.dx + 32, p.dy - 20) } }
  drawFx(dt);
}
function farmClick(x, y) {
  const g = cur(); if (!g || x > 1230) return; const hn = hostNow();
  if (g.gold && g.gold.until > hn && Math.hypot(x - g.gold.x * 1200, y - (g.gold.y * 1080 - 40)) < 85) { if (isClient()) g.gold = null; farmAct({ t: 'gold', id: g.gold ? g.gold.id : 0 }); return }
  for (const sp of sprites) if (Math.hypot(x - sp.x, y - (sp.y - 36)) < 56) { if ((g.pets[sp.i] || 0) <= hn) { if (isClient()) g.pets[sp.i] = hn + R.PET_CD; farmAct({ t: 'pet', i: sp.i }) } else { sp.heart = .5; SND.play('click') } return }
  if (Math.hypot((x - STUMP[0]) / 1.25, y - STUMP[1] - 20) > 220) return;
  const t = now(); clickTimes = clickTimes.filter(v => v > t - 1000); if (clickTimes.length >= 20) return; clickTimes.push(t);
  const crit = Math.random() < R.CRIT_P; let got; const me = players().find(p => p.cid === CID); if (me) me.last = hn;
  if (isClient()) { got = R.clickValue(g, hn, chorusN()) * (crit ? R.critX(g) : 1); g.mush += got; g.stats.clicks++; ui.pend.n++; if (crit) ui.pend.c++ }
  else { got = R.clicks(S, t, 1, crit ? 1 : 0, chorusN()); tapEvt(CID, 1) }
  if (NET.mode !== 'solo' && NET.raw) NET.raw.send({ to: '*', d: { t: 'tap', x: Math.round(x), y: Math.round(y), c: crit ? 1 : 0 } });
  squash = 1; num('+' + fmt(got) + (crit ? '!' : ''), x, y - 20, crit ? 60 : 40, crit ? '#f2c84b' : '#fff', crit ? { d20: 1 } : null); burst(x, y, crit ? 6 : 2); SND.play(crit ? 'crit' : 'touch', 30); if (crit) shake = 6;
}
let clickTimes = [];
setInterval(() => { if (isClient() && ui.pend.n && NET.link && NET.link.send({ t: 'click', n: ui.pend.n, c: ui.pend.c })) ui.pend = { n: 0, c: 0 } }, 160);

/* ---------- 캔버스: 전투 ---------- */
const disp = {}, hanim = {}, HERO_Y = [846, 874, 840, 870], SLOT_X = [300, 470, 700, 860];
const hx = h => SLOT_X[h.slot], hy = h => HERO_Y[h.slot];
function foePos(e) { const o = R.order(B), i = o.indexOf(e), F = R.FOES[e.type]; if (F.boss) return [1420, 880]; return [1090 + i * 168 - (o.some(x => R.FOES[x.type].boss) ? -330 + i * 60 : 0), 846 + (i % 2) * 30] }
function drawBattle(t, dt) {
  ctx.save(); if (shake > 0 && SET.shake) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake = Math.max(0, shake - dt * 60) } else shake = 0;
  ctx.drawImage(bgForest('battle'), 0, 0); if (!B) { ctx.restore(); return }
  const sel = B.heroes.find(h => h.id === ui.sel), armS = ui.arm == null || !sel ? null : ui.arm === 'atk' ? { tg: 'foe' } : R.HEROES[sel.id].skills[ui.arm], pulse = .5 + Math.sin(t / 140) * .5;
  B.heroes.slice().sort((a, b) => hy(a) - hy(b)).forEach(h => {
    const a = hanim[h.id] || (hanim[h.id] = { lunge: 0, flash: 0 }); a.lunge *= Math.pow(.002, dt); a.flash = Math.max(0, a.flash - dt * 4);
    const x = hx(h) + a.lunge + (a.flash > 0 ? (Math.random() - .5) * 8 : 0), y = hy(h), H = HERO_H[h.id], bob = h.down ? 0 : Math.sin(t / 420 + h.slot) * 5;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 90, 16, 0, 0, 7); ctx.fill();
    if (h.id === ui.sel && mine(h) && B.phase === 'party') { ctx.strokeStyle = '#e8b03a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 104 + pulse * 6, 22, 0, 0, 7); ctx.stroke() }
    if (armS && (armS.tg === 'ally' && !h.down || armS.tg === 'down' && h.down)) { ctx.strokeStyle = '#9fe08a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 110 + pulse * 8, 24, 0, 0, 7); ctx.stroke() }
    if (h.down) { ctx.save(); ctx.translate(x, y); ctx.rotate(-1.2); ctx.filter = 'grayscale(1) brightness(.7)'; drawImg(pic(FULL(h.id)), 0, 40, H * .9); ctx.restore(); ctx.filter = 'none' }
    else { if (a.flash > 0) ctx.filter = 'brightness(1.8) saturate(.6)'; else if (h.done || !h.ap) ctx.filter = 'saturate(.55) brightness(.85)'; drawImg(pic(FULL(h.id)), x, y + bob, H); ctx.filter = 'none' }
    const top = y - H - 26; bar(hx(h) - 70, top, 140, 12, h.hp / h.mhp, '#e0583a');
    if (h.bind && !h.down) { ctx.strokeStyle = '#3e6a2e'; ctx.lineWidth = 14; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y - H * (.25 + i * .22), 84 - i * 6, 20, Math.sin(t / 300 + i) * .12, 0, 7); ctx.stroke() } }
    if (h.buf.taunt || h.buf.endure) { ctx.strokeStyle = h.buf.endure ? '#9fe08a' : '#e8b03a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + 70, y - H * .5, 60, -1.2, 1.2); ctx.stroke() }
    h._r = [hx(h) - 90, y - H, 180, H + 20];
  });
  R.order(B).slice().sort((a, b) => foePos(a)[1] - foePos(b)[1]).forEach(e => {
    const [tx, ty] = foePos(e), d = disp[e.id] || (disp[e.id] = { x: 2050, flash: 0, lunge: 0 }); d.x += (tx - d.x) * Math.min(1, dt * 9); d.flash = Math.max(0, d.flash - dt * 5); d.lunge *= Math.pow(.002, dt);
    const F = R.FOES[e.type], H = FOE_H[e.type] || 220, x = d.x - d.lunge, y = ty, bob = e.stun ? 0 : Math.sin(t / 380 + e.id) * 4;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 4, H * .32, 14, 0, 0, 7); ctx.fill();
    const can = sel && mine(sel) && canAct(sel) && R.targets(B, sel).includes(e);
    if (can && (armS ? armS.tg === 'foe' : true)) { ctx.strokeStyle = armS ? `rgba(200,67,42,${.6 + pulse * .4})` : 'rgba(246,236,212,.35)'; ctx.lineWidth = armS ? 9 : 5; ctx.beginPath(); ctx.ellipse(x, y + 4, H * .36 + (armS ? pulse * 8 : 0), 20, 0, 0, 7); ctx.stroke() }
    if (d.flash > 0) ctx.filter = 'brightness(2.2)'; else if (e.weak) ctx.filter = 'saturate(.5) brightness(.85) hue-rotate(60deg)';
    const w = drawImg(pic(FULL(e.type)), x + (d.flash > 0 ? 6 : 0), y + bob, H, e.type !== 'ivy'); ctx.filter = 'none'; d.w = w || H; d.h = H; d.y = y;
    const top = y - H - 20, bw = F.boss ? 320 : 130; bar(x - bw / 2, top, bw, F.boss ? 18 : 12, e.hp / e.mhp, '#86c766'); label(fmt(e.hp), x, top - 6, 20, '#f6ecd4', 5);
    // 다음 행동
    const it = e.intent; if (it) { const who = it.t && B.heroes.find(h => h.id === it.t), txt = R.INTENT[it.k] + (it.d ? ' ' + fmt(it.d * (e.weak ? .6 : 1)) : '') + (it.all ? ' 전체' : who ? ' → ' + R.HEROES[who.id].name : '');
      ctx.font = '700 20px "Noto Sans KR",sans-serif'; const tw = ctx.measureText(txt).width + 28, by = top - 64; ctx.fillStyle = it.k === 'stun' ? '#d9cdb0' : it.d ? '#ffe1d6' : '#f6ecd4'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.fillRect(x - tw / 2, by, tw, 34); ctx.strokeRect(x - tw / 2, by, tw, 34); ctx.fillStyle = it.d ? '#a8321c' : '#2b2118'; ctx.textAlign = 'center'; ctx.fillText(txt, x, by + 24);
      if (F.boss && R.foeShield(e)) label('방패를 들었다 · 받는 피해 −70%', x, by - 12, 24, '#cdbf9f', 6); else if (F.boss && R.foeWeak(e)) label('힘을 모으는 중 · 약점! 피해 +50%', x, by - 12, 26, '#f2c84b', 6) }
    if (e.stun) for (let i = 0; i < 3; i++) { const a = t / 200 + i * 2.1; ctx.fillStyle = '#f2c84b'; ctx.fillRect(x + Math.cos(a) * 40 - 6, y - H * .9 + Math.sin(a) * 8, 12, 12) }
  });
  for (const k in disp) if (!B.foes.some(e => e.id == k)) delete disp[k];
  drawFx(dt); ctx.restore();
}
// 규칙에서 나온 일들을 화면과 소리로 옮긴다
function fx(evs) {
  for (const e of evs) {
    const hero = id => B && B.heroes.find(x => x.id === id);
    if (e.k === 'hit') { const d = disp[e.id], x = d ? d.x : 1300, y = d ? d.y - d.h * .55 : 600; if (d) d.flash = 1;
      if (e.c) { num(e.d + '!', x, y, 60, '#f2c84b', { d20: 1, life: 1.1, max: 1.1 }); SND.play('crit', 60); shake = Math.max(shake, 8) } else { num(e.d, x, y, e.s ? 28 : 42, e.s ? '#a89a80' : e.w ? '#f2c84b' : '#fff'); SND.play('hit', 40) }
      if (e.f) num('협공!', x, y - 54, 24, '#9fd0ff'); puff(x, y, 5, ['#f6ecd4', '#e8b03a']) }
    else if (e.k === 'act') { const h = hero(e.h); if (h) { (hanim[e.h] || (hanim[e.h] = { lunge: 0, flash: 0 })).lunge = 60; if (e.s !== 'atk') { num(e.n, hx(h), hy(h) - HERO_H[h.id] - 56, 38, '#fff', { life: 1.1, max: 1.1, rot: -.05 }); SND.play('skill', 80); puff(hx(h), hy(h) - 160, 10, [(SK_ICON[e.s] || ['#fff'])[0], '#f6ecd4']); if (e.s === 'tide') for (let i = 0; i < 40; i++) parts.push({ x: 950 + i * 22, y: 820, vx: 260, vy: -300 - Math.random() * 300, life: .7, c: '#7fb0e0', s: 14 }) } } }
    else if (e.k === 'eact') { const d = disp[e.id]; if (d) { d.lunge = e.i === 'stun' || e.i === 'aim' ? 0 : 70; num(R.INTENT[e.i], d.x, d.y - d.h - 120, 30, e.i === 'stun' ? '#cdbf9f' : '#ffb199', { rot: 0 }) } }
    else if (e.k === 'hh') { const h = hero(e.h); if (h) { (hanim[e.h] || (hanim[e.h] = { lunge: 0, flash: 0 })).flash = 1; num('-' + e.d, hx(h), hy(h) - HERO_H[h.id] * .6, 40, '#ff8a7a'); SND.play('hurt', 60); shake = Math.max(shake, 7) } }
    else if (e.k === 'die') { const d = disp[e.id], x = d ? d.x : 1300, y = d ? d.y - d.h * .4 : 700; puff(x, y, 18, ['#86c766', '#3e6a2e', '#f6ecd4']); SND.play('kill', 60); if (R.FOES[e.type].boss) shake = 26 }
    else if (e.k === 'heal') { const h = hero(e.h); if (h) { num('+' + e.v, hx(h), hy(h) - HERO_H[h.id] * .7, 34, '#9fe08a'); SND.play('heal', 150) } }
    else if (e.k === 'down') { const h = hero(e.h); if (h) num('쓰러짐!', hx(h), hy(h) - 200, 40, '#ff8a7a', { life: 1.2, max: 1.2 }); SND.play('down'); shake = 14 }
    else if (e.k === 'rev') { const h = hero(e.h); if (h) { num('일어났다!', hx(h), hy(h) - 240, 36, '#9fe08a'); puff(hx(h), hy(h) - 150, 14, ['#9fe08a', '#f6ecd4']) } }
    else if (e.k === 'vine') { const h = hero(e.h); if (h) num('묶임!', hx(h), hy(h) - 260, 34, '#86c766'); SND.play('vine', 80) }
    else if (e.k === 'slow') { const h = hero(e.h); if (h) num('둔화', hx(h), hy(h) - 260, 30, '#cfe0d8') }
    else if (e.k === 'dodge') { const h = hero(e.h); if (h) num('피했다!', hx(h), hy(h) - 240, 36, '#9fd0ff') }
    else if (e.k === 'turn') { SND.play('wave'); ui.sel = null }
    else if (e.k === 'ephase') { SND.play('boss', 400) }
    else if (e.k === 'start') { banner(B.kind === 'raid' ? '레이드!' : `스테이지 ${B.n}`, B.kind === 'raid' ? '아이비른의 체력을 깎아라' : R.regionOf(B.n), 1500) }
  }
}

/* ---------- 입력 ---------- */
function stagePt(ev) { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * 1920 / r.width, (ev.clientY - r.top) * 1080 / r.height] }
function foeAt(x, y) { let best = null, bd = 1e9; if (!B) return null; for (const e of B.foes) { const d = disp[e.id]; if (!d) continue; const w = Math.max(120, d.w) * .55; if (x > d.x - w && x < d.x + w && y < d.y + 24 && y > d.y - d.h - 30) { const dd = Math.abs(x - d.x); if (dd < bd) { bd = dd; best = e } } } return best }
function heroAt(x, y) { if (!B) return null; return B.heroes.find(h => h._r && x > h._r[0] && x < h._r[0] + h._r[2] && y > h._r[1] && y < h._r[1] + h._r[3]) || null }
function battleClick(x, y) {
  if (!B || B.phase !== 'party' || y > 880) return; const sel = B.heroes.find(h => h.id === ui.sel), e = foeAt(x, y), h = heroAt(x, y);
  const s = ui.arm == null || !sel ? null : ui.arm === 'atk' ? { tg: 'foe' } : R.HEROES[sel.id].skills[ui.arm];
  if (s) { if (s.tg === 'foe' && e) { if (R.targets(B, sel).includes(e)) sendAct(sel.id, ui.arm, e.id); else { toast('앞을 막은 적부터 쳐야 해요'); SND.play('no') } } else if ((s.tg === 'ally' && h && !h.down) || (s.tg === 'down' && h && h.down)) sendAct(sel.id, ui.arm, h.id); return }
  if (e && sel && mine(sel) && canAct(sel)) { if (R.targets(B, sel).includes(e)) sendAct(sel.id, 'atk', e.id); else { toast('앞을 막은 적부터 쳐야 해요'); SND.play('no') } return }
  if (h && mine(h)) { ui.sel = h.id; ui.arm = null; SND.play('click'); updateHud() }
}
cv.addEventListener('pointerdown', ev => { SND.init(); if (ovOpen() || dormant) return; const [x, y] = stagePt(ev); if (ev.button === 2) { ui.arm = null; updateHud(); return } if (scr === 'base') farmClick(x, y); else if (scr === 'battle') battleClick(x, y) });
cv.addEventListener('pointermove', ev => { const [x, y] = stagePt(ev); if (scr === 'base') { lastCur = [x, y]; sendCur() } let hit = false; if (scr === 'battle') hit = !!foeAt(x, y); else if (scr === 'base') hit = x < 1230 && (Math.hypot((x - STUMP[0]) / 1.25, y - STUMP[1] - 20) < 220 || sprites.some(sp => Math.hypot(x - sp.x, y - (sp.y - 36)) < 56)); cv.classList.toggle('hit', hit) });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (e.target.id === 'chatIn') { if (e.key === 'Enter') { e.preventDefault(); chatSend() } else if (e.key === 'Escape') chatClose(); e.stopPropagation(); return }
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.id === 'nameIn') click('join'); if (e.key === 'Enter' && e.target.id === 'nickIn') click('nick'); return }
  if (e.key === 'Escape') { if (ui.arm != null) { ui.arm = null; updateHud() } else if (ovOpen()) openOv(''); else if (scr !== 'title') click('menu'); return }
  if (e.key === 'f' || e.key === 'F') { toggleFs(); return } if (ovOpen()) return;
  if (e.key === 'Enter' && NET.mode !== 'solo' && scr !== 'title') { e.preventDefault(); chatOpen(); return }
  if (scr === 'base' && e.code === 'Space') { e.preventDefault(); if (!e.repeat) farmClick(STUMP[0] + (Math.random() - .5) * 200, STUMP[1] - 20 + (Math.random() - .5) * 60); return }
  if (scr !== 'battle' || !B) return;
  if (e.key >= '1' && e.key <= '4') tryAct(e.key === '1' ? 'atk' : +e.key - 2);
  else if (e.key === 'Tab') { e.preventDefault(); const m = B.heroes.filter(h => mine(h) && canAct(h)); if (m.length) { const i = m.findIndex(h => h.id === ui.sel); ui.sel = m[(i + 1) % m.length].id; ui.arm = null; updateHud() } }
  else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) click('endTurn') }
  else if (e.key === 'a' || e.key === 'A') click('auto');
});
function toggleFs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen() } catch (e) { } }
document.addEventListener('fullscreenchange', renderSet);
function renderSet() { $('#volIn').value = SET.vol; $('#shakeTog').textContent = SET.shake ? '켜짐' : '꺼짐'; $('#shakeTog').classList.toggle('on', SET.shake); const fs = !!document.fullscreenElement; $('#fsTog').textContent = fs ? '켜짐' : '꺼짐'; $('#fsTog').classList.toggle('on', fs) }
$('#volIn').addEventListener('input', e => { SET.vol = +e.target.value; saveSet(); SND.play('click', 80) });
function click(a, el) {
  const d = el ? el.dataset : {};
  switch (a) {
    case 'continue': loadSlot(+store.get('gv3_last')); break;
    case 'slots': $('#slots').classList.toggle('hidden'); $('#joinBox').classList.add('hidden'); break;
    case 'joinOpen': $('#slots').classList.add('hidden'); if (store.get('gv2_name')) { toast('함께 키우는 농장에 들어가는 중…'); enterRoom(WANT_ROOM || WORLD, {}) } else $('#joinBox').classList.toggle('hidden'); break;
    case 'slot': loadSlot(+d.i); break;
    case 'delSlot': msg(`<h2>저장 ${+d.i + 1}을 지울까요?</h2><p>되돌릴 수 없어요.</p><button class="btn hot disp" data-act="delYes" data-i="${d.i}">지우기</button><button class="btn wood disp" data-act="closeOv">그만두기</button>`); break;
    case 'delYes': store.del(slotKey(+d.i)); if (store.get('gv3_last') === d.i) store.del('gv3_last'); openOv(''); renderTitle(); break;
    case 'quit': location.href = '../../'; break;
    case 'settings': renderSet(); openOv('set'); break;
    case 'closeOv': openOv(''); break;
    case 'chat': chatOpen(); break;
    case 'menu': $('#nickIn').value = myName; openOv('menu'); break;
    case 'nick': { const n = $('#nickIn').value.trim().slice(0, 10); if (!n) { toast('이름을 적어 주세요'); break } myName = n; store.set('gv2_name', n); const me = NET.players.find(p => p.cid === CID); if (me) me.name = n; if (NET.mode === 'host') { logAdd(`${n}님이 이름을 바꿨어요`); sendState() } else if (NET.mode === 'client' && NET.link) NET.link.send({ t: 'hello', name: n }); toast('이제 ' + n + '(으)로 보여요'); openOv(''); break }
    case 'toTitle': openOv(''); leaveAll(); break;
    case 'shake': SET.shake = !SET.shake; saveSet(); renderSet(); break;
    case 'fs': toggleFs(); break;
    case 'join': readName(); store.set('gv2_name', myName); toast('함께 키우는 농장에 들어가는 중…'); enterRoom(WANT_ROOM || WORLD, {}); break;
    case 'host': if (S && NET.mode === 'solo') { toast('서버에 농장을 올리는 중…'); enterRoom(genCode(), { create: true, fresh: true, local: S }) } break;
    case 'tab': ui.tab = d.t; document.querySelectorAll('#shopTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === d.t)); shopKey = ''; renderFarm(); break;
    case 'autoBuy': farmAct({ t: 'autoBuy' }); break;
    case 'qty': ui.qty = d.q; document.querySelectorAll('#qty button[data-q]').forEach(b => b.classList.toggle('on', b.dataset.q === d.q)); shopKey = ''; renderFarm(); break;
    case 'buy': farmAct({ t: 'buy', i: +d.i, q: ui.qty === 'max' ? 'max' : +ui.qty }); break;
    case 'upg': farmAct({ t: 'upg', id: d.id }); break;
    case 'lv': farmAct({ t: 'lv', id: d.id }); break;
    case 'exJoin': ui.wantPrep = true; exReq('join'); break;
    case 'spec': if (B && !B.end) { ui.spec = !(B.members || []).includes(CID); if (B.heroes.some(mine)) { if (isClient()) NET.link && NET.link.send({ t: 'auto', on: false }); else hostBattle({ t: 'auto', on: false }, CID) } enterBattle() } break;
    case 'log': go('log'); break;
    case 'hall': go('hall'); break;
    case 'jarPut': farmAct({ t: 'jarPut', i: +d.i, f: +d.f }); break;
    case 'jarOpen': farmAct({ t: 'jarOpen', i: +d.i }); break;
    case 'claim': farmAct({ t: 'claim', i: +d.i }); break;
    case 'perk': farmAct({ t: 'perk', id: d.id }); break;
    case 'season': { const g = cur(), gn = R.sporeGain(g); if (gn < 1) break; msg(`<h2>계절을 넘길까요?</h2><p>버섯, 버섯밭·소동물, 강화, 영웅 레벨, 스테이지가 처음으로 돌아가요.</p><p>도감, 통나무, 마을, 계획판, 훈장, 의뢰는 남아요. 함께 키우는 모두에게 적용돼요.</p><p style="font:400 48px var(--disp);color:var(--accent)">포자 +${fmt(gn)}</p><button class="btn hot disp" data-act="seasonYes">넘기기</button><button class="btn wood disp" data-act="closeOv">그만두기</button>`); break }
    case 'seasonYes': openOv(''); farmAct({ t: 'season' }); break;
    case 'harv': farmAct({ t: 'harv', i: +d.i }); break;
    case 'harvAll': farmAct({ t: 'harvAll' }); break;
    case 'logUp': farmAct({ t: 'logUp', k: d.k }); break;
    case 'give': farmAct({ t: 'give', id: d.id }); break;
    case 'board': go('board'); break;
    case 'base': if (scr === 'prep') exReq('leave'); else if (scr === 'battle' && B && !B.end && B.heroes.some(mine)) { if (isClient()) NET.link && NET.link.send({ t: 'auto', on: true }); else hostBattle({ t: 'auto', on: true }, CID) } if (scr !== 'battle') out = null; go('base'); break;
    case 'prep': ui.wantPrep = true; exReq('open', { kind: d.kind || 'stage' }); break;
    case 'pickSlot': ui.pick = ui.pick === +d.i ? -1 : +d.i; renderPrep(); break;
    case 'pickHero': if (ui.pick < 0) break; exReq('party', { slot: ui.pick, id: d.id }); ui.pick = -1; break;
    case 'claim': exReq('claim', { hero: d.id }); break;
    case 'start': exReq('start'); break;
    case 'node': { if (isClient()) { NET.link && NET.link.send({ t: 'node', id: d.id }); break } const r = R.openNode(S, d.id); if (typeof r === 'string') { toast(r); SND.play('no') } else { SND.play('lv'); save(); renderBoard(); sendState() } break }
    case 'selHero': if (B) { const h = B.heroes.find(x => x.id === d.id), s = ui.arm == null ? null : ui.arm === 'atk' ? null : R.HEROES[ui.sel] && R.HEROES[ui.sel].skills[ui.arm]; if (s && (s.tg === 'ally' && !h.down || s.tg === 'down' && h.down)) sendAct(ui.sel, ui.arm, h.id); else if (mine(h)) { ui.sel = h.id; ui.arm = null; updateHud() } } break;
    case 'doAct': tryAct(d.a === 'atk' ? 'atk' : +d.a); break;
    case 'endTurn': if (B && B.phase === 'party') { ui.arm = null; if (isClient()) NET.link && NET.link.send({ t: 'end' }); else hostBattle({ t: 'end' }, CID) } break;
    case 'auto': if (B) { const on = !(B.auto && B.auto[CID]); if (isClient()) NET.link && NET.link.send({ t: 'auto', on }); else hostBattle({ t: 'auto', on }, CID) } break;
    case 'reload': location.reload(); break;
  }
}
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; SND.init(); if (!['doAct', 'buy', 'upg', 'lv', 'selHero', 'harv', 'harvAll', 'give', 'logUp', 'jarPut', 'jarOpen', 'claim', 'perk'].includes(el.dataset.act)) SND.play('click'); e.stopPropagation(); click(el.dataset.act, el) });
document.addEventListener('change', e => { if (e.target.id === 'nameIn') readName() });
function readName() { myName = ($('#nameIn').value.trim() || '농장지기').slice(0, 10); store.set('gv2_name', myName); const me = NET.players.find(p => p.cid === CID); if (me) me.name = myName }
function claim(cid, hero) { if (!S.party.includes(hero)) return; if (owners[hero] === cid) delete owners[hero]; else if (!owners[hero]) owners[hero] = cid }
// 툴팁
const tip = $('#tip');
document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) { tip.style.display = 'none'; return } if (tip.dataset.src !== el.dataset.tip) { tip.dataset.src = el.dataset.tip; tip.innerHTML = el.dataset.tip } tip.style.display = 'block'; const r = $('#stage').getBoundingClientRect(), k = 1920 / r.width; let x = (e.clientX - r.left) * k + 24, y = (e.clientY - r.top) * k - tip.offsetHeight - 16; if (x + tip.offsetWidth > 1900) x = 1900 - tip.offsetWidth; if (y < 10) y = (e.clientY - r.top) * k + 30; tip.style.left = x + 'px'; tip.style.top = y + 'px' });



/* ---------- 진행 (혼자이거나 리더일 때) ---------- */
// 원정 요청: 누구나 열고, 가고 싶은 사람만 들어간다. 리더 브라우저가 처리한다
function exReq(a, d) { d = Object.assign({ t: 'ex', a }, d || {}); if (isClient()) { if (!NET.link || !NET.link.send(d)) toast('서버와 연결되지 않았어요') } else exDo(CID, d) }
function exDo(cid, d) {
  const a = d.a;
  if (a === 'open') { if (EX || (B && !B.end)) return; EX = { kind: d.kind === 'raid' && R.raidOpen(S) ? 'raid' : 'stage', by: cid, members: [cid] }; owners = {}; logAdd(`${nameOf(cid)}님이 ${exName()} 원정대를 모아요`) }
  else if (!EX) return;
  else if (a === 'join') { if (!EX.members.includes(cid)) { EX.members.push(cid); logAdd(`${nameOf(cid)}님이 원정대에 들어갔어요`) } }
  else if (a === 'leave') { EX.members = EX.members.filter(c => c !== cid); for (const h in owners) if (owners[h] === cid) delete owners[h]; if (!EX.members.length) EX = null }
  else if (!EX.members.includes(cid)) return;
  else if (a === 'claim') claim(cid, String(d.hero));
  else if (a === 'party') { R.setParty(S, d.slot | 0, String(d.id)); for (const h in owners) if (!S.party.includes(h)) delete owners[h]; save() }
  else if (a === 'start') { startBattle(); return }
  sendState(); syncScreen();
}
function startBattle() {
  if (!EX) return; const mem = EX.members.filter(c => c === CID || NET.players.some(p => p.cid === c)); if (!mem.length) { EX = null; sendState(); syncScreen(); return }
  const ow = {}; let k = 0; S.party.forEach(h => { ow[h] = owners[h] && mem.includes(owners[h]) ? owners[h] : mem[k++ % mem.length] });
  B = R.startBattle(S, EX.kind, ow, null); B.bid = Math.floor(Math.random() * 1e9); B.members = mem; out = null; ui.evq = []; stepT = 0; turnT = 0;
  EX = null; owners = {}; logAdd(`${bName()} 전투가 시작됐어요`); drain(); sendState(); flush(); syncScreen();
}
// 내 화면은 내가 정한다. 원정대원일 때만 준비 화면과 전투로 간다
function enterBattle() { ui.sel = null; ui.arm = null; for (const k in disp) delete disp[k]; go('battle') }
function syncScreen() {
  const at = goTo || scr; if (at === 'title' || !cur()) return; const mem = !!EX && EX.members.includes(CID);
  if (B && !B.end && B.bid !== seenBid) { seenBid = B.bid; if ((B.members || []).includes(CID)) { ui.spec = false; enterBattle(); return } }
  if (at === 'prep' && !mem) { go('base'); return }
  if (at === 'base' && mem && ui.wantPrep) { ui.wantPrep = false; ui.pick = -1; go('prep'); return }
  if (scr === 'prep' && at === 'prep' && mem) renderPrep();
  if (at === 'battle' && !B) go('base');
}
// 전투가 끝났다: 보던 사람은 결과 화면으로, 농장에 있던 사람은 소식만 받는다
function onRes(o) { out = o; const b = B, watching = scr === 'battle'; if (watching) banner(o.win ? '승리!' : '물러난다…', '', 1300); else toast(o.text); setTimeout(() => { if (B === b) B = null; if (scr === 'battle') go('result'); else if (!watching) out = null }, watching ? 1400 : 0) }
let achAcc = 0, saveAcc = 0, stAcc = 0, stepT = 0, turnT = 0, bAcc = 0;
function hostTick(dt) {
  if (S && NET.code === '7CAP' && !S.fix1218) { S.fix1218 = 1; if (S.total < 2.6e33) { S.mush += 2.6e33; S.total += 2.6e33; logAdd('판을 바꾸다 사라진 버섯 26구를 되돌려 놓았어요. 미안해요!'); save(); srvSave(); sendState() } }
  if (S && scr !== 'title') { if (R.farmTick(S, now(), dt) === 'gold') SND.play('weak'); { const ee = R.evtTick(S, now(), NET.players.length); if (ee) { if (ee.start) logAdd(ee.k === 'boar' ? '멧돼지가 농장에 쳐들어왔어요!' : '버섯 비가 내려요!'); hostSend({ to: '*', d: { t: 'evfx', e: ee } }); evtFx(ee); sendState() } } R.logTick(S, now()).filter(x => x.first).forEach(x => logAdd(`수확 바구니가 ${ul(R.SP[x.sp].name)} 처음 땄어요!`)); achAcc += dt; if (achAcc > 1) { achAcc = 0; R.achTick(S).forEach(a => { logAdd(`업적 달성: ${a.name} (수확 +1%)`); hostSend({ to: '*', d: { t: 'toast', x: `업적 달성: ${a.name}` } }); toast(`업적 달성: ${a.name}`); SND.play('lv') }); if (R.steward(S)) spritesKey = '' } saveAcc += dt; if (saveAcc > 5) { saveAcc = 0; save(); srvSave() } }
  if (B && !paused) {
    if (B.end) { if (!B.applied) { B.applied = true; const o = R.applyBattle(S, B); save(); srvSave(); logAdd(o.text); flush(); hostSend({ to: '*', d: { t: 'res', out: o } }); sendState(); onRes(o) } }
    else {
      stepT += dt;
      if (B.phase === 'party') {
        const gone = h => !NET.players.some(p => p.cid === h.owner), auto = B.heroes.find(h => !h.down && !h.done && h.ap > 0 && (B.auto[h.owner] || gone(h)));
        if (auto && stepT > .45) { stepT = 0; if (!R.aiAct(B, auto.id)) auto.done = true; drain(); flush() }
        if ((B.members || []).length > 1 || NET.players.length > 1) { turnT += dt; B.left = Math.max(0, 60 - turnT); if (B.left <= 0) B.heroes.forEach(h => h.done = true) } else B.left = null;
        if (!B.end && R.partyDone(B) && stepT > .5) { stepT = 0; turnT = 0; R.beginEnemy(B); drain(); flush() }
      } else if (B.phase === 'enemy' && stepT > .62) { stepT = 0; turnT = 0; R.enemyStep(B); drain(); flush() }
      bAcc += dt; if (bAcc > .5) { bAcc = 0; flush() }
    }
  }
  if (NET.mode === 'host') { stAcc += dt; if (stAcc > .5) { stAcc = 0; sendState() } }
}
function flush() { const ev = ui.evq; ui.evq = []; if (NET.mode === 'host' && B) hostSend({ to: '*', d: { t: 'b', B, ev } }); if (scr === 'battle') { fx(ev); updateHud() } }

/* ---------- 네트워크: 방장 없는 서버 방 ----------
   농장은 서버에 저장된다. 접속한 사람 가운데 서버가 정한 리더의 브라우저가 계산하고 5초마다 저장한다.
   리더가 나가면 다음 사람이 이어받는다. 누구든 코드만 알면 언제든 들어와 이어 키운다. */
const RELAY = 'wss://augyut-relay.jetsomk22.workers.dev', GAME = 'grove2s', WORLD = '7CAP';   // 함께 키우는 농장은 하나뿐이다
function genCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; return c }
function openLink(url, h) {
  const L = { ws: null, closed: false, tries: 0, send(o) { if (L.ws && L.ws.readyState === 1) { L.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); return true } return false }, close() { L.closed = true; clearInterval(L.ka); try { L.ws && L.ws.close() } catch (e) { } } };
  const goes = () => { let ws; try { ws = new WebSocket(url) } catch (e) { h.onclose({ code: 0 }); return } L.ws = ws; ws.onopen = () => { L.tries = 0 };
    ws.onmessage = e => { if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data) } catch (x) { return } h.onmsg(m) };
    ws.onclose = e => { if (L.closed || L.ws !== ws) return; if (h.onclose(e) === false) { L.close(); return } L.tries++; setTimeout(() => { if (!L.closed) goes() }, Math.min(8000, 400 * 2 ** L.tries)) } };
  L.ka = setInterval(() => L.send('ping'), 20000); goes(); return L;
}

function hostSend(o) { return NET.link ? NET.link.send(o) : false }
function sendState(to) { if (NET.mode !== 'host') return; hostSend({ to: to || '*', d: { t: 'st', ver: VER, bid: B && !B.end ? B.bid : 0, S, owners, players: NET.players, ex: EX, log: LOG, code: NET.code, now: now() } }) }
function srvSave() { if (NET.mode === 'host' && S && NET.raw && !dormant) NET.raw.send({ save: S }) }
function remote(a, d) { if (!NET.link || !NET.link.send({ t: 'do', a, d: d || {} })) toast('서버와 연결되지 않았어요') }
// 리더는 {to,d} 그대로, 나머지는 리더에게 보내는 것으로 감싼다
function wrapLink(raw) { return { send(o) { if (o && o.kick) return true; return NET.mode === 'host' ? raw.send(o) : raw.send({ to: NET.leader, d: o }) }, close() { raw.close() } } }
function enterRoom(code, o) {
  o = o || {}; let first = true, joined = false, dead = false;
  const raw = openLink(`${RELAY}/room/${GAME}/${code}?role=peer&cid=${CID}${o.create ? '&create=1' : ''}`, {
    onmsg(m) {
      if (dead) return;
      if (m.t === 'noroom') { toast('그 코드의 농장을 찾을 수 없어요'); return }
      if (m.t === 'full') { toast('농장이 가득 찼어요 (최대 16명)'); return }
      if (m.t === 'error') { toast('서버에 저장하지 못했어요'); return }
      if (m.t === 'hello') {
        const srv = m.state && typeof m.state === 'object' && m.state.v === 3 ? m.state : null;
        if (first) {
          // 새 방을 만들려는데 이미 누가 쓰는 코드이거나, 아직 서버에 올린 적 없는 저장의 코드를 남이 쓰고 있으면 다른 코드로
          if ((o.fresh && (srv || m.peers.length > 1)) || (o.local && !o.fresh && !o.local.srv && srv)) { dead = true; raw.close(); if (!o.fresh) toast('쓰던 방 코드를 다른 농장이 쓰고 있어 새 코드로 올려요'); enterRoom(genCode(), Object.assign({}, o, { fresh: true })); return }
          first = false; joined = true; NET.raw = raw; NET.link = wrapLink(raw); NET.code = code; store.set('gv3_room', code); if (o.slot !== undefined) slot = o.slot;
        }
        NET.lost = false; NET.peers = m.peers; NET.leader = m.leader;
        if (m.leader === CID) { if (NET.mode === 'host' && S) { sendState(); return } lead(srv || (o.local && !o.used ? o.local : null), srv ? Math.max(0, m.now - m.savedAt) : -1, m.peers.length === 1); o.used = true }
        else { if (NET.mode === 'host') S = null; NET.mode = 'client'; NET.link.send({ t: 'hello', name: myName }) }
        return;
      }
      if (!joined) return;
      if (m.t === 'peers') { const was = NET.leader; NET.peers = m.peers; NET.leader = m.leader;
        if (NET.mode === 'host') { NET.players.filter(p => !m.peers.includes(p.cid)).forEach(p => dropPlayer(p.cid)) }
        else if (m.leader === CID) lead(null, -1, false);
        else if (m.leader !== was) NET.link.send({ t: 'hello', name: myName });
        return }
      if (m.t === 'from' && m.d && (m.d.t === 'cur' || m.d.t === 'tap')) { onPresence(m.cid, m.d); return }
      if (m.t === 'from' && m.d && m.d.t === 'say') { chatAdd(m.cid, m.d.x); return }
      if (m.t === 'from') { if (NET.mode === 'host') onHostData(m.cid, m.d); else if (m.cid === NET.leader) onLeaderMsg(m.d) }
    },
    onclose(e) {
      if (dead) return false;
      if ([4000, 4001, 4002, 4003, 4004].includes(e.code)) { if (joined) { const why = e.code === 4000 ? '다른 곳에서 같은 자리로 접속했어요. 농장은 서버에 그대로 있어요.' : '농장에서 나오게 됐어요.'; msg(`<h2>연결이 끝났어요</h2><p>${why}</p><button class="btn hot disp" data-act="closeOv">타이틀로</button>`); backToTitle() } return false }
      if (!joined) { toast('서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요'); return false } NET.lost = true; return true }
  });
}
// 내가 리더가 됐다: 서버 상태(또는 처음 올리는 내 저장, 또는 직전 리더가 보내 주던 상태)를 이어받아 계산한다
function lead(state, elapsed, alone) {
  const okS = x => x && typeof x.mush === 'number' && isFinite(x.mush) && typeof x.total === 'number' && isFinite(x.total);
  const t = now(), src = state || (okS(RS && RS.S) ? RS.S : null) || (okS(lastGood) ? lastGood : null) || S, wasClient = NET.mode === 'client';
  S = src ? R.fix(JSON.parse(JSON.stringify(src)), t) : R.fresh(t); S.room = NET.code; S.srv = true;
  let off = null; if (alone && elapsed > 60000) { S.saved = t - elapsed; off = R.offline(S, t) } S.saved = t;
  const old = (RS && RS.players) || NET.players || []; NET.players = old.filter(p => p.cid !== CID && NET.peers.includes(p.cid)); const used = new Set(NET.players.map(p => p.color));
  NET.players.unshift({ cid: CID, name: myName, last: 0, color: (old.find(p => p.cid === CID) || {}).color || COLORS.find(c => !used.has(c)) || COLORS[0] });
  if (!wasClient) { owners = {}; B = null; out = null; EX = null; LOG = [] } if (EX) { EX.members = EX.members.filter(c => NET.peers.includes(c)); if (!EX.members.length) EX = null } if (B && B.end) B = null;
  for (const h in owners) if (!NET.peers.includes(owners[h])) delete owners[h]; if (B) B.heroes.forEach(h => { if (h.owner && !NET.peers.includes(h.owner)) h.owner = NET.peers.length > 1 ? null : CID });
  NET.mode = 'host'; RS = null; stepT = 0; turnT = 0; save(); srvSave();
  if (scr === 'title') go('base', () => { if (off) setTimeout(() => offMsg(off), 400) }); else { if (wasClient) toast('이제 내 브라우저가 농장을 돌려요'); show(scr === 'result' && !out ? 'base' : scr); sendState() }
}
function dropPlayer(cid) { const i = NET.players.findIndex(p => p.cid === cid); if (i < 0 || cid === CID) return; logAdd(`${NET.players[i].name}님이 나갔어요`); if (EX) { EX.members = EX.members.filter(c => c !== cid); if (!EX.members.length) EX = null } delete PRES[cid]; toast(`${NET.players[i].name}님이 나갔어요`); NET.players.splice(i, 1); for (const h in owners) if (owners[h] === cid) delete owners[h]; if (B) B.heroes.forEach(h => { if (h.owner === cid) h.owner = null }); if (scr === 'prep') renderPrep(); sendState() }
const bucket = {};
function onHostData(cid, d) {
  if (!d || typeof d !== 'object') return; let p = NET.players.find(x => x.cid === cid);
  if (d.t === 'hello') { const name = String(d.name || '친구').slice(0, 10) || '친구';
    if (!p) { const used = new Set(NET.players.map(x => x.color)); NET.players.push({ cid, name, last: 0, color: COLORS.find(c => !used.has(c)) || COLORS[NET.players.length % COLORS.length] }); toast(`${name}님이 들어왔어요`); logAdd(`${name}님이 들어왔어요`); SND.play('wave') } else p.name = name;
    bucket[cid] = { tok: 30, at: now() }; sendState(cid); if (B && !B.end) hostSend({ to: cid, d: { t: 'b', B, ev: [] } }); if (scr === 'prep') renderPrep(); return }
  if (!p) return;
  if (d.t === 'click') { const b = bucket[cid] || (bucket[cid] = { tok: 30, at: now() }), t = now(); b.tok = Math.min(40, b.tok + (t - b.at) / 1000 * 22); b.at = t; const n = Math.max(0, Math.min(b.tok | 0, d.n | 0)); if (!n) return; b.tok -= n; const c = Math.max(0, Math.min(n, d.c | 0, Math.ceil(n * .25) + 1)); p.last = t; const got = R.clicks(S, t, n, c, chorusN()); tapEvt(cid, n) }
  else if (['buy', 'upg', 'lv', 'pet', 'gold', 'harv', 'harvAll', 'logUp', 'give', 'season', 'perk', 'claim', 'jarPut', 'jarOpen', 'autoBuy'].includes(d.t)) { const r = doFarm(d, cid); if (typeof r === 'string') hostSend({ to: cid, d: { t: 'err', msg: r } }) }
  else if (d.t === 'claim') { claim(cid, String(d.hero)); if (scr === 'prep') renderPrep(); sendState() }
  else if (d.t === 'act' || d.t === 'end' || d.t === 'auto') hostBattle(d, cid);
  else if (d.t === 'ver') { if (String(d.v) > VER) { $('#newVer').classList.remove('hidden'); toast('새 판이 올라왔어요. 새로고침해 주세요'); if (NET.peers.length > 1 && NET.raw && NET.raw.ws) { save(); srvSave(); sendState(); if (B && !B.end) hostSend({ to: '*', d: { t: 'b', B, ev: [] } }); setTimeout(() => { try { NET.raw.ws.close() } catch (e) { } }, 400) } } }
  else if (d.t === 'ex') exDo(cid, d);
  else if (d.t === 'node') { const r = R.openNode(S, String(d.id)); if (typeof r === 'string') hostSend({ to: cid, d: { t: 'err', msg: r } }); else { logAdd(`${nameOf(cid)}님이 계획판 쪽지를 열었어요`); save(); sendState() } }
}
// 리더가 보내 준 것
// 판이 서로 다르면 알린다. 계산을 맡은 쪽이 옛 판이면 원정 같은 새 기능이 통하지 않는다
let lastGood = null;   // 리더가 마지막으로 보내 준 온전한 상태
let verSaid = '', lastSt = 0, bAt = 0, noteVer = '', noteStall = '';
function showNote() { const el = $('#verNote'), x = noteStall || noteVer; el.textContent = x; el.classList.toggle('hidden', !x) }
function verCheck(v) {
  if (v === VER) noteVer = ''; else if (v && v > VER) { noteVer = ''; $('#newVer').classList.remove('hidden') }
  else { noteVer = `농장을 돌리고 있는 ${nameOf(NET.leader)}님의 화면이 옛 판이에요. 그분이 새로고침하면 좋아요.`;
    if (verSaid !== NET.leader && NET.link) { verSaid = NET.leader; NET.link.send({ t: 'ver', v: VER }) } }
  showNote();
}
// 계산을 맡은 화면에서 소식이 끊기면 알린다
function stallCheck() { const x = lastSt && now() - lastSt > 8000 && !NET.lost ? `농장을 돌리고 있는 ${nameOf(NET.leader)}님의 화면이 응답하지 않아요. 그분이 화면을 닫으면 다른 사람이 이어받아요.` : ''; if (x !== noteStall) { noteStall = x; showNote() } }
function onLeaderMsg(m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'st') { if (!m.S || !Array.isArray(m.S.gens)) return; while (m.S.gens.length < R.GENS.length) m.S.gens.push(0); verCheck(m.ver); const first = !RS, pm = ui.pend.n; m.off = m.now - now(); if (RS && m.S && pm) m.S.mush += R.clickValue(m.S, m.now, 1) * pm; RS = m; lastSt = now(); if (typeof m.S.mush === 'number' && isFinite(m.S.mush)) lastGood = JSON.parse(JSON.stringify(m.S)); owners = m.owners || {}; EX = m.ex || null; LOG = m.log || []; if (m.bid !== undefined && B && !B.end && m.bid !== B.bid && now() - bAt > 3000) B = null; if (first) go('base'); else syncScreen(); if (scr === 'board') renderBoard() }
  else if (m.t === 'b') { B = m.B; bAt = now(); lastSt = now(); if (scr === 'battle') { fx(m.ev || []); updateHud() } syncScreen() }
  else if (m.t === 'res') onRes(m.out);
  else if (m.t === 'evfx') evtFx(m.e || {}); else if (m.t === 'toast') toast(String(m.x || '')); else if (m.t === 'seasonfx') seasonFx(m.g);
  else if (m.t === 'hfx') harvFx(m.r || []); else if (m.t === 'townfx') townFx(m.name, m.lv);
  else if (m.t === 'goldfx') goldFx(m.r); else if (m.t === 'petfx') petFx(m.i, m.got);
  else if (m.t === 'err') { toast(m.msg); SND.play('no') }
}
let curAt = 0, lastCur = [600, 700];
function sendCur(force) { if (NET.mode === 'solo' || !NET.raw || dormant) return; const t = now(); if (!force && t - curAt < 140) return; curAt = t; NET.raw.send({ to: '*', d: { t: 'cur', x: Math.round(lastCur[0]), y: Math.round(lastCur[1]), s: scr } }) }
setInterval(() => sendCur(true), 2000);
function onPresence(cid, d) {
  const p = PRES[cid] || (PRES[cid] = { x: 600, y: 700 }); p.x = +d.x || 0; p.y = +d.y || 0; p.t = now(); if (d.t === 'cur') p.s = String(d.s || 'base');
  if (d.t === 'tap' && scr === 'base') { num(d.c ? '+!' : '+', p.x, p.y - 20, d.c ? 46 : 30, colorOf(cid)); squash = Math.max(squash, .6); SND.play('hit', 90) }
}
let CHAT = [], sayAt = 0;
function chatAdd(cid, x) { x = String(x || '').slice(0, 80).trim(); if (!x) return; CHAT.push({ t: now(), cid, name: nameOf(cid), color: colorOf(cid), x }); if (CHAT.length > 8) CHAT.shift(); const p = PRES[cid]; if (p) { p.say = x; p.sayT = now() } if (cid !== CID) SND.play('click', 200); renderChat() }
function renderChat() { const t = now(), h = CHAT.filter(c => t - c.t < 60000).map(c => `<div><b style="color:${c.color}">${esc(c.name)}</b> ${esc(c.x)}</div>`).join(''); const el = $('#chatLog'); if (el.innerHTML !== h) el.innerHTML = h; $('#chat').classList.toggle('hidden', scr === 'title' || NET.mode === 'solo') }
setInterval(renderChat, 2000);
function chatOpen() { if (NET.mode === 'solo' || scr === 'title') return; const i = $('#chatIn'); i.classList.remove('hidden'); $('#chatHint').classList.add('hidden'); i.value = ''; i.focus() }
function chatClose() { const i = $('#chatIn'); i.blur(); i.classList.add('hidden'); $('#chatHint').classList.remove('hidden') }
function chatSend() { const i = $('#chatIn'), x = i.value.trim().slice(0, 80); chatClose(); if (!x) return; const t = now(); if (t - sayAt < 700) { toast('조금 천천히 보내 주세요'); return } sayAt = t; if (NET.raw && NET.raw.send({ to: '*', d: { t: 'say', x } })) chatAdd(CID, x); else toast('서버와 연결되지 않았어요') }
function netReset() { CHAT = []; noteVer = ''; noteStall = ''; lastSt = 0; showNote(); verSaid = ''; EX = null; LOG = []; PRES = {}; NET.mode = 'solo'; NET.link = null; NET.raw = null; NET.code = null; NET.lost = false; NET.leader = null; NET.peers = []; NET.players = []; RS = null }
function backToTitle() { try { NET.raw && NET.raw.close() } catch (e) { } netReset(); B = null; owners = {}; S = null; slot = -1; show('title') }
function leaveAll() { save(); srvSave(); const l = NET.raw; setTimeout(() => { try { l && l.close() } catch (e) { } }, 200); netReset(); B = null; owners = {}; S = null; slot = -1; go('title') }

/* ---------- 창 크기·다른 탭 ---------- */
function fit() { const w = innerWidth, h = innerHeight, k = Math.min(w / 1920, h / 1080), st = $('#stage'); st.style.transform = `translate(${-960 * k}px,${-540 * k}px) scale(${k})`; $('#pcOnly').style.display = (w < 900 || h > w) ? 'flex' : 'none' }
addEventListener('resize', fit); fit();
$('#stage').addEventListener('scroll', e => { e.target.scrollTop = 0; e.target.scrollLeft = 0 });
addEventListener('scroll', () => scrollTo(0, 0));
let bc = null; try { bc = new BroadcastChannel('grove2-tab') } catch (e) { }
const TAB = Math.random().toString(36).slice(2);
if (bc) { bc.onmessage = e => { const m = e.data || {}; if (m.tab === TAB || m.t !== 'hi' || dormant) return; save(); dormant = true; srvSave(); try { NET.raw && NET.raw.close() } catch (x) { } msg('<h2>다른 탭에서 열렸어요</h2><p>같은 저장을 두 곳에서 쓰면 기록이 엉킬 수 있어 이 탭은 쉬어요.</p><button class="btn hot disp" data-act="reload">여기서 계속하기</button>') }; bc.postMessage({ t: 'hi', tab: TAB }) }
addEventListener('pagehide', () => { save(); srvSave() }); document.addEventListener('visibilitychange', () => { if (document.hidden) save() });


/* ---------- 돌리기 ---------- */
let farmAcc = 0;
function frame(t) {
  const dt = Math.min(.25, (t - lastT) / 1000); lastT = t;
  if (scr === 'title') drawTitle(t); else if (scr === 'battle') drawBattle(t, dt); else if (scr === 'base') { ctx.save(); if (shake > 0 && SET.shake) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake = Math.max(0, shake - dt * 60) } drawFarm(t, dt); ctx.restore() } else ctx.clearRect(0, 0, 1920, 1080);
  if (scr === 'base') { farmAcc += dt; if (farmAcc > .12) { farmAcc = 0; renderFarm() } } else if (scr === 'log') { farmAcc += dt; if (farmAcc > .4) { farmAcc = 0; renderLog() } } else if (scr === 'hall') { farmAcc += dt; if (farmAcc > .5) { farmAcc = 0; renderHall() } }
  tickTally(); requestAnimationFrame(frame);
}
// 계산은 화면과 따로 돈다. 탭을 가리거나 창을 내려도 농장과 전투가 멈추지 않게 워커 시계를 쓴다
let logicT = performance.now();
function logic() {
  const t = performance.now(), dt = (t - logicT) / 1000; logicT = t; if (dt <= 0 || dormant) return;
  if (!isClient()) hostTick(Math.min(dt, 3600)); else if (RS && RS.S) { const x = R.mps(RS.S, hostNow()) * Math.min(dt, 5); if (isFinite(x)) { RS.S.mush += x; RS.S.total += x } stallCheck() }
}
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},100)'], { type: 'text/javascript' }))); w.onmessage = logic; w.onerror = () => setInterval(logic, 100) } catch (e) { setInterval(logic, 100) }
show('title'); requestAnimationFrame(frame);
// ?host=CODE : 고른 저장을 그 방 코드로 연다 (쓰던 방 코드를 이어 가려는 방장용)
var WANT_HOST = (new URLSearchParams(location.search).get('host') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (WANT_HOST.length !== 4) WANT_HOST = ''; else { $('#slots').classList.remove('hidden'); setTimeout(() => toast('방 ' + WANT_HOST + '으로 열 농장을 골라 주세요'), 300) }
var WANT_ROOM = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (WANT_ROOM.length !== 4) WANT_ROOM = '';

/* ---------- 새 판이 올라오면 알린다 ---------- */
setInterval(() => { fetch('ver.txt?' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(v => { v = v.trim(); if (v && v !== VER) $('#newVer').classList.remove('hidden') }).catch(() => { }) }, 60000);
