/* Aromaharu cart v19: owner-only web-app integration test; public order flow remains unchanged. */
(() => {
  'use strict';
  const key = 'aromaharu.cart.v1', cart = new Map();
  const get = id => document.getElementById(id);
  const orderTestMode = new URLSearchParams(location.search).get('order-test') === '1';
  const orderEndpoint = 'https://script.google.com/macros/s/AKfycbyjejQincX9gYqiOaEoGvn8MOvKr3uoKJOWrCq0xdMbkml2iJgp7uBbfbvS45-aM0vQpw/exec';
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
  #ah-cart{position:fixed;inset:0;transform:none;margin:auto;box-sizing:border-box;width:min(650px,95vw);height:fit-content;min-height:0;max-height:88vh;max-height:88dvh;padding:0;border:0;border-radius:18px;background:white;color:#3F3249;overflow:hidden}
  #ah-cart[open]{display:flex;flex-direction:column}
  #ah-cart::backdrop{background:rgba(40,26,49,.5)}
  #ah-cart .ah-cart-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 auto;padding:8px 16px;border-bottom:1px solid #E8DFF0}
  #ah-cart h2{font-size:19px;line-height:1.25;margin:0}
  #ah-cart .ah-count{font-size:14px;font-weight:600;color:#68477F;white-space:nowrap}
  #ah-cart .ah-cart-body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 16px}
  #ah-cart .ah-cart-foot{flex:0 0 auto;box-sizing:border-box;overflow:visible;padding:10px 16px 12px;border-top:1px solid #E8DFF0;background:white}
  #ah-cart .ah-cart-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 8px}
  #ah-cart .ah-cart-summary>div{display:flex;align-items:baseline;justify-content:space-between;gap:4px;min-width:0;background:#F8F4FA;border-radius:7px;padding:6px 8px;flex-wrap:wrap}
  #ah-cart .ah-cart-summary small{min-width:0;font-size:15px;font-weight:600;color:#493454;line-height:1.25}
  #ah-cart .ah-cart-summary strong{flex:0 1 auto;margin-left:auto;font-size:18px;line-height:1.25;text-align:right;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
  #ah-cart .ah-cart-summary .ah-label-mobile{display:none}
  #ah-cart .ah-cart-summary .ah-cart-credit{color:#68477F;background:#F0E6F5}
  #ah-cart .ah-credit-icon{width:13px;height:17px;fill:#9D74B1;vertical-align:-3px;margin-right:4px}
  #ah-cart .ah-cart-row{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #EEE7F2}
  #ah-cart .ah-cart-row:last-child{border-bottom:0}
  #ah-cart .ah-cart-info{min-width:0;flex:1}
  #ah-cart .ah-cart-photo{width:64px;height:78px;flex:0 0 64px;display:flex;align-items:center;justify-content:center;background:white;border:1px solid #EEE7F2;border-radius:9px;overflow:hidden}
  #ah-cart .ah-cart-photo img{width:100%;height:100%;object-fit:contain}
  #ah-cart .ah-cart-photo [hidden]{display:none}
  #ah-cart .ah-cart-photo span{font-size:10px;color:#796D81;text-align:center;padding:4px}
  #ah-cart .ah-cart-name{font-size:17px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
  #ah-cart small{font-size:14px;color:#574B60;line-height:1.3}
  #ah-cart .ah-cart-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px 6px;margin-top:4px}
  #ah-cart .ah-cart-line{font-size:15px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
  #ah-cart .ah-cart-line b{font-weight:700;color:#3F3249}
  #ah-cart .ah-cart-credit-line,#ah-cart .ah-cart-credit-line b{font-size:16px;font-weight:700;color:#68477F}
  #ah-cart .ah-cart-controls{display:flex;align-items:center;gap:4px;margin-top:5px}
  #ah-cart .ah-cart-controls span{min-width:1.5em;text-align:center;font-size:16px;font-variant-numeric:tabular-nums}
  #ah-cart button{cursor:pointer}
  #ah-cart button:disabled{opacity:.5;cursor:default}
  #ah-cart .btn{box-sizing:border-box;min-height:38px;padding:5px 9px;font-size:14px;line-height:1.2}
  #ah-cart .ah-cart-controls .btn{min-width:38px}
  #ah-cart .ah-cart-controls [data-ah-action="remove"]{margin-left:auto}
  #ah-cart .ah-cart-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px}
  #ah-cart .ah-cart-note{font-size:13px;color:#574B60;margin:5px 0 0;line-height:1.35}
  #ah-cart #ah-cart-order{grid-column:1/-1;background:#78548E;color:white;min-height:46px;font-size:16px;font-weight:700}
  #ah-cart .ah-cart-note:empty{display:none}
  #ah-cart-live{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
  @media(max-width:540px){
    #ah-cart{top:auto;right:0;bottom:max(12px,env(safe-area-inset-bottom,0px));left:0;width:calc(100% - 20px);max-width:none;height:fit-content;max-height:calc(90vh - 12px);max-height:min(92dvh,calc(100dvh - 24px - env(safe-area-inset-bottom,0px)));border-radius:20px;margin:0 auto}
    #ah-cart .ah-cart-head{height:auto;min-height:54px;box-sizing:border-box;padding:8px 12px}
    #ah-cart #ah-cart-close{flex:0 0 auto;min-height:38px;padding:6px 11px;font-size:14px;line-height:1.2}
    #ah-cart #ah-cart-close:focus-visible{outline-offset:-3px}
    #ah-cart .ah-cart-body{padding:0 10px}
    #ah-cart .ah-cart-foot{padding:8px 10px 10px}
    #ah-cart .ah-cart-photo{width:54px;height:70px;flex-basis:54px}
    #ah-cart .ah-cart-summary small{font-size:13px}
    #ah-cart .ah-cart-summary strong{font-size:16px}
    #ah-cart .ah-cart-summary>div{padding:5px 6px;gap:2px 4px}
    #ah-cart .ah-cart-actions{margin-top:7px}
    #ah-cart .ah-cart-note{margin-top:4px}
    #ah-cart .ah-cart-line{font-size:15px}
    #ah-cart .ah-cart-controls .btn{min-height:42px;min-width:42px}
    .ah-cart-open{font-size:13px}
    .ah-cart-add{font-size:12px;padding:8px}
  }
  /* Compact mobile summary: match the desktop single-line label/value rhythm. */
  @media(max-width:540px){
    #ah-cart .ah-cart-foot{display:flex;flex-direction:column;gap:6px;padding:8px 10px 10px}
    #ah-cart .ah-cart-summary{gap:4px 5px;grid-auto-rows:auto}
    #ah-cart .ah-cart-summary>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;align-content:center;gap:3px;min-height:32px;padding:4px 6px}
    #ah-cart .ah-cart-summary small{font-size:13px;font-weight:600;line-height:1.2}
    #ah-cart .ah-cart-summary strong{font-size:17px;font-weight:750;line-height:1.2;justify-self:end;margin-left:0;max-width:100%;overflow-wrap:anywhere}
    #ah-cart .ah-cart-summary .ah-cart-credit strong{font-size:19px}
    #ah-cart .ah-cart-summary .ah-label-desktop{display:none}
    #ah-cart .ah-cart-summary .ah-label-mobile{display:inline}
    #ah-cart .ah-cart-summary .ah-credit-icon{width:11px;height:14px;margin-right:2px}
    #ah-cart .ah-cart-actions{gap:6px;margin-top:0}
    #ah-cart .ah-cart-actions .btn{min-height:42px;font-size:15px}
    #ah-cart #ah-cart-order{min-height:46px;font-size:16px}
    #ah-cart .ah-cart-note{margin:0;font-size:12px;line-height:1.3}
  }
  @media(max-width:540px) and (max-height:600px){
    #ah-cart .ah-cart-foot{gap:4px;padding:6px 8px 8px}
    #ah-cart .ah-cart-summary>div{min-height:29px;padding:3px 5px}
    #ah-cart .ah-cart-actions .btn{min-height:38px}
    #ah-cart #ah-cart-order{min-height:42px}
  }
  @media(max-width:380px){
    #ah-cart .ah-cart-values{grid-template-columns:minmax(0,1fr)}
  }
  @media(max-height:480px) and (min-width:541px){
    #ah-cart{max-height:96dvh}
    #ah-cart .ah-cart-summary>div{padding:3px 6px;gap:2px 5px}
    #ah-cart .ah-cart-foot{padding:5px 12px 7px}
    #ah-cart .ah-cart-actions{grid-template-columns:1fr 1fr 2fr;margin-top:4px}
    #ah-cart #ah-cart-order{grid-column:auto}
  }
  `;
  css.textContent+=`
  #ah-cart .ah-cart-summary .ah-sale-total{grid-column:1/-1;background:#eee2f5;color:#62377b;display:flex;align-items:center;flex-wrap:wrap;padding:6px 9px}
  #ah-cart .ah-sale-total small{font-size:14px;color:inherit}
  #ah-cart .ah-sale-total strong{margin-left:auto;font-size:23px;font-weight:850}
  #ah-cart .ah-cart-values .ah-sale-line{grid-column:1/-1;color:#693b85;font-weight:700;font-size:16px;overflow-wrap:anywhere}
  @media(max-width:540px){#ah-cart .ah-cart-summary>div:not(.ah-sale-total){display:flex;flex-wrap:wrap}#ah-cart .ah-cart-summary strong{margin-left:auto}}
  #ah-cart .ah-cart-line b{white-space:nowrap}
  #ah-cart .ah-sale-line span{word-break:keep-all;white-space:normal}
  @media(max-width:540px){#ah-cart .ah-sale-line span{display:block}}
  @media(max-height:600px){#ah-cart[open]{overflow-y:auto;display:block}#ah-cart #ah-cart-list{overflow:visible;max-height:none}}
  `;
  document.head.append(css);
  const open=document.createElement('button');
  open.type='button';open.className='ah-cart-open';open.id='ah-cart-open';
  document.querySelector('header').append(open);
  const live=document.createElement('div');live.id='ah-cart-live';live.setAttribute('role','status');live.setAttribute('aria-live','polite');document.body.append(live);
  const dialog=document.createElement('dialog');dialog.id='ah-cart';dialog.setAttribute('aria-labelledby','ah-cart-title');
  const drop='<svg class="ah-credit-icon" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 0C17 9 2 20 2 29a16 16 0 0 0 32 0C34 20 19 9 18 0Z"/></svg>';
  dialog.innerHTML=`
    <div class="ah-cart-head">
      <h2 id="ah-cart-title">장바구니 <span class="ah-count" aria-live="polite">총 <span id="ah-cart-count"></span></span></h2>
      <button type="button" class="btn subtle" id="ah-cart-close">닫기 ✕</button>
    </div>
    <div class="ah-cart-body" tabindex="0" role="region" aria-label="담은 상품"><div id="ah-cart-list"></div></div>
    <div class="ah-cart-foot" role="region" aria-label="장바구니 합계와 주문">
      <div class="ah-cart-summary" aria-live="polite">
        <div><small><span class="ah-label-desktop">소비자가 합계</span><span class="ah-label-mobile">소비자가</span></small><strong id="ah-cart-retail"></strong></div>
        <div><small><span class="ah-label-desktop">회원가 합계</span><span class="ah-label-mobile">회원가</span></small><strong id="ah-cart-member"></strong></div>
        <div><small>PV</small><strong id="ah-cart-pv"></strong></div>
        <div class="ah-cart-credit"><small>${drop}<span class="ah-label-desktop">물방울 크레딧</span><span class="ah-label-mobile">물방울</span></small><strong id="ah-cart-credit"></strong></div>
        <div class="ah-sale-total"><small>판매가 합계</small><strong id="ah-cart-sale"></strong></div>
      </div>
      <p class="ah-cart-note">판매가 기준 주문 · 재고 확인 후 입금 <span id="ah-cart-missing"></span></p>
      <div class="ah-cart-actions">
        <button type="button" class="btn subtle" id="ah-cart-clear">전체 비우기</button>
        <button type="button" class="btn" id="ah-cart-copy">상품 목록 복사</button>
         <button type="button" class="btn" id="ah-cart-order">무통장 입금 주문서 작성</button>
      </div>
      <p class="ah-cart-note" id="ah-cart-message" role="status"></p>
    </div>`;
  document.body.append(dialog);
  function totals(items,lookup){
 const n=v=>v==null||String(v).trim()===''||!Number.isFinite(Number(v))||Number(v)<0?null:Number(v);
 const t={count:0,sale:0,saleMissing:0,retail:0,member:0,credit:0,pv:0,saving:0,retailMissing:0,memberMissing:0,creditMissing:0,pvMissing:0,savingMissing:0};
 for(const [code,qty] of items){
  const p=lookup.get(code);if(!p)continue;
  t.count+=qty;
  const a=n(p.price_krw),b=n(p.member_price_krw),c=n(p.member_credit),v=n(p.pv),unit=salePrice(p);
  for(const [k,val] of [['sale',unit],['retail',a],['member',b],['credit',c],['pv',v]]){
   if(val===null)t[k+'Missing']+=qty;else t[k]+=val*qty;
  }
  if(a===null||unit===null)t.savingMissing+=qty;else t.saving+=(a-unit)*qty;
 }
 return t;
}
  function saleLine(p,qty){
    const unit=salePrice(p);
    return saleLabel(p)+(unit===null?'':' × '+qty+' = '+money(unit*qty));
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
      const line=(label,value,format=fmt,extra='')=>
        `<small class="ah-cart-line ${extra}">${label} <b>${shown(value,format)}</b>${qty>1&&value!==null?` × ${qty} = <b>${format(value*qty)}</b>`:''}</small>`;
      const img=p.image_path?'<img src="'+esc(p.image_path)+'" alt="'+esc(p.name)+' 제품 사진" loading="lazy"><span hidden>사진 불러오기 실패</span>':'<span>제품 사진 미확보</span>';
      return `<div class="ah-cart-row">
        <div class="ah-cart-photo">${img}</div>
        <div class="ah-cart-info">
          <div class="ah-cart-name">${esc(p.name)}</div>
          <small>#${esc(code)}${p.volume?' · '+esc(p.volume):''}</small>
          <div class="ah-cart-values">
            <small class="ah-cart-line ah-sale-line">판매가 <span>${saleLine(p,qty)}</span></small>
            ${line('소비자가',a,money)}${line('회원가',b,money)}
            ${line(drop+'물방울',c,fmt,'ah-cart-credit-line')}${line('PV',v)}
          </div>
          <div class="ah-cart-controls">
            <button type="button" class="btn subtle" data-ah-action="minus" data-ah-code="${esc(code)}" aria-label="${esc(p.name)} 수량 줄이기" ${qty===1?'disabled':''}>−</button>
            <span>${qty}</span>
            <button type="button" class="btn subtle" data-ah-action="plus" data-ah-code="${esc(code)}" aria-label="${esc(p.name)} 수량 늘리기" ${qty>=99?'disabled':''}>+</button>
            <button type="button" class="btn outline" data-ah-action="remove" data-ah-code="${esc(code)}" aria-label="${esc(p.name)} 삭제">삭제</button>
          </div>
        </div>
      </div>`;
    }).join('')||'<p style="text-align:center;margin:0;padding:16px 0;color:#6C6274">아직 담긴 상품이 없어요.</p>';
    get('ah-cart-list').querySelectorAll('.ah-cart-photo img').forEach(img=>{
      const fail=()=>{img.hidden=true;img.nextElementSibling.hidden=false;};
      img.addEventListener('error',fail,{once:true});
      if(img.complete&&!img.naturalWidth)fail();
    });
    get('ah-cart-sale').textContent=s.saleMissing?'확인 필요':money(s.sale);
    for(const k of ['retail','member','pv','credit']){
      const field=get('ah-cart-'+k);
      const full=totalText(s,k,['retail','member'].includes(k)?money:fmt);
      field.textContent=s[k+'Missing']?full.split(' (')[0]+'*':full;
      field.setAttribute('aria-label',full);
      field.title=full;
    }
    get('ah-cart-count').textContent=s.count+'개';
    get('ah-cart-missing').textContent=s.saleMissing?' · 가입 전용 또는 가격 미확인 상품을 빼 주세요.':['retail','member','pv','credit'].some(k=>s[k+'Missing'])?'* 미확인 제외':'';
    get('ah-cart-clear').disabled=!s.count;get('ah-cart-copy').disabled=!s.count;get('ah-cart-order').disabled=!s.count||!!s.saleMissing;
    get('ah-cart-order').title=s.saleMissing?'가입 전용 또는 판매가 미확인 상품은 주문할 수 없습니다.':'';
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
  get('ah-cart-clear').onclick=()=>{if(cart.size)showSiteDialog({title:'장바구니의 상품을 모두 비울까요?',accept:'모두 비우기',onAccept:()=>{cart.clear();save();renderCart();}});};
  get('ah-cart-copy').onclick=async()=>{
    const s=stats();
    const lines=['아로마 하루 장바구니',...Array.from(cart,([code,qty])=>{
      const p=byCode.get(code);
      return p.name+' (#'+code+') × '+qty+' | 판매가 '+saleLine(p,qty)+' | 소비자가 '+shown(number(p.price_krw),money)+' | 회원가 '+shown(number(p.member_price_krw),money)+' | 물방울 '+shown(number(p.member_credit))+' /개 | PV '+shown(number(p.pv))+' /개';
    }),'소비자가 합계: '+totalText(s,'retail',money),'회원가 합계: '+totalText(s,'member',money),'판매가 합계: '+(s.saleMissing?'확인 필요':money(s.sale)),'물방울 크레딧 합계: '+totalText(s,'credit'),'PV 합계: '+totalText(s,'pv'),'총 수량: '+s.count+'개','정상 회원 크레딧 기준. 상품 목록이며 주문·결제 내역이 아닙니다.'];
    const value=lines.join('\n');
    try{await navigator.clipboard.writeText(value);get('ah-cart-message').textContent='상품 목록을 복사했어요.';}
    catch(e){showSiteDialog({title:'상품 목록을 복사하세요.',value});}
  };

  // Public orders use manual sharing. Only the existing test mode posts to Apps Script.
  const orderStyle=document.createElement('style');
  orderStyle.textContent=`
    #ah-order{position:fixed;inset:0;transform:none;box-sizing:border-box;width:min(590px,calc(100% - 24px));height:fit-content;min-height:0;max-height:92vh;max-height:92dvh;margin:auto;padding:0;border:0;border-radius:18px;color:#3F3249;background:white;overflow:hidden;isolation:isolate;clip-path:inset(0 round 18px)}
    #ah-order[open]{display:flex;flex-direction:column}
    #ah-order::backdrop{background:rgba(40,26,49,.55)}
    #ah-order .ah-order-head{position:relative;flex:0 0 auto;z-index:1;background:white;border-bottom:1px solid #E8DFF0;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px}
    #ah-order h2{margin:0;font-size:19px}
    #ah-order form{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:14px 16px;display:grid;align-content:start;gap:12px}
    #ah-order .ah-order-summary{border:1px solid #E8DFF0;border-radius:10px;padding:10px;background:#FAF7FC;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.55}
    #ah-order label{display:grid;gap:4px;font-size:14px;font-weight:650}
    #ah-order input:not([type=checkbox]),#ah-order textarea{box-sizing:border-box;width:100%;border:1px solid #BBA6C8;border-radius:8px;padding:10px;font-size:16px;color:#3F3249;background:white;min-height:44px}
    #ah-order textarea{resize:vertical;min-height:65px}
    #ah-order .ah-address-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}
    #ah-order .ah-address-row button{min-height:44px;white-space:nowrap}
    #ah-order .ah-address-search{height:420px;height:min(420px,62dvh);min-height:260px;border:1px solid #BBA6C8;border-radius:8px;overflow:hidden}
    #ah-order .ah-address-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
    #ah-order .ah-address-top button{min-height:36px}
    #ah-order #ah-address-status{color:#68477F}
    #ah-order .ah-order-consent{display:flex;align-items:flex-start;gap:8px;font-weight:400;font-size:13px;line-height:1.55}
    #ah-order .ah-order-consent input{margin-top:4px;width:18px;height:18px;flex:none}
    #ah-order p{margin:0;font-size:13px;line-height:1.55}
    #ah-order .ah-order-buttons{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
    #ah-order .ah-order-buttons button{min-height:48px;font-size:17px;font-weight:700;white-space:normal;background:#78548E;color:#fff;border-radius:10px}
    #ah-order .ah-order-warning{background:#F8F0DC;border-radius:8px;padding:10px}
    #ah-order .ah-order-pay{border:1px solid #CFB6DB;border-radius:10px;background:#F5EDF8;padding:12px;display:grid;gap:8px}
    #ah-order .ah-order-pay-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:14px}
    #ah-order .ah-order-total{border-top:1px solid #DCCBE5;padding-top:8px;font-weight:700}
    #ah-order .ah-order-total strong{font-size:23px;color:#68477F;font-variant-numeric:tabular-nums}
    #ah-order .ah-delivery-note{display:flex;align-items:flex-start;gap:6px;color:#68477F;word-break:keep-all;overflow-wrap:anywhere}
    #ah-order .ah-delivery-note svg{flex:none;margin-top:2px}
    #ah-order .ah-order-account{overflow-wrap:anywhere;font-size:14px}
    #ah-order #ah-order-copy-bank{min-height:42px}
    #ah-order #ah-order-text{font-size:14px;min-height:150px}
    #ah-order [hidden]{display:none!important}
    @media(max-width:540px){#ah-order{width:calc(100% - 20px);max-height:94dvh}#ah-order form{padding:12px}#ah-order .ah-order-head{padding:10px 12px}}
  `;
  document.head.append(orderStyle);
  const order=document.createElement('dialog');
  order.id='ah-order';order.setAttribute('aria-labelledby','ah-order-title');
  order.innerHTML=`
    <div class="ah-order-head"><h2 id="ah-order-title">무통장 입금 주문 요청</h2><button type="button" class="btn subtle" id="ah-order-back">장바구니로</button></div>
    <form id="ah-order-form">
      <div class="ah-order-summary" id="ah-order-summary"></div>
      <div class="ah-order-pay" aria-label="입금 금액 안내">
        <div class="ah-order-pay-row"><span>판매가 합계</span><strong id="ah-order-subtotal"></strong></div>
        <div class="ah-order-pay-row"><span>배송비</span><strong id="ah-order-shipping"></strong></div>
        <div class="ah-order-pay-row ah-order-total"><span>총 송금하실 금액</span><strong id="ah-order-total"></strong></div>
        <p>상품금액 50,000원 이하 배송비 4,500원 · 50,000원 초과 무료배송</p>
        <p class="ah-delivery-note">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 17H2V5h12v12H8M14 9h4l4 5v3h-2m-4 0h-2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>
          </svg>
          <span>주문하신 제품은 도테라 코리아 본사 공식몰을 통해 고객님의 배송지로 직접 배송됩니다.</span>
        </p>
        <div class="ah-order-account"><b>${esc(transferAccount.bank)} ${esc(transferAccount.number)}</b><br>예금주: ${esc(transferAccount.holder)}</div>
        <button type="button" class="btn outline" id="ah-order-copy-bank">계좌번호 복사</button>
        <p id="ah-order-bank-status" role="status" aria-live="polite"></p>
      </div>
      <p class="ah-order-warning">주문서를 판매자에게 직접 전달해야 합니다. 판매자가 재고와 주문 조건을 확인한 뒤 입금해 주세요. 자동 입금 확인이나 주문 자동 접수는 제공하지 않습니다.</p>
      <label>주문자 이름<input id="ah-order-name" autocomplete="name" maxlength="50" required></label>
      <label>연락처<input id="ah-order-phone" type="tel" autocomplete="tel" maxlength="30" required></label>
      <label>받는 분 이름 (주문자와 다르면 입력)<input id="ah-order-recipient" maxlength="50"></label>
      <div class="ah-address-row">
        <label>우편번호<input id="ah-order-postcode" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" placeholder="5자리" required></label>
        <button type="button" class="btn" id="ah-address-find">주소 검색</button>
      </div>
      <div id="ah-address-panel" hidden>
        <div class="ah-address-top"><b>도로명 · 건물명 검색</b><button type="button" class="btn subtle" id="ah-address-close">검색 닫기</button></div>
        <div class="ah-address-search" id="ah-address-embed"></div>
      </div>
      <p id="ah-address-status" role="status" aria-live="polite"></p>
      <label>도로명주소<input id="ah-order-address" autocomplete="address-line1" maxlength="200" required placeholder="주소 검색 또는 직접 입력"></label>
      <label>상세주소<input id="ah-order-detail" autocomplete="address-line2" maxlength="100" placeholder="동·호수, 층 등 (해당 시 입력)"></label>
      <label>입금 예정자 이름 (주문자와 다르면 입력)<input id="ah-order-payer" maxlength="50"></label>
      <label>배송 요청사항 (선택)<textarea id="ah-order-note" maxlength="200"></textarea></label>
      <p>입력한 주문 정보는 이 화면에서 주문서를 작성하기 위해 사용되며 이 홈페이지의 서버나 브라우저 저장소에 저장되지 않습니다. 주소 검색을 사용하면 카카오 우편번호 서비스에 검색어가 전달되며, 검색 없이 직접 입력할 수도 있습니다. 판매자에게 직접 전달한 정보는 주문·배송 처리를 위해 이용될 수 있습니다. 공개 게시판이나 단체 대화방에는 공유하지 마세요.</p>
      <label class="ah-order-consent"><input id="ah-order-consent" type="checkbox" required><span>주문서에 포함된 연락처와 배송정보를 판매자에게 비공개로 전달하는 것에 동의합니다.</span></label>
      <p>주문하기를 누르면 주문서 전달 화면이 열립니다. 판매자에게 직접 전송해야 주문 요청이 전달됩니다.</p>
      <div class="ah-order-buttons"><button type="submit" class="btn" id="ah-order-submit">주문하기</button></div>
      <p id="ah-order-status" role="status" aria-live="polite"></p>
      <label id="ah-order-fallback" hidden>자동 복사가 안 되면 아래 주문서를 직접 복사하세요.<textarea id="ah-order-text" readonly></textarea></label>
    </form>`;
  document.body.append(order);
  if(orderTestMode){
    order.querySelector('h2').textContent='관리자 모의 주문';
    order.querySelector('.ah-order-warning').textContent='테스트 전용입니다. 실제 개인정보나 입금은 사용하지 마세요. 아로마하루 구글 계정으로만 접수할 수 있습니다.';
    get('ah-order-submit').textContent='모의 주문 전송';
    get('ah-order-submit').parentElement.previousElementSibling.textContent='모의 주문 정보가 구글 주문관리 문서와 관리자 이메일로 전달됩니다. 새 탭에서 결과를 확인하세요.';
  }
  let orderItems=[],orderStats=null, orderRequestId=null;
  let postcodeLoader=null,addressGeneration=0;
  function loadPostcode(){
    if(typeof window.kakao?.Postcode==='function')return Promise.resolve(window.kakao.Postcode);
    if(postcodeLoader)return postcodeLoader;
    postcodeLoader=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
      script.async=true;
      script.onload=()=>{if(typeof window.kakao?.Postcode==='function')resolve(window.kakao.Postcode);else reject(new Error('postcode unavailable'));};
      script.onerror=()=>{script.remove();reject(new Error('postcode load failed'));};
      document.head.append(script);
    }).catch(error=>{postcodeLoader=null;throw error;});
    return postcodeLoader;
  }
  function closeAddressSearch(){
    addressGeneration++;
    get('ah-address-panel').hidden=true;
    get('ah-address-embed').replaceChildren();
    get('ah-address-find').disabled=false;
  }
  get('ah-address-close').onclick=()=>{closeAddressSearch();get('ah-address-status').textContent='';get('ah-address-find').focus();};
  get('ah-address-find').onclick=async()=>{
    const request=++addressGeneration;
    const button=get('ah-address-find'),status=get('ah-address-status'),panel=get('ah-address-panel'),target=get('ah-address-embed');
    button.disabled=true;status.textContent='주소 검색을 불러오는 중입니다.';
    try{
      const Postcode=await loadPostcode();
      if(request!==addressGeneration||!order.open)return;
      target.replaceChildren();panel.hidden=false;
      new Postcode({
        width:'100%',height:'100%',
        theme:{searchBgColor:'#78548E',queryTextColor:'#FFFFFF'},
        oncomplete:data=>{
          if(request!==addressGeneration||!order.open)return;
          get('ah-order-postcode').value=data.zonecode||'';
          get('ah-order-address').value=data.roadAddress||data.autoRoadAddress||data.address||data.jibunAddress||'';
          closeAddressSearch();
          status.textContent='주소가 입력되었습니다. 상세주소를 확인해 주세요.';
          get('ah-order-detail').focus();
        }
      }).embed(target,{autoClose:false});
      status.textContent='도로명, 지번 또는 건물명으로 검색하세요.';
      panel.scrollIntoView({block:'nearest'});
    }catch(e){
      if(request!==addressGeneration)return;
      closeAddressSearch();status.textContent='주소 검색을 불러오지 못했습니다. 우편번호와 주소를 직접 입력해 주세요.';
    }finally{if(request===addressGeneration)button.disabled=false;}
  };
  function orderProductLines(){
    return orderItems.map(([code,qty])=>{
      const p=byCode.get(code);
      return p.name+' (#'+code+') × '+qty+'개 | 판매가 '+saleLine(p,qty);
    });
  }
  function orderAmounts(s){
    if(!s.count||s.saleMissing||!Number.isSafeInteger(s.sale)||s.sale<0) return null;
    const shipping=s.sale<=50000?4500:0;
    return {subtotal:s.sale,shipping,total:s.sale+shipping};
  }
  function orderSummary(){
    return [...orderProductLines(),'총 상품 수량: '+orderStats.count+'개'].join('\n');
  }
  function startOrder(){
    const s=stats(),amounts=orderAmounts(s);
    if(!amounts){get('ah-cart-message').textContent='상품 가격이 확인되지 않아 주문금액을 계산할 수 없습니다.';return;}
    orderItems=[...cart];orderStats=s;orderRequestId=crypto.randomUUID();
    closeAddressSearch();get('ah-address-status').textContent='';
    get('ah-order-form').reset();
    get('ah-order-summary').textContent=orderSummary();
    get('ah-order-subtotal').textContent=money(amounts.subtotal);
    get('ah-order-shipping').textContent=amounts.shipping?money(amounts.shipping):'무료';
    get('ah-order-total').textContent=money(amounts.total);
    get('ah-order-bank-status').textContent='';
    get('ah-order-status').textContent='';
    get('ah-order-text').value='';get('ah-order-fallback').hidden=true;
    dialog.close();order.showModal();get('ah-order-form').scrollTop=0;
  }
  function orderText(){
    const val=id=>get('ah-order-'+id).value.trim();
    const name=val('name'),amounts=orderAmounts(orderStats);
    return ['[아로마 하루 무통장 입금 주문 요청]',
      ...orderProductLines(),'총 상품 수량: '+orderStats.count+'개',
      '주문자: '+name,'연락처: '+val('phone'),
      '받는 분: '+(val('recipient')||name),'우편번호: '+val('postcode'),'배송지: '+[val('address'),val('detail')].filter(Boolean).join(' '),
      '입금 예정자: '+(val('payer')||name),
      '배송 요청사항: '+(val('note')||'없음'),
      '판매가 합계: '+money(amounts.subtotal),
      '배송비: '+money(amounts.shipping),
      '총 송금액: '+money(amounts.total),
      '결제 방식: 계좌이체 (입금 전 판매자 확인)',
      '재고 및 주문 조건 확인 부탁드립니다.',
      '이 주문서는 입금 완료 또는 주문 확정 내역이 아닙니다.'].join('\n');
  }
  function validOrder(){
    const f=get('ah-order-form');
    for(const id of ['name','phone','postcode','address','detail']){
      const field=get('ah-order-'+id);
      field.value=field.value.trim();
    }
    return f.reportValidity();
  }
  async function copyOrder(){
    if(!validOrder())return;
    const value=orderText();
    try{
      await navigator.clipboard.writeText(value);
      get('ah-order-status').textContent='주문서를 복사했습니다. 판매자와의 비공개 대화에 붙여넣어 직접 보내 주세요. 아직 주문이 접수된 것은 아닙니다.';
      get('ah-order-fallback').hidden=true;get('ah-order-text').value='';
    }catch(e){
      get('ah-order-text').value=value;get('ah-order-fallback').hidden=false;
      get('ah-order-text').focus();get('ah-order-text').select();
      get('ah-order-status').textContent='아래 주문서를 직접 복사해 판매자에게 보내 주세요.';
    }
  }
  get('ah-cart-order').onclick=startOrder;
  get('ah-order-copy-bank').onclick=async()=>{
    try{await navigator.clipboard.writeText(transferAccount.number);get('ah-order-bank-status').textContent='계좌번호를 복사했어요.';}
    catch(e){showSiteDialog({title:'계좌번호를 복사하세요.',value:transferAccount.number});}
  };
  get('ah-order-back').onclick=()=>order.close();
  get('ah-order-form').addEventListener('submit',async e=>{
    e.preventDefault();
    if(!validOrder())return;
    if(orderTestMode){
      const val=id=>get('ah-order-'+id).value.trim();
      const amounts=orderAmounts(orderStats);
      const data={requestId:orderRequestId,name:'[모의 주문] '+val('name'),phone:val('phone'),email:'',address:[val('postcode'),val('address'),val('detail')].filter(Boolean).join(' '),items:orderSummary()+'\n판매가 합계 '+money(amounts.subtotal)+' / 배송비 '+money(amounts.shipping),subtotal:amounts.subtotal,shipping:amounts.shipping,quantity:orderStats.count,total:amounts.total,credit:totalText(orderStats,'credit'),note:'모의 주문입니다. 발송 금지. 받는 분: '+val('recipient')+' / 입금 예정자: '+val('payer')+' / '+val('note'),consent:get('ah-order-consent').checked,products:orderItems.map(([code,qty])=>({code:String(code),qty,salePrice:salePrice(byCode.get(code)),subtotal:salePrice(byCode.get(code))*qty}))};
      const post=document.createElement('form');post.method='POST';post.action=orderEndpoint;post.target='_blank';post.setAttribute('rel','noopener');
      const input=document.createElement('input');input.type='hidden';input.name='order';input.value=JSON.stringify(data);post.append(input);
      showSiteDialog({title:'모의 주문 확인',message:orderSummary()+'\n총 송금액 '+money(amounts.total),accept:'테스트 전송 ↗',form:post,
        onAccept:()=>{get('ah-order-status').textContent='새 탭에서 테스트 주문의 실제 접수 결과를 확인하세요.';}});
      return;
    }
    const amounts=orderAmounts(orderStats);
    showSiteDialog({title:'주문 내용 확인',message:orderSummary()+'\n판매가 합계 '+money(amounts.subtotal)+'\n배송비 '+money(amounts.shipping)+'\n총 송금액 '+money(amounts.total)+'\n\n주문서를 공유하거나 복사할까요?',accept:'공유 또는 복사',onAccept:async()=>{
    if(typeof navigator.share!=='function'){await copyOrder();return;}
    try{
      await navigator.share({text:orderText()});
      get('ah-order-status').textContent='공유 화면을 이용했습니다. 판매자에게 실제로 전달되었는지 확인해 주세요. 주문 자동 접수는 지원하지 않습니다.';
    }catch(e){
      if(e.name!=='AbortError')await copyOrder();
    }
    }});
  });
  order.addEventListener('close',()=>{
    closeAddressSearch();get('ah-address-status').textContent='';
    get('ah-order-form').reset();get('ah-order-text').value='';get('ah-order-fallback').hidden=true;
    get('ah-order-status').textContent='';orderItems=[];orderStats=null;
    if(!dialog.open){renderCart();dialog.showModal();}
  });

  renderCart();
})();
