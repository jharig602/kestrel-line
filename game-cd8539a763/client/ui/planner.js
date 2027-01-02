import { routePicker } from './routePicker.js';
import { storyQuest, questTone, markedOrder } from './questSignals.js';
import { rosterPanel } from './roster.js';
import { objectivePlace } from '../../shared/world/floors.js';
import { evidenceTask } from './proof.js';
import { postRun } from '../../shared/data/postmaster.js';
import {sectorFor} from '../../shared/world/sector.js';
import { h } from './dom.js';
import { colourOf } from './squad.js';
import { mapSheet } from './raidAtlas.js';
import { taskPin, pinAction } from './courier.js';
import { itemDef } from '../../shared/items/registry.js';
import { leftHere,questsFor,goalText } from '../../shared/data/quests.js';
import { whose } from '../../shared/data/sides.js';

export function postTasks(map,p,side,status) {
  const run=side==='contractor' && postRun(p,map.id);
  return circuitOrders(map,run,side,status);
}

function circuitOrders(map,run,side,status){
  if(!run)return [];
  const name='Postmaster · Circuit '+run.round;
  return [...run.stops.map(id=>{
    const reached=status?.reached.includes(id);
    return {name,text:'Visit '+objectivePlace(map,id),action:'visit',side,
      reached,zone:reached?null:id,count:reached?'1/1':'0/1'};
  }),{name,text:run.text+' · Extract alive with both stops this raid',
    count:(status?.count||0).toLocaleString()+'/'+run.target.toLocaleString(),reached:status?.ready}];
}

function mission(map,p,side,line,q,g,have,n) {
  const z=map.zones.find(a=>a.id===g.zone),e=g.via&&map.extracts.find(a=>a.id===g.via);
  const action=pinAction(q,g);
  const at=action&&g.zone?taskPin(map,{zone:g.zone,action:g.do,side}):
    // Somewhere to stand, the same as in the raid: the middle of a place can be solid rock.
    z?taskPin(map,{zone:g.zone})||{x:(z.x0+z.x1+1)/2,y:(z.y0+z.y1+1)/2,z:z.z||0}:e;
  return {key:q.id+'/'+q.goals.indexOf(g),name:q.name,kind:'quest',story:storyQuest(q),text:line(g),
    count:have+'/'+n,handIn:g.do==='give',zone:g.zone,action,side,at,via:e?.name,...evidenceTask(map,p,side,g)};
}

function circuitPins(map,orders){
  return orders.map(t=>({...t,key:t.name+'/'+(t.zone||'total'),at:taskPin(map,t)}));
}

export function objectives(map,p,side,line) {
  return leftHere(side,whose(p,side).quests,map.id).map(({q,g,have,n})=>mission(map,p,side,line,q,g,have,n))
    .concat(circuitPins(map,postTasks(map,p,side)));
}

// Resolve references against the local quest catalogue. Never need a teammate's
// profile or inventory. A shared step can have different counts for each owner.
export function squadOrders(map,side,team,own){
  const catalog=new Map(questsFor(side).map(q=>[q.id,q]));
  const line=g=>goalText(g,id=>itemDef(id).name,()=>map.name,(_,zone)=>objectivePlace(map,zone),false);
  const rows=new Map();
  function add(t,i){
    if(!rows.has(t.key))rows.set(t.key,{...t,at:t.at&&{...t.at},owners:[]});
    const row=rows.get(t.key);
    if(!row.owners.some(o=>o.i===i))row.owners.push({i,name:team[i].name,count:t.count});
  }
  const me=team.findIndex(m=>m.you);
  if(me>=0)for(const t of own){
    // A local hand-in at base and a teammate's outstanding field pickup
    // can belong to the same step without sharing a location.
    add(t.handIn&&!t.at?{...t,key:t.key+'/base'}:t,me);
  }
  team.forEach(({you,here,plan},i)=>{
    if(you||here===false||!plan)return;
    for(const j of [...(plan.jobs||[]),...(plan.pickups||[])]){
      const q=catalog.get(j.id),g=q?.goals[j.step];
      if(!g||(g.map&&g.map!==map.id)||j.n<=0)continue;
      const n=g.n||1,key=q.id+'/'+j.step;
      const t=rows.get(key);
      add(t?{...t,count:(n-j.n)+'/'+n}:mission(map,{},side,line,q,g,n-j.n,n),i);
    }
    if(plan.post&&side==='contractor'){
      for(const t of circuitPins(map,circuitOrders(map,plan.post,side)))add(t,i);
    }
  });
  for(const row of rows.values())row.owners.sort((a,b)=>a.i-b.i);
  return [...rows.values()].sort((a,b)=>Number(!!b.at)-Number(!!a.at)||b.owners.length-a.owners.length);
}

