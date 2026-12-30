import { h } from './dom.js';
import { itemDef } from '../../shared/items/registry.js';
import { mailItems } from '../../shared/data/haul.js';
import { questsFor } from '../../shared/data/quests.js';

// Advice comes only from the public inspection card. An offline or hidden kit
// never counts as an empty one. Readiness is still set by the member.
export function issuesFor(card){
  const issues=[],v=card?.vitals;
  if(v){
    if(v.injuries?.some(i=>i[3]))issues.push('Fracture');
    else if(v.injuries?.length||v.health<100)issues.push('Hurt '+v.health+'%');
    if(v.food<30)issues.push('Food '+v.food+'%');
    if(v.water<30)issues.push('Water '+v.water+'%');
  }
  if(card?.gear){
    const guns=card.gear.filter(it=>it.mods);
    if(!guns.length)issues.push('No weapon');
    else if(!guns.some(it=>it.rounds))issues.push('Unloaded');
    if(!card.gear.some(it=>it.slot==='body'))issues.push('No vest');
    if(card.gear.some(it=>it.condition&&it.condition[0]<it.condition[1]*.3))issues.push('Gear below 30%');
    if(guns.some(it=>it.fouling>=50))issues.push('Clean gun');
  }
  return issues;
}

export function squadCheck(team,row){
  const ready=team.filter(m=>m.here&&!m.raid&&(m.leader||m.ready)).length;
  return h('section.check-team',{},h('h3',{},'Readiness',h('small',{},ready+' / '+team.length+' ready')),
    team.map(m=>row(m,issuesFor(m.card))));
}

export function updates(p,alerts,crafts,rewards,now,open){
  const groups=new Map();
  for(const {source} of mailItems(p,now))groups.set(source,(groups.get(source)||0)+1);
  const rows=[];
  const add=(kind,title,action)=>rows.push(h('button.update-row',{onclick:action},h('small',{},kind),h('span',{},title),h('b',{},'›')));
  for(const [name,n] of groups)add(name,n+' item'+(n===1?'':'s')+' in Mail',open.mail);
  for(const line of p.mail.slice(p.mailSeen||0).reverse().slice(0,12))add('Mail',line,open.mail);
  for(const side of ['contractor','scav'])for(const q of questsFor(side)){
    const label=alerts.tasks.get(q.id);
    if(label&&label!=='New')add(label,q.name,()=>open.quest(q,side));
  }
  for(const q of rewards){
    const {money,xp,items}=q.reward;
    const earned=[money&&money.toLocaleString('en-US')+' mk',xp&&xp+' XP',
      ...(items||[]).map(([id,n])=>itemDef(id).name+' × '+n)].filter(Boolean);
    add('Reward',[q.name,...earned].join(' · '),()=>open.quest(q,q.side||'contractor',true));
  }
  for(const id of crafts)add('Crafted',itemDef(id).name+' · sent to stash',()=>open.item(id));
  const sales=(p.logistics?.history||[]).filter(t=>t.side==='Sold').slice(0,5);
  for(const t of sales)add('Sold',itemDef(t.id).name+' × '+t.n+' · '+t.price.toLocaleString('en-US')+' mk',open.trade);
  return h('section.update-list',{},h('h3',{},'Notifications'),
    h('p.hint',{},'Deliveries, hand-ins and recent sales. Rewards and crafts from this session. Select a row to follow up.'),
    rows.length?rows:h('p',{},'You’re all caught up.'),
    h('div.update-actions',{},h('button.small',{onclick:open.mail},'Field Mail'),h('button.small',{onclick:open.trade},'Trade history')));
}
