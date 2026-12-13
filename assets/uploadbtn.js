/* ============================================================================
   📤 파일 올리기 — 상단 바 단추와 안내 팝업 (1·2·3호 공통)
   - 단추는 연습장 화면을 벗어나지 않고, 안내 팝업만 띄운다.
   - 팝업의 [🔒 파일 올리러 가기 →] 는 비공개 저장소 AEnngel/- 의 inbox 폴더 화면을
     새 탭으로 열 뿐, 이 스크립트가 저장소에 무언가를 쓰지는 않는다.
     (업로드 화면 /upload/ 는 휴대폰에서 열리지 않아 폴더 화면 /tree/ 로 안내한다.)
   - HTML 에 단추(.gnav-upload)가 이미 있으면 그것을 쓰고, 없으면 만들어 붙인다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__uploadBtn) return;
  window.__uploadBtn = 1;

  var UP_URL = 'https://github.com/AEnngel/-/tree/main/inbox';

  /* ---------------------------------------------------------- 상단 바 단추 */
  var nav = document.querySelector('nav.gnav');
  var btn = nav ? nav.querySelector('.gnav-upload') : null;
  if (!btn && nav) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gnav-upload';
    btn.innerHTML = '<span class="gi">📤</span><span class="gt">파일 올리기</span><span class="gu-tag">비공개</span>';
    nav.appendChild(btn);
    /* 바가 한 줄 늘었으니 스티키 헤더가 쓰는 높이 기준을 다시 잰다 */
    try {
      document.documentElement.style.setProperty('--gnav-h', nav.getBoundingClientRect().height + 'px');
    } catch (e) { }
  }
  if (!btn) return;

  /* -------------------------------------------------------------- 안내 팝업 */
  var wrap = document.createElement('div');
  wrap.className = 'up-wrap';
  wrap.hidden = true;
  wrap.innerHTML =
    '<div class="up-panel" role="dialog" aria-modal="true" aria-labelledby="upTitle">' +
      '<div class="up-head">' +
        '<h2 id="upTitle">📤 파일 올리기</h2>' +
        '<button type="button" class="up-x" id="upClose" aria-label="닫기" title="닫기">✕</button>' +
      '</div>' +
      '<p class="up-lead">비공개 저장소(<b>AEnngel/-/inbox</b>)에 파일을 올려 두시면 ' +
        '자두살구복숭아가 확인해서 처리해요.</p>' +
      '<span class="up-lock">🔒 외부에 보이지 않는 비공개 공간</span>' +
      '<ol class="up-steps">' +
        '<li><span class="n">1</span><span>아래 <b>파일 올리러 가기</b>를 누르면 GitHub의 비공개 <b>inbox</b> 폴더가 열려요. 폴더에서 <b>Add file</b> → <b>Upload files</b>를 누르세요.</span></li>' +
        '<li><span class="n">2</span><span>원문·대본 <b>.txt</b> 파일을 창에 끌어다 놓거나 <b>choose your files</b>로 고르세요.</span></li>' +
        '<li><span class="n">3</span><span>맨 아래 초록색 <b>Commit changes</b>를 누르면 올라가요.</span></li>' +
      '</ol>' +
      '<a class="up-go" id="upGo" href="' + UP_URL + '" target="_blank" rel="noopener noreferrer">' +
        '🔒 파일 올리러 가기 →</a>' +
      '<p class="up-foot">올린 파일은 공개 연습장에는 올라가지 않고 비공개 저장소에만 남아요. ' +
        '브라우저나 GitHub 앱에 엔젤 님이 로그인되어 있어야 열립니다.</p>' +
    '</div>';
  document.body.appendChild(wrap);

  var closeBtn = document.getElementById('upClose');
  var lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    wrap.hidden = false;
    document.documentElement.classList.add('up-open');
    var go = document.getElementById('upGo');
    setTimeout(function () { try { (go || closeBtn).focus(); } catch (e) { } }, 40);
  }
  function close() {
    if (wrap.hidden) return;
    wrap.hidden = true;
    document.documentElement.classList.remove('up-open');
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { }
  }

  btn.setAttribute('aria-haspopup', 'dialog');
  btn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !wrap.hidden) close();
  });
})();
