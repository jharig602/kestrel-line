import {series} from './missionIndex.js';
import { storyQuest } from './questSignals.js';
import { objectivePlace } from '../../shared/world/floors.js';
// Read-only field journal. Only server updates can bank a goal or settle a visit.
import { questsFor, MAREN, goalText } from '../../shared/data/quests.js';
import { whose } from '../../shared/data/sides.js';
import { trader } from '../../shared/data/traders.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { itemDef } from '../../shared/items/registry.js';
import { foundInGrids, deliveryGrids } from '../../shared/items/inventory.js';
import { EVIDENCE } from '../../shared/data/evidence.js';
import { KEYS } from '../../shared/data/fieldwork.js';
import { SIM } from '../../shared/tuning.js';
import { clock } from './dom.js';
import { evidenceTask } from './proof.js';
import { taskPin, pinAction } from './courier.js';

const here = (g,map,q) => g.map || (g.bossFile ? q.district : EVIDENCE.find(c=>c.id===g.item)?.map) || map.id;
const itemName = id=>itemDef(id).name;
const place = id=>mapDef(id).name;
const zone = (id,z)=>objectivePlace(mapDef(id),z);

export function questOrders(map,p,side,inv,reached=[],exits=[]) {
  const log=whose(p,side).quests, orders=[];
  // The profile still contains a pre-deploy copy of the contractor kit.
  const home=side==='scav'?deliveryGrids(p):[p.stash];
  const bag=inv?deliveryGrids({inv}):[];
  for (const q of questsFor(side)) {
    const state=log[q.id];
    if(state?.s!=='active')continue;
    const handler=side==='scav'?MAREN.name:trader(q.from)?.name || q.from;
    const type=q.chapter?'Story '+q.chapter:q.nightChapter?'Night Line '+q.nightChapter:q.arc?q.arc.name+' '+q.arc.part+'/'+q.arc.of:side==='scav'?'Roughneck':q.district?'District':'Handler';
    const steps=[];
    let elsewhere, held=false, delivery=false;
    const group='quest/'+q.id;
    for(const [i,g] of q.goals.entries()){
      const have=state.g[i]||0, n=g.n||1, site=here(g,map,q);
      if(site!==map.id){
        if(have<n)elsewhere??=place(site);
        continue;
      }
      const t={group,track:group+'/'+i,kind:'quest',label:type+' · '+handler,name:q.name,side,
        count:have+'/'+n,done:have>=n,
        text:goalText(g,itemName,place,zone,false)+(g.weapon?' · '+g.weapon:'')};
      steps.push(t);
      if(t.done)continue;
      if(['visit','plant','event'].includes(g.do) && reached.some(([id,k])=>id===q.id&&k===i)){
        held=t.held=true;
        if(g.do!=='event')t.text=zone(g.map,g.zone);
        t.count='Extract to confirm';
      } else if(g.do==='give'){
        t.give=true;
        t.itemId=g.item;
        const stash=foundInGrids(home,g.item), carried=foundInGrids(bag,g.item);
        const left=Math.max(0,n-have-stash-carried);
        const name=itemName(g.item);
        t.count=[have+'/'+n+' given',stash&&stash+' at home',carried&&carried+' carried'].filter(Boolean).join(' · ');
        if(left){
          t.text=g.bossFile?'Search the boss’s pockets for '+name:'Find '+left+' × '+name+' in raid';
          const clue=evidenceTask(map,{...p,inv:null},side,g,new Set(KEYS.filter(k=>foundInGrids(bag,k.id)).map(k=>k.id)));
          if(clue)Object.assign(t,clue,{track:group+'/'+i});
        }else{
          delivery=t.delivery=true;
          t.text='Give '+name+' to '+handler+' in Tasks';
        }
        if(carried&&have+stash<n)held=true;
      } else if(g.do==='extract'){
        const e=g.via && exits.find(e=>e.id===g.via);
        t.text=!g.via?'Extract alive':e?'Extract via '+e.name:'Smuggler Cut unavailable this raid';
        if(e){t.at=e;t.via=e.name;t.exitId=e.id;}
        t.exit=true;
      } else if(g.zone){
        t.zone=g.zone;
        t.action=pinAction(q,g);
        if(g.do==='plant')Object.assign(t,evidenceTask(map,p,side,g),{track:group+'/'+i});
        if(g.do==='visit')t.text='Reach '+zone(g.map,g.zone);
      }
    }
    if(!steps.length)continue;
    const todo=steps.filter(t=>!t.done&&!t.held&&!t.delivery);
    const first=todo.find(t=>!t.exit)||todo[0];
    const after=held?'Extract alive to keep credit':delivery?'Hand in via Tasks at base':elsewhere?'Continue at '+elsewhere:'Report to '+handler+' in Tasks';
    if(!first){
      // A completed local leg must not erase the directions for the return trip.
      steps.push({group,track:group+'/return',kind:'quest',label:type+' · '+handler,name:q.name,
        text:after,count:held?'Extraction needed':delivery?'Delivery ready':elsewhere?'Next map':'Report ready',
        summary:true,next:true});
    }else{
      first.next=true;
      first.then=todo.find(t=>t!==first)?.text || (first.give?'Extract alive and hand in via Tasks':after);
      if(held)first.reminder='Extract alive to keep credit';
    }
    for(const step of steps){
      step.side=side;step.story=storyQuest(q);
      step.series=series(q).name;
      step.place=step.zone?zone(map.id,step.zone):step.via;
    }
    orders.push(...steps);
  }
  return orders;
}

