# MinHub World

MinHub 계정 기반 Eaglercraft Shared Worlds 디렉터리.

## 구조
- EaglercraftX 1.8 Shared Worlds: 게임 호스트는 자신의 브라우저에서 싱글플레이 월드를 열고 Invite → Start Shared World를 선택합니다.
- Eaglercraft가 발급한 초대 코드를 MinHub에 등록하면 다른 사용자가 목록에서 찾을 수 있습니다.
- 참가자는 공식 Eaglercraft 클라이언트를 열고 Multiplayer → Direct Connect → Join Shared World에서 초대 코드를 입력합니다.
- WebRTC 기반 P2P 연결이며 relay는 피어 연결 협상을 돕습니다. MinHub는 게임 패킷이나 월드 파일을 중계/저장하지 않습니다.

## API
- GET /api/rooms : 최근 공유 월드 목록
- GET /api/rooms?id=MINHUB_ID : 상세 정보
- POST /api/rooms : 로그인 후 { "name": "...", "joinCode": "ABCDE", "mode": "survival" }
- DELETE /api/rooms : 소유자 등록 삭제

## 제한
- 호스트가 브라우저와 공유 월드를 종료하면 다른 플레이어의 연결도 종료됩니다.
- MinHub는 Eaglercraft 초대 코드의 유효성을 relay에 직접 검증하지 않습니다.
- 이 프로젝트는 일반 Java Minecraft 서버를 자동 생성하지 않습니다.
- 공식 클라이언트는 dev.eaglercraft.com에서 새 탭으로 엽니다. 저작권/배포 권한이 확인되지 않은 게임 바이너리는 이 저장소에 복사하지 않습니다.

## MinHub SSO
MinHub 2의 1회용 인증 코드를 사용하며 비밀번호를 이 사이트에 저장하지 않습니다.

## Cloudflare
Pages: minhub-world
D1 binding: DB
D1 database: minhub-world
