/* 덩굴 너머 · 화면·소리·네트워크 (M1) */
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
const FOE_H = { ghost: 190, willow: 260, spider: 190, knot: 450 };
const HERO_Y = [846, 874, 840, 870];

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
let myName = (store.get('gv2_name') || '').slice(0, 10) || '원정대원';
let S = null, slot = -1, scr = 'title', B = null, out = null, owners = {}, paused = false, dormant = false;
let RS = null;                                 // 손님일 때 방장이 보내 준 상태
const NET = { mode: 'solo', link: null, code: null, lost: false, players: [] };
const ui = { pick: -1, bsel: null, evq: [], voteMax: 20, tally: null };
const isClient = () => NET.mode === 'client';
const cur = () => isClient() ? (RS && RS.S) : S;
const slotKey = i => 'gv2_slot_' + i;
function save() { if (!S || slot < 0 || dormant || isClient()) return; S.saved = now(); store.set(slotKey(slot), JSON.stringify(S)); store.set('gv2_last', String(slot)) }
function readSlot(i) { try { const g = JSON.parse(store.get(slotKey(i)) || 'null'); return g && typeof g === 'object' ? g : null } catch (e) { return null } }
const myHero = () => { for (const h in owners) if (owners[h] === CID) return h; return null };

/* ---------- 알림 ---------- */
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400) }
let banT;
function banner(big, small, ms) { const b = $('#banner'); b.querySelector('b').textContent = big; const s = b.querySelector('span'); s.textContent = small || ''; s.classList.toggle('hidden', !small); b.classList.add('show'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('show'), ms || 1500) }
function msg(html) { $('#msgSheet').innerHTML = html; openOv('msg') }
function openOv(id) { document.querySelectorAll('.ov').forEach(o => o.classList.toggle('on', o.id === 'ov-' + id)); paused = NET.mode === 'solo' && !!id }
function ovOpen() { return !!document.querySelector('.ov.on') }

/* ---------- 화면 전환 ---------- */
function show(name) {
  scr = name;
  document.querySelectorAll('.scr').forEach(s => { if (s.id !== 'vote') s.classList.toggle('on', s.id === 's-' + name) });
  $('#vote').classList.remove('on');
  if (name === 'title') renderTitle(); if (name === 'base') renderBase(true); if (name === 'prep') renderPrep(); if (name === 'battle') renderHudFrame(); if (name === 'result') renderResult(); if (name === 'board') renderBoard();
}
function go(name, cb) {
  const f = $('#fade'); f.classList.add('on');
  setTimeout(() => { if (cb) cb(); show(name); if (NET.mode === 'host') sendState(); requestAnimationFrame(() => f.classList.remove('on')) }, 230);
}

