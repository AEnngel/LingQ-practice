/* 구동사 화면 — data/pv.json 한 번에 불러와 그린다. */
'use strict';

const state = { lang: 2, item: 1, q: '', view: 'one' };
let DATA = null;

function langOf(no) { return DATA.langs.find(l => l.no === no); }
function codeOf(no) { const l = langOf(no); return l ? l.tts : 'en-GB'; }
/* mp3 음원 폴더용 코드 — 셔틀랜드·오크니는 화면 TTS 코드(sco)와 음원 폴더(shet·ork)가 다르다 */
/* mp3 음원 폴더 코드 — pv.json 은 코크니·광둥어에 code 가 없어 폴더 이름을 따로 잇는다 */
const AUDIO_DIR = { 3: 'cockney', 26: 'yue' };
function audioCodeOf(no) { const l = langOf(no); if (!l) return 'en-GB'; if (AUDIO_DIR[l.no]) return AUDIO_DIR[l.no]; return l.code || l.tts; }
function itemOf(i) { return DATA.items.find(x => x.i === i); }

function readHash() {
  const p = new URLSearchParams(location.hash.replace(/^#/, ''));
  if (p.get('p')) state.item = clampi(parseInt(p.get('p'), 10) || 1, 1, DATA.items.length);
  state.view = p.get('view') === 'all' ? 'all' : 'one';
  const stored = parseInt(store.get('lang', 2), 10) || 2;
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
    store.set('lang', state.lang);
    writeHash(); TTS.stop(); render();
  });
}

function renderList() {
  const q = state.q.trim().toLowerCase();
  const list = DATA.items.filter(x => !q || (x.en + ' ' + x.ko).toLowerCase().indexOf(q) !== -1);
  const box = $('#plist');
  if (!list.length) { box.innerHTML = `<div class="empty">‘${esc(state.q)}’ 에 맞는 구동사가 없어요.</div>`; return; }
  box.innerHTML = list.map(x =>
    `<button class="chip${x.i === state.item ? ' on' : ''}" data-i="${x.i}">${esc(x.en)}<span class="ko">${esc(x.ko.split(',')[0])}</span></button>`
  ).join('');
}

function sayBtn(text, code, audioCode) {
  return `<button class="say" type="button" data-say="${esc(text)}" data-code="${code}"${audioCode && audioCode !== code ? ` data-audio="${esc(audioCode)}"` : ''} aria-label="듣기" title="듣기">🔊</button>`;
}

