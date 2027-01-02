import {h} from './dom.js';
import {colourOf} from './squad.js';
import {objectivePlace} from '../../shared/world/floors.js';
import {tour} from '../../shared/world/tour.js';

/** Planned in the best order: put in order once more from where the raid really starts. `spots` is where each stop is. */
export function fromHere(map,stops,at,sector=null){
  if(!stops.best||!stops.spots||stops.length<2||stops.some(k=>!stops.spots[k]))return stops;
  const order=tour(map,stops.map(k=>stops.spots[k]),{start:at,sector}).map(i=>stops[i]);
  return order;
}

// Only objective references travel with a route. Coordinates are always
// resolved from the recipient's map and current public squad objectives.
export function routePicker(map,stops,send,refresh,sector=null){
  const el=h('section.plan-route'),controls=new Map();
  let rows=[],me=-1,team=[],locked=false,squad=false,seen='';
  const btn=(name,label,onclick)=>h('button',{type:'button',title:name,'aria-label':name,onclick},label);
  const current=()=>stops.map(k=>rows.find(t=>t.key===k)).filter(Boolean);
  const spot=t=>({x:t.at.x,y:t.at.y,z:t.at.z||0,last:!!t.via});
  function note(){
    if(stops.best)stops.spots=Object.fromEntries(current().map(t=>[t.key,spot(t)]));
  }
  function sort(){
    const list=current(),keys=tour(map,list.map(spot),{sector}).map(i=>list[i].key);
    stops.splice(0,stops.length,...keys,...stops.filter(k=>!keys.includes(k)));
    stops.best=true;paint();
  }
  const same=(r)=>r.stops.join()===stops.join()&&!!r.best===!!stops.best;
  /** What a teammate has shared, without the stops this map does not know here. */
  const offered=i=>{const r=team[i]?.route;return r&&{stops:r.stops.filter(k=>rows.some(t=>t.key===k)),best:r.best};};
  function paint(){
    const list=current();
    note();
    for(const [k,b] of controls){
      const n=stops.indexOf(k);
      b.textContent=n<0?'+':String(n+1);
      b.disabled=locked||n<0&&stops.length>=32;
      b.setAttribute('aria-pressed',String(n>=0));
      b.setAttribute('aria-label',b.title=(n<0?'Add to route · ':'Remove stop '+(n+1)+' · ')+b.dataset.stop);
    }
    const move=(a,b)=>{
      [stops[a],stops[b]]=[stops[b],stops[a]];
      stops.best=false;paint();
    };
    const mine=offered(me)||{stops:[]},gave=mine.stops.length>0;
    const share=send&&squad&&!locked&&(list.length||gave)&&
      btn('Offer this route to your squad',list.length?(gave&&same(mine)?'Shared':'Share route'):'Withdraw',
        ()=>send('planRoute',{stops:[...stops],best:!!stops.best}));
    if(share)share.disabled=gave&&same(mine);
    const best=!locked&&list.length>1&&btn('Put the stops in the shortest walking order',stops.best?'In best order':'Best order',sort);
    if(best)best.disabled=!!stops.best;
    const theirs=!send||!squad||locked?[]:team.flatMap((m,i)=>{
      const r=i===me?null:offered(i);
      if(!r?.stops.length)return [];
      const on=same(r),b=btn('Use '+m.name+'’s route',(on?'Using ':'Use ')+m.name+'’s route · '+r.stops.length,()=>{
        stops.splice(0,stops.length,...r.stops);stops.best=!!r.best;paint();
      });
      b.disabled=on;
      return [h('div.plan-offer',{},h('i.plan-number',{style:'--player:'+colourOf(i)},String(i+1)),b)];
    });
    el.replaceChildren(h('header',{},h('b',{},list.length?'Route · '+list.length:'Plan a route')),
      ...(best||share?[h('div.plan-share',{},best||null,share||null)]:[]),
      ...theirs,
      ...(!list.length?[h('small',{},'Use + beside a task to add it to your HUD.')]:[]),
      ...list.map((t,i)=>{
        const name=t.zone?objectivePlace(map,t.zone):t.via||t.name;
        const row=h('div',{},btn('Show '+name,(i+1)+' · '+name,()=>refresh(t)),
          !locked&&i>0&&btn('Move '+name+' earlier','↑',()=>move(i,i-1)),
          !locked&&i+1<list.length&&btn('Move '+name+' later','↓',()=>move(i,i+1)),
          !locked&&btn('Remove '+name,'×',()=>toggle(t.key)));
        return row;
      }),
      ...(stops.best&&list.length>1?[h('small',{},'Shortest walk. Checked again from where you start.')]:[]));
    refresh();
  }
  function toggle(k){
    const i=stops.indexOf(k);
    if(i>=0)stops.splice(i,1);else if(stops.length<32){stops.push(k);stops.best=false;}
    paint();
  }
  return {el,
    wrap(t,row){
      if(!t.at||!t.key||t.handIn&&!t.placeId)return row;
      const b=btn('Add to route','+',()=>toggle(t.key));
      b.dataset.stop=t.name+' · '+t.text;
      controls.set(t.key,b);
      return h('div.plan-step',{},row,b);
    },
    reset(){controls.clear();},
    update(all,prune=true){
      rows=all.filter(t=>t.at&&t.key);
      if(prune)stops.splice(0,stops.length,...current().map(t=>t.key));
      paint();
    },
    status(m){
      // A host from before v2.67 knows the leader's route only.
      const list=m.team.map(q=>({name:q.name,route:q.route||(q.leader&&m.sharedRoute?.length?{stops:m.sharedRoute}:null)}));
      const next=JSON.stringify([m.me,m.left!=null,m.total>1,list]);
      if(next===seen)return;
      seen=next;me=m.me;team=list;locked=m.left!=null;squad=m.total>1;paint();
    }
  };
}
