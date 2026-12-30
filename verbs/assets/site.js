/* 동사 변화 · 구동사 공용 — 음성(TTS·MP3), 토스트, 작은 도구들
   26lang-quiz/assets/app.js 의 음성 처리를 이 두 화면에 맞게 줄여 옮겼다. */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
/* 발음 강세·장음 — 강세는 정확히 한 음절(한 글자)만 보라색 굵은 밑줄,
   장음은 그 음절 바로 뒤에 '-'. 낱말 끝 [강]은 첫 음절을 강조하고,
   강세가 첫 음절이 아닌 낱말은 STRESS_AT에 적어 둔다. */
var STRESS_AT = {
  '제네트':1, '존고러오라러':1, '터나르':1, '키뉴치터니':1, '메그프로발':1, '이좀라저':1, '우탄':1, '터란':1,
  '이겐':1, '샤라너크':1, '에베데트':1, '엘셰타르':1, '죌드셰그오스타이':1, '죌드셰게트':1, '메그네지':1, '퍼저스토반':1,
  '베귈':1, '볼트보르':1, '인카브':1, '피자트':1, '세크레녜벤':1, '버러미트':1, '어미트':1, '펠베헤트':1,
  '소크냐':1, '세크레니벤':1, '메레그':1, '나드라고트':1, '버러미옌':1, '나드라그':1, '아기나크':1, '비셸리':1,
  '메레게':1, '소크냐반':1, '쉬레테슈너피':1, '부리야버':1, '멘니':1, '부리버':1, '이데게시':1, '세레티':1,
  '엘메지':1, '메지':1, '에쥐슈트':1, '냐크란초트':1, '냐크란츠':1, '어런':1, '머치커':1, '냐크란촌':1,
  '리러':1, '메그베시':1, '레메리':1, '레카낙':1, '테체니':1, '미클로시':1, '민덴':1, '레겔':1,
  '코란':1, '이시크':1, '에지':1, '테아트':1, '어즈':1, '어우토야발':1, '돌고즈니':1, '문카여':1,
  '케즈되디크':1, '서카치':1, '벤데게크':1, '쇼크':1, '퀴뢴뵈죄':1, '오르사그보울':1, '버라차고시크':1, '볼도그':1,
  '어미코르':1, '베세르게트':1, '벤데게켈':1, '어코르':1, '어널머시':1, '이로더이':1, '문카야트':1, '이즈걸머사브':1,
  '세레트':1, '바샤롤니':1, '베셀게트니':1, '터랄니':1, '볼티':1, '이슈콜라반':1, '페테르네크':1, '케베시':1,
  '미팅에크':1, '뢰비드':1, '쉬네테케트':1, '메헤트':1, '하재':1, '레겔리트':1, '벤데게크네크':1, '니엘베트':1,
  '베세르네크':1, '버라차고시':1, '엠베렐':1, '투드':1, '터라르코즈니':1, '유디트낙':1, '사미토게프':1, '케페르뉴트':1,
  '사미토게페헤즈':1, '페케테':1, '베시':1, '케스펜젤':1, '호스날':1, '케스펜스트':1, '너됴니':1, '어조크':1,
  '프로발':1, '어우토여':1, '인둘':1, '버인둘':1, '네지':1, '볼토크':1, '야르토크':1, '케슈테크':1,
  '되은퇴트':1, '부스알':1, '레메르테':1, '케시크':1, '어코르트':1, '케슈니':1, '엘쇠':1, '레기':1,
  '텐니':1, '죄버레':1, '이덴':1, '엘쾰트외즈니':1, '릴러':1, '치푀트':1, '어커르':1, '벤니':1,
  '치노시':1, '치푀':1, '치푀볼트번':1, '펠프로바알':1, '엘뢰쇠르':1, '피로시':1, '케녤메시':1, '네지벤외트에제르':1,
  '포린트':1, '레테시':1, '볼트보올':1, '문카보올':1, '문커헤예엔':1, '어우토파얀':1, '마르크칼':1, '허러드니':1,
  '어우토파여':1, '투주폴트':1, '메르게시':1, '어우토야반':1, '민디그':1, '주폴트':1, '민덴놉':1, '모토르케레크파르트':1,
  '헤예트':1, '프로바여':1, '베인디터니':1, '어우토야트':1, '이지':1, '메네트렌데트':1, '바로시':1, '부소크':1,
  '러슈어크':1, '폰토션':1, '자르너크':1, '우지':1, '호지':1, '엘케슈니':1, '문카볼':1, '켈레크':1,
  '이소크':1, '어우토믈':1, '메제크':1, '문캄':1, '버조크':1, '투도크':1, '베세르게테크':1, '보레':1,
  '기리':1, '그와이흐':1, '코기드':1, '부이티':1, '흘루글리드':1, '글레디드':1, '시아라드':1, '이에이호에드':1,
  '기베일가르':1, '하피스':1, '버라트야트':1, '어바웃':2, '어바우트':2, '어겐':2, '어나더':2, '어너더':2,
  '비코즈':2, '컴퓨터':2, '컴퓨터즈':2, '디사이드':2, '디사이디드':2, '디사이즈':2, '익사이티드':2, '익사이팅':2,
  '익스펜시브':3, '익스펙팅':3, '어프레이드':3, '어슬립':2, '어레인지':2, '어레인지즈':2, '캐퍼티어리어':3, '일렉트로닉':4,
  '일렉트로닉스':4, '인스테드':3, '릴레이티드':2, '릴랙스':2, '투데이':2, '투게더':2, '투모로':2, '버케이션':3,
  '베지터블':2, '유니버시티':3, '프러페셔널':3, '프리페어링':3, '어클록':2, '어클락':2, '비포':2, '비f포':2,
  '이그잼즈':3, '프러스트레이티드':5, '피아노':2, '티비':2, '알렉스의':1
};
function pronUnits(t) {
  var u = [], i = 0;
  while (i < t.length) {
    var c = t.charAt(i);
    if ((c === 'v' || c === 'f') && /[가-힣]/.test(t.charAt(i + 1))) { u.push([i, i + 2]); i += 2; }
    else if (/[가-힣]/.test(c)) { u.push([i, i + 1]); i += 1; }
    else i += 1;
  }
  return u;
}
function stressToken(tok) {
  var base = '', marks = [], i = 0;
  while (i < tok.length) {
    if (tok.charAt(i) === '[') {
      var e = tok.indexOf(']', i);
      if (e > i) {
        var tag = tok.slice(i, e + 1);
        if (tag === '[강]' || tag === '[장]' || tag === '[강·장]') { marks.push({ t: tag, at: base.length }); i = e + 1; continue; }
      }
    }
    base += tok.charAt(i); i += 1;
  }
  var units = pronUnits(base);
  if (!units.length) return base;
  var idx = -1, longs = {}, a, b;
  var comb = null, mk = null, stressCount = 0;
  for (a = 0; a < marks.length; a++) {
    if (marks[a].t === '[강·장]' && !comb) comb = marks[a];
    if (marks[a].t === '[강]') { stressCount += 1; if (!mk) mk = marks[a]; }
  }
  if (comb) {
    for (a = 0; a < units.length; a++) if (units[a][1] <= comb.at) idx = a;
  } else if (mk) {
    var key = String(base).replace(/[^가-힣vVfF]/g, '');
    var hit = STRESS_AT[base];
    if (hit == null) hit = STRESS_AT[key];
    if (hit != null && hit > 0) idx = Math.min(hit, units.length) - 1;
    else if (stressCount > 1) idx = 0;
    else {
      idx = -1;
      for (a = 0; a < units.length; a++) if (units[a][0] === mk.at) { idx = a; break; }
      if (idx < 0) idx = 0;
    }
  }
  for (a = 0; a < marks.length; a++) {
    if (marks[a].t !== '[장]' && marks[a].t !== '[강·장]') continue;
    var last = -1, next = -1;
    for (b = 0; b < units.length; b++) {
      if (units[b][1] <= marks[a].at) last = b;
      else if (next < 0 && units[b][0] >= marks[a].at) next = b;
    }
    if (last >= 0) longs[last] = 1;
    else if (next >= 0) longs[next] = 1;
  }
  var out = '', prev = 0;
  for (a = 0; a < units.length; a++) {
    out += base.slice(prev, units[a][0]);
    var txt = base.slice(units[a][0], units[a][1]);
    out += (a === idx) ? '<span class="pron-stress">' + txt + '</span>' : txt;
    prev = units[a][1];
    if (longs[a]) out += '-';
  }
  return out + base.slice(prev);
}
function stressMarkHtml(s) {
  return esc(String(s == null ? '' : s)).replace(/[^\s<>\[\]&()（）]*(?:\[(?:강·장|[강장])\][^\s<>\[\]&()（）]*)+/g, stressToken);
}
/* 피치·성조 태그 — 루트 index.html의 formatTags와 같은 초록 배지로 그린다.
   [평판]·[첫높]·[중높]·[끝높]·[높평]·[올림]·[낮꺾]·[내림]·[경성]·[높상]·[중평]·[낮내]·[낮상]·[낮평] */
