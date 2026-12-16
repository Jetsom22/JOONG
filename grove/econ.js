/* 함께 키우는 숲 · 경제 규칙
   브라우저(window.ECON)와 밸런스 시뮬레이션(node, module.exports)이 같은 코드를 쓴다. */
(function (root) {
  'use strict';

  // 숲 친구들(자동 생산). cost: 첫 고용 비용, sps: 한 명이 1초에 모으는 햇살
  const HELPERS = [
    { id: 'ghost',   name: '유령 꼬마',       job: '반딧불 줍기',     cost: 15,     sps: 0.2 },
    { id: 'hanato',  name: '하나토',          job: '물뿌리개 당번',   cost: 120,    sps: 1.3 },
    { id: 'rito',    name: '리토',            job: '낙엽 이불 덮기',  cost: 1400,   sps: 9 },
    { id: 'ivy',     name: '아이비른',        job: '덩굴 사다리 놓기', cost: 16000,  sps: 58 },
    { id: 'willow',  name: '버드나무 난쟁이', job: '뿌리에게 노래하기', cost: 2.1e5, sps: 360 },
    { id: 'thistle', name: '시슬라',          job: '가시 울타리 치기', cost: 3e6,    sps: 2300 },
    { id: 'shaman',  name: '사슴 샤먼',       job: '달빛 기도',       cost: 4.6e7,  sps: 15500 },
    { id: 'knot',    name: '옹이 거인',       job: '언덕 옮기기',     cost: 7.5e8,  sps: 110000 },
    { id: 'spider',  name: '거미 골렘',       job: '별빛 그물 짜기',  cost: 1.3e10, sps: 8.2e5 },
    { id: 'doris',   name: '코스모 도리스',   job: '은하수 물 대기',  cost: 2.4e11, sps: 6.4e6 },
  ];
  const GROW = 1.15;

  // 친구별 강화: 그 친구를 N명 넘게 고용하면 열리고, 생산 2배
  const TIER_AT = [10, 25, 50, 100, 150, 200];
  const TIER_COST = [10, 80, 1500, 1e6, 1e9, 1e12];
  const TIER_NAME = ['손발 맞추기', '단골 간식', '전용 도구', '숲의 이름표', '오래된 약속', '전설의 단짝'];

  // 한 번 사는 강화들
  const UPGRADES = [];
  HELPERS.forEach((h, i) => TIER_AT.forEach((n, k) => UPGRADES.push({
    id: `h${i}_${k}`, kind: 'tier', h: i, k, icon: h.id,
    name: `${h.name} · ${TIER_NAME[k]}`, desc: `${h.name}의 생산량 2배`,
    cost: h.cost * TIER_COST[k], req: G => G.owned[i] >= n, reqText: `${h.name} ${n}명`,
  })));
  [[100, '말랑한 앞발'], [1500, '단단한 발바닥'], [3e4, '두근두근 리듬'], [8e5, '번개 박자'], [3e7, '천둥 박수'], [1e9, '하늘 울림'], [5e10, '별 두드리기']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `t${k}`, kind: 'tap', k, icon: '👆', name: n, desc: '누르기 햇살 2배', cost: c, req: G => G.run >= c * 0.4 || G.upg.includes(`t${k}`) }));
  [[3e4, 1], [1e6, 1], [3e7, 2], [1e9, 2], [5e10, 2], [3e12, 2]]
    .forEach(([c, p], k) => UPGRADES.push({ id: `r${k}`, kind: 'res', k, pct: p, icon: '🎵', name: `햇살 공명 ${k + 1}`, desc: `누를 때마다 초당 생산의 ${p}%를 더 받음`, cost: c, req: G => G.run >= c * 0.4 }));
  [[2e5, '숲의 조화'], [5e6, '이웃 숲과 인사'], [2e8, '계절의 축복'], [1e10, '오래된 뿌리 그물'], [8e11, '별빛 이슬'], [6e13, '세계수의 숨']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `g${k}`, kind: 'glob', k, icon: '🌳', name: n, desc: '모든 친구 생산량 ×1.5', cost: c, req: G => G.run >= c * 0.4 }));
  [[2000, '돌림노래'], [2e5, '화음 쌓기'], [2e7, '숲의 합창단']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `c${k}`, kind: 'chorus', k, icon: '🎶', name: n, desc: '합창 보너스가 함께 누르는 한 명당 +10% 더 커짐', cost: c, req: G => G.run >= c * 0.3 }));
  [[5000, '바람 피리'], [5e5, '축제 등불'], [5e7, '밤새 축제']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `f${k}`, kind: 'fest', k, icon: '🏮', name: n, desc: '축제 게이지가 20% 빨리 차고 축제가 5초 길어짐', cost: c, req: G => G.run >= c * 0.3 }));
  [[1e4, '도토리 냄새'], [1e6, '다람쥐 정보망'], [1e8, '황금 나침반']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `o${k}`, kind: 'gold', k, icon: '🌰', name: n, desc: '황금 도토리가 더 자주, 더 오래 나타남', cost: c, req: G => G.run >= c * 0.3 }));
  const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

  // 나무 단계(이번 회차에 모은 햇살 기준)
  const STAGES = [
    { at: 0, name: '새싹' }, { at: 2e3, name: '어린 묘목' }, { at: 2e5, name: '작은 나무' },
    { at: 2e7, name: '큰 나무' }, { at: 2e9, name: '오래된 고목' }, { at: 2e11, name: '숲의 왕' }, { at: 2e13, name: '세계수' },
  ];

  const OFFLINE_RATE = 0.5, OFFLINE_MAX = 8 * 3600;
  const SEED_BONUS = 0.05;          // 씨앗 하나당 생산·누르기 +5%
  const SEED_BASE = 1e7;            // 씨앗 = floor(sqrt(평생 햇살 / SEED_BASE)) - 이미 받은 씨앗
  const FEST_MULT = 3;
  const CHORUS_WINDOW = 2000;

  function fresh(now) {
    return {
      v: 1, sun: 0, run: 0, life: 0, seeds: 0, owned: HELPERS.map(() => 0), upg: [],
      gauge: 0, festUntil: 0, tapUntil: 0, prodUntil: 0, nextGold: now + 45000, gold: null,
      stats: { taps: 0, golds: 0, prestiges: 0, started: now, best: 0 }, saved: now,
      adv: freshAdv(),
    };
  }
  function freshAdv() {
    return { st: 0, max: 0, kills: 0, hp: 0, mhp: 0, boss: false, bossUntil: 0, roarUntil: 0, best: 0,
      gear: { w: null, c: null, a: null }, heroes: {}, drops: [], fails: 0 };
  }
  function fix(G, now) { // 저장본 보정(버전이 바뀌어도 안 깨지게)
    const F = fresh(now);
    for (const k in F) if (G[k] === undefined) G[k] = F[k];
    if (!Array.isArray(G.owned)) G.owned = F.owned;
    while (G.owned.length < HELPERS.length) G.owned.push(0);
    G.upg = (G.upg || []).filter(id => UPG[id]);
    G.stats = Object.assign(F.stats, G.stats || {});
    G.adv = Object.assign(freshAdv(), G.adv || {});
    G.adv.gear = Object.assign({ w: null, c: null, a: null }, G.adv.gear || {});
    if (!G.adv.heroes || typeof G.adv.heroes !== 'object') G.adv.heroes = {};
    if (!Array.isArray(G.adv.drops)) G.adv.drops = [];
    ['sun', 'run', 'life', 'seeds', 'gauge'].forEach(k => { if (!isFinite(G[k]) || G[k] < 0) G[k] = 0 });
    return G;
  }

  const has = (G, id) => G.upg.includes(id);
  const count = (G, kind) => G.upg.reduce((n, id) => n + (UPG[id].kind === kind ? 1 : 0), 0);
  const helperMult = (G, i) => 2 ** TIER_AT.reduce((n, _, k) => n + (has(G, `h${i}_${k}`) ? 1 : 0), 0);
  const seedMult = G => 1 + SEED_BONUS * G.seeds;
  const globMult = G => 1.5 ** count(G, 'glob');
  function helperSps(G, i) { return HELPERS[i].sps * helperMult(G, i) * globMult(G) * seedMult(G) * advMult(G) }
  // 축제·버프를 뺀 기본 초당 생산
  function baseSps(G) { let s = 0; for (let i = 0; i < HELPERS.length; i++) s += G.owned[i] * helperSps(G, i); return s }
  const festOn = (G, now) => G.festUntil > now;
  function sps(G, now) { return baseSps(G) * (festOn(G, now) ? FEST_MULT : 1) * (G.prodUntil > now ? 5 : 1) }
  function resPct(G) { return G.upg.reduce((s, id) => s + (UPG[id].kind === 'res' ? UPG[id].pct : 0), 0) / 100 }
  function chorusMult(G, n) { return 1 + (0.25 + 0.1 * count(G, 'chorus')) * Math.max(0, n - 1) }
  // 한 번 누를 때 햇살(크리티컬 제외)
  function tapValue(G, now, n) {
    const base = (2 ** count(G, 'tap')) * seedMult(G) * advMult(G) + baseSps(G) * resPct(G);
    return base * chorusMult(G, n || 1) * (festOn(G, now) ? FEST_MULT : 1) * (G.tapUntil > now ? 10 : 1);
  }
  const CRIT_P = 0.06, CRIT_X = 7;
  const gaugeMax = G => 300 * 0.8 ** count(G, 'fest');
  const festLen = G => (20 + 5 * count(G, 'fest')) * 1000;
  function goldGap(G) { const n = count(G, 'gold'); return [70000 * 0.8 ** n, 140000 * 0.8 ** n] }
  const goldLife = G => (11 + 3 * count(G, 'gold')) * 1000;

  function costOf(i, owned, q) { const c = HELPERS[i].cost * GROW ** owned; return q === 1 ? c : c * (GROW ** q - 1) / (GROW - 1) }
  function maxBuy(i, owned, money) {
    const c = HELPERS[i].cost * GROW ** owned;
    if (money < c) return 0;
    return Math.max(1, Math.floor(Math.log(money * (GROW - 1) / c + 1) / Math.log(GROW)));
  }
  function seedsFor(G) { return Math.max(0, Math.floor(Math.sqrt(G.life / SEED_BASE)) - G.seeds) }
  function stageOf(G) { let s = 0; STAGES.forEach((st, i) => { if (G.run >= st.at) s = i }); return s }

  function earn(G, x) { G.sun += x; G.run += x; G.life += x; if (G.sun > G.stats.best) G.stats.best = G.sun }

  // 시간 흐름(방장·혼자 놀기에서만). 효과가 있는 이벤트를 돌려준다.
  function tick(G, now, dt) {
    const ev = [];
    if (dt > 0) earn(G, sps(G, now) * dt);
    advTick(G, now, dt, ev);
    if (G.gold && G.gold.until <= now) { G.gold = null; ev.push({ t: 'goldgone' }) }
    if (!G.gold && now >= G.nextGold) {
      G.gold = { id: Math.floor(Math.random() * 1e9), x: 0.18 + Math.random() * 0.64, y: 0.16 + Math.random() * 0.5, until: now + goldLife(G) };
      const [a, b] = goldGap(G); G.nextGold = now + a + Math.random() * (b - a);
      ev.push({ t: 'gold' });
    }
    return ev;
  }
  // n번 누르기(c번은 크리티컬). 받은 햇살을 돌려준다.
  function taps(G, now, n, c, chorusN, cid) {
    const v = tapValue(G, now, chorusN), got = v * (n - c) + v * CRIT_X * c;
    earn(G, got); G.stats.taps += n;
    const H = cid && G.adv.heroes[cid];
    if (H) H.seen = now;
    const dmg = got * heroMult(H) * gearMult(G, 'w');
    const ev = hit(G, now, dmg);
    let fest = false;
    if (!festOn(G, now)) { G.gauge += n; if (G.gauge >= gaugeMax(G)) { G.gauge = 0; G.festUntil = now + festLen(G); fest = true } }
    return { got, fest, dmg, ev };
  }
  function buyHelper(G, i, q) {
    if (!(i >= 0 && i < HELPERS.length)) return '없는 친구예요';
    q = q === 'max' ? maxBuy(i, G.owned[i], G.sun) : Math.max(1, Math.min(1000, q | 0));
    if (!q) return '햇살이 모자라요';
    const c = costOf(i, G.owned[i], q);
    if (G.sun < c) return '햇살이 모자라요';
    G.sun -= c; G.owned[i] += q; return { q };
  }
  function buyUpgrade(G, id) {
    const u = UPG[id];
    if (!u || has(G, id)) return '이미 샀거나 없는 강화예요';
    if (!u.req(G)) return '아직 열리지 않았어요';
    if (G.sun < u.cost) return '햇살이 모자라요';
    G.sun -= u.cost; G.upg.push(id); return { u };
  }
  const GOLD_FX = [
    { id: 'rain', name: '햇살 소나기' }, { id: 'tap', name: '번개 앞발', desc: '12초 동안 누르기 ×10' },
    { id: 'prod', name: '도토리 잔치', desc: '30초 동안 생산 ×5' },
  ];
  function pickGold(G, now, id) {
    if (!G.gold || G.gold.id !== id) return null;
    G.gold = null; G.stats.golds++;
    const fx = GOLD_FX[Math.floor(Math.random() * GOLD_FX.length)];
    let amt = 0;
    if (fx.id === 'rain') { amt = Math.max(baseSps(G) * 120, tapValue(G, now, 1) * 40, 25); earn(G, amt) }
    else if (fx.id === 'tap') G.tapUntil = now + 12000;
    else G.prodUntil = now + 30000;
    return { fx: fx.id, name: fx.name, desc: fx.desc, amt };
  }
  function prestige(G, now) {
    const s = seedsFor(G);
    if (s < 1) return '아직 씨앗이 맺히지 않았어요';
    const A = G.adv;
    const adv = Object.assign(freshAdv(), { heroes: A.heroes, gear: A.gear, best: A.best, drops: A.drops });
    const keep = { seeds: G.seeds + s, life: G.life, stats: G.stats, adv };
    const F = fresh(now);
    Object.assign(G, F, keep);
    G.stats.prestiges++;
    return { s };
  }
  // 자리를 비운 동안
  function offline(G, now) {
    const sec = Math.min(OFFLINE_MAX, Math.max(0, (now - (G.saved || now)) / 1000));
    if (sec < 60) return null;
    const amt = baseSps(G) * sec * OFFLINE_RATE;
    if (amt > 0) earn(G, amt);
    return { sec, amt };
  }

  /* ================= 원정 (RPG) ================= */
  const ZONES = [
    { name: '이끼 오솔길', color: '#4f8a5b', mons: [['그림자 버섯', 'shroom', '#6b4f8a'], ['가시 달팽이', 'blob', '#8a6b3f'], ['먼지 박쥐', 'bat', '#5a5a6e']], boss: ['썩은 그루터기 왕', 'spike', '#6e4a2e'] },
    { name: '안개 늪', color: '#4f7a7a', mons: [['늪 거머리', 'blob', '#3f6e5a'], ['안개 도깨비불', 'bat', '#7fb0c8'], ['진흙 두꺼비', 'shroom', '#6e5a3f']], boss: ['늪의 여왕 개구리', 'blob', '#3f8a4f'] },
    { name: '잿빛 협곡', color: '#8a5a3f', mons: [['재 여우', 'bat', '#8a4f3a'], ['돌 딱정벌레', 'spike', '#6e6e6e'], ['그을음 까마귀', 'bat', '#3a3a44']], boss: ['용암 고슴도치', 'spike', '#c8502f'] },
    { name: '서리 숲', color: '#5a8ab0', mons: [['서리 늑대', 'spike', '#9ab8d8'], ['고드름 요정', 'bat', '#bfe3ff'], ['눈 부엉이', 'blob', '#e8eef5']], boss: ['얼음 사슴 왕', 'shroom', '#6fa8dc'] },
    { name: '별 없는 밤', color: '#3a3a6e', mons: [['밤 그림자', 'blob', '#2c2c4a'], ['별 도둑', 'bat', '#5a4f8a'], ['꿈 먹는 나방', 'shroom', '#8a6bb0']], boss: ['달을 삼킨 고래', 'blob', '#24245a'] },
  ];
  const KILLS_PER_STAGE = 10, BOSS_TIME = 30000, BOSS_HP = 8;
  const HP_BASE = 10, HP_GROW = 1.55;
  const SKILLS = [
    { id: 'slash', name: '회오리 베기', icon: '🌀', lv: 1, cd: 25, desc: '한 번에 누르기 피해 ×30' },
    { id: 'roar', name: '숲의 함성', icon: '📣', lv: 5, cd: 60, desc: '10초 동안 친구들 공격 ×4' },
    { id: 'guard', name: '시간의 가호', icon: '⏳', lv: 10, cd: 90, desc: '보스 제한 시간 +10초' },
    { id: 'star', name: '별똥별', icon: '🌠', lv: 20, cd: 120, desc: '적 최대 체력의 20% 피해' },
  ];
  const SKILL = Object.fromEntries(SKILLS.map(k => [k.id, k]));
  const GEAR_SLOTS = { w: { name: '무기', eff: '누르기 피해', base: ['나무 검', '도토리 망치', '가시 창', '달빛 활'] },
    c: { name: '망토', eff: '친구들 공격', base: ['이끼 망토', '잎사귀 외투', '이슬 로브', '반딧불 숄'] },
    a: { name: '부적', eff: '햇살 생산', base: ['도토리 부적', '별 조약돌', '깃털 목걸이', '이슬 반지'] } };
  const RARITY = [{ name: '일반', mult: 1, p: 0.6, pre: '' }, { name: '희귀', mult: 1.8, p: 0.28, pre: '반짝이는 ' },
    { name: '영웅', mult: 3, p: 0.1, pre: '영웅의 ' }, { name: '전설', mult: 5, p: 0.02, pre: '전설의 ' }];

  const zoneOf = st => ZONES[Math.floor(st / KILLS_PER_STAGE) % ZONES.length];
  const zoneTier = st => Math.floor(st / (KILLS_PER_STAGE * ZONES.length));
  function monHp(st) { return HP_BASE * HP_GROW ** st }
  function monInfo(A) {
    const z = zoneOf(A.st), t = zoneTier(A.st);
    const m = A.boss ? z.boss : z.mons[(A.kills + A.st) % 3];
    return { name: (t ? `${'깊은 '.repeat(Math.min(t, 2))}` : '') + m[0], shape: m[1], color: m[2], boss: A.boss, zone: z.name, zcolor: z.color };
  }
  const advMult = G => (1 + 0.01 * G.adv.max) * gearMult(G, 'a');
  function gearMult(G, s) { const g = G.adv.gear[s]; return 1 + (g ? g.v : 0) / 100 * (s === 'a' ? 0.5 : 1) }
  const heroMult = H => H ? 1 + 0.15 * (H.lv - 1) : 1;
  const expNeed = lv => Math.floor(8 * 1.22 ** (lv - 1));
  function partyDps(G, now) { return baseSps(G) * gearMult(G, 'c') * (G.adv.roarUntil > now ? 4 : 1) * (festOn(G, now) ? FEST_MULT : 1) * (G.prodUntil > now ? 5 : 1) }
  function ensureHero(G, cid, name, char) {
    let H = G.adv.heroes[cid];
    if (!H) {
      // 오래 안 온 모험가부터 정리(최대 12명)
      const ids = Object.keys(G.adv.heroes);
      if (ids.length >= 12) { ids.sort((a, b) => (G.adv.heroes[a].seen || 0) - (G.adv.heroes[b].seen || 0)); delete G.adv.heroes[ids[0]] }
      H = G.adv.heroes[cid] = { lv: 1, exp: 0, name: name || '모험가', char: char || 'hanato', cd: {}, seen: 0, kills: 0 };
    }
    if (name) H.name = name; if (char) H.char = char;
    return H;
  }
  function spawn(G) { const A = G.adv; A.mhp = monHp(A.st) * (A.boss ? BOSS_HP : 1); A.hp = A.mhp }
  function rollGear(st) {
    let r = 0, x = Math.random(); for (let i = 0; i < RARITY.length; i++) { if (x < RARITY[i].p) { r = i; break } x -= RARITY[i].p }
    const slots = ['w', 'c', 'a'], s = slots[Math.floor(Math.random() * 3)], S = GEAR_SLOTS[s];
    const v = Math.round((4 + st * 0.6) * RARITY[r].mult * (0.85 + Math.random() * 0.3));
    return { s, r, v, n: RARITY[r].pre + S.base[Math.floor(Math.random() * S.base.length)], st };
  }
  function giveDrop(G, it) {
    const A = G.adv, cur = A.gear[it.s];
    it.eq = !cur || it.v > cur.v;
    if (it.eq) A.gear[it.s] = { s: it.s, r: it.r, v: it.v, n: it.n, st: it.st };
    A.drops.unshift(it); A.drops = A.drops.slice(0, 6);
    return it;
  }
  function onKill(G, now, ev) {
    const A = G.adv, wasBoss = A.boss, st = A.st;
    const bounty = Math.min(A.mhp * 0.1, (baseSps(G) + tapValue(G, now, 1)) * (wasBoss ? 10 : 1)); earn(G, bounty);
    const exp = (1 + Math.floor(st / 2)) * (wasBoss ? 5 : 1);
    const lvups = [];
    for (const cid in A.heroes) {
      const H = A.heroes[cid]; if (!(H.seen > now - 60000)) continue;
      H.exp += exp; H.kills = (H.kills || 0) + 1;
      while (H.exp >= expNeed(H.lv)) { H.exp -= expNeed(H.lv); H.lv++; lvups.push({ cid, name: H.name, lv: H.lv }) }
    }
    let drop = null;
    if (wasBoss || Math.random() < 0.02) drop = giveDrop(G, rollGear(st));
    const name = monInfo(A).name;
    if (wasBoss) { A.boss = false; A.kills = 0; A.st++; A.fails = 0; if (A.st > A.max) A.max = A.st; if (A.st > A.best) A.best = A.st }
    else { A.kills++; if (A.kills >= KILLS_PER_STAGE) { A.boss = true; A.bossUntil = now + BOSS_TIME } }
    spawn(G);
    ev.push({ t: 'kill', boss: wasBoss, name, bounty, exp, drop, lvups, st: A.st });
  }
  function hit(G, now, dmg) {
    const A = G.adv, ev = [];
    if (A.hp <= 0 || !A.mhp) spawn(G);
    if (!(dmg > 0)) return ev;
    let guard = 0;
    while (dmg > 0 && guard++ < 3) { // 남는 피해는 다음 적까지 최대 3마리
      const d = Math.min(dmg, A.hp); A.hp -= d; dmg -= d;
      if (A.hp <= 1e-9) onKill(G, now, ev); else break;
      if (A.boss) break;
    }
    return ev;
  }
  function advTick(G, now, dt, ev) {
    const A = G.adv;
    if (!A.mhp) spawn(G);
    if (A.boss && now > A.bossUntil) {
      A.boss = false; A.kills = 0; A.fails++; spawn(G);
      ev.push({ t: 'bossfail', name: zoneOf(A.st).boss[0] });
    }
    if (dt > 0) ev.push(...hit(G, now, partyDps(G, now) * dt));
  }
  // 스킬 쓰기. 성공하면 결과, 아니면 안내 문구
  function useSkill(G, now, cid, id) {
    const H = G.adv.heroes[cid], k = SKILL[id], A = G.adv;
    if (!H || !k) return '없는 스킬이에요';
    if (H.lv < k.lv) return `Lv ${k.lv}부터 쓸 수 있어요`;
    if ((H.cd[id] || 0) > now) return '아직 준비 중이에요';
    let ev = [], dmg = 0;
    if (id === 'slash') { dmg = tapValue(G, now, 1) * 30 * heroMult(H) * gearMult(G, 'w'); ev = hit(G, now, dmg) }
    else if (id === 'roar') A.roarUntil = now + 10000;
    else if (id === 'guard') { if (!A.boss) return '보스와 싸울 때만 쓸 수 있어요'; A.bossUntil += 10000 }
    else if (id === 'star') { if (A.hp <= 0) spawn(G); dmg = A.mhp * 0.2; ev = hit(G, now, dmg) }
    H.cd[id] = now + k.cd * 1000; H.seen = now;
    return { k, dmg, ev };
  }

  // 숫자: 한국식 만·억·조…
  const UNITS = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극'];
  function fmt(x) {
    if (!isFinite(x)) return '∞';
    if (x < 0) return '-' + fmt(-x);
    if (x < 10) return (Math.floor(x * 10) / 10).toString();
    if (x < 1e4) return Math.floor(x).toLocaleString('ko-KR');
    let u = Math.floor(Math.log10(x) / 4); u = Math.min(u, UNITS.length - 1);
    const v = x / 10 ** (u * 4);
    const s = v >= 1000 ? Math.floor(v).toLocaleString('ko-KR') : v >= 100 ? v.toFixed(1) : v.toFixed(2);
    return (s.includes('.') ? s.replace(/\.?0+$/, '') : s) + UNITS[u];
  }

  const ECON = {
    HELPERS, UPGRADES, UPG, STAGES, TIER_AT, GROW, OFFLINE_RATE, OFFLINE_MAX, SEED_BONUS, SEED_BASE, FEST_MULT, CHORUS_WINDOW, CRIT_P, CRIT_X, GOLD_FX,
    fresh, fix, has, count, helperMult, helperSps, baseSps, sps, festOn, tapValue, chorusMult, resPct, seedMult, gaugeMax, festLen, goldLife,
    costOf, maxBuy, seedsFor, stageOf, tick, taps, buyHelper, buyUpgrade, pickGold, prestige, offline, fmt, earn,
    ZONES, SKILLS, SKILL, GEAR_SLOTS, RARITY, KILLS_PER_STAGE, BOSS_TIME, freshAdv, monHp, monInfo, advMult, gearMult, heroMult, expNeed, partyDps, ensureHero, hit, useSkill, zoneOf,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = ECON; else root.ECON = ECON;
})(typeof window !== 'undefined' ? window : globalThis);
