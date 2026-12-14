/* =========================================================
   방문 기록 (12. 14.) — 푸터의 작은 'Visits' 를 눌러야 보인다
   · 집계: 브라우저 하나당 하루 한 번 (오늘 · 누적)
   · 제외: 사이트 주인 브라우저 — 주소 뒤에 ?owner 를 붙여 한 번 열면 그 브라우저는 영구 제외
           (?owner=off 로 해제) · localhost 같은 로컬 미리보기도 제외
   · 저장: Abacus 무료 카운터 API (https://abacus.jasoncameron.dev)
   ========================================================= */
(function () {
  var API = 'https://abacus.jasoncameron.dev', NS = 'planner-kimyuran-yolk';
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  var q = new URLSearchParams(location.search);
  if (q.has('owner')) ls('yolk-owner', q.get('owner') === 'off' ? null : '1');
  var isOwner = ls('yolk-owner') === '1';
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';

  // 한국 시간 기준 날짜 키
  var kst = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '');
  var dayKey = 'day-' + kst, totalKey = 'total';
  var data = { today: null, total: null };
  var get = function (path) { return fetch(API + path, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : { value: 0 }; }).then(function (j) { return +j.value || 0; }).catch(function () { return null; }); };

  var counted = ls('yolk-visit-day') === kst;
  var ready;
  if (!isOwner && !isLocal && !counted) {
    ls('yolk-visit-day', kst);
    ready = Promise.all([get('/hit/' + NS + '/' + dayKey), get('/hit/' + NS + '/' + totalKey)]);
  }
  function load() {
    return (ready || Promise.all([get('/get/' + NS + '/' + dayKey), get('/get/' + NS + '/' + totalKey)])).then(function (v) { ready = null; data.today = v[0]; data.total = v[1]; });
  }

  /* 푸터 버튼 + 작은 카드 */
  function mount() {
    var bar = document.querySelector('.ft__bar'); if (!bar || bar.querySelector('.ft-visits')) return;
    var wrap = document.createElement('span');
    wrap.className = 'ft-visits';
    wrap.innerHTML = '<button type="button" class="ft-visits__btn en" aria-expanded="false" aria-controls="ft-visits-card">Visits</button>' +
      '<div class="ft-visits__card" id="ft-visits-card" role="dialog" aria-label="방문 기록" hidden>' +
        '<p class="ft-visits__t">방문 기록</p>' +
        '<dl><div><dt>오늘</dt><dd data-v="today">–</dd></div><div><dt>누적 방문</dt><dd data-v="total">–</dd></div></dl>' +
        (isOwner ? '<p class="ft-visits__me">이 브라우저의 방문은 집계에서 빠져 있어요</p>' : '') +
      '</div>';
    var copy = bar.querySelector('.ft__copy');
    if (copy) copy.appendChild(wrap); else bar.appendChild(wrap);
    var btn = wrap.querySelector('button'), card = wrap.querySelector('.ft-visits__card');
    function fill() {
      ['today', 'total'].forEach(function (k) { var v = data[k]; card.querySelector('[data-v="' + k + '"]').textContent = v == null ? '불러오지 못했어요' : v.toLocaleString('ko-KR'); });
    }
    function toggle(open) {
      card.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open) { card.querySelectorAll('dd').forEach(function (d) { d.textContent = '…'; }); load().then(fill); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(card.hidden); });
    document.addEventListener('click', function (e) { if (!card.hidden && !wrap.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { toggle(false); btn.focus(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