/** What the host says there is to stay for: the strongbox, a lead, a Roughneck's job. server/stay.js */
function stayRows(stay,ticks){
  return stay.map(q=>{
    const timer=q.opens&&q.opens>ticks()?()=>q.opens>ticks()?'Opens in '+clock((q.opens-ticks())*SIM.DT):'Open':null;
    return {...q,group:'stay/'+q.id,track:'stay/'+q.id,next:true,via:q.name,timer,count:timer?timer():q.count||(q.opens?'Open':'Marked')};
  });
}
export function activityOrders(courier,incident,post,restocked=[],stay=[],ticks=()=>0){
  const rows=courier.map(t=>({...t,kind:'activity',label:'Optional · Courier',group:'courier',track:'courier',next:true}));
  rows.push(...stayRows(stay||[],ticks));
  if(incident)rows.push({...incident,kind:'event',label:'Live event',group:'incident',track:'incident',next:true});
  for(const [i,t] of post.entries())rows.push({...t,kind:'activity',group:'post',track:'post/'+i,
    label:'Optional · Postmaster',held:t.reached,count:t.reached?'Reached · Extract alive':t.count});
  const next=rows.find(t=>t.group==='post'&&!t.held);
  if(next)next.next=true;
  else if(post.length)rows.push({group:'post',kind:'activity',label:'Optional · Postmaster',
    name:post[0].name,track:'post/return',text:'Extract alive to finish the circuit stop',count:'Ready',summary:true,next:true});
  for(const zone of restocked){
    const track='restock/'+zone.id;
    rows.push({group:track,track,kind:'activity',label:'Optional · Supply report',
      name:zone.name,zone:zone.id,next:true,text:'Search every container here. '+(zone.n?(zone.n===1?'One has':zone.n+' have')+' been restocked, though somebody may have been there first.':''),
      count:(zone.have||0)+' of '+(zone.n||'?')+' found'});
  }
  return rows;
}

// A watch-only goal has no invented destination. Its instructions still fit on the HUD.
export function focusFor(map,t){
  if(!t || t.done || t.held || t.delivery)return;
  const pin=taskPin(map,t);
  return {...(pin||{watch:true,task:true,id:t.track,name:t.name,pinned:t.pinned}),
    order:t.group,title:t.name,kind:t.kind,instruction:t.text,summary:t.summary,progress:t.count,timer:t.timer,expired:t.expired,exitId:t.exitId};
}

export function continueOrder(map,rows,previous){
  const same=rows.find(t=>t.track===previous.id);
  const next=rows.find(t=>t.group===previous.order&&t.next);
  return focusFor(map,same)||focusFor(map,next);
}

export function progressNote(rows,changed){
  const first=rows.find(t=>changed.has(t.group)&&t.next);
  if(!first)return;
  const extra=changed.size>1?' +'+(changed.size-1):'';
  return 'Quest · '+first.name+extra+' · '+first.text+(first.summary?'':' · '+first.count);
}
