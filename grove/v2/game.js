/* 덩굴 너머 · 화면·소리·네트워크 (M1.6 내 캐릭터와 농장, 파티 전투) */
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
const FOE_H = { ghost: 190, willow: 260, spider: 190, knot: 450, thistle: 200, ivy: 560 };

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
let myName = (store.get('gv2_name') || '').slice(0, 10) || '모험가';
let S = null, slot = -1, scr = 'title', B = null, out = null, paused = false, dormant = false;
// 파티: 각자 자기 캐릭터와 자기 저장을 들고 모인다. 파티장 브라우저가 전투만 돌린다
const NET = { mode: 'solo', link: null, code: null, lost: false };
let PT = null;                                   // { code, leader, members:[{cid,name,ch,lv,nodes,stage,raidLv}], kind, n, lv, busy }
const ui = { tab: 'gens', qty: '1', kind: 'stage', sel: null, arm: null, evq: [], tally: null, prep: 'party', pickSlot: -1, pickCh: 'hanato', applied: 0, joinCode: '' };
const inParty = () => NET.mode !== 'solo', isLeader = () => NET.mode === 'host';
const slotKey = i => 'gv4_slot_' + i;
function save() { if (!S || slot < 0 || dormant) return; S.saved = now(); store.set(slotKey(slot), JSON.stringify(S)); store.set('gv4_last', String(slot)) }
function readSlot(i) { try { const g = JSON.parse(store.get(slotKey(i)) || 'null'); return g && typeof g === 'object' && g.v === 4 && R.HEROES[g.hero] ? g : null } catch (e) { return null } }
const myInfo = () => R.me(S, CID, myName);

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
  scr = name; document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
  shopKey = ''; hudKey = ''; nums = []; parts = [];
  if (name === 'title') renderTitle(); if (name === 'base') renderFarm(); if (name === 'prep') renderPrep(); if (name === 'battle') updateHud(); if (name === 'result') renderResult(); if (name === 'board') renderBoard();
}
function go(name, cb) { const f = $('#fade'); f.classList.add('on'); setTimeout(() => { if (cb) cb(); show(name); requestAnimationFrame(() => f.classList.remove('on')) }, 230) }

/* ---------- 타이틀 ---------- */
function slotSummary(g) { if (!g) return '<h3>빈 자리</h3><p>새 캐릭터를 만듭니다</p>'; const H = R.HEROES[g.hero]; return `<img src="${FACE(g.hero)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;background:var(--surface2);margin:6px 0"><h3>${H.name}</h3><p>${H.cls} · Lv ${g.lv}</p><p>스테이지 ${g.stage || 0} 돌파 · 레이드 Lv ${(g.raid && g.raid.lv) || 0}</p><p>버섯 ${fmt(g.mush || 0)}</p>` }
function renderTitle() {
  const last = store.get('gv4_last'); $('#tContinue').disabled = !(last !== null && readSlot(+last));
  $('#slots').innerHTML = [0, 1, 2].map(i => { const g = readSlot(i); return `<button class="slot paper btn" style="display:block" data-act="slot" data-i="${i}"><div style="font:700 18px var(--label);color:var(--muted)">저장 ${i + 1}</div>${slotSummary(g)}${g ? `<span class="del" data-act="delSlot" data-i="${i}">지우기</span>` : ''}</button>` }).join('');
}
function enterFarm(off) {
  go('base', () => {
    if (off) setTimeout(() => msg(`<h2>다녀오셨어요</h2><p>자리를 비운 ${dur(off.sec)} 동안 버섯밭과 소동물들이 버섯을 모아 두었어요.</p><p style="font:400 54px var(--disp);color:var(--accent)">+${fmt(off.amt)}</p><button class="btn hot disp" data-act="closeOv">고마워!</button>`), 400);
    else if (ui.joinCode) setTimeout(() => { ui.prep = 'party'; go('prep') }, 300);
  });
}
function loadSlot(i) {
  const g = readSlot(i); if (!g) { ui.pickSlot = i; ui.prep = 'pick'; go('prep'); return }
  slot = i; const t = now(); S = R.fix(g, t); const off = R.offline(S, t); S.saved = t; save(); enterFarm(off);
}
function newChar(ch) { readName(); slot = ui.pickSlot; S = R.fresh(now(), ch); save(); enterFarm(null) }

