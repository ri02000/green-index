/* AROMAHARU seasonal trial. No image pixels, source files or product DATA modified. */
(()=>{
'use strict';
const pilot=new Set(["60215096","31051309","60220962","31011309","30071409","30171409","60215157","60203506","60227567"]);
const root=document.documentElement;
const seasons=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'];
function automaticSeason(){let m=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',month:'numeric'}).format(new Date()));return seasons[m-1]||'winter'}
let mode='auto';
function setSeason(v){mode=v;root.dataset.ahSeason=v==='auto'?automaticSeason():v}
setSeason('auto');
root.style.setProperty('--ah-season-opacity','.64');
function eligible(img){
 if(!img.naturalWidth||!img.naturalHeight)return false;
 try{
 const c=document.createElement('canvas');c.width=96;c.height=96;const x=c.getContext('2d',{willReadFrequently:true});
 if(!x)return false;
 x.drawImage(img,0,0,96,96);const a=x.getImageData(0,0,96,96).data;
 let clear=0;for(let i=3;i<a.length;i+=4)if(a[i]<32)clear++;
 return clear>=8;
 }catch(e){return false}
}
const seen=new WeakSet();
function scan(area){
 area.querySelectorAll('.photo img[data-photo-sku]').forEach(img=>{
 if(seen.has(img)||!pilot.has(img.dataset.photoSku))return;
 seen.add(img);
 const apply=()=>{if(eligible(img))img.closest('.photo')?.classList.add('ah-seasonal')};
 if(img.complete&&img.naturalWidth)apply();else img.addEventListener('load',apply,{once:true});
 });
}
for(const id of ['items','sharedItems']){
 const area=document.getElementById(id);if(!area)continue;scan(area);
 new MutationObserver(()=>scan(area)).observe(area,{childList:true,subtree:true});
}
if(!document.body.classList.contains('is-share')){
 const bar=document.createElement('section');bar.className='ah-season-controls';bar.setAttribute('aria-label','사계절 상품 사진 미리보기');
 bar.innerHTML='<strong>사계절 배경</strong><label>계절 <select aria-label="계절 선택"><option value="auto">자동 (한국 기준)</option><option value="spring">봄</option><option value="summer">여름</option><option value="autumn">가을</option><option value="winter">겨울</option><option value="off">기본 배경</option></select></label><label>배경 강도 <input aria-label="배경 강도" type="range" min="0" max="100" value="64"><output>64%</output></label><small>대표 상품 시범 적용 · 투명 배경 확인 제품만</small>';
 const anchor=document.querySelector('.adminview .stats');
 if(anchor)anchor.before(bar);
 const select=bar.querySelector('select'),range=bar.querySelector('input'),output=bar.querySelector('output');
 select.addEventListener('change',()=>setSeason(select.value));
 range.addEventListener('input',()=>{root.style.setProperty('--ah-season-opacity',String(Number(range.value)/100));output.textContent=range.value+'%'});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='auto')setSeason('auto')});
})();