var TONE_TAG = '(?:높평|올림|낮꺾|내림|경성|높상|중평|낮내|낮상|낮평|평판|첫높|중높|끝높)';
/* [높평] 한 개, [낮꺾·올림]처럼 ·로 이어 붙인 묶음까지 배지로 */
var TAG_TONE_RE = new RegExp('\\[(' + TONE_TAG + '(?:·' + TONE_TAG + ')*)\\]', 'g');
function formatTags(s) {
  return stressMarkHtml(s).replace(TAG_TONE_RE, '<span class="tag-tone">[$1]</span>');
}
function stressHtml(s) {
  return formatTags(s);
}

const store = {
  get(k, d) { try { const v = localStorage.getItem('lqpv.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('lqpv.' + k, JSON.stringify(v)); } catch (e) { } }
};

let toastTimer = null;
function toast(msg, ms) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), ms || 2800);
}

/* 상단 바 높이 → 머리 고정 위치, 현재 페이지 메뉴를 가운데로 */
(function navFit() {
  const n = document.querySelector('.gnav');
  if (!n) return;
  function set() { document.documentElement.style.setProperty('--gnav-h', n.getBoundingClientRect().height + 'px'); }
  function center() {
    const c = n.querySelector('[aria-current="page"]');
    if (c && n.scrollWidth > n.clientWidth) n.scrollLeft = Math.max(0, c.offsetLeft - (n.clientWidth - c.offsetWidth) / 2);
  }
  set(); center();
  addEventListener('resize', () => { set(); center(); });
  addEventListener('orientationchange', () => { set(); center(); });
})();

