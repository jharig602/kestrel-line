export function tollDesk(ui,send,say){
  const el=document.createElement('div'),title=document.createElement('strong'),select=document.createElement('select');
  el.className='rail-desk toll-desk';el.hidden=true;
  select.setAttribute('aria-label','Item to hand over');
  const button=(name,action)=>{const b=document.createElement('button');b.textContent=name;b.onclick=action;return b;};
  const ask=async(doWhat,uid)=>{const r=await send({do:doWhat,uid});if(r?.err)say(r.err);};
  const pay=button('Pay',()=>ask('pay')),give=button('Hand over',()=>ask('item',select.value)),leave=button('Walk away',()=>ask('leave'));
  el.append(title,pay,select,give,leave);ui.append(el);
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  let offer=null;
  return {note(next){
    offer=next;
    if(!next){el.hidden=true;return;}
    title.textContent='Weasel toll · '+next.price.toLocaleString()+' mk';
    const chosen=select.value;
    select.replaceChildren(...next.items.map(it=>{const o=document.createElement('option');o.value=it.uid;o.textContent=it.name+' · '+it.worth.toLocaleString()+' mk';return o;}));
    if(next.items.some(i=>i.uid===chosen))select.value=chosen;
    select.hidden=give.hidden=!next.items.length;
    el.hidden=false;
  },reset(){offer=null;el.hidden=true;},draw(blocked){el.hidden=!offer||blocked;}};
}
