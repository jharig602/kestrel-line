import {h} from './dom.js';
import {objectivePlace} from '../../shared/world/floors.js';

// Only objective references travel with a route. Coordinates are always
// resolved from the recipient's map and current public squad objectives.
export function routePicker(map,stops,send,refresh){
  const el=h('section.plan-route'),controls=new Map();
  let rows=[],leader=false,shared=[],locked=false,squad=false;
  const btn=(name,label,onclick)=>h('button',{type:'button',title:name,'aria-label':name,onclick},label);
  const current=()=>stops.map(k=>rows.find(t=>t.key===k)).filter(Boolean);
  function paint(){
    const list=current();
    for(const [k,b] of controls){
      const n=stops.indexOf(k);
      b.textContent=n<0?'+':String(n+1);
      b.disabled=locked||n<0&&stops.length>=32;
      b.setAttribute('aria-pressed',String(n>=0));
      b.setAttribute('aria-label',b.title=(n<0?'Add to route · ':'Remove stop '+(n+1)+' · ')+b.dataset.stop);
    }
    const move=(a,b)=>{
      [stops[a],stops[b]]=[stops[b],stops[a]];
      paint();
    };
    const use=shared.filter(key=>rows.some(t=>t.key===key));
    const same=use.join()===stops.join();
    const share=send&&squad&&!locked&&(leader?(list.length||shared.length)&&
      btn('Offer this route to squadmates',same?'Shared':list.length?'Share route':'Withdraw',()=>send('planRoute',{stops:[...stops]})):
      use.length&&btn('Copy the leader’s route',same?'Using squad route':'Use squad route',()=>{
        stops.splice(0,stops.length,...use);paint();
      }));
    if(share)share.disabled=same;
    el.replaceChildren(h('header',{},h('b',{},list.length?'Route · '+list.length:'Plan a route'),share||null),
      ...(!list.length?[h('small',{},'Use + beside a task to add it to your HUD.')]:[]),
      ...list.map((t,i)=>{
        const name=t.zone?objectivePlace(map,t.zone):t.via||t.name;
        const row=h('div',{},btn('Show '+name,(i+1)+' · '+name,()=>refresh(t)),
          !locked&&i>0&&btn('Move '+name+' earlier','↑',()=>move(i,i-1)),
          !locked&&i+1<list.length&&btn('Move '+name+' later','↓',()=>move(i,i+1)),
          !locked&&btn('Remove '+name,'×',()=>toggle(t.key)));
        return row;
      }));
    refresh();
  }
  function toggle(k){
    const i=stops.indexOf(k);
    if(i>=0)stops.splice(i,1);else if(stops.length<32)stops.push(k);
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
      const next=m.sharedRoute||[],host=m.team[m.me].leader;
      if(leader===host&&locked===(m.left!=null)&&squad===(m.total>1)&&shared.join()===next.join())return;
      leader=host;locked=m.left!=null;squad=m.total>1;shared=next;paint();
    }
  };
}
