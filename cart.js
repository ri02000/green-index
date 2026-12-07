/* Aromaharu shopping list, v1. No order or payment is submitted. */
(() => {
  'use strict';
  const key = 'aromaharu.cart.v1', cart = new Map();
  const get = id => document.getElementById(id);
  const number = v => v === '' || v == null || !Number.isFinite(Number(v)) || Number(v)<0 ? null : Number(v);
  const money = n => n.toLocaleString('ko-KR') + '원';
  const price = (p,mode) => mode==='member' ? number(p.member_price_krw) : p.category==='신규회원용 키트' ? null : number(p.price_krw);
  let storageOK = true;
  let mode = 'member';
  try {
    const saved = JSON.parse(localStorage.getItem(key)||'{}');
    if(saved.mode==='retail') mode='retail';
    for(const pair of Array.isArray(saved.items)?saved.items:[]) {
      if(Array.isArray(pair) && byCode.has(pair[0]) && Number.isInteger(pair[1]) && pair[1]>0) cart.set(pair[0],Math.min(99,pair[1]));
    }
  } catch(e) { storageOK=false; }
  function save(){
    try { localStorage.setItem(key,JSON.stringify({items:[...cart],mode})); }
    catch(e){storageOK=false;}
  }
  const css=document.createElement('style');
  css.textContent=`
  .ah-cart-open,.ah-cart-add{border:1px solid #B497C6;border-radius:10px;background:#EDE2F3;color:#493454;font-weight:700;padding:9px 12px;min-height:40px;cursor:pointer}
  .ah-cart-open{background:#fff;white-space:nowrap;min-height:44px}
  .ah-cart-add:hover,.ah-cart-open:hover{background:#DCC8E8}
  .ah-cart-add:focus-visible,.ah-cart-open:focus-visible,#ah-cart button:focus-visible{outline:3px solid #9572AC;outline-offset:2px}
  .ah-cart-add:disabled{opacity:.6;cursor:default}
  #ah-cart{width:min(650px,95vw);max-height:88vh;padding:0;border:0;border-radius:18px;background:white;color:#3F3249}
  #ah-cart[open]{display:flex;flex-direction:column}
  #ah-cart::backdrop{background:rgba(40,26,49,.5)}
  #ah-cart .ah-cart-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #E8DFF0;gap:8px}
  #ah-cart h2{font-size:21px;margin:0}
  #ah-cart .ah-cart-body{padding:16px 20px;overflow:auto;min-height:0;flex:1}
  #ah-cart .ah-cart-foot{padding:14px 20px 20px;border-top:1px solid #E8DFF0;flex-shrink:0}
  #ah-cart .ah-cart-mode{display:flex;align-items:center;gap:16px;flex-wrap:wrap;font-size:14px;margin:0 0 14px}
  #ah-cart .ah-cart-mode label{display:flex;align-items:center;gap:6px}
  #ah-cart .ah-cart-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px 14px;padding:13px 0;border-bottom:1px solid #EEE7F2}
  #ah-cart .ah-cart-name{font-size:14px;font-weight:700;overflow-wrap:anywhere}
  #ah-cart small{font-size:12px;color:#6C6274;line-height:1.5}
  #ah-cart .ah-cart-qty{display:flex;align-items:center;gap:8px;justify-content:flex-end}
  #ah-cart .ah-cart-qty button{min-width:36px;min-height:36px;padding:5px 9px}
  #ah-cart button{cursor:pointer}
  #ah-cart button:disabled{opacity:.5;cursor:default}
  #ah-cart .ah-cart-sub{font-size:13px;font-weight:600;text-align:right}
  #ah-cart .ah-cart-total{display:flex;justify-content:space-between;gap:12px;font-size:16px;font-weight:700;align-items:baseline}
  #ah-cart .ah-cart-total strong{font-size:23px;font-variant-numeric:tabular-nums}
  #ah-cart .ah-cart-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
  #ah-cart .ah-cart-actions button{flex:1;min-height:42px}
  #ah-cart .ah-cart-note{font-size:12px;color:#6C6274;margin:8px 0 0;line-height:1.6}
  #ah-cart-live{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
  @media(max-width:540px){#ah-cart{width:100%;max-width:100%;max-height:90dvh;height:auto;border-radius:20px 20px 0 0;margin:auto 0 0}#ah-cart .ah-cart-head,#ah-cart .ah-cart-body,#ah-cart .ah-cart-foot{padding-left:14px;padding-right:14px}#ah-cart .ah-cart-foot{padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}.ah-cart-open{font-size:13px}.ah-cart-add{font-size:12px;padding:8px}}
  `;
  document.head.append(css);
  const open=document.createElement('button');
  open.type='button';open.className='ah-cart-open';open.id='ah-cart-open';
  document.querySelector('header').append(open);
  const live=document.createElement('div');live.id='ah-cart-live';live.setAttribute('role','status');live.setAttribute('aria-live','polite');document.body.append(live);
  const dialog=document.createElement('dialog');dialog.id='ah-cart';dialog.setAttribute('aria-labelledby','ah-cart-title');
  dialog.innerHTML='<div class="ah-cart-head"><h2 id="ah-cart-title">장바구니</h2><button type="button" class="btn subtle" id="ah-cart-close">닫기 ✕</button></div><div class="ah-cart-body"><fieldset class="ah-cart-mode" style="border:0;padding:0"><legend style="font-size:12px;color:#6C6274;margin-bottom:6px">가격 기준</legend><label><input type="radio" name="ah-cart-mode" value="member">회원가</label><label><input type="radio" name="ah-cart-mode" value="retail">소비자가</label></fieldset><div id="ah-cart-list"></div></div><div class="ah-cart-foot"><div class="ah-cart-total"><span id="ah-cart-total-label">예상 합계</span><strong id="ah-cart-total"></strong></div><p class="ah-cart-note" id="ah-cart-pv"></p><p class="ah-cart-note" id="ah-cart-missing"></p><p class="ah-cart-note">가격은 등록된 자료 기준이며 배송비·할인·재고·가입 조건은 별도 확인이 필요합니다. 실제 주문이나 결제는 이루어지지 않습니다.</p><div class="ah-cart-actions"><button type="button" class="btn subtle" id="ah-cart-clear">전체 비우기</button><button type="button" class="btn" id="ah-cart-copy">상품 목록 복사</button></div><p class="ah-cart-note" id="ah-cart-message" role="status"></p></div>';
  document.body.append(dialog);
  function stats(){
    let sum=0,missing=0,pv=0,pvMissing=0,count=0;
    for(const [code,qty] of cart){
      const p=byCode.get(code),n=price(p,mode),v=number(p.pv);
      count+=qty;
      if(n===null)missing+=qty;else sum+=n*qty;
      if(v===null)pvMissing+=qty;else pv+=v*qty;
    }
    return {sum,missing,pv,pvMissing,count};
  }
  function syncButtons(){
    document.querySelectorAll('[data-ah-add]').forEach(b=>{
      const n=cart.get(b.dataset.ahAdd)||0;
      b.textContent=n?'🛒 담기 ('+n+')':'🛒 담기';
      b.disabled=n>=99;
    });
  }
  function renderCart(){
    const s=stats();
    open.textContent='🛒 장바구니 ('+s.count+')';
    dialog.querySelectorAll('input[name="ah-cart-mode"]').forEach(x=>x.checked=x.value===mode);
    get('ah-cart-list').innerHTML=[...cart].map(([code,qty])=>{
      const p=byCode.get(code),n=price(p,mode),v=number(p.pv);
      const priceText=n===null?(p.category==='신규회원용 키트'&&mode==='retail'?'가입 회원가 전용':'가격 미확인'):money(n);
      return '<div class="ah-cart-row"><div><div class="ah-cart-name">'+esc(p.name)+'</div><small>#'+esc(code)+(p.volume?' · '+esc(p.volume):'')+'</small><br><small>'+priceText+(v!==null?' · PV '+v.toLocaleString('ko-KR'):'')+'</small></div><div class="ah-cart-qty"><button type="button" class="btn subtle" data-ah-action="minus" data-ah-code="'+esc(code)+'" aria-label="'+esc(p.name)+' 수량 줄이기" '+(qty===1?'disabled':'')+'>−</button><span>'+qty+'</span><button type="button" class="btn subtle" data-ah-action="plus" data-ah-code="'+esc(code)+'" aria-label="'+esc(p.name)+' 수량 늘리기" '+(qty>=99?'disabled':'')+'>+</button></div><button type="button" class="btn outline" data-ah-action="remove" data-ah-code="'+esc(code)+'" style="justify-self:start;font-size:12px">삭제</button><div class="ah-cart-sub">'+(n===null?'합계 제외':money(n*qty))+'</div></div>';
    }).join('')||'<p style="text-align:center;padding:30px 0;color:#6C6274">아직 담긴 상품이 없어요.</p>';
    get('ah-cart-total-label').textContent=s.missing?'확인된 가격 합계':'예상 합계';
    get('ah-cart-total').textContent=s.count&&s.count===s.missing?'미확인':money(s.sum);
    get('ah-cart-pv').textContent='PV 합계 '+s.pv.toLocaleString('ko-KR',{maximumFractionDigits:4})+(s.pvMissing?' (PV 미확인 '+s.pvMissing+'개 제외)':'');
    get('ah-cart-missing').textContent=s.missing?'가격 미확인 또는 선택한 가격 기준이 없는 상품 '+s.missing+'개는 합계에서 제외됐어요.':'';
    get('ah-cart-clear').disabled=!s.count;get('ah-cart-copy').disabled=!s.count;
    if(!storageOK)get('ah-cart-message').textContent='브라우저 저장 기능을 사용할 수 없어 새로고침하면 목록이 사라질 수 있습니다.';
    syncButtons();
  }
  function add(code){
    if(!byCode.has(code))return;
    const n=cart.get(code)||0;if(n>=99)return;
    cart.set(code,n+1);save();renderCart();live.textContent=byCode.get(code).name+' 장바구니에 담았습니다. 총 '+stats().count+'개';
  }
  function augment(root,detail=false){
    if(!root)return;
    if(detail){
      const node=root.querySelector('.detail-intro > div:last-child');
      const title=root.querySelector('.detail-intro h2');
      if(!node||!title||node.querySelector('[data-ah-add]'))return;
      const code=(root.querySelector('.detail-intro p')?.textContent||'').match(/^제품번호\s+([^\s·]+)/)?.[1];
      if(!byCode.has(code))return;
      const btn=document.createElement('button');btn.type='button';btn.className='ah-cart-add';btn.style.marginTop='10px';btn.dataset.ahAdd=code;node.append(btn);
    }else{
      root.querySelectorAll('.prod-actions').forEach(node=>{
        const code=node.querySelector('[data-detail]')?.dataset.detail;
        if(!byCode.has(code)||node.querySelector('[data-ah-add]'))return;
        const btn=document.createElement('button');btn.type='button';btn.className='ah-cart-add';btn.dataset.ahAdd=code;node.append(btn);
      });
    }
    syncButtons();
  }
  for(const id of ['items','sharedItems','detailcontent']){
    const root=get(id);if(!root)continue;
    const detail=id==='detailcontent';
    augment(root,detail);
    new MutationObserver(()=>augment(root,detail)).observe(root,{childList:true});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-ah-add]');if(b){e.preventDefault();add(b.dataset.ahAdd);}
  });
  open.onclick=()=>{renderCart();if(!dialog.open)dialog.showModal();};
  get('ah-cart-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('change',e=>{if(e.target.name==='ah-cart-mode'){mode=e.target.value==='retail'?'retail':'member';save();renderCart();}});
  get('ah-cart-list').addEventListener('click',e=>{
    const b=e.target.closest('[data-ah-action]');if(!b)return;
    const code=b.dataset.ahCode,n=cart.get(code)||0;
    if(b.dataset.ahAction==='plus'&&n<99)cart.set(code,n+1);
    if(b.dataset.ahAction==='minus'&&n>1)cart.set(code,n-1);
    if(b.dataset.ahAction==='remove')cart.delete(code);
    save();renderCart();
    const next=[...get('ah-cart-list').querySelectorAll('[data-ah-action]')].find(x=>x.dataset.ahCode===code&&x.dataset.ahAction===b.dataset.ahAction&&!x.disabled);
    if(next)next.focus();else get('ah-cart-close').focus();
  });
  get('ah-cart-clear').onclick=()=>{if(cart.size&&window.confirm('장바구니의 상품을 모두 비울까요?')){cart.clear();save();renderCart();}};
  get('ah-cart-copy').onclick=async()=>{
    const s=stats();
    const lines=['아로마 하루 장바구니 ('+(mode==='member'?'회원가':'소비자가')+' 기준)',...Array.from(cart,([code,qty])=>{const p=byCode.get(code),n=price(p,mode);return p.name+' (#'+code+') × '+qty+' = '+(n===null?'가격 확인 필요':money(n*qty));}),'확인된 가격 합계: '+(s.count===s.missing?'미확인':money(s.sum))+(s.missing?' (미확인 '+s.missing+'개 제외)':''),'PV 합계: '+s.pv.toLocaleString('ko-KR')+(s.pvMissing?' (미확인 '+s.pvMissing+'개 제외)':''),'상품 목록이며 주문·결제 내역이 아닙니다.'];
    const value=lines.join('\n');
    try{await navigator.clipboard.writeText(value);get('ah-cart-message').textContent='상품 목록을 복사했어요.';}
    catch(e){window.prompt('상품 목록을 복사하세요.',value);}
  };
  renderCart();
})();
