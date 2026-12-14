/* 구동사 TOPIC 8 (Relationships — positive) — data/topic8.json 한 번에 불러와 그린다. */
'use strict';

const state = { lang: 2, item: 1, view: 'one' };
let DATA = null;

function langOf(no) { return DATA.langs.find(l => l.no === no); }
function codeOf(no) { const l = langOf(no); return l ? l.tts : 'en-GB'; }
/* mp3 음원 폴더용 언어 코드 — 셔틀랜드·오크니는 화면 TTS 코드(en-GB)와 음원 코드가 다르다 */
function audioCodeOf(no) { const l = langOf(no); if (!l) return 'en-GB'; return (l.code === 'shet' || l.code === 'ork') ? l.code : l.tts; }
function verbOf(i) { return DATA.verbs.find(x => x.i === i); }
function toneLine(arr) { const v = (arr || [])[state.lang - 1]; return v ? `<div class="py">${esc(v)}</div>` : ''; }

function readHash() {
  const p = new URLSearchParams(location.hash.replace(/^#/, ''));
  if (p.get('p')) state.item = clampi(parseInt(p.get('p'), 10) || 1, 1, DATA.verbs.length);
  state.view = p.get('view') === 'all' ? 'all' : 'one';
  const stored = parseInt(store.get('t8lang', 2), 10) || 2;
  state.lang = clampi(p.get('lang') ? parseInt(p.get('lang'), 10) : stored, 1, DATA.langs.length);
}
function writeHash() {
  const p = new URLSearchParams();
  p.set('p', state.item); p.set('lang', state.lang);
  if (state.view === 'all') p.set('view', 'all');
  history.replaceState(null, '', '#' + p.toString());
}

function fillLangs() {
  const sel = $('#lang');
  sel.innerHTML = DATA.langs.map(l => `<option value="${l.no}"${l.no === state.lang ? ' selected' : ''}>${l.no}. ${esc(l.label)}</option>`).join('');
  sel.addEventListener('change', () => {
    state.lang = parseInt(sel.value, 10);
    store.set('t8lang', state.lang);
    writeHash(); TTS.stop(); render(); renderMission();
  });
}

function sayBtn(text, code, audioCode) {
  return `<button class="say" type="button" data-say="${esc(text)}" data-code="${code}"${audioCode ? ` data-audio="${esc(audioCode)}"` : ''} aria-label="듣기" title="듣기">🔊</button>`;
}

function renderChips() {
  const box = $('#vchips');
  box.innerHTML = DATA.verbs.map(v =>
    `<button class="chip${v.i === state.item ? ' on' : ''}" data-i="${v.i}">${esc(v.en)}<span class="ko">${esc(v.ko.split('·')[0].trim())}</span></button>`
  ).join('');
}

function wordTable(words) {
  if (!words || !words.length) return '';
  return `<div class="wt"><table>
    <thead><tr><th>단어</th><th>발음</th><th>뜻</th></tr></thead>
    <tbody>${words.map(w => `<tr>
      <td class="w">${esc(w[0])}</td>
      <td class="p">${stressHtml(w[1])}</td>
      <td class="g">${esc(w[2])}</td></tr>`).join('')}</tbody>
  </table></div>`;
}

function render() {
  const d = verbOf(state.item);
  if (!d) return;
  const idx = DATA.verbs.findIndex(x => x.i === d.i);
  const prev = DATA.verbs[idx - 1], next = DATA.verbs[idx + 1];
  const lang = state.lang, L = langOf(lang), code = codeOf(lang), lname = L.label;
  const all = state.view === 'all';
  const term = d.term[lang - 1], def = d.def[lang - 1];
  const tpy = (d.tpy || [])[lang - 1] || '';

  let head = `
    <div class="vhead pvhead">
      <div>
        <div class="en">${esc(d.en)}</div>
        <div class="ko">${esc(d.ko)}</div>
      </div>
      <span class="badge">${d.i} / ${DATA.verbs.length}</span>
      <span class="spacer"></span>
      <div class="nav2">
        <button class="btn" data-go="${prev ? prev.i : ''}" ${prev ? '' : 'disabled'} aria-label="앞 구동사">‹</button>
        <button class="btn" data-go="${next ? next.i : ''}" ${next ? '' : 'disabled'} aria-label="다음 구동사">›</button>
      </div>
    </div>
    <div class="defbox">
      <div class="den" style="display:flex;align-items:flex-start;gap:6px"><span style="flex:1">${esc(d.def_en)}</span>${sayBtn(d.def_en, 'en-GB')}</div>
      <div class="dko">${esc(d.def_ko)}</div>
      ${d.note ? `<div class="note">${esc(d.note)}</div>` : ''}
    </div>`;

  let body;
  if (!all) {
    body = `
      <div class="focus" style="margin-top:10px">
        <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
          <div style="flex:1;min-width:0">
            <div class="lname">${lang}. ${esc(lname)} · 구동사</div>
            <div class="word">${esc(term ? term[0] : '')}</div>
            ${term && term[1] ? `<div class="wpron">${stressHtml(term[1])}</div>` : ''}
            ${tpy ? `<div class="py">${esc(tpy)}</div>` : ''}
            ${(def && lang > 2) ? `<div class="sent" style="font-size:12.5px;color:#5a6478">${esc(def)}</div>` : ''}
          </div>
          ${sayBtn(term ? term[0] : '', code, audioCodeOf(lang))}
        </div>
      </div>
      ${d.ex.map((x, k) => `
        <div class="ex">
          <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
            <div style="flex:1;min-width:0">
              <div class="no">예문 ${k + 1}</div>
              <div class="eon">${esc(x.en)}</div>
              <div class="eko">${esc(x.ko)}</div>
            </div>
            ${sayBtn(x.en, 'en-GB')}
          </div>
          <div class="row" style="align-items:flex-start;flex-wrap:nowrap;margin-top:6px">
            <div style="flex:1;min-width:0">
              ${lang > 2 ? `<div class="tline">${esc(x.t[lang - 1])}</div>` : ''}
              ${x.p[lang - 1] ? `<div class="tpron">${stressHtml(x.p[lang - 1])}</div>` : ''}
              ${(x.py && x.py[lang - 1]) ? `<div class="py">${esc(x.py[lang - 1])}</div>` : ''}
              ${wordTable(x.w[lang - 1])}
            </div>
            ${sayBtn(x.t[lang - 1], code, audioCodeOf(lang))}
          </div>
        </div>`).join('')}`;
  } else {
    body = `<div class="tblwrap" style="margin-top:10px"><table class="mtable alltbl">
      <thead><tr><th>언어</th><th>구동사</th><th>예문 3개</th></tr></thead>
      <tbody>${DATA.langs.map(l => {
        const tm = d.term[l.no - 1] || ['', ''];
        const lc = codeOf(l.no);
        const exs = d.ex.map(x => {
          const s = x.t[l.no - 1] || '';
          const p = x.p[l.no - 1] || '';
          const py = (x.py && x.py[l.no - 1]) || '';
          return `<div style="margin-top:3px"><div class="n">${esc(s)}</div>${p ? `<div class="p">${stressHtml(p)}</div>` : ''}${py ? `<div class="py">${esc(py)}</div>` : ''}</div>`;
        }).join('');
        return `<tr><td class="lg"><span class="no">${l.no}</span>${esc(l.label)}</td>
          <td><div class="nrow"><span class="n">${esc(tm[0])}</span>${sayBtn(tm[0], lc, audioCodeOf(l.no))}</div>${tm[1] ? `<div class="p">${stressHtml(tm[1])}</div>` : ''}</td>
          <td>${exs}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  }

  const box = $('#pcard');
  box.innerHTML = head + body;
  box.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.getAttribute('data-go'), 10);
    if (i) selectItem(i);
  }));
}