/* ---------- 농장 ---------- */
const GEN_COL = { pot: '#c8432a', log: '#c9a06a', shelf: '#8a5c3a', house: '#6b4fa0', squirrel: '#c9783a', hedgehog: '#8a6a4a', mole: '#5a5560', raccoon: '#8a8f98' };
function genIcon(id) {
  const g = R.GENS.find(x => x.id === id), c = GEN_COL[id];
  if (g.kind === 'm') return `<svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#ead9b2"/><path d="M10 40 C10 14 62 14 62 40 C52 47 20 47 10 40Z" fill="${c}" stroke="#2b2118" stroke-width="3"/><circle cx="26" cy="30" r="5" fill="#f6ecd4"/><circle cx="44" cy="27" r="4" fill="#f6ecd4"/><rect x="28" y="42" width="16" height="22" rx="6" fill="#f6ecd4" stroke="#2b2118" stroke-width="3"/></svg>`;
  return `<svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#ead9b2"/><circle cx="20" cy="20" r="9" fill="${c}" stroke="#2b2118" stroke-width="3"/><circle cx="52" cy="20" r="9" fill="${c}" stroke="#2b2118" stroke-width="3"/><circle cx="36" cy="40" r="24" fill="${c}" stroke="#2b2118" stroke-width="3"/><ellipse cx="36" cy="47" rx="12" ry="9" fill="#f6ecd4"/><circle cx="27" cy="36" r="3.5" fill="#2b2118"/><circle cx="45" cy="36" r="3.5" fill="#2b2118"/><ellipse cx="36" cy="43" rx="3" ry="2.2" fill="#2b2118"/></svg>`;
}
let shopKey = '';
function renderFarm() {
  const g = S; if (!g) return; const t = now();
  $('#mushNum').textContent = fmt(Math.floor(g.mush));
  $('#mushRate').textContent = `초당 ${fmt(R.mps(g, t))} · 한 번에 ${fmt(R.clickValue(g, t))}`;
  let b = ''; if (g.clickUntil > t) b += `<span>신들린 손놀림 ×10 · ${Math.ceil((g.clickUntil - t) / 1000)}초</span>`; if (g.prodUntil > t) b += `<span>버섯 잔치 ×5 · ${Math.ceil((g.prodUntil - t) / 1000)}초</span>`;
  if ($('#farmBuffs').innerHTML !== b) $('#farmBuffs').innerHTML = b;
  $('#farmHint').classList.toggle('hidden', g.stats.clicks >= 5);
  $('#roomTag').classList.toggle('hidden', !inParty());
  if (inParty()) { const h = `<span>파티</span><span class="code">${esc(NET.code || '')}</span><span>${PT ? PT.members.length : 1}명</span>${NET.lost ? '<span style="color:var(--accent)">다시 연결하는 중…</span>' : ''}`; if ($('#roomTag').innerHTML !== h) $('#roomTag').innerHTML = h }
  const sb = inParty() ? '스테이지 (파티 중)<small>파티 대기실에서 함께 출발해요</small>' : `스테이지 ${g.stage + 1} 도전<small>${R.regionOf(g.stage + 1)}${(g.stage + 1) % 5 === 0 ? ' · 보스' : ''}</small>`; if ($('#stageBtn').innerHTML !== sb) $('#stageBtn').innerHTML = sb;
  $('#stageBtn').disabled = inParty(); $('#raidBtn').disabled = inParty() || !R.raidOpen(g);
  $('#raidBtn').textContent = R.raidOpen(g) ? `레이드 Lv ${g.raid.lv + 1}` : '레이드 (스테이지 5 뒤)';
  $('#coopBtn').textContent = inParty() ? '파티 대기실' : '파티';
  // 상점
  const list = $('#shopList'); $('#qty').classList.toggle('hidden', ui.tab !== 'gens');
  if (ui.tab === 'gens') {
    const vis = R.GENS.map((G, i) => g.gens[i] > 0 || i === 0 || g.total >= G.cost * 0.3), firstLock = vis.indexOf(false);
    const key = 'g' + vis.join('') + ui.qty;
    if (key !== shopKey) { shopKey = key; list.innerHTML = R.GENS.map((G, i) => vis[i] ? `<div class="row" data-i="${i}">${genIcon(G.id)}<div><b>${G.name}</b><em></em><p></p></div><button class="buy" data-act="buy" data-i="${i}"></button></div>` : i === firstLock ? `<div class="row lock"><svg class="ic" viewBox="0 0 72 72"><rect width="72" height="72" fill="#d9cdb0"/></svg><div><b>???</b><p>버섯을 ${fmt(G.cost * 0.3)} 모으면 나타나요</p></div><button class="buy" disabled>${fmt(G.cost)}</button></div>` : '').join('') + '<div class="shopNote">버섯밭과 소동물은 쉬지 않고 버섯을 모아요. 농장을 돌아다니는 소동물은 쓰다듬으면 선물을 줘요.</div>' }
    list.querySelectorAll('.row[data-i]').forEach(r => { const i = +r.dataset.i, G = R.GENS[i], own = g.gens[i]; let q = ui.qty === 'max' ? R.maxBuy(i, own, g.mush) : +ui.qty; const sq = Math.max(1, q), c = R.genCost(i, own, sq);
      r.querySelector('em').textContent = own || ''; r.querySelector('p').textContent = `${G.kind === 'a' ? '소동물' : '버섯밭'} · 하나당 초당 ${fmt(R.genRate(g, i))}${own ? ` · 합계 ${fmt(R.genRate(g, i) * own)}` : ''}`;
      const bt = r.querySelector('.buy'); bt.disabled = g.mush < c || (ui.qty === 'max' && q < 1); const h = `${fmt(c)}<small>${sq > 1 ? sq + (G.kind === 'a' ? '마리 들이기' : '개 들이기') : G.kind === 'a' ? '데려오기' : '들이기'}</small>`; if (bt.innerHTML !== h) bt.innerHTML = h });
  } else if (ui.tab === 'ups') {
    const av = R.UPGRADES.filter(u => !R.hasU(g, u.id) && u.req(g)).sort((a, b) => a.cost - b.cost), key = 'u' + av.map(u => u.id).join();
    if (key !== shopKey) { shopKey = key; list.innerHTML = (av.length ? av.map(u => `<div class="row">${u.kind === 'tier' ? genIcon(u.icon) : glyph(u.kind === 'click' ? 'touch' : 'mist')}<div><b style="font-size:23px">${u.name}</b><p>${u.desc}</p></div><button class="buy" data-act="upg" data-id="${u.id}">${fmt(u.cost)}<small>사기</small></button></div>`).join('') : '<div class="shopNote">지금 살 수 있는 강화가 없어요. 버섯밭이나 소동물을 10, 25, 50, 100씩 채우면 새 강화가 열려요.</div>') }
    list.querySelectorAll('.buy[data-id]').forEach(bt => { bt.disabled = g.mush < R.UPG[bt.dataset.id].cost });
  } else {
    const H = R.HEROES[g.hero], key = 'h' + g.hero;
    if (key !== shopKey) { shopKey = key; list.innerHTML = `<div class="row" data-h="1"><img class="ic" src="${FACE(g.hero)}" alt=""><div><b>${H.name}</b><em></em><p></p></div><button class="buy" data-act="lv"></button></div>`
      + H.skills.map(s => `<div class="row">${glyph(s.id)}<div><b style="font-size:23px">${s.name}</b><p>행동력 ${s.ap}${s.cd ? ` · 대기 ${s.cd}턴` : ''} · ${s.desc}</p></div><span></span></div>`).join('')
      + '<div class="shopNote">버섯을 먹여 내 캐릭터를 키워요. 스테이지는 혼자서, 또는 파티로 밀 수 있고 레이드의 빈 자리는 용병이 채워요.</div>' }
    const r = list.querySelector('.row[data-h]'), lv = g.lv, c = R.lvCost(lv); r.querySelector('em').textContent = 'Lv ' + lv; r.querySelector('p').textContent = `${H.cls} · ${H.role} · 체력 ${fmt(H.hp * R.lvMult(lv))} · 공격 ${fmt(H.atk * R.lvMult(lv))}`;
    const bt = r.querySelector('.buy'); bt.disabled = g.mush < c; const t2 = `${fmt(c)}<small>레벨 올리기</small>`; if (bt.innerHTML !== t2) bt.innerHTML = t2;
  }
  $('#upDot').classList.toggle('hidden', ui.tab === 'ups' || !R.UPGRADES.some(u => !R.hasU(g, u.id) && u.req(g) && g.mush >= u.cost));
  $('#heroDot').classList.toggle('hidden', ui.tab === 'heroes' || g.mush < R.lvCost(g.lv));
}
function flashRow(sel) { const r = document.querySelector(sel); if (!r) return; r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash') }
// 농장 행동 (사기·쓰다듬기·황금 송로). 모두 내 저장에서 일어난다
function farmAct(a) {
  const t = now(); let r = null;
  if (a.t === 'buy') { r = R.buyGen(S, a.i | 0, a.q === 'max' ? 'max' : (a.q | 0) || 1); if (typeof r !== 'string') { SND.play('buy'); flashRow(`.row[data-i="${a.i | 0}"]`); spritesKey = '' } }
  else if (a.t === 'upg') { r = R.buyUpg(S, String(a.id)); if (typeof r !== 'string') SND.play('lv') }
  else if (a.t === 'lv') { r = R.lvHero(S); if (typeof r !== 'string') { SND.play('buy'); flashRow('.row[data-h]'); sendMe() } }
  else if (a.t === 'pet') { r = R.pet(S, t, a.i | 0); if (r) petFx(a.i | 0, r.got); return }
  else if (a.t === 'gold') { r = R.pickGold(S, t, a.id | 0); if (r) goldFx(r); return }
  if (typeof r === 'string') { toast(r); SND.play('no') } else { saveSoon(); renderFarm() }
}
let saveT; function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 800) }
function goldFx(r) { SND.play('win'); banner(r.name, r.amt ? '+' + fmt(r.amt) + ' 버섯' : r.desc, 1800); if (r.amt) burst(610, 620, 26) }
function petFx(i, got) { const sp = sprites.find(s => s.i === i); const x = sp ? sp.x : 610, y = sp ? sp.y : 800; if (sp) sp.heart = 1.2; num('+' + fmt(got), x, y - 70, 34, '#ff8fa3'); SND.play('heal', 100); for (let k = 0; k < 5; k++) parts.push({ x, y: y - 40, vx: (Math.random() - .5) * 200, vy: -200 - Math.random() * 200, life: .7, c: '#ff8fa3', s: 12 }) }

