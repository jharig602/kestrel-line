import {factionBadge} from './factionBadge.js';
import { issuesFor } from './fieldNotes.js';
import { equipmentGrid, scaleEquippedArt } from './equipmentGrid.js';
import { preparation } from './preparation.js';
import { partName } from '../../shared/items/body.js';
import { h } from './dom.js';
import { colourOf } from './squad.js';
import { itemDef } from '../../shared/items/registry.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';

const roles={contractor:'Viper',scav:'Weasel',hire:'Hired crew'};
const name=id=>itemDef(id).name;
const stat=(value,label)=>h('div',{},h('b',{},value),h('small',{},label));

function gauges(v){
  if(!v)return null;
  return h('span.crew-gauges',{},['Health','Food','Water'].map((label,i)=>{
    const n=v[label.toLowerCase()];
    const tone=n<35?'#ff8871':n<70?'#ffd080':['#8fe1bb','#f2cd91','#86cefa'][i];
    return h('span',{style:'--tone:'+tone},h('small',{},label),h('b',{},n+'%'),
      h('i',{},h('u',{style:'width:'+n+'%'})));
  }));
}

function injuries(v){
  if(!v?.injuries.length)return null;
  const list=v.injuries.map(([id,hp,max,broken])=>partName(id)+' '+hp+'/'+max+(broken?' · Fracture':''));
  if(list.length<=2)return h('div.crew-injuries',{},list.join('  ·  '));
  return h('details.crew-injuries',{},h('summary',{},list.length+' injured areas · '+list[0]),
    list.map(text=>h('div',{},text)));
}

function equipment(it,label){
  const armour=ARMOUR_ITEMS[it.id],def=itemDef(it.id);
  const details=[
    armour?.class?'Class '+armour.class:'',
    it.condition&&it.fouling==null?it.condition.join('/')+' durability':'',
    def.grid?.join('×'),
    it.rounds!=null?(it.rounds?it.rounds+' × '+name(it.ammo):'Unloaded'):'',
    it.magazine&&name(it.magazine),
    ...(it.mods||[]).map(name)
  ].filter(Boolean);
  const condition=it.fouling!=null&&h('span.crew-gun-state',{},
    it.condition&&h('span',{},'Durability ',h('b',{},it.condition.join('/'))),
    h('span',{},'Fouling ',h('b',{className:it.fouling>45?'dirty':''},it.fouling+'%')));
  const image=scaleEquippedArt(h('img',{alt:''}),def);
  // The planner's objectives are also used by headless map checks.
  // Load the browser renderer only when a kit has actually been opened.
  import('./icons.js').then(({icon})=>{image.src=icon(it.id);}).catch(()=>{image.hidden=true;});
  return h('div.kit-cell.crew-piece',{},h('small',{},label),image,h('strong',{},def.name),
    condition,details.length>0&&h('span',{},details.join(' · ')));
}

