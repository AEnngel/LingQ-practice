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
