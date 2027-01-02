import {campWeather} from './campWeather.js';
import { activityPose,drawActivity } from '../render/campActivity.js';
import { cabin } from './cabin.js';
import { playSet } from './training.js';
import { exercises,pendingSoak,soakMs } from '../../shared/data/training.js';
import { h } from './dom.js';
import { STATIONS } from '../../shared/data/traders.js';
import { campStride } from '../actionAudio.js';
import {campContacts} from '../activityAudio.js';
import { footstep,handling } from '../audio.js';
import { firingLine } from './firingLine.js';
import { spawn, stops, rangeSpot, lineX, lineY, onMat, moveCamp, walkable } from '../../shared/camp.js';
import { rosterLook } from '../render/rosterLook.js';
import { operatorLook } from '../operatorLook.js';
import { routeTo, follow } from './campPath.js';

const names={...Object.fromEntries(STATIONS.map(k=>[k.id,k.name])),range:'Shooting range',build:'Briefing table',arcade:'Night Shift',corner:'Weasel Corner'};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const height=(x,y)=>{
  if(y>7.7)return -.39*clamp((y-7.7)/1.33,0,1);
  if(x< -12 || y< -14.1)return -.39;
  return y>=-4.7?0:x<=-5.84?-.11:x<-4?-.2:-.39;
};
const distance=(p,[x,y])=>Math.hypot(x-p.x,y-p.y);

