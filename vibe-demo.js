/* AI 레드팀 — 검토 과정 재현 장면
   01 준비(나) → 02 공격(AI) → 03 검증(AI) → 04 판단(나)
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
    ['[역할]', ' 너는 정성평가 위원이다. 칭찬 · 총평 없이 통과시키지 않을 근거를 모은다.'],
    ['[자료]', ' 제안서 50쪽 · 발주처 자료 57쪽 · 평가표.'],
    ['[규칙]', ' 모든 지적에 쪽 번호 + 원문 인용. 못 찾으면 "근거 확인 불가".'],
    ['[출력]', ' 표 형식 — 심각도 · 근거 · 검토자 질문.']
  ];
  var OPINION = '<b class="vx-k">지적 57건 · 치명 3건</b><span class="vx-li">C1 치명 — 참여인력 9명 중 7명이 \'채용\' · RFP p.7 · Ⅰ-3</span><span class="vx-li">I1 높음 — 핵심 인사이트가 현장 관찰과 반대 · Ⅲ-15~17</span>';
  var DECIDE = [['[P9]', ' 모든 지적의 인용을 원문에서 다시 찾아 ✔ · △ · ✘ 로 표시해 줘.']];
  var REVIEW = [['수용 · I1', 0.62, 0.17], ['수용 · C1', 0.08, 0.52], ['보류 · 예상 질문', 0.58, 0.83]];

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
    input.classList.remove('is-focus'); site.className = 'vx-site'; ok.classList.remove('on', 'done'); ok.textContent = '판단 표 저장';
    stage(-1);
    cur.style.transitionDuration = '0ms'; cur.style.transform = 'translate(' + (demo.clientWidth * .5) + 'px,' + (demo.clientHeight * .95) + 'px)';
  }

  function scene() {
    reset();
    return whenVisible().then(function () { return wait(400); })
      /* 01 준비 — 내가 지침과 자료를 붙여 넣음 */
      .then(function () { stage(0); return focusInput(); })
      .then(function () { return typeAll(PLAN); })
      .then(function () { return sendNow('<span class="vx-file">크리에이티브X성수_제안서.pdf · 50쪽</span>'); })
      /* 02 공격 — AI가 근거 붙은 지적을 냄, 나는 P9 검증 요청 */
      .then(function () { stage(1); var t = thinking(); return wait(1200).then(function () { t.innerHTML = OPINION; return wait(1700); }); })
      .then(focusInput)
      .then(function () { return typeAll(DECIDE); })
      .then(function () { return sendNow(); })
      /* 03 검증 — 인용을 원문과 다시 대조 */
      .then(function () { stage(2); var t = thinking(); return wait(900).then(function () { t.innerHTML = '인용 186개를 원문과 다시 대조할게요. 근거 쪽을 문서에 표시해 둘게요.'; }); })
      .then(function () { site.classList.add('go', 's1'); return wait(380); })
      .then(function () { site.classList.add('s2'); return wait(380); })
      .then(function () { site.classList.add('s3'); return wait(380); })
      .then(function () { site.classList.add('s4'); return wait(450); })
      .then(function () { return check('P9 — 인용 186개 원문 대조'); })
      .then(function () { return wait(800); })
      /* 04 판단 — 내가 원문을 열어 수용 · 보류 결정 */
      .then(function () { stage(3); return REVIEW.reduce(function (p, r, i) { return p.then(function () { return move(site, r[1], r[2], 750); }).then(click).then(function () { pin(r[0], r[1], r[2], i + 1); return wait(650); }); }, Promise.resolve()); })
      .then(function () { var t = thinking(); return wait(900).then(function () { t.innerHTML = '판단한 세 건을 이유와 함께 판단 표에 정리했어요.'; site.classList.add('fixed'); pins.classList.add('is-done'); }); })
      .then(function () { return check('수용한 것만 고치고, 고친 곳만 다시 공격'); })
      .then(function () { ok.classList.add('on'); return move(ok, null, null, 800); })
      .then(click)
      .then(function () { ok.classList.add('done'); ok.textContent = '저장했어요 ✓'; stages.forEach(function (li) { li.classList.remove('on'); li.classList.add('done'); }); return wait(3000); })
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