/* ---------- 타이틀 ---------- */
function slotSummary(g) { if (!g) return '<h3>빈 자리</h3><p>새 원정대를 꾸립니다</p>'; const lv = Object.values(g.heroes || {}).reduce((m, h) => Math.max(m, h.lv), 1); return `<h3>원정대</h3><p>최고 ${(g.best ? g.best.sec : 0) + 1}구간 ${(g.best ? g.best.wave : 0) + 1}웨이브</p><p>영웅 최고 Lv ${lv}</p><p>원정 ${g.stats ? g.stats.runs : 0}회 · 보스 ${g.stats ? g.stats.bosses : 0}</p><p>${ICON.coin}${fmt(g.coins || 0)}</p>` }
function renderTitle() {
  const last = store.get('gv2_last'); $('#tContinue').disabled = !(last !== null && readSlot(+last));
  $('#slots').innerHTML = [0, 1, 2].map(i => { const g = readSlot(i); return `<button class="slot paper btn" style="display:block" data-act="slot" data-i="${i}"><div style="font:700 18px var(--label);color:var(--muted)">저장 ${i + 1}</div>${slotSummary(g)}${g ? `<span class="del" data-act="delSlot" data-i="${i}">지우기</span>` : ''}</button>` }).join('');
  $('#nameIn').value = myName;
}
function loadSlot(i) {
  slot = i; const g = readSlot(i), t = now();
  S = g ? R.fix(g, t) : R.fresh(t);
  const off = g ? R.offline(S, t) : null; S.saved = t; owners = {}; NET.players = [{ cid: CID, name: myName }];
  save();
  go('base', () => { if (off) setTimeout(() => msg(`<h2>다녀오셨어요</h2><p>자리를 비운 ${dur(off.sec)} 동안 본부가 재료를 모아 두었어요.</p><p style="font:700 30px var(--label)">${ICON.coin}+${fmt(off.coins)}　${ICON.thread}+${fmt(off.thread)}</p><p style="font-size:18px;color:var(--muted)">쉬는 동안에는 평소의 절반 속도로 모여요 (최대 8시간)</p><button class="btn hot disp" data-act="closeOv">좋아요</button>`), 400) });
}
function dur(s) { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}시간 ${m}분` : `${m}분` }

/* ---------- 본부 ---------- */
const BLD_POS = { lantern: [130, 610, '#b98552'], market: [450, 650, '#d9a440'], loom: [1150, 650, '#c8a0b0'] };
function renderBase(full) {
  const g = cur(); if (!g) return; const ro = isClient();
  if (full) {
    let p = ''; for (let i = 0; i < 16; i++) p += `<div class="pine" style="position:absolute;left:${i * 128 - 60 + (i % 2) * 40}px;top:${310 - (i % 3) * 20}px;--w:${86 + (i % 3) * 10}px;--h:${230 + (i % 3) * 20}px;--c:${i % 2 ? '#9cb183' : '#7d9667'}"></div>`;
    $('#basePines').innerHTML = p;
    $('#blds').innerHTML = Object.keys(R.BUILDINGS).map(id => { const [x, y, c] = BLD_POS[id]; return `<button class="bld" id="b-${id}" data-act="bsel" data-id="${id}" style="position:absolute;left:${x}px;top:${y}px;--bc:${c}"><div class="roof"></div><div class="body"></div><div class="lot">짓기</div><div class="plate paper thin"><b></b><span></span></div></button>` }).join('')
      + `<div class="bld locked" style="position:absolute;left:1470px;top:610px"><div class="lot">준비 중</div><div class="plate paper thin"><b>산장</b><span>다음 판에서 열려요</span></div></div>`;
    ui.bsel = null;
  }
  const rate = R.idleRates(g);
  $('#baseRes').innerHTML = `<span>${ICON.coin}<b>${fmt(Math.floor(g.coins))}</b>${rate.coins ? `<span class="rate">초당 ${fmt(rate.coins)}</span>` : ''}</span><span>${ICON.thread}<b>${fmt(Math.floor(g.thread))}</b>${rate.thread ? `<span class="rate">초당 ${fmt(rate.thread)}</span>` : ''}</span><span style="color:var(--accent)">${ICON.medal}<b>${g.medals}</b></span><span style="color:var(--muted);font-size:20px">최고 ${g.best.sec + 1}구간 ${g.best.wave + 1}웨이브</span>`;
  let any = false;
  for (const id in R.BUILDINGS) {
    const el = document.getElementById('b-' + id); if (!el) continue; const lv = g.build[id], c = R.buildCost(id, lv), can = !ro && lv < R.BUILD_MAX && g.coins >= c.coins && g.thread >= c.thread;
    el.querySelector('.roof').classList.toggle('hidden', !lv); el.querySelector('.body').classList.toggle('hidden', !lv); el.querySelector('.lot').classList.toggle('hidden', !!lv);
    el.querySelector('b').textContent = R.BUILDINGS[id].name + (lv ? ` Lv ${lv}` : ''); el.querySelector('span').textContent = lv ? R.BUILDINGS[id].eff(lv) : '아직 짓지 않았어요';
    el.classList.toggle('can', can); el.classList.toggle('sel', ui.bsel === id); any = any || can;
  }
  const P = $('#bPanel'); P.classList.toggle('hidden', !ui.bsel);
  if (ui.bsel) { const id = ui.bsel, b = R.BUILDINGS[id], lv = g.build[id], c = R.buildCost(id, lv), can = g.coins >= c.coins && g.thread >= c.thread;
    const key = id + lv + can + ro; if (P.dataset.k !== key) { P.dataset.k = key;
      P.innerHTML = `<h3>${b.name}${lv ? ` Lv ${lv}` : ''}</h3><p>${lv ? '지금: ' + b.eff(lv) + '<br>' : ''}${lv < R.BUILD_MAX ? '다음: ' + b.eff(lv + 1) : '끝까지 올렸어요'}</p>${lv < R.BUILD_MAX ? `<p class="cost">${ICON.coin}${fmt(c.coins)}${c.thread ? `　${ICON.thread}${fmt(c.thread)}` : ''}</p>${ro ? '' : `<button class="btn ${can ? 'hot' : 'ink'} disp" data-act="build" data-id="${id}" ${can ? '' : 'disabled'}>${lv ? '강화하기' : '짓기'}</button>`}` : ''}` } }
  $('#roomTag').classList.toggle('hidden', NET.mode === 'solo');
  if (NET.mode !== 'solo') $('#roomTag').innerHTML = `<span>방 코드</span><span class="code">${esc(NET.code || '')}</span><span>${(isClient() ? RS.players : NET.players).map(p => esc(p.name)).join(' · ')}</span>${NET.lost ? '<span style="color:var(--accent)">다시 연결하는 중…</span>' : ''}`;
  $('#baseRo').classList.toggle('hidden', !ro); $('#goBtn').classList.toggle('hidden', ro); $('#coopBtn').classList.toggle('hidden', NET.mode !== 'solo');
  let hint = '';
  if (!ro) { if (!g.stats.runs) hint = '아래의 원정 출발을 눌러 첫 원정을 떠나 보세요'; else if (any && g.build.lantern + g.build.market + g.build.loom === 0) hint = '반짝이는 건물 터를 눌러 첫 건물을 지어 보세요'; else if (g.medals > 0 && !g.nodes.length) hint = '원정 훈장을 얻었어요. 성장 계획판에서 써 보세요' }
  $('#baseHint').textContent = hint; $('#baseHint').classList.toggle('hidden', !hint || !!ui.bsel);
}

/* ---------- 원정 준비 ---------- */
const SLOT_POS = [[60, 40], [60, 340], [440, 40], [440, 340]];
function ownerName(h) { const c = owners[h]; if (!c) return null; const p = (isClient() ? RS.players : NET.players).find(p => p.cid === c); return c === CID ? '나' : p ? p.name : '친구' }
function renderPrep() {
  const g = cur(); if (!g) return; const ro = isClient();
  $('#form').innerHTML = `<div class="rowLab" style="position:absolute;left:60px;top:0">뒷줄 (안전)</div><div class="rowLab" style="position:absolute;left:440px;top:0">앞줄 (적과 맞붙음)</div><div class="disp" style="position:absolute;left:720px;top:290px;font-size:34px;color:var(--accent)">적 ▶</div>`
    + g.party.map((h, i) => { const H = R.HEROES[h], on = ownerName(h); return `<button class="fslot paper btn ${ui.pick === i ? 'pick' : ''}" data-act="pickSlot" data-i="${i}" style="position:absolute;left:${SLOT_POS[i][0]}px;top:${SLOT_POS[i][1] + 34}px;display:block"><img src="${FACE(h)}" alt=""><b>${H.name}</b><span>${H.cls} · Lv ${g.heroes[h].lv}</span><span class="own ${on ? '' : 'ai'}">${on ? esc(on) : 'AI'}</span></button>` }).join('');
  $('#roster').innerHTML = R.HERO_IDS.map(h => { const H = R.HEROES[h], inP = g.party.includes(h), mine = owners[h] === CID, taken = owners[h] && !mine;
    return `<div class="hcard paper thin ${inP ? 'inParty' : ''}" data-act="pickHero" data-id="${h}" data-tip="${esc(`<b>${H.name} · ${H.cls}</b>${H.skills.map((s, k) => `<em>${k + 1} ${s.name}</em> ${s.desc}`).join('<br>')}`)}"><img src="${FACE(h)}" alt=""><div><b>${H.name}</b><span class="cls">${H.cls} · ${H.role} · ${H.row === 'front' ? '앞줄' : '뒷줄'} 추천</span><p>Lv ${g.heroes[h].lv} · ${H.skills.map(s => s.name).join(' · ')}</p></div>${inP ? `<button class="btn ${mine ? 'hot' : 'ink'} disp mine" data-act="claim" data-id="${h}" ${taken ? 'disabled' : ''}>${mine ? '내 영웅' : taken ? esc(ownerName(h)) : '내가 맡기'}</button>` : '<span style="font-size:17px;color:var(--muted);text-align:center">대기 중</span>'}</div>` }).join('');
  $('#startBtn').classList.toggle('hidden', ro); $('#backBtn').classList.toggle('hidden', ro);
  $('#prepNote').innerHTML = ro ? '방장이 대형을 짜고 있어요. 맡고 싶은 영웅의 <b>내가 맡기</b>를 누르세요. 아무도 맡지 않은 영웅은 AI가 움직입니다.' : `랜턴 ${R.lanternMax(g)}초 · 맡은 영웅의 스킬은 <b>1 2 3</b> 키로 씁니다. 맡지 않은 영웅은 AI가 움직입니다.`;
}

/* ---------- 전투 HUD ---------- */
let hudHero = null;
function renderHudFrame() {
  let t = ''; for (let i = 0; i < R.WAVES.length; i++) t += `<div class="pip ${i === R.REST_AFTER ? 'rest' : ''}" data-i="${i}" style="left:${24 + i * 64}px"></div>`;
  $('#hTrack').innerHTML = t + '<div class="bossPip">보스</div>'; hudHero = null; updateHud();
}
function updateHud() {
  if (!B) return;
  $('#lanBar i').style.width = Math.max(0, B.lantern / B.lmax * 100) + '%'; $('#lanBar').classList.toggle('low', B.lantern < 15);
  $('#lanTxt').textContent = `${Math.ceil(B.lantern)}초 남음`;
  document.querySelectorAll('#hTrack .pip').forEach(p => { const i = +p.dataset.i; p.classList.toggle('done', i < B.wave || B.phase === 'boss' || B.phase === 'fork'); p.classList.toggle('now', i === B.wave && (B.phase === 'fight' || B.phase === 'rest')) });
  $('#hTrack .bossPip').classList.toggle('now', B.phase === 'boss');
  $('#hSec').textContent = `덩굴 오솔길 · ${B.sec + 1}구간`; $('#multTxt').textContent = '×' + B.mult.toFixed(1);
  $('#retBtn').classList.toggle('hidden', isClient()); $('#retBtn').disabled = B.phase !== 'fight';
  $('#hSup').innerHTML = Object.keys(B.sup).map(id => `<span>${R.SUP[id].name}</span>`).join('');
  const me = myHero() || (NET.mode === 'solo' ? null : null), h = B.heroes.find(x => x.id === me);
  if (hudHero !== (me || 'none')) {
    hudHero = me || 'none';
    if (h) { const H = R.HEROES[me]; $('#myFace').src = FACE(me); $('#myName').textContent = `${H.name} Lv ${h.lv}`; $('#myCls').textContent = `${H.cls} · ${h.slot >= 2 ? '앞줄' : '뒷줄'}`;
      $('#skills').innerHTML = H.skills.map((s, k) => `<button class="sk paper thin" data-act="skill" data-k="${k}" data-tip="${esc(`<b>${s.name}</b>${s.desc}<br><em>다시 쓰기까지 ${s.cd}초</em>`)}">${glyph(s.id)}<span class="nm">${s.name}</span><span class="key">${k + 1}</span><span class="cdm hidden"></span></button>`).join('') + `<div class="sk paper thin lock" data-tip="${esc('<b>갈래 스킬</b>영웅 Lv 5의 갈래 선택은 다음 판에서 열려요')}">${glyph('x')}<span class="nm">갈래</span><span class="key">4</span></div>` }
    else { $('#myFace').src = FACE(B.heroes[3].id); $('#myName').textContent = '구경하는 중'; $('#myCls').textContent = '맡은 영웅이 없어요. 손길로 도와주세요'; $('#skills').innerHTML = '' }
  }
  if (h) { $('#myHp i').style.width = (h.hp / h.mhp * 100) + '%'; $('#myState').textContent = h.down ? `쓰러짐 · ${Math.ceil(h.down)}초 뒤 일어남` : h.bound ? '덩굴에 묶임! 덩굴을 눌러 끊으세요' : h.slow > 0 ? '그물에 걸려 느려짐' : '';
    document.querySelectorAll('#skills .sk[data-k]').forEach(b => { const k = +b.dataset.k, cd = h.cd[k], m = b.querySelector('.cdm'); m.classList.toggle('hidden', cd <= 0 && !h.down && !h.bound); m.textContent = cd > 0 ? Math.ceil(cd) : ''; b.classList.toggle('ready', cd <= 0 && !h.down && !h.bound) }) }
  else { $('#myHp i').style.width = '0%'; $('#myState').textContent = '' }
  $('#mates').innerHTML = B.heroes.filter(x => x.id !== me).slice(0, 4).map(x => `<div class="mate ${x.down ? 'down' : ''}"><img src="${FACE(x.id)}" alt=""><div class="bar"><i style="width:${x.hp / x.mhp * 100}%"></i></div><span>${esc(ownerName(x.id) || 'AI')}</span></div>`).join('');
  $('#hLoot').innerHTML = `${ICON.coin}${fmt(Math.floor(B.loot.coins + B.sloot.coins))}<br>${ICON.thread}${fmt(Math.floor(B.loot.thread + B.sloot.thread))}<br><span style="color:var(--accent)">${ICON.medal}${B.loot.medals}</span>`;
  // 투표
  const V = $('#vote'), v = B.vote; V.classList.toggle('on', !!v && scr === 'battle');
  if (v) {
    const key = v.kind + v.opts.join() + JSON.stringify(v.votes);
    if (V.dataset.k !== key) { V.dataset.k = key; const n = v.opts.map(() => 0); for (const c in v.votes) n[v.votes[c]]++; const mine = v.votes[CID];
      const multi = NET.mode !== 'solo';
      if (v.kind === 'rest') { ui.voteMax = 20; $('#voteTitle').textContent = '야영 쉼터'; $('#voteSub').textContent = '보급 하나를 고르세요. 이번 원정 동안 이어집니다';
        $('#voteOpts').innerHTML = v.opts.map((id, i) => `<button class="vcard paper ${mine === i ? 'mine' : ''}" data-act="vote" data-i="${i}">${glyph(id)}<b>${R.SUP[id].name}</b><p>${R.SUP[id].desc}</p>${multi ? `<span class="votes">${n[i] ? n[i] + '표' : ''}</span>` : ''}</button>`).join('') }
      else { ui.voteMax = 15; $('#voteTitle').textContent = '갈림길'; $('#voteSub').textContent = `이번 구간에서 주운 것: 엽전 ${fmt(B.sloot.coins)} · 랜턴 ${Math.ceil(B.lantern)}초`;
        const D = [['ret', '귀환', '주운 것을 모두 가지고 본부로 돌아갑니다'], ['boss', '보스 도전', '옹이 거인과 싸웁니다. 이기면 훈장과 보상 배율 +0.2. 랜턴이 꺼지면 이번 구간 전리품의 절반을 잃습니다']];
        $('#voteOpts').innerHTML = D.map(([ic, nm, ds], i) => `<button class="vcard big paper ${mine === i ? 'mine' : ''}" data-act="vote" data-i="${i}">${glyph(ic)}<b>${nm}</b><p>${ds}</p>${multi ? `<span class="votes">${n[i] ? n[i] + '표' : ''}</span>` : ''}</button>`).join('') } }
    $('#voteTime i').style.width = Math.max(0, v.left / ui.voteMax * 100) + '%';
  } else V.dataset.k = '';
}

/* ---------- 결산 ---------- */
const WHY = { return: '무사히 돌아왔어요', lantern: '랜턴이 다 타서 돌아왔어요', wipe: '모두 쓰러져서 업혀 돌아왔어요', bossfail: '보스에게 밀려 돌아왔어요' };
function renderResult() {
  const o = isClient() ? RS.out : out; if (!o) return;
  $('#resPaper').innerHTML = `<h2>원정 결산</h2>${o.record ? '<div id="resStamp" class="slap">새 기록!</div>' : ''}<div id="resWhy">${WHY[o.why]}${o.lost ? ` · 이번 구간 전리품의 절반(엽전 ${fmt(o.lost)})을 잃었어요` : ''} · ${o.sec + 1}구간 ${Math.min(o.wave + 1, 10)}웨이브 · ${dur2(o.time)}</div>
    <div class="tally"><span>${ICON.coin}엽전</span><b data-v="${o.coins}">0</b></div><div class="tally"><span>${ICON.thread}실타래</span><b data-v="${o.thread}">0</b></div>
    <div class="tally ${o.medals ? 'gold' : ''}"><span>${ICON.medal}원정 훈장</span><b data-v="${o.medals}">0</b></div><div class="tally"><span>물리친 적</span><b data-v="${o.kills}">0</b></div>
    <div id="resUps">${o.ups.map(u => `<div class="up slap"><img src="${FACE(u.id)}" alt="">${R.HEROES[u.id].name}<em>Lv ${u.from} → ${u.lv}</em></div>`).join('') || '<span style="font-size:20px;color:var(--muted)">이번에는 레벨이 오른 영웅이 없어요</span>'}</div>
    ${isClient() ? '<div style="position:absolute;left:0;right:0;bottom:70px;text-align:center;font:700 24px var(--label);color:var(--muted)">방장이 본부로 돌아가기를 기다리는 중…</div>' : '<button class="btn hot disp" id="resBtn" data-act="base">본부로</button>'}`;
  ui.tally = { t0: performance.now() }; if (o.ups.length) setTimeout(() => SND.play('lv'), 900);
}
function dur2(s) { return `${Math.floor(s / 60)}분 ${s % 60}초` }
function tickTally() { if (!ui.tally || scr !== 'result') return; const p = Math.min(1, (performance.now() - ui.tally.t0) / 1100); document.querySelectorAll('.tally b').forEach(b => { b.textContent = fmt(Math.round(+b.dataset.v * (1 - (1 - p) ** 3))) }); if (p < 1) SND.play('tally', 60); else ui.tally = null }

/* ---------- 계획판 ---------- */
function renderBoard() {
  const g = cur(); if (!g) return; const ro = isClient();
  let h = R.NODE_COLS.map((c, i) => `<div class="colLab disp" style="position:absolute;left:${140 + i * 300}px">${c}</div>`).join('');
  h += R.NODES.map(n => { const done = R.has(g, n.id), open = R.nodeOpen(g, n.id), x = 150 + n.col * 300, y = 760 - n.row * 220;
    return (n.row ? `<div style="position:absolute;left:${x + 118}px;top:${y + 150}px;width:4px;height:70px;background:${R.has(g, n.id) ? 'var(--accent)' : 'var(--muted)'}"></div>` : '')
      + `<button class="note ${done ? 'done' : open ? 'open' : 'lockd'}" style="position:absolute;left:${x}px;top:${y}px" data-act="node" data-id="${n.id}" ${!open || ro ? 'disabled' : ''}><b>${n.name}</b><span>${done ? '열었어요' : `${ICON.medal}${n.cost}`}</span></button>` }).join('');
  $('#brdNodes').innerHTML = h;
  const rate = R.idleRates(g);
  $('#brdSide').innerHTML = `<h3>원정 훈장</h3><div id="brdMedal">${ICON.medal}${g.medals}</div><p style="font-size:19px;color:var(--muted);line-height:1.5">보스를 물리칠 때마다 훈장을 하나 얻어요. 아래 쪽지부터 차례로 열 수 있어요.</p>
    <h3 style="margin-top:26px">지금 능력치</h3><dl><dt>랜턴</dt><dd>${R.lanternMax(g)}초</dd><dt>손길 피해</dt><dd>+${R.has(g, 'a1') ? 20 : 0}%</dd><dt>치명타</dt><dd>${R.has(g, 'a2') ? 11 : 5}%</dd><dt>스킬 피해</dt><dd>+${R.has(g, 'a3') ? 30 : 0}%</dd><dt>영웅 체력</dt><dd>+${R.has(g, 's2') ? 20 : 0}%</dd><dt>엽전 수입</dt><dd>+${R.has(g, 'g1') ? 25 : 0}%</dd><dt>초당 엽전</dt><dd>${fmt(rate.coins)}</dd><dt>초당 실타래</dt><dd>${fmt(rate.thread)}</dd><dt>연 쪽지</dt><dd>${g.nodes.length} / ${R.NODES.length}</dd></dl>`;
  $('#brdBack').classList.toggle('hidden', ro);
}

/* ---------- 캔버스 ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
const BG = {};
function bgForest(key, night) {
  if (BG[key]) return BG[key]; const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, night ? '#13261b' : '#1f3a2a'); g.addColorStop(1, '#2b4a36'); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
  const pines = (y, col, n, h, off) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const px = i * (1920 / (n - 1)) - 40 + (i % 2) * 46 + off, hh = h * (0.85 + ((i * 37) % 10) / 30); x.beginPath(); x.moveTo(px, y - hh); x.lineTo(px + hh * .4, y); x.lineTo(px - hh * .4, y); x.fill() } };
  pines(600, '#152b1f', 13, 340, 0); pines(660, '#183020', 15, 250, 60);
  x.fillStyle = '#2d5538'; x.fillRect(0, 640, 1920, 440);
  x.fillStyle = '#376544'; [[120, 700, 420, 56], [1080, 770, 520, 64], [640, 830, 300, 40], [1500, 690, 300, 40]].forEach(r => x.fillRect(...r));
  x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, 886, 1920, 20);
  if (key === 'battle') { x.fillStyle = '#3e6a2e'; x.beginPath(); [[1780, 300], [1830, 420], [1790, 520], [1850, 640], [1800, 760], [1840, 900], [1920, 900], [1920, 300]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill() }
  return BG[key] = c;
}
const disp = {}, hanim = {}; let parts = [], nums = [], shake = 0, lastT = performance.now();
function hx(h) { return R.SLOT_X[h.slot] } function hy(h) { return HERO_Y[h.slot] }
function foeBase(e) { return 842 + (e.y || 0) * 16 }
function drawImg(im, cx, by, h, flip, alpha) { if (!im.complete || !im.naturalWidth) return 0; const w = h * im.naturalWidth / im.naturalHeight; ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.translate(cx, by); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); return w }
function bar(x, y, w, h, p, col) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, p)), h) }
function label(t, x, y, size, col, stroke) { ctx.font = `${size}px "Black Han Sans","Noto Sans KR",sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = '#2b2118'; ctx.strokeText(t, x, y) } ctx.fillStyle = col; ctx.fillText(t, x, y) }
function drawTitle(t) { ctx.drawImage(bgForest('title', true), 0, 0); const im = pic(FULL('hanato')); drawImg(im, 1500 + Math.sin(t / 900) * 6, 1040 + Math.sin(t / 700) * 8, 860); drawImg(pic(FULL('luna')), 1160, 1060 + Math.sin(t / 800 + 1) * 8, 560, false, .95) }
function drawBattle(t, dt) {
  ctx.save(); if (shake > 0 && SET.shake) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake = Math.max(0, shake - dt * 60) } else shake = 0;
  ctx.drawImage(bgForest('battle'), 0, 0);
  if (!B) { ctx.restore(); return }
  const me = myHero();
  // 영웅
  B.heroes.slice().sort((a, b) => hy(a) - hy(b)).forEach(h => {
    const a = hanim[h.id] || (hanim[h.id] = { lunge: 0, flash: 0 }); a.lunge *= Math.pow(.002, dt); a.flash = Math.max(0, a.flash - dt * 4);
    const x = hx(h) + a.lunge + (a.flash > 0 ? (Math.random() - .5) * 8 : 0), y = hy(h), H = HERO_H[h.id], bob = h.down ? 0 : Math.sin(t / 420 + h.slot) * 5;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(hx(h), y + 6, 90, 16, 0, 0, 7); ctx.fill();
    if (h.down) { ctx.save(); ctx.translate(x, y); ctx.rotate(-1.2); ctx.filter = 'grayscale(1) brightness(.7)'; drawImg(pic(FULL(h.id)), 0, 40, H * .9); ctx.restore(); ctx.filter = 'none' }
    else { if (a.flash > 0) ctx.filter = 'brightness(1.8) saturate(.6)'; drawImg(pic(FULL(h.id)), x, y + bob, H); ctx.filter = 'none' }
    const top = y - H - 26;
    bar(hx(h) - 70, top, 140, 12, h.hp / h.mhp, '#e0583a'); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.strokeRect(hx(h) - 70, top, 140, 12);
    if (h.id === me) { ctx.fillStyle = '#e8b03a'; ctx.beginPath(); ctx.moveTo(hx(h) - 14, top - 26); ctx.lineTo(hx(h) + 14, top - 26); ctx.lineTo(hx(h), top - 8); ctx.fill() }
    let bx = hx(h) - 70; [['taunt', '#8a5c3a'], ['endure', '#3f6f45'], ['duel', '#e8b03a'], ['dance', '#6b4fa0'], ['moon', '#9ab8ff']].forEach(([k, c]) => { if (h.buf[k] > B.t) { ctx.fillStyle = c; ctx.fillRect(bx, top + 16, 16, 16); ctx.strokeRect(bx, top + 16, 16, 16); bx += 20 } });
    if (h.slow > 0 && !h.down) { ctx.fillStyle = 'rgba(230,240,230,.55)'; ctx.beginPath(); ctx.ellipse(x, y - H * .45, 80, 60, 0, 0, 7); ctx.fill() }
  });
  // 적
  B.foes.slice().sort((a, b) => foeBase(a) - foeBase(b)).forEach(e => {
    const d = disp[e.id] || (disp[e.id] = { x: e.x, flash: 0, lunge: 0 }); d.x += (e.x - d.x) * Math.min(1, dt * 12); d.flash = Math.max(0, d.flash - dt * 5); d.lunge *= Math.pow(.002, dt);
    const F = R.FOES[e.type], H = FOE_H[e.type], y = foeBase(e) + (F.boss ? 24 : 0), x = d.x - d.lunge, bob = e.stun > 0 ? 0 : Math.sin(t / 380 + e.id) * 4;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 4, H * .32, 14, 0, 0, 7); ctx.fill();
    if (d.flash > 0) ctx.filter = 'brightness(2.2)'; else if (e.slow > 0) ctx.filter = 'saturate(.5) brightness(.85) hue-rotate(60deg)';
    const w = drawImg(pic(FULL(e.type)), x + (d.flash > 0 ? 6 : 0), y + bob, H * (1 - d.flash * .05), true); ctx.filter = 'none';
    d.w = w || H; d.h = H; d.y = y;
    if (F.boss) {
      if (e.shield > 0) { ctx.fillStyle = '#8a5c3a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x - w * .5 - 40, y - H * .72, 70, H * .6, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b98552'; ctx.fillRect(x - w * .5 - 22, y - H * .6, 34, H * .36); label('나무 방패', x, y - H - 62, 26, '#cdbf9f', 6) }
      else { const p = .5 + Math.sin(t / 90) * .5; ctx.strokeStyle = `rgba(242,200,75,${.5 + p * .5})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y - H * .5, 90 + p * 16, 0, 7); ctx.stroke(); label('약점! 지금 누르세요', x, y - H - 62, 34, '#f2c84b', 8) }
    }
    const top = y - H - (F.boss ? 46 : 22), bw = F.boss ? 360 : 130;
    bar(x - bw / 2, top, bw, F.boss ? 20 : 12, e.hp / e.mhp, '#86c766'); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3; ctx.strokeRect(x - bw / 2, top, bw, F.boss ? 20 : 12);
    if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = t / 200 + i * 2.1; ctx.fillStyle = '#f2c84b'; ctx.fillRect(x + Math.cos(a) * 40 - 6, top - 26 + Math.sin(a) * 8, 12, 12) }
    if (F.vine && e.sp < 1.5 && e.x <= e.stop) label('덩굴!', x, top - 14, 26, '#86c766', 6);
  });
  for (const k in disp) if (!B.foes.some(e => e.id == k)) delete disp[k];
  // 덩굴·그물
  B.objs.forEach(o => {
    const h = B.heroes.find(x => x.id === o.hero); if (!h) return;
    if (o.kind === 'vine') { const x = hx(h), y = hy(h), H = HERO_H[h.id]; ctx.strokeStyle = '#3e6a2e'; ctx.lineWidth = 16; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y - H * (.25 + i * .22), 86 - i * 6, 22, Math.sin(t / 300 + i) * .12, 0, 7); ctx.stroke() }
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < o.hp ? '#86c766' : 'rgba(0,0,0,.4)'; ctx.fillRect(x - 42 + i * 30, y - H - 76, 24, 24) } label('눌러서 끊기', x, y - H - 88, 26, '#fff', 6); o._x = x; o._y = y - H * .5; o._r = 130 }
    else { const p = 1 - o.life / o.max, x = o.x0 + (hx(h) - o.x0) * p, y = 560 - Math.sin(p * Math.PI) * 170 + (hy(h) - HERO_H[h.id] * .5 - 560) * p; ctx.fillStyle = '#e6f0d8'; ctx.strokeStyle = '#3e6a2e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(i * .8 + t / 150) * 34, y + Math.sin(i * .8 + t / 150) * 34); ctx.stroke() } o._x = x; o._y = y; o._r = 75 }
  });
  // 입자·숫자
  parts = parts.filter(p => (p.life -= dt) > 0); parts.forEach(p => { if (p.to) { const k = 1 - p.life / p.max, e = k * k; p.x = p.sx + (p.to[0] - p.sx) * e; p.y = p.sy + (p.to[1] - p.sy) * e - Math.sin(k * Math.PI) * 160 } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt } ctx.globalAlpha = Math.min(1, p.life * 3); ctx.fillStyle = p.c; if (p.coin) { ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#2b2118'; ctx.fillRect(p.x - 4, p.y - 4, 8, 8) } else ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s) }); ctx.globalAlpha = 1;
  nums = nums.filter(n => (n.life -= dt) > 0); nums.forEach(n => { const k = 1 - n.life / n.max; ctx.globalAlpha = Math.min(1, n.life * 3); const s = n.size * (k < .12 ? .6 + k * 4 : 1.08 - k * .1); ctx.save(); ctx.translate(n.x, n.y - k * 80); ctx.rotate(n.rot); if (n.d20) { ctx.fillStyle = '#e8b03a'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + k * 6; ctx.lineTo(-s * .9 + Math.cos(a) * 24, -s * .4 + Math.sin(a) * 24) } ctx.closePath(); ctx.fill(); ctx.stroke(); label('20', -s * .9, -s * .4 + 9, 22, '#2b2118') } label(n.t, 0, 0, s, n.c, Math.max(5, s * .16)); ctx.restore() }); ctx.globalAlpha = 1;
  ctx.restore();
}
function puff(x, y, n, cols) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 500, vy: -200 - Math.random() * 400, life: .5 + Math.random() * .3, c: cols[i % cols.length], s: 8 + Math.random() * 12 }) }
function num(t, x, y, size, c, extra) { if (nums.length > 60) nums.shift(); nums.push(Object.assign({ t: String(t), x: x + (Math.random() - .5) * 50, y: y + (Math.random() - .5) * 30, size, c, life: .8, max: .8, rot: (Math.random() - .5) * .25 }, extra)) }
// 규칙에서 나온 일들을 화면과 소리로 옮긴다
function fx(evs) {
  for (const e of evs) {
    if (e.k === 'hit') { const d = disp[e.id], f = B && B.foes.find(x => x.id === e.id); const x = d ? d.x : 1200, y = d ? d.y - d.h * .55 : 600; if (d) d.flash = 1;
      if (e.b) { num(e.d, x, y, 26, '#a89a80'); SND.play('hit', 70) }
      else if (e.c) { num(e.d + '!', x, y, e.s === 'touch' ? 64 : 48, '#f2c84b', { d20: 1, life: 1, max: 1 }); SND.play('crit', 90); shake = Math.max(shake, 6) }
      else { num(e.d, x, y, e.s === 'touch' ? 44 : 30, e.s === 'touch' ? '#ffffff' : '#f6ecd4'); SND.play(e.s === 'touch' ? 'touch' : 'hit', e.s === 'touch' ? 40 : 90) }
      if (e.s === 'touch') puff(x, y, 3, ['#f6ecd4', '#e8b03a']) }
    else if (e.k === 'atk') { (hanim[e.h] || (hanim[e.h] = { lunge: 0, flash: 0 })).lunge = 46 }
    else if (e.k === 'eatk') { if (disp[e.id]) disp[e.id].lunge = 50 }
    else if (e.k === 'hh') { const h = B.heroes.find(x => x.id === e.h); if (h) { (hanim[e.h] || (hanim[e.h] = { lunge: 0, flash: 0 })).flash = 1; num('-' + e.d, hx(h), hy(h) - HERO_H[h.id] * .6, 30, '#ff8a7a'); SND.play('hurt', 120); if (e.h === myHero()) shake = Math.max(shake, 5) } }
    else if (e.k === 'die') { const d = disp[e.id], x = d ? d.x : e.x, y = d ? d.y - d.h * .4 : 700; puff(x, y, 14, ['#86c766', '#3e6a2e', '#f6ecd4']); for (let i = 0; i < Math.min(6, 2 + Math.floor(e.coins / 8)); i++) parts.push({ sx: x + (Math.random() - .5) * 80, sy: y, x, y, to: [1700, 950], life: .7 + i * .06, max: .7 + i * .06, c: '#e8b03a', coin: 1 }); num('+' + fmt(e.coins), x, y - 60, 30, '#e8b03a'); SND.play('kill', 80); setTimeout(() => SND.play('coin', 50), 600); if (e.type === 'knot') shake = 26 }
    else if (e.k === 'skill') { const h = B.heroes.find(x => x.id === e.h); if (h) { num(e.n, hx(h), hy(h) - HERO_H[h.id] - 60, 40, '#fff', { life: 1.1, max: 1.1, rot: -.05 }); SND.play('skill', 100); const c = (SK_ICON[e.s] || ['#fff'])[0]; puff(hx(h), hy(h) - 160, 12, [c, '#f6ecd4']); if (e.s === 'tide') for (let i = 0; i < 40; i++) parts.push({ x: 900 + i * 24, y: 800, vx: 300, vy: -300 - Math.random() * 300, life: .7, c: '#7fb0e0', s: 14 }); if (e.s === 'bash' || e.s === 'tide') shake = Math.max(shake, 10) } }
    else if (e.k === 'heal') { const h = B.heroes.find(x => x.id === e.h); if (h) { num('+' + e.v, hx(h), hy(h) - HERO_H[h.id] * .7, 30, '#9fe08a'); SND.play('heal', 200) } }
    else if (e.k === 'down') { const h = B.heroes.find(x => x.id === e.h); if (h) num('쓰러짐!', hx(h), hy(h) - 200, 40, '#ff8a7a', { life: 1.2, max: 1.2 }); SND.play('down'); shake = 12 }
    else if (e.k === 'rev') { const h = B.heroes.find(x => x.id === e.h); if (h) { num('일어났다!', hx(h), hy(h) - 240, 36, '#9fe08a'); puff(hx(h), hy(h) - 150, 14, ['#9fe08a', '#f6ecd4']) } }
    else if (e.k === 'vine') { SND.play('vine'); const h = B.heroes.find(x => x.id === e.h); if (h && h.id === myHero()) toast('덩굴에 묶였어요! 덩굴을 눌러 끊으세요') }
    else if (e.k === 'pop') { SND.play('pop', 40) }
    else if (e.k === 'wave') { SND.play('wave'); num(`웨이브 ${e.n}`, 960, 300, 54, '#f6ecd4', { life: 1.3, max: 1.3, rot: -.04 }) }
    else if (e.k === 'bossin') { banner('옹이 거인!', '나무 방패가 내려가면 약점을 누르세요', 2200); SND.play('boss'); shake = 14 }
    else if (e.k === 'weak') { SND.play('weak') }
    else if (e.k === 'bosskill') { banner('보스 처치!', '원정 훈장 +1 · 보상 배율 +0.2', 2200); SND.play('win') }
    else if (e.k === 'supply') { toast(`${R.SUP[e.id].name}: ${R.SUP[e.id].desc}`); SND.play('buy') }
    else if (e.k === 'vote') { SND.play('wave') }
  }
}

/* ---------- 입력 ---------- */
function stagePt(ev) { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * 1920 / r.width, (ev.clientY - r.top) * 1080 / r.height] }
function targetAt(x, y) {
  if (!B) return null;
  for (const o of B.objs) if (o._r && Math.hypot(x - o._x, y - o._y) < o._r) return o.id;
  let best = null, bd = 1e9;
  for (const e of B.foes) { const d = disp[e.id]; if (!d) continue; const w = Math.max(120, d.w) * .6; if (x > d.x - w && x < d.x + w && y < d.y + 20 && y > d.y - d.h - 30) { const dd = Math.abs(x - d.x); if (dd < bd) { bd = dd; best = e.id } } }
  return best;
}
function doTouch(id, x, y) {
  if (id == null) { puff(x, y, 2, ['#f6ecd4']); return }
  if (isClient()) { NET.link && NET.link.send({ t: 'touch', id }); return }
  R.touch(B, CID, id); S.stats.touches++; drain();
}
function drain() { if (B && B.ev.length) { ui.evq = ui.evq.concat(B.ev); B.ev = [] } }
cv.addEventListener('pointerdown', ev => { SND.init(); if (scr !== 'battle' || !B || B.vote || ovOpen()) return; const [x, y] = stagePt(ev); doTouch(targetAt(x, y), x, y) });
cv.addEventListener('pointermove', ev => { if (scr !== 'battle') { cv.classList.remove('hit'); return } const [x, y] = stagePt(ev); cv.classList.toggle('hit', targetAt(x, y) != null) });
document.addEventListener('contextmenu', e => e.preventDefault());
function act(a) { // 원정 중 행동(스킬·투표·귀환)
  if (isClient()) { NET.link && NET.link.send(a); return }
  hostAct(a, CID);
}
function hostAct(a, cid) {
  if (!B || B.end) return;
  if (a.t === 'skill') { let h = null; for (const k in owners) if (owners[k] === cid) h = k; if (!h) return; const r = R.useSkill(B, h, a.k | 0); if (typeof r === 'string' && cid === CID) { toast(r); SND.play('no') } }
  else if (a.t === 'vote') R.castVote(B, cid, a.i | 0);
  else if (a.t === 'touch') R.touch(B, cid, a.id | 0);
  else if (a.t === 'retreat' && cid === CID) { const r = R.retreat(B); if (typeof r === 'string') toast(r) }
  drain();
}
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.id === 'codeIn') click('join'); return }
  if (e.key === 'Escape') { if (ovOpen()) openOv(''); else if (scr !== 'title') openOv('menu'); return }
  if (e.key === 'f' || e.key === 'F') { toggleFs(); return }
  if (scr !== 'battle' || !B || ovOpen()) return;
  if (B.vote) { const i = +e.key - 1; if (i >= 0 && i < B.vote.opts.length) act({ t: 'vote', i }); return }
  if (e.key >= '1' && e.key <= '3') act({ t: 'skill', k: +e.key - 1 });
  else if (e.key === 'r' || e.key === 'R') act({ t: 'retreat' });
  else if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; const f = B.foes.slice().sort((a, b) => a.x - b.x)[0]; const o = B.objs[0]; if (o || f) doTouch(o ? o.id : f.id, 0, 0) }
});
function toggleFs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen() } catch (e) { } }
document.addEventListener('fullscreenchange', renderSet);
function renderSet() { $('#volIn').value = SET.vol; $('#shakeTog').textContent = SET.shake ? '켜짐' : '꺼짐'; $('#shakeTog').classList.toggle('on', SET.shake); const fs = !!document.fullscreenElement; $('#fsTog').textContent = fs ? '켜짐' : '꺼짐'; $('#fsTog').classList.toggle('on', fs) }
$('#volIn').addEventListener('input', e => { SET.vol = +e.target.value; saveSet(); SND.play('click', 80) });
function click(a, el) {
  const d = el ? el.dataset : {};
  switch (a) {
    case 'continue': loadSlot(+store.get('gv2_last')); break;
    case 'slots': $('#slots').classList.toggle('hidden'); $('#joinBox').classList.add('hidden'); break;
    case 'joinOpen': $('#joinBox').classList.toggle('hidden'); $('#slots').classList.add('hidden'); break;
    case 'slot': loadSlot(+d.i); break;
    case 'delSlot': msg(`<h2>저장 ${+d.i + 1}을 지울까요?</h2><p>되돌릴 수 없어요.</p><button class="btn hot disp" data-act="delYes" data-i="${d.i}">지우기</button><button class="btn wood disp" data-act="closeOv">그만두기</button>`); break;
    case 'delYes': store.del(slotKey(+d.i)); if (store.get('gv2_last') === d.i) store.del('gv2_last'); openOv(''); renderTitle(); break;
    case 'quit': location.href = '../../'; break;
    case 'settings': renderSet(); openOv('set'); break;
    case 'closeOv': openOv(''); break;
    case 'menu': openOv('menu'); break;
    case 'toTitle': openOv(''); leaveAll(); break;
    case 'shake': SET.shake = !SET.shake; saveSet(); renderSet(); break;
    case 'fs': toggleFs(); break;
    case 'join': readName(); joinRoom($('#codeIn').value); break;
    case 'host': hostRoom(); break;
    case 'bsel': ui.bsel = ui.bsel === d.id ? null : d.id; renderBase(); break;
    case 'build': { const r = R.build(S, d.id); if (typeof r === 'string') { toast(r); SND.play('no') } else { SND.play('buy'); const el2 = document.getElementById('b-' + d.id); el2.classList.remove('drop'); void el2.offsetWidth; el2.classList.add('drop'); save(); renderBase(); sendState() } break }
    case 'board': go('board'); break;
    case 'base': if (!isClient()) go('base', () => { B = null; out = null }); break;
    case 'prep': ui.pick = -1; if (!myHero()) owners[S.party[3]] = CID; go('prep'); break;
    case 'pickSlot': if (isClient()) break; ui.pick = ui.pick === +d.i ? -1 : +d.i; renderPrep(); break;
    case 'pickHero': if (isClient() || ui.pick < 0) break; { const old = S.party[ui.pick]; R.setParty(S, ui.pick, d.id); for (const h in owners) if (!S.party.includes(h)) { const c = owners[h]; delete owners[h]; if (h === old && !owners[d.id]) owners[d.id] = c } ui.pick = -1; save(); renderPrep(); sendState() } break;
    case 'claim': if (isClient()) NET.link && NET.link.send({ t: 'claim', hero: d.id }); else { claim(CID, d.id); renderPrep(); sendState() } break;
    case 'start': startRun(); break;
    case 'node': { const r = R.openNode(S, d.id); if (typeof r === 'string') { toast(r); SND.play('no') } else { SND.play('lv'); save(); renderBoard(); sendState() } break }
    case 'skill': act({ t: 'skill', k: +d.k }); break;
    case 'vote': act({ t: 'vote', i: +d.i }); break;
    case 'retreat': act({ t: 'retreat' }); break;
    case 'reload': location.reload(); break;
  }
}
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; SND.init(); if (!['skill', 'vote'].includes(el.dataset.act)) SND.play('click'); e.stopPropagation(); click(el.dataset.act, el) });
document.addEventListener('change', e => { if (e.target.id === 'nameIn') readName() });
function readName() { myName = ($('#nameIn').value.trim() || '원정대원').slice(0, 10); store.set('gv2_name', myName); const me = NET.players.find(p => p.cid === CID); if (me) me.name = myName }
function claim(cid, hero) { if (!S.party.includes(hero) || (owners[hero] && owners[hero] !== cid)) return; for (const h in owners) if (owners[h] === cid) delete owners[h]; owners[hero] = cid }
// 툴팁
const tip = $('#tip');
document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) { tip.style.display = 'none'; return } if (tip.dataset.src !== el.dataset.tip) { tip.dataset.src = el.dataset.tip; tip.innerHTML = el.dataset.tip } tip.style.display = 'block'; const r = $('#stage').getBoundingClientRect(), k = 1920 / r.width; let x = (e.clientX - r.left) * k + 24, y = (e.clientY - r.top) * k - tip.offsetHeight - 16; if (x + tip.offsetWidth > 1900) x = 1900 - tip.offsetWidth; if (y < 10) y = (e.clientY - r.top) * k + 30; tip.style.left = x + 'px'; tip.style.top = y + 'px' });

/* ---------- 원정 진행 (방장·혼자) ---------- */
function startRun() {
  for (const h in owners) if (!S.party.includes(h) || !NET.players.some(p => p.cid === owners[h])) delete owners[h];
  B = R.startRun(S, owners); out = null; ui.evq = []; parts = []; nums = []; for (const k in disp) delete disp[k];
  go('battle', () => { if (!S.tut) { S.tut = 1; setTimeout(() => banner('적을 눌러 공격!', '숫자 1 2 3으로 스킬을 씁니다', 2600), 500) } });
}
let acc = 0, idleAcc = 0, saveAcc = 0, stAcc = 0, ending = false;
function hostTick(dt) {
  if (S && scr !== 'title') { R.idleTick(S, dt); saveAcc += dt; if (saveAcc > 5) { saveAcc = 0; save() } }
  if (scr === 'battle' && B && !B.end && !paused) {
    acc += Math.min(dt, .5);
    while (acc >= R.TICK) { acc -= R.TICK; const ev = R.step(B, NET.players.length, CID); ui.evq = ui.evq.concat(ev); B.ev = []; flush(); if (B.end) break }
  } else if (ui.evq.length) flush();
  if (B && B.end && !B.applied && !ending && scr === 'battle') { ending = true; B.applied = true; out = R.applyRun(S, B); save(); banner(out.why === 'return' ? '귀환!' : out.why === 'bossfail' ? '후퇴…' : '랜턴이 꺼졌다', WHY[out.why], 1500); setTimeout(() => { ending = false; go('result') }, 1500) }
  if (NET.mode === 'host' && scr !== 'battle') { stAcc += dt; if (stAcc > 1) { stAcc = 0; sendState() } }
}
function flush() { const ev = ui.evq; ui.evq = []; fx(ev); updateHud(); if (NET.mode === 'host') hostSend({ to: '*', d: { t: 'b', B: JSON.parse(JSON.stringify(B, (k, v) => k === 'hitBy' || k === 'touchAt' ? undefined : v)), ev, owners } }) }

/* ---------- 네트워크 ---------- */
const RELAY = 'wss://augyut-relay.jetsomk22.workers.dev', GAME = 'grove2';
function genCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; return c }
function openLink(url, h) {
  const L = { ws: null, closed: false, tries: 0, send(o) { if (L.ws && L.ws.readyState === 1) { L.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); return true } return false }, close() { L.closed = true; clearInterval(L.ka); try { L.ws && L.ws.close() } catch (e) { } } };
  const goes = () => { let ws; try { ws = new WebSocket(url) } catch (e) { h.onclose({ code: 0 }); return } L.ws = ws; ws.onopen = () => { L.tries = 0 };
    ws.onmessage = e => { if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data) } catch (x) { return } h.onmsg(m) };
    ws.onclose = e => { if (L.closed || L.ws !== ws) return; if (h.onclose(e) === false) { L.close(); return } L.tries++; setTimeout(() => { if (!L.closed) goes() }, Math.min(8000, 400 * 2 ** L.tries)) } };
  L.ka = setInterval(() => L.send('ping'), 20000); goes(); return L;
}
function hostSend(o) { return NET.link ? NET.link.send(o) : false }
function lite() { return { coins: S.coins, thread: S.thread, medals: S.medals, build: S.build, nodes: S.nodes, heroes: S.heroes, party: S.party, best: S.best, stats: S.stats } }
function sendState(to) { if (NET.mode !== 'host') return; hostSend({ to: to || '*', d: { t: 'st', scr, S: lite(), owners, players: NET.players, out, code: NET.code } }) }
function hostRoom(tries) {
  tries = tries || 0; if (tries > 5) { toast('방을 만들지 못했어요. 잠시 뒤 다시 해 주세요'); return }
  const code = genCode(); if (!tries) toast('방을 여는 중…'); let ready = false;
  const link = openLink(`${RELAY}/room/${GAME}/${code}?role=host&cid=${CID}`, {
    onmsg(m) {
      if (m.t === 'taken') { link.close(); hostRoom(tries + 1); return }
      if (m.t === 'welcome') { const here = new Set(m.clients || []); if (!ready) { ready = true; NET.mode = 'host'; NET.code = code; NET.link = link; NET.lost = false; NET.players = [{ cid: CID, name: myName }]; toast('방이 열렸어요. 위의 코드를 친구에게 알려 주세요') } else { NET.lost = false; NET.players = NET.players.filter(p => p.cid === CID || here.has(p.cid)) } renderBase(); sendState(); return }
      if (m.t === 'from' && typeof m.cid === 'string') { onHostData(m.cid, m.d); return }
      if (m.t === 'left') dropPlayer(m.cid);
    },
    onclose(e) { if (e.code === 4001) return false; if (e.code === 4000) { msg('<h2>연결을 넘겼어요</h2><p>다른 곳에서 이 방을 열었어요. 이 화면은 혼자 하기로 돌아갑니다.</p><button class="btn hot disp" data-act="closeOv">알겠어요</button>'); soloAgain(); return false } if (!ready) { toast('서버에 연결하지 못했어요'); return false } NET.lost = true; renderBase(); return true }
  });
}
function soloAgain() { NET.mode = 'solo'; NET.link = null; NET.code = null; NET.players = [{ cid: CID, name: myName }]; for (const h in owners) if (owners[h] !== CID) delete owners[h]; if (scr === 'base') renderBase() }
function dropPlayer(cid) { const i = NET.players.findIndex(p => p.cid === cid); if (i < 1) return; toast(`${NET.players[i].name}님이 나갔어요`); NET.players.splice(i, 1); for (const h in owners) if (owners[h] === cid) { delete owners[h]; if (B) { const x = B.heroes.find(y => y.id === h); if (x) x.owner = null } } if (scr === 'prep') renderPrep(); sendState() }
function onHostData(cid, d) {
  if (!d || typeof d !== 'object') return; let p = NET.players.find(x => x.cid === cid);
  if (d.t === 'hello') { const name = String(d.name || '친구').slice(0, 10) || '친구';
    if (!p) { if (NET.players.length >= 4) { hostSend({ to: cid, d: { t: 'reject', reason: '방이 가득 찼어요 (최대 4명)' } }); setTimeout(() => hostSend({ kick: cid }), 1200); return } NET.players.push({ cid, name }); toast(`${name}님이 들어왔어요`); SND.play('wave') } else p.name = name;
    sendState(cid); if (scr === 'prep') renderPrep(); if (scr === 'base') renderBase(); return }
  if (!p) return;
  if (d.t === 'claim') { claim(cid, String(d.hero)); if (scr === 'prep') renderPrep(); sendState() }
  else if (d.t === 'skill' || d.t === 'vote' || d.t === 'touch') hostAct(d, cid);
  else if (d.t === 'leave') { dropPlayer(cid); hostSend({ kick: cid }) }
}
function joinRoom(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 4) { toast('방 코드는 4글자예요'); return }
  toast('방에 들어가는 중…'); let joined = false, rejected = false;
  const link = openLink(`${RELAY}/room/${GAME}/${code}?role=client&cid=${CID}`, {
    onmsg(m) {
      if (m.t === 'nohost') { if (!joined) toast('그 코드의 방을 찾을 수 없어요'); return }
      if (m.t === 'joined') { if (!joined) { joined = true; NET.mode = 'client'; NET.code = code; NET.link = link } NET.lost = false; link.send({ t: 'hello', name: myName }); return }
      if (m.t === 'hostgone') { NET.lost = true; toast('방장의 연결이 끊겼어요. 돌아오기를 기다리는 중…'); return }
      if (m.t === 'hostback') { NET.lost = false; link.send({ t: 'hello', name: myName }); return }
      if (m.t === 'st') { const first = !RS; RS = m; owners = m.owners || {}; if (m.scr !== 'battle') B = null; if (first || m.scr !== scr) { if (first) go(m.scr); else go(m.scr) } else if (scr === 'base') renderBase(); else if (scr === 'prep') renderPrep(); else if (scr === 'board') renderBoard(); else if (scr === 'result') { } }
      else if (m.t === 'b') { B = m.B; owners = m.owners || owners; if (scr !== 'battle' && RS) { RS.scr = 'battle'; show('battle') } fx(m.ev || []); updateHud() }
      else if (m.t === 'reject') { rejected = true; link.close(); toast(m.reason); backToTitle() }
    },
    onclose(e) {
      if (rejected) return false;
      if (e.code === 4000 || e.code === 4002 || e.code === 4004 || e.code === 4001) { if (joined) { const why = e.code === 4000 ? '다른 곳에서 같은 자리로 접속했어요.' : e.code === 4004 ? '방장이 방을 떠났어요.' : '방에서 나오게 됐어요.'; msg(`<h2>연결이 끝났어요</h2><p>${why}</p><button class="btn hot disp" data-act="closeOv">타이틀로</button>`); backToTitle() } return false }
      if (!joined) { toast('서버에 연결하지 못했어요'); return false } NET.lost = true; return true }
  });
}
function backToTitle() { try { NET.link && NET.link.close() } catch (e) { } NET.mode = 'solo'; NET.link = null; NET.code = null; NET.players = []; RS = null; B = null; owners = {}; S = null; slot = -1; show('title') }
function leaveAll() { if (isClient()) { try { NET.link.send({ t: 'leave' }) } catch (e) { } } else save(); const l = NET.link; setTimeout(() => { try { l && l.close() } catch (e) { } }, 120); NET.link = null; NET.mode = 'solo'; NET.code = null; RS = null; B = null; owners = {}; S = null; slot = -1; go('title') }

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
let baseAcc = 0;
function frame(t) {
  const dt = Math.min(.25, (t - lastT) / 1000); lastT = t;
  if (!dormant) { if (!isClient()) hostTick(dt); else if (ui.evq.length) ui.evq = [] }
  if (scr === 'title') drawTitle(t); else if (scr === 'battle') drawBattle(t, dt); else ctx.clearRect(0, 0, 1920, 1080);
  if (scr === 'base') { baseAcc += dt; if (baseAcc > .25) { baseAcc = 0; renderBase() } }
  tickTally();
  requestAnimationFrame(frame);
}
show('title'); requestAnimationFrame(frame);
{ const room = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (room) { $('#joinBox').classList.remove('hidden'); $('#codeIn').value = room } }
