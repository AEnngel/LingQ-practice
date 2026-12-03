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
    if (el) { try { el.pause(); } catch (e) { } }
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
  let lastEl = null;
  function release() {    if (curUtt) { try { synth.cancel(); } catch (e) { } }
    curUtt = null;
    if (curEl) { curEl.classList.remove('playing'); curEl = null; }
  }
  function stop() { release(); MP3.stop(); }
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
  function speakNow(text, lang, btn) {
    if (!supported) { toast(BLOCKED, 6000); return false; }
    const q = speakable(text);
    const p = pick(lang);
    const cands = [];
    if (p) cands.push(p.voice);
    cands.push(null);
    const stuck = !!(synth.speaking || synth.pending);
    if (stuck) release();
    if (p && !p.exact) noteFallback(lang, p.voice);
    let idx = -1, cur = null, started = false;
    const done = () => { if (btn) btn.classList.remove('playing'); if (curUtt === cur) { curUtt = null; curEl = null; } };
    function attempt() {
      idx++;
      if (idx >= cands.length) { done(); toast('소리가 나지 않아요. ' + BLOCKED, 6500); return; }
      const voice = cands[idx];
      const u = new SpeechSynthesisUtterance(q);
      if (voice) { u.voice = voice; u.lang = voice.lang || lang; } else u.lang = lang;
      u.rate = clampi(Number(store.get('rate', 1)) || 1, 0.5, 2);
      u.pitch = 1;
      cur = u; curUtt = u; curEl = btn || null;
      if (btn) btn.classList.add('playing');
      started = false;
      u.onstart = () => { started = true; };
      u.onend = done;
      u.onerror = ev => {
        const err = ev && ev.error;
        done();
        if (err === 'interrupted' || err === 'canceled') return;
        if (idx + 1 < cands.length) setTimeout(attempt, 90);
        else toast(err === 'not-allowed' ? '소리가 막혀 있어요. 화면을 한 번 누른 뒤 다시 눌러 주세요.' : BLOCKED, 6000);
      };
      const fire = () => {
        if (curUtt !== u) return;
        try { synth.resume(); } catch (e) { }
        try { synth.speak(u); } catch (e) { done(); return; }
        setTimeout(() => {
          if (started || curUtt !== u) return;
          if (synth.speaking || synth.pending) return;
          if (idx + 1 < cands.length) attempt();
        }, 1800);
      };
      if (stuck && idx === 0) setTimeout(fire, 60); else fire();
    }
    attempt();
    return true;
  }
  return { supported, say, stop, inApp, blockedMsg: BLOCKED, whenReady: cb => { if (ready) cb(); else waiting.push(cb); } };
})();

/* 🔊 버튼 하나로 클릭 위임 — 화면마다 data-say(읽을 글) data-code(음성 코드) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (!b) return;
  e.preventDefault();
  TTS.say(b.getAttribute('data-say'), b.getAttribute('data-code'), b);
});
