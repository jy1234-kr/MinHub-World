# MinHub World

MinHub 계정 기반 Eaglercraft 서버 디렉터리의 별도 저장소입니다.

## 현재 구현
- Cloudflare Pages 정적 사이트 및 Pages Functions API
- Cloudflare D1 기반 월드 등록/목록/상세 조회
- 10자리 참가 코드 발급
- 서버 주소(WSS)와 Survival/Creative 정보 저장
- 생성 IP 기준 일일 등록 제한(10회), 소유자 쿠키 기반 삭제 API
- 반응형 다크 UI, 보안 헤더

## API
- `GET /api/rooms` : 최근 등록된 월드 최대 100개
- `GET /api/rooms?id=CODE` : 월드 상세 조회
- `POST /api/rooms` : JSON `{ "name": "...", "serverAddress": "wss://...", "mode": "survival" }`
- `DELETE /api/rooms` : 생성자 쿠키와 `{ "id": "..." }`로 삭제

## 중요한 제한
이 프로젝트는 월드 목록과 서버 접속 정보를 관리합니다. Cloudflare Pages/Functions는 Minecraft/Eaglercraft 게임 서버 프로세스를 실행하지 않습니다. 실제 멀티플레이를 위해서는 Eaglercraft 호환 서버 소프트웨어를 별도 VPS/서버에서 실행하고, TLS가 적용된 WSS 주소를 등록해야 합니다. 이 저장소에는 아직 검증된 Eaglercraft 게임 클라이언트가 포함되어 있지 않으므로 게임 실행 버튼을 실제 플레이 기능으로 표시하지 않습니다.

## MinHub SSO
- MinHub 2의 기존 계정 로그인과 연동합니다.
- MinHub 2 Worker가 90초 유효·1회용 Minecraft 인증 코드를 발급합니다.
- Pages Function이 MinHub 2에 코드를 검증하고, 성공 시 MinHub World 전용 HttpOnly 세션 쿠키를 발급합니다.
- 월드 등록과 삭제는 로그인된 MinHub 계정으로 제한합니다.
- MinHub 비밀번호는 MinHub World에서 입력하거나 저장하지 않습니다.

## Cloudflare
Pages project: `minhub-world`
D1 binding: `DB`
D1 database: `minhub-world`

Cloudflare Pages project settings must retain the production and preview D1 binding named `DB`.
