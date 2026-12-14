(() => {
  'use strict';
  const {units,combinations} = AromaPointsEngine;
  const catalog = DATA.map(p=>({...p,cost:units(AROMA_POINTS[p.code])})).filter(p=>p.cost>0);
  const lookup = new Map(catalog.map(p=>[p.code,p]));
  const chosen = new Map();
  const format = n => (n/100).toLocaleString('ko-KR',{maximumFractionDigits:2})+'P';
  const normalize = s=>s.normalize('NFC').toLowerCase().replace(/\s/g,'');
  const dialog = document.createElement('dialog');
  dialog.id='pt-modal';
  dialog.setAttribute('aria-labelledby','pt-title');
  dialog.innerHTML=`
    <div class="pt-head"><h2 id="pt-title">포인트 계산기</h2>
      <button type="button" data-pt="reset">초기화</button><button type="button" data-pt="close" aria-label="포인트 계산기 닫기">닫기 ✕</button>
    </div>
    <div class="pt-balance">
      <label>보유 포인트<input id="pt-wallet" type="text" inputmode="decimal" placeholder="예: 100.25" autocomplete="off"></label>
      <div><span id="pt-used-label">사용 포인트</span><strong id="pt-used">0P</strong></div>
      <div aria-live="polite"><span id="pt-left-label">잔여 포인트</span><strong id="pt-left">—</strong></div>
    </div>
    <div id="pt-notice" role="status"></div>
    <div class="pt-scroll">
      <div id="pt-edit">
        <div class="pt-picked">
          <h3>꼭 포함할 제품 선택 <span id="pt-count"></span></h3>
          <div id="pt-chosen"></div>
        </div>
        <div id="pt-quick">
          <h3>선호 제품 · 빠른 선택</h3>
          <div id="pt-favorites"></div>
        </div>
        <div class="pt-search">
          <input type="search" id="pt-query" placeholder="제품명 또는 제품번호 검색" aria-label="필수 제품 검색">
          <button type="button" id="pt-found" aria-controls="pt-list" aria-expanded="true"></button>
        </div>
        <div id="pt-list"></div>
        <div class="pt-filters">
          <label>추가 추천 카테고리<select id="pt-category"><option value="">전체 카테고리</option></select></label>
          <label>추가 품목당 최대<input id="pt-limit" type="text" inputmode="numeric" value="1" aria-label="추가 추천 품목당 최대 수량"></label>
        </div>
        <button type="button" class="pt-primary" id="pt-go" data-pt="go">최적 조합 추천받기</button>
      </div>
      <div id="pt-results" aria-label="추천 결과" role="region" tabindex="-1"></div>
    </div>
    <div class="pt-foot">
      <p>가격표 기준 모의 계산입니다. 중복 구매와 수량 한도는 공식몰에서 확인해 주세요. 장바구니와 주문에는 반영되지 않습니다.</p>
    </div>`;
  const launch=document.createElement('button');
  launch.type='button';
  launch.id='pt-launch';
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 12h.2m3.8 0h.2m3.8 0h.2M8 16h.2m3.8 0h.2m3.8 0h.2"/></svg>포인트 계산기';
  document.querySelector('header .header-note').append(launch);
  document.body.append(dialog);
  const el = id=>dialog.querySelector('#pt-'+id);
  const scroller=dialog.querySelector('.pt-scroll');
  const wallet=el('wallet'), query=el('query'), category=el('category'), limit=el('limit');
  for(const cat of [...new Set(catalog.map(p=>p.category))].sort((a,b)=>a.localeCompare(b,'ko')))
    category.add(new Option(cat,cat));
  let showing=false, results=[];
  function card(p,mode,qty=1){
    const code=esc(p.code), name=esc(p.name);
    const control=mode==='choose'
      ? `<button type="button" data-pt="pick" ${chosen.has(p.code)?'disabled':''} aria-label="${name} 필수 선택">${chosen.has(p.code)?'선택됨':'+ 선택'}</button>`
      : mode==='picked' ? `<div class="pt-qty"><button type="button" data-pt="minus" aria-label="${name} 수량 줄이기" ${qty===1?'disabled':''}>−</button><input type="text" inputmode="numeric" value="${esc(String(qty))}" aria-label="${name} 수량"><button type="button" data-pt="plus" aria-label="${name} 수량 늘리기">+</button><button type="button" data-pt="remove" aria-label="${name} 선택 해제">✕</button></div>`
      : `<strong class="pt-line-total">${format(p.cost*qty)}</strong>`;
    return `<div class="pt-row" data-code="${code}">
      <img src="${esc(p.image_path)}" loading="lazy" alt="${name} 제품 사진">
      <div class="pt-info"><b>${mode==='result'&&chosen.has(p.code)?'<em>필수</em> ':''}${name}</b>
        <small>${esc(p.volume||'용량 미확인')} · #${code}</small>
        <span>차감 ${format(p.cost)}${mode==='result'?' × '+qty+'개':''}</span>
      </div>${control}</div>`;
  }
  const inCategory=p=>!category.value||p.category===category.value;
  function list(){
    const term=normalize(query.value);
    const visible=catalog.filter(p=>normalize([p.name,p.official_name,p.code,...(p.keywords||[])].join(' ')).includes(term));
    el('found').textContent=visible.length+'개';
    el('list').innerHTML=visible.map(p=>card(p,'choose')).join('')||'<p class="pt-empty">검색 결과가 없습니다.</p>';
  }
  function showList(open){
    el('list').hidden=!open;
    el('found').setAttribute('aria-expanded',String(open));
    el('found').setAttribute('aria-label',open?'제품 목록 접기':'제품 목록 펼치기');
  }
  el('found').onclick=()=>showList(el('list').hidden);
  const favorites=Array.from(new Set(typeof AROMA_POINT_FAVORITES==='undefined'?[]:AROMA_POINT_FAVORITES))
    .map(code=>lookup.get(code)).filter(Boolean);
  el('quick').hidden=!favorites.length;
  function selections(){
    el('favorites').innerHTML=favorites.map(p=>{
      const picked=chosen.has(p.code);
      return `<button type="button" data-code="${esc(p.code)}" data-pt="pick" ${picked?'disabled':''}>
        <span>${picked?'✓ ':''}${esc(p.name)} <small>${esc(p.volume)}</small></span>
        <strong>${format(p.cost)}</strong></button>`;
    }).join('');
    el('count').textContent=chosen.size+'종';
    el('chosen').innerHTML=Array.from(chosen,([code,q])=>card(lookup.get(code),'picked',q)).join('')||
      '<p class="pt-empty">원하는 제품을 먼저 선택하거나 보유 포인트만 입력해 보세요.</p>';
  }
  function positive(s){return /^\d+$/.test(s)&&Number.isSafeInteger(+s)&&+s>0;}
  function balance(){
    const raw=wallet.value.trim();
    const budget=units(raw);
    let fixed=0, valid=true;
    for(const [code,q] of chosen){
      if(!positive(q))valid=false;
      fixed+=lookup.get(code).cost*Number(q);
    }
    valid=valid&&Number.isSafeInteger(fixed);
    const used=showing?results[0].total:fixed;
    el('used').textContent=valid?format(used):'—';
    el('left').textContent=valid&&budget!==null?format(budget-used):'—';
    el('left-label').textContent=showing?'1순위 잔여':'잔여 포인트';
    el('used-label').textContent=showing?'1순위 사용':'사용 포인트';
    const error=!valid?'필수 수량은 1 이상의 정수로 입력해 주세요.':
      raw&&(!budget||budget<0)?'보유 포인트는 소수 둘째 자리까지 양수로 입력해 주세요.':
      !positive(limit.value)?'추가 추천 수량은 1 이상의 정수로 입력해 주세요.':
      budget!==null&&fixed>budget?'필수 제품이 보유 포인트를 '+format(fixed-budget)+' 초과합니다.':'';
    el('notice').textContent=error;
    return error||!budget?null:{budget,fixed};
  }
  function edit(){
    showing=false;results=[];
    el('results').innerHTML='<h3>추천 조합</h3><p class="pt-help">필수 제품을 고르지 않으면 선택한 카테고리의 모든 제품에서 추천합니다.</p>';
    balance();
  }
  function recommend(){
    const state=balance();
    if(!state){
      if(!wallet.value.trim()){el('notice').textContent='보유 포인트를 입력해 주세요.';wallet.focus();}
      return;
    }
    const {budget,fixed}=state;
    const pool=catalog.filter(p=>inCategory(p)&&!chosen.has(p.code));
    const locked=Array.from(chosen,([code,q])=>[code,Number(q)]);
    try{
      results=combinations(pool,budget-fixed,Number(limit.value)).map(r=>({lines:locked.concat(r.lines),total:fixed+r.total}));
    }catch(error){el('notice').textContent=error.message;return;}
    if(fixed&&results.length<10)results.push({lines:locked,total:fixed});
    if(!results.length){el('notice').textContent='이 조건에서 보유 포인트로 담을 수 있는 제품이 없습니다.';return;}
    showing=true;
    if(matchMedia('(max-width: 860px)').matches)showList(false);
    el('results').innerHTML=`<h3>추천 조합 ${results.length}개 · 잔여 포인트가 적은 순</h3>
      <p class="pt-help">${esc(category.value||'전체 카테고리')} · 필수 제품 수량 고정 · 추가 품목당 최대 ${Number(limit.value)}개</p>`+
      results.map((r,i)=>`<section class="pt-result">
        <div class="pt-result-title"><b>조합 ${i+1}</b><strong>잔여 ${format(budget-r.total)}</strong><button type="button" data-pt="copy" data-index="${i}">결과 복사</button></div>
        <div class="pt-result-meta">사용 ${format(r.total)} · 총 ${r.lines.reduce((s,l)=>s+l[1],0)}개</div>
        ${r.lines.map(([c,q])=>card(lookup.get(c),'result',q)).join('')}
      </section>`).join('');
    balance();
    el('results').scrollTop=0;
    el('results').focus({preventScroll:true});
    scroller.scrollTop=0;
    if(scroller.clientWidth && el('results').offsetTop>el('edit').offsetTop){
      const offset=el('go').getBoundingClientRect().top-scroller.getBoundingClientRect().top;
      scroller.scrollTop=Math.max(0,offset-scroller.clientHeight*0.52);
    }
  }
  async function copy(button){
    const r=results[Number(button.dataset.index)];
    const text=['도테라 포인트 맞춤 조합',...r.lines.map(([code,q])=>{
      const p=lookup.get(code);
      return `${p.name} ${p.volume||''} (#${code}) · ${format(p.cost)} × ${q}개 = ${format(p.cost*q)}`;
    }),`보유 ${format(units(wallet.value))} · 사용 ${format(r.total)} · 잔여 ${format(units(wallet.value)-r.total)}`].join('\n');
    try{await navigator.clipboard.writeText(text);button.textContent='복사 완료';}
    catch{
      let field=button.closest('section').querySelector('textarea');
      if(!field){field=document.createElement('textarea');field.readOnly=true;field.setAttribute('aria-label','직접 복사할 추천 결과');button.closest('.pt-result-title').after(field);}
      field.value=text;field.focus();field.select();button.textContent='직접 복사';
    }
  }
  function refresh(){
    selections();list();edit();
  }
  let ready=false;
  launch.onclick=()=>{
    if(!ready){refresh();ready=true;}
    if(!dialog.open){dialog.showModal();wallet.focus();}
  };
  query.oninput=()=>{list();showList(true);el('list').scrollTop=0;};
  query.onfocus=()=>showList(true);
  category.onchange=edit;
  wallet.oninput=()=>{edit();scroller.scrollTop=0;};
  limit.oninput=edit;
  wallet.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)recommend();};
  el('chosen').oninput=e=>{
    const row=e.target.closest('[data-code]');
    if(row){chosen.set(row.dataset.code,e.target.value);row.querySelector('[data-pt="minus"]').disabled=!(+e.target.value>1);edit();}
  };
  dialog.addEventListener('click',e=>{
    const b=e.target.closest('[data-pt]');
    if(!b)return;
    const action=b.dataset.pt;
    if(action==='close')return dialog.close();
    if(action==='copy')return copy(b);
    if(action==='go')return recommend();
    if(action==='reset'){
      wallet.value=query.value=category.value='';limit.value='1';chosen.clear();showList(true);el('list').scrollTop=0;
      refresh();scroller.scrollTop=0;wallet.focus();return;
    }
    const code=b.closest('[data-code]').dataset.code;
    if(action==='pick'&&!chosen.has(code))chosen.set(code,1);
    if(action==='remove')chosen.delete(code);
    if(action==='plus'||action==='minus'){
      const q=Number(chosen.get(code));
      chosen.set(code,Number.isSafeInteger(q)?Math.max(1,q+(action==='plus'?1:-1)):1);
    }
    refresh();
    if(action==='pick'){scroller.scrollTop=0;el('edit').scrollTop=0;}
    if(action==='plus'||action==='minus'){
      const row=Array.from(el('chosen').children).find(n=>n.dataset.code===code);
      const control=row.querySelector('[data-pt="'+action+'"]');
      (control.disabled?row.querySelector('input'):control).focus({preventScroll:true});
    }
  });
})();