/* ------------------------------------------------------------------ 음성 */
/* 저장소 루트 audio/<언어>/<텍스트해시>.mp3 — index.json({"hashes":{"cy":[...]}})을 조회한다.
   미니스토리 화면(index.html)과 같은 해시 규칙(tools/gen_audio.py)을 쓴다.
   2호(LingQ-PRactice_Plus)로 옮긴 음원은 index.json 의 "plus"/"plus_base" 를 본다(1호 index.html audioUrlFor 와 같은 순서). */
const AUDIO_BASE = '../audio/';
/* 2호 저장소 audio/ 기본 주소 — index.json 의 plus_base 가 있으면 그 값으로 덮어쓴다 */
const PLUS_AUDIO_BASE = 'https://raw.githubusercontent.com/AEnngel/LQ-file/main/plus-audio/audio/';
/* 옛 26lang-quiz 쪽 음원(ga·cy)도 함께 본다 — 루트에 없을 때만 */
const QUIZ_AUDIO_DIR = { 'ga': 'ga', 'cy': 'cy' };
const QUIZ_AUDIO_BASE = '../26lang-quiz/audio/';
/* 동사 변화(verbs/) 음원 — AEnngel/LQ-file 의 verbs-audio/<언어>/<해시>.mp3.
   GitHub Pages → raw → jsDelivr 순으로 index.json({"hashes":{...}}) 을 찾는다. verbs/ 화면에서만 읽는다. */
