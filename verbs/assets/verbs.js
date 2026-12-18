/* 동사 변화 화면 — meta.json + data/v/NNN.json 을 그때그때 불러 그린다. */
'use strict';

const MINI = ['나', '너', '그', '그녀', '우리', '너희', '그들'];
const TONE = ['현재', '과거', '미래'];
const state = { lang: 2, verb: 1, vol: 0, q: '', view: 'one', person: 0 };
const CACHE = {};
let META = null;

function langOf(no) { return META.langs.find(l => l.no === no); }
function codeOf(no) { const l = langOf(no); return l ? l.tts : 'en-GB'; }
/* mp3 음원 폴더용 언어 코드 — 3번 코크니와 26번 광둥어는 TTS 코드(en-GB·zh-HK)와 음원 폴더가 다르다 */
function audioOf(no) { return no === 3 ? 'cockney' : (no === 26 ? 'yue' : codeOf(no)); }

/* ------------------------------------------------------------------ URL 해시 */
function readHash() {
  const h = location.hash.replace(/^#/, '');
  const p = new URLSearchParams(h);
  if (p.get('v')) state.verb = clampi(parseInt(p.get('v'), 10) || 1, 1, META.verbs.length);
  if (p.get('lang')) state.lang = clampi(parseInt(p.get('lang'), 10) || 2, 1, META.langs.length);
  state.view = p.get('view') === 'all' ? 'all' : 'one';
  state.lang = store.get('lang', state.lang);
  if (p.get('lang')) state.lang = clampi(parseInt(p.get('lang'), 10) || 2, 1, META.langs.length);
  if (p.get('p')) state.person = clampi(parseInt(p.get('p'), 10) || 0, 0, 6);
}
function writeHash() {
  const p = new URLSearchParams();
  p.set('v', state.verb); p.set('lang', state.lang);
  if (state.view === 'all') { p.set('view', 'all'); p.set('p', state.person); }
  history.replaceState(null, '', '#' + p.toString());
}

/* ------------------------------------------------------------------ 고르기 */
function fillLangs() {
  const sel = $('#lang');
  sel.innerHTML = META.langs.map(l => `<option value="${l.no}"${l.no === state.lang ? ' selected' : ''}>${l.no}. ${esc(l.label)}</option>`).join('');
  sel.addEventListener('change', () => {
    state.lang = parseInt(sel.value, 10);
    store.set('lang', state.lang);
    writeHash();
    TTS.stop();
    /* 지금 보고 있는 동사를 고른 언어로 다시 그린다(자료는 이미 받아 둔 CACHE 에서) */
    const d = CACHE[state.verb];
    if (d) renderCard(d); else selectVerb(state.verb);
  });
}
function fillVols() {
  const box = $('#vols');
  const vols = [...new Set(META.verbs.map(v => v.vol))];
  box.innerHTML = `<button class="chip${state.vol === 0 ? ' on' : ''}" data-vol="0">전체 <span class="n">${META.verbs.length}</span></button>` +
    vols.map(v => {
      const n = META.verbs.filter(x => x.vol === v).length;
      return `<button class="chip${state.vol === v ? ' on' : ''}" data-vol="${v}">${v}권 <span class="n">${n}</span></button>`;
    }).join('');
  box.onclick = e => {
    const b = e.target.closest('[data-vol]');
    if (!b) return;
    state.vol = parseInt(b.getAttribute('data-vol'), 10);
    fillVols();
    renderList();
    const first = filtered()[0];
    if (first) selectVerb(first.i, true);
  };
}
function filtered() {
  const q = state.q.trim().toLowerCase();
  return META.verbs.filter(v => {
    if (state.vol && v.vol !== state.vol) return false;
    if (!q) return true;
    return (v.en + ' ' + v.ko).toLowerCase().indexOf(q) !== -1;
  });
}
function renderList() {
  const list = filtered();
  const box = $('#vlist');
  if (!list.length) { box.innerHTML = `<div class="empty">‘${esc(state.q)}’ 에 맞는 동사가 없어요.</div>`; return; }
  box.innerHTML = list.map(v =>
    `<button class="chip${v.i === state.verb ? ' on' : ''}" data-i="${v.i}">${esc(v.en)}<span class="ko">${esc(v.ko)}</span></button>`
  ).join('');
  box.onclick = e => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    selectVerb(parseInt(b.getAttribute('data-i'), 10));
    const c = $('#vcard');
    if (c && c.getBoundingClientRect().top > innerHeight * 0.62) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
}

/* ------------------------------------------------------------------ 자료 */
function fileName(i) { return 'data/v/' + String(i).padStart(3, '0') + '.json'; }
function getVerb(i) {
  if (CACHE[i]) return Promise.resolve(CACHE[i]);
  return fetch(fileName(i)).then(r => r.ok ? r.json() : Promise.reject(new Error('불러오지 못했어요')))
    .then(j => { CACHE[i] = j; return j; });
}
let loadTok = 0;
function selectVerb(i, keepList) {
  state.verb = i;
  TTS.stop();
  writeHash();
  if (!keepList) renderList();
  else renderList();
  const box = $('#vcard');
  const v = META.verbs.find(x => x.i === i);
  if (!box.dataset.i || box.dataset.i !== String(i)) box.innerHTML = `<div class="loading">${esc(v.en)} · ${esc(v.ko)} 불러오는 중…</div>`;
  const t = ++loadTok;
  getVerb(i).then(d => {
    if (t !== loadTok) return;
    box.dataset.i = String(i);
    renderCard(d);
    if (CACHE[i + 1] === undefined && i < META.verbs.length) getVerb(i + 1).catch(() => { });
    const el = document.querySelector('.vlist .chip.on');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }).catch(() => {
    if (t === loadTok) box.innerHTML = `<div class="empty">자료를 불러오지 못했어요. 새로 고쳐 주세요.</div>`;
  });
}

/* ------------------------------------------------------------------ 그리기 */
function sayBtn(text, code, audioCode) {
  return `<button class="say" type="button" data-say="${esc(text)}" data-code="${code}"${audioCode ? ` data-audio="${esc(audioCode)}"` : ''} aria-label="듣기" title="듣기">🔊</button>`;
}
/* 시제 묶음 🔊 — 7인칭 문장을 mp3 로 차례로 읽는다(없으면 TTS) */
function saySeqBtn(texts, code, audioCode) {
  return `<button class="say" type="button" data-seq="${esc(JSON.stringify(texts))}" data-code="${code}"${audioCode ? ` data-audio="${esc(audioCode)}"` : ''} aria-label="듣기" title="듣기">🔊</button>`;
}
function cell(nat, pron, cls) {
  return `<div class="nat${cls ? ' ' + cls : ''}">${esc(nat)}</div>` + (pron ? `<div class="pron">${stressHtml(pron)}</div>` : '');
}
function renderCard(d) {
  const v = d.v;
  const lang = state.lang;
  const code = codeOf(lang);
  const lname = langOf(lang).label;
  const idx = META.verbs.findIndex(x => x.i === v.i);
  const prev = idx > 0 ? META.verbs[idx - 1] : null;
  const next = idx < META.verbs.length - 1 ? META.verbs[idx + 1] : null;
  const all = state.view === 'all';
  const head = `
   <div class="vhead">
     <div>
       <div class="en">${esc(v.en)}</div>
       <div class="ko">${esc(v.ko)}</div>
     </div>
     <span class="badge">${v.vol}권 · ${esc(v.vol_en)}</span>
     <span class="spacer"></span>
     <div class="nav2">
       <button class="btn func" data-go="${prev ? prev.i : ''}" ${prev ? '' : 'disabled'} aria-label="앞 동사">‹</button>
       <button class="btn func" data-go="${next ? next.i : ''}" ${next ? '' : 'disabled'} aria-label="다음 동사">›</button>
     </div>
   </div>
   <div class="row" style="margin-top:10px">
     <button class="chip${all ? '' : ' on'}" data-view="one">${esc(lname)} ${all ? '' : '7인칭'}</button>
     <button class="chip${all ? ' on' : ''}" data-view="all">${META.langs.length}개 언어 한눈에</button>
   </div>`;

  let body;
  if (!all) {
    body = `<div class="tenses">` + TONE.map((tn, t) => {
      const rows = d.rows.filter(r => r[0] === t);
      return `<section class="tense">
        <h2><span class="tt">${tn}</span>${saySeqBtn(rows.map(r => r[2][lang - 1][0]), code, audioOf(lang))}</h2>
        ${rows.map(r => `<div class="trow">
          <div class="who">${MINI[r[1]]}</div>
          <div>${cell(r[2][lang - 1][0], r[2][lang - 1][1], lang === 1 ? 'ko' : '')}${(lang === 25 || lang === 26) && (lang === 25 ? r[3] : r[4]) ? `<div class="py">${esc(lang === 25 ? r[3] : r[4])}</div>` : ''}</div>
          ${sayBtn(r[2][lang - 1][0], code, audioOf(lang))}
        </div>`).join('')}
      </section>`;
    }).join('') + `</div>` +
      (lang === 25 || lang === 26 ? `<p class="hint">${lang === 25 ? '병음' : '월병'} 성조를 함께 적었습니다 — 첫 줄이 원어·발음, 성조는 각 줄 아래 숫자·부호로 확인하세요.</p>` : '');
  } else {
    const p = state.person;
    const rows = d.rows.filter(r => r[1] === p);
    body = `
      <div class="row" style="margin-top:10px"><span class="lbl">주어</span>
        <div class="chips">${MINI.map((m, k) => `<button class="chip${k === p ? ' on' : ''}" data-p="${k}">${m}</button>`).join('')}</div>
      </div>
      <div class="tblwrap"><table class="mtable">
        <thead><tr><th>언어</th>${TONE.map(t => `<th>${t}</th>`).join('')}</tr></thead>
        <tbody>${META.langs.map(l => {
          const cells = TONE.map((tn, t) => {
            const r = d.rows.find(x => x[0] === t && x[1] === p);
            const c = r[2][l.no - 1];
            const tone = (l.no === 25 || l.no === 26) ? `<div class="py">${esc(l.no === 25 ? r[3] : r[4])}</div>` : '';
            return `<td><div class="nrow"><span class="n">${esc(c[0])}</span>${sayBtn(c[0], codeOf(l.no), audioOf(l.no))}</div>${c[1] ? `<div class="p">${stressHtml(c[1])}</div>` : ''}${tone}</td>`;
          }).join('');
          return `<tr><td class="lg"><span class="no">${l.no}</span>${esc(l.label)}</td>${cells}</tr>`;
        }).join('')}</tbody>
      </table></div>`;
  }

  const box = $('#vcard');
  box.dataset.view = state.view;
  box.innerHTML = head + body;
  box.querySelectorAll('[data-seq]').forEach(b => b.addEventListener('click', () => {
    let list = [];
    try { list = JSON.parse(b.getAttribute('data-seq')) || []; } catch (e) { list = []; }
    if (list.length && TTS.sayList) TTS.sayList(list, b.getAttribute('data-code'), b, b.getAttribute('data-audio'));
  }));
  box.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.getAttribute('data-go'), 10);
    if (i) selectVerb(i);
  }));
  box.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    state.view = b.getAttribute('data-view');
    writeHash();
    renderCard(d);
  }));
  box.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => {
    state.person = parseInt(b.getAttribute('data-p'), 10);
    writeHash();
    renderCard(d);
  }));
}

/* ------------------------------------------------------------------ 시작 */
function init() {
  fetch('data/meta.json').then(r => r.json()).then(m => {
    META = m;
    readHash();
    fillLangs();
    fillVols();
    renderList();
    $('#hcnt').textContent = `동사 ${m.verbs.length}개 · ${m.langs.length}개 언어 · 7인칭 × 현재·과거·미래 = ${(m.verbs.length * 21 * m.langs.length).toLocaleString()}개 활용형`;
    selectVerb(state.verb);
    $('#q').addEventListener('input', e => {
      state.q = e.target.value;
      renderList();
    });
    const rate = $('#rate');
    rate.value = String(store.get('rate', 1));
    rate.addEventListener('change', () => store.set('rate', Number(rate.value)));
    TTS.whenReady(() => { /* 음성 목록 준비 */ });
  }).catch(() => {
    $('#vcard').innerHTML = '<div class="empty">자료를 불러오지 못했어요. 새로 고쳐 주세요.</div>';
  });
}
addEventListener('hashchange', () => {
  if (!META) return;
  readHash();
  $('#lang').value = String(state.lang);
  renderList();
  selectVerb(state.verb, true);
});
init();
