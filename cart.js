/* Aromaharu shopping list, v5. No order or payment is submitted. */
(() => {
  'use strict';
  const key = 'aromaharu.cart.v1', cart = new Map();
  const get = id => document.getElementById(id);
  const transferAccount = Object.freeze({bank:'국민은행',number:'49100-01-377483',holder:'김경숙'});
  const number = v => v == null || String(v).trim() === '' || !Number.isFinite(Number(v)) || Number(v)<0 ? null : Number(v);
  const money = n => n.toLocaleString('ko-KR') + '원';
  const fmt = n => n.toLocaleString('ko-KR',{maximumFractionDigits:8});
  const shown = (v,format=fmt) => v===null?'미확인':format(v);
  const totalText = (s,k,format=fmt) => (s.count>0&&s[k+'Missing']===s.count?'미확인':format(s[k]))+(s[k+'Missing']?' (미확인 '+s[k+'Missing']+'개 제외)':'');
  let storageOK = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key)||'{}');
    for(const pair of Array.isArray(saved.items)?saved.items:[]) {
      if(Array.isArray(pair) && byCode.has(pair[0]) && Number.isInteger(pair[1]) && pair[1]>0) cart.set(pair[0],Math.min(99,pair[1]));
    }
  } catch(e) { storageOK=false; }
  function save(){
    try { localStorage.setItem(key,JSON.stringify({items:[...cart]})); }
    catch(e){storageOK=false;}
  }
  const css=document.createElement('style');
  css.textContent=`
  .ah-cart-open,.ah-cart-add{border:1px solid #B497C6;border-radius:10px;background:#EDE2F3;color:#493454;font-weight:700;padding:9px 12px;min-height:40px;cursor:pointer}
  .ah-cart-open{background:#fff;white-space:nowrap;min-height:44px}
  .ah-cart-add:hover,.ah-cart-open:hover{background:#DCC8E8}
  .ah-cart-add:focus-visible,.ah-cart-open:focus-visible,#ah-cart button:focus-visible{outline:3px solid #9572AC;outline-offset:2px}
  .ah-cart-add:disabled{opacity:.6;cursor:default}
  #ah-cart{position:fixed;inset:0;transform:none;margin:auto;width:min(650px,95vw);height:fit-content;min-height:0;max-height:88vh;max-height:88dvh;padding:0;border:0;border-radius:18px;background:white;color:#3F3249;overflow:hidden}
  #ah-cart[open]{display:flex;flex-direction:column}
  #ah-cart::backdrop{background:rgba(40,26,49,.5)}
  #ah-cart .ah-cart-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #E8DFF0;gap:8px;flex-shrink:0}
  #ah-cart h2{font-size:21px;margin:0}
  #ah-cart .ah-cart-body{padding:16px 20px;overflow:auto;min-height:0;flex:1 1 auto;overscroll-behavior:contain}
  #ah-cart .ah-cart-foot{padding:14px 20px 20px;border-top:1px solid #E8DFF0;flex-shrink:0}
  #ah-cart .ah-cart-summary{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}
  #ah-cart .ah-cart-summary>div{display:flex;flex-direction:column;gap:4px;padding:6px 0;min-width:0}
  #ah-cart .ah-cart-summary strong{font-size:18px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
  #ah-cart .ah-cart-credit{color:#68477F;background:#F3EBF8;border-radius:10px;padding:8px 10px!important}
  #ah-cart .ah-credit-icon{width:17px;height:20px;fill:#9D74B1;vertical-align:middle;margin-right:4px}
  #ah-cart .ah-cart-line{display:block;margin:4px 0}
  #ah-cart .ah-cart-credit-line{font-weight:700;color:#68477F}
  #ah-cart .ah-cart-foot{overflow:auto;max-height:50vh;max-height:50dvh;overscroll-behavior:contain}
  #ah-cart .ah-cart-note:empty{display:none}
  #ah-cart .ah-cart-transfer{margin-top:14px;padding:12px 13px;border:1px solid #E4D9EB;border-radius:12px;background:#FAF7FC;min-width:0}
  #ah-cart .ah-cart-transfer h3{font-size:14px;margin:0 0 8px;color:#493454}
  #ah-cart .ah-cart-transfer-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;justify-content:space-between}
  #ah-cart .ah-cart-transfer-info{display:flex;flex-direction:column;gap:3px;min-width:0}
  #ah-cart .ah-cart-transfer-number{font-size:17px;font-weight:800;letter-spacing:.2px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;user-select:text}
  #ah-cart #ah-cart-copy-account{min-height:40px;padding:8px 10px;font-size:12px;flex-shrink:0}
  #ah-cart .ah-cart-transfer .ah-cart-note{margin-top:7px}
  @media(max-width:540px){#ah-cart .ah-cart-transfer-number{font-size:16px}#ah-cart .ah-cart-transfer{padding:10px}}
  @media(max-width:540px){#ah-cart .ah-cart-summary strong{font-size:15px}#ah-cart .ah-cart-summary{gap:5px 10px}#ah-cart .ah-cart-foot{max-height:46dvh}}
  #ah-cart .ah-cart-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px 14px;padding:13px 0;border-bottom:1px solid #EEE7F2}
  #ah-cart .ah-cart-product{display:flex;gap:12px;align-items:flex-start;min-width:0}
  #ah-cart .ah-cart-info{min-width:0;flex:1}
  #ah-cart .ah-cart-photo{width:86px;height:104px;flex:0 0 86px;display:flex;align-items:center;justify-content:center;background:white;border:1px solid #EEE7F2;border-radius:9px;overflow:hidden}
  #ah-cart .ah-cart-photo img{width:100%;height:100%;object-fit:contain}
  #ah-cart .ah-cart-photo [hidden]{display:none}
  #ah-cart .ah-cart-photo span{font-size:10px;color:#796D81;text-align:center;padding:4px}
  #ah-cart .ah-cart-qty{align-self:start}
  @media(max-width:540px){#ah-cart .ah-cart-row{grid-template-columns:minmax(0,1fr);gap:8px}#ah-cart .ah-cart-photo{width:76px;height:92px;flex-basis:76px}#ah-cart .ah-cart-qty{justify-content:flex-end}#ah-cart .ah-cart-row>button{grid-row:3;margin-top:-43px;align-self:center}}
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
  @media(max-width:540px){#ah-cart{top:auto;right:0;bottom:max(12px,env(safe-area-inset-bottom,0px));left:0;transform:none;width:calc(100% - 20px);max-width:calc(100% - 20px);height:fit-content;min-height:0;max-height:calc(100vh - 32px);max-height:min(88dvh,calc(100dvh - 24px - env(safe-area-inset-bottom,0px)));border-radius:20px;margin:0 auto;overflow:hidden}#ah-cart .ah-cart-head{padding-top:12px;padding-bottom:12px}#ah-cart .ah-cart-head,#ah-cart .ah-cart-body,#ah-cart .ah-cart-foot{padding-left:14px;padding-right:14px}#ah-cart .ah-cart-foot{padding-bottom:16px}.ah-cart-open{font-size:13px}.ah-cart-add{font-size:12px;padding:8px}}
  `;
  document.head.append(css);
  const open=document.createElement('button');
  open.type='button';open.className='ah-cart-open';open.id='ah-cart-open';
  document.querySelector('header').append(open);
  const live=document.createElement('div');live.id='ah-cart-live';live.setAttribute('role','status');live.setAttribute('aria-live','polite');document.body.append(live);
  const dialog=document.createElement('dialog');dialog.id='ah-cart';dialog.setAttribute('aria-labelledby','ah-cart-title');
  const drop='<svg class="ah-credit-icon" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 0C17 9 2 20 2 29a16 16 0 0 0 32 0C34 20 19 9 18 0Z"/></svg>';
  dialog.innerHTML='<div class="ah-cart-head"><h2 id="ah-cart-title">장바구니</h2><button type="button" class="btn subtle" id="ah-cart-close">닫기 ✕</button></div><div class="ah-cart-body"><div id="ah-cart-list"></div></div><div class="ah-cart-foot"><div class="ah-cart-summary" aria-live="polite"><div><small>소비자가 합계</small><strong id="ah-cart-retail"></strong></div><div><small>회원가 합계</small><strong id="ah-cart-member"></strong></div><div><small>회원가 구매 시 절약액</small><strong id="ah-cart-saving"></strong></div><div class="ah-cart-credit"><small>'+drop+'물방울 크레딧 합계</small><strong id="ah-cart-credit"></strong></div><div><small>PV 합계</small><strong id="ah-cart-pv"></strong></div><div><small>총 상품 수량</small><strong id="ah-cart-count"></strong></div></div><p class="ah-cart-note" id="ah-cart-missing"></p><p class="ah-cart-note">등록된 정상 회원 크레딧 기준입니다. 할인 크레딧·배송비·재고·가입 조건은 별도 확인이 필요합니다. 이 홈페이지에서는 주문 접수 및 자동 결제가 이루어지지 않습니다.</p><div class="ah-cart-actions"><button type="button" class="btn subtle" id="ah-cart-clear">전체 비우기</button><button type="button" class="btn" id="ah-cart-copy">상품 목록 복사</button></div><p class="ah-cart-note" id="ah-cart-message" role="status"></p><section class="ah-cart-transfer" aria-labelledby="ah-cart-transfer-title"><h3 id="ah-cart-transfer-title">계좌이체 안내</h3><div class="ah-cart-transfer-row"><div class="ah-cart-transfer-info"><small>'+esc(transferAccount.bank)+'</small><strong class="ah-cart-transfer-number">'+esc(transferAccount.number)+'</strong><small>예금주: '+esc(transferAccount.holder)+'</small></div><button type="button" class="btn outline" id="ah-cart-copy-account">계좌번호 복사</button></div><p class="ah-cart-note">입금 전 주문 내용, 적용 가격, 배송비 및 최종 입금액을 판매자와 확인해 주세요. 카드 결제는 현재 지원하지 않습니다.</p><p class="ah-cart-note" id="ah-cart-account-message" role="status" aria-live="polite"></p></section></div>';
  document.body.append(dialog);
  function totals(items,lookup){
 const n=v=>v==null||String(v).trim()===''||!Number.isFinite(Number(v))||Number(v)<0?null:Number(v);
 const t={count:0,retail:0,member:0,credit:0,pv:0,saving:0,retailMissing:0,memberMissing:0,creditMissing:0,pvMissing:0,savingMissing:0};
 for(const [code,qty] of items){
  const p=lookup.get(code);if(!p)continue;
  t.count+=qty;
  const a=n(p.price_krw),b=n(p.member_price_krw),c=n(p.member_credit),v=n(p.pv);
  for(const [k,val] of [['retail',a],['member',b],['credit',c],['pv',v]]){
   if(val===null)t[k+'Missing']+=qty;else t[k]+=val*qty;
  }
  if(a===null||b===null)t.savingMissing+=qty;else t.saving+=(a-b)*qty;
 }
 return t;
}
  function stats(){return totals(cart,byCode);}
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
    get('ah-cart-list').innerHTML=[...cart].map(([code,qty])=>{
      const p=byCode.get(code),a=number(p.price_krw),b=number(p.member_price_krw),c=number(p.member_credit),v=number(p.pv);
      const line=(label,value,format=fmt)=>'<small class="ah-cart-line">'+label+' '+shown(value,format)+(value===null?'':' × '+qty+' = <b>'+format(value*qty)+'</b>')+'</small>';
      const img=p.image_path?'<img src="'+esc(p.image_path)+'" alt="'+esc(p.name)+' 제품 사진" loading="lazy"><span hidden>사진 불러오기 실패</span>':'<span>제품 사진 미확보</span>';
      return '<div class="ah-cart-row"><div class="ah-cart-product"><div class="ah-cart-photo">'+img+'</div><div class="ah-cart-info"><div class="ah-cart-name">'+esc(p.name)+'</div><small>#'+esc(code)+(p.volume?' · '+esc(p.volume):'')+'</small>'+line('소비자가',a,money)+line('회원가',b,money)+'<div class="ah-cart-credit-line">'+line(drop+'물방울',c)+'</div>'+line('PV',v)+'</div></div><div class="ah-cart-qty"><button type="button" class="btn subtle" data-ah-action="minus" data-ah-code="'+esc(code)+'" aria-label="'+esc(p.name)+' 수량 줄이기" '+(qty===1?'disabled':'')+'>−</button><span>'+qty+'</span><button type="button" class="btn subtle" data-ah-action="plus" data-ah-code="'+esc(code)+'" aria-label="'+esc(p.name)+' 수량 늘리기" '+(qty>=99?'disabled':'')+'>+</button></div><button type="button" class="btn outline" data-ah-action="remove" data-ah-code="'+esc(code)+'" style="justify-self:start;font-size:12px">삭제</button></div>';
    }).join('')||'<p style="text-align:center;margin:0;padding:16px 0;color:#6C6274">아직 담긴 상품이 없어요.</p>';
    get('ah-cart-list').querySelectorAll('.ah-cart-photo img').forEach(img=>{
      const fail=()=>{img.hidden=true;img.nextElementSibling.hidden=false;};
      img.addEventListener('error',fail,{once:true});
      if(img.complete&&!img.naturalWidth)fail();
    });
    for(const k of ['retail','member','saving','credit','pv']){
      get('ah-cart-'+k).textContent=totalText(s,k,['retail','member','saving'].includes(k)?money:fmt);
    }
    get('ah-cart-count').textContent=s.count+'개';
    get('ah-cart-missing').textContent=['retail','member','saving','credit','pv'].some(k=>s[k+'Missing'])?'미확인 항목은 각 합계에서 제외했습니다. 절약액은 두 가격이 모두 확인된 상품에 대해서만 계산합니다.':'';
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
  get('ah-cart-copy-account').onclick=async()=>{
    try{await navigator.clipboard.writeText(transferAccount.number);get('ah-cart-account-message').textContent='계좌번호를 복사했어요.';}
    catch(e){window.prompt('계좌번호를 복사하세요.',transferAccount.number);}
  };
  get('ah-cart-copy').onclick=async()=>{
    const s=stats();
    const lines=['아로마 하루 장바구니',...Array.from(cart,([code,qty])=>{
      const p=byCode.get(code);
      return p.name+' (#'+code+') × '+qty+' | 소비자가 '+shown(number(p.price_krw),money)+' | 회원가 '+shown(number(p.member_price_krw),money)+' | 물방울 '+shown(number(p.member_credit))+' /개 | PV '+shown(number(p.pv))+' /개';
    }),'소비자가 합계: '+totalText(s,'retail',money),'회원가 합계: '+totalText(s,'member',money),'절약액: '+totalText(s,'saving',money),'물방울 크레딧 합계: '+totalText(s,'credit'),'PV 합계: '+totalText(s,'pv'),'총 수량: '+s.count+'개','정상 회원 크레딧 기준. 상품 목록이며 주문·결제 내역이 아닙니다.'];
    const value=lines.join('\n');
    try{await navigator.clipboard.writeText(value);get('ah-cart-message').textContent='상품 목록을 복사했어요.';}
    catch(e){window.prompt('상품 목록을 복사하세요.',value);}
  };
  renderCart();
})();
