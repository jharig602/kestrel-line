import {drawSupply} from './deployed.js';
import { h } from './dom.js';
import { BTN } from '../../shared/sim/commands.js';
import { itemDef } from '../../shared/items/registry.js';
import { wallsOf, surfaceAt } from '../../shared/world/floors.js';
import { castRay, solidAt } from '../../shared/sim/grid.js';
import { isOpaque } from '../../shared/sim/materials.js';

const ground={snow:'#678883',road:'#405452',wood:'#536765',tile:'#405d5a',rock:'#364749',metal:'#4a6569'};

// A north-up thermal camera. Only the server supplies heat signatures. The
// relief is built from this floor's actual surfaces and dynamic wall grid.
function thermal(canvas,map,d) {
  const g=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  g.fillStyle='#071213';g.fillRect(0,0,w,h);
  if (d.offline) {
    g.fillStyle='#ffb984';g.textAlign='center';g.font='bold 20px monospace';
    g.fillText('OUT OF RANGE',w/2,h/2);return;
  }
  const grid=wallsOf(map,d.z), r=d.range, unit=w/(2*r);
  g.save();g.translate(w/2,h/2);g.scale(unit,unit);g.translate(-d.x,-d.y);
  const x0=Math.floor(d.x-r),y0=Math.floor(d.y-r*.6);
  // Shade the blind side of walls, leaving just their ridges in silhouette.
  const rim=[];
  g.beginPath();
  for(let i=0;i<128;i++){
    const a=i*Math.PI/64, hit=castRay(grid,d.x,d.y,Math.cos(a),Math.sin(a),r,isOpaque);
    rim.push(hit);g.lineTo(hit.x,hit.y);
  }
  g.closePath();g.save();g.clip();
  for(let y=y0;y<=y0+Math.ceil(1.2*r);y++) for(let x=x0;x<=x0+2*r;x++) {
    g.fillStyle=ground[surfaceAt(map,x,y,d.z)] || ground.road;
    g.fillRect(x,y,1.04,1.04);
    g.fillStyle='rgba(14,36,37,'+((x*17+y*23)%7/65+.14)+')';
    g.fillRect(x,y,.96,.96);
    if(solidAt(grid,x,y)){
      g.fillStyle='#92b4aa';
      const parts=grid.parts?.[y*grid.w+x];
      if(parts) for(const p of parts)g.fillRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
      else g.fillRect(x,y,1,1);
    }
  }
  if(itemDef(d.id).strike) {
    g.strokeStyle='#ffc287b0';g.lineWidth=.09;g.setLineDash([.3,.26]);
    g.beginPath();g.arc(d.x,d.y,5,0,7);g.stroke();g.setLineDash([]);
  }
  for(const [x,y,radius] of d.smoke){
    const fog=g.createRadialGradient(x,y,0,x,y,radius);
    fog.addColorStop(0,'#a9bfbb');fog.addColorStop(1,'#8fa5a365');g.fillStyle=fog;
    g.beginPath();g.arc(x,y,radius,0,7);g.fill();
  }
  for(const [x,y,aim,friend] of d.heat) {
    g.save();g.translate(x,y);g.rotate(aim);
    g.fillStyle=friend?'#65f5d7':'#ffbd63';g.shadowColor=g.fillStyle;g.shadowBlur=9;
    g.fillRect(-.6,-.35,.6,.24);g.fillRect(-.6,.11,.6,.24);
    g.fillRect(-.22,-.45,.5,.9);g.fillRect(.28,-.27,.65,.14);
    g.fillStyle='#fffde0';g.beginPath();g.arc(.15,0,.23,0,7);g.fill();g.restore();
  }
  g.restore();
  g.lineWidth=.08;g.strokeStyle='#9dbeb6';g.beginPath();
  for(let i=0;i<=rim.length;i++){
    const hit=rim[i%rim.length];
    if(!hit.hit || !rim[i-1]?.hit) g.moveTo(hit.x,hit.y); else g.lineTo(hit.x,hit.y);
  }
  g.stroke();
  if(d.goal){
    g.strokeStyle='#ffcd72';g.lineWidth=.12;g.beginPath();g.moveTo(d.x,d.y);
    g.lineTo(d.goal.x,d.goal.y);g.stroke();g.beginPath();g.arc(d.goal.x,d.goal.y,.45,0,7);g.stroke();
  }
  g.restore();
  const vignette=g.createRadialGradient(w/2,h/2,h*.17,w/2,h/2,w*.56);
  vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#020d13aa');g.fillStyle=vignette;g.fillRect(0,0,w,h);
  g.fillStyle='#00000020';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);
  g.translate(w/2,h/2);
  g.strokeStyle='#defff1';g.lineWidth=1.5;
  for(const i of [-1,1]) for(const j of [-1,1]){
    g.beginPath();g.moveTo(14*i,7*j);g.lineTo(14*i,14*j);g.lineTo(7*i,14*j);g.stroke();
  }
  g.fillStyle='#d5f6ed';g.font='bold 14px monospace';g.textAlign='left';
  g.fillText('N ↑',10-w/2,20-h/2);g.fillText('5 m',10-w/2,h/2-13);g.fillRect(10-w/2,h/2-8,5*unit,2);
  g.setTransform(1,0,0,1,0,0);
}

