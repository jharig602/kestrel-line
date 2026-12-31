import {h} from './dom.js';
import {exitDistance,routeRange} from './exfil.js';
import {questInk} from './questSignals.js';
import {colourOf} from './squad.js';

export function visibleOrders(items,primary,limit){
  // Keep a live call visible even when the selected route fills the panel.
  const calls=items.filter(t=>t!==primary&&t.kind==='event');
  const first=primary?[primary]:[];
  const shown=[...first,...items.filter(t=>t!==primary)].slice(0,limit);
  if(calls.length&&!shown.includes(calls[0])&&limit>first.length)shown[limit-1]=calls[0];
  return shown;
}

function row(t,me,path,compact){
  const p=t.pin,target=path?.target||p,located=target&&!target.watch;
  const active=t.kind!=='quest';
  const ink=active?'#ffb86d':questInk(t);
  const angle=located?Math.atan2(target.y-me.y,target.x-me.x)*180/Math.PI+90:0;
  const distance=located?routeRange({},path?.metres??exitDistance(me,p)):'';
  const title=t.place||t.name;
  const kind=t.kind==='event'?'Live':active?'Activity':t.story?'★':'◆';
  const detail=t.timer?.()||path?.turn||t.count;
  const crew=t.owners?.length>0&&h('span.stop-crew',{},t.owners.map(o=>h('b',{style:'background:'+colourOf(o.i)},String(o.i+1))));
  const action=t.text==='Search a container in '+title?'Search a container':
    t.text==='Reach '+title?'Visit this area and extract alive':
    t.text?.startsWith(title+' · ')?t.text.slice(title.length+3):t.text;
  return h('div.field-stop'+(active?'.field-event':''),{style:'--pin:'+ink},
    h('i',{style:'transform:rotate('+angle+'deg)'},located?'↑':'•'),
    h('strong',{},t.step?t.step+'  ·  ':'',title),
    h('em',{},distance),
    !compact&&h('div.stop-detail',{},crew,h('span',{},kind+' '+(t.name===title?action:t.name)),h('small',{},detail)),
    !compact&&t.name!==title&&h('div.stop-action',{},action));
}

export function objectiveHud(){
  const el=h('section.field-objectives',{'aria-label':'Raid objectives',hidden:true});
  function draw(s,show,open,pinned,touch){
    if(!show){el.hidden=true;return;}
    const order=s.tracked;
    const info=s.fieldRoute?.read(order,pinned,s.now,s.me)||{items:[]};
    const primary=info.primary||(order&&!order.expired?.()&&{kind:order.kind,name:order.title,text:order.instruction,
      count:order.progress,timer:order.timer,pin:order,place:order.watch?'':order.name});
    const compact=touch||s.view.h<550;
    const limit=compact?(s.view.h<380?2:3):Math.min(5,Math.max(2,Math.floor((s.view.h-250-34*s.mates.length)/76)));
    const rows=open?visibleOrders(info.items,primary,limit):primary?[primary]:[];
    el.hidden=!rows.length&&!info.done;
    if(el.hidden)return;
    const more=info.items.filter(t=>!rows.includes(t)).length;
    el.classList.toggle('brief',!open);
    el.replaceChildren(...[open&&h('header',{},h('b',{},'Objectives'),h('span',{},more?'+'+more+' · Map':'Raid plan')),
      info.done&&h('div.stop-done',{},'✓ '+info.done),
      rows.map(t=>row(t,s.me,t===primary?(order?s.route:info.walk):null,compact&&!open)),
      !open&&primary&&compact&&primary.timer&&h('small',{},primary.timer())].flat().filter(Boolean));
  }
  return {el,draw};
}
