/* 20편 영상 대본 — 4개 레벨(완전초보자·초보자·중급자·상급자) × 1-1~1-5 × 25개 언어
   원문 · 한국어 발음 · 한국어 뜻 + 기기 TTS + 원본 PDF 열기/다운로드 */
(function () {
  'use strict';

  var LEVELS = [
    ['abs', '완전초보자', 'Absolute Beginner', '🌱'],
    ['beg', '초보자', 'Beginner', '🌿'],
    ['int', '중급자', 'Intermediate', '🌳'],
    ['adv', '상급자', 'Advanced', '🏔️']
  ];
  var RATES = [0.8, 1, 1.2];
  var KEY = 'lq.s20.v1';

  var el = null;            /* 마운트한 컨테이너 */
  var IDX = null;           /* 20편 목록 */
  var CACHE = {};           /* 편별 데이터 */
  var st = { level: 'abs', lesson: '1-1', no: 1, hide: false, reveal: {}, rate: 1, playing: false };
  var token = 0;

  /* ---------------------------------------------------------------- 저장 */
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ level: st.level, lesson: st.lesson, no: st.no, rate: st.rate }));
    } catch (e) { }
  }
  function restore() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && typeof v === 'object') {
        if (v.level) st.level = v.level;
        if (v.lesson) st.lesson = v.lesson;
        if (v.no) st.no = Number(v.no) || 1;
        if (v.rate) st.rate = Number(v.rate) || 1;
      }
    } catch (e) { }
  }

  /* ---------------------------------------------------------------- 도우미 */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function each(root, sel, fn) {
    Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn);
  }
  function loadIdx() {
    if (IDX) return Promise.resolve(IDX);
    return fetch('data/scripts-index.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { IDX = j; return j; });
  }
  function loadLesson(id) {
    if (CACHE[id]) return Promise.resolve(CACHE[id]);
    return fetch('data/script-' + id + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { CACHE[id] = j; return j; });
  }
  function lessonMeta(level, lesson) {
    var out = null;
    (IDX || []).forEach(function (b) { if (b.level_key === level && b.lesson === lesson) out = b; });
    return out;
  }
  function lessonsOf(level) {
    return (IDX || []).filter(function (b) { return b.level_key === level; });
  }
  function levelName(k) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i][0] === k) return LEVELS[i][1];
    return k;
  }
  function langOf(d, no) {
    var out = d.langs[0];
    d.langs.forEach(function (l) { if (l.no === no) out = l; });
    return out;
  }

  /* ---------------------------------------------------------------- 음성 */
  var voices = [];
  function refreshVoices() {
    try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { voices = []; }
  }
  if (window.speechSynthesis) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
  var BAD = /(zarvox|bells|bubbles|jester|organ|superstar|wobble|bahh|boing|cellos|good news|bad news|pipe organ|deranged|hysterical|whisper|trinoids|albert|bells)/i;

  /* 언어별 우선순위: exact 태그 → 같은 언어 앞부분 → 대체 언어 */
  function pickVoice(tag) {
    if (!voices.length) refreshVoices();
    var t = String(tag || '').toLowerCase();
    var base = t.split('-')[0];
    var want = [t];
    if (base === 'la') want = ['la', 'it-it', 'es-es'];
    else if (base === 'sco') want = ['sco', 'en-gb', 'en'];
    else if (base === 'nb') want = ['nb-no', 'no-no', 'nn-no', 'no', 'nb'];
    else if (base === 'zh' && t === 'zh-hk') want = ['zh-hk', 'yue', 'zh-tw', 'zh-cn', 'zh'];
    else if (base === 'ga') want = ['ga-ie', 'ga', 'en-ie', 'en-gb'];
    else if (base === 'af') want = ['af-za', 'af', 'nl-nl'];
    else if (base === 'is') want = ['is-is', 'is', 'no-no', 'da-dk'];
    else want = [t, base];

    var best = null, bestScore = -99;
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i] || {};
      var lg = String(v.lang || '').toLowerCase().replace('_', '-');
      var sc = -99, rank = want.length + 1;
      for (var j = 0; j < want.length; j++) {
        if (lg === want[j]) { sc = 40 - j * 5; rank = j; break; }
        if (lg.indexOf(want[j]) === 0) { sc = 30 - j * 5; rank = j; break; }
      }
      if (sc < -50) continue;
      if (base === 'en' && lg === 'en-gb') sc += 6;      /* 영어는 영국식 우선 */
      if (/google|natural|premium|enhanced/i.test(v.name || '')) sc += 3;
      if (BAD.test(v.name || '')) sc -= 20;
      if (sc > bestScore) { bestScore = sc; best = v; }
    }
    return best;
  }
  function speak(text, tag, cb) {
    if (!window.speechSynthesis || !text) { if (cb) cb(); return; }
    text = String(text).replace(/\[INAUDIBLE\]/gi, ' ').replace(/\s+/g, ' ').trim();
    try { window.speechSynthesis.cancel(); } catch (e) { }
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice(tag);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = tag || 'en-GB';
    u.rate = st.rate;
    var done = false;
    function fin() { if (done) return; done = true; if (cb) cb(); }
    u.onend = fin;
    u.onerror = fin;
    window.speechSynthesis.speak(u);
  }
  function stopSpeak() {
    token++;
    st.playing = false;
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) { } }
    if (el) each(el, '.sent.playing', function (x) { x.classList.remove('playing'); });
  }

  /* ---------------------------------------------------------------- 화면 */
  function chipRowLevels() {
    return '<div class="s20lv">' + LEVELS.map(function (l) {
      return '<button class="btn' + (st.level === l[0] ? ' primary' : '') + '" data-lv="' + l[0] + '">' +
        '<span class="ico">' + l[3] + '</span> ' + esc(l[1]) + '</button>';
    }).join('') + '</div>';
  }
  function lessonRow() {
    var list = lessonsOf(st.level);
    return '<div class="s20lessons">' + list.map(function (b) {
      return '<button class="btn' + (b.lesson === st.lesson ? ' primary' : '') + '" data-ls="' + b.lesson + '">' +
        '<b>' + esc(b.lesson) + '</b> ' + esc(b.title) +
        '<span class="meta" style="display:block;font-size:.68rem">' + esc(b.title_en) + '</span></button>';
    }).join('') + '</div>';
  }
  function pdfCard(d) {
    var href = 'pdfs/' + encodeURIComponent(d.pdf);
    return '<div class="card"><h2>📄 원본 PDF</h2>' +
      '<p class="desc">' + esc(d.level) + ' ' + esc(d.lesson) + ' · ' + esc(d.title) + ' — 25개 언어 · 원본 그대로</p>' +
      '<div class="row"><a class="btn primary" href="' + href + '" target="_blank" rel="noopener">PDF 열기 ↗</a>' +
      '<a class="btn" href="' + href + '" download>다운로드 ⬇</a>' +
      '<a class="btn" href="' + href + '" target="_blank" rel="noopener">새 창으로</a></div>' +
      '<p class="note">' + esc(d.pdf) + '</p></div>';
  }
  function langRow(d, L) {
    return '<div class="tabs" style="padding-bottom:2px">' + d.langs.map(function (x) {
      return '<button class="tab' + (x.no === L.no ? ' on' : '') + '" data-lang="' + x.no + '">' +
        esc(x.koName || x.ko) + '</button>';
    }).join('') + '</div>';
  }
  function qCard(L) {
    var q = L.q || ['', '', ''];
    return '<div class="card"><h2>듣기 질문</h2>' +
      '<div class="quote"><div class="en">' + esc(q[0]) + '</div>' +
      (q[1] && q[1] !== '—' ? '<div class="pron">' + esc(q[1]) + '</div>' : '') +
      '<div class="ko">' + esc(q[2]) + '</div></div>' +
      '<div class="row" style="margin-top:4px"><button class="btn sm" data-sayq="1">🔊 질문 듣기</button></div></div>';
  }
  function talkCard(d, L) {
    var h = '<div class="card"><div class="row" style="justify-content:space-between;align-items:center">' +
      '<h2 style="margin:0">' + esc(L.koName || L.ko) + ' · ' + (L.lines.length) + '마디</h2>' +
      '<button class="btn sm' + (st.hide ? ' on' : '') + '" data-hide="1">' + (st.hide ? '👁 가리기 켜짐' : '🙈 가리기') + '</button></div>' +
      '<p class="desc" style="margin-top:4px">문장을 누르면 그 언어 음성으로 읽어 줍니다. 발음은 100% 순수 한글(중국어·광둥어는 원본과 같이 병음) 표기입니다.</p>' +
      '<div class="row"><button class="btn primary sm" data-playall="1">▶️ 처음부터 듣기</button>' +
      '<button class="btn sm" data-stop="1">⏹ 멈추기</button>' +
      (RATES.map(function (r) {
        return '<button class="btn sm' + (st.rate === r ? ' on' : '') + '" data-rate="' + r + '">' + r + 'x</button>';
      }).join('')) + '</div></div>';
    h += '<div class="card sents" id="s20sents">' + L.lines.map(function (ln, i) {
      var key = L.no + ':' + i;
      var open = !st.hide || st.reveal[key];
      return '<div class="sent" data-row="' + i + '" role="button" tabindex="0">' +
        '<div class="no">' + esc(ln[0]) + '</div>' +
        '<div class="en">' + esc(ln[1]) + '</div>' +
        (ln[4] ? '<div class="py">' + esc(ln[4]) + '</div>' : '') +
        (open
          ? '<div class="pron">' + esc(ln[2]) + '</div><div class="ko">' + esc(ln[3]) + '</div>'
          : '<button class="btn sm" data-show="' + i + '">발음·뜻 보기</button>') +
        '<div class="acts"><button class="btn sm" data-playsent="' + i + '">🔊 듣기</button></div>' +
        '</div>';
    }).join('') + '</div>';
    return h;
  }  function tailCards(L) {
    var h = '';
    if (L.ans) {
      h += '<div class="card"><h2>정답 · 요점</h2><p class="desc">' + esc(L.ans) + '</p></div>';
    }
    if (L.tips && L.tips.length) {
      h += '<details class="part" open><summary><b>표현 메모</b><span class="t">' + L.tips.length + '가지</span></summary>' +
        '<div class="pbody">' + L.tips.map(function (t) { return '<p>· ' + esc(t) + '</p>'; }).join('') + '</div></details>';
    }
    if (L.pitch && L.pitch.length) {
      h += '<details class="part"><summary><b>고저 악센트 (Pitch Accent)</b><span class="t">H = 높은 모라 · L = 낮은 모라</span></summary>' +
        '<div class="pbody">' + L.pitch.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div></details>';
    }
    if (L.note) h += '<p class="note">📌 ' + esc(L.note) + '</p>';
    if (L.src) {
      h += '<p class="note">' + esc(L.badge ? L.badge + ' · ' : '') + esc(L.src) + '</p>';
    }
    return h;
  }
  function footNav() {
    var list = lessonsOf(st.level);
    var i = 0;
    list.forEach(function (b, k) { if (b.lesson === st.lesson) i = k; });
    var prev = list[i - 1], next = list[i + 1];
    return '<div class="row" style="justify-content:space-between;margin:2px 0 10px">' +
      '<button class="btn sm" data-go="' + (prev ? prev.lesson : '') + '"' + (prev ? '' : ' disabled') + '>← ' + (prev ? esc(prev.lesson + ' ' + prev.title) : '이전') + '</button>' +
      '<button class="btn sm" data-go="' + (next ? next.lesson : '') + '"' + (next ? '' : ' disabled') + '>' + (next ? esc(next.lesson + ' ' + next.title) : '다음') + ' →</button></div>';
  }

  function render() {
    if (!el) return;
    var meta = lessonMeta(st.level, st.lesson);
    if (!meta) { el.innerHTML = '<div class="card"><p class="desc">편을 찾지 못했어요.</p></div>'; return; }
    window.__lqMemoLoc = '20편 대본 · ' + levelName(st.level) + ' ' + meta.lesson + ' · ' + meta.title;
    el.innerHTML = '<div class="card"><h2>🎬 영상 대본 20편</h2>' +
      '<p class="desc">4개 레벨 · 각 5편 · 편마다 25개 언어. 원문 · 순수 한글 발음 · 한국어 해석으로 보고, 원본 PDF도 바로 열 수 있습니다.</p>' +
      chipRowLevels() + lessonRow() + '</div>' +
      '<div class="card"><p class="desc">불러오는 중…</p></div>';
    bindShell();

    var lid = meta.id;
    loadLesson(lid).then(function (d) {
      if (!el) return;
      var L = langOf(d, st.no);
      var body = pdfCard(d) + qCard(L) + '<div class="card"><h2>언어 고르기 · 25</h2>' + langRow(d, L) + '</div>' +
        talkCard(d, L) + tailCards(L) + footNav();
      el.innerHTML = '<div class="card"><h2>🎬 영상 대본 20편</h2>' +
        '<p class="desc">4개 레벨 · 각 5편 · 편마다 25개 언어. 원문 · 순수 한글 발음 · 한국어 해석으로 보고, 원본 PDF도 바로 열 수 있습니다.</p>' +
        chipRowLevels() + lessonRow() + '</div>' + body;
      bindShell();
      bindLesson(d, L);
    }).catch(function (e) {
      el.innerHTML = '<div class="card"><h2>자료를 불러오지 못했어요</h2><p class="desc">' + esc(e.message) + '</p>' +
        '<button class="btn" onclick="location.reload()">다시 시도</button></div>';
      bindShell();
    });
  }

  function bindShell() {
    each(el, '[data-lv]', function (b) {
      b.onclick = function () {
        stopSpeak();
        var lv = b.getAttribute('data-lv');
        if (lv === st.level) return;
        st.level = lv;
        var list = lessonsOf(lv);
        st.lesson = list.length ? list[0].lesson : '1-1';
        st.reveal = {};
        save();
        render();
      };
    });
    each(el, '[data-ls]', function (b) {
      b.onclick = function () {
        stopSpeak();
        st.lesson = b.getAttribute('data-ls');
        st.reveal = {};
        save();
        render();
      };
    });
    each(el, '[data-go]', function (b) {
      b.onclick = function () {
        var v = b.getAttribute('data-go');
        if (!v) return;
        stopSpeak();
        st.lesson = v;
        st.reveal = {};
        save();
        render();
      };
    });
  }

  function bindLesson(d, L) {
    each(el, '[data-lang]', function (b) {
      b.onclick = function () {
        stopSpeak();
        st.no = Number(b.getAttribute('data-lang'));
        st.reveal = {};
        save();
        render();
      };
    });
    each(el, '[data-rate]', function (b) {
      b.onclick = function () {
        st.rate = Number(b.getAttribute('data-rate'));
        save();
        render();
      };
    });
    var hb = el.querySelector('[data-hide]');
    if (hb) hb.onclick = function () {
      st.hide = !st.hide;
      st.reveal = {};
      render();
    };
    each(el, '[data-show]', function (b) {
      b.onclick = function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        st.reveal[L.no + ':' + b.getAttribute('data-show')] = 1;
        render();
      };
    });
    function playRow(i) {
      stopSpeak();
      var tok = ++token;
      var row = el.querySelector('[data-row="' + i + '"]');
      each(el, '.sent.playing', function (x) { x.classList.remove('playing'); });
      if (row) row.classList.add('playing');
      speak(L.lines[i][1], L.tts, function () {
        if (tok === token && row) row.classList.remove('playing');
      });
    }
    each(el, '[data-playsent]', function (b) {
      b.onclick = function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        playRow(Number(b.getAttribute('data-playsent')));
      };
    });
    each(el, '.sent', function (row) {
      row.onclick = function () { playRow(Number(row.getAttribute('data-row'))); };
      row.onkeydown = function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playRow(Number(row.getAttribute('data-row'))); }
      };
    });
    var q = el.querySelector('[data-sayq]');
    if (q) q.onclick = function () { stopSpeak(); speak((L.q || [''])[0], L.tts); };
    var all = el.querySelector('[data-playall]');
    if (all) all.onclick = function () { playAll(L); };
    var stop = el.querySelector('[data-stop]');
    if (stop) stop.onclick = stopSpeak;
  }

  function playAll(L) {
    stopSpeak();
    var tok = ++token;
    st.playing = true;
    (function step(i) {
      if (tok !== token || i >= L.lines.length) { st.playing = false; return; }
      var row = el.querySelector('[data-row="' + i + '"]');
      each(el, '.sent.playing', function (x) { x.classList.remove('playing'); });
      if (row) {
        row.classList.add('playing');
        if (row.scrollIntoView) { try { row.scrollIntoView({ block: 'center' }); } catch (e) { } }
      }
      speak(L.lines[i][1], L.tts, function () { if (tok === token) step(i + 1); });
    })(0);
  }

  function mount(node) {
    el = node;
    restore();
    el.innerHTML = '<div class="card"><p class="desc">불러오는 중…</p></div>';
    loadIdx().then(render).catch(function (e) {
      el.innerHTML = '<div class="card"><h2>목록을 불러오지 못했어요</h2><p class="desc">' + esc(e.message) + '</p></div>';
    });
  }
  function unmount() { stopSpeak(); el = null; }

  window.S20 = { mount: mount, unmount: unmount };
})();