const VERBS_AUDIO_BASES = [
  'https://aenngel.github.io/LQ-file/verbs-audio/',
  'https://raw.githubusercontent.com/AEnngel/LQ-file/main/verbs-audio/',
  'https://cdn.jsdelivr.net/gh/AEnngel/LQ-file@main/verbs-audio/'
];
const VERBS_AUDIO_ON = (typeof location !== 'undefined') && /\/verbs(\/|$)/.test(location.pathname || '');
const LANG_CODE_FALLBACK = {
  'la': ['it-IT', 'es-ES'], 'sco': ['en-GB'], 'zh-HK': ['yue', 'zh-CN'], 'pt-PT': ['pt-BR', 'es-ES'],
  'nb-NO': ['no-NO', 'da-DK'], 'ga-IE': ['en-IE', 'en-GB'], 'cy': ['en-GB'], 'cy-GB': ['en-GB'],
  'is-IS': ['nb-NO', 'da-DK', 'en-GB'], 'af-ZA': ['nl-NL', 'en-GB'], 'gd-GB': ['ga-IE', 'en-GB']
};
/* 기기 기본 TTS 음성이 없는 소수 언어 — 다른 언어 음성(특히 한국어)으로 대신 읽지 않는다 */
const STRICT_TTS = { cy: 1, gd: 1, ga: 1, is: 1, la: 1, sco: 1, shet: 1, ork: 1, af: 1 };
/* mp3 생성기(tools/gen_audio.py)와 해시가 같도록: 앞머리 괄호 주석 제거·공백 정리·스코츠 표기 변환 */
function audioNorm(text, code) {
  let t = String(text == null ? '' : text).trim();
  let s = t.replace(/^\([^)]*\)\s*/, '');
  if (!s) s = t.replace(/^\(([^)]*)\)\s*$/, '$1');
  t = s;
  if (code === 'sco' || code === 'shet' || code === 'ork') {
    t = t.replace(/\bA\b/g, 'I').replace(/\bme\b/g, 'my').replace(/\btae\b/g, 'to')
      .replace(/\bwark\b/g, 'work').replace(/\bcaur\b/g, 'car').replace(/\bfae\b/g, 'from');
  }
  return t.replace(/^\([^)]*\)\s*/, '').replace(/\s+/g, ' ').trim();
}
function hashText(s) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  if (typeof TextEncoder !== 'undefined') {
    const b = new TextEncoder().encode(t);
    for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  } else {
    for (let i = 0; i < t.length; i++) { h ^= (t.charCodeAt(i) & 0xff); h = Math.imul(h, 0x01000193) >>> 0; }
  }
  return ('0000000' + h.toString(16)).slice(-8);
}
const baseCode = c => String(c || '').toLowerCase().split('-')[0];
const MP3 = (() => {
  let man = null, loading = null, plusMan = null, plusBase = PLUS_AUDIO_BASE;
  let vMan = null, vLoading = null, vBase = VERBS_AUDIO_BASES[0];
  const quizMan = {};
  const el = (typeof Audio === 'function') ? new Audio() : null;
  let tok = 0, curEl = null;
  const CODE_DIR = { nb: 'no', no: 'no' };
  function dirFor(code) { const b = baseCode(code); return CODE_DIR[b] || b; }
  function loadVerbs(i) {
    if (i >= VERBS_AUDIO_BASES.length) { vMan = {}; return Promise.resolve(); }
    return fetch(VERBS_AUDIO_BASES[i] + 'index.json', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        if (!j || !j.hashes) return loadVerbs(i + 1);
        vBase = VERBS_AUDIO_BASES[i];
        vMan = {};
        for (const c in j.hashes) { if (j.hashes.hasOwnProperty(c)) vMan[c] = new Set(j.hashes[c] || []); }
      })
      .catch(() => loadVerbs(i + 1));
  }
  function ensureVerbs() {
    if (!VERBS_AUDIO_ON || vMan) return Promise.resolve();
    if (!vLoading) vLoading = loadVerbs(0);
    return vLoading;
  }
  function ensure() {
    if (man && (!VERBS_AUDIO_ON || vMan)) return Promise.resolve();
    if (loading) return loading;
    loading = fetch(AUDIO_BASE + 'index.json', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        man = {};
        plusMan = {};
        if (j && j.plus_base) plusBase = j.plus_base;
        if (j && j.hashes) for (const c in j.hashes) { if (j.hashes.hasOwnProperty(c)) man[c] = new Set(j.hashes[c] || []); }
        if (j && j.plus) for (const c in j.plus) { if (j.plus.hasOwnProperty(c)) plusMan[c] = new Set(j.plus[c] || []); }
      })
      .catch(() => { man = {}; plusMan = {}; })
      .then(() => ensureVerbs());
    return loading;
  }
  function quizHas(dir, key) {
    const st = quizMan[dir] || (quizMan[dir] = { state: 'idle', set: null });
    if (st.state === 'idle') {
      st.state = 'load';
      fetch(QUIZ_AUDIO_BASE + dir + '/index.json')
        .then(r => r.ok ? r.json() : null)
        .then(j => { if (j && Array.isArray(j.h) && j.h.length) { st.set = new Set(j.h); st.state = 'ok'; } else st.state = 'none'; })
        .catch(() => { st.state = 'none'; });
      return false;
    }
    return !!(st.state === 'ok' && st.set && st.set.has(key));
  }
  function srcFor(text, code) {
    if (!text) return null;
    const dir = dirFor(code), key = hashText(audioNorm(text, baseCode(code)));
    if (vMan) {
      const vset = vMan[dir];
      if (vset && vset.has(key)) return vBase + dir + '/' + key + '.mp3';
    }
    if (man) {
      const set = man[dir];
      if (set && set.has(key)) return AUDIO_BASE + dir + '/' + key + '.mp3';
      /* 1호에 없으면 2호로 옮긴 음원(la·de·nl·ko·da·el 등) */
      const pset = plusMan && plusMan[dir];
      if (pset && pset.has(key)) return plusBase + dir + '/' + key + '.mp3';
    }
    if (QUIZ_AUDIO_DIR[dir] && quizHas(dir, key)) return QUIZ_AUDIO_BASE + QUIZ_AUDIO_DIR[dir] + '/' + key + '.mp3';
    return null;
  }
  function has(code, text) { return !!srcFor(text, code); }
  function prefetch(code) { ensure(); const d = dirFor(code); if (QUIZ_AUDIO_DIR[d]) quizHas(d, ''); }
  function stop() {
    tok++;
    if (curEl) { curEl.classList.remove('playing'); curEl = null; }
    if (el) { try { el.pause(); } catch (e) { } try { el.currentTime = 0; } catch (e) { } }
  }
  function start(src, btn, onFail, onEnd) {
    const t = ++tok;
    if (curEl) curEl.classList.remove('playing');
    curEl = btn || null;
    if (btn) btn.classList.add('playing');
    try {
      el.pause();
      try { el.currentTime = 0; } catch (e) { }
      el.src = src;
      el.playbackRate = clampi(Number(store.get('rate', 1)) || 1, 0.5, 2);
      el.onended = () => { if (t === tok) { if (curEl) curEl.classList.remove('playing'); curEl = null; if (onEnd) onEnd(); } };
      el.onerror = () => { if (t !== tok) return; if (curEl) curEl.classList.remove('playing'); if (onFail) onFail(); };
      const pr = el.play();
      if (pr && pr.catch) pr.catch(() => { if (t !== tok) return; if (curEl) curEl.classList.remove('playing'); if (onFail) onFail(); });
    } catch (e) { if (onFail) onFail(); return false; }
    return true;
  }
  /* mp3가 있으면 재생하고 true, 없으면 false(TTS로 넘김).
     index.json 을 아직 못 읽었으면 다 읽은 뒤에 판단한다 — 그사이 TTS(한국어)로 새지 않게. */
  function play(text, code, btn, onFail) {
    if (!el) return false;
    if (!man) {
      const t = ++tok;
      if (btn) btn.classList.add('playing');
      ensure().then(() => {
        if (t !== tok) return;
        const src = srcFor(text, code);
        if (src) start(src, btn, onFail);
        else { if (btn) btn.classList.remove('playing'); if (onFail) onFail(); }
      });
      return true;
    }
    const src = srcFor(text, code);
    if (!src) return false;
    return start(src, btn, onFail);
  }
  /* 여러 문장을 mp3 로 차례로 재생한다(동사 변화의 시제 묶음 🔊). 하나라도 mp3 가 없으면 false — TTS 로 넘긴다. */
  function playSeq(texts, code, btn, onFail) {
    if (!el) return false;
    if (!man) {
      const t = ++tok;
      if (btn) btn.classList.add('playing');
      ensure().then(() => {
        if (t !== tok) return;
        if (!playSeq(texts, code, btn, onFail)) { if (btn) btn.classList.remove('playing'); if (onFail) onFail(); }
      });
      return true;
    }
    const srcs = [];
    for (let i = 0; i < texts.length; i++) {
      const s = srcFor(texts[i], code);
      if (!s) return false;
      srcs.push(s);
    }
    const step = () => {
      if (!srcs.length) { if (curEl) curEl.classList.remove('playing'); curEl = null; return; }
      start(srcs.shift(), btn, onFail, step);
    };
    step();
    return true;
  }
  if (el) ensure();   /* 스크립트를 읽자마자 목록을 받아 둔다 — 첫 탭부터 mp3가 나가게 */
  return { prefetch, play, playSeq, stop, has };
})();

