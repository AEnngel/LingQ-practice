# 오디세이 30편 — 영어 원문 + 한국어 대역

<https://aenngel.github.io/LingQ-practice/odyssey/>

빅정현(박정현) · "들려드리리나" 채널의 **The Odyssey 01~30** 낭독을 영어 원문과 한국어 대역으로
나란히 읽고, 문장마다 음성을 들으며 공부하는 페이지입니다. (2026-12-02 추가)

## 화면

- 01~30 편 칩(가로 스크롤) · 편별 `Books N`(호메로스 원서 권) · 낭독 길이 · 11개 챕터 이름
- 문장마다 **영어 원문 / 한국어 대역**, 줄을 누르면 그 문장 mp3 재생(없으면 기기 TTS로 대체)
- `한국어 보기/숨기기`, 읽기 속도 0.75~1.2x, `전체 이어듣기`, `학습 완료`(편별 체크)
- `▶ 원음 듣기` — 그 편의 유튜브 영상( youtube-nocookie 임베드 )을 페이지 안에서 재생
- 마지막으로 본 편·한국어 표시·속도·학습 완료는 브라우저 `localStorage`(`odyssey_v1`)에 저장
- 검색 노출을 막기 위해 `<meta name="robots" content="noindex, nofollow">` 를 넣었습니다.

## 데이터

```
index.html                 화면 전체(외부 라이브러리 없음)
data/index.json            30편 목록·11개 챕터·출처
data/ep01.json … ep30.json {no,title,books,ytid,dur,chapter,sents:[{en,ko,a}]}
audio/{a}.mp3              문장별 영어 음성 (a = 아래 FNV 해시)
```

- `en` 영어 원문, `ko` 한국어 대역, `a` mp3 파일 이름(해시). `ytid`는 유튜브 영상 ID, `dur`는 초.
- 음성은 Edge TTS `en-GB-SoniaNeural`. 파일 이름은 TTS에 넣은 문장 텍스트의 FNV-1a 32bit
  해시(8자리 16진수)라서 같은 문장은 파일 하나를 함께 씁니다(725문장 → 724개 파일, 약 15MB).
- 문장을 고치면 그 문장의 해시가 바뀌므로 mp3를 다시 만들어야 합니다.

## 원문과 출처

- 낭독 영상: <https://www.youtube.com/playlist?list=PLXmgbATZVBsn0hPpSlPyY7aRg4vzPABmw>
- 대본: 제작자가 영상 설명에 공개한 편별 대본 PDF(Notion). 바탕 글은 Homer, *The Odyssey*,
  Samuel Butler 역(1900, 퍼블릭 도메인)이며, 제작자가 이어 붙인 문장이 섞여 있습니다.
- 06편은 영상 설명이 05편 대본을 가리켜 개별 PDF가 없어, 전체 대본 PDF에서 05편 끝과 07편 시작
  사이 구간으로 본문을 복원했습니다.
- 한국어 대역은 학습용 번역입니다. 원음과 대본의 권리는 원저작자에게 있습니다.
