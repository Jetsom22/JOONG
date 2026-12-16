/* 덩굴 너머 · 규칙 (M1)
   브라우저(window.RULES)와 node 시뮬레이터가 같은 파일을 쓴다. 화면·소리·네트워크는 모른다. */
(function (root) {
  'use strict';
  const TICK = 0.1;

  /* ---------- 영웅 (직업) ---------- */
  const HEROES = {
    hipsel: { name: '히프셀', cls: '방패지기', role: '수호', row: 'front', hp: 230, atk: 9, spd: 1.3, melee: true, skills: [
      { id: 'taunt', name: '도발', cd: 14, desc: '6초 동안 적의 공격을 끌어오고 받는 피해를 절반으로 줄인다' },
      { id: 'bash', name: '방패 밀치기', cd: 10, desc: '앞의 적 셋을 밀쳐 1.5초 기절시킨다' },
      { id: 'endure', name: '버티기', cd: 30, desc: '체력을 40% 회복하고 5초 동안 피해를 80% 줄인다' }] },
    hanato: { name: '하나토', cls: '검객', role: '타격', row: 'front', hp: 135, atk: 15, spd: 0.8, melee: true, skills: [
      { id: 'flurry', name: '연속 베기', cd: 8, desc: '가장 가까운 적을 다섯 번 벤다' },
      { id: 'cutvine', name: '덩굴 끊기', cd: 12, desc: '동료를 묶은 덩굴을 모두 끊고 앞의 적들을 벤다' },
      { id: 'duel', name: '결투 선언', cd: 25, desc: '8초 동안 공격 속도가 2배가 된다' }] },
    luna: { name: '루나', cls: '그림자발', role: '타격', row: 'front', hp: 105, atk: 11, spd: 0.6, melee: true, reach: true, skills: [
      { id: 'vital', name: '급소 찌르기', cd: 7, desc: '가장 약해진 적을 찌른다. 체력이 절반 아래면 피해 2배' },
      { id: 'dust', name: '날개 가루', cd: 16, desc: '날아오는 그물을 모두 없애고 멀리 있는 적을 3초 기절시킨다' },
      { id: 'dance', name: '그림자 춤', cd: 22, desc: '6초 동안 치명타 확률이 40% 오른다' }] },
    annaeyang: { name: '안내양', cls: '약초사', role: '지원', row: 'back', hp: 110, atk: 7, spd: 1.2, melee: false, skills: [
      { id: 'poultice', name: '약초 찜질', cd: 6, desc: '가장 다친 동료의 체력을 35% 회복한다' },
      { id: 'bell', name: '방울 소리', cd: 18, desc: '모두의 체력을 20% 회복하고 묶임과 둔화를 푼다' },
      { id: 'wake', name: '깨우기', cd: 40, desc: '쓰러진 동료를 모두 일으킨다. 없으면 모두 15% 회복' }] },
    meril: { name: '메릴', cls: '주술사', role: '제어', row: 'back', hp: 95, atk: 10, spd: 1.4, melee: false, skills: [
      { id: 'tide', name: '달빛 파도', cd: 9, desc: '모든 적에게 피해를 준다' },
      { id: 'mist', name: '물안개', cd: 15, desc: '5초 동안 모든 적을 느리게 만든다' },
      { id: 'fullmoon', name: '보름달', cd: 35, desc: '6초 동안 모든 동료의 공격력이 50% 오른다' }] },
  };
  const HERO_IDS = Object.keys(HEROES);
  const DEFAULT_PARTY = ['annaeyang', 'meril', 'hipsel', 'hanato']; // 뒷줄 0·1, 앞줄 2·3
  const SLOT_X = [300, 470, 700, 860];
  const xpNeed = lv => Math.floor(30 * 1.5 ** (lv - 1));
  const lvMult = lv => 1 + 0.1 * (lv - 1);

  /* ---------- 적 ---------- */
  const FOES = {
    ghost: { name: '유령 꼬마', hp: 30, atk: 4, spd: 1.2, coins: 3, xp: 2 },
    willow: { name: '버드나무 난쟁이', hp: 95, atk: 7, spd: 1.6, coins: 8, xp: 5, vine: 9 },
    spider: { name: '거미 골렘', hp: 75, atk: 14, spd: 3.5, coins: 9, xp: 6, ranged: true },
    knot: { name: '옹이 거인', hp: 2400, atk: 17, spd: 2, coins: 150, xp: 40, boss: true },
  };
  const WAVES = [ // 구간 하나의 웨이브 9개 (그다음 보스)
    ['ghost', 'ghost', 'ghost'],
    ['ghost', 'ghost', 'ghost', 'ghost'],
    ['ghost', 'ghost', 'willow', 'ghost'],
    ['willow', 'ghost', 'ghost', 'willow', 'ghost'],
    ['spider', 'ghost', 'ghost', 'ghost', 'ghost'],
    ['willow', 'spider', 'ghost', 'ghost', 'ghost'],
    ['ghost', 'ghost', 'ghost', 'ghost', 'willow', 'spider', 'ghost'],
    ['willow', 'willow', 'spider', 'ghost', 'ghost', 'ghost'],
    ['spider', 'willow', 'ghost', 'ghost', 'spider', 'willow', 'ghost', 'ghost'],
  ];
  const REST_AFTER = 4;          // 웨이브 4개 뒤 야영 쉼터
  const secHp = s => 2 ** s, secAtk = s => 1.5 ** s, secCoin = s => 1.6 ** s;

  /* ---------- 쉼터 보급 ---------- */
  const SUPPLIES = [
    { id: 'touch', name: '손길 장갑', desc: '손길 피해 +40%' },
    { id: 'oil', name: '등잔 기름', desc: '랜턴을 30% 채운다' },
    { id: 'whet', name: '숫돌', desc: '영웅 공격력 +25%' },
    { id: 'tea', name: '박하 차', desc: '스킬 대기 시간 −20%' },
    { id: 'bane', name: '옹이 송곳', desc: '보스에게 주는 피해 +30%' },
    { id: 'stew', name: '따끈한 스튜', desc: '모두 일어나고 체력을 60% 회복한다' },
  ];
  const SUP = Object.fromEntries(SUPPLIES.map(s => [s.id, s]));

  /* ---------- 본부 ---------- */
  const BUILDINGS = {
    lantern: { name: '등불 공방', coin: 60, thread: 6, grow: 1.7, eff: lv => `랜턴 +${lv * 10}초` },
    market: { name: '엽전 장터', coin: 40, thread: 0, grow: 1.6, eff: lv => `엽전 초당 ${fmt(marketRate(lv))}` },
    loom: { name: '실 잣는 집', coin: 80, thread: 0, grow: 1.6, eff: lv => `실타래 초당 ${fmt(loomRate(lv))}` },
  };
  const BUILD_MAX = 20;
  const marketRate = lv => lv ? 0.5 * lv * 1.15 ** lv : 0;
  const loomRate = lv => lv ? 0.06 * lv * 1.15 ** lv : 0;
  function buildCost(id, lv) { const b = BUILDINGS[id]; return { coins: Math.floor(b.coin * b.grow ** lv), thread: lv ? Math.floor(b.thread * b.grow ** lv) : 0 } }

  const NODES = [
    { id: 'a1', col: 0, row: 0, name: '손길 피해 +20%', cost: 1 }, { id: 'a2', col: 0, row: 1, name: '치명타 +6%', cost: 2 }, { id: 'a3', col: 0, row: 2, name: '스킬 피해 +30%', cost: 3 },
    { id: 's1', col: 1, row: 0, name: '랜턴 +15초', cost: 1 }, { id: 's2', col: 1, row: 1, name: '영웅 체력 +20%', cost: 2 }, { id: 's3', col: 1, row: 2, name: '쉼터 보급 4택', cost: 3 },
    { id: 'g1', col: 2, row: 0, name: '엽전 +25%', cost: 1 }, { id: 'g2', col: 2, row: 1, name: '실타래 +25%', cost: 2 }, { id: 'g3', col: 2, row: 2, name: '방치 생산 +50%', cost: 3 },
    { id: 'c1', col: 3, row: 0, name: '동시 손길 +10%', cost: 1 }, { id: 'c2', col: 3, row: 1, name: 'AI 동료 판단 빠르게', cost: 2 }, { id: 'c3', col: 3, row: 2, name: '함께한 사람당 보상 +10%', cost: 3 },
  ];
  const NODE = Object.fromEntries(NODES.map(n => [n.id, n]));
  const NODE_COLS = ['공격', '생존', '채집', '협동'];
  const has = (S, id) => S.nodes.includes(id);
  function nodeOpen(S, id) { const n = NODE[id]; if (has(S, id)) return false; if (n.row === 0) return true; return has(S, NODES.find(m => m.col === n.col && m.row === n.row - 1).id) }

  /* ---------- 저장본 ---------- */
  function fresh(now) {
    return { v: 2, coins: 0, thread: 0, medals: 0, ribbons: 0, build: { lantern: 0, market: 0, loom: 0 }, nodes: [],
      heroes: Object.fromEntries(HERO_IDS.map(h => [h, { lv: 1, xp: 0 }])), party: DEFAULT_PARTY.slice(),
      best: { sec: 0, wave: 0 }, stats: { runs: 0, kills: 0, bosses: 0, touches: 0, started: now }, saved: now, tut: 0 };
  }
  function fix(S, now) {
    const F = fresh(now);
    for (const k in F) if (S[k] === undefined) S[k] = F[k];
    S.build = Object.assign(F.build, S.build); S.heroes = Object.assign(F.heroes, S.heroes);
    S.nodes = (S.nodes || []).filter(id => NODE[id]);
    if (!Array.isArray(S.party) || S.party.length !== 4 || S.party.some(h => !HEROES[h]) || new Set(S.party).size !== 4) S.party = DEFAULT_PARTY.slice();
    S.best = Object.assign(F.best, S.best); S.stats = Object.assign(F.stats, S.stats);
    ['coins', 'thread', 'medals'].forEach(k => { if (!isFinite(S[k]) || S[k] < 0) S[k] = 0 });
    return S;
  }
  const lanternMax = S => 75 + 10 * S.build.lantern + (has(S, 's1') ? 15 : 0);
  const idleMult = S => has(S, 'g3') ? 1.5 : 1;
  function idleRates(S) { return { coins: marketRate(S.build.market) * idleMult(S), thread: loomRate(S.build.loom) * idleMult(S) } }
  function idleTick(S, dt) { const r = idleRates(S); S.coins += r.coins * dt; S.thread += r.thread * dt }
  function offline(S, now) {
    const sec = Math.min(8 * 3600, Math.max(0, (now - (S.saved || now)) / 1000)); if (sec < 60) return null;
    const r = idleRates(S), g = { sec, coins: r.coins * sec * 0.5, thread: r.thread * sec * 0.5 };
    S.coins += g.coins; S.thread += g.thread; return (g.coins + g.thread) > 0 ? g : null;
  }
  function build(S, id) {
    if (!BUILDINGS[id]) return '없는 건물이에요'; const lv = S.build[id]; if (lv >= BUILD_MAX) return '더 올릴 수 없어요';
    const c = buildCost(id, lv); if (S.coins < c.coins || S.thread < c.thread) return '재료가 모자라요';
    S.coins -= c.coins; S.thread -= c.thread; S.build[id]++; return { lv: lv + 1 };
  }
  function openNode(S, id) {
    if (!NODE[id] || !nodeOpen(S, id)) return '아직 열 수 없어요'; if (S.medals < NODE[id].cost) return '원정 훈장이 모자라요';
    S.medals -= NODE[id].cost; S.nodes.push(id); return { id };
  }
  function setParty(S, slot, hero) {
    if (!HEROES[hero] || !(slot >= 0 && slot < 4)) return '잘못된 자리예요';
    const cur = S.party.indexOf(hero); if (cur >= 0) S.party[cur] = S.party[slot]; S.party[slot] = hero; return true;
  }

  /* ---------- 원정 ---------- */
  function startRun(S, owners, rng) {
    const B = { t: 0, sec: 0, wave: 0, phase: 'fight', lantern: lanternMax(S), lmax: lanternMax(S), mult: 1, heroes: [], foes: [], objs: [], q: [], qT: 0,
      loot: { coins: 0, thread: 0, medals: 0 }, sloot: { coins: 0, thread: 0 }, sup: {}, vote: null, ev: [], nid: 1, kills: 0, bosses: 0, humans: 1, gap: 1.2,
      mod: { touch: has(S, 'a1') ? 1.2 : 1, crit: 0.05 + (has(S, 'a2') ? 0.06 : 0), skill: has(S, 'a3') ? 1.3 : 1, hp: has(S, 's2') ? 1.2 : 1, sup4: has(S, 's3'),
        coin: has(S, 'g1') ? 1.25 : 1, thread: has(S, 'g2') ? 1.25 : 1, sync: 0.25 + (has(S, 'c1') ? 0.1 : 0), ai: has(S, 'c2') ? 0.5 : 1, chorus: has(S, 'c3') ? 0.1 : 0 },
      xp: 0, end: null, touchAt: {}, rnd: 0 };
    S.party.forEach((id, slot) => {
      const H = HEROES[id], lv = S.heroes[id].lv, mhp = Math.round(H.hp * lvMult(lv) * B.mod.hp);
      B.heroes.push({ id, slot, lv, hp: mhp, mhp, at: H.spd * (0.5 + slot * 0.1), cd: [2, 4, 8], down: 0, bound: 0, slow: 0, buf: {}, owner: (owners && owners[id]) || null, ai: 1 + slot * 0.4 });
    });
    queueWave(B); return B;
  }
  const rand = () => Math.random();
  function queueWave(B) { B.q = WAVES[B.wave].slice(); B.qT = 0.6; B.ev.push({ k: 'wave', n: B.wave + 1, sec: B.sec }) }
  function spawn(B, type) {
    const F = FOES[type], w = 1 + 0.08 * B.wave;
    const mhp = Math.round(F.hp * secHp(B.sec) * (F.boss ? 1 : w));
    const e = { id: B.nid++, type, x: 2010, hp: mhp, mhp, at: F.spd * 0.6, stun: 0, slow: 0, sp: F.vine || 0, y: Math.floor(rand() * 3), hitBy: {} };
    if (F.boss) { e.shield = 5; e.weak = 0 }
    B.foes.push(e); return e;
  }
  const alive = B => B.heroes.filter(h => !h.down);
  function atkOf(B, h) { return HEROES[h.id].atk * lvMult(h.lv) * (B.sup.whet ? 1.25 : 1) * (h.buf.moon > B.t ? 1.5 : 1) }
  function critOf(B, h) { return B.mod.crit + (h && h.buf.dance > B.t ? 0.4 : 0) }
  function hurt(B, e, dmg, src, opt) {
    if (e.hp <= 0) return 0;
    const F = FOES[e.type]; opt = opt || {};
    let crit = rand() < (opt.crit === undefined ? B.mod.crit : opt.crit);
    if (opt.adv && !crit) crit = rand() < (opt.crit || B.mod.crit); // 유리함: 한 번 더 굴림
    if (crit) dmg *= 2;
    if (F.boss) { dmg *= (B.sup.bane ? 1.3 : 1); if (e.shield > 0) dmg *= 0.15; else if (e.weak > 0) dmg *= (src === 'touch' ? 3 : 1.5) }
    dmg = Math.max(1, Math.round(dmg)); e.hp -= dmg;
    B.ev.push({ k: 'hit', id: e.id, d: dmg, c: crit ? 1 : 0, s: src, w: F.boss && e.weak > 0 ? 1 : 0, b: F.boss && e.shield > 0 ? 1 : 0 });
    if (e.hp <= 0) kill(B, e);
    return dmg;
  }
  function kill(B, e) {
    const F = FOES[e.type];
    const coins = F.coins * secCoin(B.sec) * B.mult * B.mod.coin * (1 + B.mod.chorus * (B.humans - 1));
    const thread = F.coins * 0.12 * secCoin(B.sec) * B.mult * B.mod.thread;
    B.sloot.coins += coins; B.sloot.thread += thread; B.xp += F.xp * 1.4 ** B.sec; B.kills++;
    B.ev.push({ k: 'die', id: e.id, type: e.type, x: e.x, coins: Math.round(coins) });
    B.objs = B.objs.filter(o => o.from !== e.id || o.kind === 'web');
    B.heroes.forEach(h => { if (h.bound && !B.objs.some(o => o.id === h.bound)) h.bound = 0 });
    if (F.boss) {
      B.bosses++; B.loot.medals++; bank(B); B.lantern = Math.min(B.lmax, B.lantern + B.lmax * 0.25); B.mult = +(B.mult + 0.2).toFixed(1);
      B.ev.push({ k: 'bosskill', sec: B.sec });
    }
  }
  function bank(B) { B.loot.coins += B.sloot.coins; B.loot.thread += B.sloot.thread; B.sloot = { coins: 0, thread: 0 } }
  function heal(B, h, frac) { if (h.down) return; const v = Math.round(h.mhp * frac); h.hp = Math.min(h.mhp, h.hp + v); B.ev.push({ k: 'heal', h: h.id, v }) }
  function hitHero(B, h, dmg, from) {
    if (h.down) return;
    if (h.buf.endure > B.t) dmg *= 0.2; else if (h.buf.taunt > B.t) dmg *= 0.5;
    dmg = Math.max(1, Math.round(dmg)); h.hp -= dmg; B.ev.push({ k: 'hh', h: h.id, d: dmg });
    if (h.hp <= 0) { h.hp = 0; h.down = 10; h.bound = 0; B.objs = B.objs.filter(o => !(o.kind === 'vine' && o.hero === h.id)); B.lantern -= 6; B.ev.push({ k: 'down', h: h.id }) }
  }
  // 근접 적은 앞에서부터 줄을 선다. 앞의 셋만 때릴 수 있다.
  function lineUp(B) {
    const m = B.foes.filter(e => !FOES[e.type].ranged).sort((a, b) => a.x - b.x);
    m.forEach((e, i) => { e.stop = 1010 + i * 95 + (FOES[e.type].boss ? 60 : 0); e.rank = i });
    const r = B.foes.filter(e => FOES[e.type].ranged).sort((a, b) => a.x - b.x);
    r.forEach((e, i) => { e.stop = 1480 + i * 110; e.rank = 9 });
  }
  function pickTarget(B, h) {
    const H = HEROES[h.id]; let c = B.foes.filter(e => e.hp > 0 && e.x < 1960);
    if (H.melee && !H.reach) c = c.filter(e => e.rank < 3 && e.x <= e.stop + 40);
    if (!c.length) return null;
    return c.reduce((a, b) => (a.x <= b.x ? a : b));
  }
  function useSkill(B, hid, k) {
    const h = B.heroes.find(x => x.id === hid); if (!h || B.phase !== 'fight' && B.phase !== 'boss') return '지금은 쓸 수 없어요';
    if (h.down) return '쓰러져 있어요'; if (h.bound) return '덩굴에 묶여 있어요'; if (!(k >= 0 && k < 3)) return '없는 스킬이에요';
    if (h.cd[k] > 0) return '아직 준비 중이에요';
    const sk = HEROES[h.id].skills[k], a = atkOf(B, h) * B.mod.skill, foes = B.foes.filter(e => e.hp > 0 && e.x < 1960), o = { crit: critOf(B, h) };
    const front = foes.filter(e => e.rank < 3 && e.x <= e.stop + 60);
    switch (sk.id) {
      case 'taunt': h.buf.taunt = B.t + 6; break;
      case 'bash': front.forEach(e => { e.stun = Math.max(e.stun, FOES[e.type].boss ? 0.6 : 1.5); hurt(B, e, a * 2, h.id, o) }); break;
      case 'endure': heal(B, h, 0.4); h.buf.endure = B.t + 5; break;
      case 'flurry': { for (let i = 0; i < 5; i++) { const t = pickTarget(B, h); if (!t) break; hurt(B, t, a * 0.9, h.id, o) } break }
      case 'cutvine': B.objs = B.objs.filter(ob => ob.kind !== 'vine'); B.heroes.forEach(x => x.bound = 0); front.forEach(e => hurt(B, e, a * 1.6, h.id, o)); break;
      case 'duel': h.buf.duel = B.t + 8; break;
      case 'vital': { if (!foes.length) return '적이 없어요'; const t = foes.reduce((x, y) => (x.hp / x.mhp <= y.hp / y.mhp ? x : y)); hurt(B, t, a * 4 * (t.hp / t.mhp < 0.5 ? 2 : 1), h.id, o); break }
      case 'dust': B.objs = B.objs.filter(ob => ob.kind !== 'web'); foes.filter(e => FOES[e.type].ranged).forEach(e => { e.stun = Math.max(e.stun, 3); hurt(B, e, a * 1.5, h.id, o) }); break;
      case 'dance': h.buf.dance = B.t + 6; break;
      case 'poultice': { const t = alive(B).reduce((x, y) => (x.hp / x.mhp <= y.hp / y.mhp ? x : y)); heal(B, t, 0.35); break }
      case 'bell': alive(B).forEach(x => { heal(B, x, 0.2); x.slow = 0; x.bound = 0 }); B.objs = B.objs.filter(ob => ob.kind !== 'vine'); break;
      case 'wake': { const d = B.heroes.filter(x => x.down); if (d.length) d.forEach(x => revive(B, x, 0.5)); else alive(B).forEach(x => heal(B, x, 0.15)); break }
      case 'tide': foes.forEach(e => hurt(B, e, a * 2.2, h.id, o)); break;
      case 'mist': foes.forEach(e => e.slow = Math.max(e.slow, 5)); break;
      case 'fullmoon': B.heroes.forEach(x => x.buf.moon = B.t + 6); break;
    }
    h.cd[k] = sk.cd * (B.sup.tea ? 0.8 : 1);
    B.ev.push({ k: 'skill', h: h.id, s: sk.id, n: sk.name });
    return true;
  }
  function revive(B, h, frac) { h.down = 0; h.hp = Math.round(h.mhp * frac); B.ev.push({ k: 'rev', h: h.id }) }
  // 주인 없는 영웅의 스킬 판단
  function aiSkill(B, h) {
    const foes = B.foes.filter(e => e.hp > 0 && e.x < 1900), front = foes.filter(e => e.rank < 3 && e.x <= e.stop + 60), boss = foes.find(e => FOES[e.type].boss);
    const hurtOne = alive(B).some(x => x.hp / x.mhp < 0.6), downs = B.heroes.some(x => x.down), avg = alive(B).reduce((s, x) => s + x.hp / x.mhp, 0) / Math.max(1, alive(B).length);
    const want = {
      taunt: front.length >= 2 || !!boss, bash: front.length >= 2, endure: h.hp / h.mhp < 0.45,
      flurry: front.length >= 1 && !(boss && boss.shield > 0), cutvine: B.objs.some(o => o.kind === 'vine'), duel: !!boss || foes.length >= 4,
      vital: foes.some(e => e.hp / e.mhp < 0.5 || FOES[e.type].boss && e.weak > 0), dust: B.objs.some(o => o.kind === 'web') || foes.filter(e => FOES[e.type].ranged).length >= 2, dance: !!boss && boss.weak > 0 || foes.length >= 4,
      poultice: hurtOne, bell: avg < 0.7 || B.heroes.some(x => x.bound), wake: downs,
      tide: foes.length >= 3 || !!boss && boss.weak > 0, mist: foes.length >= 4, fullmoon: !!boss && boss.shield <= 0 || foes.length >= 5,
    };
    const S = HEROES[h.id].skills;
    for (let k = 0; k < 3; k++) if (h.cd[k] <= 0 && want[S[k].id]) { useSkill(B, h.id, k); return }
  }
  // 손길: 적·덩굴·그물을 누른다
  function touch(B, cid, id) {
    if (B.phase !== 'fight' && B.phase !== 'boss') return null;
    if ((B.touchAt[cid] || -1) > B.t - 0.09) return null; B.touchAt[cid] = B.t;
    const ob = B.objs.find(o => o.id === id);
    if (ob) { ob.hp--; B.ev.push({ k: 'pop', id: ob.id, kind: ob.kind }); if (ob.hp <= 0) { B.objs = B.objs.filter(o => o !== ob); if (ob.kind === 'vine') B.heroes.forEach(h => { if (h.bound === ob.id) h.bound = 0 }) } return { obj: 1 } }
    const e = B.foes.find(x => x.id === id && x.hp > 0); if (!e) return null;
    const lvAvg = B.heroes.reduce((s, h) => s + h.lv, 0) / 4;
    let d = (4 + 1.2 * lvAvg) * B.mod.touch * (B.sup.touch ? 1.4 : 1), others = 0;
    for (const c in e.hitBy) if (c !== cid && e.hitBy[c] > B.t - 1) others++;
    e.hitBy[cid] = B.t; d *= 1 + B.mod.sync * others;
    return { d: hurt(B, e, d, 'touch', { adv: others > 0 }), sync: others };
  }
  function supplyChoices(B) { const p = SUPPLIES.map(s => s.id).filter(id => !B.sup[id] || id === 'oil' || id === 'stew'); const out = []; while (out.length < (B.mod.sup4 ? 4 : 3) && p.length) out.push(p.splice(Math.floor(rand() * p.length), 1)[0]); return out }
  function openVote(B, kind) { B.phase = kind; B.vote = { kind, opts: kind === 'rest' ? supplyChoices(B) : ['return', 'boss'], votes: {}, left: kind === 'rest' ? 20 : 15 }; B.ev.push({ k: 'vote', kind }) }
  function castVote(B, cid, i) { if (!B.vote || !(i >= 0 && i < B.vote.opts.length)) return; B.vote.votes[cid] = i }
  function resolveVote(B, hostCid) {
    const v = B.vote, n = v.opts.map(() => 0); for (const c in v.votes) n[v.votes[c]]++;
    let best = Math.max(...n), pick = n.indexOf(best);
    if (n.filter(x => x === best).length > 1 && v.votes[hostCid] !== undefined && n[v.votes[hostCid]] === best) pick = v.votes[hostCid];
    if (best === 0) pick = 0;
    const opt = v.opts[pick]; B.vote = null;
    if (v.kind === 'rest') {
      B.sup[opt] = 1; B.ev.push({ k: 'supply', id: opt });
      if (opt === 'oil') B.lantern = Math.min(B.lmax, B.lantern + B.lmax * 0.3);
      if (opt === 'stew') B.heroes.forEach(h => { if (h.down) revive(B, h, 0.6); else heal(B, h, 0.6) });
      B.phase = 'fight'; queueWave(B);
    } else if (opt === 'return') { bank(B); finish(B, 'return') }
    else { B.phase = 'boss'; B.q = ['knot']; B.qT = 1; B.ev.push({ k: 'bossin' }) }
  }
  function finish(B, why) {
    if (B.end) return;
    if (why === 'bossfail') { B.loot.coins += B.sloot.coins * 0.5; B.loot.thread += B.sloot.thread * 0.5; B.lost = { coins: B.sloot.coins * 0.5, thread: B.sloot.thread * 0.5 }; B.sloot = { coins: 0, thread: 0 } } else bank(B);
    B.phase = 'end'; B.end = { why, sec: B.sec, wave: B.wave, t: B.t }; B.ev.push({ k: 'end', why });
  }
  function retreat(B) { if (B.phase !== 'fight' || B.end) return '지금은 돌아갈 수 없어요'; finish(B, 'return'); return true }
  // 한 틱. humans: 지금 방에 있는 사람 수, hostCid: 동률일 때 따를 사람
  function step(B, humans, hostCid) {
    B.ev = []; if (B.phase === 'end') return B.ev;
    B.humans = humans || 1;
    if (B.vote) {
      B.vote.left -= TICK;
      const voted = Object.keys(B.vote.votes).length;
      if (voted >= B.humans || B.vote.left <= 0) resolveVote(B, hostCid);
      return B.ev;
    }
    B.t = +(B.t + TICK).toFixed(2);
    B.lantern -= TICK;
    // 등장
    if (B.q.length) { B.qT -= TICK; if (B.qT <= 0) { spawn(B, B.q.shift()); B.qT = 0.9 } }
    lineUp(B);
    // 영웅
    for (const h of B.heroes) {
      for (let k = 0; k < 3; k++) if (h.cd[k] > 0) h.cd[k] = Math.max(0, h.cd[k] - TICK);
      if (h.down) { h.down -= TICK; if (h.down <= 0) revive(B, h, 0.4); continue }
      if (h.slow > 0) h.slow -= TICK;
      if (h.bound) continue;
      if (!h.owner) { h.ai -= TICK; if (h.ai <= 0) { h.ai = (0.8 + rand() * 0.8) * B.mod.ai; aiSkill(B, h) } }
      h.at -= TICK * (h.buf.duel > B.t ? 2 : 1) * (h.slow > 0 ? 0.5 : 1);
      if (h.at <= 0) { const t = pickTarget(B, h); if (t) { hurt(B, t, atkOf(B, h), h.id, { crit: critOf(B, h) }); h.at = HEROES[h.id].spd; B.ev.push({ k: 'atk', h: h.id, id: t.id }) } else h.at = 0.2 }
    }
    // 적
    for (const e of B.foes) {
      if (e.hp <= 0) continue; const F = FOES[e.type], sl = e.slow > 0 ? 0.5 : 1;
      if (e.slow > 0) e.slow -= TICK;
      if (F.boss) { if (e.shield > 0) { e.shield -= TICK; if (e.shield <= 0) { e.weak = 3.5; B.ev.push({ k: 'weak', id: e.id }) } } else { e.weak -= TICK; if (e.weak <= 0) { e.shield = 5; B.ev.push({ k: 'shield', id: e.id }) } } }
      if (e.stun > 0) { e.stun -= TICK; continue }
      if (e.x > e.stop) { e.x = Math.max(e.stop, e.x - 150 * TICK * sl); continue }
      const fr = alive(B).filter(h => h.slot >= 2), bk = alive(B).filter(h => h.slot < 2), a = F.atk * secAtk(B.sec);
      if (F.vine) { e.sp -= TICK * sl; if (e.sp <= 0) { e.sp = F.vine; const c = fr.filter(h => !h.bound); if (c.length) { const h = c[Math.floor(rand() * c.length)], ob = { id: B.nid++, kind: 'vine', hero: h.id, hp: 3, life: 6, from: e.id }; B.objs.push(ob); h.bound = ob.id; B.ev.push({ k: 'vine', h: h.id }) } } }
      e.at -= TICK * sl; if (e.at > 0) continue; e.at = F.spd;
      if (F.ranged) { const c = bk.length ? bk : fr; if (c.length) { const h = c[Math.floor(rand() * c.length)]; B.objs.push({ id: B.nid++, kind: 'web', hero: h.id, hp: 1, life: 2.4, max: 2.4, x0: e.x, dmg: a, from: e.id }); B.ev.push({ k: 'web', id: e.id }) } continue }
      if (e.rank >= 3) continue;
      const c = fr.length ? fr : bk; if (!c.length) continue;
      const t = c.find(h => h.buf.taunt > B.t) || c[Math.floor(rand() * c.length)];
      hitHero(B, t, a, e.id); B.ev.push({ k: 'eatk', id: e.id, h: t.id });
    }
    // 덩굴·그물
    for (const o of B.objs.slice()) {
      o.life -= TICK; if (o.life > 0) continue;
      B.objs = B.objs.filter(x => x !== o);
      if (o.kind === 'vine') B.heroes.forEach(h => { if (h.bound === o.id) h.bound = 0 });
      else { const h = B.heroes.find(x => x.id === o.hero); if (h && !h.down) { hitHero(B, h, o.dmg, o.from); h.slow = 4 } }
    }
    B.foes = B.foes.filter(e => e.hp > 0);
    // 끝남 판정
    if (B.heroes.every(h => h.down)) { finish(B, B.phase === 'boss' ? 'bossfail' : 'wipe'); return B.ev }
    if (B.lantern <= 0) { B.lantern = 0; finish(B, B.phase === 'boss' ? 'bossfail' : 'lantern'); return B.ev }
    // 웨이브 넘기기
    if (!B.q.length && !B.foes.length) {
      B.gap -= TICK; if (B.gap > 0) return B.ev; B.gap = 1.2;
      if (B.phase === 'boss') { B.sec++; B.wave = 0; B.phase = 'fight'; queueWave(B) }
      else { B.wave++; if (B.wave === REST_AFTER) openVote(B, 'rest'); else if (B.wave >= WAVES.length) openVote(B, 'fork'); else queueWave(B) }
    }
    return B.ev;
  }
  // 원정 결과를 저장본에 반영
  function applyRun(S, B) {
    const out = { coins: Math.round(B.loot.coins), thread: Math.round(B.loot.thread), medals: B.loot.medals, ups: [], why: B.end.why, sec: B.sec, wave: B.wave, kills: B.kills, lost: B.lost ? Math.round(B.lost.coins) : 0, xp: Math.round(B.xp), time: Math.round(B.t), record: false };
    S.coins += out.coins; S.thread += out.thread; S.medals += out.medals;
    for (const h of B.heroes) { const H = S.heroes[h.id], from = H.lv; H.xp += B.xp; while (H.xp >= xpNeed(H.lv)) { H.xp -= xpNeed(H.lv); H.lv++ } if (H.lv > from) out.ups.push({ id: h.id, from, lv: H.lv }) }
    const prog = B.sec * 100 + B.wave + (B.phase === 'boss' ? 0.5 : 0), old = S.best.sec * 100 + S.best.wave;
    if (prog > old) { S.best = { sec: B.sec, wave: B.wave }; out.record = true }
    S.stats.runs++; S.stats.kills += B.kills; S.stats.bosses += B.bosses;
    return out;
  }

  const UNITS = ['', '만', '억', '조', '경'];
  function fmt(x) {
    if (!isFinite(x)) return '∞'; if (x < 0) return '-' + fmt(-x);
    if (x < 10) return (Math.floor(x * 10) / 10).toString(); if (x < 1e4) return Math.floor(x).toLocaleString('ko-KR');
    const u = Math.min(UNITS.length - 1, Math.floor(Math.log10(x) / 4)), v = x / 10 ** (u * 4);
    const s = v >= 1000 ? Math.floor(v).toLocaleString('ko-KR') : v >= 100 ? v.toFixed(1) : v.toFixed(2);
    return (s.includes('.') ? s.replace(/\.?0+$/, '') : s) + UNITS[u];
  }

  const RULES = { TICK, HEROES, HERO_IDS, DEFAULT_PARTY, SLOT_X, FOES, WAVES, REST_AFTER, SUPPLIES, SUP, BUILDINGS, BUILD_MAX, NODES, NODE, NODE_COLS,
    xpNeed, lvMult, fresh, fix, has, nodeOpen, lanternMax, idleRates, idleTick, offline, build, buildCost, openNode, setParty,
    startRun, step, touch, useSkill, castVote, retreat, applyRun, atkOf, fmt, marketRate, loomRate };
  if (typeof module !== 'undefined' && module.exports) module.exports = RULES; else root.RULES = RULES;
})(typeof window !== 'undefined' ? window : globalThis);
