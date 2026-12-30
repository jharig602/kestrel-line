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
import { leftHere } from '../../shared/data/quests.js';
import { whose } from '../../shared/data/sides.js';

export function postTasks(map,p,side,status) {
  const run=side==='contractor' && postRun(p,map.id);
  if(!run)return [];
  const name='Postmaster · Circuit '+run.round;
  return [...run.stops.map(id=>{
    const reached=status?.reached.includes(id);
    return {name,text:'Visit '+objectivePlace(map,id),action:'visit',side,
      reached,zone:reached?null:id,count:reached?'1/1':'0/1'};
  }),{name,text:run.text+' · Extract alive with both stops this raid',
    count:(status?.count||0).toLocaleString()+'/'+run.target.toLocaleString(),reached:status?.ready}];
}

export function objectives(map,p,side,line) {
  return leftHere(side,whose(p,side).quests,map.id).map(({q,g,have,n})=>{
    const z=map.zones.find(a=>a.id===g.zone), e=g.via && map.extracts.find(a=>a.id===g.via);
    const at=z ? {x:(z.x0+z.x1+1)/2,y:(z.y0+z.y1+1)/2,z:z.z||0} : e;
    return {name:q.name,kind:'quest',story:storyQuest(q),text:line(g),count:have+'/'+n,zone:g.zone,action:pinAction(q,g),side,at:pinAction(q,g) && g.zone ? taskPin(map,{zone:g.zone,action:g.do,side}) : at,via:e?.name,...evidenceTask(map,p,side,g)};
  }).concat(postTasks(map,p,side).map(t=>({...t,at:taskPin(map,t)})));
}

// Every coordinate is a tenth of a metre on a named floor. Screen size, pan,
// zoom and the crop around a basement never change another player's drawing.
export function planner(map,tasks,{send,close,floors,studio,prepare,shared=false,scav=false,lines=[]}={}) {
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
    board.jump(z,null,1);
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
    if(launch){
      launch.textContent=ready.textContent;
      launch.disabled=ready.disabled;
    }
    if(available&&view===undefined)choose(!!send);
    if(!available&&view)choose(false);
  }
  let selected;
  function order(t) {
    const row=h(t.at?'button.plan-job':'div.plan-job',{},
      h('b',t.kind==='quest'?{'data-track':questTone(t.side,t.story)}:{},(t.story?'★ ':t.at?'◆ ':'')+t.name+' · '+t.count),
      h('span',{},markedOrder(map,t.text,t)));
    if(t.at){
      row.title='Show on map';
      row.onclick=()=>{
        selected?.removeAttribute('aria-current');
        selected=row;
        row.setAttribute('aria-current','location');
        board.target=t.at;
        board.jump(t.at.z||0,t.at,3.6);
      };
    }
    return row;
  }
  const side=h('aside.legend',{},
    h('div.plan-title',{},h('b',{},shared?'Squad plan':'Route plan'),exit),
    !send && h('h3',{},map.name),
    send && ready,showLine,roster,info,
    scav && sectorFor(map,"scav") && h('p',{},'Snipers fire on Roughnecks beyond the amber line. Vipers can cross.'),
    actions,
    h('div.plan-floors',{},floorsBar),
    h('div.lab',{},'Field orders'),
    !tasks.length && h('p',{},'No active tasks here.'),
    tasks.map(order),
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
  const board={side,z:0,sector:sectorFor(map,scav?'scav':'pmc'),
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
    draw(g,cam,z) {
      board.z=z;
      floorsBar.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===z)));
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
  sheet.classList.add('planning');
  sheet.append(parade);
  const dispose=sheet.dispose;
  sheet.dispose=()=>{roster.dispose();dispose?.();};
  sheet.showRoster=members;
  sheet.message=m=>{
    if (m.edit) { receive(m.edit);return; }
    if (!m.team) return;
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
    info.textContent=locked ? '' : leader
      ? (m.count===m.total ? 'Start the 10-second countdown when you’re ready.' : 'Waiting for the squad to be ready.')
      : mine ? 'Waiting for the leader to start.' : 'Choose Ready when you’re done planning.';
    board.refresh();
  };
  return sheet;
}
