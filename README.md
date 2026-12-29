# 아시안치매재단 명함 만들기

명함 위 글자를 눌러 고치고 인쇄 파일을 받는 웹 도구. 설치와 빌드가 없는 정적 페이지다.

- `cards.js` 명함 4종의 배치, 기본값, 주소와 전화. 재단 정보가 바뀌면 여기만 고친다 (`PLACES`, `CO`).
- `engine.js` 도면을 화면(SVG)과 인쇄 파일(EPS·AI·PDF)로 내보낸다.
- `app.js` 화면 동작. `logo.js` 재단 로고 벡터.
- 인쇄 규격: 성원애드피아 명함 양식. 작업 92×52 mm, 재단 90×50 mm, 왼쪽 앞면·오른쪽 뒷면, CMYK, 글자 윤곽선.
- 입력한 내용은 브라우저에만 저장된다.

로컬에서 볼 때: `python -m http.server` 실행 후 접속 (파일을 바로 열면 서체를 못 읽는다).

## 서체와 라이브러리
KoPubWorld 돋움 (한국출판인회의, 원본 파일 그대로 사용), Paperlogy (SIL OFL 1.1), pdf-lib·fontkit·qrcode-generator (MIT), JSZip (MIT/GPLv3).
재단 로고의 권리는 아시안치매재단에 있다.
