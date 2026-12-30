// Fuel House. Two metering stations and a horizontal reservoir on steel
// saddles. The deposit follows just the upper arc, above the banding.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,disk,faces,iron,tin} from './depotFabric.js';
import {bolt,union} from './relayBolts.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';
import {depositGrid} from './roofDeposits.js';

const sand='#a59074',oxide='#914632',slate='#454f54',cream='#d8c8a5';
const shell=new THREE.CylinderGeometry(.5,.5,1,24);
function tank(a,h){
  const {x,z,model}=a,b=model.bits,H=deck(a,h,.548,.703,sand,slate,'#726961',[18,6]);
  const Y=H+1.987,V=z+.548;
  function ring(X,d,width,colour){
    const M=new THREE.Matrix4().makeRotationZ(-Math.PI/2).scale(new THREE.Vector3(d,width,d)).setPosition(X,Y,V);
    b.add(shell,M,colour);
  }
  ring(x,3.024,7.938,oxide);
  for(const k of sides){
    const U=x+2.878*k;
    box(b,U,H-.424,V,.803,1.425,2.779,iron);
    box(b,U,H-.113,V,.994,.297,3.066,tin);
    ring(U,3.149,.291,slate);
    ring(x+3.966*k,3.113,.167,cream);
    ring(x+4.111*k,2.823,.179,oxide);
    ring(x+4.231*k,1.957,.139,slate);
    ring(x+4.351*k,.533,.177,tin);
    can(b,x+4.484*k,H+.649,V,.288,2.762,tin);
    union(b,x+4.484*k,H+1.094,V,.449,.174,slate);
  }
  can(b,x,Y+1.561,V,1.078,.482,slate);
  can(b,x,Y+1.811,V,1.311,.176,tin);
  depositGrid(model,21,12,false,(u,v)=>{
    const t=(v-.5)*2.132;
    return {base:[x+7.869*(u-.5),Y+1.492*Math.cos(t),V+1.492*Math.sin(t)],
      depth:.237*Math.cos(t)**2+.046};
  });
}
export function relayFuel(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.032;
  faces(map,p,a,h,sand,iron,cream,f=>{
    const {front,trim,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      trim(u,.034,.079,width-.021,.505,.158,slate);
      for(const k of sides)trim(u+k*(width/2-.197),.043,.123,.217,2.113,.203,'#80684e');
    }
    trim(0,2.236,.123,L+.171,.217,.265,oxide);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2){
      const U=L*j/5;
      light(model,f,U,2.736,L/5-.481,.831,3,1,slate,'#656e6c');
      for(const k of sides)trim(U,3.147+k*.188,.296,L/5-.477,.059,.159,iron);
    }
    trim(0,3.799,.108,L+.205,.124,.241,iron);
  });
  const F=z+d/2;
  for(const k of sides){
    const X=x+(k<0?-2.053:3.944);
    box(b,X,.367,F+.199,1.889,1.527,.277,oxide);
    disk(b,X,1.271,F+.391,1.048,.229,iron);
    disk(b,X,1.271,F+.527,.859,.093,cream);
    b.limb([X,1.271,F+.599],[X+.193*k,1.54,F+.599],.062,iron);
    bolt(b,X,1.271,F+.654,.164,.093,oxide);
    for(const j of sides){
      can(b,X+j*.737,.623,F+.428,.183,1.165,tin);
      union(b,X+j*.737,.892,F+.428,.272,.153,slate);
    }
  }
  board(a,'FUEL  HOUSE',2.784,.489,5.671,.824,oxide);
  tank(a,h);
  return model;
}
