# 추가 공부 — 영문법 19규칙 · 라틴어 6개 격

<https://aenngel.github.io/LingQ-practice/extra-study/>

엔젤 님이 보내신 사진 **“25 GRAMMAR RULES They Never Taught You in School” 1~19번**(2027-01-02)과
**라틴어 6개 격 + 미니 퀴즈 + 독학 로드맵**을 한 화면에 모은 정적 페이지입니다. (2027-01-02 추가)

## 화면 (탭 2개)

### 📐 영문법 19규칙
- 번호 · 제목 · 한 줄 뜻 · 쉬운 설명 · 예문 2개(영어 · 영국식 RP 한글 발음 · 한국어 뜻)
- 사진 속 AI 오타 교정: `smoll`→`small`, `SINQULAR`→`singular`, `3↓`→`3+`, `Whoseø`→`Whose`, `(HOST)` 삭제
- 보충 메모: 6번(현대 영어의 split infinitive는 자연스러움), 7번(실제 말·글에서 since도 이유로 씀), 15번(lie-lay-lain / lay-laid-laid), 16번(COULD OF는 잘못된 철자)
- 예문마다 `🔊` — 기기 영국식 영어(`en-GB`) 음성(Web Speech API)

### 🏛️ 라틴어 6개 격 (puella, 소녀)
- 6개 격 카드: 주격·속격·여격·대격·탈격·호격 — 한국어 조사 역할 · 형태 · 한글 발음 · 뜻 (탈격 `puellā`의 ā는 보라색 밑줄)
- 핵심 예문 `Puella rosam amat.` = `Rosam puella amat.` (어순이 바뀌어도 뜻이 같음)
- 🧩 미니 퀴즈 3문제 — 보기를 누르면 바로 정답(초록)·오답(빨강)과 해설 표시
- 🗣️ 고전식 발음 4표현: `salvē` `살웨-` · `grātiās tibi agō` `그라-티아-스 티비 아고-` · `puella` `푸엘라` · `puellam` `푸엘람`
- 🗺️ 독학 4단계 로드맵 표: 0단계 1~2주 / 1단계 약 200시간 / 2단계 약 450시간 / 3단계 약 850시간
  — 출처 <https://koranshobo.com/study-map/la> (香蘭書房 「ラテン語上達完全マップ」)
- 🔗 무료 원전 사이트: <https://dcc.dickinson.edu/> · <https://www.perseus.tufts.edu/>

## 공통
- `📝 메모`(`assets/fixnotes.js`) — 페이지 이름 `추가 공부`
- 상단 `.gnav` — 14번째 항목 `📐 추가 공부` (`gnav-14` 레이아웃, `assets/gnav.css`)
- `<meta name="robots" content="noindex, nofollow">`

## 발음 표기 규칙
- 100% 순수 한글, 영국식 RP (IPA·기호·성조 숫자 없음) — 라틴어는 고전식 기준
- 강세: 강세 음절 1글자만 보라색 굵은 밑줄(`#7c3aed`) — 데이터에는 `[강]`을 음절 앞에 적고 렌더링에서 바꿉니다.
- 장음: 음절 뒤 `-` (워-터 · 스피-킹)
- v/f 음가: `v`·`f` 접두 (f뷰-어 · f퍼-더 · 어f펙트)

## 데이터 (index.html 안 스크립트)
- `RULES` — `{n, t(제목), k(한 줄 뜻), d(설명), note(보충), ex:[[영어, 발음, 뜻, 표시]]}` 19개
- `CASES` — 6격 · `QUIZ` — 3문제 · `PHRASES` — 4표현 · `ROADMAP` — 4단계
