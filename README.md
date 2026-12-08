# MinHub World

MinHub 2에서 접근하는 Eaglercraft 게임 런처입니다.

## 배포
- Cloudflare Pages project: `minhub-world`
- Production URL: https://minhub-world.pages.dev
- Game entry: https://minhub-world.pages.dev/game/
- MinHub 2 account entry: https://minhub2.mintube.workers.dev/go/minworld

## 게임 실행
- `/game/`의 게임 시작 버튼은 Eaglercraft 1.8.8의 공개 플레이 페이지를 새 탭에서 엽니다.
- 사용자는 친구에게 MinWorld의 `/game/` 주소를 공유할 수 있습니다.
- 현재 게임 화면 자체는 외부 제공 사이트에서 실행됩니다. iframe 임베드 허용이 확인되지 않아 MinWorld 내부에 직접 삽입하지 않습니다.
- Eaglercraft의 Multiplayer 및 Shared Worlds 기능은 해당 클라이언트 안에서 이용합니다.
- MinWorld 자체 게임 서버, 자체 방 생성 기능, MinHub 계정과 Eaglercraft 계정의 자동 SSO는 아직 구현되어 있지 않습니다.

## 주의
- 게임 파일을 무단 복사·재배포하거나 외부 사이트의 보안 헤더를 우회하지 않습니다.
- 게임 제공 방식과 이용 조건은 Eaglercraft 제공자의 최신 정책을 따릅니다.

## 프로젝트 구성
- `index.html`: MinWorld 포털
- `game/index.html`: 게임 실행 안내 및 공식 실행 링크
- `functions/api/auth/*`: MinHub 계정 연동 API