function render() {
  const d = itemOf(state.item);
  if (!d) return;
  const idx = DATA.items.findIndex(x => x.i === d.i);
  const prev = DATA.items[idx - 1], next = DATA.items[idx + 1];
  const lang = state.lang, L = langOf(lang), code = codeOf(lang), acode = audioCodeOf(lang), lname = L.label;
  const all = state.view === 'all';
  const wc = d.w[lang - 1], ec = d.e[lang - 1];

  let head = `
    <div class="vhead pvhead">
      <div>
        <div class="en">${esc(d.en)}</div>
        <div class="ko">${esc(d.ko)}</div>
      </div>
      <span class="badge">${d.i} / ${DATA.items.length}</span>
      <span class="spacer"></span>
      <div class="nav2">
        <button class="btn" data-go="${prev ? prev.i : ''}" ${prev ? '' : 'disabled'} aria-label="앞 구동사">‹</button>
        <button class="btn" data-go="${next ? next.i : ''}" ${next ? '' : 'disabled'} aria-label="다음 구동사">›</button>
      </div>
    </div>
    <div class="exbox">
      <div class="lead">핵심 예문</div>
      <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
        <div style="flex:1">
          <div class="eon">${esc(d.ex_en)}</div>
          <div class="eko">${esc(d.ex_ko)}</div>
        </div>
        ${sayBtn(d.ex_en, 'en-GB')}
      </div>
    </div>
    <div class="row" style="margin-top:10px">
      <button class="chip${all ? '' : ' on'}" data-view="one">${esc(lname)}로 보기</button>
      <button class="chip${all ? ' on' : ''}" data-view="all">${DATA.langs.length}개 언어 한눈에</button>
    </div>`;

  let body;
  if (!all) {
    body = `
      <div class="focus">
        <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
          <div style="flex:1">
            <div class="lname">${lang}. ${esc(lname)} · 구동사</div>
            <div class="word">${esc(wc[0])}</div>
            ${wc[1] ? `<div class="wpron">${stressHtml(wc[1])}</div>` : ''}
            ${(lang === 25 || lang === 26) ? `<div class="py">${esc(lang === 25 ? d.py : d.jy)}</div>` : ''}
          </div>
          ${sayBtn(wc[0], code, acode)}
        </div>
        <div class="row" style="align-items:flex-start;flex-wrap:nowrap;margin-top:9px">
          <div style="flex:1">
            <div class="lead" style="font-size:11px;font-weight:800;color:#8792a6">예문</div>
            <div class="sent">${esc(ec[0])}</div>
            ${ec[1] ? `<div class="spron">${stressHtml(ec[1])}</div>` : ''}
            ${(lang === 25 || lang === 26) ? `<div class="py">${esc(lang === 25 ? d.epy : d.ejy)}</div>` : ''}
          </div>
          ${sayBtn(ec[0], code, acode)}
        </div>
      </div>`;
  } else {
    body = `<div class="tblwrap" style="margin-top:10px"><table class="mtable">
      <thead><tr><th>언어</th><th>구동사</th><th>예문</th></tr></thead>
      <tbody>${DATA.langs.map(l => {
        const w = d.w[l.no - 1], e = d.e[l.no - 1];
        const tone = (l.no === 25 || l.no === 26) ? `<div class="py">${esc(l.no === 25 ? d.py : d.jy)} · ${esc(l.no === 25 ? d.epy : d.ejy)}</div>` : '';
        const lc = codeOf(l.no), lac = audioCodeOf(l.no);
        return `<tr><td class="lg"><span class="no">${l.no}</span>${esc(l.label)}</td>
          <td><div class="nrow"><span class="n">${esc(w[0])}</span>${sayBtn(w[0], lc, lac)}</div>${w[1] ? `<div class="p">${stressHtml(w[1])}</div>` : ''}</td>
          <td><div class="nrow"><span class="n">${esc(e[0])}</span>${sayBtn(e[0], lc, lac)}</div>${e[1] ? `<div class="p">${stressHtml(e[1])}</div>` : ''}${tone}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  }

  const box = $('#pcard');
  box.innerHTML = head + body;
  box.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.getAttribute('data-go'), 10);
    if (i) selectItem(i);
  }));
  box.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    state.view = b.getAttribute('data-view');
    writeHash(); render();
  }));
}

function selectItem(i) {
  state.item = i;
  TTS.stop();
  writeHash();
  renderList(); render();
  const on = document.querySelector('.pvlist .chip.on');
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function init() {
  fetch('data/pv.json?v=5').then(r => r.json()).then(j => {
    DATA = j;
    readHash();
    fillLangs();
    $('#hcnt').textContent = `구동사 ${j.n}개 · ${j.langs.length}개 언어 · 구동사·예문 각 ${(j.n * j.langs.length).toLocaleString()}칸`;
    renderList();
    render();
    $('#plist').addEventListener('click', e => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      selectItem(parseInt(b.getAttribute('data-i'), 10));
      const c = $('#pcard');
      if (c && c.getBoundingClientRect().top > innerHeight * 0.62) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#q').addEventListener('input', e => { state.q = e.target.value; renderList(); });
    const rate = $('#rate');
    rate.value = String(store.get('rate', 1));
    rate.addEventListener('change', () => store.set('rate', Number(rate.value)));
  }).catch(() => {
    $('#pcard').innerHTML = '<div class="empty">자료를 불러오지 못했어요. 새로 고쳐 주세요.</div>';
  });
}
addEventListener('hashchange', () => {
  if (!DATA) return;
  readHash();
  $('#lang').value = String(state.lang);
  renderList();
  render();
});
init();
