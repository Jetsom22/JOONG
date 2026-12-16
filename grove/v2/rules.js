/* 덩굴 너머 · 규칙 (M1.6: 각자 캐릭터 하나와 자기 농장, 파티 스테이지와 레이드)
   브라우저(window.RULES)와 node 시뮬레이터가 같은 파일을 쓴다. 화면·소리·네트워크는 모른다. */
(function (root) {
  'use strict';
  const rand = () => Math.random();

  /* ================= 농장 (클리커 · 인크리멘탈) ================= */
  // kind 'm' 버섯밭, 'a' 소동물
  const GENS = [
    { id: 'pot', name: '송이 화분', kind: 'm', cost: 15, rate: 0.2, desc: '창가에 둔 작은 화분' },
    { id: 'squirrel', name: '다람쥐', kind: 'a', cost: 120, rate: 1.3, desc: '볼주머니 가득 버섯을 나른다' },
    { id: 'log', name: '느타리 통나무', kind: 'm', cost: 1400, rate: 9, desc: '촉촉한 통나무에 느타리가 층층이' },
    { id: 'hedgehog', name: '고슴도치', kind: 'a', cost: 16000, rate: 58, desc: '가시에 버섯을 꽂아 온다' },
    { id: 'shelf', name: '표고 선반', kind: 'm', cost: 2.1e5, rate: 360, desc: '그늘진 선반마다 표고가 빼곡' },
    { id: 'mole', name: '두더지', kind: 'a', cost: 3e6, rate: 2300, desc: '땅속 깊은 곳의 송로를 캔다' },
    { id: 'house', name: '달버섯 온실', kind: 'm', cost: 4.6e7, rate: 15500, desc: '달빛을 먹고 자라는 귀한 버섯' },
    { id: 'raccoon', name: '너구리 행상', kind: 'a', cost: 7.5e8, rate: 110000, desc: '먼 마을의 버섯을 수레째 실어 온다' },
  ];
  const GROW = 1.15, TIER_AT = [10, 25, 50, 100], TIER_COST = [10, 80, 1500, 1e6];
  const UPGRADES = [];
  GENS.forEach((g, i) => TIER_AT.forEach((n, k) => UPGRADES.push({ id: `g${i}_${k}`, kind: 'tier', g: i, icon: g.id, name: `${g.name} ${['돌보기', '단골 간식', '좋은 흙과 집', '이름 붙이기'][k]}`, desc: `${g.name}의 수확 2배`, cost: g.cost * TIER_COST[k], req: S => S.gens[i] >= n })));
  [[100, '손바닥 장갑'], [1500, '수확 바구니'], [3e4, '버섯 칼'], [8e5, '튼튼한 손수레'], [3e7, '수확의 노래'], [1e9, '황금 바구니']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `c${k}`, kind: 'click', icon: 'hand', name: n, desc: '누르기 수확 2배', cost: c, req: S => S.total >= c * 0.4 }));
  [[3e4, 1], [1e6, 1], [3e7, 2], [1e9, 2]]
    .forEach(([c, p], k) => UPGRADES.push({ id: `r${k}`, kind: 'res', pct: p, icon: 'note', name: `포자 바람 ${k + 1}`, desc: `누를 때마다 초당 수확의 ${p}%를 더 받음`, cost: c, req: S => S.total >= c * 0.4 }));
  const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
  const CRIT_P = 0.06, CRIT_X = 7, PET_CD = 12000;

  /* ================= 영웅 (턴제) ================= */
  // ap: 드는 행동력, cd: 다시 쓰기까지 턴, tg: 대상 (foe 적 / ally 동료 / down 쓰러진 동료 / none)
  const HEROES = {
    hipsel: { name: '히프셀', cls: '방패지기', role: '수호', row: 'front', hp: 62, atk: 6, melee: true, skills: [
      { id: 'taunt', name: '도발', ap: 1, cd: 3, tg: 'none', desc: '이번 적 턴에 모든 적이 나를 노리고, 받는 피해가 절반이 된다' },
      { id: 'bash', name: '방패 밀치기', ap: 2, cd: 2, tg: 'foe', desc: '공격력 2배 피해를 주고 기절시켜 다음 행동을 막는다 (보스는 기절하지 않음)' },
      { id: 'endure', name: '버티기', ap: 2, cd: 4, tg: 'none', desc: '체력을 40% 회복하고 이번 적 턴에 받는 피해를 80% 줄인다' }] },
    hanato: { name: '하나토', cls: '검객', role: '타격', row: 'front', hp: 42, atk: 9, melee: true, skills: [
      { id: 'flurry', name: '연속 베기', ap: 2, cd: 1, tg: 'foe', desc: '공격력의 80%로 세 번 벤다' },
      { id: 'cutvine', name: '덩굴 끊기', ap: 1, cd: 2, tg: 'none', desc: '동료의 묶임을 모두 풀고 앞의 적 둘을 벤다' },
      { id: 'duel', name: '결투 선언', ap: 0, cd: 4, tg: 'none', desc: '행동력을 2 얻는다' }] },
    luna: { name: '루나', cls: '그림자발', role: '타격', row: 'front', hp: 34, atk: 7, melee: true, reach: true, skills: [
      { id: 'vital', name: '급소 찌르기', ap: 2, cd: 1, tg: 'foe', desc: '공격력 3배 피해. 대상의 체력이 절반 아래면 2배 더' },
      { id: 'dust', name: '날개 가루', ap: 1, cd: 3, tg: 'none', desc: '뒤에서 쏘는 적을 모두 기절시키고 동료의 둔화를 푼다' },
      { id: 'dance', name: '그림자 춤', ap: 1, cd: 4, tg: 'none', desc: '2턴 동안 치명타 +40%, 다음에 받는 공격 한 번을 피한다' }] },
    annaeyang: { name: '안내양', cls: '약초사', role: '지원', row: 'back', hp: 38, atk: 5, melee: false, skills: [
      { id: 'poultice', name: '약초 찜질', ap: 1, cd: 0, tg: 'ally', desc: '나나 동료 한 명의 체력을 30% 회복한다' },
      { id: 'bell', name: '방울 소리', ap: 2, cd: 3, tg: 'none', desc: '모두의 체력을 20% 회복하고 묶임과 둔화를 푼다' },
      { id: 'wake', name: '깨우기', ap: 2, cd: 5, tg: 'none', desc: '쓰러진 동료를 모두 체력 절반으로 일으킨다. 쓰러진 동료가 없으면 내 체력을 50% 회복한다' }] },
    meril: { name: '메릴', cls: '주술사', role: '제어', row: 'back', hp: 32, atk: 6, melee: false, skills: [
      { id: 'tide', name: '달빛 파도', ap: 2, cd: 1, tg: 'none', desc: '모든 적에게 공격력의 120% 피해' },
      { id: 'mist', name: '물안개', ap: 1, cd: 3, tg: 'none', desc: '모든 적의 이번 공격 피해를 40% 줄인다' },
      { id: 'fullmoon', name: '보름달', ap: 2, cd: 5, tg: 'none', desc: '2턴 동안 모든 동료의 피해 +40%' }] },
  };
  const HERO_IDS = Object.keys(HEROES), MERC_ORDER = ['hipsel', 'annaeyang', 'hanato', 'meril', 'luna'];
  const LV_GROW = 1.12, lvMult = lv => LV_GROW ** (lv - 1), lvCost = lv => Math.floor(30 * 1.55 ** (lv - 1));
  const AP = 3;

  /* ================= 적 ================= */
  const FOES = {
    ghost: { name: '유령 꼬마', hp: 14, atk: 3 },
    willow: { name: '버드나무 난쟁이', hp: 34, atk: 5, pat: ['atk', 'vine'] },
    spider: { name: '거미 골렘', hp: 26, atk: 7, ranged: true, pat: ['aim', 'web'] },
    thistle: { name: '시슬라', hp: 40, atk: 5, thorn: 0.5 },
    knot: { name: '옹이 거인', hp: 170, atk: 8, boss: true, pat: ['smash', 'slam', 'guard'] },
    ivy: { name: '아이비른', hp: 260, atk: 8, boss: true, raid: true, pat: ['bind', 'drain', 'slam'] },
  };
  const INTENT = { atk: '공격', vine: '덩굴 묶기', aim: '조준 중', web: '그물 발사', smash: '강타', slam: '내려찍기', guard: '방패 올리기', bind: '덩굴 감기', drain: '기운 빨기', stun: '기절' };
  const sHp = n => 1.25 * 1.55 ** (n - 1), sAtk = n => 1.1 * 1.42 ** (n - 1);
  const REGIONS = ['덩굴 오솔길', '안개 늪', '이끼 협곡', '포자 숲', '아이비른의 정원'];
  const regionOf = n => REGIONS[Math.floor((n - 1) / 10) % REGIONS.length];
  function stageFoes(n) {
    if (n % 5 === 0) return n >= 10 ? ['knot', 'ghost', 'ghost'] : ['knot'];
    const pool = ['ghost']; if (n >= 2) pool.push('willow'); if (n >= 4) pool.push('spider'); if (n >= 7) pool.push('thistle');
    const cnt = Math.min(5, 2 + Math.floor(n / 3)), out = [];
    for (let i = 0; i < cnt; i++) out.push(i === 0 && n >= 2 ? pool[pool.length - 1] : pool[(n * 7 + i * 3) % pool.length]);
    return out;
  }
  const raidScale = lv => 4 + 5 * lv;                    // 레이드 Lv에 맞는 스테이지 세기
  const RAID_HP = 3, raidHp = lv => Math.round(FOES.ivy.hp * sHp(raidScale(lv)) * RAID_HP);

  /* ================= 계획판 ================= */
  const NODES = [
    { id: 'a1', col: 0, row: 0, name: '기본 공격 +25%', cost: 1 }, { id: 'a2', col: 0, row: 1, name: '치명타 +6%', cost: 2 }, { id: 'a3', col: 0, row: 2, name: '스킬 피해 +30%', cost: 3 },
    { id: 's1', col: 1, row: 0, name: '랜턴 +2턴', cost: 1 }, { id: 's2', col: 1, row: 1, name: '영웅 체력 +20%', cost: 2 }, { id: 's3', col: 1, row: 2, name: '첫 턴 행동력 +1', cost: 3 },
    { id: 'g1', col: 2, row: 0, name: '버섯 수확 +25%', cost: 1 }, { id: 'g2', col: 2, row: 1, name: '누르기 수확 +50%', cost: 2 }, { id: 'g3', col: 2, row: 2, name: '쉬는 동안에도 온전히 수확', cost: 3 },
    { id: 'c1', col: 3, row: 0, name: '협공 피해 +10%', cost: 1 }, { id: 'c2', col: 3, row: 1, name: '파티 보상 +20%', cost: 2 }, { id: 'c3', col: 3, row: 2, name: '레이드 피해 +25%', cost: 3 },
  ];
  const NODE = Object.fromEntries(NODES.map(n => [n.id, n])), NODE_COLS = ['공격', '생존', '농장', '협동'];
  const has = (S, id) => S.nodes.includes(id);
  function nodeOpen(S, id) { const n = NODE[id]; if (has(S, id)) return false; if (n.row === 0) return true; return has(S, NODES.find(m => m.col === n.col && m.row === n.row - 1).id) }

  /* ================= 저장본 ================= */
  function fresh(now, hero) {
    return { v: 4, hero: HEROES[hero] ? hero : 'hanato', lv: 1, mush: 0, total: 0, medals: 0, gens: GENS.map(() => 0), upg: [], nodes: [],
      stage: 0, raid: { lv: 0 }, gold: null, nextGold: now + 50000, clickUntil: 0, prodUntil: 0, pets: {},
      stats: { clicks: 0, golds: 0, pets: 0, wins: 0, started: now }, saved: now };
  }
  function fix(S, now) {
    if (!S || S.v !== 4 || !HEROES[S.hero]) return null;
    const F = fresh(now, S.hero); for (const k in F) if (S[k] === undefined) S[k] = F[k];
    while (S.gens.length < GENS.length) S.gens.push(0);
    S.upg = (S.upg || []).filter(id => UPG[id]); S.nodes = (S.nodes || []).filter(id => NODE[id]);
    S.stats = Object.assign(F.stats, S.stats); S.raid = { lv: Math.max(0, (S.raid && S.raid.lv) | 0) };
    ['mush', 'total', 'medals', 'stage'].forEach(k => { if (!isFinite(S[k]) || S[k] < 0) S[k] = 0 }); S.lv = Math.max(1, S.lv | 0);
    S.gold = null; if (S.nextGold < now) S.nextGold = now + 20000 + rand() * 30000;
    return S;
  }
  const hasU = (S, id) => S.upg.includes(id);
  const countU = (S, kind) => S.upg.reduce((n, id) => n + (UPG[id].kind === kind ? 1 : 0), 0);
  const stageMult = S => 1.08 ** S.stage, raidMult = S => 1.3 ** S.raid.lv;
  const globalMult = S => stageMult(S) * raidMult(S) * (has(S, 'g1') ? 1.25 : 1);
  const genMult = (S, i) => 2 ** TIER_AT.reduce((n, _, k) => n + (hasU(S, `g${i}_${k}`) ? 1 : 0), 0);
  const genRate = (S, i) => GENS[i].rate * genMult(S, i) * globalMult(S);
  function baseMps(S) { let s = 0; for (let i = 0; i < GENS.length; i++) s += S.gens[i] * genRate(S, i); return s }
  const mps = (S, now) => baseMps(S) * (S.prodUntil > now ? 5 : 1);
  const resPct = S => S.upg.reduce((s, id) => s + (UPG[id].kind === 'res' ? UPG[id].pct : 0), 0) / 100;
  function clickValue(S, now) { return ((2 ** countU(S, 'click')) * globalMult(S) * (has(S, 'g2') ? 1.5 : 1) + baseMps(S) * resPct(S)) * (S.clickUntil > now ? 10 : 1) }
  function earn(S, x) { S.mush += x; S.total += x }
  function farmTick(S, now, dt) {
    if (dt > 0) earn(S, mps(S, now) * dt);
    if (S.gold && S.gold.until <= now) S.gold = null;
    if (!S.gold && now >= S.nextGold) { S.gold = { id: Math.floor(rand() * 1e9), x: 0.2 + rand() * 0.6, y: 0.55 + rand() * 0.25, until: now + 12000 }; S.nextGold = now + 70000 + rand() * 70000; return 'gold' }
    return null;
  }
  function clicks(S, now, n, c) { const v = clickValue(S, now), got = v * (n - c) + v * CRIT_X * c; earn(S, got); S.stats.clicks += n; return got }
  const genCost = (i, own, q) => { const c = GENS[i].cost * GROW ** own; return q === 1 ? c : c * (GROW ** q - 1) / (GROW - 1) };
  function maxBuy(i, own, money) { const c = GENS[i].cost * GROW ** own; return money < c ? 0 : Math.max(1, Math.floor(Math.log(money * (GROW - 1) / c + 1) / Math.log(GROW))) }
  function buyGen(S, i, q) {
    if (!(i >= 0 && i < GENS.length)) return '없는 것이에요'; q = q === 'max' ? maxBuy(i, S.gens[i], S.mush) : Math.max(1, Math.min(1000, q | 0));
    if (!q) return '버섯이 모자라요'; const c = genCost(i, S.gens[i], q); if (S.mush < c) return '버섯이 모자라요';
    S.mush -= c; S.gens[i] += q; return { q };
  }
  function buyUpg(S, id) { const u = UPG[id]; if (!u || hasU(S, id)) return '이미 샀어요'; if (!u.req(S)) return '아직 열리지 않았어요'; if (S.mush < u.cost) return '버섯이 모자라요'; S.mush -= u.cost; S.upg.push(id); return { u } }
  function lvHero(S) { const c = lvCost(S.lv); if (S.mush < c) return '버섯이 모자라요'; S.mush -= c; S.lv++; return { lv: S.lv } }
  function pet(S, now, i) { if (!(S.gens[i] > 0) || GENS[i].kind !== 'a') return null; if ((S.pets[i] || 0) > now) return null; S.pets[i] = now + PET_CD; const got = Math.max(clickValue(S, now, 1) * 8, genRate(S, i) * S.gens[i] * 6); earn(S, got); S.stats.pets++; return { got } }
  function pickGold(S, now, id) {
    if (!S.gold || S.gold.id !== id) return null; S.gold = null; S.stats.golds++;
    const k = Math.floor(rand() * 3);
    if (k === 0) { const amt = Math.max(baseMps(S) * 120, clickValue(S, now, 1) * 40, 25); earn(S, amt); return { name: '송로 대풍년', amt } }
    if (k === 1) { S.clickUntil = now + 12000; return { name: '신들린 손놀림', desc: '12초 동안 누르기 ×10' } }
    S.prodUntil = now + 30000; return { name: '버섯 잔치', desc: '30초 동안 수확 ×5' };
  }
  function offline(S, now) { const sec = Math.min(8 * 3600, Math.max(0, (now - (S.saved || now)) / 1000)); if (sec < 60) return null; const amt = baseMps(S) * sec * (has(S, 'g3') ? 1 : 0.5); if (amt > 0) earn(S, amt); return amt > 0 ? { sec, amt } : null }
  function openNode(S, id) { if (!NODE[id] || !nodeOpen(S, id)) return '아직 열 수 없어요'; if (S.medals < NODE[id].cost) return '훈장이 모자라요'; S.medals -= NODE[id].cost; S.nodes.push(id); return { id } }
  const raidOpen = S => S.stage >= 5;
  // 파티에 내놓는 내 캐릭터 정보
  const me = (S, cid, name) => ({ cid, name, ch: S.hero, lv: S.lv, nodes: S.nodes.slice(), stage: S.stage, raidLv: S.raid.lv });
  const unitMod = nodes => { const h = id => nodes.includes(id); return { basic: h('a1') ? 1.25 : 1, crit: 0.05 + (h('a2') ? 0.06 : 0), skill: h('a3') ? 1.3 : 1, flank: 0.15 + (h('c1') ? 0.1 : 0), raid: h('c3') ? 1.25 : 1, hp: h('s2') ? 1.2 : 1, ap: h('s3') ? 1 : 0 } };
  // 사람 수에 맞춘 적의 세기 (스테이지). 레이드는 늘 넷이 싸운다
  const P_HP = [0, 0.34, 0.56, 0.78, 1], P_ATK = [0, 0.42, 0.62, 0.82, 1], P_CAP = [0, 3, 4, 5, 5];

  /* ================= 턴제 전투 ================= */
  // members: [{cid,name,ch,lv,nodes}] 1~4명. kind 'stage'면 n은 스테이지 번호, 'raid'면 레이드 Lv(0부터)
  function startBattle(kind, n, members) {
    members = members.slice(0, 4); const raid = kind === 'raid', lv = raid ? n : 0, P = members.length;
    const lmax = (raid ? 12 : 10) + (members.some(m => (m.nodes || []).includes('s1')) ? 2 : 0);
    const B = { bid: Math.floor(rand() * 1e9), kind, n: raid ? raidScale(lv) : n, lv, P, turn: 1, phase: 'party', lantern: lmax, lmax, heroes: [], foes: [], q: [], ev: [], nid: 1, ei: 0, dealt: 0, end: null, auto: {},
      hpM: raid ? 1 : P_HP[P], atkM: raid ? 1 : P_ATK[P], cap: raid ? 5 : P_CAP[P] };
    const units = members.map(m => ({ ch: HEROES[m.ch] ? m.ch : 'hanato', lv: Math.max(1, m.lv | 0), nodes: m.nodes || [], owner: m.cid, name: m.name || '', merc: false }));
    if (raid && units.length < 4) { const avg = Math.max(1, Math.round(units.reduce((s, u) => s + u.lv, 0) / units.length)); for (const ch of MERC_ORDER) { if (units.length >= 4) break; if (!units.some(u => u.ch === ch)) units.push({ ch, lv: avg, nodes: [], owner: null, name: '용병', merc: true }) } }
    // 앞줄(자리 2,3)과 뒷줄(자리 0,1)에 세운다
    const fr = units.filter(u => HEROES[u.ch].row === 'front'), bk = units.filter(u => HEROES[u.ch].row !== 'front'), seat = [null, null, null, null];
    fr.forEach(u => { const k = [3, 2, 1, 0].find(i => !seat[i]); seat[k] = u }); bk.forEach(u => { const k = [1, 0, 2, 3].find(i => !seat[i]); seat[k] = u });
    seat.forEach((u, slot) => { if (!u) return; const H = HEROES[u.ch], mod = unitMod(u.nodes), mhp = Math.round(H.hp * lvMult(u.lv) * mod.hp);
      B.heroes.push({ id: 'u' + slot, ch: u.ch, name: u.name, slot, lv: u.lv, hp: mhp, mhp, atk: H.atk * lvMult(u.lv), ap: AP + mod.ap, cd: [0, 0, 0], down: 0, bind: 0, slow: 0, buf: {}, owner: u.owner, merc: u.merc, mod, done: false, dealt: 0 }) });
    const list = raid ? ['ivy'] : stageFoes(n);
    list.forEach(t => B.foes.length < B.cap ? spawn(B, t) : B.q.push(t));
    plan(B); B.ev.push({ k: 'start' });
    return B;
  }
  function spawn(B, type) {
    const F = FOES[type], e = { id: B.nid++, type, mhp: Math.max(1, Math.round(F.hp * sHp(B.n) * (F.raid ? RAID_HP : 1) * B.hpM)), atk: F.atk * sAtk(B.n) * B.atkM, stun: 0, weak: 0, pat: 0, hitBy: {}, intent: null };
    e.hp = e.mhp; B.foes.push(e); return e;
  }
  const alive = B => B.heroes.filter(h => !h.down);
  const front = B => { const f = alive(B).filter(h => h.slot >= 2); return f.length ? f : alive(B) };
  const back = B => { const f = alive(B).filter(h => h.slot < 2); return f.length ? f : alive(B) };
  const pickOne = a => a[Math.floor(rand() * a.length)];
  // 적의 다음 행동을 미리 정한다(화면에 보여 준다)
  function plan(B) {
    for (const e of B.foes) {
      const F = FOES[e.type]; if (e.stun) { e.intent = { k: 'stun' }; continue }
      const k = F.pat ? F.pat[e.pat % F.pat.length] : 'atk', a = Math.round(e.atk);
      if (!alive(B).length) { e.intent = { k: 'atk', d: a }; continue }
      if (k === 'atk') e.intent = { k, t: pickOne(front(B)).id, d: a };
      else if (k === 'vine') e.intent = { k, t: pickOne(front(B)).id };
      else if (k === 'aim') e.intent = { k, t: pickOne(back(B)).id };
      else if (k === 'web') e.intent = { k, t: (e.intent && e.intent.k === 'aim' && e.intent.t) || pickOne(back(B)).id, d: a };
      else if (k === 'smash') e.intent = { k, t: pickOne(front(B)).id, d: Math.round(a * 1.6) };
      else if (k === 'slam') e.intent = { k, d: Math.round(a * 0.9), all: 1 };
      else if (k === 'guard') e.intent = { k, t: pickOne(front(B)).id, d: Math.round(a * 0.6) };
      else if (k === 'bind') e.intent = { k, d: Math.round(a * 0.5), all: 1 };
      else if (k === 'drain') e.intent = { k, d: Math.round(a * 0.7), all: 1 };
    }
  }
  const foeShield = e => !!(e.intent && e.intent.k === 'guard'), foeWeak = e => !!(e.intent && e.intent.k === 'slam');
  function order(B) { return B.foes.filter(e => !FOES[e.type].ranged).concat(B.foes.filter(e => FOES[e.type].ranged)) }
  // 그 영웅이 고를 수 있는 적
  function targets(B, h) { const H = HEROES[h.ch]; if (!H.melee || H.reach) return B.foes.slice(); const m = B.foes.filter(e => !FOES[e.type].ranged); return m.length ? m.slice(0, 2) : B.foes.slice() }
  function hurt(B, h, e, base, isSkill) {
    if (e.hp <= 0) return 0; const F = FOES[e.type];
    let d = base * (isSkill ? h.mod.skill : h.mod.basic) * (h.buf.moon ? 1.4 : 1);
    const others = Object.keys(e.hitBy).filter(x => x !== h.id).length; if (others) d *= 1 + h.mod.flank;
    const cp = h.mod.crit + (h.buf.dance ? 0.4 : 0); let crit = rand() < cp; if (!crit && others) crit = rand() < cp; if (crit) d *= 2;
    if (F.boss) { if (foeShield(e)) d *= 0.3; else if (foeWeak(e)) d *= 1.5; if (F.raid) d *= h.mod.raid }
    d = Math.max(1, Math.round(d)); e.hitBy[h.id] = 1; e.hp -= d; { const real = Math.min(d, d + e.hp); B.dealt += real; h.dealt += real }
    B.ev.push({ k: 'hit', id: e.id, h: h.id, d, c: crit ? 1 : 0, f: others ? 1 : 0, s: F.boss && foeShield(e) ? 1 : 0, w: F.boss && foeWeak(e) ? 1 : 0 });
    if (F.thorn && HEROES[h.ch].melee && !HEROES[h.ch].reach) hitHero(B, h, e.atk * F.thorn, e.id, true);
    if (e.hp <= 0) { e.hp = 0; B.ev.push({ k: 'die', id: e.id, type: e.type }); B.foes = B.foes.filter(x => x !== e) }
    return d;
  }
  function heal(B, h, frac) { if (h.down) return; const v = Math.round(h.mhp * frac); h.hp = Math.min(h.mhp, h.hp + v); B.ev.push({ k: 'heal', h: h.id, v }) }
  function hitHero(B, h, dmg, from, thorn) {
    if (h.down) return;
    if (!thorn && h.buf.dodge) { delete h.buf.dodge; B.ev.push({ k: 'dodge', h: h.id }); return }
    if (h.buf.endure) dmg *= 0.2; else if (h.buf.taunt) dmg *= 0.5;
    dmg = Math.max(1, Math.round(dmg)); h.hp -= dmg; B.ev.push({ k: 'hh', h: h.id, d: dmg, from });
    if (h.hp <= 0) { h.hp = 0; h.down = 2; h.bind = 0; h.slow = 0; h.ap = 0; B.lantern -= 1; B.ev.push({ k: 'down', h: h.id }) }
  }
  // 영웅 행동: a = 'atk' 또는 스킬 번호 0~2, tid = 대상 id(적 id 또는 영웅 id)
  function act(B, hid, a, tid) {
    if (B.phase !== 'party') return '지금은 우리 차례가 아니에요';
    const h = B.heroes.find(x => x.id === hid); if (!h || h.down) return '쓰러져 있어요'; if (h.done) return '이미 차례를 마쳤어요';
    const H = HEROES[h.ch], sk = a === 'atk' ? { id: 'atk', name: '기본 공격', ap: 1, cd: 0, tg: 'foe' } : H.skills[a]; if (!sk) return '없는 행동이에요';
    if (a !== 'atk' && h.cd[a] > 0) return `${h.cd[a]}턴 뒤에 쓸 수 있어요`; if (h.ap < sk.ap) return '행동력이 모자라요';
    let e = null, t = null;
    if (sk.tg === 'foe') { e = targets(B, h).find(x => x.id === tid); if (!e) return '그 적은 지금 칠 수 없어요' }
    if (sk.tg === 'ally') { t = alive(B).find(x => x.id === tid); if (!t) return '대상을 골라 주세요' }
    h.ap -= sk.ap; if (a !== 'atk') h.cd[a] = sk.cd + 1;
    B.ev.push({ k: 'act', h: hid, s: sk.id, n: sk.name, t: tid });
    const A = h.atk;
    switch (sk.id) {
      case 'atk': hurt(B, h, e, A, false); break;
      case 'taunt': h.buf.taunt = 1; break;
      case 'bash': hurt(B, h, e, A * 2, true); if (e.hp > 0 && !FOES[e.type].boss) { e.stun = 1; e.intent = { k: 'stun' } } break;
      case 'endure': heal(B, h, 0.4); h.buf.endure = 1; break;
      case 'flurry': for (let i = 0; i < 3 && e.hp > 0; i++) hurt(B, h, e, A * 0.8, true); break;
      case 'cutvine': B.heroes.forEach(x => { if (x.bind) { x.bind = 0; if (!x.down && !x.done) x.ap = Math.min(AP + 1, x.ap + 2) } }); order(B).filter(x => !FOES[x.type].ranged).slice(0, 2).forEach(x => hurt(B, h, x, A, true)); break;
      case 'duel': h.ap += 2; break;
      case 'vital': hurt(B, h, e, A * 3 * (e.hp / e.mhp < 0.5 ? 2 : 1), true); break;
      case 'dust': B.foes.filter(x => FOES[x.type].ranged).forEach(x => { x.stun = 1; x.intent = { k: 'stun' } }); B.heroes.forEach(x => x.slow = 0); break;
      case 'dance': h.buf.dance = 2; h.buf.dodge = 1; break;
      case 'poultice': heal(B, t, 0.3); break;
      case 'bell': alive(B).forEach(x => { heal(B, x, 0.2); x.slow = 0; if (x.bind) { x.bind = 0; if (!x.done) x.ap = Math.min(AP + 1, x.ap + 2) } }); break;
      case 'wake': { const dn = B.heroes.filter(x => x.down); if (dn.length) dn.forEach(x => { x.down = 0; x.hp = Math.round(x.mhp * 0.5); x.ap = 1; x.done = false; B.ev.push({ k: 'rev', h: x.id }) }); else heal(B, h, 0.5); break }
      case 'tide': B.foes.slice().forEach(x => hurt(B, h, x, A * 1.2, true)); break;
      case 'mist': B.foes.forEach(x => x.weak = 1); break;
      case 'fullmoon': B.heroes.forEach(x => x.buf.moon = 2); break;
    }
    afterKill(B);
    return true;
  }
  function afterKill(B) {
    while (B.foes.length < B.cap && B.q.length) { spawn(B, B.q.shift()); plan(B) }
    if (!B.foes.length && !B.end) finish(B, 'win');
  }
  function endTurn(B, cid) { if (B.phase !== 'party') return; B.heroes.forEach(h => { if (h.owner === cid) h.done = true }) }
  const partyDone = B => B.heroes.every(h => h.down || h.done || h.ap <= 0);
  function beginEnemy(B) { B.phase = 'enemy'; B.ei = 0; B.ev.push({ k: 'ephase' }) }
  // 적 하나가 행동한다. 더 없으면 다음 턴을 열고 false
  function enemyStep(B) {
    if (B.phase !== 'enemy') return false;
    const list = order(B);
    while (B.ei < list.length) {
      const e = list[B.ei++]; if (e.hp <= 0) continue; const it = e.intent || { k: 'atk', d: Math.round(e.atk) }, F = FOES[e.type];
      const w = e.weak ? 0.6 : 1, tgt = () => { const taunt = alive(B).find(h => h.buf.taunt); if (taunt && !F.ranged) return taunt; const t = B.heroes.find(h => h.id === it.t && !h.down); return t || pickOne(alive(B)) };
      B.ev.push({ k: 'eact', id: e.id, i: it.k });
      if (it.k === 'stun') { e.stun = 0 }
      else if (!alive(B).length) { }
      else if (it.k === 'atk' || it.k === 'smash') hitHero(B, tgt(), it.d * w, e.id);
      else if (it.k === 'vine') { const t = tgt(); t.bind = 2; B.ev.push({ k: 'vine', h: t.id }) }
      else if (it.k === 'web') { const t = tgt(); hitHero(B, t, it.d * w, e.id); if (!t.down) { t.slow = 1; B.ev.push({ k: 'slow', h: t.id }) } }
      else if (it.k === 'slam') alive(B).forEach(h => hitHero(B, h, it.d * w, e.id));
      else if (it.k === 'guard') { hitHero(B, tgt(), it.d * w, e.id); if (!F.raid) { const v = Math.round(e.mhp * 0.03); e.hp = Math.min(e.mhp, e.hp + v) } }
      else if (it.k === 'bind') { alive(B).forEach(h => hitHero(B, h, it.d * w, e.id)); const c = alive(B).filter(h => !h.bind); for (let i = 0; i < 2 && c.length; i++) { const t = c.splice(Math.floor(rand() * c.length), 1)[0]; t.bind = 2; B.ev.push({ k: 'vine', h: t.id }) } }
      else if (it.k === 'drain') alive(B).forEach(h => hitHero(B, h, it.d * w, e.id));
      e.pat++;
      if (B.heroes.every(h => h.down)) { finish(B, 'lose'); return false }
      return true;
    }
    newTurn(B); return false;
  }
  function newTurn(B) {
    B.turn++; B.lantern -= 1;
    if (B.lantern <= 0) { B.lantern = 0; finish(B, 'lose'); return }
    for (const h of B.heroes) {
      for (const k in h.buf) { h.buf[k]--; if (h.buf[k] <= 0) delete h.buf[k] }
      for (let k = 0; k < 3; k++) if (h.cd[k] > 0) h.cd[k]--;
      if (h.down) { h.down--; if (h.down <= 0) { h.down = 0; h.hp = Math.round(h.mhp * 0.4); B.ev.push({ k: 'rev', h: h.id }) } else { h.ap = 0; continue } }
      h.ap = Math.max(1, AP - (h.bind ? 2 : 0) - (h.slow ? 1 : 0)); if (h.bind) h.bind--; h.slow = 0; h.done = false;
    }
    for (const e of B.foes) { e.hitBy = {}; e.weak = 0 }
    plan(B); B.phase = 'party'; B.ev.push({ k: 'turn', n: B.turn });
  }
  function finish(B, why) { if (B.end) return; B.phase = 'end'; B.end = { why, turn: B.turn }; B.ev.push({ k: 'end', why }) }
  // 자동 전투: 그 영웅이 행동 하나를 한다. 할 게 없으면 false
  function aiAct(B, hid) {
    const h = B.heroes.find(x => x.id === hid); if (!h || h.down || h.done || h.ap <= 0 || B.phase !== 'party') return false;
    const S = HEROES[h.ch].skills, can = k => h.cd[k] <= 0 && h.ap >= S[k].ap, T = targets(B, h); if (!B.foes.length) return false;
    const boss = B.foes.find(e => FOES[e.type].boss), hurtAlly = alive(B).slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0];
    const scary = e => ({ web: 5, vine: 4, smash: 4, slam: 3, bind: 3, drain: 2, atk: 1, guard: 0, aim: 2, stun: -1 }[e.intent ? e.intent.k : 'atk']);
    const best = T.slice().sort((a, b) => (a.hp <= h.atk ? -9 : 0) - (b.hp <= h.atk ? -9 : 0) || scary(b) - scary(a) || a.hp - b.hp)[0];
    const incoming = B.foes.reduce((s, e) => s + ((e.intent && e.intent.d) || 0) * ((e.intent && e.intent.all) ? alive(B).length : 1), 0);
    const tryDo = (a, t) => act(B, hid, a, t) === true;
    switch (h.ch) {
      case 'hipsel': if (can(2) && h.hp / h.mhp < 0.4 && tryDo(2)) return true; if (can(0) && B.foes.filter(e => e.intent && e.intent.t && e.intent.d).length >= 2 && tryDo(0)) return true; if (can(1) && best && scary(best) >= 3 && tryDo(1, best.id)) return true; break;
      case 'hanato': if (can(2) && tryDo(2)) return true; if (can(1) && B.heroes.some(x => x.bind && !x.down) && tryDo(1)) return true; if (can(0) && best && !(boss && foeShield(boss) && best === boss) && tryDo(0, best.id)) return true; break;
      case 'luna': if (can(1) && B.foes.some(e => FOES[e.type].ranged && e.intent && e.intent.k !== 'stun') && tryDo(1)) return true; { const v = T.slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; if (can(0) && v && (v.hp / v.mhp < 0.5 || foeWeak(v) || !boss) && tryDo(0, v.id)) return true } if (can(2) && boss && tryDo(2)) return true; break;
      case 'annaeyang': { const d = B.heroes.find(x => x.down); if (can(2) && (d || h.hp / h.mhp < 0.4) && tryDo(2)) return true; const avg = alive(B).reduce((s, x) => s + x.hp / x.mhp, 0) / alive(B).length; if (can(1) && (avg < 0.6 || B.heroes.some(x => x.bind && !x.down)) && tryDo(1)) return true; if (can(0) && hurtAlly.hp / hurtAlly.mhp < 0.65 && tryDo(0, hurtAlly.id)) return true; break }
      case 'meril': if (can(2) && boss && !foeShield(boss) && tryDo(2)) return true; if (can(1) && incoming > alive(B).reduce((s, x) => s + x.hp, 0) * 0.25 && tryDo(1)) return true; if (can(0) && (B.foes.length >= 2 || boss && foeWeak(boss)) && tryDo(0)) return true; break;
    }
    if (best && tryDo('atk', best.id)) return true;
    h.done = true; return false;
  }
  // 전투 결과를 내 저장본에 반영 (각자 자기 브라우저에서 한 번)
  function applyBattle(S, B, cid) {
    const win = B.end.why === 'win', mine = B.heroes.find(h => h.owner === cid), humans = B.heroes.filter(h => !h.merc).length;
    const out = { kind: B.kind, win, n: B.kind === 'raid' ? B.lv : B.n, turn: B.end.turn, mush: 0, medals: 0, dealt: Math.round(mine ? mine.dealt : 0), total: Math.round(B.dealt), humans, text: '', up: false };
    const base = Math.max(baseMps(S) * 90, 30 * sHp(B.n)), party = humans >= 2 ? 1.2 + (has(S, 'c2') ? 0.2 : 0) : 1;
    if (B.kind === 'stage') {
      if (!win) out.text = '이번에는 물러났어요. 농장에서 더 키우고 다시 도전해요';
      else if (B.n === S.stage + 1) { S.stage = B.n; S.stats.wins++; out.up = true; out.mush = base * (B.n % 5 === 0 ? 4 : 1); if (B.n % 5 === 0) out.medals = 1; out.text = `스테이지 ${B.n} 돌파! 내 버섯 수확이 영원히 8% 늘어요` }
      else if (B.n <= S.stage) { out.mush = base * 0.4; out.text = `스테이지 ${B.n}을 도왔어요. 이미 넘은 곳이라 진행도는 그대로예요` }
      else { out.mush = base * 0.6; out.text = `스테이지 ${B.n}을 함께 넘었어요. 내 진행도는 스테이지 ${S.stage + 1}부터 차례로 올라요` }
    } else {
      out.max = raidHp(B.lv);
      if (!win) { out.mush = base * 0.5 * Math.min(1, B.dealt / out.max * 2); out.text = `아이비른의 체력을 ${fmt(out.total)} 깎고 물러났어요` }
      else if (B.lv === S.raid.lv) { S.raid.lv++; S.stats.wins++; out.up = true; out.medals = 2; out.mush = base * 6; out.text = `아이비른 Lv ${B.lv + 1} 격퇴! 내 버섯 수확이 영원히 1.3배가 돼요` }
      else if (B.lv < S.raid.lv) { out.mush = base * 2; out.text = `아이비른 Lv ${B.lv + 1} 격퇴를 도왔어요` }
      else { out.mush = base * 3; out.text = `아이비른 Lv ${B.lv + 1}을 함께 격퇴했어요. 내 레이드 단계는 Lv ${S.raid.lv + 1}부터 차례로 올라요` }
    }
    out.mush *= party; out.party = party; earn(S, out.mush); S.medals += out.medals; return out;
  }

  const UNITS = ['', '만', '억', '조', '경', '해'];
  function fmt(x) {
    if (!isFinite(x)) return '∞'; if (x < 0) return '-' + fmt(-x);
    if (x < 10) return (Math.floor(x * 10) / 10).toString(); if (x < 1e4) return Math.floor(x).toLocaleString('ko-KR');
    const u = Math.min(UNITS.length - 1, Math.floor(Math.log10(x) / 4)), v = x / 10 ** (u * 4);
    const s = v >= 1000 ? Math.floor(v).toLocaleString('ko-KR') : v >= 100 ? v.toFixed(1) : v.toFixed(2);
    return (s.includes('.') ? s.replace(/\.?0+$/, '') : s) + UNITS[u];
  }

  const RULES = { GENS, GROW, TIER_AT, UPGRADES, UPG, CRIT_P, CRIT_X, PET_CD, HEROES, HERO_IDS, AP, FOES, INTENT, REGIONS, NODES, NODE, NODE_COLS,
    lvMult, lvCost, regionOf, stageFoes, raidHp, raidScale, sHp, sAtk, has, hasU, nodeOpen, fresh, fix, stageMult, raidMult, globalMult, genMult, genRate, baseMps, mps, clickValue, me,
    farmTick, clicks, genCost, maxBuy, buyGen, buyUpg, lvHero, pet, pickGold, offline, openNode, raidOpen,
    startBattle, targets, order, foeShield, foeWeak, act, endTurn, partyDone, beginEnemy, enemyStep, aiAct, applyBattle, fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = RULES; else root.RULES = RULES;
})(typeof window !== 'undefined' ? window : globalThis);
