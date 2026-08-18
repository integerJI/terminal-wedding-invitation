# Terminal Wedding Invitation

개발자를 위한 모바일 터미널 콘셉트의 청첩장입니다. 실제 터미널처럼 접속 명령을 타이핑한 뒤, 버튼으로 청첩장 정보를 조회할 수 있습니다.

- 모바일 우선 반응형 화면
- SSH 접속을 흉내 낸 타이핑 애니메이션
- 설정값으로 바뀌는 웨딩 케이크 ASCII 아트
- 초대글, 예비부부 소개, 날짜, 장소, 지도, 연락처, 계좌 명령어
- 별도 서버나 빌드 과정 없이 GitHub Pages 배포

## 빠른 시작

1. 이 저장소를 Fork하거나 다운로드합니다.
2. `wedding.config.js`의 예제 정보를 실제 정보로 바꿉니다.
3. 저장소 루트에서 로컬 서버를 실행합니다.
4. 브라우저에서 청첩장을 확인한 뒤 GitHub Pages로 배포합니다.

Python이 있다면:

```bash
python -m http.server 8080
```

브라우저에서 <http://localhost:8080/>을 엽니다. Windows에서 Node.js 테스트를 실행할 때는 다음 명령을 사용합니다.

```powershell
npm.cmd run verify
```

macOS나 Linux에서는 Node.js 내장 테스트 명령을 직접 실행할 수 있습니다.

```bash
node --test
```

## 청첩장 정보 수정

일반적으로 `wedding.config.js`만 수정하면 됩니다.

| 설정 | 설명 | 예시 |
| --- | --- | --- |
| `couple.groom` | 신랑 한글 이름 | `김개발` |
| `couple.bride` | 신부 한글 이름 | `이코딩` |
| `couple.groomEnglish` | 케이크에 표시할 신랑 영문 이름 | `DEV KIM` |
| `couple.brideEnglish` | 케이크에 표시할 신부 영문 이름 | `CODING LEE` |
| `couple.groomIntro` | 신랑 소개 | `평생 함께 디버깅하고 싶은 사람` |
| `couple.brideIntro` | 신부 소개 | `매일을 함께 배포하고 싶은 사람` |
| `wedding.date` | 시간대가 포함된 결혼식 일시 | `2026-10-24T13:00:00+09:00` |
| `wedding.venue` | 예식장 이름 | `오픈소스 웨딩홀` |
| `wedding.address` | 예식장 주소 | `서울시 예시구 예시로 123` |
| `wedding.mapUrl` | `https://`로 시작하는 지도 링크 | `https://map.naver.com/...` |
| `invitation` | 초대 문구 배열 | `['소중한 분들을 초대합니다.']` |
| `contacts` | 연락처 목록 | 신랑·신부 이름과 전화번호 |
| `accounts` | 계좌 목록 | 구분, 은행, 계좌번호, 예금주 |

케이크 중앙의 영문 이름은 한 줄에 들어가도록 짧게 작성하는 것을 권장합니다. 날짜는 설정한 일시를 기준으로 `October 24th`와 같은 형식으로 자동 표시됩니다.

## AI 에이전트로 내 청첩장 만들기

아래 요청문을 복사한 뒤 대괄호 부분을 실제 정보로 바꾸어 GPT나 코딩 AI 에이전트에 전달할 수 있습니다.

```text
이 저장소는 터미널 스타일 모바일 청첩장이다.

wedding.config.js만 수정해서 아래 정보로 청첩장을 만들어줘.
- 신랑 한글 이름: [이름]
- 신부 한글 이름: [이름]
- 신랑 영문 이름: [짧은 영문 이름]
- 신부 영문 이름: [짧은 영문 이름]
- 신랑 소개: [소개]
- 신부 소개: [소개]
- 결혼식 일시: [ISO 8601 형식, 예: 2026-10-24T13:00:00+09:00]
- 예식장: [장소]
- 주소: [주소]
- 지도 URL: [https URL]
- 초대 문구: [한 줄씩 작성]
- 연락처: [구분, 이름, 전화번호]
- 계좌 정보: [필요한 경우에만 구분, 은행, 계좌번호, 예금주]

작업 규칙:
1. app.js의 ASCII 아트와 jgs 서명은 수정하거나 제거하지 마.
2. THIRD_PARTY_NOTICES.md와 LICENSE를 삭제하거나 변경하지 마.
3. 입력받지 않은 개인정보를 추측해서 만들지 마.
4. 기존 HTML 구조와 애니메이션은 변경하지 마.
5. 수정 후 npm.cmd run verify를 실행하고 결과를 알려줘.
6. Git 커밋이나 원격 저장소 push는 내가 별도로 요청할 때만 해.
```

