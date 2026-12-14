(() => {
  if (document.body.classList.contains('is-share') || typeof HTMLDialogElement === 'undefined') return;
  const key = 'aromaharu.promise.hiddenDay';
  const koreaDay = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
  for (const storage of ['localStorage','sessionStorage']) {
    try { if (window[storage].getItem(key)===koreaDay()) return; } catch {}
  }
  const shield = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3c4 3 8 4 11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7c3 0 7-1 11-4Z"/><path d="m11 15.5 3.5 3.5 7-7"/></svg>';
  const dialog = document.createElement('dialog');
  if (!dialog.showModal || document.querySelector('dialog[open]')) return;
  dialog.id = 'ah-promise';
  dialog.setAttribute('aria-labelledby','promise-title');
  dialog.setAttribute('aria-describedby','promise-body');
  dialog.innerHTML = `
    <div class="promise-content">
      <div class="promise-kicker">AROMA HARU · OUR PROMISE</div>
      <div class="promise-emblem">${shield}</div>
      <div class="promise-brand">dōTERRA<sup>®</sup></div>
      <div class="promise-caption">100% GENUINE PRODUCTS</div>
      <h2 id="promise-title">정품의 품격, 신뢰의 약속</h2>
      <p id="promise-body">아로마하루는 도테라 코리아 정품만을 취급합니다.<br>모든 제품은 도테라 코리아 본사에서 고객님께 직접 배송됩니다.</p>
      <div class="promise-pair">
        <span>${shield}100% 정품</span>
        <span><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 22V8h16v14h-7m-9 0h3m13-9h6l4 5v4h-2m-6 0h-2m3-9v5h7"/><circle cx="9" cy="23" r="3"/><circle cx="24" cy="23" r="3"/></svg>본사 직배송</span>
      </div>
      <p class="promise-motto">향기의 시작부터 고객님의 손길에 닿는 순간까지, 정직함을 담겠습니다.</p>
    </div>
    <div class="promise-action">
      <label><input type="checkbox" autocomplete="off"> 오늘 하루 보지 않기</label>
      <button type="button" autofocus>향기로운 하루 시작하기</button></div>`;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('close',()=>{
    document.documentElement.classList.remove('promise-open');
    if (dialog.querySelector('input').checked) for (const storage of ['localStorage','sessionStorage']) {
      try { window[storage].setItem(key,koreaDay()); break; } catch {}
    }
    dialog.remove();
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
  document.documentElement.classList.add('promise-open');
})();
