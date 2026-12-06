/* 영상·강의 학습 — CS229 · X 여성인권 · 한미 정상회담 */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var subEl = document.getElementById('courseSub');
  var CACHE = {};
  var COURSES = [
    { id: 'shakespeare', ico: '🎭', name: '셰익스피어 & 해서웨이 S01E01', short: '셰익스피어 1화',
      sub: 'BBC · 45분 · 대사 429줄 · 영국식 RP' },
    { id: 'cs229', ico: '🧠', name: 'Stanford CS229 · Building LLMs', short: 'CS229 LLM',
      sub: 'Yann Dubois · 1시간 44분 · 스크립트 1,286문장' },
    { id: 'x-femrights', ico: '🎤', name: 'X 영상 · 여성인권', short: 'X 여성인권',
      sub: '@poiuy890123 · 약 3분 · 표현 15 · 퀴즈 10' },
    { id: 'lww', ico: '🏛️', name: '유튜브 · 한미 정상회담', short: '한미 정상회담',
      sub: '더리브스 · 3분 53초 · 표현 15 · 퀴즈 10' },
    { id: 'scripts20', ico: '📚', name: '영상 대본 · 4단계 20편', short: '20편 대본',
      sub: '완전초보자~상급자 · 25개 언어 · 원본 PDF' }
  ];
  var state = { course: 'cs229', tab: 'summary', part: 1, scriptPart: 1, q: {}, playing: false, rate: 1 };
  var RATES = [0.7, 1, 1.25, 1.5];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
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
  function stressHtml(s) {
    return esc(String(s == null ? '' : s)).replace(/[^\s<>\[\]&()（）]*(?:\[(?:강·장|[강장])\][^\s<>\[\]&()（）]*)+/g, stressToken);
  }
  function mdInline(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  }
  /* 강의 자막의 알아듣지 못한 부분 표시 — 글자 대신 회색 배지로 보여 준다 */
  function scriptText(s) {
    return esc(s).replace(/\[INAUDIBLE\]|\[들리지 않음\]/g, '<span class="inaud">안 들림</span>');
  }
  function course() {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].id === state.course) return COURSES[i];
    return COURSES[0];
  }
  function load(id) {
    if (CACHE[id]) return Promise.resolve(CACHE[id]);
    return fetch('data/' + id + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { CACHE[id] = j; return j; });
  }

  /* ---------------- 음성 (기기 TTS, 영어는 영국식 우선) ---------------- */
  var voices = [];
  function refreshVoices() {
    try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { voices = []; }
  }
  if (window.speechSynthesis) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
  var BAD = /(sandy|shelley|eddy|flo|grandma|grandpa|reed|rocko|albert|zarvox|trinoids|whisper|bells|bubbles|jester|organ|superstar|wobble|bahh|boing|cellos|good news|bad news|pipe organ|deranged|hysterical|kathy|fred)/i;
  function pickVoice() {
    var best = null, score = -1;
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i] || {};
      var lg = String(v.lang || '').toLowerCase();
      if (lg.indexOf('en') !== 0) continue;
      var s = 1;
      if (lg === 'en-gb') s += 5;
      if (/google uk english female|google uk english male|daniel|serena|kate|arthur|stephanie|sonia|libby|ryan|en-gb/i.test(v.name || '')) s += 3;
      if (BAD.test(v.name || '')) s -= 8;
      if (s > score) { score = s; best = v; }
    }
    return best;
  }
  var curUtter = null;
  function speak(text, cb) {
    if (!window.speechSynthesis || !text) { if (cb) cb(); return; }
    text = String(text).replace(/\[INAUDIBLE\]/gi, ' ').replace(/\[들리지 않음\]/g, ' ').replace(/\s+/g, ' ').trim();
    try { window.speechSynthesis.cancel(); } catch (e) { }
    var u = new SpeechSynthesisUtterance(String(text));
    var v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = state.rate;
    var done = false;
    function fin() { if (done) return; done = true; curUtter = null; if (cb) cb(); }
    u.onend = fin;
    u.onerror = fin;
    curUtter = u;
    window.speechSynthesis.speak(u);
  }
  function stopSpeak() {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) { } }
    curUtter = null;
  }

  /* ---------------- 공통 UI ---------------- */
  function nav() {
    var d = course();
    if (d.id === 'scripts20') {
      return '<div class="courses">' + COURSES.map(function (c) {
        return '<button class="course' + (c.id === state.course ? ' on' : '') + '" data-course="' + c.id + '">' +
          '<span class="ico">' + c.ico + '</span><span><b>' + esc(c.short) + '</b><span>' + esc(c.sub) + '</span></span></button>';
      }).join('') + '</div>';
    }
    var vcount = d.id === 'cs229' ? '20' : (d.id === 'shakespeare' ? '28' : '15');
    var tabs = [['summary', '📌 정리'], ['vocab', '🔤 표현 ' + vcount], ['quiz', '✅ 퀴즈']];
    if (d.id === 'cs229') tabs.push(['script', '📜 스크립트']);
    if (d.id === 'shakespeare') tabs.push(['script', '🎬 대본']);
    return '<div class="courses">' + COURSES.map(function (c) {
      return '<button class="course' + (c.id === state.course ? ' on' : '') + '" data-course="' + c.id + '">' +
        '<span class="ico">' + c.ico + '</span><span><b>' + esc(c.short) + '</b><span>' + esc(c.sub) + '</span></span></button>';
    }).join('') + '</div>' +
      '<div class="tabs">' + tabs.map(function (t) {
        return '<button class="tab' + (t[0] === state.tab ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
  }
  function rateBar() {
    return '<div class="row" style="margin:4px 0 8px"><span class="meta">배속</span>' +
      RATES.map(function (r) {
        return '<button class="btn sm' + (state.rate === r ? ' on' : '') + '" data-rate="' + r + '">' + r + 'x</button>';
      }).join('') + '</div>';
  }
  function bindCommon(root) {
    each(root, '[data-course]', function (b) {
      b.onclick = function () {
        stopSpeak();
        state.course = b.getAttribute('data-course');
        state.tab = 'summary'; state.q = {};
        render();
      };
    });
    each(root, '[data-tab]', function (b) {
      b.onclick = function () { stopSpeak(); state.tab = b.getAttribute('data-tab'); render(); };
    });
    each(root, '[data-rate]', function (b) {
      b.onclick = function () { state.rate = Number(b.getAttribute('data-rate')); render(); };
    });
  }
  function each(root, sel, fn) {
    Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn);
  }
  function mark() {
    /* 메모 모듈은 window.__lqMemoLoc 이 있으면 그 값을 쓴다. 처음부터 넣어 두어야 위치가 기록된다. */
    if (course().id === 'scripts20') return;   /* 20편 대본은 자기 위치를 직접 넣는다 */
    window.__lqMemoLoc = course().short + ' · ' +
      ({ summary: '핵심 정리', vocab: '표현', quiz: '확인 퀴즈', script: (course().id === 'shakespeare' ? '대본' : '스크립트') }[state.tab] || '');
  }

  /* ---------------- 핵심 정리 ---------------- */
  function renderSummary(d) {
    var h = '';
    if (d.id === 'cs229') {
      h += '<div class="card"><h2>한 장으로 보는 강의</h2>' +
        '<div class="map">' + d.map.map(function (m) {
          return '<div class="mapline"><div><b>' + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span></div>' +
            '<div><b>' + esc(m[2]) + '</b><span>' + esc(m[3]) + '</span></div></div>';
        }).join('') + '</div></div>';
      h += '<div class="card"><h2>Part 1~6 핵심 정리</h2><p class="desc">궁금한 파트를 눌러 펼쳐 보세요.</p>' +
        d.parts.map(function (p, i) {
          return '<details class="part"' + (i === 0 ? ' open' : '') + ' data-part="' + p.part + '">' +
            '<summary><b>' + esc(p.part) + ' · ' + esc(p.title) + '</b><span class="t">' + esc(p.time) + '</span></summary>' +
            '<div class="pbody"><p>' + mdInline(p.summary) + '</p>' +
            p.blocks.map(function (b) {
              return '<div class="blk"><b>' + esc(b[0]) + '</b><p>' + mdInline(b[1]) + '</p>' +
                (b[2] ? '<span class="analogy">비유 · ' + esc(b[2]) + '</span>' : '') + '</div>';
            }).join('') + '</div></details>';
        }).join('') + '</div>';
      h += '<div class="card"><h2>꼭 가져갈 5가지</h2>' + d.takeaways.map(function (t) {
        return '<div class="blk"><b>' + esc(t[0]) + '</b><p>' + mdInline(t[1]) + '</p></div>';
      }).join('') + '</div>';
      h += '<div class="card"><h2>왜 아직 검색처럼 쓰는가</h2>' + d.why.map(function (t) {
        return '<div class="blk"><b>' + esc(t[0]) + '</b><p>' + mdInline(t[1]) + '</p></div>';
      }).join('') + '</div>';
    } else if (d.id === 'shakespeare') {
      h += '<div class="card"><h2>' + esc(d.title) + '</h2>' +
        '<div class="map">' + d.info.map(function (r) {
          return '<div class="mapline"><div><b>' + esc(r[0]) + '</b></div><div><span>' + esc(r[1]) + '</span></div></div>';
        }).join('') + '</div>' +
        '<p class="desc" style="margin-top:8px">' + esc(d.one_line) + '</p></div>';
      h += '<div class="card"><h2>등장인물</h2>' + d.characters.map(function (c) {
        return '<div class="blk"><b>' + esc(c[0]) + '</b><p>' + esc(c[1]) + '</p></div>';
      }).join('') + '</div>';
      h += '<div class="card"><h2>줄거리</h2>' + d.plot.map(function (p) {
        return '<div class="blk"><b>' + esc(p[0]) + '. ' + esc(p[1]) + '</b><p>' + mdInline(p[2]) + '</p></div>';
      }).join('') + '</div>';
      h += '<div class="card"><h2>장면 안내</h2>' + d.scenes.map(function (s) {
        return '<div class="blk"><b>' + esc(s[0]) + ' · ' + esc(s[1]) + '</b><p>' + esc(s[2]) + '</p></div>';
      }).join('') + '</div>';
      h += '<div class="card"><h2>명대사</h2>' + d.quotes.map(function (q, i) {
        return '<div class="quote"><div class="en">' + esc(q[0]) + '</div>' +
          '<div class="pron">' + stressHtml(q[1]) + '</div>' +
          '<div class="ko">' + esc(q[2]) + '</div>' +
          '<div class="acts"><button class="btn sm" data-say="' + i + '">🔊 듣기</button></div></div>';
      }).join('') + rateBar() + '</div>';
    } else if (d.id === 'x-femrights') {
      h += '<div class="card"><h2>영상 핵심 정리 · 4단계</h2>' +
        d.steps.map(function (s) {
          return '<div class="blk"><b>' + esc(s[0]) + ' ' + esc(s[1]) + ' — ' + esc(s[2]) + '</b><p>' + mdInline(s[3]) + '</p></div>';
        }).join('') + '</div>';
      h += '<div class="card"><h2>핵심 문장 3</h2>' + d.quotes.map(function (q, i) {
        var pron = q.length > 2 ? q[1] : '', ko = q[q.length - 1];
        return '<div class="quote"><div class="en">' + esc(q[0]) + '</div>' +
          (pron ? '<div class="pron">' + stressHtml(pron) + '</div>' : '') +
          '<div class="ko">' + esc(ko) + '</div>' +
          '<div class="acts"><button class="btn sm" data-say="' + i + '">🔊 듣기</button></div></div>';
      }).join('') + rateBar() + '</div>';
    } else {
      h += '<div class="card"><h2>' + esc(d.title) + '</h2>' +
        '<div class="map">' + d.info.map(function (r) {
          return '<div class="mapline"><div><b>' + esc(r[0]) + '</b></div><div><span>' + esc(r[1]) + '</span></div></div>';
        }).join('') + '</div>' +
        '<p class="desc" style="margin-top:8px">' + esc(d.one_line) + '</p></div>';
      h += '<div class="card"><h2>영상 흐름</h2><div class="map">' + d.flow.slice(1).map(function (f) {
        return '<div class="mapline"><div><b>' + esc(f[0]) + '</b></div><div><span>' + esc(f[1]) + '</span></div></div>';
      }).join('') + '</div></div>';
      h += '<div class="card"><h2>핵심 논점 4</h2>' + d.points.map(function (p) {
        return '<div class="blk"><b>' + esc(p[0]) + '</b><p>' + mdInline(p[1]) + '</p></div>';
      }).join('') + '</div>';
    }
    return h + '<p class="note">' + esc(d.note) + ' · <a href="' + esc(d.source) + '" target="_blank" rel="noopener">원본 영상 열기 ↗</a></p>';
  }

  /* ---------------- 표현 ---------------- */
  function renderVocab(d) {
    var h = '<div class="card"><h2>주요 표현 ' + d.vocab.length + '</h2>' +
      '<p class="desc">한국어 발음은 100% 순수 한글 · 영어는 영국식 RP 기준입니다. 🔊 를 누르면 원어를 읽어 줍니다.</p>' +
      rateBar() + d.vocab.map(function (w, i) {
        var en = w[0], pron = w[1], mean = w[2];
        var ex = w[3] || '', exKo = w[4] || '';
        if (d.id === 'lww') { en = w[1]; pron = w[2]; mean = w[3]; ex = ''; exKo = ''; }
        var noteMode = (d.id === 'x-femrights');   /* 4번째 칸이 한국어 쓰임 설명 */
        return '<div class="word"><div class="row" style="justify-content:space-between"><div class="en">' + esc(en) + '</div>' +
          '<button class="btn sm" data-say="' + i + '">🔊</button></div>' +
          '<div class="pron">' + stressHtml(pron) + '</div><div class="mean">' + mdInline(mean) + '</div>' +
          (noteMode && ex ? '<div class="ex">쓰임 · ' + esc(ex) + '</div>' : '') +
          (!noteMode && ex ? '<div class="ex">' + esc(ex) + (exKo ? '<em>' + esc(exKo) + '</em>' : '') +
            '<div class="acts"><button class="btn sm" data-sayex="' + i + '">🔊 예문</button></div></div>' : '') + '</div>';
      }).join('') + '</div>';
    return h;
  }

  /* ---------------- 퀴즈 ---------------- */
  function quizCard(id, idx, qText, body, ansHtml, note) {
    var st = state.q[id] || {};
    return '<div class="q" data-qid="' + id + '"><div class="qn">' + (idx + 1) + '</div>' +
      '<div class="qt">' + mdInline(qText) + '</div>' + body +
      '<div class="ansbox' + (st.shown ? ' show' : '') + '"><b>' + (note || '정답') + '</b> ' + ansHtml + '</div></div>';
  }
  function renderQuiz(d) {
    var qz = d.quiz, h = '';
    var done = 0, total = 0, ok = 0;
    function scoreOf(ids) { }
    h += '<div class="card"><h2>확인 퀴즈</h2><p class="desc">답을 고르면 바로 채점되고, 해설이 붙습니다. 틀려도 괜찮아요 — 해설을 한 번 읽고 넘어가세요.</p></div>';

    /* OX */
    if (qz.ox && qz.ox.length) {
      h += '<div class="card"><h2>O / X</h2>' + qz.ox.map(function (q, i) {
        var id = 'ox' + i, st = state.q[id] || {};
        return quizCard(id, i, q[0],
          '<div class="row"><button class="btn sm' + (st.pick === 'O' ? (st.pick === q[1] ? ' ok' : ' no') : '') + '" data-ox="' + id + '" data-v="O">O</button>' +
          '<button class="btn sm' + (st.pick === 'X' ? (st.pick === q[1] ? ' ok' : ' no') : '') + '" data-ox="' + id + '" data-v="X">X</button>' +
          (st.pick ? '<span class="chip' + (st.pick === q[1] ? '' : ' warn') + '">' + (st.pick === q[1] ? '정답' : '정답은 ' + q[1]) + '</span>' : '') + '</div>',
          (q[2] ? esc(q[2]) : esc(q[1])), '해설');
      }).join('') + '</div>';
    }

    /* 빈칸 */
    if (qz.blanks && qz.blanks.length) {
      h += '<div class="card"><h2>빈칸 채우기</h2>' + qz.blanks.map(function (q, i) {
        var id = 'bl' + i, st = state.q[id] || {};
        return quizCard(id, i, q[0],
          '<div class="row"><input type="text" data-blank="' + id + '" value="' + esc(st.val || '') + '" placeholder="' + esc(q[1]) + '" autocomplete="off" spellcheck="false">' +
          '<button class="btn sm primary" data-check="' + id + '">확인</button>' +
          (st.pick ? '<span class="chip' + (st.ok ? '' : ' warn') + '">' + (st.ok ? '정답' : '다시') + '</span>' : '') + '</div>',
          esc(q[2]), '정답');
      }).join('') + '</div>';
    }

    /* 4지선다 (CS229 choice, X choice) */
    var choiceLists = [];
    if (qz.choice && qz.choice.length) choiceLists.push(['choice', qz.choice, '4지선다']);
    if (qz.read && qz.read.length) choiceLists.push(['read', qz.read, '내용 이해']);
    choiceLists.forEach(function (group) {
      var key = group[0], list = group[1];
      h += '<div class="card"><h2>' + group[2] + '</h2>' + list.map(function (q, i) {
        var id = key + i, st = state.q[id] || {};
        var opts = q[1] || [];
        if (key === 'choice') {
          return quizCard(id, i, q[0], '<div class="opts">' + opts.map(function (o, oi) {
            var cls = '';
            if (st.pick != null) {
              if (oi === q[2]) cls = ' ok';
              else if (oi === st.pick) cls = ' no';
            }
            return '<button class="opt' + cls + '" data-opt="' + id + '" data-i="' + oi + '">' + esc(o) + '</button>';
          }).join('') + '</div>', esc(q[3] || opts[q[2]] || ''), '해설');
        }
        if (q.length === 2) {
          return quizCard(id, i, q[0],
            '<div class="row"><button class="btn sm" data-read="' + id + '">정답 보기</button></div>', esc(q[1]), '정답');
        }
        return quizCard(id, i, q[0], '<div class="opts">' + opts.map(function (o, oi) {
          var cls = '';
          if (st.pick != null) {
            if (oi === q[2]) cls = ' ok';
            else if (oi === st.pick) cls = ' no';
          }
          return '<button class="opt' + cls + '" data-opt="' + id + '" data-i="' + oi + '">' + esc(o) + '</button>';
        }).join('') + '</div>', '정답은 ' + esc(opts[q[2]] || ''), '정답');
      }).join('') + '</div>';
    });

    /* 상황형 (CS229) */
    if (qz.situation && qz.situation.length) {
      h += '<div class="card"><h2>상황에 적용하기</h2>' + qz.situation.map(function (q, i) {
        var id = 'sit' + i, st = state.q[id] || {};
        return quizCard(id, i, q[0],
          '<div class="row"><button class="btn sm" data-read="' + id + '">모범 답안 보기</button></div>',
          mdInline(q[1]), '모범 답안');
      }).join('') + '</div>';
    }

    /* 정답 표 (CS229·X·LWW) */
    if (d.answers && d.answers.length) {
      h += '<details class="part"><summary><b>정답 · 해설 전체 보기</b><span class="t">' + d.answers.length + '문항</span></summary>' +
        '<div class="pbody"><div class="map">' + d.answers.map(function (a) {
          return '<div class="mapline"><div><b>' + esc(a[0]) + '</b><span>' + esc(a[1]) + '</span></div><div><span>' + mdInline(a[2]) + '</span></div></div>';
        }).join('') + '</div></div></details>';
    }
    return h;
  }

  /* ---------------- 스크립트 ---------------- */
  function renderScript(d) {
    var part = null;
    d.script.forEach(function (s) { if (s.part === state.scriptPart) part = s; });
    if (!part) part = d.script[0];
    var drama = d.id === 'shakespeare';
    var h = '<div class="card"><h2>' + (drama ? '1화 대본 · O Brave New World' : '강의 스크립트') + '</h2>' +
      '<p class="desc">문장마다 영어 원문 · 영국식 RP 한국어 발음 · 한국어 뜻이 있습니다. ' + (drama ? '장면 탭으로 나눠 실었고, ' : '') + '문장을 누르면 그 문장을 읽어 줍니다.</p>' +
      '<div class="tabs" style="padding-bottom:4px">' + d.script.map(function (s) {
        return '<button class="tab' + (s.part === part.part ? ' on' : '') + '" data-spart="' + s.part + '">' + (drama ? '장면 ' : 'Part ') + s.part + ' · ' + s.sents.length + '</button>';
      }).join('') + '</div>' + rateBar() +
      '<div class="row"><button class="btn primary" data-playall="' + part.part + '">▶️ 이 파트 이어 듣기</button>' +
      '<button class="btn" data-stopall="1">⏹ 멈추기</button></div></div>';
    h += '<div class="card sents" id="sents">' + part.sents.map(function (s, i) {
      var head = drama ? '<div class="no">' + (i + 1) + ' · <b>' + esc(s[0]) + '</b></div>' : '<div class="no">' + s[0] + '</div>';
      return '<div class="sent" data-sent="' + i + '" role="button" tabindex="0">' + head +
        '<div class="en">' + scriptText(s[1]) + '</div><div class="pron">' + stressHtml(s[2]) + '</div><div class="ko">' + esc(s[3]) + '</div>' +
        '<div class="acts"><button class="btn sm" data-playsent="' + i + '">🔊 듣기</button></div></div>';
    }).join('') + '</div>';
    return h;
  }

  /* ---------------- 바인딩 ---------------- */
  function bindSummary(d) {
    each(app, '[data-say]', function (b) {
      b.onclick = function () {
        var i = Number(b.getAttribute('data-say'));
        if (d.id === 'x-femrights' || d.id === 'shakespeare') speak(d.quotes[i][0]);
      };
    });
  }
  function bindVocab(d) {
    each(app, '[data-say]', function (b) {
      b.onclick = function () {
        var i = Number(b.getAttribute('data-say'));
        var w = d.vocab[i];
        speak(d.id === 'lww' ? w[1] : w[0]);
      };
    });
    each(app, '[data-sayex]', function (b) {
      b.onclick = function () {
        var i = Number(b.getAttribute('data-sayex'));
        var w = d.vocab[i];
        if (w[3]) speak(w[3]);
      };
    });
  }
  function bindQuiz(d) {
    each(app, '[data-ox]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-ox'), v = b.getAttribute('data-v');
        state.q[id] = { pick: v, shown: true };
        rerenderSection();
      };
    });
    each(app, '[data-opt]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-opt');
        state.q[id] = { pick: Number(b.getAttribute('data-i')), shown: true };
        rerenderSection();
      };
    });
    each(app, '[data-read]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-read');
        state.q[id] = { shown: true };
        rerenderSection();
      };
    });
    each(app, '[data-blank]', function (inp) {
      inp.oninput = function () {
        var id = inp.getAttribute('data-blank');
        state.q[id] = state.q[id] || {};
        state.q[id].val = inp.value;
      };
    });
    each(app, '[data-check]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-check');
        var inp = app.querySelector('[data-blank="' + id + '"]');
        var val = inp ? inp.value : '';
        var idx = Number(id.replace('bl', ''));
        var answer = d.quiz.blanks[idx][2];
        var ok = String(val).trim().toLowerCase() === String(answer).trim().toLowerCase();
        state.q[id] = { val: val, pick: 'x', ok: ok, shown: true };
        rerenderSection();
      };
    });
  }
  function bindScript(d) {
    var part = null;
    d.script.forEach(function (s) { if (s.part === state.scriptPart) part = s; });
    each(app, '[data-spart]', function (b) {
      b.onclick = function () { stopPlay(); state.scriptPart = Number(b.getAttribute('data-spart')); rerenderSection(); };
    });
    function playSent(i) {
      stopPlay();
      var row = app.querySelector('[data-sent="' + i + '"]');
      each(app, '.sent.playing', function (x) { x.classList.remove('playing'); });
      if (row) row.classList.add('playing');
      speak(part.sents[i][1], function () { if (row) row.classList.remove('playing'); });
    }
    each(app, '[data-playsent]', function (b) {
      b.onclick = function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        playSent(Number(b.getAttribute('data-playsent')));
      };
    });
    /* 화면 안내대로 문장 줄을 눌러도 그 문장을 읽어 준다 */
    each(app, '.sent', function (row) {
      row.onclick = function () { playSent(Number(row.getAttribute('data-sent'))); };
      row.onkeydown = function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playSent(Number(row.getAttribute('data-sent'))); }
      };
    });
    var all = app.querySelector('[data-playall]');
    if (all) all.onclick = function () { playFrom(part, 0); };
    var st = app.querySelector('[data-stopall]');
    if (st) st.onclick = function () { stopPlay(); };
  }
  var playToken = 0;
  function stopPlay() {
    playToken++;
    state.playing = false;
    stopSpeak();
  }
  function playFrom(part, i) {
    stopPlay();
    var tok = ++playToken;
    state.playing = true;
    function step(k) {
      if (tok !== playToken || k >= part.sents.length) { state.playing = false; return; }
      var row = app.querySelector('[data-sent="' + k + '"]');
      each(app, '.sent.playing', function (x) { x.classList.remove('playing'); });
      if (row) {
        row.classList.add('playing');
        row.style.background = '#eff6ff';
        if (row.scrollIntoView) try { row.scrollIntoView({ block: 'center' }); } catch (e) { }
      }
      speak(part.sents[k][1], function () { if (tok === playToken) step(k + 1); });
    }
    step(i);
  }
  function clearPlaying() {
    each(app, '.sent', function (x) { x.style.background = ''; });
  }

  function rerenderSection() { render(true); }

  /* ---------------- 렌더 ---------------- */
  function render(keepScroll) {
    var y = window.scrollY;
    var c = course();
    if (c.id !== 'cs229' && c.id !== 'shakespeare' && state.tab === 'script') state.tab = 'summary';
    mark();
    if (subEl) subEl.textContent = c.short;
    if (c.id === 'scripts20') {
      stopSpeak();
      app.innerHTML = nav() + '<div id="s20"></div>';
      bindCommon(app);
      if (window.S20) window.S20.mount(document.getElementById('s20'));
      if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
      return;
    }
    if (window.S20) window.S20.unmount();
    app.innerHTML = nav() + '<div class="card"><p class="desc">불러오는 중…</p></div>';
    load(c.id).then(function (d) {
      var body = '';
      if (state.tab === 'summary') body = renderSummary(d);
      else if (state.tab === 'vocab') body = renderVocab(d);
      else if (state.tab === 'quiz') body = renderQuiz(d);
      else body = renderScript(d);
      app.innerHTML = nav() + body;
      bindCommon(app);
      var act = app.querySelector('.course.on');
      if (act && act.scrollIntoView) { try { act.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { } }
      if (state.tab === 'summary') bindSummary(d);
      if (state.tab === 'vocab') bindVocab(d);
      if (state.tab === 'quiz') bindQuiz(d);
      if (state.tab === 'script') bindScript(d);
      if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
    }).catch(function (e) {
      app.innerHTML = nav() + '<div class="card"><h2>자료를 불러오지 못했어요</h2><p class="desc">' + esc(e.message) + '</p>' +
        '<button class="btn" onclick="location.reload()">다시 시도</button></div>';
      bindCommon(app);
    });
  }

  render();
  window.addEventListener('beforeunload', stopSpeak);
})();