/* ---------- 캐릭터 고르기 · 파티 대기실 (같은 화면 틀) ---------- */
const SLOT_POS = [[60, 40], [330, 40], [60, 350], [330, 350]];
const skTip = H => esc(`<b>${H.name} · ${H.cls}</b>${H.skills.map(s => `<em>${s.name} (행동력 ${s.ap})</em> ${s.desc}`).join('<br>')}`);
function renderPrep() { if (ui.prep === 'pick') renderPick(); else renderParty() }
function renderPick() {
  const H = R.HEROES[ui.pickCh];
  $('#prepTitle').textContent = '내 캐릭터 고르기'; $('#prepSub').textContent = '한 저장에 캐릭터는 하나예요. 이 캐릭터를 키워 스테이지를 밀고, 친구와 파티로 레이드에 가요.';
  $('#form').innerHTML = `<img src="${FULL(ui.pickCh)}" alt="" style="position:absolute;left:40px;top:20px;width:420px;height:560px;object-fit:contain;object-position:bottom">
    <div class="paper thin" style="position:absolute;left:480px;top:60px;width:380px;padding:26px 28px"><div class="disp" style="font-size:46px">${H.name}</div><div style="font:700 21px var(--label);color:var(--accent);margin:4px 0 14px">${H.cls} · ${H.role} · ${H.row === 'front' ? '앞줄' : '뒷줄'}</div>
    ${H.skills.map(s => `<div style="margin-top:10px;font-size:18px;line-height:1.4"><b style="font-size:20px">${s.name}</b> <span style="color:var(--muted)">행동력 ${s.ap}</span><br>${s.desc}</div>`).join('')}
    <div style="margin-top:22px;font:700 19px var(--label)">내 이름</div><input id="nameIn" maxlength="10" value="${esc(myName)}" style="width:100%;margin-top:6px"></div>`;
  $('#roster').innerHTML = R.HERO_IDS.map(h => { const X = R.HEROES[h]; return `<div class="hcard paper thin ${ui.pickCh === h ? 'inParty' : ''}" data-act="pickCh" data-id="${h}"><img src="${FACE(h)}" alt=""><div><b>${X.name}</b><span class="cls">${X.cls} · ${X.role}</span><p>${{ hipsel: '튼튼하고 잘 버틴다. 파티에서는 적의 공격을 대신 맞는다', hanato: '한 적을 빠르게 벤다. 혼자서도 무난하다', luna: '약해진 적을 끝장낸다. 뒤에서 쏘는 적을 멈춘다', annaeyang: '나와 동료를 회복시킨다. 파티에서 빛난다', meril: '모든 적을 한꺼번에 친다. 무리에 강하다' }[h]}</p></div><span style="font-size:17px;text-align:center;font-weight:700;color:var(--accent)">${ui.pickCh === h ? '고름' : ''}</span></div>` }).join('');
  $('#backBtn').classList.remove('hidden'); $('#backBtn').textContent = '타이틀로'; $('#backBtn').dataset.act = 'toTitle';
  $('#startBtn').classList.remove('hidden'); $('#startBtn').textContent = '시작'; $('#startBtn').dataset.act = 'newChar';
  $('#prepNote').textContent = '고른 뒤에는 바꿀 수 없어요. 다른 캐릭터는 다른 저장 칸에 만들 수 있어요.';
}
function targetText() {
  if (PT.kind === 'raid') return `레이드 · 아이비른 Lv ${PT.lv + 1}`; return `스테이지 ${PT.n} · ${R.regionOf(PT.n)}${PT.n % 5 === 0 ? ' · 보스' : ''}`;
}
function renderParty() {
  $('#backBtn').classList.remove('hidden'); $('#backBtn').textContent = '농장으로'; $('#backBtn').dataset.act = 'base';
  $('#startBtn').textContent = '출발'; $('#startBtn').dataset.act = 'start';
  if (!inParty() || !PT) {
    $('#prepTitle').textContent = '파티'; $('#prepSub').textContent = '각자 자기 캐릭터를 데리고 모여 스테이지와 레이드를 함께 해요. 보상과 진행도는 각자 자기 저장에 쌓여요.';
    $('#form').innerHTML = `<img src="${FULL(S.hero)}" alt="" style="position:absolute;left:40px;top:20px;width:420px;height:560px;object-fit:contain;object-position:bottom"><div class="paper thin" style="position:absolute;left:480px;top:120px;width:360px;padding:24px 28px"><div class="disp" style="font-size:40px">${esc(myName)}</div><div style="font:700 20px var(--label);color:var(--accent);margin-top:4px">${R.HEROES[S.hero].name} · ${R.HEROES[S.hero].cls} · Lv ${S.lv}</div><div style="font-size:18px;color:var(--muted);margin-top:10px">스테이지 ${S.stage} 돌파 · 레이드 ${S.raid.lv}회 격퇴</div></div>`;
    $('#roster').innerHTML = `<div class="paper" style="position:relative;width:840px;padding:30px 36px"><div class="disp" style="font-size:36px">파티 만들기</div><p style="font-size:19px;color:var(--muted);margin:8px 0 18px">파티를 열고 코드를 친구에게 알려 주세요. 최대 4명이에요.</p><button class="btn hot disp" data-act="host" style="width:100%;height:84px;font-size:36px">파티 만들기</button></div>
      <div class="paper" style="position:relative;width:840px;padding:30px 36px;margin-top:22px"><div class="disp" style="font-size:36px">코드로 참가</div><div style="display:flex;gap:18px;align-items:center;margin-top:18px"><input id="codeIn" maxlength="4" autocomplete="off" spellcheck="false" value="${esc(ui.joinCode)}"><button class="btn hot disp" data-act="join" style="width:260px;height:96px;font-size:40px">참가</button></div></div>`;
    $('#startBtn').classList.add('hidden'); $('#prepNote').textContent = '파티에 들어가도 내 농장은 계속 자라요.'; return;
  }
  const lead = isLeader(), raid = PT.kind === 'raid';
  $('#prepTitle').textContent = '파티 대기실'; $('#prepSub').innerHTML = `파티 코드 <b style="font:400 30px var(--disp);color:var(--accent);letter-spacing:4px">${esc(PT.code)}</b> · 친구에게 알려 주세요${NET.lost ? ' · 다시 연결하는 중…' : ''}`;
  let f = ''; for (let i = 0; i < 4; i++) { const m = PT.members[i], [x, y] = SLOT_POS[i];
    if (m) { const H = R.HEROES[m.ch] || R.HEROES.hanato, okp = raid ? (m.raidLv === PT.lv ? '단계 오름' : m.raidLv > PT.lv ? '도움' : '보상만') : (m.stage + 1 === PT.n ? '진행도 오름' : m.stage >= PT.n ? '도움' : '보상만');
      f += `<div class="fslot paper" style="position:absolute;left:${x}px;top:${y}px;height:300px" data-tip="${skTip(H)}"><img src="${FACE(m.ch)}" alt="" style="width:128px;height:128px;margin-top:16px"><b>${esc(m.name)}</b><span>${H.name} · ${H.cls} · Lv ${m.lv}</span><span>스테이지 ${m.stage} 돌파 · 레이드 ${m.raidLv}회</span><span style="color:var(--accent);font-weight:700">${okp}</span><span class="own ${m.cid === CID ? '' : 'ai'}">${m.cid === PT.leader ? '파티장' : '파티원'}${m.cid === CID ? ' · 나' : ''}</span></div>` }
    else f += `<div class="fslot paper" style="position:absolute;left:${x}px;top:${y}px;height:300px;opacity:.55"><b style="margin-top:96px">빈 자리</b><span>${raid ? '레이드에서는 용병이 채워요' : '친구를 기다리는 중'}</span></div>` }
  $('#form').innerHTML = f;
  const foes = raid ? ['ivy'] : R.stageFoes(PT.n), cnt = {}; foes.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const me0 = PT.members.find(m => m.cid === PT.leader) || PT.members[0];
  $('#roster').innerHTML = `<div class="paper" style="position:relative;width:840px;padding:28px 34px">
      <div style="display:flex;gap:14px"><button class="btn ${raid ? 'wood' : 'ink'} disp" data-act="ptKind" data-k="stage" ${lead ? '' : 'disabled'} style="flex:1;height:70px;font-size:30px">스테이지</button><button class="btn ${raid ? 'ink' : 'wood'} disp" data-act="ptKind" data-k="raid" ${lead && me0.stage >= 5 ? '' : 'disabled'} style="flex:1;height:70px;font-size:30px">레이드</button></div>
      <div style="display:flex;align-items:center;gap:16px;margin-top:22px"><button class="btn wood disp" data-act="ptStep" data-d="-1" ${lead ? '' : 'disabled'} style="width:80px;height:80px;font-size:40px">◀</button><div class="disp" style="flex:1;text-align:center;font-size:40px">${targetText()}</div><button class="btn wood disp" data-act="ptStep" data-d="1" ${lead ? '' : 'disabled'} style="width:80px;height:80px;font-size:40px">▶</button></div>
      <p style="font-size:20px;line-height:1.5;margin:18px 0 0">상대: ${Object.keys(cnt).map(x => R.FOES[x].name + (cnt[x] > 1 ? ' ' + cnt[x] : '')).join(', ')}<br>${raid ? '랜턴 12턴 안에 아이비른을 쓰러뜨려요. 넷이 안 되면 용병이 빈 자리를 채워요.' : `랜턴 10턴 안에 모두 물리쳐요. 적의 세기는 파티 ${PT.members.length}명에 맞춰져요.`}</p>
      <p style="font-size:18px;line-height:1.5;color:var(--muted);margin:10px 0 0">${lead ? '파티장이 갈 곳을 골라요. 내가 넘은 곳 다음까지 고를 수 있어요.' : '파티장이 갈 곳을 고르고 출발해요.'} 진행도는 각자 자기 차례의 스테이지에서만 올라요.</p></div>
    <button class="btn wood disp" data-act="leaveParty" style="position:relative;margin-top:20px;width:300px;height:70px;font-size:28px">${lead ? '파티 해산' : '파티 나가기'}</button>`;
  $('#startBtn').classList.toggle('hidden', !lead); $('#startBtn').disabled = !!PT.busy;
  $('#prepNote').textContent = PT.busy ? '파티가 전투 중이에요. 끝나면 다음 전투에 함께할 수 있어요.' : lead ? '모두 모이면 출발을 눌러요. 기다리는 동안 농장으로 돌아가 있어도 돼요.' : '파티장이 출발하면 어디에 있든 전투로 불려 가요.';
}

