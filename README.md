# ent2 web
기존 only ent2 2.5.1의 로고, UI와 유저 검색, 프로필, 커뮤니티, 작품, 검색 기록 모듈을 옮긴 독립 사이트입니다. main 브랜치의 확장 프로그램은 수정하지 않았습니다.

## 배포
1. 저장소 Settings → Pages → Source: Deploy from a branch.
2. ent2-web / (root) 선택 후 Save.
3. https://entrykinetictypo.github.io/ent2-backup/ 로 접속합니다 (Pages 활성화 필요).

내부 경로: #/ent2/user, #/ent2/comm, #/ent2/project, #/ent2/history. 로컬 실행은 python -m http.server 8000 후 http://localhost:8000 접속.

## 제한
- 기존 data.json 스냅샷을 IndexedDB에 캐시합니다. 실시간 데이터가 아니며 공개 배포 전 데이터 공개 범위와 최신성 확인이 필요합니다.
- 프로필 상세, 작품 및 커뮤니티 조회는 playentry.org 공개 API의 CORS 허용과 권한에 의존합니다. 연결 실패 시 안내 및 공식 프로필 링크를 표시합니다.
- 엔트리 로그인 쿠키/CSRF 토큰은 전송하지 않습니다. 팔로잉, 학급 등의 로그인 전용 기능은 제한합니다. 비공개 작품은 표시하지 않습니다.
- 확장 프로그램 전용 삽입/팝업/백그라운드 기능은 제외합니다.
- API가 외부 사이트 요청을 허용하지 않는 경우 정식 권한을 확보한 공개 API 또는 승인된 백엔드가 필요합니다. 우회용 공개 프록시는 사용하지 않습니다.
- JavaScript 구문 검사 완료. 실제 브라우저 및 공개 API 연동 테스트는 아직 필요합니다.
