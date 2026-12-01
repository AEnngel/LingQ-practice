/* 미국 농구·하키 팀 퀴즈 — app.js
   NBA 30 · WNBA 15 · NHL 32 팀의 연고지·컨퍼런스·디비전을 공부하고 4지선다로 푸는 앱 */
(function () {
  'use strict';

  /* ---------------- 기본 데이터 ---------------- */
  var TEAMS = ((window.US_SPORTS && window.US_SPORTS.teams) || []).slice();
  var BY_ID = {};
  TEAMS.forEach(function (t) {
    t.id = t.lg.toLowerCase() + '-' + t.abbr.toLowerCase();
    BY_ID[t.id] = t;
  });

  var LG = {
    NBA: { ko: 'NBA', sub: '남자 농구', emoji: '🏀' },
    WNBA: { ko: 'WNBA', sub: '여자 농구', emoji: '🏀' },
    NHL: { ko: 'NHL', sub: '아이스하키', emoji: '🏒' }
  };
  var CONF = { E: { ko: '동부', en: 'Eastern' }, W: { ko: '서부', en: 'Western' } };
  var DIV = {
    NBA: {
      ATL: ['애틀랜틱', 'Atlantic'], CEN: ['센트럴', 'Central'], SE: ['사우스이스트', 'Southeast'],
      NW: ['노스웨스트', 'Northwest'], PAC: ['퍼시픽', 'Pacific'], SW: ['사우스웨스트', 'Southwest']
    },
    NHL: {
      ATL: ['애틀랜틱', 'Atlantic'], MET: ['메트로폴리탄', 'Metropolitan'],
      CEN: ['센트럴', 'Central'], PAC: ['퍼시픽', 'Pacific']
    },
    WNBA: {}
  };
  var DIV_ORDER = { NBA: ['ATL', 'CEN', 'SE', 'NW', 'PAC', 'SW'], NHL: ['ATL', 'MET', 'CEN', 'PAC'] };

  var MODE_HINT = {
    city: '연고 도시·주를 보고 그 도시를 연고로 하는 팀 이름을 고릅니다. 예) "콜로라도주 덴버 연고 NBA 팀은?"',
    teamCity: '팀 이름을 보고 연고 도시와 주를 고릅니다. 같은 도시에 두 팀이 있는 경우(예: LA 레이커스)도 구분해 보세요.',
    division: 'NBA·NHL은 디비전(애틀랜틱·센트럴·퍼시픽 등)을, WNBA는 동부/서부 컨퍼런스를 묻습니다.',
    league: '팀이 NBA·WNBA·NHL 중 어느 리그인지 고릅니다. 보기에는 MLB(야구)도 한 개 섞여 나옵니다.',
    logo: '팀 로고만 보고 팀 이름이나 연고 도시를 맞힙니다. 공부 카드에서 로고를 먼저 익혀 보세요.',
    mixed: '도시·팀·지구·리그·로고 문제가 섞여 나옵니다. 실전 점검용.'
  };
  var MODE_NAME = {
    city: '도시 → 팀', teamCity: '팀 → 도시·주', division: '지구 맞추기',
    league: '리그 맞추기', mixed: '종합 퀴즈', logo: '로고 퀴즈'
  };

  /* ---------------- 저장소 ---------------- */
  var LS = 'ussports_v1_';
  function load(k, d) {
    try { var v = localStorage.getItem(LS + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function save(k, v) {
    try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {}
  }

  var S = {
    league: load('league', 'ALL'),
    view: load('view', 'card'),
    hide: load('hide', false),
    theme: load('theme', 'dark'),
    mem: load('mem', {}) || {},
    wrong: load('wrong', {}) || {},
    quizMode: load('mode', 'city'),
    quizCount: load('count', 10),
    q: null
  };

  /* ---------------- 도우미 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function teamsForQuiz() {
    return S.league === 'ALL' ? TEAMS.slice() : TEAMS.filter(function (t) { return t.lg === S.league; });
  }
  /* ESPN 공식 로고 CDN — 로딩에 실패하면 아래 깔린 컬러+약어 배지가 그대로 보인다 */
  var ESPN_SLUG = {
    'nba-nyk': 'ny', 'nba-gsw': 'gs', 'nba-nop': 'no', 'nba-sas': 'sa', 'nba-uta': 'utah', 'nba-was': 'wsh',
    'wnba-con': 'conn', 'wnba-nyl': 'ny', 'wnba-lva': 'lv', 'wnba-las': 'la', 'wnba-gsv': 'gs',
    'wnba-tor': 'tor', 'wnba-pdx': 'por', 'wnba-was': 'wsh',
    'nhl-tbl': 'tb', 'nhl-njd': 'nj', 'nhl-lak': 'la', 'nhl-sjs': 'sj', 'nhl-vgk': 'vgk',
    'nhl-wsh': 'wsh', 'nhl-uta': 'utah'
  };
  function logoUrl(t) {
    var slug = ESPN_SLUG[t.id] || t.abbr.toLowerCase();
    return 'https://a.espncdn.com/i/teamlogos/' + t.lg.toLowerCase() + '/500/' + slug + '.png';
  }
  /* 로고 뒤에 까는 흰 바탕 — CSS 배경색은 강제 다크 모드에서 어두워지므로 실제 그림으로 깐다 */
  var WHITE_TILE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFUlEQVR4nGP8//8/AzbAhFV00EoAAFbUAw037MyjAAAAAElFTkSuQmCC';
  function logoHTML(t, cls) {
    return '<span class="tlogo ' + (cls || '') + '">'
      + '<img class="tlobg" src="' + WHITE_TILE + '" alt="" aria-hidden="true" decoding="async">'
      + '<span class="badge" aria-hidden="true" style="--c1:' + t.c1 + ';--c2:' + t.c2 + '">' + esc(t.abbr) + '</span>'
      + '<img class="espn" src="' + logoUrl(t) + '" alt="' + esc(t.en) + ' 로고" loading="lazy" decoding="async"'
      + ' onerror="this.style.display=\'none\';var w=this.parentNode.querySelector(\'.tlobg\');if(w)w.style.display=\'none\'">'
      + '</span>';
  }

  function cityLabel(t) { return t.st + ' ' + t.city; }
  function citySub(t) { return t.cityEn + (t.stAb === 'DC' ? '' : ', ' + t.stAb); }
  function divLabel(t) {
    if (t.lg === 'WNBA' || !DIV[t.lg][t.div]) return CONF[t.conf].ko + ' 컨퍼런스';
    return CONF[t.conf].ko + ' · ' + DIV[t.lg][t.div][0];
  }
  function explain(t) {
    var p = [t.ko + ' (' + t.en + ')', cityLabel(t), CONF[t.conf].ko + ' ' + CONF[t.conf].en];
    if (t.div !== '-' && DIV[t.lg][t.div]) p.push(DIV[t.lg][t.div][0] + ' ' + DIV[t.lg][t.div][1]);
    p.push(t.lg);
    return p.join(' · ');
  }

  /* ---------------- 테마 ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', S.theme);
    var b = $('#btnTheme');
    if (b) b.textContent = S.theme === 'dark' ? '🌙' : '☀️';
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', S.theme === 'dark' ? '#0a1120' : '#f2f6fc');
  }

  /* ---------------- 화면 전환 ---------------- */
  function syncLeagueWrap() {
    var lw = document.getElementById('leagueWrap');
    if (!lw) return;
    /* 리그 바는 공부 화면에서만 — 퀴즈 화면에는 자기 종목 선택 칩이 있다 */
    lw.hidden = (S.tab !== 'study');
  }

  function showTab(name) {
    S.tab = name;
    ['study', 'quiz', 'wrong'].forEach(function (k) {
      var el = document.getElementById('screen-' + k);
      if (el) el.hidden = (k !== name);
    });
    syncLeagueWrap();
    $$('.tab').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === name);
    });
    if (name === 'study') renderStudy();
    if (name === 'quiz') renderQuizTab();
    if (name === 'wrong') renderWrong();
    window.scrollTo(0, 0);
  }

  /* ---------------- 리그 바 ---------------- */
  function renderLeagueBar() {
    var counts = { ALL: TEAMS.length };
    ['NBA', 'WNBA', 'NHL'].forEach(function (lg) {
      counts[lg] = TEAMS.filter(function (t) { return t.lg === lg; }).length;
    });
    $$('.lchip').forEach(function (b) {
      var lg = b.getAttribute('data-lg');
      b.classList.toggle('is-on', lg === S.league);
      var sp = b.querySelector('span');
      if (!sp) return;
      sp.textContent = lg === 'ALL' ? '3개 리그' : LG[lg].sub + ' · ' + counts[lg];
    });
  }

  /* ---------------- 한눈에 보기 ---------------- */
  function teamsInScope() {
    var el = $('#search');
    var q = (el && el.value ? el.value : '').trim().toLowerCase();
    return TEAMS.filter(function (t) {
      if (S.league !== 'ALL' && t.lg !== S.league) return false;
      if (!q) return true;
      var hay = [
        t.ko, t.en, t.city, t.cityEn, t.st, t.stEn, t.abbr, t.lg,
        t.div !== '-' && DIV[t.lg][t.div] ? DIV[t.lg][t.div].join(' ') : '',
        CONF[t.conf].ko, CONF[t.conf].en
      ].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function badge(t, cls) {
    return '<span class="badge ' + (cls || '') + '" style="--c1:' + t.c1 + ';--c2:' + t.c2 + '">' + esc(t.abbr) + '</span>';
  }

  function cardHTML(t) {
    var cls = 'tcard' + (S.mem[t.id] ? ' mem' : '') + (S.hide ? ' hide' : '');
    return '<article class="' + cls + '" data-id="' + t.id + '">'
      + logoHTML(t)
      + '<div class="tmain">'
      + '<div class="tname">' + esc(t.ko) + '</div>'
      + '<div class="ten">' + esc(t.en) + '</div>'
      + '<div class="tmeta"><span class="m-city">📍 ' + esc(cityLabel(t)) + '</span>'
      + '<span class="m-div">' + esc(divLabel(t)) + '</span></div>'
      + '</div>'
      + '<div class="tact">'
      + '<button class="icon" data-say="' + esc(t.en) + '" aria-label="' + esc(t.en) + ' 영어 발음 듣기">🔊</button>'
      + '<button class="icon membtn" data-mem="' + t.id + '" aria-label="외운 팀으로 표시" aria-pressed="' + (S.mem[t.id] ? 'true' : 'false') + '">✓</button>'
      + '</div>'
      + (t.note ? '<div class="tnote">' + esc(t.note) + '</div>' : '')
      + '</article>';
  }

  function tableHTML(lg, ts) {
    var rows = ts.map(function (t) {
      var div = (t.div !== '-' && DIV[lg][t.div]) ? DIV[lg][t.div][0] : '디비전 없음';
      return '<tr data-id="' + t.id + '">'
        + '<td>' + logoHTML(t, 'sm') + '<span class="tn">' + esc(t.ko) + '<em>' + esc(t.en) + '</em></span></td>'
        + '<td><span class="tc-city' + (S.hide ? '' : ' shown') + '">' + esc(cityLabel(t)) + '</span><em>' + esc(citySub(t)) + '</em></td>'
        + '<td>' + esc(CONF[t.conf].ko) + '<em>' + esc(div) + '</em></td>'
        + '</tr>';
    }).join('');
    return '<div class="tablewrap' + (S.hide ? ' hide' : '') + '"><table class="tbl">'
      + '<thead><tr><th>팀</th><th>연고 도시 · 주</th><th>컨퍼런스 · 디비전</th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table></div>';
  }

  function lgSection(lg, ts) {
    var e = ts.filter(function (t) { return t.conf === 'E'; }).length;
    var w = ts.length - e;
    var h = '<section class="lgsec lg-' + lg.toLowerCase() + '">'
      + '<div class="lghead"><h2>' + LG[lg].emoji + ' ' + LG[lg].ko + '</h2>'
      + '<span class="lgmeta">' + LG[lg].sub + ' · ' + ts.length + '팀</span>'
      + '<span class="lgconf">동부 ' + e + ' · 서부 ' + w + '</span></div>';

    if (S.view === 'table') {
      h += tableHTML(lg, ts);
    } else {
      ['E', 'W'].forEach(function (c) {
        var ct = ts.filter(function (t) { return t.conf === c; });
        if (!ct.length) return;
        h += '<div class="confblock"><div class="confhead"><b>' + CONF[c].ko + ' 컨퍼런스</b>'
          + '<span>' + CONF[c].en + ' Conference</span><i>' + ct.length + '팀</i></div>';
        var divs = (lg === 'WNBA') ? ['-'] : DIV_ORDER[lg];
        divs.forEach(function (d) {
          var dt = ct.filter(function (t) { return t.div === d; });
          if (!dt.length) return;
          if (lg !== 'WNBA') {
            h += '<div class="divhead"><span>' + DIV[lg][d][0] + '</span><em>' + DIV[lg][d][1] + '</em><i>' + dt.length + '</i></div>';
          }
          h += '<div class="tlist">' + dt.map(cardHTML).join('') + '</div>';
        });
        h += '</div>';
      });
    }
    return h + '</section>';
  }

  function renderMem(scope) {
    var total = scope.length;
    var done = scope.filter(function (t) { return S.mem[t.id]; }).length;
    var line = $('#memLine');
    if (!line) return;
    line.hidden = total === 0;
    $('#memCount').textContent = done;
    $('#memTotal').textContent = total;
    $('#memBar').style.width = (total ? Math.round(done / total * 100) : 0) + '%';
  }

  function renderStudy() {
    renderLeagueBar();
    var scope = teamsInScope();
    var html = '';
    ['NBA', 'WNBA', 'NHL'].forEach(function (lg) {
      var ts = scope.filter(function (t) { return t.lg === lg; });
      if (ts.length) html += lgSection(lg, ts);
    });
    if (!html) html = '<div class="empty">검색 결과가 없습니다.<br>팀 이름·도시·주로 다시 찾아보세요.</div>';
    $('#studyList').innerHTML = html;
    renderMem(scope);
    var clear = $('#btnClearSearch');
    var q = $('#search').value;
    if (clear) clear.hidden = !q;
    var hide = $('#btnHide');
    if (hide) hide.setAttribute('aria-pressed', S.hide ? 'true' : 'false');
    $$('.segbtn').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-view') === S.view);
    });
  }

  function toggleMem(id) {
    if (S.mem[id]) delete S.mem[id]; else S.mem[id] = 1;
    save('mem', S.mem);
    var card = document.querySelector('.tcard[data-id="' + id + '"]');
    if (card) card.classList.toggle('mem', !!S.mem[id]);
    var btn = document.querySelector('.membtn[data-mem="' + id + '"]');
    if (btn) btn.setAttribute('aria-pressed', S.mem[id] ? 'true' : 'false');
    renderMem(teamsInScope());
  }

  /* ---------------- 발음 ---------------- */
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.92;
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) {
        if (/^en([-_]|$)/i.test(vs[i].lang)) { u.voice = vs[i]; break; }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------------- 문제 만들기 ---------------- */
  function qCity(t) {
    var others = TEAMS.filter(function (x) {
      return x.lg === t.lg && x.id !== t.id && !(x.city === t.city && x.st === t.st);
    });
    if (others.length < 3) return null;
    var d = sample(others, 3);
    return {
      type: 'city', tid: t.id, reveal: t.id, label: '도시 → 팀 이름',
      qhtml: '<b>' + esc(cityLabel(t)) + '</b> 연고 ' + esc(t.lg) + ' 팀은?',
      plain: cityLabel(t) + ' 연고 ' + t.lg + ' 팀은?',
      sub: citySub(t) + ' · ' + LG[t.lg].sub,
      opts: shuffle([{ t: t.ko, s: t.en, ok: true }].concat(d.map(function (x) {
        return { t: x.ko, s: x.en, ok: false };
      }))),
      right: t.ko, exp: explain(t)
    };
  }

  function qTeamCity(t) {
    var others = TEAMS.filter(function (x) {
      return x.lg === t.lg && x.id !== t.id && !(x.city === t.city && x.st === t.st);
    });
    if (others.length < 3) return null;
    var d = sample(others, 3);
    return {
      type: 'teamCity', tid: t.id, reveal: t.id, label: '팀 → 도시·주',
      qhtml: '<b>' + esc(t.ko) + '</b>의 연고 도시와 주는?',
      plain: t.ko + '의 연고 도시와 주는?',
      sub: t.en,
      opts: shuffle([{ t: cityLabel(t), s: citySub(t), ok: true }].concat(d.map(function (x) {
        return { t: cityLabel(x), s: citySub(x), ok: false };
      }))),
      right: cityLabel(t), exp: explain(t)
    };
  }

  function qDivision(t) {
    if (t.lg === 'WNBA' || !DIV[t.lg][t.div]) return qConf(t);
    var cur = DIV[t.lg][t.div];
    var rest = DIV_ORDER[t.lg].filter(function (d) { return d !== t.div; });
    var d = sample(rest, 3);
    if (d.length < 3) return null;
    return {
      type: 'division', tid: t.id, reveal: t.id, label: '지구(디비전) 맞추기',
      qhtml: '<b>' + esc(t.ko) + '</b>의 디비전은?',
      plain: t.ko + '의 디비전은?',
      sub: t.en + ' · ' + CONF[t.conf].ko + ' 컨퍼런스',
      opts: shuffle([{ t: cur[0], s: cur[1], ok: true }].concat(d.map(function (x) {
        return { t: DIV[t.lg][x][0], s: DIV[t.lg][x][1], ok: false };
      }))),
      right: cur[0], exp: explain(t)
    };
  }

  function qConf(t) {
    var c = CONF[t.conf];
    var same = TEAMS.filter(function (x) { return x.lg === t.lg && x.conf === t.conf; });
    var other = TEAMS.filter(function (x) { return x.lg === t.lg && x.conf !== t.conf; });
    if (same.length < 1 || other.length < 3) return null;
    var a = sample(same, 1)[0];
    var d = sample(other, 3);
    return {
      type: 'conf', tid: t.id, reveal: a.id, label: '컨퍼런스 맞추기',
      qhtml: '<b>' + esc(c.ko) + ' 컨퍼런스</b>에 속한 ' + esc(t.lg) + ' 팀은?',
      plain: c.ko + ' 컨퍼런스에 속한 ' + t.lg + ' 팀은?',
      sub: c.en + ' Conference',
      opts: shuffle([{ t: a.ko, s: a.en, ok: true }].concat(d.map(function (x) {
        return { t: x.ko, s: x.en, ok: false };
      }))),
      right: a.ko,
      exp: a.ko + '은(는) ' + c.ko + '(' + c.en + ') 컨퍼런스입니다. ' + explain(a)
    };
  }

  function qLeague(t) {
    var opts = [
      { t: 'NBA', s: '남자 농구', ok: t.lg === 'NBA' },
      { t: 'WNBA', s: '여자 농구', ok: t.lg === 'WNBA' },
      { t: 'NHL', s: '아이스하키', ok: t.lg === 'NHL' },
      { t: 'MLB', s: '야구', ok: false }
    ];
    return {
      type: 'league', tid: t.id, reveal: t.id, label: '리그 맞추기',
      qhtml: '<b>' + esc(t.ko) + '</b>의 리그는?',
      plain: t.ko + '의 리그는?',
      sub: t.en,
      opts: shuffle(opts), right: t.lg, exp: explain(t)
    };
  }

  /* 로고 문제 — 문제 화면에 로고를 크게 보여 주고 팀/도시를 맞힌다 */
  function qLogo(t) {
    var others = TEAMS.filter(function (x) { return x.lg === t.lg && x.id !== t.id; });
    if (others.length < 3) return null;
    var d = sample(others, 3);
    return {
      type: 'logo', tid: t.id, reveal: t.id, logoTeam: t.id, label: '로고 → 팀',
      qhtml: '이 로고의 팀은?',
      plain: '[로고] 이 로고의 팀은?',
      sub: t.lg + ' · ' + LG[t.lg].sub,
      opts: shuffle([{ t: t.ko, s: t.en, ok: true }].concat(d.map(function (x) {
        return { t: x.ko, s: x.en, ok: false };
      }))),
      right: t.ko, exp: explain(t)
    };
  }

  function qLogoCity(t) {
    var others = TEAMS.filter(function (x) {
      return x.lg === t.lg && x.id !== t.id && !(x.city === t.city && x.st === t.st);
    });
    if (others.length < 3) return null;
    var d = sample(others, 3);
    return {
      type: 'logoCity', tid: t.id, reveal: t.id, logoTeam: t.id, label: '로고 → 연고 도시',
      qhtml: '이 로고의 팀은 어느 도시를 연고로 할까?',
      plain: '[로고] 이 로고의 팀 연고 도시는?',
      sub: t.lg + ' · ' + LG[t.lg].sub,
      opts: shuffle([{ t: cityLabel(t), s: citySub(t), ok: true }].concat(d.map(function (x) {
        return { t: cityLabel(x), s: citySub(x), ok: false };
      }))),
      right: cityLabel(t), exp: explain(t)
    };
  }

  function qState(t) {
    var same = TEAMS.filter(function (x) { return x.lg === t.lg && x.st === t.st; });
    var answer = same.length > 1 ? sample(same, 1)[0] : t;
    var d = sample(TEAMS.filter(function (x) { return x.lg === t.lg && x.st !== t.st; }), 3);
    if (d.length < 3) return null;
    return {
      type: 'state', tid: t.id, reveal: answer.id, label: '주 → 팀 이름',
      qhtml: '<b>' + esc(t.st) + '</b> 연고 ' + esc(t.lg) + ' 팀은?',
      plain: t.st + ' 연고 ' + t.lg + ' 팀은?',
      sub: t.stEn + ' · ' + t.lg,
      opts: shuffle([{ t: answer.ko, s: answer.en, ok: true }].concat(d.map(function (x) {
        return { t: x.ko, s: x.en, ok: false };
      }))),
      right: answer.ko, exp: explain(answer)
    };
  }

  function makeQ(type, t) {
    switch (type) {
      case 'city': return qCity(t);
      case 'teamCity': return qTeamCity(t);
      case 'division': return qDivision(t);
      case 'conf': return qConf(t);
      case 'league': return qLeague(t);
      case 'logo': return qLogo(t);
      case 'logoCity': return qLogoCity(t);
      case 'state': return qState(t);
    }
    return null;
  }

  var MODE_TYPES = {
    city: ['city'],
    teamCity: ['teamCity'],
    division: ['division', 'division', 'conf'],
    league: ['league'],
    logo: ['logo', 'logo', 'logoCity'],
    mixed: ['city', 'teamCity', 'division', 'conf', 'league', 'logo', 'logoCity', 'state']
  };

  function buildSet(pool, mode, n) {
    var types = MODE_TYPES[mode] || ['city'];
    var out = [], keys = {}, i = 0, guard = 0;
    var order = shuffle(pool);
    if (!order.length) return out;
    while (out.length < n && guard < n * 80) {
      guard++;
      var t = order[i % order.length]; i++;
      var type = types[Math.floor(Math.random() * types.length)];
      var q = makeQ(type, t);
      if (!q) continue;
      var k = q.tid + '|' + q.type;
      if (keys[k]) continue;
      keys[k] = 1;
      out.push(q);
    }
    return out;
  }

  /* ---------------- 퀴즈 화면 ---------------- */
  function renderQuizTab() {
    var setup = $('#quizSetup'), play = $('#quizPlay'), res = $('#quizResult');
    if (S.q && !S.q.done) { setup.hidden = true; play.hidden = false; res.hidden = true; }
    else if (S.q && S.q.done) { setup.hidden = true; play.hidden = true; res.hidden = false; }
    else { setup.hidden = false; play.hidden = true; res.hidden = true; renderSetup(); }
  }

  function renderSetup() {
    renderLeagueBar();
    $$('#quizLeagueChips .chip').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-lg') === S.league);
    });
    $$('#modeChips .chip').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-mode') === S.quizMode);
    });
    var mb = $('#modeBadge');
    if (mb) mb.textContent = MODE_NAME[S.quizMode] || '';
    $$('#countChips .chip').forEach(function (b) {
      b.classList.toggle('is-on', +b.getAttribute('data-count') === S.quizCount);
    });
    var pool = teamsForQuiz();
    var name = S.league === 'ALL' ? '전체' : S.league;
    var n = Math.min(S.quizCount, pool.length);
    $('#scopeBadge').textContent = name + ' ' + pool.length + '팀';
    $('#poolBadge').textContent = n + '문항';
    var lh = $('#leagueHint');
    if (lh) {
      lh.textContent = S.league === 'ALL'
        ? '전체 77팀(NBA 30 · WNBA 15 · NHL 32)에서 출제합니다.'
        : LG[S.league].ko + ' ' + pool.length + '팀만 출제합니다.';
    }
    $('#startHint').textContent = '지금 범위: ' + name + ' · ' + pool.length + '팀 · ' + n + '문항';
    var hint = MODE_HINT[S.quizMode] || '';
    if (S.quizMode === 'division' && S.league === 'WNBA') {
      hint = 'WNBA는 디비전이 없어 동부/서부 컨퍼런스 문제로 나옵니다.';
    } else if (S.quizMode === 'division' && S.league === 'ALL') {
      hint += ' WNBA 팀은 컨퍼런스 문제로 나옵니다.';
    }
    $('#modeHint').textContent = hint;
  }

  function startRound(list, label) {
    if (!list.length) return;
    S.q = { list: list, i: 0, right: 0, wrong: [], answered: false, done: false, label: label || '' };
    syncLeagueWrap();
    $('#quizSetup').hidden = true;
    $('#quizResult').hidden = true;
    $('#quizPlay').hidden = false;
    renderQuestion();
    window.scrollTo(0, 0);
  }

  function renderQuestion() {
    var q = S.q.list[S.q.i];
    S.q.answered = false;
    $('#qType').textContent = q.label;
    var ql = $('#qLogo');
    if (q.logoTeam && BY_ID[q.logoTeam]) {
      ql.hidden = false;
      ql.innerHTML = logoHTML(BY_ID[q.logoTeam], 'xl');
    } else {
      ql.hidden = true;
      ql.innerHTML = '';
    }
    $('#qText').innerHTML = q.qhtml;
    var sub = $('#qSub');
    sub.textContent = q.sub || '';
    sub.hidden = !q.sub;
    $('#qProgress').textContent = (S.q.i + 1) + ' / ' + S.q.list.length;
    $('#qScore').textContent = S.q.right + ' 정답';
    $('#qBar').style.width = Math.round(S.q.i / S.q.list.length * 100) + '%';
    $('#qExplain').hidden = true;
    $('#btnNext').hidden = true;
    $('#qOpts').innerHTML = q.opts.map(function (o, i) {
      return '<button class="opt" data-i="' + i + '">'
        + '<span class="k">' + 'ABCD'.charAt(i) + '</span>'
        + '<span class="txt">' + esc(o.t)
        + (o.s ? '<span class="sub">' + esc(o.s) + '</span>' : '') + '</span></button>';
    }).join('');
  }

  function choose(i) {
    if (!S.q || S.q.done || S.q.answered) return;
    var q = S.q.list[S.q.i];
    if (!q.opts[i]) return;
    S.q.answered = true;
    var ok = !!q.opts[i].ok;
    q.picked = i;
    q.isOk = ok;
    $$('#qOpts .opt').forEach(function (el, j) {
      el.disabled = true;
      if (q.opts[j] && q.opts[j].ok) el.classList.add('correct');
      if (j === i && !ok) el.classList.add('wrong');
    });
    if (ok) S.q.right++;
    else { S.q.wrong.push(q); noteWrong(q); }
    $('#qScore').textContent = S.q.right + ' 정답';
    var ex = $('#qExplain');
    ex.hidden = false;
    var rt = BY_ID[q.reveal] || BY_ID[q.tid];
    ex.innerHTML = '<div class="exrow">' + (rt ? logoHTML(rt, 'sm') : '')
      + '<div class="extext">' + (ok ? '<b class="g">정답!</b> ' : '<b class="b">아쉬워요.</b> ')
      + esc(q.exp) + '</div></div>';
    var nb = $('#btnNext');
    nb.hidden = false;
    nb.textContent = (S.q.i === S.q.list.length - 1) ? '결과 보기' : '다음 문제';
  }

  function nextQuestion() {
    if (!S.q) return;
    if (S.q.i >= S.q.list.length - 1) { finish(); return; }
    S.q.i++;
    renderQuestion();
    window.scrollTo(0, 0);
  }

  function scoreTitle(p) {
    if (p >= 95) return '완벽해요! 🏆';
    if (p >= 85) return '아주 잘했어요! 🔥';
    if (p >= 70) return '잘하고 있어요! 💪';
    if (p >= 50) return '절반 넘었어요. 한 번 더! 📚';
    return '이제 시작! 다시 풀어 봐요 🏀';
  }

  function finish() {
    S.q.done = true;
    syncLeagueWrap();
    $('#quizPlay').hidden = true;
    $('#quizResult').hidden = false;
    var total = S.q.list.length;
    var right = S.q.right;
    var pct = total ? Math.round(right / total * 100) : 0;
    $('#scorePct').textContent = pct + '%';
    $('#scoreRing').style.setProperty('--p', pct);
    $('#resultTitle').textContent = scoreTitle(pct);
    $('#resultSub').textContent = total + '문항 중 ' + right + '개 정답 · 틀린 ' + S.q.wrong.length + '개';
    var rw = $('#btnRetryWrong');
    rw.hidden = S.q.wrong.length === 0;
    rw.textContent = '틀린 ' + S.q.wrong.length + '문제 다시 풀기';
    renderReview();
    renderWrong();
    window.scrollTo(0, 0);
  }

  function renderReview() {
    var html = S.q.list.map(function (q) {
      var ok = q.isOk === true;
      var mine = '';
      if (!ok && q.picked != null && q.opts[q.picked]) {
        mine = ' · 내 답 <span class="bad">' + esc(q.opts[q.picked].t) + '</span>';
      }
      return '<div class="rv ' + (ok ? 'ok' : 'no') + '">'
        + '<div class="rq">' + (ok ? '✓ ' : '✗ ') + esc(q.plain) + '</div>'
        + '<div class="ra">정답 <b>' + esc(q.right) + '</b>' + mine + '</div></div>';
    }).join('');
    $('#reviewList').innerHTML = html;
  }

  function reprep(q) {
    var copy = {};
    for (var k in q) copy[k] = q[k];
    copy.opts = shuffle(q.opts.map(function (o) { return { t: o.t, s: o.s, ok: o.ok }; }));
    copy.picked = null; copy.isOk = null;
    return copy;
  }

  /* ---------------- 오답 기록 ---------------- */
  function noteWrong(q) {
    var key = q.tid + '|' + q.type;
    var w = S.wrong[key] || { tid: q.tid, type: q.type, n: 0 };
    w.n++;
    w.at = Date.now();
    S.wrong[key] = w;
    save('wrong', S.wrong);
  }

  function wrongTeams() {
    var per = {};
    Object.keys(S.wrong).forEach(function (k) {
      var w = S.wrong[k];
      var t = BY_ID[w.tid];
      if (!t) return;
      if (!per[w.tid]) per[w.tid] = { t: t, n: 0, last: 0 };
      per[w.tid].n += w.n;
      per[w.tid].last = Math.max(per[w.tid].last, w.at || 0);
    });
    return Object.keys(per).map(function (id) { return per[id]; })
      .sort(function (a, b) { return b.n - a.n || b.last - a.last; });
  }

  function renderWrong() {
    var list = wrongTeams();
    var badge = $('#wrongBadge');
    if (badge) badge.textContent = list.length + '팀';
    var box = $('#wrongList');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<div class="empty">아직 오답이 없습니다.<br>퀴즈에서 틀린 팀이 여기에 쌓입니다.</div>';
      return;
    }
    box.innerHTML = list.map(function (it) {
      var d = new Date(it.last || Date.now());
      return '<div class="wcard">' + logoHTML(it.t, 'sm')
        + '<div class="wmain"><div class="wname">' + esc(it.t.ko) + '</div>'
        + '<div class="wmeta">' + esc(cityLabel(it.t)) + ' · ' + esc(divLabel(it.t)) + ' · ' + it.t.lg
        + ' · 마지막 ' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '</div></div>'
        + '<span class="wcnt">' + it.n + '회</span></div>';
    }).join('');
  }

  /* ---------------- 이벤트 묶기 ---------------- */
  function bind() {
    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
    });

    $('#leagueBar').addEventListener('click', function (e) {
      var b = e.target.closest('.lchip');
      if (!b) return;
      S.league = b.getAttribute('data-lg');
      save('league', S.league);
      renderLeagueBar();
      renderStudy();
      renderSetup();
      if (S.q && !S.q.done) { /* 진행 중인 판은 그대로 둔다 */ }
    });

    $('#btnTheme').addEventListener('click', function () {
      S.theme = S.theme === 'dark' ? 'light' : 'dark';
      save('theme', S.theme);
      applyTheme();
    });

    var search = $('#search');
    var timer = null;
    search.addEventListener('input', function () {
      $('#btnClearSearch').hidden = !search.value;
      clearTimeout(timer);
      timer = setTimeout(renderStudy, 120);
    });
    $('#btnClearSearch').addEventListener('click', function () {
      search.value = '';
      this.hidden = true;
      renderStudy();
    });

    $('#viewSeg').addEventListener('click', function (e) {
      var b = e.target.closest('.segbtn');
      if (!b) return;
      S.view = b.getAttribute('data-view');
      save('view', S.view);
      renderStudy();
    });

    $('#btnHide').addEventListener('click', function () {
      S.hide = !S.hide;
      save('hide', S.hide);
      renderStudy();
    });

    $('#btnMemReset').addEventListener('click', function () {
      if (!Object.keys(S.mem).length) return;
      if (window.confirm('외운 팀 표시를 모두 지울까요?')) {
        S.mem = {};
        save('mem', S.mem);
        renderStudy();
      }
    });

    $('#studyList').addEventListener('click', function (e) {
      var say = e.target.closest('[data-say]');
      if (say) { speak(say.getAttribute('data-say')); return; }
      var mem = e.target.closest('[data-mem]');
      if (mem) { toggleMem(mem.getAttribute('data-mem')); return; }
      var cell = e.target.closest('.tmeta, .tc-city');
      if (cell) cell.classList.toggle('shown');
    });

    $('#quizLeagueChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      S.league = b.getAttribute('data-lg');
      save('league', S.league);
      renderLeagueBar();
      renderStudy();
      renderSetup();
    });

    $('#modeChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      S.quizMode = b.getAttribute('data-mode');
      save('mode', S.quizMode);
      renderSetup();
    });

    $('#countChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      S.quizCount = +b.getAttribute('data-count');
      save('count', S.quizCount);
      renderSetup();
    });

    $('#btnStart').addEventListener('click', function () {
      var pool = teamsForQuiz();
      var n = Math.min(S.quizCount, pool.length);
      var list = buildSet(pool, S.quizMode, n);
      if (!list.length) { $('#startHint').textContent = '문제를 만들지 못했습니다. 다른 범위를 골라 주세요.'; return; }
      startRound(list, S.quizMode);
    });

    $('#qOpts').addEventListener('click', function (e) {
      var b = e.target.closest('.opt');
      if (!b) return;
      choose(+b.getAttribute('data-i'));
    });

    $('#btnNext').addEventListener('click', nextQuestion);

    $('#btnQuit').addEventListener('click', function () {
      S.q = null;
      syncLeagueWrap();
      $('#quizPlay').hidden = true;
      $('#quizSetup').hidden = false;
      renderSetup();
      window.scrollTo(0, 0);
    });

    $('#btnRetryWrong').addEventListener('click', function () {
      if (!S.q || !S.q.wrong.length) return;
      startRound(shuffle(S.q.wrong).map(reprep), 'retry');
    });

    $('#btnSameAgain').addEventListener('click', function () {
      var pool = teamsForQuiz();
      var n = Math.min(S.quizCount, pool.length);
      startRound(buildSet(pool, S.quizMode, n), S.quizMode);
    });

    $('#btnNewSetup').addEventListener('click', function () {
      S.q = null;
      syncLeagueWrap();
      $('#quizResult').hidden = true;
      $('#quizSetup').hidden = false;
      renderSetup();
      window.scrollTo(0, 0);
    });

    $('#btnWrongQuiz').addEventListener('click', function () {
      var list = wrongTeams();
      if (!list.length) return;
      var pool = list.map(function (it) { return it.t; });
      var n = Math.min(10, Math.max(4, pool.length * 2));
      startRound(buildSet(pool, 'mixed', n), 'wrong');
      showTab('quiz');
    });

    $('#btnWrongClear').addEventListener('click', function () {
      if (!Object.keys(S.wrong).length) return;
      if (window.confirm('오답 노트를 비울까요?')) {
        S.wrong = {};
        save('wrong', S.wrong);
        renderWrong();
      }
    });
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    if (!TEAMS.length) {
      document.body.innerHTML = '<p style="padding:24px;font-size:14px">데이터를 불러오지 못했습니다. data.js를 확인해 주세요.</p>';
      return;
    }
    applyTheme();
    bind();
    renderLeagueBar();
    renderStudy();
    renderSetup();
    renderWrong();
    showTab('study');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
