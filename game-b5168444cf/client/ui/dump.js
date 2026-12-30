import {h} from './dom.js';
import {icon} from './icons.js';
import {itemDef} from '../../shared/items/registry.js';
import {planDump,dumpRules,SUPPLIES} from '../../shared/items/dump.js';

const key='kestrel.dump.1';
export function savedRules() {
  try { return dumpRules(JSON.parse(localStorage.getItem(key))); }
  catch { return dumpRules(); }
}

export function dumpPanel(p,squad,submit) {
  const rules=savedRules();
  const root=h('section.dump'), list=h('div.dump-list'), status=h('p',{'aria-live':'polite'}), actions=h('div.dump-filters');
  const button=(label,onclick)=>h('button',{onclick},label);
  const kit=button('Keep kit',()=>mode(false)), all=button('Everything',()=>mode(true));
  const send=button('',async()=>{
    send.disabled=true;
    try {await submit({rules:{...rules},squad,ids:plan.moved.map(x=>x.uid)},plan.blocked.length);}
    finally {send.disabled=!plan.moved.length;}
  });
  send.className='go';
  let plan;
  function mode(on) {
    rules.all=on;
    kit.setAttribute('aria-pressed',String(!on));all.setAttribute('aria-pressed',String(on));
    actions.hidden=on;
    draw();
  }
  function draw() {
    plan=planDump(p,rules,squad);
    const {moved,blocked}=plan;
    status.textContent=(rules.all?'Includes worn gear, all weapons and secure contents.':'Keeps what you are wearing and the amounts above. Auto equip packs the same amounts, but only one of any supply set to All.')+
      (blocked.length?' No room for '+blocked.length+' · stays on you.':'');
    list.replaceChildren(...[...blocked,...moved].map(it=>h('div',{},
      h('img',{src:icon(it.id),alt:''}),h('span',{},itemDef(it.id).name+(it.n>1?' × '+it.n:'')),
      blocked.includes(it)?h('b',{},'No room'):!rules.all&&h('button.small',{onclick:()=>pin(it.id,true)},'Always keep'))),
      ...(rules.all?[]:rules.always).map(id=>h('div',{},h('img',{src:icon(id),alt:''}),h('span',{},itemDef(id).name),
        h('button.small',{'aria-pressed':'true','aria-label':'Stop always keeping '+itemDef(id).name,onclick:()=>pin(id,false)},'Always kept ×'))));
    send.disabled=!moved.length;
    send.textContent=moved.length?'Move '+moved.length+' to stash':blocked.length?'Stash full':'Nothing to move';
  }
  function change(k,v){
    rules[k]=v;
    try {localStorage.setItem(key,JSON.stringify(dumpRules(rules)));}catch{}
    draw();
  }
  function pin(id,on){change('always',on?[...rules.always,id]:rules.always.filter(x=>x!==id));}
  for(const [k,label] of [['secondary','Secondary weapon'],['sidearm','Sidearm'],['secure','Secure container']]){
    const b=button('',()=>{change(k,!rules[k]);refresh();});
    function refresh(){b.textContent=rules[k]?'Keep':'Sort';if(k!=='secure'&&!rules[k])b.textContent='Stash';b.setAttribute('aria-pressed',String(rules[k]));}
    refresh();actions.append(h('div',{},label,b));
  }
  for(const [k,label] of [['ammo','Ammo stacks total'],['mags','Loaded spares / gun'],['grenades','Grenades'],...SUPPLIES.map(s=>[s.id,s.name])]){
    const s=h('select',{'aria-label':label,onchange:()=>change(k,Number(s.value))},
      [0,1,2,3,4,99].map(v=>h('option',{value:v},v===99?'All':v)));
    s.value=String(rules[k]);
    actions.append(h('label',{},label,s));
  }
  const first=button('',()=>{change('cheap',!rules.cheap);order();});
  function order(){first.textContent=rules.cheap?'Cheapest':'Best';first.setAttribute('aria-pressed',String(rules.cheap));}
  order();actions.append(h('div',{},'Choose first',first));
  root.append(h('h3',{},'Move gear to stash'),h('div.dump-tabs',{},kit,all),actions,status,list,send);
  mode(false);
  return root;
}
