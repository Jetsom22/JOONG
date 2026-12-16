# JOONG 중계 서버 (`augyut-relay`)

Cloudflare Worker와 Durable Object로 만든 WebSocket 중계 서버입니다. 방마다 Durable Object 하나가 허브가 됩니다.
**게임 규칙은 방장 브라우저가 처리하고, 서버는 메시지를 전달하기만 합니다.** 그래서 새 게임을 만들 때 서버를 고칠 필요가 없습니다.

- 주소: `wss://augyut-relay.jetsomk22.workers.dev`
- 상태 확인: `GET https://augyut-relay.jetsomk22.workers.dev/health` → `ok`

## 접속 주소

```
wss://augyut-relay.jetsomk22.workers.dev/room/<game>/<CODE>?role=host|client&cid=<CID>
```

| 자리 | 규칙 | 설명 |
|---|---|---|
| `<game>` | 소문자·숫자·`-`, 1~24자 (`[a-z0-9][a-z0-9-]{0,23}`) | `games.json`의 게임 `id`를 그대로 씁니다. 게임이 다르면 같은 코드여도 다른 방입니다. |
| `<CODE>` | 대문자·숫자 4~12자 (`[A-Z0-9]{4,12}`) | 방 코드. 소문자는 거절되니 보내기 전에 `toUpperCase()` 하세요. |
| `role` | `host` 또는 `client` | 방장은 방마다 한 명입니다. |
| `cid` | 영숫자 4~24자 | 브라우저마다 고정된 ID(예: `localStorage`에 저장). 다시 접속해도 같은 사람으로 인식됩니다. |

옛 경로 `/room/<CODE>`(코드 4~8자)는 증강 윷놀이 전용이며 `/room/yut/<CODE>`와 같은 방입니다.

허용 Origin: `https://jetsom22.github.io`, `null`(파일로 열 때), `localhost`·`127.0.0.1`(포트 무관). 그 밖은 403입니다.
메시지 하나는 256KB 이하의 JSON 문자열이어야 합니다.

## 메시지

### 방장 → 서버
| 보내는 것 | 의미 |
|---|---|
| `{to:'*', d}` | 접속한 손님 전체에게 `d`를 보냄 |
| `{to:'<cid>', d}` | 그 손님 한 명에게 `d`를 보냄 |
| `{kick:'<cid>'}` | 그 손님 연결을 끊음(close 코드 4002) |

손님은 `d`를 **감싸지 않은 그대로** 받습니다.

### 손님 → 서버
아무 JSON이나 보내면 방장이 `{t:'from', cid:'<보낸 손님 cid>', d:<보낸 JSON>}`으로 받습니다.

### 서버 → 방장
| 메시지 | 언제 |
|---|---|
| `{t:'welcome', clients:[cid...]}` | 방장 접속 성공. 이미 붙어 있던 손님 목록 |
| `{t:'from', cid, d}` | 손님이 보낸 메시지 |
| `{t:'left', cid}` | 손님이 나감(같은 cid로 새 연결이 있으면 보내지 않음) |
| `{t:'taken'}` | 다른 cid의 방장이 이미 있음. 곧 close 4001. 다른 코드로 다시 여세요 |

같은 cid의 방장이 다시 접속하면 예전 연결은 close 4000(`replaced`)으로 닫힙니다.

### 서버 → 손님
| 메시지 | 언제 |
|---|---|
| `{t:'joined'}` | 접속 성공 |
| `{t:'nohost'}` | 방장이 없음. 곧 close 4004 |
| `{t:'hostgone'}` | 방장 연결이 끊김(손님 연결은 유지됨) |
| `{t:'hostback'}` | 방장이 다시 접속함 |

같은 cid의 손님이 다시 접속하면 예전 연결은 close 4000으로 닫힙니다.

### 재접속 주의 (close 4000)
같은 `cid`로 새 연결이 들어오면 예전 연결은 close 코드 **4000(`replaced`)** 으로 닫힙니다. 같은 브라우저에서 탭을 두 개 열면 `cid`가 같아서 이런 일이 생깁니다.
**4000으로 닫혔을 때는 자동 재접속을 하지 마세요.** 다시 붙으면 다른 탭을 또 밀어내서, 두 탭이 서로 연결을 뺏으며 끝없이 재접속합니다(윷놀이에서 실제로 있었던 문제). "다른 탭에서 이 방을 열었어요" 같은 안내를 띄우고 멈추는 게 좋습니다.
4001(`taken`), 4002(`kicked`), 4004(`nohost`)도 재접속해 봐야 같은 결과이니 다시 붙지 마세요. 그 밖의 끊김(네트워크 등)에만 자동 재접속하세요.

### 연결 유지
문자열 `'ping'`을 보내면 서버가 `'pong'`으로 바로 답합니다. 20~30초마다 보내면 모바일에서도 연결이 잘 유지됩니다.

## 최소 예제

```js
const RELAY = 'wss://augyut-relay.jetsomk22.workers.dev';
const GAME = 'mygame';                       // games.json 의 id
const cid = localStorage.cid || (localStorage.cid = Math.random().toString(36).slice(2, 12));

// 방장
const host = new WebSocket(`${RELAY}/room/${GAME}/${code}?role=host&cid=${cid}`);
host.onmessage = e => {
  if (e.data === 'pong') return;
  const m = JSON.parse(e.data);
  if (m.t === 'from') host.send(JSON.stringify({ to: '*', d: { echo: m.d, from: m.cid } }));
};

// 손님
const guest = new WebSocket(`${RELAY}/room/${GAME}/${code}?role=client&cid=${cid}`);
guest.onmessage = e => { if (e.data !== 'pong') console.log(JSON.parse(e.data)); };
guest.onopen = () => guest.send(JSON.stringify({ hello: 1 }));
setInterval(() => guest.readyState === 1 && guest.send('ping'), 25000);
```

초대 링크는 허브 주소 `https://jetsom22.github.io/JOONG/?game=<id>&room=<CODE>` 로 만들면 허브가 그 게임의 `?room=<CODE>` 로 넘겨줍니다. 게임 폴더 주소(`.../JOONG/<id>/?room=<CODE>`)를 바로 써도 됩니다.

## 배포

```sh
cd server && npm install && npx wrangler deploy
```
환경 변수 `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`가 필요합니다. 로컬 시험은 `npx wrangler dev` (ws://localhost:8787).