// Every coordinate is a tenth of a metre on a named floor. Screen size, pan,
// zoom and the selected level never change another player's drawing.
export function planner(map,tasks,{send,close,floors,studio,prepare,shared=false,scav=false,lines=[],stops=[]}={}) {
  let me=0, pen=false, mine=false, leader=false, locked=false, draft=null;

  const button=(s,click)=>h('button',{type:'button',onclick:click},s);
  const roster=rosterPanel(studio,send||prepare), info=h('div.plan-info');
  const ready=button('Ready',()=>leader ? send('planStart',{on:!locked}) : send('planReady',{on:!mine}));
  ready.disabled=true;
  ready.className='plan-ready';
  const mode=button('Draw',()=>{
    pen=!pen;
    mode.textContent=pen?'Pan':'Draw';
    mode.setAttribute('aria-pressed',String(pen));
    sheet.classList.toggle('inking',pen);
  });
  const change=edit=>{
    if(send) send('sketch',edit); else receive({...edit,n:0});
  };
  const undo=button('Undo',()=>change({tool:'undo',z:board.z}));
  const clear=button('Clear mine',()=>change({tool:'clear',z:board.z}));
  const floorsBar=map.floors.map((f,z)=>button(z===map.basement?'Basement':z?'Floor '+(z+1):'Ground',()=>{
    selected?.removeAttribute('aria-current');
    selected=null;board.target=null;
    board.jump(z);
  }));
  const actions=h('div.plan-tools',{},mode,undo,clear);
  let view;
  const showLine=button('Squad lineup',()=>choose(true));
  showLine.hidden=true;
  showLine.className='crew-show';
  const exit=button(close?'Close':'Cancel',close||(()=>send('cancelLoad',{})));
  const launch=send&&button('Ready',()=>ready.click());
  if(launch)launch.className='crew-launch';
  const mapButton=button('Tactical map',()=>choose(false));
  const parade=h('section.crew-parade',{},
    h('div.crew-bar',{},h('strong',{},'Squad lineup'),h('span',{},'Select a teammate to inspect'),
      mapButton,launch,button(close?'Close':'Cancel',()=>exit.click())),
    roster.band);
  function choose(on){
    view=on;
    roster.close();
    sheet.classList.toggle('in-lineup',on);
    if(on)roster.band.paint();
  }
  function members(team,hires=[]){
    const available=team.length+hires.length>1;
    showLine.hidden=!available;
    roster.update(team,hires,locked);
    updateJobs(team);
    if(launch){
      launch.textContent=ready.textContent;
      launch.disabled=ready.disabled;
    }
    if(available&&view===undefined)choose(!!send);
    if(!available&&view)choose(false);
  }
  const filter=h('div.plan-players',{'aria-label':'Filter objectives by player'});
  const list=h('div.plan-orders');
  let selected,signature='',rosterKey='',who=-1;
  const entries=new Map();
  const badge=i=>h('i.plan-number',{style:'--player:'+colourOf(i)},String(i+1));
  const picker=routePicker(map,stops,send,t=>{
    if(t){
      if(entries.has(t))entries.get(t).click();
      else {selected?.removeAttribute('aria-current');board.target=t.at;board.jump(t.at.z||0);}
    }else if(mounted)board.refresh();
  },sectorFor(map,scav?'scav':'pmc'));
  let mounted=false;
  function order(t) {
    const sharedCount=t.owners?.some(o=>o.count!==t.count);
    const row=h(t.at?'button.plan-job':'div.plan-job',{},
      h('b',t.kind==='quest'?{'data-track':questTone(t.side,t.story)}:{},(t.story?'★ ':t.at?'◆ ':'')+t.name+(sharedCount?'':' · '+t.count)),
      h('span',{},markedOrder(map,t.text,t)),
      t.owners&&h('div.plan-owners',{},t.owners.map(o=>h('small',{},badge(o.i),o.name+(sharedCount?' · '+o.count:'')))));
    entries.set(t,row);
    if(t.at){
      row.title='Show on map';
      row.onclick=()=>{
        selected?.removeAttribute('aria-current');
        selected=row;
        row.setAttribute('aria-current','location');
        board.target=t.at;
        board.jump(t.at.z||0);
      };
    }
    return picker.wrap(t,row);
  }
  function showJobs(rows){
    entries.clear();picker.reset();
    list.replaceChildren(...(rows.length?rows.map(order):[h('p',{},'No active tasks here.')]));
  }
  function updateJobs(team){
    if(!shared)return;
    // Ready state, gear and countdown packets must not reset a selection.
    const next=JSON.stringify(team.map(m=>[m.seat,m.name,m.you,m.here,m.plan?.jobs,m.plan?.pickups,m.plan?.post]));
    if(signature===next)return;
    signature=next;
    const members=JSON.stringify(team.map(m=>[m.seat,m.name,m.you]));
    if(members!==rosterKey)who=-1;
    rosterKey=members;
    const multi=team.length>1;
    const all=multi?squadOrders(map,scav?'scav':'contractor',team,tasks):tasks;
    const buttons=[];
    function apply(index){
      who=index;
      const rows=index<0?all:all.filter(t=>t.owners.some(o=>o.i===index));
      const previous=board.orders?.find(t=>t.at&&t.at===board.target);
      const keep=previous&&rows.find(t=>t.key===previous.key&&t.at);
      board.target=keep?.at;
      for(const t of rows)t.stop=t.action?t.at:null;
      board.orders=rows;
      showJobs(board.orders);
      picker.update(all,!send||team.length===expected);
      selected=keep&&entries.get(board.orders.find(t=>t.key===keep.key));
      selected?.setAttribute('aria-current','location');
      buttons.forEach(({btn,i})=>btn.setAttribute('aria-pressed',String(i===index)));
      board.refresh();
    }
    function option(i,name){
      const btn=button('',()=>apply(i));
      btn.append(...(i<0?[]:[badge(i)]),name);
      buttons.push({btn,i});
    }
    if(multi){
      option(-1,'Everyone');
      team.forEach((m,i)=>{if(m.here!==false&&(m.you||m.plan))option(i,m.you?'You':m.name);});
    }
    filter.replaceChildren(...buttons.map(q=>q.btn));
    apply(buttons.some(q=>q.i===who)?who:-1);
  }
  let expected=0;
  showJobs(tasks);
  const side=h('aside.legend',{},
    h('div.plan-title',{},h('b',{},shared?'Squad plan':'Route plan'),exit),
    !send && h('h3',{},map.name),
    send && ready,showLine,roster,info,
    scav && sectorFor(map,"scav") && h('p',{},'Snipers fire on Weasels beyond the amber line. Vipers can cross.'),
    actions,
    h('div.plan-floors',{},floorsBar),
    picker.el, h('div.lab',{},'Field orders'),
    filter,list,
    h('p',{},'Drag to pan. Pinch or scroll to zoom.'+(send?'':' Drawings carry into deployment'+(shared?' and will be shared with your squad.':'.')) ));
  function receive(edit) {
    const {tool,n,z}=edit;
    if (tool==='undo' || tool==='clear') {
      for(let i=lines.length-1;i>=0;i--) if(lines[i].n===n && lines[i].z===z) {
        lines.splice(i,1);
        if(tool==='undo') break;
      }
    } else {
      if(lines.filter(l=>l.n===n).length>=16) lines.splice(lines.findIndex(l=>l.n===n),1);
      lines.push(edit);
    }
    board.refresh();
  }
  function point(p) {
    return [Math.round(10*Math.max(0,Math.min(p.x,map.w))),Math.round(10*Math.max(0,Math.min(p.y,map.h)))];
  }
  const board={side,stops,z:0,sector:sectorFor(map,scav?'scav':'pmc'),
    pick(rows){
      const current=rows.findIndex(t=>t.at===board.target);
      const row=entries.get(rows[(current+1)%rows.length]);
      row?.click();row?.scrollIntoView?.({block:'nearest'});
    },
    down(p,z) {
      if(!pen||locked) return false;
      draft={n:me,z,points:point(p)};
      board.refresh();return true;
    },
    move(p) {
      if (!draft) return;
      const a=draft.points,[x,y]=point(p);
      if(x===a.at(-2)&&y===a.at(-1))return;
      if(a.length>=158) {
        const sampled=[];
        for(let i=0;i<a.length;i+=4) sampled.push(a[i],a[i+1]);
        draft.points=sampled;
      }
      draft.points.push(x,y);
      board.refresh();
    },
    end(cancel) {
      if(!draft) return;
      const {z,points}=draft;draft=null;
      if(!cancel && !locked) change({z,points,tool:'draw'});
      board.refresh();
    },
    /** Stops of the route that are on another floor than this one, and which way that is. */
    elsewhere(z) {
      const deep=q=>q===map.basement?-1:q;
      return stops.flatMap((key,i)=>{
        const at=(board.orders||tasks).find(t=>t.key===key)?.at,floor=at?.z||0;
        return !at||floor===z?[]:[{at,name:(i+1)+' '+(deep(floor)>deep(z)?'↑':'↓')+' '+(floor===map.basement?'Basement':floor?'Floor '+(floor+1):'Ground')}];
      });
    },
    draw(g,cam,z) {
      const path=stops.map(key=>(board.orders||tasks).find(t=>t.key===key)?.at);
      g.save();g.strokeStyle='#ffe09e';g.lineWidth=2;g.setLineDash([5,5]);
      g.beginPath();
      // From stop to stop on every floor: one upstairs is still in that building.
      const known=path.filter(Boolean);
      known.forEach((at,i)=>{
        const p=cam.screen(at);
        if(i)g.lineTo(p.x,p.y); else g.moveTo(p.x,p.y);
      });
      g.stroke();
      g.restore();
      board.z=z;
      // A line on another floor is not on this map. Its button says so, in the colour of whoever drew the last one there.
      floorsBar.forEach((b,i)=>{
        const inked=i!==z&&lines.findLast(l=>l.z===i);
        b.setAttribute('aria-pressed',String(i===z));
        b.classList.toggle('inked',!!inked);
        b.title=inked?'Something is drawn on this floor':'';
        if(inked)b.style.setProperty('--ink',colourOf(inked.n));
      });
      g.save();
      g.lineJoin=g.lineCap='round';
      for(const l of [...lines,draft]) {
        if(!l||l.z!==z) continue;
        g.beginPath();
        for(let i=0;i<l.points.length;i+=2) {
          const p=cam.screen({x:l.points[i]/10,y:l.points[i+1]/10});
          if(!i)g.moveTo(p.x,p.y);
          g.lineTo(p.x+.01,p.y);
        }
        g.strokeStyle='#0b141cd9';g.lineWidth=6;g.stroke();
        g.strokeStyle=colourOf(l.n);g.lineWidth=l.points.length===2?9:3.5;g.stroke();
      }
      g.restore();
    },
  };
  const sheet=mapSheet(map,null,[],tasks,[],()=>{},floors,board);
  mounted=true;
  picker.update(tasks,!shared);
  sheet.classList.add('planning');
  sheet.append(parade);
  const dispose=sheet.dispose;
  sheet.dispose=()=>{roster.dispose();dispose?.();};
  sheet.showRoster=members;
  sheet.message=m=>{
    if (m.edit) { receive(m.edit);return; }
    if (!m.team) return;
    expected=m.total;
    me=m.me; mine=m.team[me].ready; locked=m.left!=null;
    leader=m.team[me].leader;
    ready.disabled=leader ? !locked && m.count!==m.total : locked;
    sheet.classList.toggle('inking',pen&&!locked);
    if(locked) mode.textContent='Draw';
    ready.textContent=leader ? (locked?'Pause & plan':'Start raid')
      : locked?'Deploying':mine?'Cancel ready':'Ready';
    actions.hidden=locked;
    if(locked) { pen=false;draft=null; }
    members(m.team.map((q,i)=>({...q,you:i===me})),m.hires);
    picker.status(m);
    info.textContent=locked ? '' : leader
      ? (m.count===m.total ? 'Start the 10-second countdown when you’re ready.' : 'Waiting for the squad to be ready.')
      : mine ? 'Waiting for the leader to start.' : 'Choose Ready when you’re done planning.';
    board.refresh();
  };
  return sheet;
}
