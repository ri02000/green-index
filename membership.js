(() => {
  'use strict';
  const trigger = document.querySelector('#member-guide');
  if (!trigger || document.body.classList.contains('is-share')) return;

  function official(value) {
    if (typeof value !== 'string') return null;
    try {
      const u = new URL(value);
      if (u.protocol === 'https:' && !u.username && !u.password && !u.port &&
          (u.hostname === 'doterra.com' || u.hostname.endsWith('.doterra.com'))) return u;
    } catch {}
    return null;
  }
  const direct = official(typeof AROMA_MEMBERSHIP_URL === 'string' ? AROMA_MEMBERSHIP_URL : '');
  const sets = typeof AROMA_MEMBERSHIP_SETS !== 'undefined' && Array.isArray(AROMA_MEMBERSHIP_SETS)
    ? AROMA_MEMBERSHIP_SETS : [];
  const modal = document.createElement('dialog');
  modal.id = 'join-dialog';
  modal.setAttribute('aria-labelledby','join-title');
  modal.innerHTML = `
    <div class="join-head">
      <h2 id="join-title">도테라 회원가입 안내</h2>
      <button type="button" aria-label="회원가입 안내 닫기" autofocus>닫기 ✕</button>
    </div>
    <div class="join-list">
      <p>선택한 구성으로 도테라 공식 가입 페이지가 새 탭에서 열립니다.</p>
    </div>`;
  const list = modal.querySelector('.join-list');
  const text = (parent,tag,value) => {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.append(node);
    return node;
  };
  function card(url) {
    const a = document.createElement('a');
    a.href = url.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    list.append(a);
    return a;
  }
  const rank = s => Number.isFinite(s.order) ? s.order : Infinity;
  for (const s of sets.filter(s=>s?.visible===true).sort((a,b)=>rank(a)-rank(b))) {
    const url = official(s.url);
    if (!url || url.href === direct?.href ||
        !(Number.isSafeInteger(s.memberPrice) && s.memberPrice>0) ||
        ![s.image,s.title,s.description].every(v=>typeof v==='string' && v.trim())) continue;
    let src;
    try {src = new URL(s.image,document.baseURI);} catch {continue;}
    if (src.origin !== location.origin || !['http:','https:'].includes(src.protocol)) continue;
    const a = card(url);
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.src = src.href;
    const body = document.createElement('div');
    a.append(img,body);
    text(body,'strong',s.title);
    text(body,'span',s.description);
    text(body,'b','회원가 '+s.memberPrice.toLocaleString('ko-KR')+'원');
  }
  if (direct) {
    const a = card(direct);
    a.className = 'join-direct';
    const icon = text(a,'i','＋');
    icon.setAttribute('aria-hidden','true');
    text(a,'strong','원하는 제품 직접 선택하기');
  }
  if (!list.querySelector('a')) return;
  document.body.append(modal);
  trigger.disabled = false;
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',modal.id);
  document.querySelector('#member-pending').remove();
  trigger.onclick = () => {
    modal.showModal();
    list.scrollTop = 0;
    document.documentElement.classList.add('join-open');
  };
  modal.querySelector('button').onclick = () => modal.close();
  modal.addEventListener('close',()=>{
    document.documentElement.classList.remove('join-open');
    trigger.focus({preventScroll:true});
  });
})();
