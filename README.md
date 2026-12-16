# JOONG 미니게임

퍼리 친구들과 함께하는 미니게임 모음입니다. 한 도메인 아래에 게임을 폴더별로 둡니다.

▶ **허브: https://jetsom22.github.io/JOONG/**

## 구조
| 경로 | 내용 |
|---|---|
| `/index.html` | 허브. `games.json`을 읽어 게임 카드를 띄웁니다. |
| `/games.json` | 허브에 띄울 게임 목록 (아래 형식) |
| `/<게임 id>/` | 게임 하나 (예: `/yut/` 증강 윷놀이) |
| `/assets/furry/face/*.webp`, `/assets/furry/full/*.webp` | 공용 퍼리 캐릭터 얼굴·전신 그림 (15명, 전신은 11명) |
| `/server/` | 온라인 방용 WebSocket 중계 서버. 프로토콜은 [`server/README.md`](server/README.md) |
| `/404.html` | 없는 주소에서 허브로 돌려보내는 페이지 |

main에 푸시하면 GitHub Actions(`.github/workflows/pages.yml`)가 Pages로 배포합니다. `server/`, 숨김 파일(`.github` 등), `node_modules`만 빼고 루트의 모든 파일·폴더가 배포되므로 **새 게임 폴더를 만들어도 워크플로는 고칠 필요가 없습니다.**

### 초대 링크 규칙
- `/?room=<CODE>` → `/yut/?room=<CODE>` (옛 윷놀이 초대 링크 호환)
- `/?game=<id>&room=<CODE>` → `games.json`에서 찾은 그 게임 경로 + `?room=<CODE>` (목록에 없으면 `/<id>/`)
- 그 밖의 쿼리와 `#해시`도 그대로 넘깁니다.

### `games.json` 형식
배열이며 게임마다 객체 하나입니다. 각 게임은 자기 항목만 추가하거나 고칩니다.

| 필드 | 필수 | 설명 |
|---|---|---|
| `id` | ✔ | 소문자·숫자·`-`·`_`. 폴더 이름과 중계 서버 방 이름(`/room/<id>/<CODE>`)에 씁니다. |
| `path` | ✔ | 허브 기준 상대 경로, 예: `"yut/"` |
| `title` | ✔ | 카드 제목 |
| `desc` |  | 한두 줄 소개 |
| `players` |  | 인원, 예: `"2~4"` (카드에 "2~4인"으로 표시) |
| `online` |  | `true`면 "온라인" 배지와 허브의 방 코드 입력 대상이 됩니다. |
| `chars` |  | 카드 그림에 쓸 캐릭터 id 최대 3개, 예: `["hanato","rito","doris"]` (첫 번째가 가운데) |
| `emoji` |  | 캐릭터 그림 대신 큰 이모지 하나 |
| `color` |  | 카드 그림 배경색, 예: `"#2f6a8a"` |
| `new` |  | `true`면 NEW 배지 |
| `soon` |  | `true`면 "준비 중"으로 보이고 누를 수 없음 |
| `hidden` |  | `true`면 허브에 안 보임(주소로는 들어갈 수 있음) |

캐릭터 id: `hanato` `rito` `ryuto` `sato` `oto` `santo` `doris` `hipsel` `ghost` `willow` `shaman` `spider` `knot` `thistle` `ivy`
(전신 그림이 없는 `ryuto` `sato` `oto` `santo`는 얼굴 그림으로 대신합니다.)

---

## 게임
| 게임 | 소개 | 문서 |
|---|---|---|
| [증강 윷놀이](https://jetsom22.github.io/JOONG/yut/) (`/yut/`) | 퍼리 친구들과 증강을 골라 판을 뒤집는 2~4인 윷놀이. 한 기기 또는 방 코드로 온라인 플레이 | [yut/README.md](yut/README.md) |
| [털뭉치 컬링](https://jetsom22.github.io/JOONG/curl/) (`/curl/`) | 퍼리 얼굴 털뭉치를 튕겨 과녁 한가운데를 차지하는 1~4인 물리 컬링 (한 기기) | |
| [도토리 눈치싸움](https://jetsom22.github.io/JOONG/dotori/) (`/dotori/`) | 바구니를 동시에 몰래 골라 혼자면 독차지, 겹치면 나눠 먹는 2~5인 눈치 게임. 방 코드로 온라인 플레이 | |
| [함께 키우는 숲](https://jetsom22.github.io/JOONG/grove/) (`/grove/`) | 나무를 톡톡 두드려 햇살을 모으고 퍼리 친구들을 불러 숲을 키우는 1~4인 협동 클리커. 방 코드로 친구와 같은 숲을 함께 키움 | [grove/README.md](grove/README.md) |

게임별 규칙·캐릭터·개발 메모는 각 게임 폴더의 문서에서 관리합니다.

캐릭터 그림은 FurryUp 웹 프로토타입(Jetsom22/FurryUp_Proto)에서 가져왔습니다.
