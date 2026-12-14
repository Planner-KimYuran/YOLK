/* 프로젝트 상세 하단 — 원본 문서 뷰어 (12. 14.)
   큰 화면 + 쪽수 + PDF로 열기 + 아래 썸네일 줄. 문서가 여럿이면 위 탭으로 바꿔 본다.
   큰 이미지: docs[].pages.prefix(img/xx-p-NNN.jpg) · 썸네일: img/strip/xx-NNN.jpg */
(function () {
  if (document.body.getAttribute('data-page') !== 'detail') return;
  var D = window.YOLK; if (!D) return;
  var id = new URLSearchParams(location.search).get('id');
  var P = D.projects[id]; if (!P || !P.docs) return;
  var pad = function (n) { return ('00' + n).slice(-3); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var docs = P.docs.filter(function (d) { return d.file && d.pages && d.pages.prefix && d.pages.count; }).map(function (d) {
    var slug = d.pages.prefix.replace(/^img\//, '').replace(/-p-$/, ''), st = d.pages.start || 1, list = [];
    for (var i = st; i < st + d.pages.count; i++) if ((d.pages.skip || []).indexOf(i) < 0) list.push({ big: d.pages.prefix + pad(i) + '.jpg', small: 'img/strip/' + slug + '-' + pad(i) + '.jpg' });
    return { name: d.label && d.label !== d.type ? d.label : d.type, type: d.type, file: d.file, pages: list };
  });
  if (!docs.length) return;

  function mount() {
    var root = document.getElementById('detail'); if (!root || !root.innerHTML) return false;
    if (root.querySelector('.dv')) return true;
    var sec = document.createElement('section');
    sec.className = 'dv'; sec.setAttribute('aria-label', '원본 문서 보기');
    sec.innerHTML =
      '<div class="dv__head"><h2 class="dv__title">원본 문서</h2>' +
      (docs.length > 1 ? '<div class="dv__tabs" role="tablist">' + docs.map(function (d, i) {
        return '<button type="button" role="tab" class="dv__tab" data-d="' + i + '" aria-selected="' + (i === 0) + '">' + esc(d.name) + '<em>' + d.pages.length + '</em></button>';
      }).join('') + '</div>' : '<p class="dv__one">' + esc(docs[0].name) + '</p>') + '</div>' +
      '<div class="dv__stage" tabindex="0" aria-label="문서 페이지 — 좌우 방향키로 넘기기">' +
        '<button type="button" class="dv__nav dv__nav--prev" aria-label="이전 쪽">‹</button>' +
        '<img class="dv__img" alt="">' +
        '<button type="button" class="dv__nav dv__nav--next" aria-label="다음 쪽">›</button></div>' +
      '<div class="dv__bar"><span class="dv__count"><b>1</b> / <span>1</span></span><a class="dv__open" target="_blank" rel="noopener">PDF로 열기 ↗</a></div>' +
      '<div class="dv__strip" role="list"></div>';
    var pager = root.querySelector('.pager');
    var host = root.querySelector('.mx-body .wrap') || root;
    if (pager && pager.parentNode) pager.parentNode.insertBefore(sec, pager); else host.appendChild(sec);
    wire(sec);
    return true;
  }

  function wire(sec) {
    var cur = 0, page = 0;
    var img = sec.querySelector('.dv__img'), strip = sec.querySelector('.dv__strip'), stage = sec.querySelector('.dv__stage');
    var cnt = sec.querySelector('.dv__count b'), tot = sec.querySelector('.dv__count span'), open = sec.querySelector('.dv__open');
    var prev = sec.querySelector('.dv__nav--prev'), next = sec.querySelector('.dv__nav--next');

    function loadDoc(i) {
      cur = i; page = 0;
      var d = docs[i];
      strip.innerHTML = d.pages.map(function (p, k) {
        return '<button type="button" role="listitem" class="dv__th" data-k="' + k + '" aria-label="' + (k + 1) + '쪽 보기"><span class="dv__thimg"><img loading="lazy" src="' + p.small + '" alt=""></span><span class="dv__no">' + (k + 1) + '</span></button>';
      }).join('');
      tot.textContent = d.pages.length;
      open.href = d.file;
      $$('.dv__tab').forEach(function (t) { t.setAttribute('aria-selected', String(+t.getAttribute('data-d') === i)); });
      show(0, true);
    }
    function $$(s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); }
    function show(k, instant) {
      var d = docs[cur], n = d.pages.length;
      page = Math.max(0, Math.min(n - 1, k));
      img.src = d.pages[page].big;
      img.alt = d.name + ' ' + (page + 1) + '쪽';
      cnt.textContent = page + 1;
      prev.disabled = page === 0; next.disabled = page === n - 1;
      [page - 1, page + 1].forEach(function (j) { if (j >= 0 && j < n) { var im = new Image(); im.src = d.pages[j].big; } });
      $$('.dv__th').forEach(function (b, j) { var on = j === page; b.classList.toggle('is-on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      var th = strip.children[page];
      if (th) {
        var left = th.offsetLeft - (strip.clientWidth - th.offsetWidth) / 2;
        strip.scrollTo({ left: left, behavior: instant ? 'auto' : 'smooth' });
      }
    }
    sec.addEventListener('click', function (e) {
      var t = e.target.closest('.dv__tab'); if (t) { loadDoc(+t.getAttribute('data-d')); return; }
      var th = e.target.closest('.dv__th'); if (th) { show(+th.getAttribute('data-k')); return; }
      if (e.target.closest('.dv__nav--prev')) show(page - 1);
      if (e.target.closest('.dv__nav--next')) show(page + 1);
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(page + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(page - 1); }
    });
    var sx = null;
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) show(page + (dx < 0 ? 1 : -1));
    });
    loadDoc(0);
  }

  if (!mount()) {
    var tries = 0, t = setInterval(function () { if (mount() || ++tries > 40) clearInterval(t); }, 100);
  }
})();
