import {firingPoint} from '../../shared/world/practiceYard.js';
import { lineX, lineY, targetPoint } from '../../shared/camp.js';
import { h } from './dom.js';
import { practice, rangeGuns, drillInput, yard } from '../../shared/sim/practice.js';
import { lineKit, lineEffects } from '../../shared/sim/lineEffects.js';
import { reloadPose } from '../../shared/sim/gestures.js';
import { NOISE } from '../../shared/sim/sound.js';
import { HUSHED, weapon } from '../../shared/items/weapons.js';
import { BTN } from '../../shared/sim/commands.js';
import { SIM } from '../../shared/tuning.js';
import { casePool } from '../ejection.js';
import { gunCues } from '../actionAudio.js';
import { own, caseContact, hearWorld, rangeImpact, handling, around } from '../audio.js';

// The visible course and the practice world now share metre distances.
// Keep the lane on the same map while the camera looks downrange.
export function firingLine({onRange,wrap,map,me,p,sq,ask,project,place,roaming}){
  const brass=casePool(24,caseContact), sprites=[];
  // Camp walkers are rendered at the origin and projected onto the lane.
  // Translate the current port to the practice actor's coordinates once at release.
  const rangeRig={port:()=>{
    const offset=me.casePort,a=session.sim.actor;
    return offset && {x:a.x+offset.x,y:offset.y,z:a.y+offset.z};
  }};
  function drawCases(pool,sprites,x,y){
    let count=0;
    for(const c of pool.cases){
      if(c.delay>0)continue;
      let el=sprites[count++];
      if(!el){
        el=h('i');sprites.push(el);
        el.style.cssText='position:absolute;width:4px;height:1.5px;pointer-events:none;z-index:55;border-radius:1px';
        map.append(el);
      }
      el.style.background=c.shell?'linear-gradient(to right,#efbd67 25%,#ae432c 26%)':'#d5ab65';
      el.style.transform='rotate('+c.tilt+'rad)';
      place(el,project(x+c.x,y+c.y,c.h-.39));
    }
    while(sprites.length>count)sprites.pop().remove();
  }
  // Keep the other lanes running for spectators, even with no local
  // practice session. Project back from the shared yard in metres.
  const lanes=new Map(), shared=casePool(36,caseContact), otherSprites=[];
  const yardX=firingPoint.x-lineX, yardY=firingPoint.y-lineY;
  function drawTeammates(dt){
    if(!lanes.size && !shared.cases.length && !otherSprites.length)return;
    const ground=acousticMap??=yard(0);
    for(const [a,lane] of lanes){
      const actor=lane.actor;
      actor.x=a.x+yardX;actor.y=a.y+yardY;actor.aim=a.aim;actor.gesture=a.gesture;
      shared.teammate(lane,actor,lane.id,lane.shots,ground);
      lane.shots.length=0;
    }
    shared.update(dt,ground,{x:me.x+yardX,y:me.y+yardY,z:0});
    drawCases(shared,otherSprites,-yardX,-yardY);
  }
  const trackGun=gunCues(own,handling);
  let session,held=null,reload=false,pending=false,selected,acousticMap;
  const toggle=h('button.line-start',{onclick:start},'Start practice');
  const tally=h('span.line-score',{'aria-live':'polite'});
  const mag=h('button.line-mag',{onclick:()=>{reload=true;}});
  const timer=h('button.line-drill',{onclick:()=>{
    if(!session||session.drill)return;
    const {score,world}=session.sim;
    session.drill={shots:score.shots,hits:score.hits,end:world.tick+20*SIM.HZ};
    handling('beep');
    timer.disabled=true;
  }},'Start drill');
  const solo=h('button.line-drill',{onclick:()=>onRange()},'Solo drills ›');
  const panel=h('div.line-panel',{hidden:true},tally,mag,timer,onRange&&solo,toggle);
  wrap.append(panel);
  const face=(distance,offset)=>[...targetPoint(distance,offset),p.stations.range>=2?.94:.83];
  const distances=h('div.line-distances',{hidden:true,'aria-label':'Look downrange'});
  wrap.append(distances);
  function focus(d){
    if(!session)return;
    held=null;pending=false;
    session.distance=d;
    for(const b of distances.children)b.setAttribute('aria-pressed',String(+b.dataset.metres===d));
    const group=session.sim.targets.filter(t=>t.distance===d);
    aim(group[1]);
  }
  function pose(a,kit,gesture){
    if(kit&&!a.shooting){
      a.baseLook=a.look;
      a.look=a.look.slice();a.look[2]=kit[0];a.look[8]=kit[1];a.look[11]=kit[2];
    }else if(!kit&&a.shooting){
      a.look=a.baseLook;a.tip=a.casePort=a.squadGun=null;a.kick=a.lastRound=false;
    }
    a.shooting=!!kit;a.gesture=gesture;
    a.el.classList.toggle('shooting',a.shooting);
  }
  function effect(a,fx){
    const shot=fx.tag!=null;
    const mark=h('i.'+(shot?'line-flash':'line-hit')+(fx.tag>=HUSHED?'.quiet':''));
    if(shot){
      a.kick=true;
      a.lastRound=a===me ? session.sim.actor.weapon.mag===0 : !!fx.slideLocked;
      if(a!==me)lanes.get(a).shots.push({tick:fx.n,locked:a.lastRound});
      const tip=a.tip;
      place(mark,project(a.x+(tip?.x??.98),a.y+(tip?.z??0),-.39+(tip?.y??1.37)));
      if(a===me)own.shot(fx.tag,session.sim.world.map,session.sim.actor);
      else{
        const dx=me.x-a.x,dy=me.y-a.y;
        hearWorld({kind:NOISE.GUNSHOT,tag:fx.tag,tone:fx.tone,slideLocked:fx.slideLocked,x:14,y:5,z:0,strength:.93/(1+.13*Math.hypot(dx,dy))},
          {x:14+dx,y:5+dy,z:0,aim:me.aim},acousticMap??=yard(0));
      }
    }else {
      place(mark,project(...face(fx.distance,fx.offset)));
      const local=a===me;
      const dx=a.x-me.x+fx.distance,dy=a.y-me.y+fx.offset;
      rangeImpact(Math.hypot(dx,dy),dx/Math.max(6,Math.hypot(dx,dy)),
        local ? session.sim.steel : undefined,local ? 1 : .47);
    }
    map.append(mark);mark.onanimationend=()=>mark.remove();
    setTimeout(()=>mark.remove(),550);
  }
  function remote(a,report){
    if(report?.id!==a.lineId){
      lanes.delete(a);
      if(a.shooting)pose(a,null);
      a.lineId=report?.id;a.seen=0;
    }
    if(!report)return;
    pose(a,report.kit,report.reload);
    a.squadGun=report.locked==null ? null : {locked:report.locked};
    if(!lanes.has(a)){
      const actor={z:0,stance:2};
      lanes.set(a,{actor,id:report.kit[0],shots:[],port(){
        const offset=a.casePort;
        return offset && {x:actor.x+offset.x,y:offset.y,z:actor.y+offset.z};
      }});
    }
    for(const fx of report.events)if(fx.n>a.seen){
      a.seen=fx.n;if(roaming())effect(a,fx);
    }
  }
  function send(s,op,args){
    ask(op,{seed:s.seed,...args}).then(({err,data})=>{
      if(data)Object.assign(p.skills,data);
      if(err && s===session){stop(false);tally.textContent=err;}
    });
  }
  function flush(s,end=false){
    send(s,'rangeInputs',{seq:s.seq++,inputs:s.inputs,end});
    s.inputs=[];
  }
  function aim(t){
    selected=t;
    for(const [target,b] of session.plates)b.classList.toggle('aimed',target===t);
    faceSelected();
  }
  function faceSelected(){
    const [x,y]=face(selected.distance,selected.base-14.5);
    me.aim=Math.atan2(y-me.y,x-me.x);
  }
  function start(){
    if(!roaming()||panel.hidden)return;
    if(session){stop();return;}
    const e=p.inv.equip,{guns,index}=rangeGuns(p,e.primary||e.secondary||e.sidearm);
    const gun=guns[index],seed=Date.now(),mode=p.stations.range?'Steel':'Paper';
    const sim=practice(p,gun,mode,seed);
    session={sim,seed,seq:0,inputs:[],clock:0,last:performance.now(),plates:new Map()};
    around(sim.world.map,sim.actor);
    pose(me,lineKit(sim));
    send(session,'rangeStart',{uid:gun.uid,mode,camp:true,code:sq?.code});
    for(const [i,t] of sim.targets.entries()){
      const b=h('button.line-plate',{'aria-label':'Fire at '+t.distance+' m target '+(1+i%3),
        onpointerenter:()=>aim(t),
        onpointerdown:ev=>{
          // The pad pointer generates a synthetic press followed by click,
          // with no pointerup for buttons. Never latch the trigger on it.
          if(!ev.isTrusted||ev.button!==0||!roaming())return;
          ev.preventDefault();aim(t);pending=true;held=ev.pointerId;
          b.setPointerCapture(held);
        },
        onlostpointercapture:()=>{held=null;},
        onpointercancel:()=>{held=null;pending=false;},
        onpointerup:()=>{held=null;},
        onclick:ev=>{if(!ev.detail&&roaming()){aim(t);pending=true;}}
      });
      session.plates.set(t,b);map.append(b);
    }
    distances.replaceChildren(...[...new Set(sim.targets.map(t=>t.distance))].map(d=>
      h('button.line-distance',{'data-metres':d,onclick:()=>focus(d)},d+' m')));
    distances.hidden=false;
    focus(10);resize();
    toggle.textContent='Stop practice';timer.disabled=false;timer.textContent='Start drill';
    mag.hidden=timer.hidden=false;
    toggle.blur();score();
  }
  function stop(end=true){
    if(!session)return;
    if(end)flush(session,true);
    distances.hidden=true;distances.replaceChildren();
    for(const b of session.plates.values())b.remove();
    trackGun(null);brass.reset();
    while(sprites.length)sprites.pop().remove();
    session=null;held=null;pending=reload=false;
    pose(me,null);toggle.textContent='Start practice';tally.textContent='';
    mag.hidden=timer.hidden=true;
  }
  function resize(){
    if(session)for(const [t,b] of session.plates)place(b,project(...face(t.distance,t.base-14.5)));
  }
  function score(){
    const {sim,drill}=session,{actor:{weapon:w},score,world}=sim;
    const ammo=w.jam>0?'Clear jam':w.needsRack&&w.reloading>0&&w.reloading<=w.needsRack?'Cycling…':w.reloading?'Reloading…':w.mag+'  ·  Reload';
    if(mag.textContent!==ammo)mag.textContent=ammo;
    let text=session.result||('Tap targets  ·  '+score.hits+'/'+score.shots+' hits');
    if(drill){
      const left=Math.ceil((drill.end-world.tick)/SIM.HZ);
      text=(left>0?left+'s':'Final')+'  ·  '+(score.hits-drill.hits)+'/'+(score.shots-drill.shots)+' hits';
      if(left<=0){
        handling('radio');
        session.result=text;session.drill=null;
        timer.disabled=false;timer.textContent='Retry drill';
      }
    }
    if(tally.textContent!==text)tally.textContent=text;
  }
  function tick(available,dt){
    drawTeammates(dt);
    panel.hidden=!available;
    solo.hidden=!!session;
    if(!available){stop();return;}
    if(!session){mag.hidden=timer.hidden=true;return;}
    const s=session,{sim}=s;
    faceSelected();
    // Keep a slow GPU from stretching a timed challenge. Walk physics
    // clamps long frames separately. Never catch up after leaving the tab.
    const now=performance.now();
    const elapsed=Math.min(.5,(now-s.last)/1000);
    s.clock+=elapsed;s.last=now;
    while(s.clock>=SIM.DT){
      s.clock-=SIM.DT;
      const buttons=BTN.ADS|(reload?BTN.RELOAD:held!=null||pending?BTN.FIRE:0);
      const row=[0,0,Math.atan2(selected.base-sim.actor.y,selected.distance),buttons];
      s.inputs.push(row);pending=reload=false;
      drillInput(sim,row);
      brass.observe(sim.actor,sim.world.map);
      const w=sim.actor.weapon;
      trackGun(w,!!(buttons&BTN.FIRE),!!weapon(w.id).shellTime,false,reloadPose(sim.actor));
      lineEffects(sim,fx=>effect(me,fx));
      // Share immediately on a trigger or reload, with cheap idle batches.
      const trigger=sim.actor.weapon.justFired || (buttons&BTN.RELOAD);
      const motion=sim.world.projectiles.length || sim.actor.weapon.reloading || sim.targets.some(t=>t.flash>sim.world.tick);
      const interval=sq?.members.length>1 && (trigger||motion) ? (trigger?1:3) : SIM.HZ;
      if(s.inputs.length>=interval)flush(s);
    }
    brass.update(elapsed,sim.world.map,sim.actor,rangeRig);
    drawCases(brass,sprites,me.x-sim.actor.x,me.y-sim.actor.y);
    me.gesture=reloadPose(sim.actor);
    score();
  }
  return {start,stop,tick,resize,remote,get practicing(){return !!session;},
    get distance(){return session?.distance;},
    key(code,down){
      if(!session)return false;
      if(down&&/^Digit[123]$/.test(code)){distances.children[+code.at(-1)-1]?.click();return true;}
      if(code==='KeyR'){reload=down||reload;return true;}
      if(code!=='Space')return false;
      if(down){held='key';pending=true;}else if(held==='key')held=null;
      return true;
    }};
}