/* ---------- 전투 HUD ---------- */
let hudKey = '';
const mine = h => h && h.owner === CID;
function canAct(h) { return B && B.phase === 'party' && h && !h.down && !h.done && h.ap > 0 }
function pickSel() { if (!B) return; const m = B.heroes.find(mine) || B.heroes[0]; if (ui.sel !== m.id) { ui.sel = m.id; ui.arm = null } }
function updateHud() {
  if (!B || scr !== 'battle') return; pickSel();
  $('#lanTxt').textContent = `랜턴 ${B.lantern}턴`; let lp = ''; for (let i = 0; i < B.lmax; i++) lp += `<i class="${i < B.lantern ? '' : 'off'}"></i>`; if ($('#lanPips').innerHTML !== lp) $('#lanPips').innerHTML = lp;
  $('#hStage b').textContent = B.kind === 'raid' ? `레이드 · 아이비른 Lv ${B.lv + 1}` : `스테이지 ${B.n} · ${R.regionOf(B.n)}`; if (!B.heroes.some(mine)) { $('#acts').innerHTML = ''; } $('#hStage span').textContent = `${B.turn}턴째${B.q.length ? ` · 증원 ${B.q.length}` : ''}`;
  const boss = B.foes.find(e => e.type === 'ivy'); $('#hRaid').classList.toggle('hidden', B.kind !== 'raid');
  if (B.kind === 'raid') { const hp = boss ? boss.hp : 0, mx = R.raidHp(B.lv); $('#hRaid i').style.width = (hp / mx * 100) + '%'; $('#hRaid span').textContent = `${fmt(hp)} / ${fmt(mx)}` }
  const ph = $('#hPhase'); ph.classList.toggle('enemy', B.phase === 'enemy'); ph.textContent = B.phase === 'enemy' ? '적의 차례' : B.phase === 'end' ? '끝' : '우리 차례' + (B.left != null ? ` · ${Math.ceil(B.left)}초` : '');
  const multi = B.heroes.length > 1;
  $('#party').innerHTML = B.heroes.map(h => { const H = R.HEROES[h.ch]; let aps = ''; const mx = Math.max(R.AP, h.ap); for (let i = 0; i < mx; i++) aps += `<i class="${i < h.ap ? '' : 'off'}"></i>`;
    const st = h.down ? `쓰러짐 ${h.down}턴` : h.bind ? '묶임' : h.slow ? '둔화' : h.buf.taunt ? '도발' : h.buf.endure ? '버티기' : h.buf.dodge ? '회피' : h.buf.moon ? '보름달' : '';
    return `<button class="pc paper thin ${ui.sel === h.id ? 'sel' : ''} ${h.down ? 'down' : ''} ${h.done || !h.ap ? 'done' : ''}" data-act="selHero" data-id="${h.id}"><img src="${FACE(h.ch)}" alt=""><b>${H.name}</b><span class="cls">${H.cls} · Lv ${h.lv}</span><span class="aps">${aps}</span><span class="bar"><i style="width:${h.hp / h.mhp * 100}%"></i></span><span class="hpn">${fmt(h.hp)} / ${fmt(h.mhp)}</span><span class="st">${st}</span>${multi ? `<span class="own ${mine(h) ? 'me' : ''}">${mine(h) ? '나' : h.merc ? '용병' : esc(h.name || '친구')}</span>` : ''}</button>` }).join('');
  const h = B.heroes.find(x => x.id === ui.sel), H = h && R.HEROES[h.ch], ok = mine(h) && canAct(h);
  const A = h ? [{ id: 'atk', name: '기본 공격', ap: 1, desc: '공격력만큼 피해를 준다', a: 'atk' }].concat(H.skills.map((s, k) => Object.assign({ a: k }, s))) : [];
  $('#acts').innerHTML = A.map((s, k) => { const cd = s.a === 'atk' ? 0 : h.cd[s.a], no = !ok || cd > 0 || h.ap < s.ap; let c = ''; for (let i = 0; i < s.ap; i++) c += '<i></i>';
    return `<button class="ab paper thin ${ui.arm === s.a ? 'arm' : ''} ${no ? 'no' : ''}" data-act="doAct" data-a="${s.a}" data-tip="${esc(`<b>${s.name}</b>${s.desc}<br><em>행동력 ${s.ap}${s.cd ? ` · 다시 쓰기까지 ${s.cd}턴` : ''}</em>`)}">${glyph(s.id === 'atk' ? 'flurry' : s.id)}<span class="nm">${s.name}</span><span class="key">${k + 1}</span><span class="cost">${c}</span>${cd > 0 ? `<span class="cdm">${cd}</span>` : ''}</button>` }).join('');
  const myTurn = B.phase === 'party' && B.heroes.some(x => mine(x) && !x.done && !x.down);
  $('#endBtn').disabled = !myTurn; const au = !!(B.auto && B.auto[CID]); $('#autoBtn').classList.toggle('on', au); $('#autoBtn').textContent = `자동 전투 ${au ? '켜짐' : '꺼짐'} (A)`;
  const hint = $('#aimHint'); hint.classList.toggle('hidden', ui.arm == null); if (ui.arm != null && h) { const s = ui.arm === 'atk' ? { tg: 'foe', name: '기본 공격' } : H.skills[ui.arm]; hint.textContent = `${s.name}: ${s.tg === 'foe' ? '칠 적을' : '회복할 동료를'} 고르세요 (Esc 취소)` }
}
function tryAct(a) {
  if (!B) return; const h = B.heroes.find(x => x.id === ui.sel); if (!mine(h) || !canAct(h)) { SND.play('no'); return }
  const s = a === 'atk' ? { tg: 'foe', ap: 1 } : R.HEROES[h.ch].skills[a]; if (!s) return;
  if (a !== 'atk' && h.cd[a] > 0) { toast(`${h.cd[a]}턴 뒤에 쓸 수 있어요`); SND.play('no'); return } if (h.ap < s.ap) { toast('행동력이 모자라요'); SND.play('no'); return }
  if (s.tg === 'none') { sendAct(h.id, a, 0); return }
  const c = s.tg === 'foe' ? R.targets(B, h).map(e => e.id) : B.heroes.filter(x => !x.down).map(x => x.id);
  if (c && !c.length) { toast('칠 수 있는 적이 없어요'); SND.play('no'); return }
  if (c && c.length === 1) { sendAct(h.id, a, c[0]); return }
  ui.arm = ui.arm === a ? null : a; SND.play('click'); updateHud();
}
function sendAct(hid, a, tid) { ui.arm = null; if (NET.mode === 'client') { NET.link && NET.link.send({ t: 'act', h: hid, a, tid }); return } hostBattle({ t: 'act', h: hid, a, tid }, CID) }
function hostBattle(d, cid) {
  if (!B || B.end || NET.mode === 'client') return;
  if (d.t === 'act') { const h = B.heroes.find(x => x.id === d.h); if (!h || h.owner !== cid) return; const r = R.act(B, String(d.h), d.a === 'atk' ? 'atk' : d.a | 0, d.tid); if (typeof r === 'string') { if (cid === CID) { toast(r); SND.play('no') } else hostSend({ to: cid, d: { t: 'err', msg: r } }) } }
  else if (d.t === 'end') R.endTurn(B, cid);
  else if (d.t === 'auto') { B.auto[cid] = !!d.on }
  drain(); flush();
}
function drain() { if (B && B.ev.length) { ui.evq = ui.evq.concat(B.ev); B.ev = [] } }

/* ---------- 결과 ---------- */
function renderResult() {
  const o = out; if (!o) return;
  $('#resPaper').innerHTML = `<h2>${o.kind === 'raid' ? (o.win ? '레이드 성공!' : '레이드 결과') : o.win ? (o.up ? '돌파!' : '승리') : '물러남'}</h2>${o.win ? '<div id="resStamp" class="slap">승리</div>' : ''}<div id="resWhy">${o.text} · ${o.turn}턴</div>
    <div class="tally"><span>받은 버섯${o.party > 1 ? ` (파티 보너스 ×${o.party.toFixed(1)})` : ''}</span><b data-v="${Math.round(o.mush)}">0</b></div>
    <div class="tally ${o.medals ? 'gold' : ''}"><span>${ICON.medal}훈장</span><b data-v="${o.medals}">0</b></div>
    <div class="tally"><span>내가 준 피해</span><b data-v="${o.dealt}">0</b></div>
    ${o.total > o.dealt ? `<div class="tally"><span>파티가 준 피해</span><b data-v="${o.total}">0</b></div>` : ''}
    <div id="resUps"><span style="font-size:21px;color:var(--muted);line-height:1.5">${o.up ? `지금 내 버섯 수확 배율 ×${(R.stageMult(S) * R.raidMult(S)).toFixed(2)}` : o.win ? '보상은 내 농장에 들어갔어요.' : '막혔다면 농장에서 버섯밭과 소동물을 늘리고, 버섯을 먹여 레벨을 올려 보세요.'}</span></div>
    <button class="btn hot disp" id="resBtn" data-act="afterBattle">${inParty() ? '파티 대기실로' : '농장으로'}</button>`;
  ui.tally = { t0: performance.now() }; SND.play(o.win ? 'win' : 'down');
}
function tickTally() { if (!ui.tally || scr !== 'result') return; const p = Math.min(1, (performance.now() - ui.tally.t0) / 1100); document.querySelectorAll('.tally b').forEach(b => { b.textContent = fmt(Math.round(+b.dataset.v * (1 - (1 - p) ** 3))) }); if (p < 1) SND.play('tally', 60); else ui.tally = null }