export function remotePanel(ui,ask,blocked) {
  let current=null,pilot=false,confirm='',until=0,last=0;
  const screen=h('canvas',{width:420,height:252,'aria-label':'Live thermal camera. Select a point to send the drone and park.'});
  const status=h('span'), model=h('b'), help=h('small');
  const toggle=h('button',{onclick:()=>{pilot=!pilot;confirm='';if(!pilot || current.goal) {pilot=false; request('park');}labels();}});
  const charge=h('button.charge',{onclick:()=>check('detonate')});
  const end=h('button',{onclick:()=>{confirm='';request('end');}});
  const panel=h('section.remote',{hidden:true},h('header',{},model,status),screen,help,h('div',{},toggle,charge,end));
  ui.append(panel);
  const request=(action,extras={})=>ask('drone',{do:action,id:current.id,...extras});
  function check(action) {
    if (!current) return;
    if (confirm===action && performance.now()<until) {
      confirm='';request(action);
    } else {confirm=action;until=performance.now()+3000;}
    labels();
  }
  function labels(){
    if(!current) return;
    const spec=itemDef(current.id);
    panel.classList.toggle('piloting',pilot);
    toggle.textContent=pilot?'Park':current.goal?'Stop':'Pilot';
    toggle.disabled=!!current.offline||!spec.speed;
    charge.hidden=!spec.strike;
    charge.disabled=!!current.offline;
    charge.textContent=confirm==='detonate'?'Confirm':'Blast';
    end.textContent=current.hand?'Take back':spec.speed?'Land':'Switch off';
    help.textContent=current.offline?'Return to the same floor within 55 m':current.hand?'Close enough to take back':confirm==='detonate'?'5 m blast · Allies and you can be hit':
      pilot?'Steer or tap a point to park':current.goal?'Moving to point':'Parked';
    if(!spec.speed&&!current.offline)help.textContent='Fixed camera · Return within 55 m to monitor';
    model.textContent=spec.name.split(' · ')[0]+(spec.strike?' HE':'');
  }
  screen.onclick=async e=>{
    if (!current || current.offline) return;
    if (!pilot) {pilot=true;labels();return;}
    const b=screen.getBoundingClientRect(),d=current;
    const x=d.x+(e.clientX-b.left-b.width/2)*2*d.range/b.width;
    const y=d.y+(e.clientY-b.top-b.height/2)*2*d.range/b.width;
    const r=await request('go',{x,y});
    if(!r.err) {pilot=false; confirm='';labels();}
  };
  return {
    /** The drone that is near enough to take back, if it is standing still. */
    hand:()=>current?.hand && !pilot && !panel.hidden ? current.id : null,
    update(d,map) {
      if(!d){panel.hidden=true;current=null;pilot=false;confirm='';return;}
      if(!current) {pilot=true;last=0;}
      if(d.offline) pilot=false;
      const now=performance.now();
      const changed=!current || !!d.goal!==!!current.goal || !!d.offline!==!!current.offline || d.hand!==current.hand;
      current=d;
      if(changed || (confirm && now>=until)){confirm='';labels();}
      panel.hidden=blocked();
      if(panel.hidden || (last && now-last<75 && !changed))return;
      last=now;
      status.textContent=d.metres+' m · '+d.seconds+'s';
      thermal(screen,map,d);
    },
    command(cmd) {
      if(!current || !pilot || blocked())return null;
      const radio={...cmd,buttons:(cmd.buttons&(BTN.CROUCH|BTN.PRONE))|BTN.PILOT};
      cmd.buttons=radio.buttons & ~BTN.PILOT;
      cmd.mx=cmd.my=0;
      return radio;
    }
  };
}

export function drawDevices(g,view,devices,now,z) {
  for(const [x,y,id,angle] of devices || []) {
    const spec=itemDef(id),air=spec.model==='moth';
    const [px,py]=view.project(x,y,z,air?1.45:.16);
    g.save();g.translate(px,py);g.rotate(angle);
    if(spec.lineSupply && drawSupply(g,id,air?31:26)){
      if(Math.sin(now/160)>0){g.fillStyle='#78eddf';g.fillRect(4,-2,3,3);}
      g.restore();continue;
    }
    g.fillStyle='#131d21';g.strokeStyle='#a3b5b4';g.lineWidth=1;
    for(const a of [-1,1])for(const b of [-1,1]){
      g.fillRect(a*5-3,b*5-2,6,4);
      if(air){g.beginPath();g.arc(a*6,b*6,4,0,7);g.stroke();g.fillStyle='#bbd3d475';g.fill();g.fillStyle='#131d21';}
    }
    g.fillRect(-6,-4,12,8);g.strokeRect(-6,-4,12,8);
    g.fillStyle=spec.strike?'#ff7947':'#78eddf';g.fillRect(3,-3,3,6);
    if(Math.sin(now/160)>0)g.fillRect(-7,-1,3,2);
    g.restore();
  }
}
