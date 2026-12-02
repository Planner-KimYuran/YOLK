/* 김유란 놀이터 — 공용 모듈: 입장 비밀번호 · 닉네임 · 랭킹 · 토스트 · 노른자 그림 */
(function () {
  'use strict';
  var P = window.YP = {};
  var $ = function (id) { return document.getElementById(id); };
  P.$ = $;

  /* ---------- 저장소 ---------- */
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  P.get = get; P.set = set;

  /* ---------- 토스트 ---------- */
  P.toast = function (m) {
    var e = $('toast');
    if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.textContent = m; e.classList.add('on'); clearTimeout(P.toast.t); P.toast.t = setTimeout(function () { e.classList.remove('on'); }, 2200);
  };

  /* ---------- 입장: 비밀번호 (포트폴리오와 같은 값) ---------- */
  var HASH = 'd2967f9c27227eca434ed735fbdee3743864f8578e9204429c351bab91a67b2f';
  function sha(t) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  P.gate = function (onEnter) {
    var ok = false; try { ok = sessionStorage.getItem('yolk-play') === '1'; } catch (e) {}
    if (ok) { onEnter(false); return; }
    var g = document.createElement('div'); g.className = 'gate'; g.id = 'gate';
    g.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-labelledby="g-t">' +
      '<p class="en-t" style="margin-top:0">PLAYGROUND</p><h1 id="g-t" style="font-size:24px;margin-top:10px">지인 전용 놀이터</h1>' +
      '<p class="lead" style="margin-top:8px">비밀번호 네 자리를 입력하면 들어갈 수 있어요.</p>' +
      '<form id="gform" novalidate><div class="pin" id="pin"><span></span><span></span><span></span><span></span>' +
      '<input id="pinIn" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="비밀번호 네 자리"></div>' +
      '<p class="err" id="gerr" role="alert"></p><button type="submit" class="btn" style="margin-top:6px">입장하기</button></form></div>';
    document.body.appendChild(g);
    var inp = $('pinIn'), boxes = $('pin').querySelectorAll('span');
    var paint = function () { var v = inp.value; [].forEach.call(boxes, function (b, i) { b.textContent = v[i] ? '●' : ''; b.classList.toggle('on', !!v[i]); b.classList.toggle('cur', i === v.length); }); };
    var check = function () {
      if (inp.value.length < 4) { $('gerr').textContent = '네 자리를 모두 입력해 주세요.'; return; }
      sha('yolk-play:' + inp.value).then(function (h) {
        if (h !== HASH) { $('gerr').textContent = '비밀번호가 달라요. 다시 입력해 주세요.'; var p = $('pin'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); inp.value = ''; paint(); inp.focus(); return; }
        try { sessionStorage.setItem('yolk-play', '1'); } catch (e) {}
        g.parentNode.removeChild(g); onEnter(true);
      });
    };
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); $('gerr').textContent = ''; paint(); if (inp.value.length === 4) check(); });
    $('gform').addEventListener('submit', function (e) { e.preventDefault(); check(); });
    paint(); setTimeout(function () { inp.focus(); }, 50);
  };

  /* ---------- 닉네임 ---------- */
  P.nick = function () { return get('yolk-nick', ''); };
  function paintNick() {
    var b = $('nickBtn'); if (!b) return;
    var n = P.nick(); b.hidden = !n; b.querySelector('span').textContent = n;
  }
  P.askNick = function (cb, force) {
    if (P.nick() && !force) { cb && cb(P.nick()); return; }
    var m = $('nickModal');
    if (!m) {
      m = document.createElement('div'); m.className = 'modal'; m.id = 'nickModal';
      m.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-labelledby="nk-t">' +
        '<span class="pill">랭킹에 남길 이름</span><h1 id="nk-t" style="font-size:27px">닉네임을 정해 주세요</h1>' +
        '<p class="lead">랭킹 표에 이 이름으로 기록돼요.<br>두 글자에서 열 글자까지 쓸 수 있어요.</p>' +
        '<form id="nkForm" novalidate><input class="field" id="nkIn" maxlength="10" autocomplete="nickname" placeholder="예) 노른자장인" aria-label="닉네임">' +
        '<p class="err" id="nkErr" role="alert"></p><button class="btn" type="submit" style="margin-top:4px">이 이름으로 할게요</button></form></div>';
      document.body.appendChild(m);
    }
    var inp = $('nkIn'); inp.value = P.nick(); $('nkErr').textContent = ''; m.hidden = false;
    setTimeout(function () { inp.focus(); inp.select(); }, 40);
    $('nkForm').onsubmit = function (e) {
      e.preventDefault();
      var v = inp.value.replace(/\s+/g, ' ').trim();
      if (v.length < 2) { $('nkErr').textContent = '두 글자 이상 입력해 주세요.'; return; }
      if (/[<>]/.test(v)) { $('nkErr').textContent = '< > 기호는 쓸 수 없어요.'; return; }
      var old = P.nick(); set('yolk-nick', v); m.hidden = true; paintNick();
      if (old && old !== v) renameAll(old, v);
      cb && cb(v);
    };
  };
  function renameAll(o, n) {
    Object.keys(GAMES).forEach(function (g) {
      var l = P.list(g); l.forEach(function (r) { if (r.mine && r.n === o) r.n = n; }); set('yolk-rank-' + g, JSON.stringify(l));
    });
  }
  P.bindNick = function () {
    var b = $('nickBtn'); if (!b) return;
    b.addEventListener('click', function () { P.askNick(function () { if (P.onNick) P.onNick(); }, true); });
    paintNick();
  };

  /* ---------- 랭킹 (이 기기 기준, 게임별 상위 20개) ---------- */
  var GAMES = P.GAMES = {
    catch: { name: '노른자 받기', unit: '점', href: 'catch.html' },
    boil: { name: '반숙 타이머', unit: '점', href: 'boil.html' },
    carton: { name: '달걀판 기억', unit: '단계', href: 'carton.html' },
    pop: { name: '노른자 톡톡', unit: '점', href: 'pop.html' }
  };
  P.list = function (g) { try { return JSON.parse(get('yolk-rank-' + g, '[]')) || []; } catch (e) { return []; } };
  P.best = function (g) { var n = P.nick(); var m = 0; P.list(g).forEach(function (r) { if (r.mine && r.n === n && r.s > m) m = r.s; }); return m; };
  P.add = function (g, score) {
    var l = P.list(g), rec = { n: P.nick() || '익명', s: score, d: Date.now(), mine: true };
    if (score > 0) { l.push(rec); l.sort(function (a, b) { return b.s - a.s || a.d - b.d; }); l = l.slice(0, 20); set('yolk-rank-' + g, JSON.stringify(l)); }
    return { rank: l.indexOf(rec) + 1, list: l, rec: rec };
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  P.renderRank = function (el, g, hi, limit) {
    var l = P.list(g).slice(0, limit || 10), u = GAMES[g].unit;
    el.innerHTML = '<div class="rk__h"><b>' + esc(GAMES[g].name) + ' 랭킹</b><small>이 기기에서 한 기록 · TOP ' + (limit || 10) + '</small></div>' +
      (l.length ? '<ol>' + l.map(function (r) {
        return '<li' + (hi && r.d === hi.d && r.s === hi.s ? ' class="me"' : '') + '><span class="no">' + ('0' + (l.indexOf(r) + 1)).slice(-2) + '</span><span class="nm">' + esc(r.n) + '</span><span class="sc">' + r.s + u + '</span></li>';
      }).join('') + '</ol>' : '<p class="rk__empty">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요.</p>');
  };

  /* 게임이 끝났을 때 공통 처리 — 닉네임이 없으면 먼저 묻고 기록 */
  P.finish = function (g, score, cb) {
    P.askNick(function () { var r = P.add(g, score); cb(r); });
  };

  P.share = function (g, score) {
    var url = location.origin + location.pathname.replace(/play\/.*$/, '');
    var txt = '김유란 놀이터 ‘' + GAMES[g].name + '’에서 ' + score + GAMES[g].unit + ' 기록했어! 이겨 볼래? (비밀번호는 나한테 물어봐)';
    if (navigator.share) navigator.share({ title: GAMES[g].name, text: txt, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt + '\n' + url).then(function () { P.toast('메시지를 복사했어요. 친구에게 붙여넣어 보내 주세요.'); }, function () { P.toast(url); });
  };

  /* ---------- 노른자 그림 (캔버스) ---------- */
  P.egg = function (c, x, y, r, type, wob, rot) {
    c.save(); c.translate(x, y);
    if (type === 'b') {
      c.rotate(rot || 0);
      c.fillStyle = '#333'; c.beginPath(); c.ellipse(0, 0, r * 0.82, r, 0, 0, 7); c.fill();
      c.strokeStyle = '#777'; c.lineWidth = Math.max(1.5, r * 0.08); c.lineJoin = 'round'; c.beginPath();
      c.moveTo(-r * 0.55, -r * 0.05); c.lineTo(-r * 0.25, r * 0.15); c.lineTo(0, -r * 0.1); c.lineTo(r * 0.25, r * 0.15); c.lineTo(r * 0.55, -r * 0.05); c.stroke();
      c.restore(); return;
    }
    var sq = 1 + Math.sin(wob || 0) * 0.05; c.scale(sq, 2 - sq);
    c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.10)'; c.shadowBlur = r * 0.5; c.shadowOffsetY = r * 0.15;
    c.beginPath(); c.arc(0, 0, r * 1.38, 0, 7); c.fill();
    c.shadowColor = 'transparent'; c.strokeStyle = '#ECECEC'; c.lineWidth = 1; c.stroke();
    var g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#FFF0B0'); g.addColorStop(0.55, type === 'g' ? '#FFC21A' : '#FFD54A'); g.addColorStop(1, type === 'g' ? '#F2A100' : '#F5B400');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.82, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.28, -r * 0.32, r * 0.2, r * 0.12, -0.6, 0, 7); c.fill();
    if (type === 'g') { c.strokeStyle = '#FFC21A'; c.lineWidth = Math.max(1.5, r * 0.07); c.setLineDash([r * 0.18, r * 0.22]); c.lineDashOffset = -(wob || 0) * 3; c.beginPath(); c.arc(0, 0, r * 1.62, 0, 7); c.stroke(); c.setLineDash([]); }
    c.restore();
  };

  /* 공용 상단 바 (닉네임 칩 포함) */
  P.bar = function (sub, backHref, backText) {
    var h = document.createElement('header'); h.className = 'bar';
    h.innerHTML = '<a class="bar__logo" href="' + (backHref === 'index.html' ? 'index.html' : '../index.html') + '">김유란<small>' + (sub || 'PLAYGROUND') + '</small></a>' +
      '<div class="bar__right"><button class="nick" id="nickBtn" type="button" hidden aria-label="닉네임 바꾸기"><i aria-hidden="true"></i><span></span></button>' +
      '<a class="bar__back" href="' + backHref + '">' + backText + '</a></div>';
    document.body.insertBefore(h, document.body.firstChild);
    P.bindNick();
  };
})();
