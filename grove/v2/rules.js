/* 덩굴 너머 · 규칙 (M1.5: 버섯 농장 클리커 + 턴제 스테이지 + 레이드)
   브라우저(window.RULES)와 node 시뮬레이터가 같은 파일을 쓴다. 화면·소리·네트워크는 모른다. */
(function (root) {
  'use strict';
  const rand = () => Math.random();
  const UNITS = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극', '항하사', '아승기', '나유타', '불가사의', '무량대수'];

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
    { id: 'cave', name: '반딧불 동굴', kind: 'm', cost: 1.2e10, rate: 8.2e5, desc: '반딧불이 밝히는 동굴 벽마다 버섯이 돋는다' },
    { id: 'owl', name: '부엉이 집배원', kind: 'a', cost: 2e11, rate: 6.2e6, desc: '밤새 숲 너머의 버섯을 물어 온다' },
    { id: 'tree', name: '천년 버섯나무', kind: 'm', cost: 3.5e12, rate: 4.8e7, desc: '나무 한 그루가 통째로 버섯밭이다' },
    { id: 'deer', name: '사슴 약초꾼', kind: 'a', cost: 6e13, rate: 3.8e8, desc: '뿔에 바구니를 걸고 깊은 산을 누빈다' },
    { id: 'well', name: '달샘 우물', kind: 'm', cost: 1e15, rate: 2.9e9, desc: '달빛이 고인 우물가에 버섯이 핀다' },
    { id: 'fox', name: '여우 상단', kind: 'a', cost: 1.8e16, rate: 2.2e10, desc: '꼬리 아홉에 보따리 아홉' },
    { id: 'cloud', name: '구름 버섯밭', kind: 'm', cost: 3.2e17, rate: 1.7e11, desc: '구름 위에 띄운 밭에서 비 대신 버섯이 내린다' },
    { id: 'bear', name: '곰 창고지기', kind: 'a', cost: 6e18, rate: 1.3e12, desc: '겨울잠 대신 창고를 가득 채운다' },
    { id: 'crystal', name: '수정 버섯 광산', kind: 'm', cost: 1.1e20, rate: 1e13, desc: '수정 틈마다 투명한 버섯이 자란다' },
    { id: 'crane', name: '두루미 전령', kind: 'a', cost: 2e21, rate: 7.8e13, desc: '먼 나라의 포자를 물어다 준다' },
    { id: 'meteor', name: '별똥별 정원', kind: 'm', cost: 4e22, rate: 6e14, desc: '별이 떨어진 자리마다 빛나는 버섯' },
    { id: 'dragon', name: '버섯 용', kind: 'a', cost: 8e23, rate: 4.6e15, desc: '등에 버섯 숲을 지고 하늘을 난다' },
    { id: 'fall', name: '무지개 폭포', kind: 'm', cost: 2e25, rate: 3.9e16, desc: '물안개마다 버섯이 맺힌다' },
    { id: 'rabbit', name: '달토끼 방앗간', kind: 'a', cost: 5e26, rate: 3.3e17, desc: '달에서 버섯을 찧어 내려보낸다' },
    { id: 'sun', name: '해님 버섯밭', kind: 'm', cost: 1.3e28, rate: 2.8e18, desc: '해가 지지 않는 밭' },
    { id: 'shep', name: '은하 양치기', kind: 'a', cost: 3.5e29, rate: 2.4e19, desc: '별 사이로 버섯 양 떼를 몬다' },
    { id: 'time', name: '시간의 숲', kind: 'm', cost: 1e31, rate: 2e20, desc: '어제 심은 버섯을 오늘 두 번 딴다' },
    { id: 'phoenix', name: '봉황 둥지', kind: 'a', cost: 3e32, rate: 1.7e21, desc: '불타고 난 자리마다 버섯이 돋는다' },
    { id: 'world', name: '세계수', kind: 'm', cost: 9e33, rate: 1.5e22, desc: '가지 하나가 숲 하나' },
    { id: 'whale', name: '별고래', kind: 'a', cost: 2.8e35, rate: 1.3e23, desc: '등에 버섯 섬을 싣고 은하를 건넌다' },
    { id: 'dream', name: '꿈의 정원', kind: 'm', cost: 9e36, rate: 1.1e24, desc: '잠든 사이에도 자라는 버섯' },
    { id: 'spirit', name: '버섯 신령', kind: 'a', cost: 3e38, rate: 9e24, desc: '숲의 가장 오래된 친구' },
    { id: 'origin', name: '태초의 포자', kind: 'm', cost: 1e40, rate: 8e25, desc: '모든 버섯이 여기서 왔다' },
    { id: 'cat', name: '버섯 고양이 신', kind: 'a', cost: 3.5e41, rate: 6.6e26, desc: '그르릉 한 번에 숲이 하나 생긴다' },
  ];
  const GROW = 1.15, TIER_AT = [10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 600], TIER_COST = [10, 80, 1500, 1e6, 4e9, 5e12, 6e15, 7e18, 8e24, 2e31, 3e37];
  const UPGRADES = [];
  GENS.forEach((g, i) => TIER_AT.forEach((n, k) => UPGRADES.push({ id: `g${i}_${k}`, kind: 'tier', g: i, icon: g.id, name: `${g.name} ${['돌보기', '단골 간식', '좋은 흙과 집', '이름 붙이기', '전용 일꾼', '전설의 손길', '버섯 축제', '숲의 가호', '신화의 이름', '별의 축복', '태초의 손길'][k]}`, desc: `${g.name}의 수확 2배`, cost: g.cost * TIER_COST[k], req: S => S.gens[i] >= n })));
  [[100, '손바닥 장갑'], [1500, '수확 바구니'], [3e4, '버섯 칼'], [8e5, '튼튼한 손수레'], [3e7, '수확의 노래'], [1e9, '황금 바구니'], [3e10, '달빛 낫'], [8e11, '요정의 장갑'], [2e13, '숲의 축복'], [5e14, '천 개의 손'], [1e16, '별빛 손가락'], [5e17, '거인의 손'], [2e19, '바람의 손'], [1e21, '용의 발톱'], [5e22, '세계수의 손'], [2e24, '버섯 신의 손'], [1e27, '은하의 손'], [5e29, '시간의 손'], [2e32, '봉황의 깃'], [1e35, '세계수의 뿌리'], [5e37, '꿈의 손'], [2e40, '태초의 손'], [1e43, '고양이 발바닥']]
    .forEach(([c, n], k) => UPGRADES.push({ id: `c${k}`, kind: 'click', icon: 'hand', name: n, desc: '누르기 수확 2배', cost: c, req: S => S.total >= c * 0.4 }));
  [[3e4, 1], [1e6, 1], [3e7, 2], [1e9, 2], [5e10, 2], [3e12, 3], [2e14, 3], [1e16, 3], [1e18, 4], [1e20, 4], [1e22, 5], [1e25, 5], [1e28, 5], [1e32, 6], [1e36, 6], [1e40, 6]]
    .forEach(([c, p], k) => UPGRADES.push({ id: `r${k}`, kind: 'res', pct: p, icon: 'note', name: `포자 바람 ${k + 1}`, desc: `누를 때마다 초당 수확의 ${p}%를 더 받음`, cost: c, req: S => S.total >= c * 0.4 }));
  ['첫 잔치', '마을 잔치', '숲 잔치', '달맞이 잔치', '수확제', '별 잔치', '용의 잔치', '천년 잔치', '세계수 잔치', '버섯 신의 잔치', '은하 잔치', '시간의 잔치', '봉황 잔치', '별고래 잔치', '꿈의 잔치', '신령의 잔치', '태초의 잔치', '고양이 잔치']
    .forEach((n, k) => { const c = 1e9 * 150 ** k; UPGRADES.push({ id: `f${k}`, kind: 'all', icon: 'note', name: n, desc: '모든 버섯 수확 1.5배', cost: c, req: S => S.total >= c * 0.3 }) });
  const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
  const CRIT_P = 0.06, CRIT_X = 7, CHORUS_WINDOW = 2000, PET_CD = 12000;

  /* ================= 버섯 통나무와 도감 (완전 방치) ================= */
  // rar: 0 흔함, 1 드묾, 2 희귀, 3 전설. shape: 0 둥근 갓, 1 넓은 갓, 2 뾰족 갓, 3 다발
  const SPECIES = [
    { id: 'kko', name: '꼬마송이', rar: 0, cap: '#c8432a', spot: '#f6ecd4', shape: 0 }, { id: 'neu', name: '느타리', rar: 0, cap: '#b9b2a6', spot: '', shape: 1 },
    { id: 'pyo', name: '표고', rar: 0, cap: '#8a5c3a', spot: '#c9a06a', shape: 1 }, { id: 'pae', name: '팽이', rar: 0, cap: '#f1e2b8', spot: '', shape: 3 },
    { id: 'yang', name: '양송이', rar: 0, cap: '#efe6d6', spot: '', shape: 0 }, { id: 'mok', name: '목이', rar: 0, cap: '#4a3a34', spot: '', shape: 1 },
    { id: 'sae', name: '새송이', rar: 0, cap: '#c9a57a', spot: '', shape: 2 }, { id: 'ssa', name: '싸리버섯', rar: 0, cap: '#e8b96a', spot: '', shape: 3 },
    { id: 'noru', name: '노루궁뎅이', rar: 1, cap: '#f4efe4', spot: '#e3d8c2', shape: 0 }, { id: 'dal', name: '달걀버섯', rar: 1, cap: '#e8662a', spot: '#f6d14a', shape: 2 },
    { id: 'kkoe', name: '꾀꼬리버섯', rar: 1, cap: '#f2c230', spot: '', shape: 1 }, { id: 'bul', name: '붉은갓버섯', rar: 1, cap: '#a8232f', spot: '#fff', shape: 0 },
    { id: 'mang', name: '망태버섯', rar: 1, cap: '#6b5a3a', spot: '#fff9e8', shape: 2 }, { id: 'pur', name: '보라콩버섯', rar: 1, cap: '#6b4fa0', spot: '#cdb8f0', shape: 3 },
    { id: 'moon', name: '달빛버섯', rar: 2, cap: '#2f5f8a', spot: '#bfe3ff', shape: 0 }, { id: 'glass', name: '유리버섯', rar: 2, cap: '#a8e0d8', spot: '#ffffff', shape: 2 },
    { id: 'star', name: '별사탕버섯', rar: 2, cap: '#ff8fb3', spot: '#fff27a', shape: 0 }, { id: 'ghost', name: '유령버섯', rar: 2, cap: '#dfe6f2', spot: '#8a93a8', shape: 1 },
    { id: 'rain', name: '무지개버섯', rar: 3, cap: '#ff6b6b', spot: '#6bd3ff', shape: 1 }, { id: 'gold', name: '황금송이', rar: 3, cap: '#f2c84b', spot: '#fff6c2', shape: 0 }, { id: 'crown', name: '왕관버섯', rar: 3, cap: '#b03c62', spot: '#f2c84b', shape: 2 },
    { id: 'bam', name: '밤버섯', rar: 0, cap: '#7a4a2a', spot: '', shape: 0 }, { id: 'gam', name: '감자버섯', rar: 0, cap: '#d9b98a', spot: '#b98552', shape: 0 },
    { id: 'pul', name: '풀빛버섯', rar: 0, cap: '#86c766', spot: '', shape: 1 }, { id: 'jo', name: '조개버섯', rar: 0, cap: '#e9d2c2', spot: '#c9a39a', shape: 1 },
    { id: 'ppul', name: '뿔버섯', rar: 0, cap: '#a86a3a', spot: '', shape: 2 }, { id: 'som', name: '솜사탕버섯', rar: 1, cap: '#ffc4d8', spot: '#fff', shape: 0 },
    { id: 'bada', name: '바다버섯', rar: 1, cap: '#3f9fb0', spot: '#d6f4f4', shape: 1 }, { id: 'bul2', name: '등불버섯', rar: 1, cap: '#f2a23a', spot: '#fff3c4', shape: 2 },
    { id: 'ink', name: '먹물버섯', rar: 1, cap: '#2b2a3a', spot: '#6a6a8a', shape: 2 }, { id: 'ttal', name: '딸기버섯', rar: 1, cap: '#e0405a', spot: '#ffe9a8', shape: 3 },
    { id: 'nun', name: '눈꽃버섯', rar: 2, cap: '#eaf6ff', spot: '#9fd0ff', shape: 3 }, { id: 'yong', name: '용암버섯', rar: 2, cap: '#3a1f1a', spot: '#ff6b2a', shape: 0 },
    { id: 'biche', name: '비취버섯', rar: 2, cap: '#2fa07a', spot: '#b8f0d8', shape: 2 }, { id: 'kkum', name: '꿈버섯', rar: 2, cap: '#9a7fe0', spot: '#ffd0f0', shape: 1 },
    { id: 'cheon', name: '천둥버섯', rar: 2, cap: '#4a5a7a', spot: '#fff27a', shape: 2 }, { id: 'eun', name: '은하버섯', rar: 3, cap: '#1f1f4a', spot: '#c8b8ff', shape: 0 },
    { id: 'bong', name: '봉황버섯', rar: 3, cap: '#ff7a2a', spot: '#ffe24a', shape: 2 }, { id: 'ok', name: '옥토끼버섯', rar: 3, cap: '#f6f6f6', spot: '#ffb3c8', shape: 3 },
    { id: 'sin', name: '버섯신령', rar: 3, cap: '#3fd0c0', spot: '#fff', shape: 1 },
  ];
  const SP = Object.fromEntries(SPECIES.map(x => [x.id, x])), RAR_NAME = ['흔함', '드묾', '희귀', '전설'], RAR_W = [72, 22, 5.5, 0.5], RAR_PAY = [1, 3, 12, 60], STAR_AT = [10, 50, 200];
  // 통나무 가꾸기 (버섯으로 산다)
  const LOG_UPS = [
    { id: 'slot', name: '자리 늘리기', desc: '버섯이 자라는 자리 +1', max: 6, cost: lv => 5e4 * 12 ** lv },
    { id: 'speed', name: '촉촉한 이끼', desc: '자라는 시간 15% 단축', max: 12, cost: lv => 2e5 * 8 ** lv },
    { id: 'feed', name: '영양제', desc: '통나무 수확 보상 1.5배', max: 30, cost: lv => 1e7 * 15 ** lv },
    { id: 'rare', name: '귀한 포자', desc: '드문 버섯이 더 자주 돋는다', max: 10, cost: lv => 1e6 * 10 ** lv },
    { id: 'auto', name: '수확 바구니', desc: '다 자란 버섯을 알아서 딴다 (자리를 비워도)', max: 1, cost: lv => 1e9 },
  ];
  const LOGUP = Object.fromEntries(LOG_UPS.map(u => [u.id, u]));
  /* ================= 마을 짓기 (모두가 버섯을 보태 짓는다) ================= */
  const TOWN = [
    { id: 'bell', name: '종탑', base: 5e6, max: 10, desc: '황금 송로가 12%씩 더 자주 솟는다' },
    { id: 'mill', name: '풍차', base: 1e7, max: 25, desc: '모든 버섯 수확 ×1.25' },
    { id: 'inn', name: '여관', base: 2e7, max: 5, desc: '자리를 비운 동안의 수확 한도 +4시간' },
    { id: 'dojo', name: '훈련장', base: 5e7, max: 20, desc: '영웅 공격 +8%' },
    { id: 'spa', name: '온천', base: 5e7, max: 20, desc: '영웅 체력 +10%' },
    { id: 'market', name: '장터', base: 1e8, max: 15, desc: '전투 버섯 보상 +30%' },
    { id: 'library', name: '도서관', base: 2e8, max: 15, desc: '도감 보너스 +20%' },
    { id: 'lamp', name: '등불탑', base: 1e9, max: 3, desc: '랜턴 +1턴' },
    { id: 'bakery', name: '버섯 빵집', base: 3e9, max: 20, desc: '누르기 수확 ×1.5' },
    { id: 'garden', name: '꽃밭', base: 8e9, max: 20, desc: '쓰다듬기 선물 ×1.5' },
    { id: 'clock', name: '시계탑', base: 2e10, max: 6, desc: '통나무 버섯이 10% 빨리 자란다' },
    { id: 'wellt', name: '소원 우물', base: 5e10, max: 20, desc: '황금 송로 보상 ×1.5' },
    { id: 'statue', name: '황금 동상', base: 2e11, max: 5, desc: '대성공 누르기 배수 +2' },
    { id: 'harbor', name: '항구', base: 1e12, max: 25, desc: '모든 버섯 수확 ×1.3' },
  ];
  const TOWNS = Object.fromEntries(TOWN.map(t => [t.id, t])), townCost = (id, lv) => TOWNS[id].base * 20 ** lv;

  /* ================= 계절 넘기기 (환생) ================= */
  const PERKS = [
    { id: 'gen', name: '비옥한 땅', desc: '모든 버섯 수확 1.5배', max: 20, cost: lv => Math.ceil(3 * 1.6 ** lv) },
    { id: 'click', name: '단련된 손', desc: '누르기 수확 2배', max: 10, cost: lv => Math.ceil(2 * 1.8 ** lv) },
    { id: 'start', name: '물려받은 곳간', desc: '새 계절을 버섯을 들고 시작 (단계마다 10배)', max: 8, cost: lv => Math.ceil(2 * 2 ** lv) },
    { id: 'hero', name: '전해지는 무용담', desc: '영웅 공격과 체력 +15%', max: 10, cost: lv => Math.ceil(4 * 1.7 ** lv) },
    { id: 'herolv', name: '이른 수련', desc: '새 계절에 영웅 레벨 +10으로 시작', max: 5, cost: lv => Math.ceil(5 * 2.2 ** lv) },
    { id: 'log', name: '오래된 포자', desc: '통나무 수확 보상 1.5배', max: 6, cost: lv => Math.ceil(3 * 1.8 ** lv) },
    { id: 'gold', name: '송로 냄새', desc: '황금 송로 보상 2배', max: 5, cost: lv => Math.ceil(3 * 2 ** lv) },
    { id: 'evt', name: '북소리', desc: '돌발 이벤트 보상 1.5배', max: 6, cost: lv => Math.ceil(3 * 1.8 ** lv) },
    { id: 'jar', name: '큰 항아리', desc: '항아리에 담는 양 1.5배', max: 6, cost: lv => Math.ceil(3 * 1.8 ** lv) },
    { id: 'steward', name: '농장 집사', desc: '버섯밭·소동물을 알아서 들인다 (농장 탭에서 켜고 끈다)', max: 1, cost: lv => 12 },
  ];
  const PERK = Object.fromEntries(PERKS.map(x => [x.id, x])), SEASON_MIN = 1e12, SEASON_NAMES = ['봄', '여름', '가을', '겨울'];
  /* ================= 업적: 하나마다 수확 +1% ================= */
  const ACH = [];
  { const add = (id, name, desc, ok) => ACH.push({ id, name, desc, ok }), sum = a => a.reduce((x, y) => x + y, 0), life = S => (S.life || 0) + S.total;
    [[100, '첫 손맛'], [1000, '부지런한 손'], [1e4, '굳은살'], [1e5, '전설의 손가락']].forEach(([n, t]) => add('ck' + n, t, `그루터기 ${n.toLocaleString('ko-KR')}번 누르기`, S => S.stats.clicks >= n));
    [[1e6, '첫 수레'], [1e9, '곳간 가득'], [1e12, '버섯 부자'], [1e15, '버섯 재벌'], [1e18, '버섯 왕국'], [1e21, '버섯 제국'], [1e24, '버섯 신화'], [1e28, '버섯 은하'], [1e32, '버섯 우주'], [1e36, '버섯 차원'], [1e40, '태초의 농부']].forEach(([n, t]) => add('tt' + n, t, `지금까지 버섯 ${fmt(n)} 모으기`, S => life(S) >= n));
    [[100, '북적북적'], [500, '큰 농장'], [1000, '대농장'], [2000, '끝없는 밭'], [4000, '버섯 대륙'], [7000, '버섯 행성']].forEach(([n, t]) => add('gn' + n, t, `버섯밭·소동물 모두 ${n}개`, S => sum(S.gens) >= n));
    [[8, '여덟 식구'], [12, '열두 식구'], [16, '열여섯 식구'], [20, '스무 식구'], [26, '스물여섯 식구'], [32, '모두 모였다']].forEach(([n, t]) => add('kd' + n, t, `버섯밭·소동물 ${n}종 들이기`, S => S.gens.filter(x => x > 0).length >= n));
    [[10, '수집가'], [20, '버섯 학자'], [30, '도감 장인'], [40, '도감 완성']].forEach(([n, t]) => add('dx' + n, t, `도감 ${n}종 찾기`, S => dexFound(S) >= n));
    [[10, '오솔길 너머'], [20, '늪을 건너'], [30, '협곡 끝'], [50, '숲의 심장'], [75, '덩굴의 끝'], [100, '덩굴 너머']].forEach(([n, t]) => add('st' + n, t, `스테이지 ${n} 돌파`, S => S.stage >= n));
    [[1, '아이비른 격퇴'], [3, '덩굴 사냥꾼'], [5, '정원의 주인'], [10, '아이비른의 악몽'], [20, '숲의 수호자']].forEach(([n, t]) => add('rd' + n, t, `레이드 ${n}번 격퇴`, S => S.raid.lv >= n));
    [[1, '첫 계절'], [3, '세 번의 계절'], [10, '열 번의 계절']].forEach(([n, t]) => add('sn' + n, t, `계절 ${n}번 넘기기`, S => (S.seasons || 0) >= n));
    [[10, '작은 마을'], [30, '번듯한 마을'], [60, '큰 마을'], [120, '도시'], [200, '버섯 수도']].forEach(([n, t]) => add('tw' + n, t, `마을 건물 단계 합계 ${n}`, S => TOWN.reduce((x, T) => x + tlv(S, T.id), 0) >= n));
    [[50, '다정한 손'], [500, '소동물의 친구']].forEach(([n, t]) => add('pt' + n, t, `소동물 ${n}번 쓰다듬기`, S => S.stats.pets >= n));
    [[10, '송로 사냥꾼'], [100, '송로 박사']].forEach(([n, t]) => add('gd' + n, t, `황금 송로 ${n}개 캐기`, S => S.stats.golds >= n));
    [[5, '심부름꾼'], [20, '해결사'], [50, '마을의 기둥']].forEach(([n, t]) => add('qs' + n, t, `의뢰 ${n}개 끝내기`, S => (S.stamp || 0) >= n)); }
  function achTick(S) { if (!Array.isArray(S.ach)) S.ach = []; const out = []; for (const a of ACH) if (!S.ach.includes(a.id) && a.ok(S)) { S.ach.push(a.id); out.push(a) } return out }
  /* ================= 의뢰 ================= */
  const QUESTS = [
    { type: 'click', min: 300, max: 900, text: n => `그루터기 ${n}번 누르기` }, { type: 'pet', min: 8, max: 20, text: n => `소동물 ${n}번 쓰다듬기` },
    { type: 'harv', min: 12, max: 36, text: n => `통나무 버섯 ${n}개 따기` }, { type: 'rare', min: 3, max: 8, text: n => `드묾 이상의 버섯 ${n}개 따기` },
    { type: 'stage', min: 1, max: 2, text: n => `스테이지 ${n}번 돌파` }, { type: 'raid', min: 1, max: 1, text: n => `레이드 ${n}번 다녀오기` },
    { type: 'gold', min: 2, max: 4, text: n => `황금 송로 ${n}개 캐기` }, { type: 'give', min: 4, max: 10, text: n => `마을에 ${n}번 보태기` },
    { type: 'evt', min: 1, max: 2, text: n => `돌발 이벤트 ${n}번 성공` }, { type: 'buy', min: 30, max: 90, text: n => `버섯밭·소동물 ${n}개 들이기` },
    { type: 'jar', min: 1, max: 3, text: n => `숙성 항아리 ${n}번 열기` },
  ];
  const QUEST = Object.fromEntries(QUESTS.map(x => [x.type, x]));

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
    annaeyang: { name: '안내양', cls: '약초사', role: '지원', row: 'back', hp: 36, atk: 4, melee: false, skills: [
      { id: 'poultice', name: '약초 찜질', ap: 1, cd: 0, tg: 'ally', desc: '동료 한 명의 체력을 30% 회복한다' },
      { id: 'bell', name: '방울 소리', ap: 2, cd: 3, tg: 'none', desc: '모두의 체력을 20% 회복하고 묶임과 둔화를 푼다' },
      { id: 'wake', name: '깨우기', ap: 3, cd: 5, tg: 'down', desc: '쓰러진 동료를 체력 절반으로 일으킨다' }] },
    meril: { name: '메릴', cls: '주술사', role: '제어', row: 'back', hp: 32, atk: 6, melee: false, skills: [
      { id: 'tide', name: '달빛 파도', ap: 2, cd: 1, tg: 'none', desc: '모든 적에게 공격력의 120% 피해' },
      { id: 'mist', name: '물안개', ap: 1, cd: 3, tg: 'none', desc: '모든 적의 이번 공격 피해를 40% 줄인다' },
      { id: 'fullmoon', name: '보름달', ap: 2, cd: 5, tg: 'none', desc: '2턴 동안 모든 동료의 피해 +40%' }] },
  };
  const HERO_IDS = Object.keys(HEROES), DEFAULT_PARTY = ['annaeyang', 'meril', 'hipsel', 'hanato'];
  const LV_GROW = 1.12, lvMult = lv => LV_GROW ** (lv - 1), lvCost = lv => Math.floor(30 * 1.55 ** (lv - 1));
  const AP = 3;

  /* ================= 적 ================= */
  const FOES = {
    ghost: { name: '유령 꼬마', hp: 14, atk: 3 },
    willow: { name: '버드나무 난쟁이', hp: 34, atk: 5, pat: ['atk', 'vine'] },
    spider: { name: '거미 골렘', hp: 26, atk: 7, ranged: true, pat: ['aim', 'web'] },
    thistle: { name: '시슬라', hp: 40, atk: 5, thorn: 0.5 },
    shaman: { name: '덩굴 샤먼', hp: 30, atk: 4, ranged: true, pat: ['heal', 'atk'] },
    knot: { name: '옹이 거인', hp: 170, atk: 8, boss: true, pat: ['smash', 'slam', 'guard'] },
    ivy: { name: '아이비른', hp: 260, atk: 8, boss: true, raid: true, pat: ['bind', 'drain', 'slam'] },
  };
  const INTENT = { atk: '공격', vine: '덩굴 묶기', aim: '조준 중', web: '그물 발사', smash: '강타', slam: '내려찍기', guard: '방패 올리기', bind: '덩굴 감기', drain: '기운 빨기', stun: '기절', heal: '치유의 춤' };
  const sHp = n => 1.25 * 1.55 ** (n - 1), sAtk = n => 1.1 * 1.42 ** (n - 1);
  const REGIONS = ['덩굴 오솔길', '안개 늪', '이끼 협곡', '포자 숲', '아이비른의 정원'];
  const regionOf = n => REGIONS[Math.floor((n - 1) / 10) % REGIONS.length];
  function stageFoes(n) {
    if (n % 5 === 0) return n >= 10 ? ['knot', 'ghost', 'ghost'] : ['knot'];
    const pool = ['ghost']; if (n >= 2) pool.push('willow'); if (n >= 4) pool.push('spider'); if (n >= 7) pool.push('thistle'); if (n >= 12) pool.push('shaman');
    const cnt = Math.min(5, 2 + Math.floor(n / 3)), out = [];
    for (let i = 0; i < cnt; i++) out.push(i === 0 && n >= 2 ? pool[pool.length - 1] : pool[(n * 7 + i * 3) % pool.length]);
    return out;
  }
  const raidScale = lv => 4 + 5 * lv;                    // 레이드 Lv에 맞는 스테이지 세기
  const raidHp = lv => Math.round(FOES.ivy.hp * sHp(raidScale(lv)) * 4);

  /* ================= 계획판 ================= */
  const NODES = [
    { id: 'a1', col: 0, row: 0, name: '기본 공격 +25%', cost: 1 }, { id: 'a2', col: 0, row: 1, name: '치명타 +6%', cost: 2 }, { id: 'a3', col: 0, row: 2, name: '스킬 피해 +30%', cost: 3 },
    { id: 's1', col: 1, row: 0, name: '랜턴 +2턴', cost: 1 }, { id: 's2', col: 1, row: 1, name: '영웅 체력 +20%', cost: 2 }, { id: 's3', col: 1, row: 2, name: '첫 턴 행동력 +1', cost: 3 },
    { id: 'g1', col: 2, row: 0, name: '버섯 수확 +25%', cost: 1 }, { id: 'g2', col: 2, row: 1, name: '누르기 수확 +50%', cost: 2 }, { id: 'g3', col: 2, row: 2, name: '쉬는 동안에도 온전히 수확', cost: 3 },
    { id: 'c1', col: 3, row: 0, name: '협공 피해 +10%', cost: 1 }, { id: 'c2', col: 3, row: 1, name: '합창 보너스 +15%', cost: 2 }, { id: 'c3', col: 3, row: 2, name: '레이드 피해 +25%', cost: 3 },
    { id: 'a4', col: 0, row: 3, name: '기본 공격 +25%', cost: 4 }, { id: 'a5', col: 0, row: 4, name: '치명타 +6%', cost: 5 }, { id: 'a6', col: 0, row: 5, name: '스킬 피해 +30%', cost: 6 },
    { id: 's4', col: 1, row: 3, name: '랜턴 +1턴', cost: 4 }, { id: 's5', col: 1, row: 4, name: '영웅 체력 +20%', cost: 5 }, { id: 's6', col: 1, row: 5, name: '영웅 체력 +30%', cost: 6 },
    { id: 'g4', col: 2, row: 3, name: '버섯 수확 +25%', cost: 4 }, { id: 'g5', col: 2, row: 4, name: '누르기 수확 +50%', cost: 5 }, { id: 'g6', col: 2, row: 5, name: '통나무 보상 2배', cost: 6 },
    { id: 'c4', col: 3, row: 3, name: '협공 피해 +10%', cost: 4 }, { id: 'c5', col: 3, row: 4, name: '전투 버섯 보상 +50%', cost: 5 }, { id: 'c6', col: 3, row: 5, name: '레이드 피해 +25%', cost: 6 },
  ];
  const NODE = Object.fromEntries(NODES.map(n => [n.id, n])), NODE_COLS = ['공격', '생존', '농장', '협동'];
  const has = (S, id) => S.nodes.includes(id);
  function nodeOpen(S, id) { const n = NODE[id]; if (has(S, id)) return false; if (n.row === 0) return true; return has(S, NODES.find(m => m.col === n.col && m.row === n.row - 1).id) }

  /* ================= 저장본 ================= */
  function fresh(now) {
    return { v: 3, mush: 0, total: 0, medals: 0, gens: GENS.map(() => 0), upg: [], nodes: [], heroes: Object.fromEntries(HERO_IDS.map(h => [h, { lv: 1 }])), party: DEFAULT_PARTY.slice(),
      stage: 0, raid: { lv: 0, hp: raidHp(0) }, log: { slots: [] }, dex: {}, logUp: {}, town: {}, spore: 0, sporeAll: 0, seasons: 0, life: 0, perks: {}, evt: null, nextEvt: now + 200000, quests: [], stamp: 0, who: {}, jars: [null, null, null], gold: null, nextGold: now + 50000, clickUntil: 0, prodUntil: 0, pets: {},
      stats: { clicks: 0, golds: 0, pets: 0, wins: 0, started: now }, saved: now };
  }
  function fix(S, now) {
    if (!S || S.v !== 3) return fresh(now);
    const F = fresh(now); for (const k in F) if (S[k] === undefined) S[k] = F[k];
    while (S.gens.length < GENS.length) S.gens.push(0);
    S.upg = (S.upg || []).filter(id => UPG[id]); S.nodes = (S.nodes || []).filter(id => NODE[id]);
    S.heroes = Object.assign(F.heroes, S.heroes); S.stats = Object.assign(F.stats, S.stats); S.raid = Object.assign(F.raid, S.raid);
    if (!Array.isArray(S.party) || S.party.length !== 4 || S.party.some(h => !HEROES[h]) || new Set(S.party).size !== 4) S.party = DEFAULT_PARTY.slice();
    ['mush', 'total', 'medals', 'stage'].forEach(k => { if (typeof S[k] !== 'number' || !isFinite(S[k]) || S[k] < 0) S[k] = 0 });
    if (S.sporeV !== 2) { if (S.sporeAll > 4000 * Math.max(1, S.seasons || 0)) { S.sporeAll = 1300 * Math.max(1, S.seasons || 0); S.spore = S.sporeAll; S.perks = {} } S.sporeV = 2 }
    if (!S.log || !Array.isArray(S.log.slots)) S.log = { slots: [] }; for (const k of ['dex', 'logUp', 'town', 'perks', 'who']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
    for (const k of ['spore', 'sporeAll', 'seasons', 'life', 'stamp']) if (!isFinite(S[k]) || S[k] < 0) S[k] = 0; if (!Array.isArray(S.jars)) S.jars = [null, null, null]; if (!Array.isArray(S.quests)) S.quests = []; S.quests = S.quests.filter(q => q && QUEST[q.type]); S.evt = null; if (!(S.nextEvt > now)) S.nextEvt = now + 120000 + rand() * 120000; fillQuests(S);
    S.gold = null; if (S.nextGold < now) S.nextGold = now + 20000 + rand() * 30000;
    return S;
  }
  const hasU = (S, id) => S.upg.includes(id);
  const countU = (S, kind) => S.upg.reduce((n, id) => n + (UPG[id].kind === kind ? 1 : 0), 0);
  const stageMult = S => 1.08 ** S.stage, raidMult = S => 1.3 ** S.raid.lv;
  const tlv = (S, id) => (S.town && S.town[id] && S.town[id].lv) || 0, lup = (S, id) => (S.logUp && S.logUp[id]) || 0;
  const dexFound = S => SPECIES.reduce((n, x) => n + (S.dex && S.dex[x.id] > 0 ? 1 : 0), 0);
  const dexStars = (S, id) => { const c = (S.dex && S.dex[id]) || 0; return STAR_AT.reduce((n, a) => n + (c >= a ? 1 : 0), 0) };
  // 도감 보너스: 찾은 종마다 +2%, 별 하나마다 +1%. 도서관이 키운다
  const dexBonus = S => (dexFound(S) * 0.02 + SPECIES.reduce((n, x) => n + dexStars(S, x.id), 0) * 0.01) * (1 + 0.2 * tlv(S, 'library'));
  const hn = (S, ...ids) => ids.reduce((n, id) => n + (has(S, id) ? 1 : 0), 0);   // 연 쪽지 수
  const critX = S => CRIT_X + 2 * tlv(S, 'statue');
  const plv = (S, id) => (S.perks && S.perks[id]) || 0;
  const globalMult = S => (1 + 0.01 * ((S.ach && S.ach.length) || 0)) * (1 + 0.01 * (S.sporeAll || 0)) * 1.5 ** plv(S, 'gen') * stageMult(S) * raidMult(S) * 1.25 ** hn(S, 'g1', 'g4') * 1.25 ** tlv(S, 'mill') * 1.3 ** tlv(S, 'harbor') * 1.5 ** countU(S, 'all') * (1 + dexBonus(S));
  const genMult = (S, i) => 2 ** TIER_AT.reduce((n, _, k) => n + (hasU(S, `g${i}_${k}`) ? 1 : 0), 0);
  const genRate = (S, i) => GENS[i].rate * genMult(S, i) * globalMult(S);
  function baseMps(S) { let s = 0; for (let i = 0; i < GENS.length; i++) s += (S.gens[i] || 0) * genRate(S, i); return s }
  const mps = (S, now) => baseMps(S) * (S.prodUntil > now ? 5 : 1);
  const resPct = S => S.upg.reduce((s, id) => s + (UPG[id].kind === 'res' ? UPG[id].pct : 0), 0) / 100;
  const chorusMult = (S, n) => 1 + (0.25 + (has(S, 'c2') ? 0.15 : 0)) * Math.max(0, n - 1);
  function clickValue(S, now, n) { return ((2 ** countU(S, 'click')) * globalMult(S) * 1.5 ** hn(S, 'g2', 'g5') * 1.5 ** tlv(S, 'bakery') * 2 ** plv(S, 'click') * (S.evt && S.evt.k === 'rain' && S.evt.until > now ? 4 : 1) + baseMps(S) * resPct(S)) * chorusMult(S, n || 1) * (S.clickUntil > now ? 10 : 1) }
  function earn(S, x) { if (typeof x !== 'number' || !isFinite(x) || x <= 0) return; S.mush += x; S.total += x }
  function farmTick(S, now, dt) {
    if (dt > 0) earn(S, mps(S, now) * dt);
    if (S.gold && S.gold.until <= now) S.gold = null;
    if (!S.gold && now >= S.nextGold) { S.gold = { id: Math.floor(rand() * 1e9), x: 0.2 + rand() * 0.6, y: 0.55 + rand() * 0.25, until: now + 12000 }; S.nextGold = now + (70000 + rand() * 70000) * 0.88 ** tlv(S, 'bell'); return 'gold' }
    return null;
  }
  function clicks(S, now, n, c, chorusN) { const v = clickValue(S, now, chorusN), got = v * (n - c) + v * critX(S) * c; earn(S, got); S.stats.clicks += n; bump(S, 'click', n); return got }
  const genCost = (i, own, q) => { const c = GENS[i].cost * GROW ** own; return q === 1 ? c : c * (GROW ** q - 1) / (GROW - 1) };
  function maxBuy(i, own, money) { const c = GENS[i].cost * GROW ** own; return money < c ? 0 : Math.max(1, Math.floor(Math.log(money * (GROW - 1) / c + 1) / Math.log(GROW))) }
  function buyGen(S, i, q) {
    if (!(i >= 0 && i < GENS.length)) return '없는 것이에요'; q = q === 'max' ? maxBuy(i, S.gens[i], S.mush) : Math.max(1, Math.min(1000, q | 0));
    if (!q) return '버섯이 모자라요'; const c = genCost(i, S.gens[i], q); if (S.mush < c) return '버섯이 모자라요';
    S.mush -= c; S.gens[i] += q; bump(S, 'buy', q); return { q };
  }
  function buyUpg(S, id) { const u = UPG[id]; if (!u || hasU(S, id)) return '이미 샀어요'; if (!u.req(S)) return '아직 열리지 않았어요'; if (S.mush < u.cost) return '버섯이 모자라요'; S.mush -= u.cost; S.upg.push(id); return { u } }
  function lvHero(S, id) { const H = S.heroes[id]; if (!H) return '없는 영웅이에요'; const c = lvCost(H.lv); if (S.mush < c) return '버섯이 모자라요'; S.mush -= c; H.lv++; return { lv: H.lv } }
  function pet(S, now, i) { if (!(S.gens[i] > 0) || GENS[i].kind !== 'a') return null; if ((S.pets[i] || 0) > now) return null; S.pets[i] = now + PET_CD; const got = Math.max(clickValue(S, now, 1) * 8, genRate(S, i) * S.gens[i] * 6) * 1.5 ** tlv(S, 'garden'); earn(S, got); S.stats.pets++; bump(S, 'pet', 1); return { got } }
  function pickGold(S, now, id) {
    if (!S.gold || S.gold.id !== id) return null; S.gold = null; S.stats.golds++; bump(S, 'gold', 1);
    const k = Math.floor(rand() * 3);
    if (k === 0) { const amt = Math.max(baseMps(S) * 120, clickValue(S, now, 1) * 40, 25) * 1.5 ** tlv(S, 'wellt') * 2 ** plv(S, 'gold'); earn(S, amt); return { name: '송로 대풍년', amt } }
    if (k === 1) { S.clickUntil = now + 12000; return { name: '신들린 손놀림', desc: '12초 동안 누르기 ×10' } }
    S.prodUntil = now + 30000; return { name: '버섯 잔치', desc: '30초 동안 수확 ×5' };
  }
  function offline(S, now) { const sec = Math.min((8 + 4 * tlv(S, 'inn')) * 3600, Math.max(0, (now - (S.saved || now)) / 1000)); if (sec < 60) return null; const amt = baseMps(S) * sec * (has(S, 'g3') ? 1 : 0.5); if (amt > 0) earn(S, amt); return amt > 0 ? { sec, amt } : null }
  // ---- 통나무: 냅두면 자란다. 시각만 저장하므로 자리를 비워도 그대로 자란다
  const logSlots = S => 6 + lup(S, 'slot');
  function rollSpecies(S) { const k = lup(S, 'rare'), w = RAR_W.map((x, r) => x * (1 + 0.35 * k * r)); let t = rand() * w.reduce((a, b) => a + b, 0), r = 0; for (; r < 3; r++) { t -= w[r]; if (t < 0) break } const pool = SPECIES.filter(x => x.rar === r); return pool[Math.floor(rand() * pool.length)].id }
  function plant(S, at) { const sp = rollSpecies(S); return { sp, at, dur: Math.round((240 + rand() * 120) * (1 + SP[sp].rar * 0.8) * 0.85 ** lup(S, 'speed') * 0.9 ** tlv(S, 'clock') * 1000) } }
  const ripe = (sl, now) => !!sl && now >= sl.at + sl.dur;
  function reap(S, sl) { const X = SP[sl.sp], first = !(S.dex[sl.sp] > 0); S.dex[sl.sp] = (S.dex[sl.sp] || 0) + 1; const got = Math.max(baseMps(S) * 8, 15) * RAR_PAY[X.rar] * (first ? 10 : 1) * 1.5 ** lup(S, 'feed') * (has(S, 'g6') ? 2 : 1) * 1.5 ** plv(S, 'log'); earn(S, got); bump(S, 'harv', 1); if (X.rar >= 1) bump(S, 'rare', 1); return { sp: sl.sp, got, first } }
  // 빈 자리에 심고, 수확 바구니가 있으면 다 자란 것을 따고 그 자리에서 다시 키운다
  function logTick(S, now) {
    const n = logSlots(S), sl = S.log.slots, out = []; while (sl.length < n) sl.push(null); const auto = lup(S, 'auto') > 0;
    for (let i = 0; i < n; i++) { if (!sl[i] || !SP[sl[i].sp]) sl[i] = plant(S, now); if (!auto) continue; let g = 0; while (ripe(sl[i], now) && g++ < 400) { const t = sl[i].at + sl[i].dur; out.push(reap(S, sl[i])); sl[i] = plant(S, t) } }
    return out;
  }
  function harvest(S, now, i) { const sl = S.log.slots[i]; if (!ripe(sl, now)) return null; const r = reap(S, sl); S.log.slots[i] = plant(S, now); return r }
  function harvestAll(S, now) { const out = []; for (let i = 0; i < logSlots(S); i++) { const r = harvest(S, now, i); if (r) out.push(r) } return out }
  function buyLogUp(S, id) { const u = LOGUP[id]; if (!u) return '없는 것이에요'; const lv = lup(S, id); if (lv >= u.max) return '끝까지 올렸어요'; const c = u.cost(lv); if (S.mush < c) return '버섯이 모자라요'; S.mush -= c; S.logUp[id] = lv + 1; return { lv: lv + 1 } }
  // ---- 마을: 버섯을 보태 건물을 올린다
  function give(S, id, frac) {
    const T = TOWNS[id]; if (!T) return '없는 건물이에요'; const t = S.town[id] || (S.town[id] = { lv: 0, paid: 0 }); if (t.lv >= T.max) return '다 지었어요';
    const need = townCost(id, t.lv) - t.paid, amt = Math.min(need, S.mush * Math.max(0.01, Math.min(1, frac || 0.25))); if (amt < 1) return '버섯이 모자라요';
    S.mush -= amt; t.paid += amt; bump(S, 'give', 1); let up = false; if (t.paid >= townCost(id, t.lv) - 0.5) { t.lv++; t.paid = 0; up = true } return { amt, up, lv: t.lv };
  }
  // ---- 의뢰: 셋이 걸려 있고, 다 채워 보상을 받으면 새 의뢰로 바뀐다. 도장 셋마다 훈장 하나
  function fillQuests(S) { let g = 0; while (S.quests.length < 3 && g++ < 30) { const Q = QUESTS[Math.floor(rand() * QUESTS.length)]; if (S.quests.some(q => q.type === Q.type)) continue; if (Q.type === 'raid' && !(S.stage >= 5)) continue; S.quests.push({ type: Q.type, need: Q.min + Math.floor(rand() * (Q.max - Q.min + 1)), have: 0 }) } }
  function bump(S, type, n) { if (!S.quests) return; for (const q of S.quests) if (q.type === type && q.have < q.need) q.have = Math.min(q.need, q.have + n) }
  function claim(S, i) { const q = S.quests[i]; if (!q || q.have < q.need) return '아직 다 못 했어요'; const mush = Math.max(baseMps(S) * 600, 2000); earn(S, mush); S.stamp++; const medal = S.stamp % 3 === 0 ? 1 : 0; S.medals += medal; S.quests.splice(i, 1); fillQuests(S); return { mush, medal, text: QUEST[q.type].text(q.need) } }
  // 누가 얼마나 했는지 (기여 순위)
  function credit(S, cid, name, key, n) { const w = S.who[cid] || (S.who[cid] = { name, click: 0, give: 0, harv: 0, evt: 0 }); w.name = name; w[key] = (w[key] || 0) + n }
  // ---- 돌발 이벤트: 멧돼지 습격(다 같이 눌러 쫓아낸다), 버섯 비(다 같이 눌러 주워 담는다)
  function evtTick(S, now, P) {
    P = Math.max(1, P | 0); const e = S.evt;
    if (e && now >= e.until) { S.evt = null; S.nextEvt = now + (240 + rand() * 240) * 1000; return { end: true, win: false, k: e.k, cnt: e.cnt, goal: e.goal } }
    if (!e && now >= S.nextEvt && S.total >= 5000) { const k = rand() < 0.5 ? 'boar' : 'rain'; S.evt = k === 'boar' ? { k, id: Math.floor(rand() * 1e9), until: now + 30000, goal: 60 + 50 * P, cnt: 0, by: {}, P } : { k, id: Math.floor(rand() * 1e9), until: now + 25000, goal: 50 + 40 * P, cnt: 0, by: {}, P }; return { start: true, k } }
    return null;
  }
  function evtHit(S, now, cid, n) {
    const e = S.evt; if (!e || now >= e.until) return null; e.cnt += n; e.by[cid] = (e.by[cid] || 0) + n; if (e.cnt < e.goal) return null;
    const reward = Math.max(baseMps(S) * (e.k === 'boar' ? 300 : 200), 300) * (1 + 0.25 * (e.P - 1)) * 1.5 ** plv(S, 'evt'); earn(S, reward); bump(S, 'evt', 1);
    const top = Object.keys(e.by).sort((a, b) => e.by[b] - e.by[a])[0]; S.evt = null; S.nextEvt = now + (240 + rand() * 240) * 1000; return { end: true, win: true, k: e.k, reward, top, by: e.by };
  }
  // ---- 숙성 항아리: 버섯을 담가 두면 오래 둘수록 불어난다. 30분이 지나야 불어나기 시작한다
  const jarMult = h => h < 0.5 ? 1 : 1 + 1.1 * Math.min(48, h) ** 0.62;
  const jarCap = S => Math.max(baseMps(S) * 600, 1000) * 1.5 ** plv(S, 'jar');
  function jarPut(S, now, i, frac) { if (!(i >= 0 && i < 3)) return '없는 항아리예요'; if (S.jars[i]) return '이미 담가 두었어요'; const amt = Math.min(S.mush * Math.max(0.05, Math.min(1, frac || 0.5)), jarCap(S)); if (amt < 1) return '버섯이 모자라요'; S.mush -= amt; S.jars[i] = { amt, at: now }; return { amt } }
  function jarOpen(S, now, i) { const j = S.jars[i]; if (!j) return '빈 항아리예요'; const h = (now - j.at) / 3.6e6, m = jarMult(h), lucky = h >= 0.5 && rand() < 0.1, got = j.amt * m * (lucky ? 2 : 1); earn(S, got); S.jars[i] = null; if (h >= 0.5) bump(S, 'jar', 1); return { got, m, lucky, h } }
  // ---- 계절 넘기기: 농장을 처음으로 되돌리고 포자를 받는다. 도감, 통나무, 마을, 계획판, 훈장, 의뢰는 남는다
  const sporeGain = S => S.total < SEASON_MIN ? 0 : Math.floor(1.5 * (Math.log10(S.total) - 11) ** 2.2);   // 1조에 1개, 자릿수가 늘수록 조금씩 더
  function newSeason(S, now) {
    const g = sporeGain(S); if (g < 1) return `이번 계절에 버섯을 ${fmt(SEASON_MIN)} 넘게 모아야 넘길 수 있어요`;
    S.spore += g; S.sporeAll += g; S.seasons++; S.life += S.total; const st = plv(S, 'start'); S.mush = st ? 1e4 * 10 ** (st - 1) : 0; S.total = S.mush;
    S.gens = GENS.map(() => 0); S.upg = []; for (const h in S.heroes) S.heroes[h].lv = 1 + 10 * plv(S, 'herolv'); S.stage = 0; S.raid = { lv: 0, hp: raidHp(0) };
    S.gold = null; S.nextGold = now + 50000; S.clickUntil = 0; S.prodUntil = 0; S.pets = {}; S.jars = [null, null, null]; S.evt = null; S.nextEvt = now + 200000; return { g };
  }
  // 농장 집사: 가진 버섯의 5분의 1 안에서 수확 대비 가장 싼 것을 들인다
  function steward(S) { if (!plv(S, 'steward') || !S.autoBuy) return 0; let n = 0; for (let g = 0; g < 12; g++) { let best = -1, bv = 0; for (let i = 0; i < GENS.length; i++) { const c = genCost(i, S.gens[i], 1); if (c <= S.mush * 0.2) { const v = GENS[i].rate * genMult(S, i) / c; if (v > bv) { bv = v; best = i } } } if (best < 0) break; S.mush -= genCost(best, S.gens[best], 1); S.gens[best]++; n++ } return n }
  function buyPerk(S, id) { const P = PERK[id]; if (!P) return '없는 것이에요'; const lv = plv(S, id); if (lv >= P.max) return '끝까지 올렸어요'; const c = P.cost(lv); if (S.spore < c) return '포자가 모자라요'; S.spore -= c; S.perks[id] = lv + 1; return { lv: lv + 1 } }
  function openNode(S, id) { if (!NODE[id] || !nodeOpen(S, id)) return '아직 열 수 없어요'; if (S.medals < NODE[id].cost) return '훈장이 모자라요'; S.medals -= NODE[id].cost; S.nodes.push(id); return { id } }
  function setParty(S, slot, hero) { if (!HEROES[hero] || !(slot >= 0 && slot < 4)) return '잘못된 자리예요'; const cur = S.party.indexOf(hero); if (cur >= 0) S.party[cur] = S.party[slot]; S.party[slot] = hero; return true }
  const lanternMax = (S, kind) => (kind === 'raid' ? 8 : 10) + (has(S, 's1') ? 2 : 0) + (has(S, 's4') ? 1 : 0) + tlv(S, 'lamp');
  const raidOpen = S => S.stage >= 5;

  /* ================= 턴제 전투 ================= */
  function startBattle(S, kind, owners, hostCid) {
    const n = kind === 'raid' ? raidScale(S.raid.lv) : S.stage + 1;
    const B = { kind, n, lv: S.raid.lv, turn: 1, phase: 'party', lantern: lanternMax(S, kind), lmax: lanternMax(S, kind), heroes: [], foes: [], q: [], ev: [], nid: 1, ei: 0, dealt: 0, end: null, auto: {},
      mod: { basic: 1.25 ** hn(S, 'a1', 'a4'), crit: 0.05 + 0.06 * hn(S, 'a2', 'a5'), skill: 1.3 ** hn(S, 'a3', 'a6'), flank: 0.15 + 0.1 * hn(S, 'c1', 'c4'), raid: 1.25 ** hn(S, 'c3', 'c6') } };
    S.party.forEach((id, slot) => { const H = HEROES[id], lv = S.heroes[id].lv, mhp = Math.round(H.hp * lvMult(lv) * (has(S, 's2') ? 1.2 : 1) * (has(S, 's5') ? 1.2 : 1) * (has(S, 's6') ? 1.3 : 1) * (1 + 0.1 * tlv(S, 'spa')) * (1 + 0.15 * plv(S, 'hero')));
      B.heroes.push({ id, slot, lv, hp: mhp, mhp, atk: H.atk * lvMult(lv) * (1 + 0.08 * tlv(S, 'dojo')) * (1 + 0.15 * plv(S, 'hero')), ap: AP + (has(S, 's3') ? 1 : 0), cd: [0, 0, 0], down: 0, bind: 0, slow: 0, buf: {}, owner: (owners && owners[id]) || hostCid || null, done: false }) });
    const list = kind === 'raid' ? ['ivy'] : stageFoes(n);
    list.forEach(t => B.foes.length < 5 ? spawn(B, t, S) : B.q.push(t));
    plan(B); B.ev.push({ k: 'start' });
    return B;
  }
  function spawn(B, type, S) {
    const F = FOES[type], e = { id: B.nid++, type, mhp: Math.round(F.hp * sHp(B.n) * (F.raid ? 4 : 1)), atk: F.atk * sAtk(B.n), stun: 0, weak: 0, pat: 0, hitBy: {}, intent: null };
    e.hp = F.raid && S ? Math.min(e.mhp, Math.max(1, Math.round(S.raid.hp))) : e.mhp; if (F.raid) e.mhp = raidHp(B.lv);
    B.foes.push(e); return e;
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
      else if (k === 'heal') e.intent = { k };
    }
  }
  const foeShield = e => !!(e.intent && e.intent.k === 'guard'), foeWeak = e => !!(e.intent && e.intent.k === 'slam');
  function order(B) { return B.foes.filter(e => !FOES[e.type].ranged).concat(B.foes.filter(e => FOES[e.type].ranged)) }
  // 그 영웅이 고를 수 있는 적
  function targets(B, h) { const H = HEROES[h.id]; if (!H.melee || H.reach) return B.foes.slice(); const m = B.foes.filter(e => !FOES[e.type].ranged); return m.length ? m.slice(0, 2) : B.foes.slice() }
  function hurt(B, h, e, base, isSkill) {
    if (e.hp <= 0) return 0; const F = FOES[e.type];
    let d = base * (isSkill ? B.mod.skill : B.mod.basic) * (h.buf.moon ? 1.4 : 1);
    const others = Object.keys(e.hitBy).filter(x => x !== h.id).length; if (others) d *= 1 + B.mod.flank;
    const cp = B.mod.crit + (h.buf.dance ? 0.4 : 0); let crit = rand() < cp; if (!crit && others) crit = rand() < cp; if (crit) d *= 2;
    if (F.boss) { if (foeShield(e)) d *= 0.3; else if (foeWeak(e)) d *= 1.5; if (F.raid) d *= B.mod.raid }
    d = Math.max(1, Math.round(d)); e.hitBy[h.id] = 1; e.hp -= d; B.dealt += Math.min(d, d + e.hp);
    B.ev.push({ k: 'hit', id: e.id, h: h.id, d, c: crit ? 1 : 0, f: others ? 1 : 0, s: F.boss && foeShield(e) ? 1 : 0, w: F.boss && foeWeak(e) ? 1 : 0 });
    if (F.thorn && HEROES[h.id].melee && !HEROES[h.id].reach) hitHero(B, h, e.atk * F.thorn, e.id, true);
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
    const H = HEROES[hid], sk = a === 'atk' ? { id: 'atk', name: '기본 공격', ap: 1, cd: 0, tg: 'foe' } : H.skills[a]; if (!sk) return '없는 행동이에요';
    if (a !== 'atk' && h.cd[a] > 0) return `${h.cd[a]}턴 뒤에 쓸 수 있어요`; if (h.ap < sk.ap) return '행동력이 모자라요';
    let e = null, t = null;
    if (sk.tg === 'foe') { e = targets(B, h).find(x => x.id === tid); if (!e) return '그 적은 지금 칠 수 없어요' }
    if (sk.tg === 'ally') { t = alive(B).find(x => x.id === tid); if (!t) return '대상을 골라 주세요' }
    if (sk.tg === 'down') { t = B.heroes.find(x => x.id === tid && x.down); if (!t) return '쓰러진 동료가 없어요' }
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
      case 'wake': t.down = 0; t.hp = Math.round(t.mhp * 0.5); t.ap = 1; t.done = false; B.ev.push({ k: 'rev', h: t.id }); break;
      case 'tide': B.foes.slice().forEach(x => hurt(B, h, x, A * 1.2, true)); break;
      case 'mist': B.foes.forEach(x => x.weak = 1); break;
      case 'fullmoon': B.heroes.forEach(x => x.buf.moon = 2); break;
    }
    afterKill(B);
    return true;
  }
  function afterKill(B) {
    while (B.foes.length < 5 && B.q.length) { spawn(B, B.q.shift()); plan(B) }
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
      else if (it.k === 'heal') B.foes.forEach(x => { if (x.hp > 0) x.hp = Math.min(x.mhp, x.hp + Math.round(x.mhp * 0.15)) });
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
    const S = HEROES[hid].skills, can = k => h.cd[k] <= 0 && h.ap >= S[k].ap, T = targets(B, h); if (!B.foes.length) return false;
    const boss = B.foes.find(e => FOES[e.type].boss), hurtAlly = alive(B).slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0];
    const scary = e => ({ web: 5, vine: 4, smash: 4, slam: 3, bind: 3, drain: 2, atk: 1, guard: 0, aim: 2, heal: 4, stun: -1 }[e.intent ? e.intent.k : 'atk']);
    const best = T.slice().sort((a, b) => (a.hp <= h.atk ? -9 : 0) - (b.hp <= h.atk ? -9 : 0) || scary(b) - scary(a) || a.hp - b.hp)[0];
    const incoming = B.foes.reduce((s, e) => s + ((e.intent && e.intent.d) || 0) * ((e.intent && e.intent.all) ? alive(B).length : 1), 0);
    const tryDo = (a, t) => act(B, hid, a, t) === true;
    switch (hid) {
      case 'hipsel': if (can(2) && h.hp / h.mhp < 0.4 && tryDo(2)) return true; if (can(0) && B.foes.filter(e => e.intent && e.intent.t && e.intent.d).length >= 2 && tryDo(0)) return true; if (can(1) && best && scary(best) >= 3 && tryDo(1, best.id)) return true; break;
      case 'hanato': if (can(2) && tryDo(2)) return true; if (can(1) && B.heroes.some(x => x.bind && !x.down) && tryDo(1)) return true; if (can(0) && best && !(boss && foeShield(boss) && best === boss) && tryDo(0, best.id)) return true; break;
      case 'luna': if (can(1) && B.foes.some(e => FOES[e.type].ranged && e.intent && e.intent.k !== 'stun') && tryDo(1)) return true; { const v = T.slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; if (can(0) && v && (v.hp / v.mhp < 0.5 || foeWeak(v) || !boss) && tryDo(0, v.id)) return true } if (can(2) && boss && tryDo(2)) return true; break;
      case 'annaeyang': { const d = B.heroes.find(x => x.down); if (d && can(2) && tryDo(2, d.id)) return true; const avg = alive(B).reduce((s, x) => s + x.hp / x.mhp, 0) / alive(B).length; if (can(1) && (avg < 0.6 || B.heroes.some(x => x.bind && !x.down)) && tryDo(1)) return true; if (can(0) && hurtAlly.hp / hurtAlly.mhp < 0.65 && tryDo(0, hurtAlly.id)) return true; break }
      case 'meril': if (can(2) && boss && !foeShield(boss) && tryDo(2)) return true; if (can(1) && incoming > alive(B).reduce((s, x) => s + x.hp, 0) * 0.25 && tryDo(1)) return true; if (can(0) && (B.foes.length >= 2 || boss && foeWeak(boss)) && tryDo(0)) return true; break;
    }
    if (best && tryDo('atk', best.id)) return true;
    h.done = true; return false;
  }
  // 전투 결과를 저장본에 반영
  function applyBattle(S, B) {
    const win = B.end.why === 'win', out = { kind: B.kind, win, n: B.n, turn: B.end.turn, mush: 0, medals: 0, dealt: Math.round(B.dealt), text: '' };
    const base = Math.max(baseMps(S) * 90, 30 * sHp(B.n)); if (B.kind === 'raid') bump(S, 'raid', 1); else if (win) bump(S, 'stage', 1);
    if (B.kind === 'stage') {
      if (win) { S.stage = B.n; S.stats.wins++; out.mush = base * (B.n % 5 === 0 ? 4 : 1); if (B.n % 5 === 0) out.medals = 1; out.text = `스테이지 ${B.n} 돌파! 버섯 수확이 영원히 8% 늘어요` }
      else out.text = '이번에는 물러났어요. 농장에서 더 키우고 다시 도전해요';
    } else {
      const boss = B.foes.find(e => e.type === 'ivy'); S.raid.hp = win ? 0 : (boss ? boss.hp : S.raid.hp);
      out.left = Math.round(S.raid.hp); out.max = raidHp(B.lv); out.mush = base * 0.5 * Math.min(1, B.dealt / out.max * 4);
      if (win) { S.raid.lv++; S.raid.hp = raidHp(S.raid.lv); out.medals = 2; out.mush = base * 6; S.stats.wins++; out.text = `아이비른 Lv ${B.lv + 1} 격퇴! 버섯 수확이 영원히 1.3배가 돼요` }
      else out.text = `아이비른의 체력을 ${fmt(out.dealt)} 깎았어요. 깎은 만큼은 남아 있어요`;
    }
    out.mush *= (1 + 0.3 * tlv(S, 'market')) * (has(S, 'c5') ? 1.5 : 1); earn(S, out.mush); S.medals += out.medals; return out;
  }

  function fmt(x) {
    if (!isFinite(x)) return '∞'; if (x < 0) return '-' + fmt(-x);
    if (x < 10) return (Math.floor(x * 10) / 10).toString(); if (x < 1e4) return Math.floor(x).toLocaleString('ko-KR');
    const u = Math.min(UNITS.length - 1, Math.floor(Math.log10(x) / 4)), v = x / 10 ** (u * 4);
    const s = v >= 1000 ? Math.floor(v).toLocaleString('ko-KR') : v >= 100 ? v.toFixed(1) : v.toFixed(2);
    return (s.includes('.') ? s.replace(/\.?0+$/, '') : s) + UNITS[u];
  }

  const RULES = { ACH, achTick, steward, PERKS, PERK, SEASON_MIN, SEASON_NAMES, QUESTS, QUEST, plv, fillQuests, bump, claim, credit, evtTick, evtHit, jarMult, jarCap, jarPut, jarOpen, sporeGain, newSeason, buyPerk, critX, SPECIES, SP, RAR_NAME, STAR_AT, LOG_UPS, LOGUP, TOWN, TOWNS, townCost, tlv, lup, dexFound, dexStars, dexBonus, logSlots, ripe, logTick, harvest, harvestAll, buyLogUp, give, GENS, GROW, TIER_AT, UPGRADES, UPG, CRIT_P, CRIT_X, CHORUS_WINDOW, PET_CD, HEROES, HERO_IDS, DEFAULT_PARTY, AP, FOES, INTENT, REGIONS, NODES, NODE, NODE_COLS,
    lvMult, lvCost, regionOf, stageFoes, raidHp, raidScale, sHp, sAtk, has, hasU, nodeOpen, fresh, fix, stageMult, raidMult, globalMult, genMult, genRate, baseMps, mps, clickValue, chorusMult,
    farmTick, clicks, genCost, maxBuy, buyGen, buyUpg, lvHero, pet, pickGold, offline, openNode, setParty, lanternMax, raidOpen,
    startBattle, targets, order, foeShield, foeWeak, act, endTurn, partyDone, beginEnemy, enemyStep, aiAct, applyBattle, fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = RULES; else root.RULES = RULES;
})(typeof window !== 'undefined' ? window : globalThis);
