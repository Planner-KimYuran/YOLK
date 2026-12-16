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
  /* 사용자 플로우 공개 여부 — false면 버튼을 눌렀을 때 '제작 중' 창이 뜸. 공개할 때 true로 바꾸면 됨 */
  var interactive = {
    '01': {src:'haelon-screen-design.html?v=1cfb08e3', title:'HAELON 가로형 키오스크 화면 설계', description:'키오스크 업무 흐름 · 정보구조도'},
    '05': {src:'bluedog-flow.html?v=4b07afe6', title:'블루독 화면 설계', description:'7개 플로우 · 정보구조도'},
    '07': {src:'weverse-screen-design.html?v=c61e5100', title:'위버스 화면 설계', description:'미디어 탐색 · AS-IS / TO-BE'},
    '08': {src:'cxs-visitor-flow.html?v=e143cd09', title:'크리에이티브 × 성수 관람 동선도', description:'13단계 동선 · 층별 조감도', tour:'https://sfactory-d-2026.pages.dev/'}
  }[id];
  var screenDesign = !!interactive && !interactive.tour;
  var FLOW_READY = !!interactive || D.flowReady === true;
  var foldKey = interactive ? 'yolk-pv-fold-' + id : 'yolk-pv-fold';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return ('00' + n).slice(-3); };
  var ICON = {
    panel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M9 4v16"/><path class="panel-dir" d="m14 9 3 3-3 3"/></svg>',
    back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    out: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5h7v7M12.5 3.5 4 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5 7 10l5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    full: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    zoom: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m13 13 3.5 3.5M9 6.8v4.4M6.8 9h4.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    grid: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    up: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 10 4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 4.5h13v11h-13zM12.5 4.5v11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    dl: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v9M6 9l4 4 4-4M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flowi: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="5" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="12.5" y="3" width="5" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 11.5 13 14.5 10 17.5 7 14.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 7v2.5h10V7M10 9.5v2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  /* ---------- 문서(쪽 이미지) ---------- */
  var sources = (P.docs || []).slice();
  if (id === '08') {
    // Append to preserve page references from the project introduction.
    sources.push({type:'발표자료', label:'기말 발표자료', file:'cxs-final-presentation.pdf',
      pages:{prefix:'img/cxs-final-p-',count:13}});
  }
  var docs = sources.filter(function (d) { return d.pages && d.pages.prefix && d.pages.count; }).map(function (d) {
    var slug = d.pages.prefix.replace(/^img\//, '').replace(/-p-$/, ''), st = d.pages.start || 1, list = [];
    for (var i = st; i < st + d.pages.count; i++) if ((d.pages.skip || []).indexOf(i) < 0) list.push({ big: d.pages.prefix + pad(i) + '.jpg', small: 'img/strip/' + slug + '-' + pad(i) + '.jpg' });
    return { name: d.label && d.label !== d.type ? d.label : d.type, file: d.file, downloadName: d.dl, pages: list };
  });
  // HAELON has no PDF. Keep the shared viewer and use the existing portfolio images.
  var gallery = id === '01' && !docs.length;
  if (gallery) {
    function album(name, items) {
      return {name:name, pages:items.map(function (item) {
        return {big:item[0], small:item[0], caption:item[1]};
      })};
    }
    docs = [
      album('프로젝트 소개', [['img/th/01.jpg?v=3','HAELON 공항 관제 서비스'],['img/hl-web-exhibition.jpg','졸업 전시 웹사이트']]),
      album('현장 리서치', [['img/hl-field-1.jpg','인천공항 제2여객터미널 모형'],['img/hl-field-2.jpg','여객기 조종석 현장 조사']]),
      album('프로토타입', [['img/hl-proto-kiosk.jpg?v=2','가로형 키오스크'],['img/hl-proto-sec.jpg','보안요원용 디바이스']])
    ];
  }
  if (!docs.length) return;

  /* ---------- 보기 링크: 프로토타입 · 웹 · 영상 · 웹 문서 ---------- */
  var links = [], seen = {};
  var addLink = function (name, href) { var k = name.replace(/\s*V[\d.]+$/, ''); if (!href || seen[k]) return; seen[k] = 1; links.push({ name: name, href: href }); };
  var weblinkNames = [], flows = interactive ? [interactive] : [];
  (P.story || []).forEach(function (s) { (s.blocks || []).forEach(function (b) { if (b.t === 'weblinks') b.items.forEach(function (it) { weblinkNames.push(it.name.replace(/\s*V[\d.]+$/, '')); }); }); });
  (P.story || []).forEach(function (s) {
    (s.blocks || []).forEach(function (b) {
      if (b.t === 'weblinks') b.items.forEach(function (it) { addLink(it.name.replace(/^HAELON\s+/, ''), it.src); });
      if (b.t === 'proto') b.items.forEach(function (it) { if (weblinkNames.indexOf(it.name) < 0) addLink(it.name, it.src); });
      if (!interactive && b.t === 'embed') flows.push({ src: b.src, title: b.title || '사용자 플로우', description: id === '01' ? '9개 플로우 · 정보구조도' : b.src === 'arc-flow.html' ? '6개 플로우 · 갈림길을 직접 골라 보기' : '7개 플로우 · 갈림길을 직접 골라 보기' });
      if (b.t === 'video') addLink('서비스 소개 영상', b.src);
      if (b.t === 'webdocs') b.items.forEach(function (it) { addLink(it.title.replace(/\s*\(.*\)$/, '') + ' 웹 버전', it.href); });
    });
  });


  /* ---------- 오른쪽 소개 패널 (intro.js 요약, 없으면 data.js에서 만듦) ---------- */
  var bold = function (t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); };
  function findPage(d, pg) { var k = -1; docs[d] && docs[d].pages.forEach(function (p, j) { if (k < 0 && p.big.slice(-7) === pad(pg) + '.jpg') k = j; }); return k; }
  function refBtn(r) {
    if (!r || !docs[r[0]] || findPage(r[0], r[1]) < 0) return '';
    return '<button type="button" class="pv-ref" data-rd="' + r[0] + '" data-rp="' + r[1] + '"><span>' + esc(r[2] || docs[r[0]].name) + '</span><em>' + esc(docs[r[0]].name) + ' ' + r[1] + '쪽</em>' + ICON.next + '</button>';
  }
  /* 노른자 봇이 말풍선으로 프로젝트를 설명하는 오른쪽 패널 */
  var EGG = '<span class="pv-egg" aria-hidden="true"><i></i><i></i></span>';
  function buildInfo(chips) {
    var I = (window.YOLK_INTRO || {})[id], b = P.brief || {};
    if (!I) I = {
      lead: b.head || P.summary || '',
      flow: P.pao ? [['문제', P.pao[0]], ['접근', P.pao[1]], ['결과', P.pao[2]]] : null,
      secs: [], role: P.role ? [['역할', P.role]] : null, asks: []
    };
    var name = b.name || P.cardTitle || P.title, msgs = [];
    var say = function (html, cls) { msgs.push('<div class="pv-msg' + (cls ? ' ' + cls : '') + '">' + html + '</div>'); };
    say('<p>안녕하세요! 노른자 봇이에요.<br><strong>' + esc(name) + '</strong> 프로젝트를 설명 드릴게요.</p>' +
      '<ul class="pv-info__chips">' + chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>', 'pv-msg--hi');
    if (I.lead) say('<p>' + bold(I.lead) + '</p>');
    if (I.flow) say('<p class="pv-msg__h">한눈에 보면 이런 흐름이에요.</p><ol class="pv-info__flow">' + I.flow.map(function (f) { return '<li><b>' + esc(f[0]) + '</b><small>' + esc(f[1]) + '</small></li>'; }).join('') + '</ol>');
    (I.secs || []).forEach(function (c) {
      say('<p class="pv-msg__h">' + esc(c.h) + '</p>' +
        (c.cmp ? '<div class="pv-info__cmp">' + c.cmp.map(function (x, k) { return '<div class="' + (k ? 'is-after' : '') + '"><span>' + esc(x[0]) + '</span><p>' + esc(x[1]) + '</p></div>'; }).join('') + '</div>' : '') +
        (c.p ? '<p>' + bold(c.p) + '</p>' : '') +
        (c.rows ? '<dl class="pv-info__dl">' + c.rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        (c.ref || c.link || c.flow ? '<div class="pv-info__refs">' + refBtn(c.ref) + (c.flow && flows.length ? '<button type="button" class="pv-ref pv-ref--flow" data-a="flow" data-k="0"><span>' + esc(screenDesign ? c.flow.replace('사용자 플로우','화면 설계') : c.flow) + '</span><em>인터랙티브</em>' + ICON.next + '</button>' : '') + (c.link ? '<a class="pv-ref pv-ref--out" href="' + esc(c.link[0]) + '" target="_blank" rel="noopener"><span>' + esc(c.link[1]) + '</span><em>새 창</em>' + ICON.out + '</a>' : '') + '</div>' : ''));
    });
    if (I.quote) say('<blockquote class="pv-info__q">' + esc(I.quote) + '</blockquote>');
    if (I.role) say('<p class="pv-msg__h">유란이 맡은 일은 이랬어요.</p><dl class="pv-info__dl pv-info__dl--role">' + I.role.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>');
    if (I.result) say('<div class="pv-info__res"><span>' + esc(I.result[0]) + '</span><p>' + esc(I.result[1]) + '</p></div>');
    say('<p>' + (I.asks && I.asks.length ? '더 궁금한 게 있으면 눌러 보세요. 제가 이어서 답해 드릴게요.' : '더 궁금한 게 있으면 아래에서 물어봐 주세요!') + '</p>' +
      (I.asks && I.asks.length ? '<div class="pv-info__asks">' + I.asks.map(function (q) { return '<button type="button" class="pv-ask" data-yolkbot data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' : ''), 'pv-msg--end');
    return '<div class="pv-info__in pv-chat">' +
      '<header class="pv-chat__hd">' + EGG + '<div><b>노른자 봇</b><small>프로젝트를 설명 드릴게요!</small></div>' +
        '<button type="button" class="pv-info__x" data-a="info" aria-label="설명 닫기" title="닫기">' + ICON.close + '</button></header>' +
      '<div class="pv-info__body pv-chat__log" aria-live="polite">' + msgs.join('') + '<div class="pv-typing" aria-hidden="true">' + EGG + '<span><i></i><i></i><i></i></span></div></div>' +
      '<div class="pv-info__bar"><button type="button" class="pv-info__bot" data-yolkbot>노른자 봇에게 더 물어보기<span aria-hidden="true">→</span></button></div></div>';
  }

  function interactivePanel() {
    if (!flows.length) return '';
    var label = screenDesign ? '화면 설계' : (interactive ? '관람 동선도' : '사용자 플로우');
    var panel = '<div class="pv-group' + (interactive ? ' pv-interactive' : '') + '"><p class="pv-gh">인터랙티브</p>';
    panel += flows.map(function (f,k) {
      return '<button type="button" class="pv-flowbtn" data-a="flow" data-k="' + k + '" aria-haspopup="dialog">' +
        ICON.flowi + '<span><b>' + label + '</b><small>' + esc(f.description) + '</small></span>' + ICON.next + '</button>';
    }).join('');
    if (interactive && interactive.tour) {
      var cube = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true"><path d="m10 1 8 4.5v9L10 19l-8-4.5v-9L10 1Zm-8 4.5 8 4.6 8-4.6m-8 4.6V19"/></svg>';
      panel += '<a class="pv-flowbtn" href="' + esc(interactive.tour) + '" target="_blank" rel="noopener noreferrer" aria-label="3D 동선 시뮬레이션 새 창에서 보기">' +
        cube + '<span><b>3D 동선 시뮬레이션</b><small>직접 이동 · 1분 자동 투어</small></span>' + ICON.out + '</a>';
    }
    return panel + '</div>';
  }

  function build() {
    var root = document.getElementById('detail'); if (!root || !root.querySelector('.mx-body')) return false;
    if (root.querySelector('.pv')) return true;
    document.body.classList.add('pv-page');

    var keys = D.curatedOrder || Object.keys(D.projects), i = keys.indexOf(id);
    var prevId = keys[(i - 1 + keys.length) % keys.length], nextId = keys[(i + 1) % keys.length];
    var b = P.brief || {};
    var chips = [P.period, P.team, P.role].filter(Boolean);

    var side =
      '<div class="pv-top"><a class="pv-back" href="works.html">' + ICON.back + '<span>프로젝트 목록</span></a>' +
        '<button type="button" class="pv-fold" data-a="fold" aria-expanded="true" aria-label="프로젝트 정보 닫기" aria-controls="pv-side" title="프로젝트 정보 닫기">' + ICON.panel + '</button></div>' +
      '<div class="pv-id"><p class="pv-kicker">' + esc(b.cat || '') + '</p>' +
        '<h1 class="pv-title" id="d-title">' + esc(P.cardTitle || P.title) + '</h1>' +
        '<ul class="pv-chips">' + chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      '<nav class="pv-group" aria-label="문서"><p class="pv-gh">' + (gallery ? '프로젝트 자료' : '문서') + '</p>' +
        docs.map(function (d, k) { return '<button type="button" class="pv-doc" data-d="' + k + '" aria-pressed="' + (k === 0) + '"><span>' + esc(d.name) + '</span><em>' + d.pages.length + (gallery ? '장' : '쪽') + '</em></button>'; }).join('') + '</nav>' +
      interactivePanel() +
      '<nav class="pv-group" aria-label="새 창으로 보기"><p class="pv-gh">보기</p>' +
        '<a class="pv-link pv-link--pdf" target="_blank" rel="noopener"><span>' + esc(docs[0].name) + ' 원본</span>' + ICON.out + '</a>' +
        links.map(function (l) { return '<a class="pv-link" href="' + esc(l.href) + '" target="_blank" rel="noopener"><span>' + esc(l.name) + '</span>' + ICON.out + '</a>'; }).join('') + '</nav>' +
      '<nav class="pv-pn" aria-label="이전 · 다음 프로젝트"><a href="project.html?id=' + prevId + '"><small>이전</small><span>' + esc(D.projects[prevId].cardTitle || D.projects[prevId].title) + '</span></a>' +
        '<a href="project.html?id=' + nextId + '"><small>다음</small><span>' + esc(D.projects[nextId].cardTitle || D.projects[nextId].title) + '</span></a></nav>';

    var info = buildInfo(chips);

    var pv = document.createElement('div');
    pv.className = 'pv';
    pv.innerHTML =
      '<aside id="pv-side" class="pv-side" aria-label="프로젝트 정보와 문서 선택"><div class="pv-side__in">' + side + '</div></aside>' +
      '<div class="pv-mini" aria-hidden="true"><a class="pv-mini__back" href="works.html" aria-label="프로젝트 목록" tabindex="-1">' + ICON.back + '<span>프로젝트 목록</span></a>' +
        '<span class="pv-mini__t">' + esc(P.cardTitle || P.title) + '</span>' +
        '<button type="button" class="pv-mini__open" data-a="fold" tabindex="-1" aria-label="프로젝트 정보 열기" aria-controls="pv-side" title="프로젝트 정보 열기">' + ICON.panel + '</button></div>' +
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
              '<a class="pv-t pv-t--dl" data-a="dl" download aria-label="문서 PDF 내려받기" title="PDF 내려받기">' + ICON.dl + '</a>' +
            '</div>' +
          '</div>' +
          '<div class="pv-grid" hidden><div class="pv-grid__in"></div></div>' +
        '</section>' +
      '</div>' +
      '<aside class="pv-info" id="pv-info" aria-label="노른자 봇의 프로젝트 설명" hidden>' + info + '</aside>' +
      '<button type="button" class="pv-botfab" data-a="info" aria-controls="pv-info" aria-expanded="false">' + EGG + '<span>프로젝트 설명 듣기</span></button>' +
      (flows.length ? '<div class="pv-flow' + (interactive ? ' pv-flow--ready' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(flows[0].title) + '" hidden><div class="pv-flow__bar"><p><b>' + esc(flows[0].title) + '</b><small>' + (interactive ? (interactive.tour ? '단계 선택 · 동선 재생' : '흐름 선택 · 확대와 축소') : '드래그로 이동 · Ctrl(⌘) + 휠로 확대') + '</small></p>' +
        '<a class="pv-flow__new" href="' + esc(flows[0].src) + '" target="_blank" rel="noopener">새 창에서 보기' + ICON.out + '</a>' +
        '<button type="button" class="pv-flow__x" data-a="flowx" aria-label="플로우 닫기">' + ICON.close + '</button></div><div class="pv-flow__body"></div></div>' : '');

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
      if (!gallery) {
      pdf.href = d.file; pdf.querySelector('span').textContent = d.name + ' 원본';
      var dl = $('.pv-t--dl'); dl.href = d.file; dl.setAttribute('download', (id === '03' && d.downloadName) || (P.cardTitle || P.title).replace(/[\\/:*?"<>|']/g, '').replace(/\s+/g, ' ').trim() + ' - ' + d.name + '.pdf'); dl.title = d.name + ' PDF 내려받기';
      }
      pv.querySelectorAll('.pv-doc').forEach(function (t) { t.setAttribute('aria-pressed', String(+t.getAttribute('data-d') === k)); });
      gin.innerHTML = d.pages.map(function (p, j) { return '<button type="button" class="pv-gi" data-k="' + j + '"><img loading="lazy" src="' + p.small + '" alt=""><span>' + (j + 1) + '</span></button>'; }).join('');
      show(0);
    }
    function show(k) {
      var d = docs[cur], n = d.pages.length;
      page = Math.max(0, Math.min(n - 1, k));
      img.onload = function () { if (img.naturalWidth) { ratio = img.naturalWidth / img.naturalHeight; fit(); } };
      img.src = d.pages[page].big;
      img.alt = (P.cardTitle || P.title) + (id === '03' ? '' : ' ' + d.name) + ' ' + (page + 1) + '쪽';
      if (gallery) {
        var item = d.pages[page], dl = $('.pv-t--dl');
        img.alt = item.caption;
        pdf.href = dl.href = item.big;
        pdf.querySelector('span').textContent = item.caption + ' 원본';
        dl.download = 'HAELON_' + item.caption + '.jpg';
        dl.title = '현재 이미지 내려받기';
        dl.setAttribute('aria-label', dl.title);
        stage.setAttribute('aria-label', item.caption + ' — 좌우 방향키로 넘기기');
        $('.pv-main').setAttribute('aria-label', d.name);
      }
      cnt.textContent = two(page + 1);
      var r = n > 1 ? page / (n - 1) : 1; fill.style.width = (r * 100) + '%'; knob.style.left = (r * 100) + '%'; track.setAttribute('aria-valuenow', page + 1); track.setAttribute('aria-valuetext', (page + 1) + ' / ' + n + (gallery ? '장' : '쪽'));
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
      var rf = e.target.closest('.pv-ref[data-rd]'); if (rf) { var rd = +rf.getAttribute('data-rd'), k = findPage(rd, +rf.getAttribute('data-rp')); if (rd !== cur) loadDoc(rd); show(k); toggleGrid(false); if (innerWidth < 1100) setInfo(false); return; }
      var ak = e.target.closest('[data-yolkbot]'); if (ak) { document.body.classList.add('pv-bot'); var q = ak.getAttribute('data-q'); if (q) askBot(q); return; }
      var a = e.target.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a');
      if (act === 'info') { setInfo(info.hidden); return; }
      if (act === 'flow') { openFlow(+a.getAttribute('data-k') || 0); return; }
      if (act === 'flowx') { closeFlow(); return; }
      if (act === 'fold') { setFold(!pv.classList.contains('is-folded')); return; }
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
      if (flowEl && !flowEl.hidden) return;
      if (e.target.closest && e.target.closest('input, textarea, .yb, .pv-info')) return;
      if (stage.getBoundingClientRect().bottom < 120) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); show(page + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(page - 1); }
      if (e.key === 'Escape' && !grid.hidden) toggleGrid(false);
      else if (e.key === 'Escape' && !info.hidden && !document.body.classList.contains('pv-bot')) setInfo(false);
    });
    var sx = null;
    stage.addEventListener('touchstart', function (e) { sx = zoom > 1 ? null : e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) show(page + (dx < 0 ? 1 : -1)); });
    window.addEventListener('resize', fit);

    /* 인터랙티브 사용자 플로우 — 페이지 안에서 전체 화면으로 */
    var flowEl = $('.pv-flow'), flowOpener = null;
    function openFlow(k) {
      if (!flowEl) return; flowOpener = document.activeElement;
      var body = flowEl.querySelector('.pv-flow__body');
      flowEl.classList.toggle('is-wip', !FLOW_READY);
      if (!FLOW_READY) body.innerHTML = '<div class="pv-wip"><span class="pv-wip__badge">제작 중</span><p class="pv-wip__t">' + esc(flows[k].title) + '를<br>다듬고 있어요</p><p class="pv-wip__d">서비스 플로우와 정보구조도를 반영해 갈림길을 직접 골라 보는 화면을 준비하고 있습니다.<br>완성되면 이 자리에서 바로 열어 볼 수 있어요.</p><button type="button" class="pv-wip__b" data-a="flowx">문서로 돌아가기</button></div>';
      else if (!body.querySelector('iframe')) body.innerHTML = '<iframe src="' + esc(flows[k].src) + '" title="' + esc(flows[k].title) + '"></iframe>';
      var frame = body.querySelector('iframe');
      if (frame && interactive) {
        frame.onload = function () {
          frame.contentDocument.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !frame.contentDocument.querySelector('dialog[open], #navpanel.show')) closeFlow();
          }, true);
        };
      }
      flowEl.hidden = false; document.documentElement.classList.add('pv-flow-on');
      setTimeout(function () { (flowEl.querySelector('.pv-wip__b') || flowEl.querySelector('.pv-flow__x')).focus(); }, 30);
    }
    function closeFlow() {
      if (!flowEl || flowEl.hidden) return; flowEl.hidden = true; document.documentElement.classList.remove('pv-flow-on');
      if (flowOpener && flowOpener.focus) flowOpener.focus();
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && flowEl && !flowEl.hidden) { e.stopImmediatePropagation(); closeFlow(); } }, true);

    /* 왼쪽 정보 접기 — 위로 접히고, 왼쪽 위에 작은 막대만 남음 */
    var info = $('.pv-info'), side = $('.pv-side');
    function settle() { var t0 = performance.now(); (function f() { fit(); if (performance.now() - t0 < 520) requestAnimationFrame(f); })(); }
    function setFold(on, quiet) {
      pv.classList.toggle('is-folded', on);
      pv.querySelectorAll('[data-a="fold"]').forEach(function (b) { b.setAttribute('aria-expanded', String(!on)); });
      side.setAttribute('aria-hidden', String(on)); if ('inert' in side) side.inert = on;
      var mini = $('.pv-mini'); mini.setAttribute('aria-hidden', String(!on)); mini.querySelectorAll('a, button').forEach(function (x) { x.tabIndex = on ? 0 : -1; });
      try { if (!quiet) localStorage.setItem(foldKey, on ? '1' : '0'); } catch (e) {}
      if (!quiet) { settle(); var fb = on ? $('.pv-mini__open') : $('.pv-fold'); if (fb) setTimeout(function () { fb.focus({ preventScroll: true }); }, 60); }
    }
    /* 오른쪽 소개 패널 */
    function setInfo(on, quiet) {
      info.hidden = !on; pv.classList.toggle('is-info', on);
      pv.querySelectorAll('[aria-controls="pv-info"]').forEach(function (b) { b.setAttribute('aria-expanded', String(on)); b.classList.toggle('is-on', on); });
      if (!on) document.body.classList.remove('pv-bot');
      try { localStorage.setItem('yolk-pv-bot', on ? '1' : '0'); } catch (e) {}
      if (!quiet) settle();
      if (on) play();
    }
    /* 말풍선을 하나씩 — 처음 열 때만, 로그를 누르면 바로 전부 */
    var played = false, log = info.querySelector('.pv-chat__log'), typing = info.querySelector('.pv-typing');
    var reduceM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function showAll() { played = true; log.querySelectorAll('.pv-msg').forEach(function (m) { m.classList.add('is-in'); }); typing.classList.remove('is-on'); }
    function play() {
      if (played) return; played = true;
      var ms = [].slice.call(log.querySelectorAll('.pv-msg')), k = 0, stick = true;
      if (reduceM) return showAll();
      log.addEventListener('scroll', function () { stick = log.scrollHeight - log.scrollTop - log.clientHeight < 40; });
      log.addEventListener('click', function sk(e) { if (e.target.closest('button, a')) return; showAll(); log.removeEventListener('click', sk); });
      (function next() {
        if (k >= ms.length || ms[ms.length - 1].classList.contains('is-in')) { typing.classList.remove('is-on'); return; }
        typing.classList.add('is-on'); log.appendChild(typing); if (stick) log.scrollTop = log.scrollHeight;
        var len = ms[k].textContent.length;
        setTimeout(function () {
          if (ms[k].classList.contains('is-in')) return;
          typing.classList.remove('is-on'); ms[k].classList.add('is-in'); k++;
          if (stick && k > 1) ms[k - 1].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          setTimeout(next, 260);
        }, Math.min(1100, 380 + len * 6));
      })();
    }
    function askBot(q) {
      var n = 0, t = setInterval(function () {
        var yb = document.querySelector('.yb'), form = yb && yb.querySelector('.yb-form'), inp = yb && yb.querySelector('.yb-input'), ch = yb && yb.querySelector('.yb-chips');
        if (form && ch && ch.children.length) { clearInterval(t); inp.value = q; if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true })); }
        if (++n > 60) clearInterval(t);
      }, 150);
    }
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.yb-close')) document.body.classList.remove('pv-bot'); });
    var sf = null, si = null; try { sf = localStorage.getItem(foldKey); si = localStorage.getItem('yolk-pv-bot'); } catch (e) {}
    setFold(sf === '1', true);
    setInfo(innerWidth >= 1100 && si !== '0', true);

    loadDoc(0);
  }

  if (!build()) { var n = 0, t = setInterval(function () { if (build() || ++n > 50) clearInterval(t); }, 80); }
})();
