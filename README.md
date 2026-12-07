# MinHub World

MinHub 2에서 접근하는 Eaglercraft 브라우저 게임 포털입니다.

## 배포

- Cloudflare Pages project: `minhub-world`
- Production URL: https://minhub-world.pages.dev
- Game entry: https://minhub-world.pages.dev/game/
- MinHub 2 account entry: https://minhub2.mintube.workers.dev/go/minworld

## 게임 실행 구조

- MinWorld의 `/game/` 경로에서 Eaglercraft 웹 클라이언트를 iframe으로 표시합니다.
- 최상위 브라우저 주소와 사용자에게 공유하는 실행 링크는 MinWorld 도메인을 사용합니다.
- 게임 자체는 Eaglercraft 측에서 제공하며, MinWorld는 게임 엔진이나 Minecraft 클라이언트를 자체 제작하지 않습니다.
- Eaglercraft 내의 Multiplayer / Shared Worlds 기능을 이용합니다. MinWorld의 과거 자체 방 코드와는 별개입니다.

## 주의사항

- 외부 사이트가 iframe 삽입을 허용하지 않거나 브라우저 보안 정책으로 차단하면 임베드 방식은 실행되지 않을 수 있습니다. 이 경우 원본 사이트의 허용 또는 별도 배포 권한이 있는 클라이언트 빌드가 필요합니다.
- Eaglercraft 사이트의 제공 방식과 이용 조건은 해당 사이트의 최신 정책을 따릅니다.
- MinHub 2 계정 링크는 MinWorld 포털에서 제공됩니다. Eaglercraft 계정과 MinHub 계정은 자동으로 동일 계정이 되지 않습니다.

## 프로젝트 구성

- `index.html`: MinWorld 포털
- `game/index.html`: Eaglercraft 임베드 실행 화면
- `functions/api/auth/*`: MinHub 계정 연동 API
