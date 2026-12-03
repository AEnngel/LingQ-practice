# 영상·강의 학습 (video-lectures)

`https://aenngel.github.io/LingQ-practice/video-lectures/`

영상·강의를 **핵심 정리 · 표현 · 확인 퀴즈 · 문장별 스크립트**로 복습하는 화면입니다.
상단 통합 바의 `🎬 영상·강의`로 들어옵니다.

## 담긴 자료 (2026-12-02)

| 자료 | 원본 | 내용 |
|---|---|---|
| Stanford CS229 · Building LLMs | youtube.com/watch?v=9vM4p9NN0Ts | 핵심 정리(Part 1~6·꼭 가져갈 5가지), 주요 표현 20선, 퀴즈 15문항(OX 5·4지선다 5·상황 5), **강의 스크립트 1,286문장**(영어 원문 · 영국식 RP 한국어 발음 · 한국어 뜻) |
| X 영상 · 여성인권 | x.com/poiuy890123/status/2089724445246226481 | 핵심 정리 4단계, 핵심 문장 3, 표현 15선, 퀴즈 10문항 |
| 유튜브 · 한미 정상회담 | youtu.be/lww_zruNO8o | 영상 정보·흐름·핵심 논점 4, 표현 15선, 퀴즈 10문항 |

- 발음 표기는 **100% 순수 한글**(영국식 RP), 강세는 `[강]`으로 표기합니다.
- 자료는 `data/cs229.json` · `data/x-femrights.json` · `data/lww.json`에 있고, 화면은 `index.html` + `app.js` 하나로 동작합니다.
- 소리는 기기 음성(`speechSynthesis`, 영어는 en-GB 우선)으로 재생하며 배속 0.7~1.5x를 고를 수 있습니다.
- `📝 메모`는 다른 탭과 같은 `lingq_practice_fix_notes_v1` 저장소를 씁니다.
- 생성 스크립트: `/workspace/video-lectures-build/gen.py`(원본 `cs229_llm_summary/content.py`, `cs229_llm_script/part*_rows.json`, `work_x_femrights/build.py`, `tmp_lww/build_pdf.py`에서 뽑음).

## 2026-12-03 수정 (v2)

- **한미 정상회담 ‘영상 흐름’** — 표 셀에 PDF `Paragraph` 객체의 repr 문자열이 그대로 들어가
  (`Paragraph('caseSensitive': 1 …` ) 화면이 깨지던 문제를 고쳤습니다. `tmp_lww/build_pdf.py` 의 `flow`
  객체에서 `.text` 만 뽑아 넣습니다(`video-lectures-build/gen.py` 도 같은 방식으로 수정).
- **X 여성인권 ‘핵심 문장 3’** — 영어 원문·한국어 뜻만 있던 것을 영국식 RP 순수 한글 발음 줄과 함께
  표시하도록 `quotes` 를 `[영어, 발음, 뜻]` 로 확장했습니다.
- **한미 정상회담 표현 15** — 발음 끝에 붙어 있던 `[강]`(예: `컴펏 위민 [강]`)을 실제 강세 음절로 옮겼습니다.
- **X 여성인권 표현 15** — 한국어 쓰임 설명에 붙어 있던 `🔊 예문`(한국어를 영어 음성으로 읽던 단추)을 없애고
  `쓰임 ·` 설명으로 표시합니다.
- **강의 스크립트** — 화면 안내(“문장을 누르면 그 문장을 읽어 줍니다”)대로 문장 줄을 눌러도 재생되게 했습니다.
- **📝 메모 위치** — `window.__lqMemoLoc` 초기화 조건 때문에 강의·탭 위치가 기록되지 않던 문제를 고쳤습니다.
