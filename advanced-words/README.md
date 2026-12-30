# 고급 영단어 37개 — Oxford 5000 C1 25 · 고급스럽게 들리는 영단어 12

<https://aenngel.github.io/LingQ-practice/advanced-words/>

두 X 게시물의 고급 영단어를 탭으로 나눠 공부하는 정적 페이지입니다. (2026-12-30 추가)

- **📕 Oxford 5000 C1 25개** — X `@ingiIizdiIim` 「Oxford 5000 Kelime Listesine Göre C1 Kelime Tekrarı」(2026-12-30 기준, 튀르키예어 원문)
  <https://x.com/ingiIizdiIim/status/2138022180386726327>
- **✨ 고급스럽게 들리는 영단어 12개** — X `@hermionyyye` (Miss Ririn_English) 「KATA2 BAHASA INGGRIS YANG TERDENGAR MAHAL - PT. 6」(인도네시아어 원문)
  <https://x.com/hermionyyye/status/2137944037743292786>

## 화면

- 상단 탭 2개(Oxford 5000 C1 25개 · 고급스럽게 들리는 영단어 12개)로 목록을 나눠 봅니다. 기본은 Oxford 탭.
- 카드마다 번호 · 영어 단어 · **한국어 발음(영국식 RP)** · 한국어 뜻 · 짧은 예문 · 예문 뜻
- `🔊 발음 듣기`(단어) · 예문 옆 `🔊`(예문) — **영국식 RP 여성 음성 MP3**(Edge TTS `en-GB-SoniaNeural`)를 jsDelivr CDN에서 받아 재생. 재생 중인 버튼은 노란색으로 바뀌고, 같은 버튼을 다시 누르면 정지합니다. CDN이 실패하면 `raw.githubusercontent.com` 미러 → 그래도 실패하면 기기 영국식 영어(`en-GB`) TTS(`speechSynthesis`)로 읽습니다.
- `📝 메모`(assets/fixnotes.js)로 고칠 점을 적어 두면 다른 화면과 같은 메모 저장소에 쌓입니다.
- 정적 페이지 — 자동 업데이트 없음(목록 고정).
- 검색 노출을 막기 위해 `<meta name="robots" content="noindex, nofollow">`.

## 발음 표기 규칙

- 100% 순수 한글, 영국식 RP (IPA·기호·성조 숫자 없음)
- 강세: 강세 음절 1글자만 보라색 굵은 밑줄(`#7c3aed`) — 데이터에는 `[강]`을 음절 앞에 적고 렌더링에서 바꿉니다.
- 장음: 음절 뒤 `-` (아-티큘레이트 · v버-스 · 루-크러티v브 · 프리쥬-머블리 · f포-튜-이투스)
- v/f 음가: `v`·`f` 접두 (v버 · f퍼 · f포 · v브)

## 음원 (AEnngel/LQ-file)

- 폴더: `advanced-words/audio/` — 74개(단어 37 · 예문 37), 음성 `en-GB-SoniaNeural`(Edge TTS, 영국식 RP 여성)
- CDN: `https://cdn.jsdelivr.net/gh/AEnngel/LQ-file@main/advanced-words/audio/{번호}-{단어}.mp3`, 예문은 `{번호}-{단어}-ex.mp3`
- 번호는 페이지 데이터 순서(Oxford 01~25 → 고급 26~37). 예: `01-abolish.mp3`, `01-abolish-ex.mp3`, `37-ostentatious-ex.mp3`
- 미러: `https://raw.githubusercontent.com/AEnngel/LQ-file/main/advanced-words/audio/`
- 목록·크기·길이: `advanced-words/audio/index.json`

## 데이터 (index.html 안 `OXFORD` · `ADVANCED`)

`[번호, 영어, 발음, 뜻, 예문, 예문 뜻]` 형식 — `OXFORD` 25줄, `ADVANCED` 12줄. 상단 `.gnav`(gnav-13)는 통합 내비게이션입니다.
