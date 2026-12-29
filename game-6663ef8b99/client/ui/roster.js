import { h } from './dom.js';
import { colourOf } from './squad.js';
import { itemDef } from '../../shared/items/registry.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';

const slots={primary:'Primary',secondary:'Secondary',sidearm:'Sidearm',helmet:'Head',body:'Body',backpack:'Pack',
  ears:'Hearing',face:'Face',eyes:'Eyes',hands:'Hands',feet:'Feet'};
const roles={contractor:'Contractor',scav:'Scavenger',hire:'Hired crew'};
const name=id=>itemDef(id).name;
const stat=(value,label)=>h('div',{},h('b',{},value),h('small',{},label));

function equipment(it){
  const armour=ARMOUR_ITEMS[it.id],def=itemDef(it.id);
  const details=[
    armour?.class?'Class '+armour.class:'',
    it.condition?it.condition.join('/')+' condition':'',
    def.grid?.join('×'),
    it.rounds!=null?(it.rounds?it.rounds+' × '+name(it.ammo):'Unloaded'):'',
    it.magazine&&name(it.magazine),
    ...(it.mods||[]).map(name)
  ].filter(Boolean);
  const image=h('img',{alt:''});
  // The planner's objectives are also used by headless map checks.
  // Load the browser renderer only when a kit has actually been opened.
  import('./icons.js').then(({icon})=>{image.src=icon(it.id);}).catch(()=>{image.hidden=true;});
  return h('div.crew-piece',{},image,
    h('div',{},h('small',{},slots[it.slot]),h('strong',{},def.name),details.length>0&&h('span',{},details.join(' · '))));
}

function portrait(card,openStudio){
  const canvas=h('canvas',{role:'img','aria-label':'Full body with equipped gear'});
  const status=h('span.crew-wait',{role:'status'},card.gear?'Preparing model…':'Borrowed kit assigned at deployment');
  const stage=h('div.crew-model',{},canvas,status);
  let studio,closed=false,busy=false,angle=-1.02,drag;
  const views=[['Front',-1.02],['Right',0],['Back',Math.PI-1.02],['Left',Math.PI]];
  const turn=h('div.crew-turn',{},views.map(([text,value])=>h('button',{type:'button',onclick:()=>{
    angle=value;render();
  }},text)));
  async function render(){
    [...turn.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(angle===views[i][1])));
    if(busy||closed||!studio)return;
    busy=true;
    try{
      let current;
      do{
        current=angle;
        await studio.draw(canvas,current);
        if(!closed)status.hidden=true;
      }while(!closed&&current!==angle);
    }catch{status.hidden=false;status.textContent='Model unavailable';}
    finally{busy=false;}
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!studio||drag)return;
    canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,start:angle};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    angle=drag.start+(e.clientX-drag.x)*5/canvas.clientWidth;
    render();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  stage.dispose=()=>{closed=true;studio?.dispose();};
  if(card.gear&&openStudio){
    stage.append(turn);
    requestAnimationFrame(async()=>{
      if(closed)return;
      try{
        studio=await openStudio({inspection:card});
        if(closed)studio.dispose();else render();
      }catch{status.textContent='Model unavailable';}
    });
  }else if(card.gear)status.textContent='Model unavailable';
  return stage;
}

