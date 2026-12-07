# MinHub World

MinHub 계정으로 로그인해 브라우저에서 실행하는 독립형 블록 샌드박스입니다.

## 배포

- Cloudflare Pages project: `minhub-world`
- Production URL: https://minhub-world.pages.dev
- Game URL: https://minhub-world.pages.dev/game/
- D1 binding: `DB`
- D1 database: `minhub-world`
- MinHub 2 SSO entry: `https://minhub2.mintube.workers.dev/go/minworld`

## 구현 기능

- MinHub 2 공통 계정 SSO 로그인 및 로그아웃
- 월드 생성, 공개 목록, 초대 링크 및 코드
- 자체 제작 아이소메트릭 블록 게임 클라이언트 (`/game/`)
- 잔디, 흙, 돌, 나무, 모래, 물 블록 선택 및 설치
- 플레이어 이동, 모바일 방향 버튼
- WebRTC DataChannel 기반 호스트-참가자 상태 동기화
- D1 기반 WebRTC 시그널링 API (`/api/rtc`)
- 월드 저장 및 다시 불러오기 (`/api/world`)
- 호스트가 재접속하면 이전 시그널링 세션을 초기화
- 초대 링크로 참가하는 공개 게스트 플로우

## 게임 동작 모델

호스트 브라우저가 월드의 권한 있는 상태를 관리합니다. 참가자는 초대 링크로 접속하고, D1 시그널링을 통해 WebRTC 연결을 협상한 다음 데이터 채널로 월드 변경과 플레이어 위치를 주고받습니다. 호스트 월드 데이터는 D1에 저장되며 호스트가 다시 열어 이어서 플레이할 수 있습니다.

STUN을 이용한 직접 P2P 연결이 기본입니다. 네트워크의 NAT/방화벽 설정에 따라 일부 환경에서는 직접 연결이 실패할 수 있으며, 이 경우 별도의 TURN 릴레이 구성이 필요합니다. 호스트 브라우저가 종료되면 실시간 플레이 세션은 종료되지만 마지막 저장 데이터는 유지됩니다.

## 클라이언트 및 라이선스

현재 포함된 게임은 MinWorld를 위해 새로 작성한 독립형 블록 샌드박스입니다. Eaglercraft/Minecraft 게임 파일이나 Minecraft 리소스는 포함하지 않습니다. Eaglercraft 호환 클라이언트를 별도로 추가하려면 해당 빌드와 리소스의 재배포 권한 및 라이선스가 확인되어야 합니다.

## API

- `GET /api/rooms` — 공개 월드 목록
- `GET /api/rooms?id=ROOM_ID` — 월드 정보
- `POST /api/rooms` — 로그인 사용자 월드 생성
- `DELETE /api/rooms` — 소유자 월드 삭제
- `GET /api/rtc?room=ROOM_ID&peer=PEER_ID&since=ID` — 피어 및 시그널링 메시지 조회
- `POST /api/rtc?room=ROOM_ID` — 피어 참가/퇴장 및 WebRTC 시그널링
- `GET /api/world?room=ROOM_ID` — 저장 월드 읽기
- `PUT /api/world?room=ROOM_ID` — 소유자 월드 저장

RTC 피어와 메시지 테이블, 월드 저장 테이블은 첫 API 요청 시 D1에 자동 생성됩니다.
