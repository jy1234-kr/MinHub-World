# MinHub World

MinHub 계정으로 이용하는 Eaglercraft 기반 브라우저 마인크래프트 허브의 별도 저장소입니다.

## 현재 포함된 기능
- 반응형 MinHub World 랜딩 페이지
- Cloudflare Worker + Durable Object 기반 월드 대기실 API
- 월드 생성 및 목록 조회

## 아직 연결해야 하는 기능
1. **Eaglercraft 클라이언트**: 사용 권한과 배포 조건을 확인한 클라이언트 빌드를 `game/index.html` 경로에 배치하고, 게임 실행 링크를 연결합니다. 이 저장소에는 클라이언트 바이너리를 임의로 포함하지 않습니다.
2. **실제 멀티플레이**: 현재 월드 목록/생성은 대기실 기능입니다. 게임 내 접속은 선택한 Eaglercraft 버전의 Shared Worlds 또는 호환 서버 방식에 맞춰 별도로 구현해야 합니다. 현재 API만으로 게임 서버가 실행되는 것은 아닙니다.
3. **MinHub SSO**: MinHub 인증 서비스의 실제 엔드포인트와 토큰 검증 방식을 확인한 뒤 일회용 인증 코드 교환을 연결합니다. Minecraft 사이트가 MinHub 비밀번호를 직접 받거나 저장하면 안 됩니다.

## Cloudflare 배포
- Cloudflare에서 이 저장소를 Pages/Workers 프로젝트로 연결합니다.
- Wrangler 설정과 Durable Objects 지원 상태를 확인하고 배포합니다.
- 무료 요금제에는 요청량 및 저장공간 제한이 적용될 수 있습니다.

## API
- `GET /api/rooms`: 월드 목록
- `POST /api/rooms` JSON `{"name":"월드 이름"}`: 월드 대기실 생성

이 프로젝트는 초기 골격이며, 실제 게임 연결과 SSO는 아직 완료되지 않았습니다.