/* ---------- 계획판 ---------- */
function renderBoard() {
  const g = S; if (!g) return; const ro = false;
  let h = R.NODE_COLS.map((c, i) => `<div class="colLab disp" style="position:absolute;left:${140 + i * 300}px">${c}</div>`).join('');
  h += R.NODES.map(n => { const done = R.has(g, n.id), open = R.nodeOpen(g, n.id), x = 150 + n.col * 300, y = 760 - n.row * 220;
    return (n.row ? `<div style="position:absolute;left:${x + 118}px;top:${y + 150}px;width:4px;height:70px;background:${done ? 'var(--accent)' : 'var(--muted)'}"></div>` : '') + `<button class="note ${done ? 'done' : open ? 'open' : 'lockd'}" style="position:absolute;left:${x}px;top:${y}px" data-act="node" data-id="${n.id}" ${!open || ro ? 'disabled' : ''}><b>${n.name}</b><span>${done ? '열었어요' : `${ICON.medal}${n.cost}`}</span></button>` }).join('');
  $('#brdNodes').innerHTML = h;
  $('#brdSide').innerHTML = `<h3>훈장</h3><div id="brdMedal">${ICON.medal}${g.medals}</div><p style="font-size:19px;color:var(--muted);line-height:1.5">내 차례의 보스 스테이지(5의 배수)를 넘으면 1개, 내 단계의 레이드를 깨면 2개를 얻어요. 아래 쪽지부터 차례로 열 수 있어요.</p>
    <h3 style="margin-top:26px">지금 내 농장</h3><dl><dt>내 캐릭터</dt><dd>${R.HEROES[g.hero].name} Lv ${g.lv}</dd><dt>초당 버섯</dt><dd>${fmt(R.baseMps(g))}</dd><dt>돌파한 스테이지</dt><dd>${g.stage}</dd><dt>스테이지 배율</dt><dd>×${R.stageMult(g).toFixed(2)}</dd><dt>레이드 배율</dt><dd>×${R.raidMult(g).toFixed(2)}</dd><dt>누른 횟수</dt><dd>${fmt(g.stats.clicks)}</dd><dt>쓰다듬은 횟수</dt><dd>${fmt(g.stats.pets)}</dd><dt>황금 송로</dt><dd>${fmt(g.stats.golds)}</dd><dt>연 쪽지</dt><dd>${g.nodes.length} / ${R.NODES.length}</dd></dl>`;
  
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
function syncSprites(g) { const key = g.gens.join(); if (key === spritesKey) return; spritesKey = key; const old = sprites; sprites = []; R.GENS.forEach((G, i) => { if (G.kind !== 'a') return; const n = Math.min(3, g.gens[i]); for (let k = 0; k < n; k++) sprites.push(old.find(s => s.i === i && s.k === k) || { i, k, x: 150 + Math.random() * 950, y: 800 + Math.random() * 180, tx: 0, ty: 0, wait: Math.random() * 2, flip: false, heart: 0 }) }) }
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
function heart(x, y, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + s * .9); ctx.bezierCurveTo(x - s * 1.4, y - s * .2, x - s * .6, y - s * 1.1, x, y - s * .3); ctx.bezierCurveTo(x + s * .6, y - s * 1.1, x + s * 1.4, y - s * .2, x, y + s * .9); ctx.fill(); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.stroke() }
function drawFarm(t, dt) {
  const g = S; ctx.drawImage(bgFarm(), 0, 0); if (!g) return; const hn = now(); syncSprites(g);
  const tag = (txt, x, y) => { ctx.font = '700 18px "Noto Sans KR",sans-serif'; const w = ctx.measureText(txt).width + 22; ctx.fillStyle = '#f6ecd4'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.fillRect(x - w / 2, y - 22, w, 30); ctx.strokeRect(x - w / 2, y - 22, w, 30); ctx.fillStyle = '#2b2118'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y) };
  // 버섯밭들
  if (g.gens[4]) { ctx.fillStyle = '#8a5c3a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; for (let r = 0; r < 3; r++) { ctx.fillRect(90, 560 + r * 44, 260, 12); ctx.strokeRect(90, 560 + r * 44, 260, 12); for (let i = 0; i < 5; i++) drawMush(120 + i * 50, 560 + r * 44, 22, '#8a5c3a') } ctx.fillRect(84, 540, 12, 150); ctx.fillRect(344, 540, 12, 150); tag(`표고 선반 ${g.gens[4]}`, 220, 720) }
  if (g.gens[6]) { ctx.fillStyle = 'rgba(200,225,235,.75)'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(880, 690); ctx.lineTo(880, 590); ctx.lineTo(1010, 520); ctx.lineTo(1140, 590); ctx.lineTo(1140, 690); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(1010, 520); ctx.lineTo(1010, 690); ctx.moveTo(880, 590); ctx.lineTo(1140, 590); ctx.stroke(); for (let i = 0; i < 4; i++) drawMush(915 + i * 62, 688, 30, '#6b4fa0'); tag(`달버섯 온실 ${g.gens[6]}`, 1010, 724) }
  if (g.gens[0]) { for (let i = 0; i < Math.min(4, g.gens[0]); i++) { const x = 150 + i * 66, y = 890 + (i % 2) * 22; ctx.fillStyle = '#b9703a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 24, y - 30); ctx.lineTo(x + 24, y - 30); ctx.lineTo(x + 17, y + 6); ctx.lineTo(x - 17, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); drawMush(x, y - 30, 26, '#c8432a') } tag(`송이 화분 ${g.gens[0]}`, 250, 960) }
  if (g.gens[2]) { ctx.fillStyle = '#b98552'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(880, 870, 250, 56, 28); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e9d2a8'; ctx.beginPath(); ctx.ellipse(1128, 898, 16, 28, 0, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 5; i++) drawMush(910 + i * 46, 872, 24, '#c9a06a'); tag(`느타리 통나무 ${g.gens[2]}`, 1005, 962) }
  // 그루터기
  const [sx, sy] = STUMP; squash = Math.max(0, squash - dt * 6);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(sx, sy + 96, 230, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5c3a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx - 190, sy); ctx.lineTo(sx - 210, sy + 96); ctx.quadraticCurveTo(sx, sy + 130, sx + 210, sy + 96); ctx.lineTo(sx + 190, sy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c9a06a'; ctx.beginPath(); ctx.ellipse(sx, sy, 190, 50, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#a8804e'; ctx.lineWidth = 4; [130, 80, 36].forEach(r => { ctx.beginPath(); ctx.ellipse(sx, sy, r, r * .26, 0, 0, 7); ctx.stroke() });
  const cnt = Math.min(MUSH_AT.length, 3 + Math.floor(Math.log10(g.total + 1)));
  MUSH_AT.slice(0, cnt).sort((a, b) => a[1] - b[1]).forEach(([dx, dy, s, c], i) => drawMush(sx + dx, sy + dy + 6, s * (1 + Math.sin(t / 600 + i) * .02), ['#c8432a', '#d9903a', '#b03c62'][c], squash));
  // 소동물
  for (const sp of sprites) { if (sp.wait > 0) { sp.wait -= dt; if (sp.wait <= 0) { sp.tx = 130 + Math.random() * 1000; sp.ty = 800 + Math.random() * 200; if (Math.hypot(sp.tx - sx, sp.ty - sy - 60) < 250) sp.ty = 940 + Math.random() * 60 } } else { const dx = sp.tx - sp.x, dy = sp.ty - sp.y, d = Math.hypot(dx, dy); if (d < 6) sp.wait = 1 + Math.random() * 3; else { sp.x += dx / d * 70 * dt; sp.y += dy / d * 70 * dt; sp.flip = dx < 0 } } }
  sprites.slice().sort((a, b) => a.y - b.y).forEach(sp => { drawAnimal(sp, t); if (sp.heart > 0) { sp.heart -= dt; heart(sp.x, sp.y - 110 - (1.2 - sp.heart) * 30, 14, '#ff8fa3') } else if ((g.pets[sp.i] || 0) <= hn && sp.k === 0) heart(sp.x, sp.y - 104 + Math.sin(t / 250) * 5, 10, '#ffd0d8') });
  // 황금 송로
  if (g.gold && g.gold.until > hn) { const x = g.gold.x * 1200, y = g.gold.y * 1080, p = .5 + Math.sin(t / 120) * .5; ctx.fillStyle = `rgba(255,220,110,${.25 + p * .25})`; ctx.beginPath(); ctx.arc(x, y - 40, 70 + p * 10, 0, 7); ctx.fill(); drawMush(x, y, 60 + p * 4, '#f2c84b'); label('황금 송로!', x, y - 100, 28, '#f2c84b', 6) }
  drawFx(dt);
}
function farmClick(x, y) {
  const g = S; if (!g || x > 1230) return; const t = now();
  if (g.gold && g.gold.until > t && Math.hypot(x - g.gold.x * 1200, y - (g.gold.y * 1080 - 40)) < 85) { farmAct({ t: 'gold', id: g.gold.id }); return }
  for (const sp of sprites) if (Math.hypot(x - sp.x, y - (sp.y - 36)) < 56) { if ((g.pets[sp.i] || 0) <= t) farmAct({ t: 'pet', i: sp.i }); else { sp.heart = .5; SND.play('click') } return }
  if (Math.hypot((x - STUMP[0]) / 1.25, y - STUMP[1] - 20) > 220) return;
  clickTimes = clickTimes.filter(v => v > t - 1000); if (clickTimes.length >= 20) return; clickTimes.push(t);
  const crit = Math.random() < R.CRIT_P, got = R.clicks(S, t, 1, crit ? 1 : 0);
  squash = 1; num('+' + fmt(got) + (crit ? '!' : ''), x, y - 20, crit ? 60 : 40, crit ? '#f2c84b' : '#fff', crit ? { d20: 1 } : null); burst(x, y, crit ? 6 : 2); SND.play(crit ? 'crit' : 'touch', 30); if (crit) shake = 6;
}
let clickTimes = [];

/* ---------- 캔버스: 전투 ---------- */
const disp = {}, hanim = {}, HERO_Y = [846, 874, 840, 870], SLOT_X = [300, 470, 700, 860];
const hx = h => SLOT_X[h.slot], hy = h => HERO_Y[h.slot];
function foePos(e) { const o = R.order(B), i = o.indexOf(e), F = R.FOES[e.type]; if (F.boss) return [1420, 880]; return [1090 + i * 168 - (o.some(x => R.FOES[x.type].boss) ? -330 + i * 60 : 0), 846 + (i % 2) * 30] }
function drawBattle(t, dt) {
  ctx.save(); if (shake > 0 && SET.shake) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake = Math.max(0, shake - dt * 60) } else shake = 0;
  ctx.drawImage(bgForest('battle'), 0, 0); if (!B) { ctx.restore(); return }
  const sel = B.heroes.find(h => h.id === ui.sel), armS = ui.arm == null || !sel ? null : ui.arm === 'atk' ? { tg: 'foe' } : R.HEROES[sel.ch].skills[ui.arm], pulse = .5 + Math.sin(t / 140) * .5;
  B.heroes.slice().sort((a, b) => hy(a) - hy(b)).forEach(h => {
    const a = hanim[h.id] || (hanim[h.id] = { lunge: 0, flash: 0 }); a.lunge *= Math.pow(.002, dt); a.flash = Math.max(0, a.flash - dt * 4);
    const x = hx(h) + a.lunge + (a.flash > 0 ? (Math.random() - .5) * 8 : 0), y = hy(h), H = HERO_H[h.ch], bob = h.down ? 0 : Math.sin(t / 420 + h.slot) * 5;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 90, 16, 0, 0, 7); ctx.fill();
    if (h.id === ui.sel && mine(h) && B.phase === 'party') { ctx.strokeStyle = '#e8b03a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 104 + pulse * 6, 22, 0, 0, 7); ctx.stroke() }
    if (armS && armS.tg === 'ally' && !h.down) { ctx.strokeStyle = '#9fe08a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 110 + pulse * 8, 24, 0, 0, 7); ctx.stroke() }
    if (h.down) { ctx.save(); ctx.translate(x, y); ctx.rotate(-1.2); ctx.filter = 'grayscale(1) brightness(.7)'; drawImg(pic(FULL(h.ch)), 0, 40, H * .9); ctx.restore(); ctx.filter = 'none' }
    else { if (a.flash > 0) ctx.filter = 'brightness(1.8) saturate(.6)'; else if (h.done || !h.ap) ctx.filter = 'saturate(.55) brightness(.85)'; drawImg(pic(FULL(h.ch)), x, y + bob, H); ctx.filter = 'none' }
    const top = y - H - 26; bar(hx(h) - 70, top, 140, 12, h.hp / h.mhp, '#e0583a'); if (B.heroes.length > 1) label(mine(h) ? '나' : h.merc ? '용병' : (h.name || '친구'), hx(h), top - 8, 20, mine(h) ? '#f2c84b' : '#f6ecd4', 5, '"Noto Sans KR",sans-serif');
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
    const it = e.intent; if (it) { const who = it.t && B.heroes.find(h => h.id === it.t), txt = R.INTENT[it.k] + (it.d ? ' ' + fmt(it.d * (e.weak ? .6 : 1)) : '') + (it.all ? ' 전체' : who && B.heroes.length > 1 ? ' → ' + (mine(who) ? '나' : R.HEROES[who.ch].name) : '');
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
    else if (e.k === 'act') { const h = hero(e.h); if (h) { (hanim[e.h] || (hanim[e.h] = { lunge: 0, flash: 0 })).lunge = 60; if (e.s !== 'atk') { num(e.n, hx(h), hy(h) - HERO_H[h.ch] - 56, 38, '#fff', { life: 1.1, max: 1.1, rot: -.05 }); SND.play('skill', 80); puff(hx(h), hy(h) - 160, 10, [(SK_ICON[e.s] || ['#fff'])[0], '#f6ecd4']); if (e.s === 'tide') for (let i = 0; i < 40; i++) parts.push({ x: 950 + i * 22, y: 820, vx: 260, vy: -300 - Math.random() * 300, life: .7, c: '#7fb0e0', s: 14 }) } } }
    else if (e.k === 'eact') { const d = disp[e.id]; if (d) { d.lunge = e.i === 'stun' || e.i === 'aim' ? 0 : 70; num(R.INTENT[e.i], d.x, d.y - d.h - 120, 30, e.i === 'stun' ? '#cdbf9f' : '#ffb199', { rot: 0 }) } }
    else if (e.k === 'hh') { const h = hero(e.h); if (h) { (hanim[e.h] || (hanim[e.h] = { lunge: 0, flash: 0 })).flash = 1; num('-' + e.d, hx(h), hy(h) - HERO_H[h.ch] * .6, 40, '#ff8a7a'); SND.play('hurt', 60); shake = Math.max(shake, 7) } }
    else if (e.k === 'die') { const d = disp[e.id], x = d ? d.x : 1300, y = d ? d.y - d.h * .4 : 700; puff(x, y, 18, ['#86c766', '#3e6a2e', '#f6ecd4']); SND.play('kill', 60); if (R.FOES[e.type].boss) shake = 26 }
    else if (e.k === 'heal') { const h = hero(e.h); if (h) { num('+' + e.v, hx(h), hy(h) - HERO_H[h.ch] * .7, 34, '#9fe08a'); SND.play('heal', 150) } }
    else if (e.k === 'down') { const h = hero(e.h); if (h) num('쓰러짐!', hx(h), hy(h) - 200, 40, '#ff8a7a', { life: 1.2, max: 1.2 }); SND.play('down'); shake = 14 }
    else if (e.k === 'rev') { const h = hero(e.h); if (h) { num('일어났다!', hx(h), hy(h) - 240, 36, '#9fe08a'); puff(hx(h), hy(h) - 150, 14, ['#9fe08a', '#f6ecd4']) } }
    else if (e.k === 'vine') { const h = hero(e.h); if (h) num('묶임!', hx(h), hy(h) - 260, 34, '#86c766'); SND.play('vine', 80) }
    else if (e.k === 'slow') { const h = hero(e.h); if (h) num('둔화', hx(h), hy(h) - 260, 30, '#cfe0d8') }
    else if (e.k === 'dodge') { const h = hero(e.h); if (h) num('피했다!', hx(h), hy(h) - 240, 36, '#9fd0ff') }
    else if (e.k === 'turn') { SND.play('wave') }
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
  const s = ui.arm == null || !sel ? null : ui.arm === 'atk' ? { tg: 'foe' } : R.HEROES[sel.ch].skills[ui.arm];
  if (s) { if (s.tg === 'foe' && e) { if (R.targets(B, sel).includes(e)) sendAct(sel.id, ui.arm, e.id); else { toast('앞을 막은 적부터 쳐야 해요'); SND.play('no') } } else if (s.tg === 'ally' && h && !h.down) sendAct(sel.id, ui.arm, h.id); return }
  if (e && sel && mine(sel) && canAct(sel)) { if (R.targets(B, sel).includes(e)) sendAct(sel.id, 'atk', e.id); else { toast('앞을 막은 적부터 쳐야 해요'); SND.play('no') } return }
}
cv.addEventListener('pointerdown', ev => { SND.init(); if (ovOpen() || dormant) return; const [x, y] = stagePt(ev); if (ev.button === 2) { ui.arm = null; updateHud(); return } if (scr === 'base') farmClick(x, y); else if (scr === 'battle') battleClick(x, y) });
cv.addEventListener('pointermove', ev => { const [x, y] = stagePt(ev); let hit = false; if (scr === 'battle') hit = !!foeAt(x, y); else if (scr === 'base') hit = x < 1230 && (Math.hypot((x - STUMP[0]) / 1.25, y - STUMP[1] - 20) < 220 || sprites.some(sp => Math.hypot(x - sp.x, y - (sp.y - 36)) < 56)); cv.classList.toggle('hit', hit) });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.id === 'codeIn') click('join'); return }
  if (e.key === 'Escape') { if (ui.arm != null) { ui.arm = null; updateHud() } else if (ovOpen()) openOv(''); else if (scr !== 'title') openOv('menu'); return }
  if (e.key === 'f' || e.key === 'F') { toggleFs(); return } if (ovOpen()) return;
  if (scr === 'base' && e.code === 'Space') { e.preventDefault(); if (!e.repeat) farmClick(STUMP[0] + (Math.random() - .5) * 200, STUMP[1] - 20 + (Math.random() - .5) * 60); return }
  if (scr !== 'battle' || !B) return;
  if (e.key >= '1' && e.key <= '4') tryAct(e.key === '1' ? 'atk' : +e.key - 2);
  else if (e.key === 'Tab') e.preventDefault();
  else if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) click('endTurn') }
  else if (e.key === 'a' || e.key === 'A') click('auto');
});
function toggleFs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen() } catch (e) { } }
document.addEventListener('fullscreenchange', renderSet);
function renderSet() { $('#volIn').value = SET.vol; $('#shakeTog').textContent = SET.shake ? '켜짐' : '꺼짐'; $('#shakeTog').classList.toggle('on', SET.shake); const fs = !!document.fullscreenElement; $('#fsTog').textContent = fs ? '켜짐' : '꺼짐'; $('#fsTog').classList.toggle('on', fs) }
$('#volIn').addEventListener('input', e => { SET.vol = +e.target.value; saveSet(); SND.play('click', 80) });
function click(a, el) {
  const d = el ? el.dataset : {};
  switch (a) {
    case 'continue': loadSlot(+store.get('gv4_last')); break;
    case 'slots': $('#slots').classList.toggle('hidden'); break;
    case 'slot': loadSlot(+d.i); break;
    case 'delSlot': msg(`<h2>저장 ${+d.i + 1}을 지울까요?</h2><p>캐릭터와 농장이 사라지고 되돌릴 수 없어요.</p><button class="btn hot disp" data-act="delYes" data-i="${d.i}">지우기</button><button class="btn wood disp" data-act="closeOv">그만두기</button>`); break;
    case 'delYes': store.del(slotKey(+d.i)); if (store.get('gv4_last') === d.i) store.del('gv4_last'); openOv(''); renderTitle(); break;
    case 'pickCh': readName(); ui.pickCh = d.id; renderPick(); break;
    case 'newChar': newChar(ui.pickCh); break;
    case 'quit': location.href = '../../'; break;
    case 'settings': renderSet(); openOv('set'); break;
    case 'closeOv': openOv(''); break;
    case 'menu': openOv('menu'); break;
    case 'toTitle': openOv(''); leaveAll(); break;
    case 'shake': SET.shake = !SET.shake; saveSet(); renderSet(); break;
    case 'fs': toggleFs(); break;
    case 'party': ui.prep = 'party'; go('prep'); break;
    case 'join': joinParty($('#codeIn').value); break;
    case 'host': createParty(); break;
    case 'leaveParty': leaveParty(); break;
    case 'ptKind': if (isLeader()) { PT.kind = d.k === 'raid' && S.stage >= 5 ? 'raid' : 'stage'; clampTarget(); sendPT(); renderParty() } break;
    case 'ptStep': if (isLeader()) { if (PT.kind === 'raid') PT.lv += +d.d; else PT.n += +d.d; clampTarget(); sendPT(); renderParty() } break;
    case 'tab': ui.tab = d.t; document.querySelectorAll('#shopTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === d.t)); shopKey = ''; renderFarm(); break;
    case 'qty': ui.qty = d.q; document.querySelectorAll('#qty button').forEach(b => b.classList.toggle('on', b.dataset.q === d.q)); shopKey = ''; renderFarm(); break;
    case 'buy': farmAct({ t: 'buy', i: +d.i, q: ui.qty === 'max' ? 'max' : +ui.qty }); break;
    case 'upg': farmAct({ t: 'upg', id: d.id }); break;
    case 'lv': farmAct({ t: 'lv' }); break;
    case 'board': go('board'); break;
    case 'base': go('base'); break;
    case 'afterBattle': if (NET.mode !== 'host' || !B || B.end) B = null; out = null; if (inParty()) { ui.prep = 'party'; go('prep') } else go('base'); break;
    case 'prep': if (!inParty()) soloBattle(d.kind || 'stage'); break;
    case 'start': if (isLeader()) partyBattle(); break;
    case 'node': { const r = R.openNode(S, d.id); if (typeof r === 'string') { toast(r); SND.play('no') } else { SND.play('lv'); save(); renderBoard(); sendMe() } break }
    case 'selHero': if (B) { const h = B.heroes.find(x => x.id === d.id), sel = B.heroes.find(x => x.id === ui.sel), s = ui.arm == null || ui.arm === 'atk' || !sel ? null : R.HEROES[sel.ch].skills[ui.arm]; if (s && s.tg === 'ally' && h && !h.down) sendAct(ui.sel, ui.arm, h.id) } break;
    case 'doAct': tryAct(d.a === 'atk' ? 'atk' : +d.a); break;
    case 'endTurn': if (B && B.phase === 'party') { ui.arm = null; if (NET.mode === 'client') NET.link && NET.link.send({ t: 'end' }); else hostBattle({ t: 'end' }, CID) } break;
    case 'auto': if (B) { const on = !(B.auto && B.auto[CID]); if (NET.mode === 'client') NET.link && NET.link.send({ t: 'auto', on }); else hostBattle({ t: 'auto', on }, CID) } break;
    case 'reload': location.reload(); break;
  }
}
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; SND.init(); if (!['doAct', 'buy', 'upg', 'lv', 'selHero'].includes(el.dataset.act)) SND.play('click'); e.stopPropagation(); click(el.dataset.act, el) });
document.addEventListener('change', e => { if (e.target.id === 'nameIn') readName() });
function readName() { const el = $('#nameIn'); if (!el) return; myName = (el.value.trim() || '모험가').slice(0, 10); store.set('gv2_name', myName) }
// 툴팁
const tip = $('#tip');
document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) { tip.style.display = 'none'; return } if (tip.dataset.src !== el.dataset.tip) { tip.dataset.src = el.dataset.tip; tip.innerHTML = el.dataset.tip } tip.style.display = 'block'; const r = $('#stage').getBoundingClientRect(), k = 1920 / r.width; let x = (e.clientX - r.left) * k + 24, y = (e.clientY - r.top) * k - tip.offsetHeight - 16; if (x + tip.offsetWidth > 1900) x = 1900 - tip.offsetWidth; if (y < 10) y = (e.clientY - r.top) * k + 30; tip.style.left = x + 'px'; tip.style.top = y + 'px' });