export function campWalk({clock=Date.now,onRange,upgrades,root,canvas,stage,projection,rigs,p,state,points,select,want,ask,sq,blocked}){
  const {origin,east,south,up,frame}=projection;
  const basic=mapRigs();
  rigs??=basic;
  canvas=projection.grounds||canvas;
  points=projection.points||points;
  function project(x,y,z=height(x,y)){
    return [0,1].map(i=>origin[i]+x*east[i]+y*south[i]+z*up[i]);
  }
  sq=sq&&{...sq};
  let self=sq?.members.find(m=>m.you);
  const seat=self?.seat||1;
  const session=sq?.code+'-'+seat;
  if(state.campSession!==session || !state.campPosition || !walkable(state.campPosition.x,state.campPosition.y)){
    state.campSession=session;state.campPosition=spawn(seat);
  }
  const pos=state.campPosition;
  let landscape=canvas;
  const map=h('div.walk-map'), status=h('span.walk-count'), zone=h('strong');
  const hint=h('span.walk-hint',{},'WASD to move  ·  Tap to walk');
  const guide=h('div.walk-guide',{},zone,status);
  const pathLayer=h('div.walk-trail');
  const back=h('button.walk-return',{onclick:()=>mode(true)},'‹ Walk around');
  const info=h('button.walk-info',{onclick:()=>mode(false)},'All stations');
  const wide=h('button.walk-wide',{onclick:()=>{state.wideCamp=!state.wideCamp;resize();}},'Map');
  const action=h('button.walk-use',{hidden:true,onclick:()=>use(nearby)});
  const wrap=h('div.walk-camp',{},map,guide,h('div.walk-controls',{},wide,info),hint,action);
  root.append(wrap);root.querySelector('.camp-head').prepend(back);
  const weather=campWeather(wrap,project,clock);
  map.append(pathLayer);
  const keys=new Set(), crew=new Map(), pins=[];
  const guestGear=new Map();
  function showGear(id,needed){
    if(p.stations[id])return;
    let gear=guestGear.get(id);
    if(!gear&&needed){
      gear=h('canvas.guest-gear');
      cabin(gear,{},null,p,id);
      guestGear.set(id,gear);map.append(gear);
    }
    if(!gear)return;
    gear.hidden=!needed;
    if(needed)place(gear,id==='gym'?project(-9.021,-1.701,.1):project(-8.801,-10.84,.1));
  }
  let busy=false,alive=true,active=false,inFlight=false,sent=false,lastSeen=0,nextSend=0;
  let route=[],destination,nearby,pathDots=[],scale=1,left=0,top=0,W=0,H=0,stick=null;
  let lastPose=-Infinity,previous=performance.now();
  function actor(id,look,name,at){
    look[0]=id;
    const image=h('canvas',{width:rigs.tile,height:rigs.tile});
    const el=h('div.walk-person'+(id===seat?'.local':''),{},image,h('span',{},name));
    map.append(el);
    const a={...at,name,seat:id,look,el,canvas:image,vx:0,vy:0};
    crew.set(id,a);return a;
  }
  function mine(){
    const e=p.inv.equip;
    return self?.card?.gear?rosterLook(self.card):operatorLook(seat,'pmc',p,e,e.primary||e.secondary||e.sidearm);
  }
  const me=actor(seat,mine(),'You',pos);
  /** Other clothes or another gun. The same look must stay the same object, or the figure is made again. */
  function dress(a,look){
    look[0]=a.seat;
    const now=a.shooting?'baseLook':'look';
    if(JSON.stringify(a[now])!==JSON.stringify(look))a[now]=look;
  }
  const line=firingLine({plates:projection.plates,wrap,map,me,p,sq,ask,project,place,roaming:()=>roaming()});
  let focus=0,panX=0;
  const home=h('button.walk-home',{hidden:true,onclick:()=>destination==='home'?cancel():go(0,5.25,'home')},'Walk to lodge');
  wrap.querySelector('.walk-controls').prepend(home);
  for(const [id,stop] of Object.entries(stops)){
    const mark=id==='build'?project(.2,2.52,.83):id==='range'?project(...stop):points?.[id]?.map((v,i)=>v*(i?canvas.height:canvas.width)/100) || project(...stop);
    if(!mark)continue;
    const pin=h('button.walk-pin',{'data-walk':id,title:'Walk to '+names[id],'aria-label':'Walk to '+names[id],onclick:()=>go(...stop,id)},h('i'),h('span',{},names[id]));
    pins.push({id,mark,pin});map.append(pin);
  }
  function showUpgrades(ready){
    for(const {id,pin} of pins){
      const can=!!ready?.has(id);
      const label=names[id]+(can?' · Upgrade ready':'');
      pin.classList.toggle('upgrade-ready',can);
      pin.querySelector('span').textContent=label;
      pin.title='Walk to '+label;
      pin.setAttribute('aria-label',pin.title);
    }
  }
  showUpgrades(upgrades);
  function resize(){
    W=wrap.clientWidth;H=wrap.clientHeight;
    if(!W||!H)return;
    const zoom=state.wideCamp?Math.min(W/canvas.width,H/canvas.height):
      Math.max(W/canvas.width,H/canvas.height,
        // Match the raid camera at ground level (36 metres, vertical FOV 32°).
        innerHeight/(2*36*Math.tan(16*Math.PI/180))*frame/canvas.width);
    // A closer view only while input is locked. Keep normal walking and
    // all teammates' cameras at raid scale.
    scale=busy?zoom*1.65:zoom;wide.textContent=state.wideCamp?'Follow':'Map';
    wide.setAttribute('aria-pressed',String(!!state.wideCamp));
    wrap.classList.toggle('wide-map',!!state.wideCamp);
    map.style.width=canvas.width*scale+'px';map.style.height=canvas.height*scale+'px';
    map.style.setProperty('--unit',scale*canvas.width/frame+'px');
    map.style.setProperty('--span',rigs.span);
    line.resize();
    for(const {pin,mark} of pins)place(pin,mark);
    trail();
  }
  function place(el,[x,y]){
    el.style.left=scale*x+'px';el.style.top=scale*y+'px';
  }
  function cancel(){
    route=[];destination=null;pathLayer.replaceChildren();pathDots=[];
    home.textContent='Walk to lodge';
  }
  function trail(){
    pathLayer.replaceChildren();pathDots=[];
    let from=me;
    for(const q of route){
      const steps=Math.ceil(Math.hypot(q.x-from.x,q.y-from.y)/.46);
      for(let j=1;j<=steps;j++){
        const dot=h('i'),x=from.x+(q.x-from.x)*j/steps,y=from.y+(q.y-from.y)*j/steps;
        place(dot,project(x,y));pathLayer.append(dot);pathDots.push({dot,q,x,y});
      }
      from=q;
    }
  }
  function go(x,y,id){
    if(busy)return;
    if(id==='range'){
      [x,y]=rangeSpot(self?.n??seat-1);
      if(state.wideCamp){state.wideCamp=false;resize();}
    }
    cancel();route=routeTo(me,x,y);destination=id;
    if(id==='home')home.textContent='Cancel walk';
    trail();
    if(!route.length){cancel();arrive(id);}
  }
  let pad=null;
  wrap.walkWithPad=([dx,dy],useStation)=>{
    if(!roaming())return;
    pad={dx,dy,until:performance.now()+130};
    if(useStation){
      if(onMat(me.x,me.y)&&!route.length)line.start();else use(nearby);
    }
  };
  function release(){line.stop();keys.clear();stick=null;pad=null;cancel();}
  function mode(walk){
    release();state.campDesk=!walk;active=walk;
    root.classList.toggle('roaming',walk);wrap.hidden=!walk;
    if(walk){map.prepend(landscape);resize();}
    else if(!projection.grounds)stage.prepend(canvas);
  }
  function arrive(id){
    if(id?.exercise){
      if(distance(me,stops.gym)<.2)beginSet(id.exercise);
    }else if(id==='range'||(stops[id]&&distance(me,stops[id])<.2))use(id);
  }
  function lock(on){
    release();busy=on;
    me.vx=me.vy=0;
    wrap.classList.toggle('performing',on);
    if(!on)me.activity=null;
    resize();
    nextSend=0;
  }
  async function beginSet(id){
    lock(true);
    const reply=await want('workoutStart',{id},null);
    if(!alive||!root.isConnected)return;
    if(!reply?.data||reply.err||document.hidden||blocked()){lock(false);return;}
    const {seed}=reply.data,start=performance.now();
    me.activity={id,start,seed};
    const panel=h('section.training.live-set');
    wrap.append(panel);
    playSet(panel,id,seed,want,()=>{
      panel.remove();lock(false);mode(false);select('gym');
    },start);
  }
  async function bathe(){
    lock(true);
    me.activity={id:'tub',start:performance.now()};
    try{
      await new Promise(done=>setTimeout(done,soakMs));
      if(alive&&active&&root.isConnected&&!document.hidden&&!blocked()){
        await want('soak',{x:me.x,y:me.y},'good');
      }
    }finally{
      if(alive)lock(false);
    }
  }
  function use(id){
    if(busy)return;
    if(id==='tub'&&pendingSoak(p)&&distance(me,stops.tub)<1.03){
      if(distance(me,stops.tub)>.2)return go(...stops.tub,'tub');
      return bathe();
    }
    if(!id||!active||id==='home')return;
    if(id==='range'){me.aim=0;return;}
    mode(false);select(id);
  }
  const roaming=()=>active&&!busy&&root.isConnected&&!document.hidden&&!!root.getClientRects().length&&!blocked();
  const directions=['ShiftLeft','ShiftRight','KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
  const down=ev=>{
    if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.target?.closest?.('input,textarea,select,[contenteditable]')||!roaming())return;
    if(directions.includes(ev.code)){ev.preventDefault();keys.add(ev.code);}
    if(!ev.repeat && (ev.code==='KeyF'||ev.code==='KeyE')){
      if(onMat(me.x,me.y)&&!route.length)line.start();else use(nearby);
    }
    if(!ev.repeat && (ev.code!=='Space'||!ev.target.closest?.('button')) && line.key(ev.code,true))ev.preventDefault();
    if(ev.code==='Escape'&&line.practicing){ev.stopImmediatePropagation();line.stop();return;}
    if(ev.code==='Escape'&&route.length){ev.stopImmediatePropagation();cancel();}
  };
  const upKey=ev=>{keys.delete(ev.code);line.key(ev.code,false);};
  window.addEventListener('keydown',down,true);window.addEventListener('keyup',upKey);
  window.addEventListener('blur',release);
  wrap.onpointerdown=ev=>{
    if(ev.target.closest('button')||ev.button!==0||stick||!roaming())return;
    ev.preventDefault();
    if(ev.isTrusted)wrap.setPointerCapture(ev.pointerId);
    stick={id:ev.pointerId,x:ev.clientX,y:ev.clientY,dx:0,dy:0};
  };
  wrap.onpointermove=ev=>{
    if(stick?.id!==ev.pointerId)return;
    stick.dx=ev.clientX-stick.x;stick.dy=ev.clientY-stick.y;
    if(Math.hypot(stick.dx,stick.dy)>8)stick.drag=true;
  };
  wrap.onpointercancel=()=>{stick=null;};
  wrap.onpointerup=ev=>{
    if(stick?.id!==ev.pointerId)return;
    const tap=!stick.drag;stick=null;if(!tap||!roaming())return;
    const rect=map.getBoundingClientRect();
    const a=(ev.clientX-rect.left)/scale-origin[0],b=(ev.clientY-rect.top)/scale-origin[1];
    const det=east[0]*south[1]-east[1]*south[0];
    const x=(a*south[1]-b*south[0])/det,y=(b*east[0]-a*east[1])/det;
    go(x,y-height(x,y)*up[1]/south[1]);
  };
  function move(dt){
    const x=me.x,y=me.y;
    const held=(a,b)=>+(keys.has(a)||keys.has(b));
    let dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),dy=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    if(pad?.until>performance.now()&&!dx&&!dy){dx=pad.dx;dy=pad.dy;}
    if(stick?.drag){dx=stick.dx/42;dy=stick.dy/42;}
    const budget=dt*(keys.has("ShiftLeft")||keys.has("ShiftRight")?5.8:3.84);
    if(dx||dy){
      if(route.length)cancel();
      const f=budget/Math.max(1,Math.hypot(dx,dy));
      moveCamp(me,dx*f,dy*f);
    }else if(!follow(me,route,budget))cancel();
    for(const point of pathDots){
      if(!point.dot.hidden&&(!route.includes(point.q)||distance(me,[point.x,point.y])<.28))point.dot.hidden=true;
    }
    me.vx=(me.x-x)/dt;me.vy=(me.y-y)/dt;
    if(me.vx||me.vy)me.aim=Math.atan2(me.vy,me.vx);
    Object.assign(pos,{x:me.x,y:me.y,aim:me.aim});
    if(!route.length&&destination){
      const id=destination;cancel();
      arrive(id);
    }
  }
  function forget(a){line.remote(a,null);a.el.remove();crew.delete(a.seat);}
  // Polling the existing request channel works on both hosted and peer
  // games. At most one request in flight. No network traffic when solo.
  function sync(now){
    if(!sq||sq.members.length<2)return;
    if(now-lastSeen>1850)for(const a of crew.values())if(a!==me)forget(a);
    if(inFlight||now<nextSend)return;
    nextSend=now+115;inFlight=sent=true;
    const activity=me.activity?[me.activity.id,Math.max(0,Math.round(now-me.activity.start))]:undefined;
    ask('campWalk',{code:sq.code,...pos,activity}).then(({data})=>{
      if(!alive||!Array.isArray(data))return;
      lastSeen=performance.now();
      const seen=new Set([seat]);
      for(const [id,x,y,aim,report,motion] of data){
        const m=sq.members.find(m=>m.seat===id&&m.here&&!m.raid&&!m.you);
        if(!m?.card?.gear)continue;
        const a=crew.get(id)||actor(id,rosterLook(m.card),m.name,{x,y,aim});
        a.target={x,y,aim};seen.add(id);line.remote(a,report);
        if(!motion)a.activity=null;
        else {
          const [kind,elapsed,seed]=motion;
          const start=performance.now()-elapsed;
          // Follow a monotonic clock between polls, correcting small jitter gradually.
          if(a.activity?.id===kind&&a.activity.seed===seed&&Math.abs(start-a.activity.start)<250)
            a.activity.start+=(start-a.activity.start)*.18;
          else a.activity={id:kind,start,seed};
        }
      }
      for(const a of crew.values())if(!seen.has(a.seat))forget(a);
    }).finally(()=>{inFlight=false;});
  }
  function leave(){
    if(sent)ask('campWalk',{code:sq.code,out:true});
    sent=false;
  }
  function position(dt,audible,now){
    const center=project(me.x,me.y,height(me.x,me.y)+.92);
    const atLine=onMat(me.x,me.y)&&!route.length;
    focus+=((atLine?1:0)-focus)*(1-Math.exp(-dt*9));
    const reach=W*frame/(canvas.width*scale);
    const target=lineX+(line.distance||10);
    const look=Math.max((me.x+target)/2,target-.31*reach);
    panX+=((look-me.x)*focus-panX)*(1-Math.exp(-dt*10));
    const atGym=me.activity&&me.activity.id!=='tub';
    const view=atGym?project(-8.04,-2.1,H>460?.14:1):me.activity?project(-8.8,-10.54,1):project(me.x+panX,me.y+(lineY-me.y)*focus,height(me.x,me.y)+.92);
    const pan=(size,full,v)=>full<size?(size-full)/2:clamp(size/2-v*scale,size-full,0);
    left=pan(W,canvas.width*scale,view[0]);top=pan(H,canvas.height*scale,view[1]);
    map.style.transform='translate3d('+left+'px,'+top+'px,0)';
    let gymInUse=false,tubInUse=false,rowing=false;
    for(const a of crew.values()){
      if(a!==me){
        const {x,y,aim}=a.target, k=1-Math.exp(-dt*15);
        const u=a.x+(x-a.x)*k,v=a.y+(y-a.y)*k;
        const snap=Math.hypot(x-a.x,y-a.y)>2||!walkable(u,v);
        a.vx=snap?0:(u-a.x)/dt;a.vy=snap?0:(v-a.y)/dt;
        a.x=snap?x:u;a.y=snap?y:v;a.aim=aim;
      }
      a.pose=activityPose(a,now);
      const pose=a.pose;
      campContacts(a,me,audible,now,handling);
      campStride(a,me,audible&&!pose,footstep);
      const foot=pose?project(pose.x,pose.y,pose.z):project(a.x,a.y);
      if(a.el.dataset.activity!==(pose?.id||'')){
        a.el.dataset.activity=pose?.id||'';
        a.el.querySelector('span').textContent=a.name+(pose?' · '+(exercises[pose.id]||'Soaking'):'');
      }
      if(pose?.id==='tub')a.el.style.setProperty('--ripples',pose.ripple);
      if(pose?.id==='tub')tubInUse=true;
      else if(pose){gymInUse=true;if(pose.id==='endurance')rowing=true;}
      a.el.style.transform='translate3d('+foot[0]*scale+'px,'+foot[1]*scale+'px,0)';
      a.el.style.zIndex=String(100+Math.round(foot[1]));
      a.canvas.style.left=up[0]*scale*.92+'px';a.canvas.style.top=up[1]*scale*.92+'px';
    }
    showGear('tub',tubInUse);
    showGear('gym',rowing);
    const area=me.activity?(exercises[me.activity.id]||'Recovery tub'):me.x< -12||me.y>7.8?'Lodge trail':atLine?'Firing line':me.y< -14?'Range yard':me.y<-4.66?(me.x<-5.85?'Cedar deck':'Range approach'):me.x<-5.86?(me.y<-.2?'Gym':me.y<4.23?'Quarters':'Coat room'):me.x>5.86?'Workshop':me.y<.1?(me.x<-.2?'Kitchen':'Signals'):'Great room';
    if(zone.textContent!==area)zone.textContent=area;
    const count=crew.size+' in camp';
    if(status.textContent!==count)status.textContent=count;
    let best=1.02;nearby=null;
    for(const {id} of pins){
      if(id==='range'||atLine)continue;
      const d=distance(me,stops[id]);if(d<best){best=d;nearby=id;}
    }
    for(const {id,mark,pin} of pins){
      pin.hidden=atLine||busy;
      pin.classList.toggle('marked',id===(destination||nearby));
      // A station label must not obscure a player name or their silhouette.
      pin.classList.toggle('crowded',(id==='gym'&&gymInUse)||(id==='tub'&&tubInUse)||Math.abs(mark[0]-center[0])*scale<60 &&
        Math.abs((mark[1]-center[1])*scale-16)<canvas.width/frame*scale*.85+15);
    }
    action.hidden=busy||!nearby||!!route.length;
    const controller=pad?.until>performance.now();
    const label=nearby?(controller?'X':navigator.maxTouchPoints?'Use':'F')+'  ·  '+(nearby==='tub'&&pendingSoak(p)?'Get in tub':names[nearby]):'';
    const help=controller?'Left stick to walk  ·  Right stick to point':navigator.maxTouchPoints?'Tap to walk  ·  Drag to steer':'WASD to move  ·  Tap to walk';
    if(hint.textContent!==help)hint.textContent=help;
    if(action.textContent!==label)action.textContent=label;
    home.hidden=!(me.y< -5 || me.y>8 || me.x< -12 || destination==='home') || !!destination&&destination!=='home';
    hint.hidden=busy||atLine||!action.hidden||!!route.length;
    line.tick(atLine&&roaming(),dt);
    if(line.practicing)pos.aim=me.aim;
  }
  function dispose(){
    weather.reset();alive=false;line.stop();leave();rigs.dispose();observer?.disconnect();
    window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',upKey);
    window.removeEventListener('blur',release);
  }
  function tick(now){
    if(!alive)return;
    if(!root.isConnected||!root.getClientRects().length){dispose();return;}
    const dt=clamp((now-previous)/1000,.001,.1);previous=now;
    if(!active||document.hidden)weather.reset();
    if(document.hidden){leave();release();}
    else {
      const walking=roaming();
      if(walking)move(dt);else if(keys.size||stick||route.length)release();
      if(!root.isConnected||!root.getClientRects().length){dispose();return;}
      sync(now);
      if(active){
        position(dt,walking || (!!me.activity && !blocked()),now);
        weather.draw(now,me,left,top,scale,W,H,canvas);
        const moving=[...crew.values()].some(a=>a.pose||a.shooting||Math.hypot(a.vx,a.vy)>.025);
        if(now-lastPose>=(moving?30:160)){
          const elapsed=Math.min(.18,(now-lastPose)/1000);lastPose=now;
          rigs.draw([...crew.values()],moving?Math.min(elapsed,.07):elapsed).catch(error=>{
            console.warn('Bivouac operators unavailable',error);rigs.dispose();rigs=basic;
          });
        }
      }
    }
    requestAnimationFrame(tick);
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(wrap);
  wrap.startGym=id=>{
    if(busy||!Object.hasOwn(exercises,id))return;
    state.wideCamp=false;mode(true);
    if(distance(me,stops.gym)<.2)beginSet(id);
    else go(...stops.gym,{exercise:id});
  };
  wrap.walkToRange=drill=>{
    state.wideCamp=false;mode(true);
    if(drill)line.choose(drill);
    go(...stops.range,'range');
  };
  wrap.walkToTub=()=>{mode(true);state.wideCamp=false;resize();go(...stops.tub,'tub');};
  mode(!state.campDesk);
  if(state.walkTub){state.walkTub=false;wrap.walkToTub();}
  requestAnimationFrame(tick);
  function refresh(squad,ready){
    showUpgrades(ready);
    if(sq&&squad)Object.assign(sq,squad);
    self=sq?.members.find(m=>m.you);
    dress(me,mine());
    for(const a of crew.values()){
      const m=a!==me&&sq?.members.find(m=>m.seat===a.seat);
      if(m?.card?.gear)dress(a,rosterLook(m.card));
      if(m&&a.name!==m.name){a.name=m.name;if(!a.pose)a.el.querySelector('span').textContent=m.name;}
    }
    for(const [id,gear] of guestGear)if(p.stations[id]){gear.remove();guestGear.delete(id);}
    // A link or the tab can ask for the desk or for the walk.
    if(!busy&&active===!!state.campDesk)mode(!state.campDesk);
    if(state.walkTub){state.walkTub=false;wrap.walkToTub();}
  }
  return Object.assign((basis,next)=>{
    if(!alive){next?.dispose();return;}
    if(basis.grounds){
      wrap.classList.add('lit-grounds');
      if(landscape.parentNode===map)landscape.replaceWith(basis.grounds);
      landscape=basis.grounds;line.models(basis.plates);
      for(const pin of pins){
        const point=basis.points?.[pin.id];
        if(point && pin.id!=='range')pin.mark=point.map((v,i)=>v*(i?canvas.height:canvas.width)/100);
      }
    }
    if(next){rigs.dispose();rigs=next;}
    resize();
  },{refresh,alive:()=>alive});
}

// A lightweight map symbol keeps the same controller available while the
// one-time 3D render is pending or the device has lost its WebGL context.
function mapRigs(){
  return {tile:144,span:3.4,dispose(){},async draw(players){
    for(const a of players){
      const g=a.canvas.getContext('2d');
      g.clearRect(0,0,144,144);
      if(a.pose){drawActivity(g,a.pose);continue;}
      g.save();g.translate(72,72);
      g.rotate(a.aim);g.fillStyle='#0b1720';
      g.fillRect(0,-3,45,6);
      g.beginPath();g.ellipse(0,0,16,21,0,0,Math.PI*2);g.fill();
      g.fillStyle=a.el.classList.contains('local')?'#ffcb79':'#8df2da';
      g.beginPath();g.moveTo(19,0);g.lineTo(-9,-12);g.lineTo(-4,0);g.lineTo(-9,12);g.fill();g.restore();
    }
  }};
}
