/* 동사 변화 · 구동사 공용 — 음성(TTS·MP3), 토스트, 작은 도구들
   26lang-quiz/assets/app.js 의 음성 처리를 이 두 화면에 맞게 줄여 옮겼다. */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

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
/* 앱에 실어 둔 음성 파일(아일랜드어·웨일스어) — 26lang-quiz/audio/<폴더>/<텍스트해시>.mp3 */
const AUDIO_DIR = { 'ga-IE': 'ga', 'cy': 'cy' };
const AUDIO_BASE = '../26lang-quiz/audio/';
const LANG_CODE_FALLBACK = {
  'la': ['it-IT', 'es-ES'], 'sco': ['en-GB'], 'zh-HK': ['yue', 'zh-CN'], 'pt-PT': ['pt-BR', 'es-ES'],
  'nb-NO': ['no-NO', 'da-DK'], 'ga-IE': ['en-IE', 'en-GB'], 'cy': ['en-GB'], 'is-IS': ['nb-NO', 'da-DK', 'en-GB'],
  'af-ZA': ['nl-NL', 'en-GB']
};
function hashText(s) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  if (typeof TextEncoder !== 'undefined') {
    const b = new TextEncoder().encode(t);
    for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  } else {
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i) & 0xff; h = Math.imul(h, 0x01000193) >>> 0; }
  }
  return ('0000000' + h.toString(16)).slice(-8);
}
const MP3 = (() => {
  const man = {};
  const el = (typeof Audio === 'function') ? new Audio() : null;
  let tok = 0, curEl = null;
  function prefetch(code) {
    const d = AUDIO_DIR[code];
    if (!d || !el) return;
    const st = man[code] || (man[code] = { state: 'idle', set: null });
    if (st.state !== 'idle') return;
    st.state = 'load';
    fetch(AUDIO_BASE + d + '/index.json')
      .then(r => r.ok ? r.json() : null)
      .then(j => { if (j && Array.isArray(j.h) && j.h.length) { st.set = new Set(j.h); st.state = 'ok'; } else st.state = 'none'; })
      .catch(() => { st.state = 'none'; });
  }
  function has(code, text) {
    const st = man[code];
    return !!(st && st.state === 'ok' && text && st.set.has(hashText(text)));
  }
  function stop() {
    tok++;
    if (curEl) { curEl.classList.remove('playing'); curEl = null; }
    if (el) { try { el.pause(); } catch (e) { } try { el.currentTime = 0; } catch (e) { } }
  }
  function play(text, code, btn, onFail) {
    const d = AUDIO_DIR[code];
    if (!d || !el) return false;
    const st = man[code];
    if (!st || st.state === 'idle') { prefetch(code); return false; }
    if (st.state !== 'ok' || !has(code, text)) return false;
    const t = ++tok;
    if (curEl) curEl.classList.remove('playing');
    curEl = btn || null;
    if (btn) btn.classList.add('playing');
    try {
      el.pause();
      try { el.currentTime = 0; } catch (e) { }
      el.src = AUDIO_BASE + d + '/' + hashText(text) + '.mp3';
      el.playbackRate = clampi(Number(store.get('rate', 1)) || 1, 0.5, 2);
      el.onended = () => { if (t === tok) { if (curEl) curEl.classList.remove('playing'); curEl = null; } };
      el.onerror = () => { if (curEl) curEl.classList.remove('playing'); if (onFail) onFail(); };
      const pr = el.play();
      if (pr && pr.catch) pr.catch(() => { if (t !== tok) return; if (curEl) curEl.classList.remove('playing'); if (onFail) onFail(); });
    } catch (e) { if (onFail) onFail(); return false; }
    return true;
  }
  return { prefetch, play, stop, has };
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
    'el-GR': '그리스어', 'af-ZA': '아프리칸스어', 'ja-JP': '일본어', 'zh-CN': '중국어', 'zh-HK': '광둥어', 'yue': '광둥어'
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
  function say(text, code, btn) {
    const t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!t) return false;
    const lang = code || 'en-GB';
    /* 듣던 버튼을 다시 누르면 정지 */
    if (curEl && curEl === btn) { stop(); return true; }
    /* 앱에 만들어 둔 음성 파일 우선 */
    if (MP3.play(t, lang, btn, () => speakNow(t, lang, btn))) return true;
    MP3.prefetch(lang);
    return speakNow(t, lang, btn);
  }
  /* 음성이 하나도 없을 때를 대비해 후보를 세 단계로 둔다:
     고른 음성 → 음성 객체 없이 언어 코드만 → 언어 코드도 비운 기본 음성 */
  function speakNow(text, lang, btn) {
    if (!supported) { toast(BLOCKED, 6000); return false; }
    const q = speakable(text);
    if (!q) return false;
    const p = pick(lang);
    const cands = [];
    if (p) cands.push({ voice: p.voice });
    cands.push({ voice: null });
    cands.push({ voice: null, plain: true });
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
    supported, say, stop, inApp, blockedMsg: BLOCKED, wake,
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
  TTS.say(b.getAttribute('data-say'), b.getAttribute('data-code'), b);
});