/* ---------- 전투 진행 (혼자이거나 파티장일 때 이 브라우저가 돌린다) ---------- */
function beginBattle(b) { B = b; out = null; ui.evq = []; ui.sel = null; ui.arm = null; for (const k in disp) delete disp[k]; stepT = 0; turnT = 0 }
function soloBattle(kind) {
  if (kind === 'raid' && !R.raidOpen(S)) return;
  beginBattle(R.startBattle(kind, kind === 'raid' ? S.raid.lv : S.stage + 1, [myInfo()])); go('battle', () => { drain(); flush() });
}
function clampTarget() { if (!PT) return; PT.n = Math.max(1, Math.min(S.stage + 1, PT.n | 0)); PT.lv = Math.max(0, Math.min(S.raid.lv, PT.lv | 0)); if (PT.kind === 'raid' && S.stage < 5) PT.kind = 'stage' }
function partyBattle() {
  if (!isLeader() || (B && !B.end)) return; PT.members[0] = myInfo(); clampTarget();
  beginBattle(R.startBattle(PT.kind, PT.kind === 'raid' ? PT.lv : PT.n, PT.members)); PT.busy = true; sendPT(); go('battle', () => { drain(); flush() });
}
let saveAcc = 0, stepT = 0, turnT = 0, bAcc = 0, meAcc = 0, lastMe = '';
function tick(dt) {
  if (S && scr !== 'title' && !(scr === 'prep' && ui.prep === 'pick')) { if (R.farmTick(S, now(), dt) === 'gold' && scr === 'base') SND.play('weak'); saveAcc += dt; if (saveAcc > 5) { saveAcc = 0; save() } }
  if (inParty()) { meAcc += dt; if (meAcc > 2) { meAcc = 0; sendMe() } }
  if (B && !B.end && NET.mode !== 'client' && !paused) {
    stepT += dt;
    if (B.phase === 'party') {
      const here = h => h.owner && (h.owner === CID || (PT && PT.members.some(m => m.cid === h.owner))), auto = B.heroes.find(h => !h.down && !h.done && h.ap > 0 && (h.merc || !here(h) || B.auto[h.owner]));
      if (auto && stepT > .45) { stepT = 0; if (!R.aiAct(B, auto.id)) auto.done = true; drain(); flush() }
      if (B.heroes.filter(h => !h.merc).length > 1) { turnT += dt; B.left = Math.max(0, 45 - turnT); if (B.left <= 0) B.heroes.forEach(h => h.done = true) } else B.left = null;
      if (!B.end && R.partyDone(B) && stepT > .5) { stepT = 0; turnT = 0; R.beginEnemy(B); drain(); flush() }
    } else if (B.phase === 'enemy' && stepT > .62) { stepT = 0; turnT = 0; R.enemyStep(B); drain(); flush() }
    bAcc += dt; if (bAcc > .5) { bAcc = 0; flush() }
  }
}
function flush() { const ev = ui.evq; ui.evq = []; if (NET.mode === 'host' && B) hostSend({ to: '*', d: { t: 'b', B, ev } }); fx(ev); updateHud(); checkEnd() }
// 전투가 끝나면 각자 자기 저장에 결과를 한 번만 반영한다
function checkEnd() {
  if (!B || !B.end || ui.applied === B.bid) return; ui.applied = B.bid;
  if (!B.heroes.some(h => h.owner === CID)) return;
  out = R.applyBattle(S, B, CID); save(); sendMe(); banner(out.win ? '승리!' : '물러난다…', '', 1300);
  if (isLeader()) { PT.busy = false; PT.members[0] = myInfo(); clampTarget(); sendPT() }
  setTimeout(() => { if (out) go('result') }, 1400);
}

