// The marine engine house is on the ship. Both fire doors are on the
// north bulkhead with a second pair on the weather deck above.
import {THREE} from './surface.js';
import {box,envelope,sides,slope,eaveIce} from './blackpineJoinery.js';
import {faces,disk,can,frost,tin,iron,cream} from './depotFabric.js';
import {flat} from './arcadeJoinery.js';

const oxide='#8f402b',grey='#52636a',brass='#c7923d',red='#bb3f25';
function vent(model,x,z,h,s){
  const b=model.bits;
  can(b,x,h+.126,z,.977,.252,iron);
  can(b,x,h+.959,z,.606,1.667,cream);
  can(b,x,h+1.333,z,.653,.123,red);
  const bend=new THREE.TorusGeometry(.594,.302,10,12,Math.PI/2);
  const m=new THREE.Matrix4().makeRotationY(s*Math.PI/2);
  b.add(bend,m.setPosition(x,h+1.734,z+s*.594),cream);
  disk(b,x,h+2.328,z+s*.711,.796,.332,cream);
  disk(b,x,h+2.328,z+s*.901,.692,.087,red);
  disk(b,x,h+2.328,z+s*.945,.562,.039,iron);
  for(let i=-1;i<=1;i++)box(b,x,h+2.321+i*.14,z+s*.978,.465,.043,.038,grey);
}
// The building shader stamps masonry onto its normal wall pass. Use the
// plated-metal UV family on the same moving, shadow-casting shell instead.
const hull='#537685',primer='#314857',enamel='#d9ddcb',safety='#ecac41',signal='#ed5728';
const portRim=new THREE.TorusGeometry(.314,.047,6,24);
const band=new THREE.TorusGeometry(.394,.095,6,6,Math.PI/4);
function plate(b,start=0){
  // Finish 5, with unit UVs retained for edge wear and specular roll-off.
  for(let i=start;i<b.uv.length;i+=2)b.uv[i]+=20;
}

// Paired weather-door jambs and grab rails on the two north decks.
// No thresholds, grilles or trim run across a live aperture.
function coaming(f,u,w){
  const {trim,y,beam}=f;
  for(const s of sides){
    const a=u+s*(w/2+.104);
    trim(a,y+.041,.184,.167,1.914,.208,primer);
    trim(a,y+.084,.292,.087,1.754,.056,safety);
    for(const h of [.328,1.517])trim(a,y+h,.326,.178,.133,.113,tin);
    const v=a+s*.184;
    beam([v,y+.594,.17],[v,y+.594,.339],.057,safety);
    beam([v,y+.594,.339],[v,y+1.351,.339],.057,safety);
    beam([v,y+1.351,.339],[v,y+1.351,.17],.057,safety);
  }
  trim(u,y+1.931,.24,w+.437,.089,.321,tin);
}
function intake(f,u,w){
  const {trim,y}=f;
  trim(u,y+.396,.177,w,1.053,.198,primer);
  trim(u,y+.484,.262,w-.173,.869,.117,'#1e333c');
  for(let j=0;j<6;j++)trim(u,y+.532+j*.144,.329,w-.167,.047,.111,'#779097');
  for(const s of sides)trim(u+s*(w/2-.042),y+.428,.281,.078,.981,.102,tin);
  trim(u,y+1.432,.244,w+.083,.09,.362,enamel);
}
function scuttle(f,b,u){
  const [x,y,z]=f.point(u,f.y+1.052,.18);
  disk(b,x,y,z,.811,.163,primer);
  disk(b,x,y,z-.112,.595,.096,'#263d45');
  b.add(portRim,new THREE.Matrix4().makeTranslation(x,y,z-.141),brass);
  for(let j=0;j<8;j++){
    const a=j*Math.PI*.25;
    disk(b,x+.379*Math.cos(a),y+.379*Math.sin(a),z-.097,.045,.057,tin);
  }
  f.trim(u,f.y+1.482,.223,.937,.066,.346,primer);
}
function buoy(f,b){
  const [x,y,z]=f.point(0,1.037,.319);
  f.trim(0,1.409,.187,.312,.109,.242,tin);
  for(let j=0;j<8;j++){
    const m=new THREE.Matrix4().makeRotationZ(j*Math.PI/4-Math.PI/8);
    b.add(band,m.setPosition(x,y,z),j%2?signal:enamel);
  }
}
function bulkhead(a,f){
  const {model}=a,{bits:b}=model;
  const {y,L,level,front,turn,bays,trim}=f,north=!turn&&!front;
  const start=b.uv.length;
  // Full-deck stringer and toe strip. The broad flat fields are welded
  // between the rolled uprights, with an enamel weather deck above.
  trim(0,y+2.031,.123,L+.11,.179,.245,primer);
  trim(0,y+2.159,.216,L+.132,.064,.147,enamel);
  if(level)trim(0,y+2.245,.122,L+.122,.409,.201,primer);
  for(const {u,width,door,glass} of bays){
    if(door){if(north)coaming(f,u,width);continue;}
    if(glass)continue;
    const n=Math.max(1,Math.round(width/2.55));
    for(let j=0;j<n;j++){
      const w=width/n,v=u-w*(n-1)/2+j*w;
      trim(v,y+.183,.09,w-.034,1.706,.069,level?enamel:(j%2?'#628591':hull));
      const edge=v-w/2+.046;
      trim(edge,y+.164,.138,.07,1.758,.082,level?tin:primer);
      for(const h of [.284,1.749])trim(edge,y+h,.183,.051,.049,.042,cream);
    }
    if(north&&width===3){
      if(level)for(const k of sides)scuttle(f,b,u+k*.573);
      else intake(f,u,1.83);
    }else if(north&&width===6){
      for(const k of sides)intake(f,k*1.607,1.576);
      buoy(f,b);
    }else if(north&&width===4){
      intake(f,u-.316,2.127);
      scuttle(f,b,u+1.346);
    }else if(front&&width>=3)intake(f,u+(u>0 ? .683 : 0),Math.min(width-1.12,2.58));
  }
  plate(b,start);
}