export function portrait(card,openStudio){
  const canvas=h('canvas',{role:'img','aria-label':'Full body with equipped gear'});
  const status=h('span.crew-wait',{role:'status'},card.gear?'Preparing model…':'No kit to look at yet');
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

function inspectionPanel(member,openStudio,move,close,canMove,ask){
  const {card,name}=member,{stats:s}=card;
  const ended=s&&(s.out+s.died+s.missing);
  let model=portrait(card,openStudio);
  const controls=h('div.crew-switch',{},
    canMove&&h('button',{'aria-label':'Previous teammate',onclick:()=>move(-1)},'‹'),
    canMove&&h('button',{'aria-label':'Next teammate',onclick:()=>move(1)},'›'),
    h('button.crew-close',{onclick:close},'Close'));
  const side=card.scav||card.role==='scav'?'Weasel':card.wear?.[5]==='hawk'?'Hawk':'Viper';
  const title=h('div.crew-title',{},factionBadge(side,32),
    h('div',{},h('small',{},(card.scav?'Weasel companion':card.role==='contractor'?side:roles[card.role])+'  /  Level '+card.level),h('strong',{},name)),controls);
  const record=s&&h('div.crew-stats',{},
      stat(s.raids,'Raids'),stat(s.kills,'Kills'),stat(s.died,'Deaths'),
      stat(s.out,'Extracts'),stat(ended?Math.round(100*s.out/ended)+'%':'—','Survival'),stat(s.streak,'Streak'));
  const health=h('div'),kit=h('div.crew-loadout');
  const prep=card.role==='contractor'?preparation(member.you?ask:null,kit):null;
  const info=h('div.crew-inspect',{},health,prep,kit);
  function update(next,redraw=false){
    const {gear,kg,revive,vitals}=next;
    if(redraw){
      const updated=portrait(next,openStudio);
      model.dispose();
      model.replaceWith(updated);
      model=updated;
    }
    health.replaceChildren(...[gauges(vitals),injuries(vitals)].filter(Boolean));
    prep?.update(gear,vitals);
    const label=gear&&h('div.crew-kind',{},'Loadout',h('span',{},kg.toFixed(1)+' kg · '+(revive?'Can revive':'No revive kit')));
    if(!gear) { kit.replaceChildren(h('div.crew-kind',{},'Waiting for kit')); return; }
    const worn=new Map(gear.map(it=>[it.slot,it]));
    kit.replaceChildren(label,equipmentGrid('crew-equipment',(slot,name)=>
      worn.has(slot) && equipment(worn.get(slot),name)));
  }
  update(card);
  const panel=h('section.crew-inspector',{role:'dialog','aria-label':'Inspect '+name,
    onkeydown:e=>{if(e.key==='Escape'){e.stopPropagation();close();}}},title,h('div.crew-profile',{},model,record),info);
  panel.lock=on=>prep?.lock(on);
  panel.update=update;
  panel.dispose=()=>{model.dispose();prep?.dispose();};
  return panel;
}

// One still per distinct appearance. Serialize work on the game's shared
// WebGL renderer and retire each temporary scene after the canvas is filled.
function lineup(openStudio,select){
  const band=h('div.crew-band',{'aria-label':'Squad lineup'});
  const waiting=new Set();
  let working=false,closed=false;
  async function paint(){
    if(working||closed||!openStudio||typeof requestAnimationFrame==='undefined')return;
    working=true;
    try{
      while(waiting.size){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        if(closed||!band.isConnected||!band.getClientRects().length||!waiting.size)return;
        const row=waiting.values().next().value;
        waiting.delete(row);
        const {key,card,angle,canvas,note}=row.figure;
        let renderer;
        try{
          renderer=await openStudio({inspection:card,lineup:true});
          if(closed||row.figure?.canvas!==canvas||row.figure.key!==key)continue;
          if(!band.isConnected||!band.getClientRects().length){
            waiting.add(row);
            return;
          }
          await renderer.draw(canvas,angle);
          if(!closed&&row.figure?.canvas===canvas)note.hidden=true;
        }catch{
          if(!closed&&row.figure?.canvas===canvas)note.textContent='Select to inspect';
        }
        finally{renderer?.dispose();}
      }
    }finally{working=false;}
  }
  band.paint=paint;
  band.clear=()=>{closed=true;waiting.clear();};
  band.drop=row=>{
    waiting.delete(row);
    row.figure?.button.remove();
    row.figure=null;
  };
  band.update=(row,index,total)=>{
    const {member,status}=row,{card,name,leader,you}=member;
    if(!row.figure){
      const button=h('button.crew-person',{'aria-expanded':'false',type:'button',onclick:()=>select(row)});
      const stage=h('span.crew-standing'),tag=h('span.crew-tag');
      row.figure={button,stage,tag};
      button.append(stage,tag);
      band.append(button);
    }
    const f=row.figure;
    f.button.disabled=!card;
    f.button.dataset.ready=member.here&&!member.raid&&(member.leader||member.ready)?'yes':'no';
    const flags=issuesFor(card);
    f.button.title=flags.join(' · ');
    f.button.setAttribute('aria-label','Inspect '+name+(flags.length?' · '+f.button.title:''));
    f.button.style.setProperty('--member',card?.role==='hire'?'#edc581':colourOf(index));
    f.button.style.order=index;
    const angle=-Math.PI/2+(total===1 ? .27 : .37*(1-2*index/(total-1)));
    const key=JSON.stringify([card?.role,card?.scav,card?.face,card?.wear,angle,
      card?.gear?.map(g=>[g.slot,g.id,g.mods,g.magazine])]);
    if(f.key!==key){
      waiting.delete(row);
      const canvas=h('canvas',{'aria-hidden':'true'});
      const text=!card?'Offline':!card.gear?'No kit to look at yet':openStudio?'Preparing…':'Select to inspect';
      const note=h('small',{},text);
      f.stage.replaceChildren(canvas,note);
      Object.assign(f,{canvas,note,key,card,angle});
      if(card?.gear&&openStudio)waiting.add(row);
    }
    const label=[you&&'You',leader&&'Leader',status.textContent==='Planning'&&leader&&band.parentNode?.classList.contains('roll-call')?'':status.textContent].filter(Boolean).join(' · ');
    f.tag.replaceChildren(
      h('span.crew-ident',{},h('strong',{},name),card&&h('small',{},'Lv '+card.level)),
      h('span.crew-duty',{},label,flags.length>0&&h('b.check-flag',{},' ! '+flags.length)),...(card?.vitals?[gauges(card.vitals)]:[]));
  };
  return band;
}

// The model sits over the map so every squadmate stays selectable. Live
// status changes must not reset the view angle or rebuild the WebGL scene.
export function rosterPanel(openStudio,ask){
  const el=h('section.crew-roster'),entries=new Map();
  let selected,panel,locked=false;
  const band=el.band=lineup(openStudio,row=>show(row));
  el.dispose=()=>{dismiss();band.clear();};
  function dismiss(){
    selected?.box.setAttribute('aria-expanded','false');
    if(selected?.figure)selected.figure.button.setAttribute('aria-expanded','false');
    if(panel?.parentNode?.classList.contains('in-lineup'))band.parentNode.inert=false;
    selected=null;
    panel?.dispose();
    panel?.remove();
    panel=null;
  }
  el.close=dismiss;
  function close(){
    const model=selected?.figure?.button;
    const trigger=model?.getClientRects().length?model:selected?.box;
    dismiss();
    trigger?.focus({preventScroll:true});
  }
  function move(step){
    const rows=[...entries.values()].filter(r=>r.member.card);
    show(rows[(rows.indexOf(selected)+step+rows.length)%rows.length]);
  }
  function show(row){
    const host=el.closest('.planning')||band.closest('.dispatch')||band.closest('.muster')||panel?.parentNode;
    if(!host||!row?.member.card)return;
    dismiss();
    selected=row;
    row.box.setAttribute('aria-expanded','true');
    row.figure.button.setAttribute('aria-expanded','true');
    if(host.classList.contains('in-lineup'))band.parentNode.inert=true;
    panel=inspectionPanel(row.member,openStudio,move,close,[...entries.values()].filter(r=>r.member.card).length>1,ask);
    panel.lock(locked);
    host.append(panel);
    panel.querySelector('.crew-close').focus({preventScroll:true});
  }
  el.update=(team,hires=[],deploying=false)=>{
    locked=deploying;
    panel?.lock(locked);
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
      row.status.textContent=hired?(card.scav?'Weasel companion':'Hire'):here===false?'Offline':raid?'In raid':ready?'Ready':loaded===false?'Loading':loaded?'Planning':leader?'Planning':'Lobby';
      const weapon=card?.gear?.find(g=>g.mods);
      const body=card?.gear?.find(g=>g.slot==='body');
      const protection=body&&ARMOUR_ITEMS[body.id]?.class;
      row.line.textContent=card?['Lv '+card.level,weapon?name(weapon.id):card.gear?'Unarmed':'Borrowed kit',
        protection?'Class '+protection:'',card.revive?'Revive':''].filter(Boolean).join(' · '):'';
      const previous=row.member,keyBefore=row.figure?.key;
      row.member=member;
      band.update(row,i,cards.length);
      if(row===selected){
        if(!card)dismiss();
        else if(previous.name!==member.name||previous.you!==you||previous.card.role!==card.role||
          previous.card.level!==card.level||JSON.stringify(previous.card.stats)!==JSON.stringify(card.stats))refresh=true;
        else if(JSON.stringify(previous.card)!==JSON.stringify(card))panel.update(card,keyBefore!==row.figure.key);
      }
    }
    for(const [key,row] of entries)if(!active.has(key)){
      if(row===selected)dismiss();
      band.drop(row);row.box.remove();entries.delete(key);
    }
    if(refresh&&selected)show(selected);
    band.paint();
  };
  return el;
}
