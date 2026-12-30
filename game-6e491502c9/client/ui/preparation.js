import { SLOT_NAME } from './equipmentGrid.js';
import { treatmentBadges, treatmentText } from './treatment.js';
import { h, mk } from './dom.js';
import { itemDef } from '../../shared/items/registry.js';
import { partName } from '../../shared/items/body.js';

const empty={
  Heal:'No treatment available. Only useful medicine is listed.',
  Eat:'No usable food. Check your supplies or fullness.',
  Drink:'No usable drink. Check your supplies or hydration.',
  Repair:'Equipped gear needs no repairs.',
  Clean:'Equipped weapons are clean.',
  Ammo:'No unlocked ammunition in your stash fits this loadout.',
  Gunsmith:'Equip a weapon before opening Gunsmith.'
};
const notes={
  Heal:'Medicine treats as much as it can. Ridgeway treats all injuries.',
  Eat:'Choose one serving. Food can also affect water.',
  Drink:'Choose one serving. Water and food gains stop at 100%.',
  Repair:'Repairs reduce maximum durability. Check the result before paying.',
  Clean:'Clean one gun with a kit or pay your Workbench fee.',
  Ammo:'Move a full stack from your stash into your rig, pockets or pack.',
  Gunsmith:'Fit owned parts, pack magazines or apply a saved build.'
};

// Both sides of an inspection get the same view from the host's public card.
// Only the owner requests quotes. Browsing another kit never sends a request.
export function conditionRows(tab,gear=[],vitals){
  if(tab==='Heal')return vitals?.injuries?.length
    ?vitals.injuries.map(([id,hp,max,broken])=>[partName(id),hp+'/'+max+' HP'+(broken?' · Fracture':'')])
    :[['Health',vitals?vitals.health+'%':'—']];
  if(tab==='Eat'||tab==='Drink'){
    const key=tab==='Eat'?'food':'water';
    return [[tab==='Eat'?'Food':'Water',vitals?vitals[key]+'%':'—']];
  }
  if(tab==='Ammo'||tab==='Gunsmith')return gear.filter(g=>g.mods).map(g=>[
    itemDef(g.id).name,tab==='Ammo'?g.rounds+' loaded · '+g.reserve+' loose':
    g.mods.map(id=>itemDef(id).name).join(' · ')||'No attachments'
  ]);
  if(tab!=='Repair'&&tab!=='Clean')return [];
  const clean=tab==='Clean';
  return gear.filter(g=>clean?g.fouling!=null:g.condition).map(g=>[
    (SLOT_NAME[g.slot]||g.slot)+' · '+itemDef(g.id).name,
    clean?g.fouling+'% fouling':g.condition.join('/')+' durability'
  ]);
}

export function preparation(ask,loadout){
  const tabs=h('div.prep-tabs'),content=h('div.prep-list');
  const status=h('div.prep-status',{'aria-live':'polite'});
  const report=h('div.prep-report');
  const root=h('div.prep',{},tabs,report,status,content);
  let gear,vitals;
  function refresh(){
    const rows=conditionRows(active,gear,vitals);
    report.replaceChildren(...rows.map(([label,value])=>h('div.prep-option',{},
      h('strong',{},label),h('small',{},value))));
    if(!ask&&active!=='Gear')report.append(h('small.prep-note',{},'Only this player can use supplies or pay for services.'));
  }
  root.update=(items,state)=>{gear=items;vitals=state;refresh();};
  let active='Gear',locked=false,serial=0,pending=false;
  const buttons=['Gear',...Object.keys(empty)].map(tab=>h('button',{type:'button',onclick:()=>open(tab)},tab));
  tabs.append(...buttons);
  function sync(){
    for(const b of buttons){
      b.setAttribute('aria-pressed',String(b.textContent===active));
      b.disabled=b.textContent!=='Gear'&&(locked||pending);
    }
    loadout.hidden=active!=='Gear';
  }
  let closeOurBench;
  function open(tab){
    closeOurBench?.();closeOurBench=null;
    active=tab;
    serial++;pending=false;
    content.replaceChildren();
    status.textContent=locked?'Preparation paused during deployment.':'';
    sync();
    refresh();
    if(ask&&tab!=='Gear'&&!locked)request();
  }
  async function request(choice){
    if(!ask||locked||pending)return;
    const id=++serial;
    pending=true;
    sync();
    status.textContent=choice?'Applying…':'Checking supplies…';
    for(const b of content.querySelectorAll('button'))b.disabled=true;
    let result;
    try{result=await ask('prepareKit',{tab:active,...choice?.args});}
    catch{result={err:'Could not reach the host.'};}
    if(id!==serial)return;
    pending=false;
    sync();
    const {err,data}=result||{};
    status.textContent=err||(choice&&data?'Applied · '+choice.label:'');
    if(!data){content.replaceChildren();return;}
    const {ticket,money,rows}=data;
    const rowsView=[],grouped=new Map();
    if(data.bench){
      let state=data;
      async function launch(uid){
        const {openBench}=await import('./gunsmith.js');
        if(id!==serial||locked)return;
        closeOurBench=openBench({
          preparing:true,ctx:()=>state.bench,builds:()=>state.bench.builds,
          async service(op,args){
            if(locked||id!==serial||pending)return {err:'Preparation paused'};
            pending=true;sync();
            try{
              const reply=await ask('prepareKit',{tab:'Gunsmith',ticket:state.ticket,edit:{...args,op}});
              if(reply?.data?.bench)state=reply.data;
              return reply||{err:'Check your connection'};
            }catch{return {err:'Could not reach the host.'};}
            finally{if(id===serial){pending=false;sync();}}
          }
        },uid);
      }
      for(const [slot,gun] of Object.entries(data.bench.inv.equip)){
        if(gun)rowsView.push(h('div.prep-option',{},h('strong',{},(SLOT_NAME[slot]||slot)+' · '+itemDef(gun.id).name),
          h('button',{type:'button',onclick:()=>launch(gun.uid)},'Open Gunsmith')));
      }
    }
    rows.forEach(({label,details,method,fee,slot,disabled,medId},pick)=>{
      const med=medId&&itemDef(medId);
      const price=fee?' · '+mk(fee):'';
      const title=(slot?slot[0].toUpperCase()+slot.slice(1)+' · ':'')+label;
      const use=h('button',{type:'button',disabled,title:fee>money?'Insufficient funds':title,
        'aria-label':method+price+' · '+title+' · '+details+(med?' · '+treatmentText(med):''),
        onclick:()=>request({label,args:{ticket,pick}})},method+price);
      if(slot){
        let group=grouped.get(slot);
        if(!group){
          const heading=h('strong',{},title);
          group=h('div.prep-gear',{},heading);
          grouped.set(slot,group);
          rowsView.push(group);
        }
        group.append(h('div.prep-option',{},h('small',{},details),use));
      }else rowsView.push(h('div.prep-option',{},h('div',{},h('strong',{},title),med&&treatmentBadges(med),h('small',{},details)),use));
    });
    content.replaceChildren(h('div.prep-balance',{},'Available',h('b',{},mk(money))),
      h('p',{},rowsView.length?notes[active]:empty[active]),
      ...(rows.length&&active!=='Ammo'?[h('small.prep-note',{},'Costs apply immediately, even if deployment is cancelled.')]:[]),
      ...rowsView);
  }
  root.lock=on=>{if(locked!==on){locked=on;open('Gear');}};
  root.dispose=()=>{serial++;closeOurBench?.();};
  sync();
  return root;
}
