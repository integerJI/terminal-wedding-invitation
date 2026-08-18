# Terminal Wedding Invitation

개발자를 위한 모바일 터미널 콘셉트의 청첩장입니다. 서버와 빌드 과정 없이 GitHub Pages에서 동작합니다.

## 빠른 시작

1. 저장소를 Fork하거나 다운로드합니다.
2. `wedding.config.js`의 이름, 소개, 날짜, 장소, 지도 링크, 연락처, 계좌 정보를 수정합니다.
3. `index.html`을 열어 내용을 확인합니다.
4. 저장소의 Settings → Pages에서 배포 브랜치를 선택합니다.

## 설정

`wedding.config.js`만 수정하면 접속 명령의 날짜와 모든 명령 결과가 함께 바뀝니다. 날짜는 시간대가 포함된 ISO 8601 형식인 `2026-10-24T13:00:00+09:00`처럼 입력합니다. 지도 링크는 `https://`로 시작해야 합니다.

## 개인정보 주의

GitHub Pages와 `wedding.config.js`의 내용은 모두 공개됩니다. 이름, 주소, 전화번호, 계좌번호에는 공개에 동의한 정보만 입력하세요. 예제 값은 가짜 데이터이므로 배포 전에 반드시 확인하세요.

## 로컬 확인과 테스트

`index.html`을 브라우저에서 직접 열거나 저장소 루트에서 정적 파일 서버를 실행해 확인합니다. Python이 설치돼 있다면 `python -m http.server 8080` 실행 후 `http://localhost:8080/`을 엽니다. Node.js가 설치되어 있다면 `node --test`로 자동 검증을 실행할 수 있습니다.

## GitHub Pages 배포

GitHub 저장소의 Settings → Pages → Build and deployment에서 `Deploy from a branch`를 선택하고, 기본 브랜치(`main` 또는 `master`)의 `/ (root)`를 저장합니다. 표시된 공개 주소에서 청첩장을 확인합니다.

## 명령어

`cat invitation.txt`, `whoami`, `date`, `pwd`, `open map`, `contact`, `cat account.txt`, `clear`를 화면 버튼으로 실행할 수 있습니다.

## 라이선스

[MIT License](LICENSE)로 배포됩니다. 개인 정보만 자신의 결혼식 정보로 교체해 자유롭게 사용하고 수정할 수 있습니다.