function inspectionPanel(member,openStudio,move,close,canMove){
  const {card,name}=member,{stats:s,gear,kg,revive}=card;
  const ended=s&&(s.out+s.died+s.missing);
  const model=portrait(card,openStudio);
  const controls=h('div.crew-switch',{},
    canMove&&h('button',{'aria-label':'Previous teammate',onclick:()=>move(-1)},'‹'),
    canMove&&h('button',{'aria-label':'Next teammate',onclick:()=>move(1)},'›'),
    h('button.crew-close',{onclick:close},'Close'));
  const title=h('div.crew-title',{},
    h('div',{},h('small',{},roles[card.role]+'  /  Level '+card.level),h('strong',{},name)),controls);
  const info=h('div.crew-inspect',{},
    s&&h('div.crew-stats',{},
      stat(s.raids,'Raids'),stat(s.kills,'Kills'),stat(s.died,'Deaths'),
      stat(s.out,'Extracts'),stat(ended?Math.round(100*s.out/ended)+'%':'—','Survival'),stat(s.streak,'Streak')),
    gear&&h('div.crew-kind',{},'Loadout',h('span',{},kg.toFixed(1)+' kg · '+(revive?'Can revive':'No revive kit'))),
    gear?.length?gear.map(equipment):h('div.crew-kind',{},gear?'No equipped items':'Waiting for kit'));
  const panel=h('section.crew-inspector',{role:'dialog','aria-label':'Inspect '+name,
    onkeydown:e=>{if(e.key==='Escape'){e.stopPropagation();close();}}},title,model,info);
  panel.dispose=model.dispose;
  return panel;
}

// The model sits over the map so every squadmate stays selectable. Live
// status changes must not reset the view angle or rebuild the WebGL scene.
export function rosterPanel(openStudio){
  const el=h('section.crew-roster'),entries=new Map();
  let selected,panel;
  function dismiss(){
    selected?.box.setAttribute('aria-expanded','false');
    selected=null;
    panel?.dispose();
    panel?.remove();
    panel=null;
  }
  el.close=dismiss;
  function close(){
    const trigger=selected?.box;
    dismiss();
    trigger?.focus({preventScroll:true});
  }
  function move(step){
    const rows=[...entries.values()].filter(r=>r.member.card);
    show(rows[(rows.indexOf(selected)+step+rows.length)%rows.length]);
  }
  function show(row){
    const host=el.closest('.planning')||el.closest('.dispatch');
    if(!host||!row?.member.card)return;
    dismiss();
    selected=row;
    row.box.setAttribute('aria-expanded','true');
    panel=inspectionPanel(row.member,openStudio,move,close,[...entries.values()].filter(r=>r.member.card).length>1);
    host.append(panel);
    panel.querySelector('.crew-close').focus({preventScroll:true});
  }
  el.update=(team,hires=[])=>{
    const active=new Set();
    const cards=[...team,...hires];
    let refresh=false;
    for(const [i,member] of cards.entries()){
      const {card,leader,you,ready,loaded,here,raid}=member;
      const hired=card?.role==='hire';
      const key=(hired?'hire':member.seat!=null?'seat':'player')+'-'+(member.seat??i);
      active.add(key);
      let row=entries.get(key);
      if(!row){
        const title=h('b'),status=h('span'),line=h('small');
        const box=h('button.crew-card',{type:'button','aria-expanded':'false',
          onclick:()=>row===selected?close():show(row)},title,status,line);
        row={box,title,status,line};
        entries.set(key,row);el.append(box);
      }
      row.box.disabled=!card;
      row.box.style.setProperty('--member',hired?'#edc581':colourOf(i));
      row.title.textContent=member.name+(you?' · You':'')+(leader?' · Leader':'');
      row.status.textContent=hired?'Hire':here===false?'Offline':raid?'In raid':ready?'Ready':loaded===false?'Loading':loaded?'Planning':leader?'Planning':'Lobby';
      const weapon=card?.gear?.find(g=>g.mods);
      const body=card?.gear?.find(g=>g.slot==='body');
      const protection=body&&ARMOUR_ITEMS[body.id]?.class;
      row.line.textContent=card?['Lv '+card.level,weapon?name(weapon.id):card.gear?'Unarmed':'Borrowed kit',
        protection?'Class '+protection:'',card.revive?'Revive':''].filter(Boolean).join(' · '):'';
      if(row===selected){
        if(!card)dismiss();
        else if(row.member.name!==member.name||JSON.stringify(row.member.card)!==JSON.stringify(card))refresh=true;
      }
      row.member=member;
    }
    for(const [key,row] of entries)if(!active.has(key)){
      if(row===selected)dismiss();
      row.box.remove();entries.delete(key);
    }
    if(refresh&&selected)show(selected);
  };
  return el;
}
