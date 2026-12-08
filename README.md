# MinHub World

MinHub 2에서 접근하는 MinWorld 게임 포털입니다.

## 배포
- Cloudflare Pages project: `minhub-world`
- Production URL: https://minhub-world.pages.dev
- Game entry: https://minhub-world.pages.dev/game/
- MinHub 2 account entry: https://minhub2.mintube.workers.dev/go/minworld

## 게임 클라이언트 구조
- `/game/`은 외부 게임 사이트로 리다이렉트하지 않습니다.
- 페이지는 동일 출처의 `/game/client/index.html`을 확인한 뒤, 파일이 있으면 MinWorld 내부 iframe에서 실행합니다.
- 클라이언트가 아직 배치되지 않았다면 필요한 경로와 상태를 표시합니다.
- 빌드 결과를 배치할 때는 `game/client/index.html`과 그 파일이 참조하는 모든 JS/CSS/리소스를 함께 배치해야 합니다.

## Eaglercraft 소스 검토
검토 대상: https://github.com/3kh0/eaglercraft-1.8

해당 저장소 README에 따르면 저장소에는 브라우저 호환 코드, 패치 및 빌드 도구가 있지만 Minecraft 원본 소스와 리소스는 포함되지 않습니다. 저장소의 LICENSE는 All Rights Reserved이므로, 저장소 전체 또는 빌드 결과물을 임의로 복제·재배포하지 않습니다. 클라이언트 빌드 및 배포는 권리자가 허용한 조건과 사용자가 적법하게 제공한 필수 입력 파일을 확인한 뒤 진행해야 합니다.

## 현재 상태
- MinWorld 내부 클라이언트 로더: 구현
- 빌드된 클라이언트 파일: 미배치
- MinWorld 전용 멀티플레이 서버: 미구성
- MinHub 계정과 게임 계정의 자동 SSO: 미구성

## 프로젝트 구성
- `index.html`: MinWorld 포털
- `game/index.html`: 동일 출처 Eaglercraft 클라이언트 로더
- `functions/api/auth/*`: MinHub 계정 연동 API