export function basinMarine(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,{bits}=model,h=4.932;
  model.facade.plated=true;
  faces(map,p,a,h,hull,enamel,primer,f=>{
    const {trim,level,front,L,turn,beam}=f;
    bulkhead(a,f);
    if(!level)return;
    // The stern rail follows the roof. Leave the gangway doors free.
    if(front||turn){
      for(let j=0;j<=L;j++)trim(j-L/2,h+.261,.115,.071,.89,.079,iron);
      for(const Y of [.672,1.107])trim(0,h+Y,.117,L+.106,.064,.096,cream);
    }
    if(turn)for(const s of sides)beam([s*(L/2-.094),h+.235,.11],[s*(L/2-.108),h+1.146,.11],.076,grey);
  });
  plate(model.facade);
  flat({...a,h},'#596263',oxide);eaveIce(bits,x,z,w/2+.102,d/2+.154,h-.024);
  // Glazed access hatches with individual raised coamings.
  for(const s of sides)for(const t of sides){
    const X=x+s*4.927,Z=z+t*1.952;
    box(bits,X,h+.017,Z,4.305,.557,3.403,oxide);
    for(const k of sides){
      const V=Z+k*.821;
      slope(bits,X,h+.728,V,4.414,.114,1.671,-k*.201,iron);
      for(let i=-2;i<=2;i++)slope(model.panes,X+i*.847,h+.804,V,.789,.063,1.536,-k*.201,'#60808c');
      frost(model,X,h+.837,V,4.394,1.651,.185,-k*.201);
      slope(bits,X+k*1.697,h+.823,V,.096,.113,1.627,-k*.201,tin);
    }
    box(bits,X,h+.839,Z,4.531,.142,.218,cream);
    vent(model,x+s*1.74,z+t*3.469,h,t);
  }
  // Twin uptake pipes share an oval, banded funnel casing.
  for(const [y,t,c] of [[0,1.4,grey],[1.4,1.64,oxide],[3.04,.624,cream],[3.664,.939,iron]]){
    box(bits,x,h+y,z,1.927,t,2.674,c);
    for(const s of sides)can(bits,x+s*.961,h+y+t/2,z,2.674,t,c);
  }
  for(const s of sides){
    const X=x+s*1.036;
    can(bits,X,h+4.672,z,1.677,.264,grey);
    can(bits,X,h+4.804,z,1.532,.076,iron);
    model.vents.push([X,h+4.907,z]);
  }
  for(const s of sides){
    const X=x+(s<0?-3.245:3.8);
    box(bits,X,1.54,z+d/2+.23,.164,.127,.426,iron);
    for(let j=0;j<4;j++){
      const ring=new THREE.TorusGeometry(.347,.088,8,8,Math.PI/2);
      bits.add(ring,new THREE.Matrix4().makeRotationZ(j*Math.PI/2).setPosition(X,1.258,z+d/2+.409),j%2?cream:red);
    }
  }
  return model;
}