function renderMission() {
  const c = DATA.card, lang = state.lang, code = codeOf(lang);
  const q = c.hard[lang - 1] || '';
  const qp = (c.hard_p || [])[lang - 1] || '';
  const qpy = (c.hard_py || [])[lang - 1] || '';
  $('#mission').innerHTML = `
    <div class="h">
      <span class="n">🗣️ DAY ${c.day} — ${esc(c.topic)}</span>
      <span class="badge">스피킹 미션</span>
    </div>
    <div class="box">
      <div class="lab">1 · 섀도잉</div>
      <div class="en">${esc(c.shadow_en)} ${sayBtn(c.shadow_en, 'en-GB')}</div>
      <div class="ko">${esc(c.shadow_ko)}</div>
    </div>
    <div class="box">
      <div class="lab">2 · 쉬운 레벨</div>
      <div class="en">${esc(c.easy_en)} ${sayBtn(c.easy_en, 'en-GB')}</div>
      <div class="ko">${esc(c.easy_ko)}</div>
    </div>
    <div class="box">
      <div class="lab">3 · 어려운 레벨</div>
      <div class="en">${esc(c.hard_en)} ${sayBtn(c.hard_en, 'en-GB')}</div>
      <div class="ko">${esc(c.hard_ko)}</div>
      ${(q && lang > 2) ? `<div class="tline">${esc(q)} ${sayBtn(q, code, audioCodeOf(lang))}</div>` : ''}
      ${qp ? `<div class="tpron">${stressHtml(qp)}</div>` : ''}
      ${qpy ? `<div class="py">${esc(qpy)}</div>` : ''}
    </div>`;
}

function selectItem(i) {
  state.item = i;
  TTS.stop();
  writeHash();
  renderChips(); render();
  const on = document.querySelector('#vchips .chip.on');
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function init() {
  fetch('data/topic8.json?v=1').then(r => r.json()).then(j => {
    DATA = j;
    readHash();
    fillLangs();
    $('#hcnt').textContent = `TOPIC 8 · ${j.topic} · 구동사 ${j.verbs.length}개 · 예문 ${j.verbs.length * 3}개 · ${j.langs.length}개 언어`;
    renderChips();
    render();
    renderMission();
    $('#vchips').addEventListener('click', e => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      selectItem(parseInt(b.getAttribute('data-i'), 10));
      const c = $('#pcard');
      if (c && c.getBoundingClientRect().top > innerHeight * 0.62) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#vone').addEventListener('click', () => { state.view = 'one'; writeHash(); $('#vone').classList.add('on'); $('#vall').classList.remove('on'); render(); });
    $('#vall').addEventListener('click', () => { state.view = 'all'; writeHash(); $('#vall').classList.add('on'); $('#vone').classList.remove('on'); render(); });
    const rate = $('#rate');
    rate.value = String(store.get('rate', 1));
    rate.addEventListener('change', () => store.set('rate', Number(rate.value)));
    if (state.view === 'all') { $('#vall').classList.add('on'); $('#vone').classList.remove('on'); }
  }).catch(() => {
    $('#pcard').innerHTML = '<div class="empty">자료를 불러오지 못했어요. 새로 고쳐 주세요.</div>';
    $('#mission').innerHTML = '';
  });
}
addEventListener('hashchange', () => {
  if (!DATA) return;
  readHash();
  $('#lang').value = String(state.lang);
  renderChips(); render(); renderMission();
});
init();
