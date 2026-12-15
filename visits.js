/* =========================================================
   푸터 'Visits' (12. 15. 개편) — 눌러야 보이는 작은 카드
   · 타인 방문 횟수(오늘 · 누적)는 삭제 — 더 이상 집계하지 않음
   · 대신 '수정 횟수'를 보여 줌: 이 사이트 저장소(GitHub)의 커밋 기록에서
     2분 안에 이어 올라간 커밋은 한 번의 요청으로 묶어 셈 → 요청할 때마다 1씩 오름
   · 결과는 10분 동안 이 브라우저에 보관(GitHub API 호출 줄이기)
   ========================================================= */
(function () {
  var REPO = 'planner-kimyuran/YOLK', GAP = 2 * 60 * 1000, KEEP = 10 * 60 * 1000, KEY = 'yolk-edits-v1';
  var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  /* 예전 방문 집계 흔적 정리 */
  try { localStorage.removeItem('yolk-visit-day'); } catch (e) {}

  function pages(p, acc) {
    return fetch('https://api.github.com/repos/' + REPO + '/commits?per_page=100&page=' + p, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) {
        list.forEach(function (c) { var d = (c.commit.author || c.commit.committer || {}).date; if (d) acc.push(Date.parse(d)); });
        return list.length === 100 && p < 30 ? pages(p + 1, acc) : acc;
      });
  }
  function load() {
    try { var c = JSON.parse(ss(KEY) || 'null'); if (c && Date.now() - c.at < KEEP) return Promise.resolve(c); } catch (e) {}
    return pages(1, []).then(function (t) {
      t.sort(function (a, b) { return a - b; });
      var n = t.length ? 1 : 0;
      for (var i = 1; i < t.length; i++) if (t[i] - t[i - 1] >= GAP) n++;
      var r = { at: Date.now(), count: n, last: t.length ? t[t.length - 1] : null };
      ss(KEY, JSON.stringify(r)); return r;
    });
  }
  function when(ms) {
    var d = new Date(ms + 9 * 3600 * 1000), p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getUTCFullYear() + '. ' + (d.getUTCMonth() + 1) + '. ' + d.getUTCDate() + '. ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
  }

  function mount() {
    var bar = document.querySelector('.ft__bar'); if (!bar || bar.querySelector('.ft-visits')) return;
    var wrap = document.createElement('span');
    wrap.className = 'ft-visits';
    wrap.innerHTML = '<button type="button" class="ft-visits__btn en" aria-expanded="false" aria-controls="ft-visits-card">Visits</button>' +
      '<div class="ft-visits__card" id="ft-visits-card" role="dialog" aria-label="수정 기록" hidden>' +
        '<p class="ft-visits__t">수정 기록</p>' +
        '<dl><div><dt>수정 횟수</dt><dd data-v="count">–</dd></div><div><dt>마지막 수정</dt><dd data-v="last">–</dd></div></dl>' +
        '<p class="ft-visits__me">요청해서 사이트를 고칠 때마다 1씩 올라가요</p>' +
      '</div>';
    var copy = bar.querySelector('.ft__copy');
    if (copy) copy.appendChild(wrap); else bar.appendChild(wrap);
    var btn = wrap.querySelector('button'), card = wrap.querySelector('.ft-visits__card');
    var set = function (k, t) { card.querySelector('[data-v="' + k + '"]').textContent = t; };
    function toggle(open) {
      card.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (!open) return;
      set('count', '…'); set('last', '…');
      load().then(function (r) { set('count', r.count.toLocaleString('ko-KR') + '회'); set('last', r.last ? when(r.last) : '–'); })
        .catch(function () { set('count', '불러오지 못했어요'); set('last', '잠시 뒤 다시 열어 주세요'); });
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(card.hidden); });
    document.addEventListener('click', function (e) { if (!card.hidden && !wrap.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { toggle(false); btn.focus(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
