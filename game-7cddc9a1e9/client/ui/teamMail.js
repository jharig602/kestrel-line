import { insuranceMark } from './insurance.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';

const nameOf = it => itemDef(it.id).name + (it.n > 1 ? ' × ' + it.n : '');
const image = it => h('img',{src:icon(it.id,it),alt:''});
const filled = it => it.pack?.items?.length || it.cash || it.keys?.length || it.funds?.length;

export function letter(squad, stash, item, deliver, insured) {
  const peers = squad.members.filter(m=>!m.you && m.here && !m.raid);
  const form = h('div.team-letter');
  const note = h('input',{type:'text',maxLength:160,placeholder:'Message (up to 160 characters)', 'aria-label':'Message'});
  let recipient, busy = false;
  function edit() {
    const warning = h('small',{'aria-live':'polite'});
    form.replaceChildren(h('h3',{},'Team mail'),
      h('div.recipients',{},'To',peers.map(m=>h('button',{
        'aria-pressed':String(m===recipient),onclick:()=>{ recipient=m; edit(); }
      },(m.n+1)+' · '+m.name))),
      note,
      item ? h('div.gift',{},image(item),h('b',{},insured?.(item) && insuranceMark(),nameOf(item)),h('button',{onclick:()=>{item=null;edit();}},'Remove')) :
        h('button.attach',{onclick:pick},'Attach a stash item'),
      warning,
      h('button.go',{onclick:()=>{
        if (!recipient) warning.textContent='Choose a squadmate.';
        else if (item && filled(item)) warning.textContent='Empty the container first.';
        else if (!item && !note.value.trim()) warning.textContent='Write a message or attach an item.';
        else review();
      }},'Review'));
  }
  function pick() {
    form.replaceChildren(h('h3',{},'Choose one item or stack'),
      h('div.gifts.scroll',{},stash.items.map(({item:it})=>
        h('button.gift',{disabled:!!filled(it),onclick:()=>{item=it; edit();}},image(it),
          insured?.(it) && insuranceMark(),nameOf(it),filled(it) ? ' · Empty first' : it.mag !== undefined ? ' · '+it.mag+' loaded' : ''))),
      h('button',{onclick:edit},'Back'));
  }
  function review() {
    const warning = h('small',{'aria-live':'polite'});
    const send = h('button.go',{onclick:async()=>{
      if (busy) return;
      busy = send.disabled = back.disabled = true;
      const err = await deliver({code:squad.code, seat:recipient.seat, note:note.value.trim(), uid:item?.uid, quantity:item?.n});
      if (err) {
        warning.textContent=err;
        busy = send.disabled = back.disabled = false;
      }
    }},item?'Confirm gift':'Send message');
    const back = h('button',{onclick:edit},'Edit');
    form.replaceChildren(h('h3',{},'Send to '+(recipient.n+1)+' · '+recipient.name+'?'),
      note.value.trim() && h('p',{},note.value.trim()),
      item && h('div.gift',{},image(item),h('b',{},insured?.(item) && insuranceMark(),nameOf(item))),
      item && h('p',{},'This leaves your stash with any fitted parts and ammo. Gifts lose raid status and insurance. You cannot recall them.'),
      warning,send,back);
  }
  edit();
  return form;
}
