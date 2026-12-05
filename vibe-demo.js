/* AI 활용법 — 함께 일하는 과정 재현 장면
   01 기획(나) → 02 의견(AI) → 03 실행(AI) → 04 검토(나)
   커서가 입력창을 누르고 기획을 타이핑 → AI가 의견 → 내가 판단 → AI가 실행해 화면이 조립됨
   → 내가 화면을 짚어 검토 메모 → 검토 완료 · 공개를 누르는 흐름을 반복합니다. */
(function () {
  'use strict';
  var demo = document.querySelector('.vx-demo'); if (!demo) return;
  var $ = function (s) { return demo.querySelector(s); };
  var log = $('.vx-log'), typed = $('.vx-typed'), ph = $('.vx-ph'), input = $('.vx-input'), send = $('.vx-send');
  var cur = $('.vx-cursor'), clk = $('.vx-click'), prev = $('.vx-prev'), site = $('.vx-site'), pins = $('.vx-pins'), checks = $('.vx-checks'), ok = $('.vx-ok');
  var stages = [].slice.call(demo.querySelectorAll('.vx-stage li'));
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var PLAN = [
    ['[목표]', ' 포트폴리오 메인 — 첫 화면에서 어떤 기획자인지 바로 보이게.'],
    ['[구조]', ' 이력 → 핵심 프로젝트 3개 → 역량 → AI 활용법 → 연락.'],
    ['[근거]', ' 정보구조도 · 화면설계서 42쪽 첨부.'],
    ['[기준]', ' 한 구역은 한 화면 안에 · 일러스트 금지 · 흰 바탕과 차콜.']
  ];
  var OPINION = '<b class="vx-k">의견 두 가지</b><span class="vx-li">① 프로젝트 8개를 다 펼치기보다 핵심 3개만 메인에, 나머지는 목록 페이지로.</span><span class="vx-li">② 상세페이지는 결과 숫자를 위로 올리면 더 빨리 읽혀요.</span>';
  var DECIDE = [['', '① 좋아요, 그대로. ② 숫자는 위로, 근거는 \'자세히 보기\'로 접어 줘.']];
  var REVIEW = [['행간', 0.62, 0.17], ['여백 통일', 0.08, 0.52], ['수치 · 원본 대조', 0.58, 0.83]];

  var run = 0, visible = false;
  function wait(ms) { var r = run; return new Promise(function (res, rej) { setTimeout(function () { r === run ? res() : rej('stop'); }, reduce ? Math.min(ms, 60) : ms); }); }
  function whenVisible() { var r = run; return new Promise(function (res, rej) { (function chk() { if (r !== run) return rej('stop'); if (visible && !document.hidden) return res(); setTimeout(chk, 300); })(); }); }
  function stage(n) { stages.forEach(function (li, i) { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); }); }

  /* 커서 */
  function pos(el, fx, fy) { var d = demo.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - d.left + r.width * (fx == null ? .5 : fx), r.top - d.top + r.height * (fy == null ? .5 : fy)]; }
  function move(el, fx, fy, ms) { var p = pos(el, fx, fy); ms = ms || 700; cur.style.transitionDuration = ms + 'ms'; cur.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; return wait(ms + 60); }
  function click() {
    cur.classList.add('is-down'); var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(cur.style.transform) || [0, 0, 0];
    clk.style.left = m[1] + 'px'; clk.style.top = m[2] + 'px'; clk.classList.remove('on'); void clk.offsetWidth; clk.classList.add('on');
    return wait(160).then(function () { cur.classList.remove('is-down'); return wait(140); });
  }

  /* 입력 · 말풍선 */
  function typeLine(parts) {
    var line = document.createElement('span'); line.className = 'vx-line';
    var tag = document.createElement('b'), txt = document.createElement('span');
    line.appendChild(tag); line.appendChild(txt); typed.appendChild(line);
    var all = parts[0] + parts[1], i = 0, r = run;
    return new Promise(function (res, rej) {
      (function step() {
        if (r !== run) return rej('stop');
        i++; var s = all.slice(0, i); tag.textContent = s.slice(0, parts[0].length); txt.textContent = s.slice(parts[0].length);
        input.scrollTop = input.scrollHeight;
        if (i >= all.length) return res();
        var ch = all[i - 1]; setTimeout(step, reduce ? 0 : (ch === ' ' ? 16 : /[.,·]/.test(ch) ? 110 : 24 + Math.random() * 20));
      })();
    });
  }
  function typeAll(lines) { return lines.reduce(function (p, l) { return p.then(function () { return typeLine(l); }).then(function () { return wait(160); }); }, Promise.resolve()); }
  function bubble(who, html) { var b = document.createElement('div'); b.className = 'vx-msg vx-msg--' + who; b.innerHTML = html; log.appendChild(b); requestAnimationFrame(function () { b.classList.add('in'); }); return b; }
  function thinking() { return bubble('ai', '<span class="vx-dots"><i></i><i></i><i></i></span>'); }
  function focusInput() { return move(input, .3, .5, 700).then(click).then(function () { ph.hidden = true; input.classList.add('is-focus'); return wait(200); }); }
  function sendNow(extra) {
    return move(send, null, null, 550).then(click).then(function () {
      var html = typed.innerHTML; typed.innerHTML = ''; ph.hidden = false; input.classList.remove('is-focus');
      send.classList.add('on'); setTimeout(function () { send.classList.remove('on'); }, 260);
      bubble('me', html + (extra || '')); return wait(450);
    });
  }
  function check(t) { var c = document.createElement('p'); c.innerHTML = '<i>✓</i>' + t; checks.appendChild(c); requestAnimationFrame(function () { c.classList.add('in'); }); return wait(420); }
  function pin(label, fx, fy, n) {
    var d = document.createElement('span'); d.className = 'vx-pin'; d.style.left = (fx * 100) + '%'; d.style.top = (fy * 100) + '%';
    d.innerHTML = '<i>' + n + '</i><span>' + label + '</span>'; pins.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); });
  }

  function reset() {
    log.innerHTML = ''; typed.innerHTML = ''; ph.hidden = false; checks.innerHTML = ''; pins.innerHTML = '';
    input.classList.remove('is-focus'); site.className = 'vx-site'; ok.classList.remove('on', 'done'); ok.textContent = '검토 완료 · 공개';
    stage(-1);
    cur.style.transitionDuration = '0ms'; cur.style.transform = 'translate(' + (demo.clientWidth * .5) + 'px,' + (demo.clientHeight * .95) + 'px)';
  }

  function scene() {
    reset();
    return whenVisible().then(function () { return wait(400); })
      /* 01 기획 — 내가 판을 짬 */
      .then(function () { stage(0); return focusInput(); })
      .then(function () { return typeAll(PLAN); })
      .then(function () { return sendNow('<span class="vx-file">화면설계서.pdf · 42쪽</span>'); })
      /* 02 의견 — AI가 제안하고, 내가 고름 */
      .then(function () { stage(1); var t = thinking(); return wait(1200).then(function () { t.innerHTML = OPINION; return wait(1700); }); })
      .then(focusInput)
      .then(function () { return typeAll(DECIDE); })
      .then(function () { return sendNow(); })
      /* 03 실행 — 정한 대로 만들기 */
      .then(function () { stage(2); var t = thinking(); return wait(900).then(function () { t.innerHTML = '정한 구조대로 만들고, 확인 결과를 같이 보낼게요.'; }); })
      .then(function () { site.classList.add('go', 's1'); return wait(380); })
      .then(function () { site.classList.add('s2'); return wait(380); })
      .then(function () { site.classList.add('s3'); return wait(380); })
      .then(function () { site.classList.add('s4'); return wait(450); })
      .then(function () { return check('1920×1080 · 모바일 스크린샷'); })
      .then(function () { return wait(800); })
      /* 04 검토 — 내가 화면을 짚고 결정 */
      .then(function () { stage(3); return REVIEW.reduce(function (p, r, i) { return p.then(function () { return move(site, r[1], r[2], 750); }).then(click).then(function () { pin(r[0], r[1], r[2], i + 1); return wait(650); }); }, Promise.resolve()); })
      .then(function () { var t = thinking(); return wait(900).then(function () { t.innerHTML = '짚은 세 곳만 고쳤어요.'; site.classList.add('fixed'); pins.classList.add('is-done'); }); })
      .then(function () { return check('원본 PDF와 글자 대조'); })
      .then(function () { ok.classList.add('on'); return move(ok, null, null, 800); })
      .then(click)
      .then(function () { ok.classList.add('done'); ok.textContent = '공개했어요 ✓'; stages.forEach(function (li) { li.classList.remove('on'); li.classList.add('done'); }); return wait(3000); })
      .then(function () { demo.classList.add('is-fade'); return wait(450); })
      .then(function () { demo.classList.remove('is-fade'); pins.classList.remove('is-done'); return scene(); });
  }
  function start() { run++; scene().catch(function () {}); }

  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.35 }).observe(demo);
  else visible = true;
  $('.vx-replay').addEventListener('click', start);
  var rt, lw = innerWidth; addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(rt); rt = setTimeout(start, 400); });
  setTimeout(start, 300);
})();
