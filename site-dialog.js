// Native dialogs keep keyboard focus inside the active layer, including over the cart.
function showSiteDialog({title,message='',value,preview,accept,onAccept,form}) {
  const modal=document.createElement('dialog');
  modal.className='ah-message';
  modal.setAttribute('aria-label',title);
  const add=(tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    modal.append(node);
    return node;
  };
  add('h2',title);
  if(message)add('p',message);
  let field;
  if(value!==undefined){
    field=add('textarea','');
    field.readOnly=true;
    field.value=value;
    field.setAttribute('aria-label',title);
  }
  const actions=add('div','');
  const cancel=document.createElement('button');
  cancel.type='button';
  cancel.textContent=accept?'취소':'닫기';
  cancel.onclick=()=>modal.close();
  actions.append(cancel);
  if(preview){
    const link=document.createElement('a');
    link.href=preview;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent='공유 화면 열기 ↗';
    actions.append(link);
  }
  if(accept){
    const ok=document.createElement('button');
    ok.textContent=accept;
    if(form){
      ok.type='submit';
      form.append(ok);
      actions.append(form);
      form.addEventListener('submit',()=>setTimeout(()=>{modal.close();onAccept();},0),{once:true});
    }else{
      ok.type='button';
      ok.onclick=()=>{modal.close();onAccept();};
      actions.append(ok);
    }
  }
  modal.addEventListener('close',()=>modal.remove(),{once:true});
  document.body.append(modal);
  modal.showModal();
  if(field){field.focus();field.select();}
}