계좌번호를 사용하지 않으려면 화면 버튼과 설정 데이터를 함께 제거해야 합니다. AI 에이전트에 “account 명령어와 관련 설정을 모두 제거해줘”라고 별도로 요청하세요.

## 명령어

| 화면 버튼 | 터미널 명령 | 표시 내용 |
| --- | --- | --- |
| `invitation` | `cat invitation.txt` | 초대 문구 |
| `couple` | `whoami` | 신랑·신부 소개 |
| `date` | `date` | 결혼식 일시 |
| `venue` | `pwd` | 예식장과 주소 |
| `map` | `open map` | 지도 링크 |
| `contact` | `contact` | 전화 연결 링크 |
| `account` | `cat account.txt` | 계좌 정보 |
| `clear` | `clear` | 화면 초기화 |

## GitHub Pages 배포

1. 변경 내용을 GitHub 공개 저장소에 올립니다.
2. 저장소의 **Settings → Pages**로 이동합니다.
3. **Build and deployment**에서 **Deploy from a branch**를 선택합니다.
4. 기본 브랜치(`main` 또는 `master`)와 `/ (root)`를 선택해 저장합니다.
5. GitHub가 표시한 공개 주소에서 모바일 화면과 링크를 확인합니다.

## 개인정보와 공개 저장소 주의

GitHub Pages, Git 기록, `wedding.config.js`의 내용은 모두 공개될 수 있습니다.

- 공개에 동의한 이름, 전화번호, 주소만 입력하세요.
- 계좌번호는 필요할 때만 사용하세요.
- 실수로 올린 개인정보는 파일에서 지우는 것만으로 Git 기록에서 완전히 사라지지 않습니다.
- 지도 URL이나 다른 링크에 비공개 토큰을 넣지 마세요.
- 예제 데이터는 모두 가짜이므로 실제 배포 전에 반드시 교체하거나 제거하세요.

## ASCII 아트 저작권과 이용 조건

인트로의 `wedding cake-4 w/risers between layers` ASCII 아트는 Joan G. Stark(`jgs`)의 저작물입니다.

- 원본: <https://oldcompcz.github.io/jgs/joan_stark/wedding.html>
- 원작자 이용 안내: <https://oldcompcz.github.io/jgs/joan_stark/please.html>
- 아트 안의 `jgs` 서명을 유지해야 합니다.
- 원작자 안내는 개인적·비상업적 사용을 조건으로 제시합니다.
- 영문 이름과 날짜를 바꿔도 `jgs`를 제거하면 안 됩니다.
- 상업적 이용, 수익화 또는 이용 범위가 불분명한 배포에서는 해당 아트를 제거하거나 원작자의 별도 허락을 받아야 합니다.

화면에는 별도 출처 링크를 표시하지 않지만, 저장소의 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 원작자와 출처, 변경 내용, 이용 조건을 기록합니다. 이 안내는 법률 자문이 아니며 특정 이용이 적법하다는 보증이 아닙니다.

## 라이선스

이 프로젝트가 직접 작성한 코드는 [MIT License](LICENSE)로 배포됩니다. Joan G. Stark의 ASCII 아트는 MIT License에 포함되지 않으며 별도의 이용 조건을 따릅니다. 따라서 이 저장소를 Fork하거나 재배포하는 사람은 코드 라이선스와 아트 이용 조건을 각각 확인해야 합니다.
