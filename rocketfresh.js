// The viewer reads lightweight page previews. Only an explicit request fetches the full original.
(function () {
  'use strict';
  const name = '김유란_쿠팡 로켓프레시 웹 메인화면 개선 기획서.pdf';
  const count = 65, bytes = 48185070, size = 750000;
  const digest = '43e92adfe44cabd14390f5921628e797e2c2b5a3ad639bb2a5446d4b40736902';
  let task;
  async function original(update) {
    let next = 0, finished = 0;
    const output = new Uint8Array(bytes);
    const controller = new AbortController();
    async function read() {
      while (next < count) {
        const i = next++, offset = i * size;
        const url = 'docs/rocketfresh-v21/part-' + String(i).padStart(2, '0') + '.bin';
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const res = await fetch(url, {signal:controller.signal,cache:attempt ? 'reload':'default'});
            if (!res.ok) throw Error(String(res.status));
            const part = new Uint8Array(await res.arrayBuffer());
            if (part.length !== Math.min(size, bytes - offset)) throw Error('Incomplete file');
            output.set(part, offset);
            update('기획서 원본을 불러오는 중 · ' + Math.floor(++finished / count * 100) + '%');
            break;
          } catch (error) {
            if (controller.signal.aborted || attempt === 2) throw error;
            await new Promise(resolve => setTimeout(resolve, 400 * (attempt + 1)));
          }
        }
      }
    }
    try { await Promise.all(Array.from({length:6}, read)); }
    catch (error) { controller.abort(); throw error; }
    if (window.crypto && crypto.subtle) {
      const hash = await crypto.subtle.digest('SHA-256', output);
      if (Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('') !== digest) throw Error('Checksum mismatch');
    }
    return URL.createObjectURL(new File([output], name, {type:'application/pdf'}));
  }
  const preview = document.querySelector('#rocketfresh-original');
  if (preview) {
    const status = document.querySelector('#status'), save = document.querySelector('#save');
    original(msg => status.textContent = msg).then(url => {
      status.hidden = true;
      save.href = url;
      save.download = name;
      save.hidden = false;
      preview.src = url;
      preview.hidden = false;
    }).catch(() => {
      status.textContent = '원본을 불러오지 못했어요. ';
      const retry = document.createElement('button');
      retry.textContent = '다시 시도';
      retry.onclick = () => location.reload();
      status.append(retry);
    });
    return;
  }
  document.addEventListener('click', async event => {
    const link = event.target.closest('a[download][href="rocketfresh.html"]');
    if (!link) return;
    event.preventDefault();
    if (link.getAttribute('aria-busy') === 'true') return;
    link.setAttribute('aria-busy','true');
    const message = document.createElement('div');
    message.setAttribute('role', 'status');
    message.style.cssText = 'position:fixed;bottom:92px;left:50%;transform:translateX(-50%);padding:11px 18px;border-radius:24px;background:#222;color:#fff;z-index:2147483647;white-space:nowrap;font-size:14px';
    (document.fullscreenElement || document.body).append(message);
    try {
      if (!task) task = original(msg => message.textContent = msg);
      const a = document.createElement('a');
      a.href = await task;
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      message.textContent = '기획서 원본 다운로드를 시작했어요.';
    } catch (error) {
      task = null;
      message.textContent = '다운로드에 실패했어요. 다시 눌러 주세요.';
    } finally {
      link.removeAttribute('aria-busy');
      setTimeout(() => message.remove(), 3200);
    }
  });
})();
