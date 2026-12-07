# MinHub World

MinHub 계정 기반 Eaglercraft Shared Worlds 디렉터리 및 자체 호스팅 게임 실행 화면.

## 현재 상태
- Pages: MinHub World 웹 UI 및 API
- D1: 월드 목록, 초대 코드, 소유자 정보
- SSO: MinHub 2 계정 연동
- `/game/`: MinHub 내부 게임 실행 화면
- `/client/`: 자체 호스팅 클라이언트 배치 경로(현재 빌드 파일 미포함)

## 게임 클라이언트 배포
현재 저장소에는 배포 권한이 확인된 완성 클라이언트 빌드가 포함되어 있지 않습니다. 따라서 게임 실행 화면은 외부 게임 사이트로 리다이렉트하지 않고, 클라이언트 파일이 없음을 명시합니다.

EaglercraftX 소스 저장소의 빌드 안내를 검토할 때는 해당 버전의 LICENSE와 Minecraft 리소스 배포 조건을 먼저 확인해야 합니다. 소스 코드가 공개되어 있다는 사실만으로 완성 게임 파일의 재배포 권한이 생기는 것은 아닙니다.

검증된 클라이언트 빌드를 확보한 경우 정적 클라이언트 파일을 `client/` 아래에 배치하고, 이 디렉터리의 안내 페이지를 실제 클라이언트 진입점으로 교체합니다. 파일명과 로딩 방식은 빌드 산출물에 맞춰 확인해야 합니다.

## 공유 월드 모델
- Shared Worlds는 호스트 브라우저에서 월드를 실행하는 P2P 모델입니다.
- MinHub는 방 이름과 초대 코드 등 디렉터리 메타데이터를 저장합니다.
- MinHub Pages/Workers는 게임 월드를 24시간 실행하는 서버가 아닙니다.
- 호스트가 브라우저를 종료하면 공유 월드 연결도 종료됩니다.

## API
- GET /api/rooms
- GET /api/rooms?id=MINHUB_ID
- POST /api/rooms
- DELETE /api/rooms

## Cloudflare
Pages project: minhub-world
D1 binding: DB