/* ---------- 파티 네트워크 ---------- */
const RELAY = 'wss://augyut-relay.jetsomk22.workers.dev', GAME = 'grove3';
function genCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; return c }
function openLink(url, h) {
  const L = { ws: null, closed: false, tries: 0, send(o) { if (L.ws && L.ws.readyState === 1) { L.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); return true } return false }, close() { L.closed = true; clearInterval(L.ka); try { L.ws && L.ws.close() } catch (e) { } } };
  const goes = () => { let ws; try { ws = new WebSocket(url) } catch (e) { h.onclose({ code: 0 }); return } L.ws = ws; ws.onopen = () => { L.tries = 0 };
    ws.onmessage = e => { if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data) } catch (x) { return } h.onmsg(m) };
    ws.onclose = e => { if (L.closed || L.ws !== ws) return; if (h.onclose(e) === false) { L.close(); return } L.tries++; setTimeout(() => { if (!L.closed) goes() }, Math.min(8000, 400 * 2 ** L.tries)) } };
  L.ka = setInterval(() => L.send('ping'), 20000); goes(); return L;
}

function hostSend(o) { return NET.link ? NET.link.send(o) : false }
function sendPT(to) { if (!isLeader() || !PT) return; hostSend({ to: to || '*', d: { t: 'pt', P: PT } }); if (scr === 'prep' && ui.prep === 'party') renderParty() }
function sendMe() { if (!inParty() || !S) return; const m = myInfo(), k = JSON.stringify(m); if (k === lastMe) return; lastMe = k; if (isLeader()) { PT.members[0] = m; clampTarget(); sendPT() } else NET.link && NET.link.send({ t: 'me', m }) }
function cleanM(m, cid) { m = m || {}; return { cid, name: String(m.name || '친구').slice(0, 10) || '친구', ch: R.HEROES[m.ch] ? m.ch : 'hanato', lv: Math.max(1, Math.min(9999, m.lv | 0)), nodes: (Array.isArray(m.nodes) ? m.nodes : []).filter(x => R.NODE[x]).slice(0, 40), stage: Math.max(0, m.stage | 0), raidLv: Math.max(0, m.raidLv | 0) } }
function partyReset() { NET.mode = 'solo'; NET.link = null; NET.code = null; NET.lost = false; PT = null; lastMe = '' }
function createParty(tries) {
  tries = tries || 0; if (tries > 5) { toast('파티를 만들지 못했어요. 잠시 뒤 다시 해 주세요'); return }
  const code = genCode(); if (!tries) toast('파티를 여는 중…'); let ready = false;
  const link = openLink(`${RELAY}/room/${GAME}/${code}?role=host&cid=${CID}`, {
    onmsg(m) {
      if (m.t === 'taken') { link.close(); createParty(tries + 1); return }
      if (m.t === 'welcome') { const here = new Set(m.clients || []);
        if (!ready) { ready = true; NET.mode = 'host'; NET.code = code; NET.link = link; NET.lost = false; PT = { code, leader: CID, members: [myInfo()], kind: 'stage', n: S.stage + 1, lv: S.raid.lv, busy: false }; toast('파티가 열렸어요. 코드를 친구에게 알려 주세요'); if (scr === 'prep') renderParty() }
        else { NET.lost = false; PT.members = PT.members.filter(p => p.cid === CID || here.has(p.cid)) } sendPT(); return }
      if (m.t === 'from' && typeof m.cid === 'string') { onLeaderData(m.cid, m.d); return }
      if (m.t === 'left') dropMember(m.cid);
    },
    onclose(e) { if (e.code === 4001) return false; if (e.code === 4000) { partyOver('다른 곳에서 이 파티를 다시 열었어요. 이 화면의 파티는 끝났어요.'); return false } if (!ready) { toast('서버에 연결하지 못했어요'); return false } NET.lost = true; return true }
  });
}
function dropMember(cid) { if (!PT) return; const i = PT.members.findIndex(p => p.cid === cid); if (i < 1) return; toast(`${PT.members[i].name}님이 파티를 나갔어요`); PT.members.splice(i, 1); sendPT() }
function onLeaderData(cid, d) {
  if (!d || typeof d !== 'object' || !PT) return; const i = PT.members.findIndex(x => x.cid === cid);
  if (d.t === 'hello' || d.t === 'me') { const m = cleanM(d.m, cid);
    if (i < 0) { if (d.t !== 'hello') return; if (PT.members.length >= 4) { hostSend({ to: cid, d: { t: 'reject', reason: '파티가 가득 찼어요 (최대 4명)' } }); setTimeout(() => hostSend({ kick: cid }), 1200); return } PT.members.push(m); toast(`${m.name}님이 파티에 들어왔어요`); SND.play('wave') } else PT.members[i] = m;
    sendPT(); if (d.t === 'hello' && B && !B.end && B.heroes.some(h => h.owner === cid)) hostSend({ to: cid, d: { t: 'b', B, ev: [] } }); return }
  if (i < 0) return;
  if (d.t === 'act' || d.t === 'end' || d.t === 'auto') hostBattle(d, cid);
  else if (d.t === 'leave') { dropMember(cid); hostSend({ kick: cid }) }
}
function joinParty(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 4) { toast('파티 코드는 4글자예요'); return }
  toast('파티에 들어가는 중…'); let joined = false, rejected = false; ui.joinCode = '';
  const link = openLink(`${RELAY}/room/${GAME}/${code}?role=client&cid=${CID}`, {
    onmsg(m) {
      if (m.t === 'nohost') { if (!joined) toast('그 코드의 파티를 찾을 수 없어요'); return }
      if (m.t === 'joined') { if (!joined) { joined = true; NET.mode = 'client'; NET.code = code; NET.link = link } NET.lost = false; lastMe = JSON.stringify(myInfo()); link.send({ t: 'hello', m: myInfo() }); return }
      if (m.t === 'hostgone') { NET.lost = true; toast('파티장의 연결이 끊겼어요. 돌아오기를 기다리는 중…'); if (scr === 'prep') renderParty(); return }
      if (m.t === 'hostback') { NET.lost = false; link.send({ t: 'hello', m: myInfo() }); return }
      if (m.t === 'pt') { PT = m.P; if (scr === 'prep' && ui.prep === 'party') renderParty() }
      else if (m.t === 'b') { const nb = m.B; if (!nb || !nb.heroes.some(h => h.owner === CID)) return; const fresh = !B || B.bid !== nb.bid; if (fresh) { if (ui.applied === nb.bid) return; beginBattle(nb); go('battle', () => { fx(m.ev || []); updateHud(); checkEnd() }) } else { B = nb; if (scr === 'battle') { fx(m.ev || []); updateHud() } checkEnd() } }
      else if (m.t === 'err') { toast(m.msg); SND.play('no') }
      else if (m.t === 'bye') { rejected = true; partyOver('파티장이 파티를 해산했어요.') }
      else if (m.t === 'reject') { rejected = true; link.close(); toast(m.reason); partyReset(); if (scr === 'prep') renderParty() }
    },
    onclose(e) {
      if (rejected) return false;
      if (e.code === 4000 || e.code === 4002 || e.code === 4004 || e.code === 4001) { if (joined) partyOver(e.code === 4000 ? '다른 곳에서 같은 자리로 접속했어요. 이 화면의 파티는 끝났어요.' : e.code === 4004 ? '파티장이 떠나 파티가 해산됐어요.' : '파티에서 나오게 됐어요.'); return false }
      if (!joined) { toast('서버에 연결하지 못했어요'); return false } NET.lost = true; return true }
  });
}
// 파티가 끝났다. 내 캐릭터와 농장은 그대로다
function partyOver(why) {
  try { NET.link && NET.link.close() } catch (e) { } const inFight = B && !B.end && B.heroes.length > 1; partyReset();
  if (why) msg(`<h2>파티가 끝났어요</h2><p>${why}</p><p>내 캐릭터와 농장은 그대로예요.</p><button class="btn hot disp" data-act="closeOv">알겠어요</button>`);
  if (inFight || scr === 'battle') { B = null; out = null; go('base') } else if (scr === 'prep') renderParty();
}
function leaveParty() { if (!inParty()) return; if (NET.mode === 'client') { try { NET.link.send({ t: 'leave' }) } catch (e) { } } else hostSend({ to: '*', d: { t: 'bye' } }); const l = NET.link; setTimeout(() => { try { l && l.close() } catch (e) { } }, 150); const inFight = B && !B.end; partyReset(); if (inFight) { B = null; go('base') } else if (scr === 'prep') renderParty(); toast('파티에서 나왔어요') }
function leaveAll() { save(); if (inParty()) { if (NET.mode === 'client') { try { NET.link.send({ t: 'leave' }) } catch (e) { } } else hostSend({ to: '*', d: { t: 'bye' } }); const l = NET.link; setTimeout(() => { try { l && l.close() } catch (e) { } }, 150); partyReset() } B = null; out = null; S = null; slot = -1; go('title') }

