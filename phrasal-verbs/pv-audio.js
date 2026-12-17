/* 구동사 mp3 음원 — AEnngel/LQ-file 의 pv-audio/<언어코드>/<텍스트해시>.mp3 를 먼저 재생하고,
   없으면 verbs/assets/site.js 의 기본 경로(1호 audio → 2호 plus → 기기 TTS)로 넘긴다.
   해시 규칙은 site.js·tools/gen_audio.py 와 같다: audioNorm() → FNV-1a 32bit(UTF-8) → 8자리 16진수. */
'use strict';

(function () {
  const BASES = [
    'https://raw.githubusercontent.com/AEnngel/LQ-file/main/pv-audio/',
    'https://cdn.jsdelivr.net/gh/AEnngel/LQ-file@main/pv-audio/'
  ];
  const CODE_DIR = { nb: 'no', no: 'no' };
  let man = null, loading = null, base = BASES[0];
  const el = (typeof Audio === 'function') ? new Audio() : null;
  let curBtn = null, tok = 0;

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
  function dirFor(code) { const b = baseCode(code); return CODE_DIR[b] || b; }

  /* index.json — { "hashes": { "ko": ["해시", ...], ... } } */
  function loadFrom(i) {
    if (i >= BASES.length) { man = {}; return Promise.resolve(); }
    return fetch(BASES[i] + 'index.json', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        if (!j || !j.hashes) return loadFrom(i + 1);
        base = BASES[i];
        man = {};
        for (const c in j.hashes) {
          if (Object.prototype.hasOwnProperty.call(j.hashes, c)) man[c] = new Set(j.hashes[c] || []);
        }
      })
      .catch(() => loadFrom(i + 1));
  }
  function ensure() {
    if (man) return Promise.resolve();
    if (loading) return loading;
    loading = loadFrom(0);
    return loading;
  }

  function srcFor(text, code) {
    if (!text || !man) return null;
    const dir = dirFor(code);
    const set = man[dir];
    if (!set) return null;
    const key = hashText(audioNorm(text, baseCode(code)));
    return set.has(key) ? base + dir + '/' + key + '.mp3' : null;
  }

  function clearBtn(btn) { if (btn) btn.classList.remove('playing'); }
  /* 앞 버튼에 남은 재생 표시까지 지운다(다른 버튼을 눌러 끊었을 때) */
  function clearAll() {
    clearBtn(curBtn);
    try {
      const on = document.querySelectorAll('.say.playing');
      for (let i = 0; i < on.length; i++) on[i].classList.remove('playing');
    } catch (e) { }
  }

  function stop() {
    tok++;
    clearAll();
    curBtn = null;
    if (el) { try { el.pause(); } catch (e) { } try { el.currentTime = 0; } catch (e) { } }
  }

  function start(src, btn, onMiss, myTok) {
    curBtn = btn || null;
    if (btn) btn.classList.add('playing');
    try {
      el.pause();
      try { el.currentTime = 0; } catch (e) { }
      el.src = src;
      let rate = 1;
      try { rate = Number(store.get('rate', 1)) || 1; } catch (e) { rate = 1; }
      el.playbackRate = Math.min(2, Math.max(0.5, rate));
      el.onended = () => { if (myTok === tok) { clearBtn(btn); curBtn = null; } };
      el.onerror = () => {
        if (myTok !== tok) return;
        clearBtn(btn); curBtn = null;
        el.onerror = null;
        if (onMiss) onMiss();     /* 음원이 없거나 막히면 기기 TTS 로 */
      };
      const pr = el.play();
      if (pr && pr.catch) pr.catch(() => { /* 자동재생 차단 등 — 화면은 그대로 */ });
    } catch (e) { clearBtn(btn); curBtn = null; return false; }
    return true;
  }

  /* pv 음원이 있으면 재생하고 true, 없으면 false */
  function play(text, code, btn, onMiss) {
    if (!el) return false;
    const my = ++tok;
    clearAll();
    if (man) {
      const src = srcFor(text, code);
      if (!src) return false;
      return start(src, btn, onMiss, my);
    }
    if (btn) btn.classList.add('playing');
    curBtn = btn || null;
    ensure().then(() => {
      if (my !== tok) return;
      const src = srcFor(text, code);
      if (src) start(src, btn, onMiss, my);
      else { clearBtn(btn); curBtn = null; onMiss(); }
    });
    return true;
  }

  if (typeof TTS === 'object' && TTS && typeof TTS.say === 'function' && el) {
    const origSay = TTS.say, origStop = TTS.stop;
    TTS.say = function (text, code, btn, audioCode) {
      const t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
      if (!t) return false;
      /* 듣던 버튼을 다시 누르면 정지(site.js 와 같은 동작) */
      if (curBtn && curBtn === btn) { stop(); if (origStop) origStop.call(TTS); return true; }
      /* 앞선 기기 TTS 발화가 남아 있으면 끊는다 */
      if (origStop) origStop.call(TTS);
      const aLang = audioCode || code || 'en-GB';
      const miss = () => origSay.call(TTS, text, code, btn, audioCode);
      if (play(t, aLang, btn, miss)) return true;
      return miss();
    };
    TTS.stop = function () {
      stop();
      if (origStop) origStop.call(TTS);
    };
  }
  if (el) ensure();
})();
