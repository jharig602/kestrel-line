// Metres in lodge space, then joint targets in the operator's local frame
// (+x forward, +y up). Only the action clock travels over the network.
import {repPeriod,repWindow,maxSweeps,soakMs} from '../../shared/data/training.js';
const mix=(a,b,f)=>a+(b-a)*f;
const ease=(a,b,t)=>{
  const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return f*f*(3-2*f);
};
const sides=[1,-1];
export function activityPose(a,now){
  if(!a.activity)return null;
  const {id,start,seed}=a.activity,ms=Math.max(0,now-start);
  if(id==='tub'){
    if(ms>=soakMs)return null;
    // Climb the slats, lift one foot over the coping, lower into the
    // water and reverse the same foot placements on the way back out.
    const t=Math.min(ms,soakMs-ms),walk=ease(0,1190,t),sit=ease(910,1600,t);
    const up=ease(0,810,t),breath=.015*Math.sin(ms*.005);
    const x=mix(a.x,-8.8,walk),y=mix(a.y,-10.99,walk);
    const z=-.11+.91*up-.86*sit;
    const aim=-Math.PI/2+Math.PI*ease(820,1470,t);
    const hip=.86-.51*sit+breath*sit-.09*Math.sin(Math.PI*up);
    return {id,x,y,z,aim,hip,lean:-.19*walk+.35*sit,
      water:sit>0?.725-z:null,ripple:walk,
      feet:sides.map(s=>{
        const step=Math.max(0,s*Math.sin(up*3*Math.PI))*(1-sit);
        return [.18*step+.47*sit,.072+.32*step+.07*sit];
      }),
      hands:sides.map(s=>[.19-.12*sit,.72+.15*sit-.09*walk+breath,s*(.29+.36*sit)])};
  }
  if(!Object.hasOwn(repPeriod,id)||ms>=repPeriod[id]*maxSweeps)return null;
  const {sweep,center,progress:f}=repWindow(id,seed,ms);
  // Lockout, catch and change of direction coincide with the gold zone.
  const drive=ease(0,center,f)*(1-ease(center+.04,1,f));
  if(id==='strength'){
    const hip=.51+.35*drive,lean=-.95+.96*drive;
    const grip=[.22-.11*drive,.22+.52*drive];
    return {id,x:a.x,y:a.y,z:0,aim:.61,hip,lean,back:-.245*(1-drive),
      feet:sides.map(()=>[0,.07]),hands:sides.map(s=>[...grip,s*.29])};
  }
  if(id==='endurance'){
    const seat=.405*drive;
    return {id,x:-9.16-seat,y:-1.70,z:.17,aim:0,hip:.51,lean:-.39+.61*drive,
      feet:sides.map(()=>[.32+seat,.29]),hands:sides.map(s=>[.72-.51*drive,.84+.045*drive,s*.18])};
  }
  // Ease into each turn, plant the outside foot, then push off.
  const sign=sweep%2?-1:1;
  const last=repWindow(id,seed,Math.max(0,sweep-1)*repPeriod[id]).center;
  const next=repWindow(id,seed,(sweep+1)*repPeriod[id]).center;
  const phase=f<center?(f-center)/(1+center-last):(f-center)/(1+next-center);
  const turn=Math.cos(phase*Math.PI)*sign;
  const stride=Math.sin((sweep+f)*Math.PI*4);
  const run=Math.abs(Math.sin(phase*Math.PI));
  return {id,x:-6.87,y:-2.10-1.44*turn,z:0,
    aim:-sign*Math.PI*(.5-ease(-.14,.14,phase)),hip:.61+.18*run+.045*stride*stride,
    lean:-.48+.24*run,
    feet:sides.map(s=>[s*(.15+stride*.27*run),.07+.22*Math.max(0,-s*Math.cos(f*Math.PI*4))*run]),
    hands:sides.map(s=>[.15-s*stride*.33*run,.94-s*stride*.18,s*.32])};
}

// Project the same movement on the illustrated map while the WebGL rig loads.
export function drawActivity(g,p){
  const c=Math.cos(p.aim),s=Math.sin(p.aim);
  const pt=([x,h,z=0])=>{
    const u=x*c-z*s,v=x*s+z*c;
    return [72+47*(u*.996-v*.092),99+47*(.72*(v*.996+u*.092)-.69*h)];
  };
  function stroke(a,b,w,color){
    g.beginPath();g.moveTo(...pt(a));g.lineTo(...pt(b));g.strokeStyle=color;g.lineWidth=w;g.stroke();
  }
  g.save();g.lineCap='round';
  const hip=[p.back||0,p.hip],chest=[hip[0]-.45*Math.sin(p.lean),p.hip+.45*Math.cos(p.lean)];
  if(p.water==null||p.water<.38)for(const [i,foot] of p.feet.entries()){
    const knee=[(hip[0]+foot[0])*.5+.21,(hip[1]+foot[1])*.5,sides[i]*.13];
    stroke(hip,knee,9,'#283639');stroke(knee,[...foot,sides[i]*.16],7,'#142124');
  }
  stroke(hip,chest,20,'#34514c');
  for(const hand of p.hands)stroke(chest,hand,8,'#57736a');
  if(p.id==='strength'||p.id==='endurance'){
    const [x,h]=p.hands[0],bar=p.id==='strength';
    stroke([x,h,bar?-.86:-.24],[x,h,bar?.86:.24],3,'#dde2e0');
    if(bar)for(const k of sides)stroke([x,h,.69*k],[x,h,.78*k],13,'#b74b27');
  }
  const head=[chest[0]+.035,chest[1]+.16];
  stroke(head,head,15,'#1a2523');stroke(head,head,10,'#bd9671');
  g.restore();
}
