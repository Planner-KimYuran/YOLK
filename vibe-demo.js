/* AI 활용법 — 실제 요청 문장으로 재현한 바이브코딩 장면
   커서가 입력창을 누르고 → 프롬프트가 타이핑되고 → 전송 → 미리보기가 만들어지고
   → 화면을 짚어 한 가지를 고치는 흐름을 반복합니다. */
(function () {
  'use strict';
  var demo = document.querySelector('.vx-demo'); if (!demo) return;
  var $ = function (s) { return demo.querySelector(s); };
  var log = $('.vx-log'), typed = $('.vx-typed'), ph = $('.vx-ph'), input = $('.vx-input'), send = $('.vx-send');
  var cur = $('.vx-cursor'), clk = $('.vx-click'), prev = $('.vx-prev'), site = $('.vx-site'), pin = $('.vx-pin'), checks = $('.vx-checks');
  var anat = [].slice.call(document.querySelectorAll('.vx-anat li'));
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var PROMPT = [
    ['[목표]', " 메인 '나의 이력'을 1920×1080 한 화면에 사진 · 경력이 다 보이게."],
    ['[맥락]', ' 첨부한 화면설계서 p.12, 현재 사이트 링크.'],
    ['[제약]', ' 내용 수정 금지 · 일러스트 금지 · 폰트는 Pretendard / Orbitron만.'],
    ['[출력]', ' 바뀐 부분만, 이전으로 되돌릴 수 있게.'],
    ['[검증]', ' 1920×1080 스크린샷과 모바일 가로 넘침 여부를 함께 보고.']
  ];
  var FIX = '썸네일 좌측이 다 잘려.';

  var run = 0, visible = false;
  function wait(ms) { var r = run; return new Promise(function (res, rej) { setTimeout(function () { r === run ? res() : rej('stop'); }, reduce ? Math.min(ms, 60) : ms); }); }
  function whenVisible() { var r = run; return new Promise(function (res, rej) { (function chk() { if (r !== run) return rej('stop'); if (visible && !document.hidden) return res(); setTimeout(chk, 300); })(); }); }

  /* 커서 이동 · 클릭 */
  function at(el, dx, dy) { var d = demo.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - d.left + (dx == null ? r.width / 2 : dx), r.top - d.top + (dy == null ? r.height / 2 : dy)]; }
  function move(el, dx, dy, ms) { var p = at(el, dx, dy); cur.style.transitionDuration = (ms || 700) + 'ms'; cur.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; return wait((ms || 700) + 60); }
  function click() {
    cur.classList.add('is-down'); var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(cur.style.transform) || [0, 0, 0];
    clk.style.left = m[1] + 'px'; clk.style.top = m[2] + 'px'; clk.classList.remove('on'); void clk.offsetWidth; clk.classList.add('on');
    return wait(160).then(function () { cur.classList.remove('is-down'); return wait(140); });
  }

  /* 타이핑 */
  function typeLine(parts, k) {
    var line = document.createElement('span'); line.className = 'vx-line';
    var tag = document.createElement('b'); var txt = document.createElement('span');
    line.appendChild(tag); line.appendChild(txt); typed.appendChild(line);
    if (k != null) anat.forEach(function (li, i) { li.classList.toggle('on', i === k); });
    var all = parts[0] + parts[1], i = 0;
    return new Promise(function (res, rej) {
      var r = run;
      (function step() {
        if (r !== run) return rej('stop');
        i++; var s = all.slice(0, i);
        tag.textContent = s.slice(0, parts[0].length); txt.textContent = s.slice(parts[0].length);
        input.scrollTop = input.scrollHeight;
        if (i >= all.length) return res();
        var ch = all[i - 1]; setTimeout(step, reduce ? 0 : (ch === ' ' ? 18 : ch === '.' || ch === ',' ? 120 : 26 + Math.random() * 22));
      })();
    });
  }
  function bubble(who, html) {
    var b = document.createElement('div'); b.className = 'vx-msg vx-msg--' + who; b.innerHTML = html; log.appendChild(b);
    requestAnimationFrame(function () { b.classList.add('in'); }); log.scrollTop = log.scrollHeight; return b;
  }
  function thinking() { return bubble('ai', '<span class="vx-dots"><i></i><i></i><i></i></span>'); }
  function sendNow() {
    var html = typed.innerHTML; typed.innerHTML = ''; ph.hidden = false; input.classList.remove('is-focus');
    send.classList.add('on'); setTimeout(function () { send.classList.remove('on'); }, 260);
    anat.forEach(function (li) { li.classList.remove('on'); });
    return bubble('me', html);
  }
  function check(t) { var c = document.createElement('p'); c.innerHTML = '<i>✓</i>' + t; checks.appendChild(c); requestAnimationFrame(function () { c.classList.add('in'); }); return wait(420); }

  function reset() {
    log.innerHTML = ''; typed.innerHTML = ''; ph.hidden = false; checks.innerHTML = '';
    input.classList.remove('is-focus'); site.className = 'vx-site'; pin.classList.remove('on'); prev.classList.remove('is-shot');
    anat.forEach(function (li) { li.classList.remove('on'); });
    cur.style.transitionDuration = '0ms'; var w = demo.clientWidth; cur.style.transform = 'translate(' + (w * 0.55) + 'px,' + (demo.clientHeight * 0.92) + 'px)';
  }

  function scene() {
    reset();
    return whenVisible().then(function () { return wait(500); })
      /* 1 · 입력창 클릭 → 프롬프트 다섯 줄 */
      .then(function () { return move(input, 60, 26, 800); })
      .then(click)
      .then(function () { ph.hidden = true; input.classList.add('is-focus'); return wait(250); })
      .then(function () { return PROMPT.reduce(function (p, line, k) { return p.then(function () { return typeLine(line, k); }).then(function () { return wait(180); }); }, Promise.resolve()); })
      /* 2 · 전송 */
      .then(function () { return move(send, null, null, 600); })
      .then(click)
      .then(function () { sendNow(); return wait(500); })
      /* 3 · 작업 → 미리보기가 하나씩 만들어짐 */
      .then(function () { var t = thinking(); return wait(1100).then(function () { t.innerHTML = '바뀐 부분만 반영했어요. 확인 결과를 같이 보낼게요.'; }); })
      .then(function () { site.classList.add('s1'); return wait(380); })
      .then(function () { site.classList.add('s2'); return wait(380); })
      .then(function () { site.classList.add('s3'); return wait(380); })
      .then(function () { site.classList.add('s4'); return wait(500); })
      .then(function () { prev.classList.add('is-shot'); return check('1920×1080 스크린샷'); })
      .then(function () { return check('모바일 가로 넘침 없음'); })
      .then(function () { return wait(900); })
      /* 4 · 화면을 짚음 → 한 줄 요청 */
      .then(function () { return move($('.vx-s-thumbs span'), 8, 14, 900); })
      .then(click)
      .then(function () { pin.classList.add('on'); return wait(700); })
      .then(function () { return move(input, 60, 26, 700); })
      .then(click)
      .then(function () { ph.hidden = true; input.classList.add('is-focus'); return typeLine(['', FIX]); })
      .then(function () { return wait(250); })
      .then(function () { return move(send, null, null, 500); })
      .then(click)
      .then(function () { sendNow(); return wait(450); })
      .then(function () { var t = thinking(); return wait(900).then(function () { t.innerHTML = '16:10 칸에 16:9 장표였어요. 16:9로 맞췄어요.'; }); })
      .then(function () { pin.classList.remove('on'); site.classList.add('fixed'); return wait(600); })
      .then(function () { checks.innerHTML = ''; return check('실제 사이트에서 비율 확인'); })
      .then(function () { return move(prev, null, null, 900); })
      .then(function () { return wait(2600); })
      .then(function () { demo.classList.add('is-fade'); return wait(450); })
      .then(function () { demo.classList.remove('is-fade'); return scene(); });
  }
  function start() { run++; scene().catch(function () {}); }

  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.35 }).observe(demo);
  else visible = true;
  $('.vx-replay').addEventListener('click', start);
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(start, 400); });
  /* 온보딩 로더가 있는 경우를 고려해 살짝 늦게 시작 */
  setTimeout(start, 300);
})();
