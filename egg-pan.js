/* =========================================================
   메인 오른쪽 — 프라이팬 계란 뒤집기 인터랙션 (12. 14.)
   팬(손잡이)을 아래로 당겼다 놓으면 팬이 용수철처럼 튀어 오르고,
   그 힘으로 계란 프라이가 공중에서 뒤집혀 다시 팬 위에 착지한다.
   약하게 → 살짝 점프 / 중간 → 한 바퀴 / 세게 → 두 바퀴
   ========================================================= */
(function () {
  var hx = document.querySelector('.hx'); if (!hx) return;
  var box = document.createElement('div');
  box.className = 'hx-pan';
  box.innerHTML = '<canvas class="hx-pan__cv" tabindex="0" role="img" aria-label="프라이팬 위 계란 프라이 — 팬을 아래로 당겼다 놓거나, 스페이스 키를 누르면 계란이 뒤집혀요"></canvas>' +
    '<p class="hx-pan__hint" aria-hidden="true"><span>팬을 아래로 당겼다 놓아 보세요</span></p>';
  hx.appendChild(box);
  var cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), hint = box.querySelector('.hx-pan__hint');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0, dpr = 1, S = 1;           // S: 크기 기준(팬 반지름)
  var G = 2600;                                 // 중력(px/s²)
  var pan = { y: 0, v: 0, drag: false, y0: 0 };
  var egg = { state: 'rest', y: 0, vy: 0, th: 0, w: 0, flips: 0, sq: 0, sqv: 0, x: 0 };
  var grab = null, t0 = performance.now(), blink = 0, nextBlink = 2.5, toast = null, used = false;

  function size() {
    var r = box.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    S = Math.min(W * 0.3, H * 0.34, 230) * 0.88;
  }
  function geo() {
    var cx = Math.min(W * 0.42, W - S * 2.15), cy = H * 0.64;
    return { cx: cx, cy: cy, rx: S, ry: S * 0.34 };
  }
  function restY() { var g = geo(); return g.cy - g.ry * 0.18 + pan.y; }

  /* ---------- 그리기 ---------- */
  function drawPan(g, tilt) {
    ctx.save();
    ctx.translate(g.cx, g.cy + pan.y);
    ctx.rotate(tilt);
    // 그림자
    ctx.save(); ctx.rotate(-tilt);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.06 - Math.min(pan.y, 140) / 4000) + ')';
    ctx.beginPath(); ctx.ellipse(0, g.ry * 1.9 - pan.y * 0.6 + 20, g.rx * (1.02 - pan.y / 900), g.ry * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // 손잡이
    var hx0 = g.rx * 0.92, hy0 = g.ry * 0.25, hl = g.rx * 1.15;
    ctx.save();
    ctx.translate(hx0, hy0); ctx.rotate(0.16);
    ctx.fillStyle = '#2A2A2A';
    roundRect(-6, -g.ry * 0.16, hl * 0.42, g.ry * 0.32, g.ry * 0.12); ctx.fill();
    ctx.fillStyle = '#1C1C1C';
    roundRect(hl * 0.36, -g.ry * 0.2, hl * 0.66, g.ry * 0.4, g.ry * 0.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    roundRect(hl * 0.42, -g.ry * 0.13, hl * 0.5, g.ry * 0.08, g.ry * 0.04); ctx.fill();
    ctx.fillStyle = '#F4F4F3';
    ctx.beginPath(); ctx.arc(hl * 0.94, 0, g.ry * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // 몸통(옆면)
    ctx.fillStyle = '#262626';
    ctx.beginPath();
    ctx.ellipse(0, 0, g.rx, g.ry, 0, Math.PI, 0, true);
    ctx.lineTo(g.rx * 0.9, g.ry * 0.62);
    ctx.ellipse(0, g.ry * 0.62, g.rx * 0.9, g.ry * 0.9, 0, 0, Math.PI, false);
    ctx.closePath(); ctx.fill();
    // 테두리
    ctx.fillStyle = '#3A3A3A';
    ctx.beginPath(); ctx.ellipse(0, 0, g.rx, g.ry, 0, 0, Math.PI * 2); ctx.fill();
    // 안쪽 바닥
    var gr = ctx.createRadialGradient(-g.rx * 0.25, -g.ry * 0.3, g.rx * 0.1, 0, 0, g.rx);
    gr.addColorStop(0, '#4A4A4A'); gr.addColorStop(1, '#2C2C2C');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.ellipse(0, g.ry * 0.06, g.rx * 0.9, g.ry * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, g.rx * 0.995, g.ry * 0.985, 0, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    ctx.restore();
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function whiteBlob(rx, ry, wob) {
    ctx.beginPath();
    for (var i = 0; i <= 48; i++) {
      var a = i / 48 * Math.PI * 2;
      var k = 1 + 0.07 * Math.sin(a * 3 + 0.6) + 0.05 * Math.sin(a * 5 + 1.7) + wob * Math.sin(a * 2 + t0 / 300);
      var x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function drawEgg(g, now) {
    var rx = g.rx * 0.64, ry = g.ry * 0.7, yr = g.rx * 0.2;
    var c = Math.cos(egg.th), up = c >= 0, ac = Math.max(Math.abs(c), 0.06);
    var sq = egg.sq;
    ctx.save();
    ctx.translate(g.cx + egg.x, egg.y);
    ctx.scale(1 + sq * 0.35, 1 - sq * 0.4);
    // 흰자 (뒤집히는 동안 세로로 납작)
    ctx.save(); ctx.scale(1, ac);
    whiteBlob(rx, ry, egg.state === 'air' ? 0.02 : 0);
    ctx.fillStyle = up ? '#FFFFFF' : '#F3E6C9'; ctx.fill();
    ctx.lineWidth = 2 / ac; ctx.strokeStyle = up ? '#E9E6DE' : '#D9B979'; ctx.stroke();
    if (!up) { ctx.fillStyle = 'rgba(205,150,60,.35)'; whiteBlob(rx * 0.7, ry * 0.65, 0); ctx.fill(); }
    ctx.restore();
    // 노른자 (윗면일 때만)
    if (up) {
      var lift = yr * 0.55 * c;
      ctx.save(); ctx.translate(-rx * 0.08, -lift);
      var yg = ctx.createRadialGradient(-yr * 0.35, -yr * 0.4 * c, yr * 0.08, 0, 0, yr);
      yg.addColorStop(0, '#FFF3C4'); yg.addColorStop(0.35, '#FFC93C'); yg.addColorStop(1, '#F2A000');
      ctx.fillStyle = 'rgba(160,100,0,.18)';
      ctx.beginPath(); ctx.ellipse(0, lift * 0.85, yr * 1.02, yr * 0.42 * ac + 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = yg;
      ctx.beginPath(); ctx.ellipse(0, 0, yr, yr * (0.42 + 0.5 * ac), 0, 0, Math.PI * 2); ctx.fill();
      // 눈 (깜빡임)
      if (c > 0.45) {
        var eh = (blink > 0 ? 0.15 : 1) * yr * 0.2, ex = yr * 0.28;
        ctx.fillStyle = '#3A2600';
        [-ex, ex].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, -yr * 0.02, yr * 0.075, Math.max(eh * c, 1), 0, 0, Math.PI * 2); ctx.fill(); });
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawToast(now) {
    if (!toast) return;
    var a = (now - toast.t) / 1400; if (a > 1) { toast = null; return; }
    var g = geo();
    ctx.save();
    ctx.globalAlpha = a < 0.15 ? a / 0.15 : 1 - Math.max(0, (a - 0.6) / 0.4);
    ctx.font = '600 ' + Math.round(Math.max(14, S * 0.085)) + 'px Pretendard, "Apple SD Gothic Neo", sans-serif';
    ctx.textAlign = 'center'; ctx.fillStyle = '#222';
    ctx.fillText(toast.text, g.cx, g.cy - g.rx * 1.25 - a * 18);
    ctx.restore();
  }

  /* ---------- 움직임 ---------- */
  function step(dt, now) {
    var g = geo();
    if (!pan.drag) {
      var k = 340, c = 13;
      pan.v += (-k * pan.y - c * pan.v) * dt; pan.y += pan.v * dt;
      if (Math.abs(pan.y) < 0.05 && Math.abs(pan.v) < 0.5) { pan.y = 0; pan.v = 0; }
    }
    if (egg.state === 'ride') {
      egg.y = restY();
      if (!pan.drag && pan.y <= 0 && pan.v < 0) launch();
    } else if (egg.state === 'air') {
      egg.vy += G * dt; egg.y += egg.vy * dt; egg.th += egg.w * dt;
      egg.x += (0 - egg.x) * Math.min(1, dt * 1.5);
      var floor = restY();
      if (egg.vy > 0 && egg.y >= floor) land(floor);
    } else {
      egg.y = restY();
    }
    // 착지 찌그러짐 (감쇠 용수철)
    egg.sqv += (-260 * egg.sq - 16 * egg.sqv) * dt; egg.sq += egg.sqv * dt;
    // 깜빡임
    blink -= dt; nextBlink -= dt;
    if (nextBlink <= 0) { blink = 0.12; nextBlink = 2.2 + Math.random() * 3; }
  }
  function launch() {
    var g = geo(), y0 = egg.pull;
    var maxH = Math.max(80, restY() - 30);
    var h = Math.min(maxH, 30 + (y0 / 150) * maxH);
    egg.flips = y0 < 34 ? 0 : (y0 < 95 ? 1 : 2);
    egg.vy = -Math.sqrt(2 * G * h);
    var T = 2 * -egg.vy / G;
    egg.w = egg.flips ? (Math.PI * 2 * egg.flips) / T : 0;
    egg.x = (Math.random() - 0.5) * g.rx * 0.12;
    egg.state = 'air';
  }
  function land(floor) {
    egg.y = floor; egg.state = 'rest';
    egg.th = 0; egg.x = 0;
    egg.sq = 0; egg.sqv = Math.min(egg.vy, 2200) / 220;
    pan.v += egg.vy * 0.12;
    if (egg.flips === 1) toast = { text: '뒤집기 성공!', t: performance.now() };
    if (egg.flips === 2) toast = { text: '두 바퀴 뒤집기!', t: performance.now() };
    egg.vy = 0;
  }
  function flipBy(pull) {
    if (egg.state === 'air') return;
    egg.pull = pull; pan.y = pull * 0.6; pan.v = -pull * 6; egg.state = 'ride';
    seen();
  }
  function seen() { if (!used) { used = true; box.classList.add('is-used'); } }

  /* ---------- 입력: 팬 · 손잡이 잡고 아래로 ---------- */
  function hit(x, y) {
    var g = geo(), dx = x - g.cx, dy = y - (g.cy + pan.y);
    var inPan = (dx * dx) / (g.rx * g.rx * 1.2) + (dy * dy) / (g.ry * g.ry * 4) <= 1;
    var inHandle = dx > g.rx * 0.8 && dx < g.rx * 2.2 && dy > -g.ry * 0.8 && dy < g.ry * 1.6;
    var inEgg = Math.abs(dx) < g.rx * 0.7 && dy < 0 && dy > -g.ry * 2.4;
    return inPan || inHandle || inEgg;
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', function (e) {
    var p = pos(e); if (!hit(p.x, p.y) || egg.state === 'air') return;
    grab = { y: p.y, id: e.pointerId }; pan.drag = true; egg.state = 'ride';
    cv.setPointerCapture(e.pointerId); cv.classList.add('is-grab'); e.preventDefault(); seen();
  });
  cv.addEventListener('pointermove', function (e) {
    var p = pos(e);
    if (!grab) { cv.style.cursor = hit(p.x, p.y) && egg.state !== 'air' ? 'grab' : ''; return; }
    var d = Math.max(0, p.y - grab.y);
    pan.y = 150 * (1 - Math.exp(-d / 150)) ;     // 당길수록 뻑뻑하게, 최대 150px
    pan.v = 0;
  });
  function release() {
    if (!grab) return;
    grab = null; pan.drag = false; cv.classList.remove('is-grab');
    egg.pull = pan.y;
    if (pan.y < 6) { egg.state = 'rest'; return; }
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);
  cv.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flipBy(80); } });

  /* ---------- 루프 ---------- */
  var last = performance.now(), running = false, vis = true;
  function frame(now) {
    if (!vis) { running = false; return; }
    var dt = Math.min(0.033, (now - last) / 1000); last = now; t0 = now;
    var sub = 3; for (var i = 0; i < sub; i++) step(dt / sub, now);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var g = geo(), tilt = -pan.y / 1400;
    drawPan(g, tilt);
    drawEgg(g, now);
    drawToast(now);
    requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  size(); egg.y = restY();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) start(); }).observe(box);
  addEventListener('resize', function () { size(); });
  start();
  if (reduce) G = 2600;
})();
