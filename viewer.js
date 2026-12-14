/* =========================================================
   프로젝트 상세 — 문서 뷰어형 레이아웃 (12. 14.)
   위: 뒤로 · 제목 · 문서 탭 | 보기 링크 · 소개
   가운데: 문서 한 쪽을 크게 / 아래: 확대 · 전체 화면 · 쪽 이동 · 모아 보기
   오른쪽: 소개 패널 — app.js가 만든 본문(장면 · 자료 블록 · 크레딧)을 옮겨 담는다
   다운로드 버튼은 두지 않고, 원본은 '보기'(새 탭)로만 연다
   ========================================================= */
(function () {
  if (document.body.getAttribute('data-page') !== 'detail') return;
  var D = window.YOLK; if (!D) return;
  var id = new URLSearchParams(location.search).get('id');
  var P = D.projects[id]; if (!P) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return ('00' + n).slice(-3); };
  var ICON = {
    back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    out: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5h7v7M12.5 3.5 4 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5 7 10l5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    full: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    zoom: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m13 13 3.5 3.5M9 6.8v4.4M6.8 9h4.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    grid: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  /* ---------- 문서(쪽 이미지) ---------- */
  var docs = (P.docs || []).filter(function (d) { return d.pages && d.pages.prefix && d.pages.count; }).map(function (d) {
    var slug = d.pages.prefix.replace(/^img\//, '').replace(/-p-$/, ''), st = d.pages.start || 1, list = [];
    for (var i = st; i < st + d.pages.count; i++) if ((d.pages.skip || []).indexOf(i) < 0) list.push({ big: d.pages.prefix + pad(i) + '.jpg', small: 'img/strip/' + slug + '-' + pad(i) + '.jpg' });
    return { name: d.label && d.label !== d.type ? d.label : d.type, file: d.file, pages: list };
  });
  if (!docs.length) return;

  /* ---------- 보기 링크: 프로토타입 · 웹 · 영상 · 웹 문서 ---------- */
  var links = [], seen = {};
  var addLink = function (name, href) { var k = name.replace(/\s*V[\d.]+$/, ''); if (!href || seen[k]) return; seen[k] = 1; links.push({ name: name, href: href }); };
  var weblinkNames = [];
  (P.story || []).forEach(function (s) { (s.blocks || []).forEach(function (b) { if (b.t === 'weblinks') b.items.forEach(function (it) { weblinkNames.push(it.name.replace(/\s*V[\d.]+$/, '')); }); }); });
  (P.story || []).forEach(function (s) {
    (s.blocks || []).forEach(function (b) {
      if (b.t === 'weblinks') b.items.forEach(function (it) { addLink(it.name.replace(/^HAELON\s+/, ''), it.src); });
      if (b.t === 'proto') b.items.forEach(function (it) { if (weblinkNames.indexOf(it.name) < 0) addLink(it.name, it.src); });
      if (b.t === 'video') addLink('서비스 소개 영상', b.src);
      if (b.t === 'webdocs') b.items.forEach(function (it) { addLink(it.title.replace(/\s*\(.*\)$/, '') + ' 웹 버전', it.href); });
    });
  });

  function build() {
    var root = document.getElementById('detail'); if (!root || !root.querySelector('.mx-body')) return false;
    if (root.querySelector('.pv')) return true;
    document.body.classList.add('pv-page');

    /* 본문 — app.js가 만든 장면 · 자료 블록 · 크레딧을 문서 아래로 옮김 (다운로드 · 링크 카드 · 하단 내비 제외) */
    var body = document.createElement('div'); body.className = 'pv-body';
    var wrap = root.querySelector('.mx-body .wrap');
    Array.prototype.slice.call(wrap.children).forEach(function (el) { if (!el.matches('.pager, .back-list, .dv')) body.appendChild(el); });
    body.querySelectorAll('.mx-docs, .mx-pao, .protos, .wlinks, .vid, .wdocs, .dmore, a[download], .mx-hero__down').forEach(function (el) {
      var blk = el.closest('.b'); (blk && blk.parentNode ? blk : el).remove();
    });
    body.querySelectorAll('.mx-fade').forEach(function (el) { el.classList.add('is-in'); });
    var ov = body.querySelector('#overview h3'); if (ov) ov.remove();
    ['prototype', 'web', 'webdoc', 'slides'].forEach(function (k) { var sc = body.querySelector('.mx-sec#' + k); if (sc) { var nx = sc.nextElementSibling; if (nx && nx.classList.contains('mx-blocks') && !nx.textContent.trim()) nx.remove(); sc.remove(); } });
    body.querySelectorAll('.mx-blocks').forEach(function (m) { if (!m.textContent.trim() && !m.querySelector('img')) m.remove(); });

    var keys = D.curatedOrder || Object.keys(D.projects), i = keys.indexOf(id);
    var prevId = keys[(i - 1 + keys.length) % keys.length], nextId = keys[(i + 1) % keys.length];
    var b = P.brief || {};
    var chips = [P.period, P.team, P.role].filter(Boolean);

    var side =
      '<a class="pv-back" href="works.html">' + ICON.back + '<span>프로젝트 목록</span></a>' +
      '<div class="pv-id"><p class="pv-kicker">' + esc(b.cat || '') + '</p>' +
        '<h1 class="pv-title" id="d-title">' + esc(P.cardTitle || P.title) + '</h1>' +
        '<ul class="pv-chips">' + chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      '<nav class="pv-group" aria-label="문서"><p class="pv-gh">문서</p>' +
        docs.map(function (d, k) { return '<button type="button" class="pv-doc" data-d="' + k + '" aria-pressed="' + (k === 0) + '"><span>' + esc(d.name) + '</span><em>' + d.pages.length + '쪽</em></button>'; }).join('') + '</nav>' +
      '<nav class="pv-group" aria-label="새 창으로 보기"><p class="pv-gh">보기</p>' +
        '<a class="pv-link pv-link--pdf" target="_blank" rel="noopener"><span>' + esc(docs[0].name) + ' 원본</span>' + ICON.out + '</a>' +
        links.map(function (l) { return '<a class="pv-link" href="' + esc(l.href) + '" target="_blank" rel="noopener"><span>' + esc(l.name) + '</span>' + ICON.out + '</a>'; }).join('') + '</nav>' +
      '<a class="pv-more" href="#pv-body">프로젝트 설명 보기' + ICON.down + '</a>' +
      '<nav class="pv-pn" aria-label="이전 · 다음 프로젝트"><a href="project.html?id=' + prevId + '"><small>이전</small><span>' + esc(D.projects[prevId].cardTitle || D.projects[prevId].title) + '</span></a>' +
        '<a href="project.html?id=' + nextId + '"><small>다음</small><span>' + esc(D.projects[nextId].cardTitle || D.projects[nextId].title) + '</span></a></nav>';

    var intro = '<header class="pv-intro">' +
      (b.head || P.tagline ? '<p class="pv-lead">' + esc(b.head || P.tagline) + '</p>' : '') +
      (P.pao ? '<ol class="pv-pao">' + [['문제', P.pao[0]], ['접근', P.pao[1]], ['결과', P.pao[2]]].map(function (x) { return '<li><span>' + x[0] + '</span><p>' + esc(x[1]) + '</p></li>'; }).join('') + '</ol>' : '') +
      '</header>';

    var pv = document.createElement('div');
    pv.className = 'pv';
    pv.innerHTML =
      '<aside class="pv-side" aria-label="프로젝트 정보와 문서 선택"><div class="pv-side__in">' + side + '</div></aside>' +
      '<div class="pv-col">' +
        '<section class="pv-main" aria-label="원본 문서">' +
          '<div class="pv-stage" tabindex="0" aria-label="문서 — 좌우 방향키로 넘기기"><figure class="pv-slide"><img alt=""></figure></div>' +
          '<button type="button" class="pv-nav pv-nav--prev" data-a="prev" aria-label="이전 쪽">' + ICON.prev + '</button>' +
          '<button type="button" class="pv-nav pv-nav--next" data-a="next" aria-label="다음 쪽">' + ICON.next + '</button>' +
          '<div class="pv-bar" role="toolbar" aria-label="문서 보기 도구">' +
            '<span class="pv-count" aria-live="polite"><b>01</b><i>/</i><span>01</span></span>' +
            '<div class="pv-track" role="slider" tabindex="0" aria-label="쪽 이동" aria-valuemin="1" aria-valuemax="1" aria-valuenow="1"><i class="pv-track__fill"></i><i class="pv-track__knob"></i></div>' +
            '<div class="pv-tools">' +
              '<button type="button" class="pv-t" data-a="zoom" aria-pressed="false" aria-label="확대해서 보기" title="확대 (더블클릭)">' + ICON.zoom + '</button>' +
              '<button type="button" class="pv-t" data-a="grid" aria-pressed="false" aria-label="모든 쪽 모아 보기" title="모아 보기">' + ICON.grid + '</button>' +
              '<button type="button" class="pv-t" data-a="full" aria-label="전체 화면" title="전체 화면">' + ICON.full + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="pv-grid" hidden><div class="pv-grid__in"></div></div>' +
        '</section>' +
        '<article class="pv-text" id="pv-body">' + intro + '</article>' +
      '</div>';
    pv.querySelector('.pv-text').appendChild(body);

    root.classList.remove('mx');
    root.innerHTML = '';
    root.appendChild(pv);
    wire(pv);
    return true;
  }

  function wire(pv) {
    var cur = 0, page = 0, zoom = 1;
    var $ = function (s) { return pv.querySelector(s); };
    var stage = $('.pv-stage'), fig = $('.pv-slide'), img = $('.pv-slide img'), grid = $('.pv-grid'), gin = $('.pv-grid__in');
    var cnt = $('.pv-count b'), tot = $('.pv-count span'), pdf = $('.pv-link--pdf'), track = $('.pv-track'), fill = $('.pv-track__fill'), knob = $('.pv-track__knob');
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var ratio = 16 / 9;

    function fit() {
      var cs = getComputedStyle(stage), w = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var bw = Math.min(w, h * ratio);
      fig.style.width = Math.round(bw * zoom) + 'px';
      stage.classList.toggle('is-zoomed', zoom > 1);
      var zb = $('[data-a="zoom"]'); zb.setAttribute('aria-pressed', String(zoom > 1)); zb.classList.toggle('is-on', zoom > 1);
    }
    function loadDoc(k) {
      cur = k; var d = docs[k];
      tot.textContent = two(d.pages.length); track.setAttribute('aria-valuemax', d.pages.length);
      pdf.href = d.file; pdf.querySelector('span').textContent = d.name + ' 원본';
      pv.querySelectorAll('.pv-doc').forEach(function (t) { t.setAttribute('aria-pressed', String(+t.getAttribute('data-d') === k)); });
      gin.innerHTML = d.pages.map(function (p, j) { return '<button type="button" class="pv-gi" data-k="' + j + '"><img loading="lazy" src="' + p.small + '" alt=""><span>' + (j + 1) + '</span></button>'; }).join('');
      show(0);
    }
    function show(k) {
      var d = docs[cur], n = d.pages.length;
      page = Math.max(0, Math.min(n - 1, k));
      img.onload = function () { if (img.naturalWidth) { ratio = img.naturalWidth / img.naturalHeight; fit(); } };
      img.src = d.pages[page].big;
      img.alt = (P.cardTitle || P.title) + ' ' + d.name + ' ' + (page + 1) + '쪽';
      cnt.textContent = two(page + 1);
      var r = n > 1 ? page / (n - 1) : 1; fill.style.width = (r * 100) + '%'; knob.style.left = (r * 100) + '%'; track.setAttribute('aria-valuenow', page + 1); track.setAttribute('aria-valuetext', (page + 1) + ' / ' + n + '쪽');
      pv.querySelectorAll('[data-a="prev"]').forEach(function (b) { b.disabled = page === 0; }); pv.querySelectorAll('[data-a="next"]').forEach(function (b) { b.disabled = page === n - 1; });
      [page - 1, page + 1].forEach(function (j) { if (j >= 0 && j < n) { var im = new Image(); im.src = d.pages[j].big; } });
      gin.querySelectorAll('.pv-gi').forEach(function (g, j) { g.classList.toggle('is-on', j === page); });
      stage.scrollTop = 0;
    }
    function setZoom(z) { zoom = Math.max(1, Math.min(3, Math.round(z * 4) / 4)); fit(); }
    function toggleGrid(on) {
      grid.hidden = !on; var gb = $('[data-a="grid"]'); gb.classList.toggle('is-on', on); gb.setAttribute('aria-pressed', String(on));
      if (on) { var a = gin.querySelector('.is-on'); if (a) a.scrollIntoView({ block: 'center' }); }
    }

    pv.addEventListener('click', function (e) {
      var t = e.target.closest('.pv-doc'); if (t) { loadDoc(+t.getAttribute('data-d')); return; }
      var g = e.target.closest('.pv-gi'); if (g) { show(+g.getAttribute('data-k')); toggleGrid(false); return; }
      var mo = e.target.closest('.pv-more'); if (mo) { e.preventDefault(); var tg = document.getElementById('pv-body'); if (tg) window.scrollTo({ top: tg.getBoundingClientRect().top + scrollY, behavior: 'smooth' }); return; }
      var a = e.target.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a');
      if (act === 'prev') show(page - 1);
      if (act === 'next') show(page + 1);
      if (act === 'zoom') setZoom(zoom > 1 ? 1 : 2);
      if (act === 'grid') toggleGrid(grid.hidden);
      if (act === 'full') {
        var m = $('.pv-main');
        if (document.fullscreenElement) document.exitFullscreen(); else if (m.requestFullscreen) m.requestFullscreen();
      }
    });
    function seek(e) { var r = track.getBoundingClientRect(), n = docs[cur].pages.length; var x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); var k = Math.round(x * (n - 1)); if (k !== page) show(k); }
    track.addEventListener('pointerdown', function (e) { track.setPointerCapture(e.pointerId); track.classList.add('is-drag'); seek(e); });
    track.addEventListener('pointermove', function (e) { if (track.classList.contains('is-drag')) seek(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { track.addEventListener(t, function () { track.classList.remove('is-drag'); }); });
    track.addEventListener('keydown', function (e) {
      var n = docs[cur].pages.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); show(page + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); show(page - 1); }
      if (e.key === 'Home') { e.preventDefault(); show(0); } if (e.key === 'End') { e.preventDefault(); show(n - 1); }
    });
    stage.addEventListener('dblclick', function () { setZoom(zoom > 1 ? 1 : 2); });
    document.addEventListener('fullscreenchange', function () { setTimeout(fit, 60); });
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea, .yb, .pv-text')) return;
      if (stage.getBoundingClientRect().bottom < 120) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); show(page + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(page - 1); }
      if (e.key === 'Escape' && !grid.hidden) toggleGrid(false);
    });
    var sx = null;
    stage.addEventListener('touchstart', function (e) { sx = zoom > 1 ? null : e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) show(page + (dx < 0 ? 1 : -1)); });
    window.addEventListener('resize', fit);

    loadDoc(0);
  }

  if (!build()) { var n = 0, t = setInterval(function () { if (build() || ++n > 50) clearInterval(t); }, 80); }
})();