/* ---------- 창 크기·다른 탭 ---------- */
function fit() { const w = innerWidth, h = innerHeight, k = Math.min(w / 1920, h / 1080), st = $('#stage'); st.style.transform = `translate(${-960 * k}px,${-540 * k}px) scale(${k})`; $('#pcOnly').style.display = (w < 900 || h > w) ? 'flex' : 'none' }
addEventListener('resize', fit); fit();
$('#stage').addEventListener('scroll', e => { e.target.scrollTop = 0; e.target.scrollLeft = 0 });
addEventListener('scroll', () => scrollTo(0, 0));
let bc = null; try { bc = new BroadcastChannel('grove2-tab') } catch (e) { }
const TAB = Math.random().toString(36).slice(2);
if (bc) { bc.onmessage = e => { const m = e.data || {}; if (m.tab === TAB || m.t !== 'hi' || dormant) return; save(); dormant = true; try { NET.link && NET.link.close() } catch (x) { } msg('<h2>다른 탭에서 열렸어요</h2><p>같은 저장을 두 곳에서 쓰면 기록이 엉킬 수 있어 이 탭은 쉬어요.</p><button class="btn hot disp" data-act="reload">여기서 계속하기</button>') }; bc.postMessage({ t: 'hi', tab: TAB }) }
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save() });


/* ---------- 돌리기 ---------- */
let farmAcc = 0;
function frame(t) {
  const dt = Math.min(.25, (t - lastT) / 1000); lastT = t;
  if (!dormant) tick(dt);
  if (scr === 'title') drawTitle(t); else if (scr === 'battle') drawBattle(t, dt); else if (scr === 'base') { ctx.save(); if (shake > 0 && SET.shake) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake = Math.max(0, shake - dt * 60) } drawFarm(t, dt); ctx.restore() } else ctx.clearRect(0, 0, 1920, 1080);
  if (scr === 'base') { farmAcc += dt; if (farmAcc > .12) { farmAcc = 0; renderFarm() } }
  tickTally(); requestAnimationFrame(frame);
}
show('title'); requestAnimationFrame(frame);
{ const room = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (room.length === 4) { ui.joinCode = room; $('#slots').classList.remove('hidden'); toast('캐릭터를 고르면 파티 ' + room + '에 참가할 수 있어요') } }