function clampi(v, a, b) { return Math.min(b, Math.max(a, v)); }

const TTS = (() => {
  const synth = (typeof window !== 'undefined' && window.speechSynthesis) || null;
  const supported = !!synth && typeof SpeechSynthesisUtterance === 'function';
  const waiting = [];
  let voices = [], ready = false, curEl = null, curUtt = null, timer = null;
  /* 삼성 인터넷(안드로이드)은 speechSynthesis.cancel() 직후 곧바로 speak() 를 부르면 발화를
     조용히 버린다 — 오류도 없고 speaking 도 false 로 남는다. 그래서 끊은 뒤 CANCEL_GAP 만큼
     쉬었다 말을 걸고, 시작 신호가 START_WAIT 안에 없으면 같은 음성으로 한 번 더 건 뒤
     다음 후보(기본 엔진)로 넘어간다. */
  const CANCEL_GAP = 240, START_WAIT = 900, SAME_TRIES = 2;
  let gen = 0, cancelledAt = -1e9;   /* 아직 끊은 적 없음 — 첫 발화는 바로 */
  const UA = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  const inApp = /;\s*wv\)|KAKAOTALK|NAVER\(|DaumApps|Instagram|FBAN|FBAV|Line\/|Snapchat|Twitter/i.test(UA);
  const BLOCKED = '앱 안 브라우저에서는 소리가 막힐 수 있어요. 메뉴(⋮)에서 크롬·삼성 인터넷으로 열어 주세요.';
  const CODE_KO = {
    'ko-KR': '한국어', 'en-GB': '영어', 'de-DE': '독일어', 'fr-FR': '프랑스어', 'es-ES': '스페인어',
    'pt-PT': '포르투갈어', 'it-IT': '이탈리아어', 'la': '라틴어', 'nl-NL': '네덜란드어', 'sco': '스코츠어',
    'ga-IE': '아일랜드어', 'da-DK': '덴마크어', 'nb-NO': '노르웨이어', 'sv-SE': '스웨덴어', 'is-IS': '아이슬란드어',
    'fi-FI': '핀란드어', 'hu-HU': '헝가리어', 'pl-PL': '폴란드어', 'uk-UA': '우크라이나어', 'ru-RU': '러시아어',
    'el-GR': '그리스어', 'af-ZA': '아프리칸스어', 'ja-JP': '일본어', 'zh-CN': '중국어', 'zh-HK': '광둥어', 'yue': '광둥어',
    'cy-GB': '웨일스어', 'gd-GB': '스코틀랜드 게일어', 'shet': '셔틀랜드어', 'ork': '오크니 스코츠', 'is-IS': '아이슬란드어', 'ga-IE': '아일랜드어'
  };
  function refresh() {
    if (!supported) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    if (!voices.length || ready) return;
    ready = true;
    if (timer) { clearInterval(timer); timer = null; }
    waiting.splice(0).forEach(cb => { try { cb(); } catch (e) { } });
  }
  if (supported) {
    refresh();
    try { synth.addEventListener('voiceschanged', refresh); } catch (e) { synth.onvoiceschanged = refresh; }
    if (!ready) {
      let n = 0;
      timer = setInterval(() => {
        refresh();
        if (ready || ++n >= 12) {
          clearInterval(timer); timer = null;
          if (!ready) { ready = true; waiting.splice(0).forEach(cb => { try { cb(); } catch (e) { } }); }
        }
      }, 350);
    }
  }
  const norm = c => String(c || '').toLowerCase().replace(/_/g, '-');
  const GOOD = ['enhanced', 'premium', 'siri', 'natural', 'neural', 'online', 'google'];
  const BAD = ['compact', 'eloquence', 'espeak', 'pico'];
  const ROBOT = ['sandy', 'shelley', 'eddy', 'flo', 'grandma', 'grandpa', 'reed', 'rocko', 'albert', 'bad news',
    'bahh', 'bells', 'boing', 'bubbles', 'cellos', 'good news', 'jester', 'organ', 'superstar', 'trinoids',
    'whisper', 'wobble', 'zarvox', 'fred', 'junior', 'ralph', 'kathy', 'karen'];
  function score(n) {
    const s = String(n || '').toLowerCase();
    let sc = 0;
    if (ROBOT.some(k => s.indexOf(k) !== -1)) sc -= 100;
    GOOD.forEach(k => { if (s.indexOf(k) !== -1) sc += 10; });
    BAD.forEach(k => { if (s.indexOf(k) !== -1) sc -= 30; });
    return sc;
  }
  function pick(code) {
    if (!ready) refresh();
    if (!voices.length) return null;
    const cands = [code].concat(LANG_CODE_FALLBACK[code] || []);
    const base = String(code || '').split('-')[0];
    if (base && base !== code) cands.push(base);
    const candsN = cands.map(norm);
    let best = null, bestScore = -1e9, bestRank = 99;
    for (const v of voices) {
      const vl = norm(v.lang);
      let rank = candsN.indexOf(vl);
      if (rank === -1 && base && vl.split('-')[0] === base) rank = candsN.length + 1;
      if (rank === -1) continue;
      const sc = score(v.name);
      if (sc > bestScore || (sc === bestScore && rank < bestRank)) { best = v; bestScore = sc; bestRank = rank; }
    }
    if (!best) return null;
    return { voice: best, exact: norm(best.lang) === norm(code) };
  }
  /* 엔진을 실제로 멈춘다 — 멈춘 시각을 적어 두고 다음 발화를 CANCEL_GAP 뒤로 미룬다 */
  function hardCancel() {
    if (!supported) return;
    try { synth.cancel(); } catch (e) { }
    cancelledAt = Date.now();
  }
  function release() {
    curUtt = null;
    if (curEl) { curEl.classList.remove('playing'); curEl = null; }
    hardCancel();
  }
  function stop() { gen++; release(); MP3.stop(); }
  const noted = {};
  function noteFallback(lang, voice) {
    const key = lang + '|' + ((voice && voice.lang) || '');
    if (noted[key]) return;
    noted[key] = true;
    const want = CODE_KO[lang] || lang;
    const got = CODE_KO[(voice && voice.lang) || ''] || (voice && voice.lang) || '기본';
    toast('기기에 ' + want + ' 음성이 없어 ' + got + ' 음성으로 대신 읽어요.', 4600);
  }
  function speakable(t) {
    return String(t || '')
      .replace(/\(pl\)|\(plural\)/gi, ' ')
      .replace(/[\[\]{}]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function gapLeft() { const d = CANCEL_GAP - (Date.now() - cancelledAt); return d > 0 ? d : 0; }
  function retryGap() { return 160; }
  /* text 를 code 음성으로 읽는다. btn 은 진행 표시용 요소. */
  function say(text, code, btn, audioCode) {
    const t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!t) return false;
    const lang = code || 'en-GB';
    const aLang = audioCode || lang;   /* mp3 음원 폴더가 TTS 코드와 다른 언어(셔틀랜드·오크니) */
    /* 듣던 버튼을 다시 누르면 정지 */
    if (curEl && curEl === btn) { stop(); return true; }
    /* 앱에 만들어 둔 음성 파일 우선 */
    if (MP3.play(t, aLang, btn, () => speakNow(t, lang, btn))) return true;
    MP3.prefetch(aLang);
    return speakNow(t, lang, btn);
  }
  /* 여러 문장을 차례로 읽는다 — 모두 mp3 가 있으면 mp3 를 잇달아, 아니면 붙여서 TTS 로 읽는다. */
  function sayList(texts, code, btn, audioCode) {
    const arr = (texts || []).map(x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (!arr.length) return false;
    const lang = code || 'en-GB';
    const aLang = audioCode || lang;
    if (curEl && curEl === btn) { stop(); return true; }
    if (MP3.playSeq && MP3.playSeq(arr, aLang, btn, () => speakNow(arr.join(', '), lang, btn))) return true;
    return say(arr.join(', '), lang, btn, aLang);
  }
  /* 음성이 하나도 없을 때를 대비해 후보를 세 단계로 둔다:
     고른 음성 → 음성 객체 없이 언어 코드만 → 언어 코드도 비운 기본 음성 */
  function speakNow(text, lang, btn) {
    if (!supported) { toast(BLOCKED, 6000); return false; }
    const q = speakable(text);
    if (!q) return false;
    const p = pick(lang);
    const want = CODE_KO[lang] || CODE_KO[baseCode(lang)] || lang;
    /* 소수 언어는 그 언어 음성이 기기에 없으면 기기 기본 음성(한국어)으로 읽히게 두지 않는다 */
    if (STRICT_TTS[baseCode(lang)] && (!p || !p.exact)) {
      toast('이 기기에 ' + want + ' 음성이 없습니다. mp3 음원이 있는 문장은 자동으로 mp3로 재생돼요.', 6200);
      return false;
    }
    const cands = [];
    if (p) cands.push({ voice: p.voice });
    /* 음성 객체 없이 언어 코드만 지정해 보는 마지막 시도 — 없는 언어면 기기 기본 음성으로 읽히므로 위에서 막았다 */
    cands.push({ voice: null });
    const my = ++gen;
    if (curUtt || synth.speaking || synth.pending) hardCancel();
    if (p && !p.exact) noteFallback(lang, p.voice);
    let idx = -1, cur = null, started = false, same = 0, closed = false;
    const clearEl = () => { if (btn) btn.classList.remove('playing'); curEl = null; };
    const close = () => {
      if (closed) return;
      closed = true;
      clearEl();
      if (curUtt === cur) curUtt = null;
    };
    function attempt() {
      if (closed || my !== gen) return;
      idx++;
      if (idx >= cands.length) { close(); toast('소리가 나지 않아요. 화면을 한 번 더 눌러 보시고, 그래도 조용하면 기기 설정의 TTS 음성을 확인해 주세요.', 7000); return; }
      const c = cands[idx];
      const u = new SpeechSynthesisUtterance(q);
      if (c.voice) { u.voice = c.voice; u.lang = c.voice.lang || lang; }
      else if (!c.plain) u.lang = lang;
      u.rate = clampi(Number(store.get('rate', 1)) || 1, 0.5, 2);
      u.pitch = 1;
      /* 앞 버튼의 재생 표시는 지운다(끊긴 채로 남지 않게) */
      if (curEl && curEl !== btn) { curEl.classList.remove('playing'); }
      cur = u; curUtt = u; curEl = btn || null;
      if (btn) btn.classList.add('playing');
      started = false;
      const watch = () => setTimeout(() => {
        if (closed || my !== gen || curUtt !== u || started) return;
        if (synth.speaking || synth.pending) return;   /* 엔진이 실제로 말하는 중이면 그대로 */
        /* 시작 신호가 없다 — 버려진 발화. 여기서 cancel() 을 또 부르면 삼성 인터넷은 그 발화도
           버리므로, 아무것도 말하지 않는 지금은 그냥 다시 건다. */
        if (same < SAME_TRIES) {
          same++;
          setTimeout(() => {
            if (closed || my !== gen) return;
            curUtt = u; curEl = btn || null;
            if (btn) btn.classList.add('playing');
            fire();
          }, retryGap());
          return;
        }
        same = 0;
        clearEl();
        setTimeout(() => { if (!closed && my === gen) attempt(); }, 120);
      }, START_WAIT);
      function fire() {
        if (closed || my !== gen || curUtt !== u) return;
        try { synth.resume(); } catch (e) { }
        try { synth.speak(u); } catch (e) {
          clearEl();
          setTimeout(() => { if (!closed && my === gen) attempt(); }, 120);
          return;
        }
        watch();
      }
      u.onstart = () => { started = true; };
      u.onend = () => { if (my === gen) close(); };
      u.onerror = ev => {
        if (my !== gen || closed) return;
        const err = ev && ev.error;
        if (err === 'interrupted' || err === 'canceled') return;   /* 우리가 끊은 것 */
        clearEl();
        if (err === 'not-allowed') { close(); toast('소리가 막혀 있어요. 화면을 한 번 누른 뒤 다시 눌러 주세요.', 6000); return; }
        setTimeout(() => { if (!closed && my === gen) attempt(); }, 120);
      };
      /* 끊은 직후라면 CANCEL_GAP 만큼 기다렸다 부른다(삼성 인터넷) */
      const wait = gapLeft();
      if (wait > 0) setTimeout(fire, wait); else fire();
    }
    attempt();
    return true;
  }
  /* 첫 터치에서 엔진을 한 번 깨운다 — 안드로이드·삼성 인터넷은 첫 speak() 를 삼키는 일이 있다.
     소리 없는 발화라 사용자에게는 들리지 않는다. */
  let woken = false;
  function wake() {
    if (woken || !supported) return;
    woken = true;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0; u.rate = 2;
      synth.speak(u);
    } catch (e) { }
    /* 소리 없는 한 글자라 스스로 끝난다 — 여기서 cancel() 하면 곧이어 누른 발화까지 끊긴다 */
    setTimeout(refresh, 450);
  }
  return {
    supported, say, sayList, stop, inApp, blockedMsg: BLOCKED, wake,
    whenReady: cb => { if (ready) cb(); else waiting.push(cb); }
  };
})();

/* 첫 터치·클릭에서 음성 엔진 준비, 화면을 벗어나면 발화 정리(돌아왔을 때 무음 방지) */
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => TTS.wake(), { once: true, passive: true });
  document.addEventListener('click', () => TTS.wake(), { once: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) TTS.stop(); });
}

/* 🔊 버튼 하나로 클릭 위임 — 화면마다 data-say(읽을 글) data-code(음성 코드) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (!b) return;
  e.preventDefault();
  TTS.say(b.getAttribute('data-say'), b.getAttribute('data-code'), b, b.getAttribute('data-audio'));
});
