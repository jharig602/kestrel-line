// Drop Store. Folded canopy packs in webbing frames and a high-visibility
// windsock above the loading hood. The sleeve has an open mouth and tail.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,frost,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';

const olive='#5b664d',cream='#d7c6a8',web='#373f34',gold='#ba8237',orange='#c4542a';
function windsock(a,h){
  const {x,z,model}=a,b=model.bits,H=deck(a,h,-2.391,1.518,olive,'#586257','#727c67',[18,6]);
  const U=x-3.057,V=z-2.391,Y=H+3.481;
  can(b,U,H+.207,V,1.069,.782,iron);
  can(b,U,H+1.986,V,.17,3.352,tin);
  can(b,U,Y,V,.273,.444,orange);
  for(const k of sides)b.limb([U,H+1.881,V],[U+1.721*k,H-.039,V],.061,iron);
  const at=(i,j,t=0)=>{
    const q=Math.PI*j/6,r=.723-.071*i+t;
    return [U+.63+i*.71,Y-i*i*.031+r*Math.cos(q),V+r*Math.sin(q)];
  };
  for(let j=0;j<12;j++){
    if(!(j%3))b.limb([U,Y,V],at(0,j),.047,iron);
    b.limb(at(0,j),at(0,j+1),.079,tin);
    for(let i=0;i<6;i++)for(const k of sides){
      const A=k>0?i:i+1,B=k>0?i+1:i,t=k>0?0:-.026;
      const pts=[at(A,j,t),at(A,j+1,t),at(B,j+1,t),at(B,j,t)];
      const a=new THREE.Vector3(...pts[0]);
      const n=new THREE.Vector3(...pts[1]).sub(a).cross(new THREE.Vector3(...pts[3]).sub(a)).normalize();
      b.quad(...pts,n.toArray(),[[0,0],[1,0],[1,1],[0,1]],new THREE.Color(i%2?cream:orange).toArray());
    }
  }
  const k=-1.518/(a.d/2+.337+2.391),Z=z+1.95,y=H+k*(Z-V);
  for(const j of [-1,0,1]){
    const X=x+5.261*j;
    slope(b,X,y+.043,Z,4.136,.223,4.466,k,iron);
    slope(model.panes,X,y+.182,Z,3.949,.1,4.263,k,'#667d7a');
    for(let i=-1;i<=1;i++)slope(b,X+.981*i,y+.224,Z,.071,.117,4.33,k,cream);
    frost(model,X,y+.246,Z,4.061,4.297,.173,k);
  }
}
export function relayParachute(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.538;
  faces(map,p,a,h,olive,web,tin,f=>{
    const {front,trim,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.044,.092,width-.022,.383,.147,web);
      for(const k of sides)trim(u+k*(width/2-.139),.017,.131,.176,2.196,.254,web);
    }
    trim(0,2.241,.117,L+.208,.179,.266,gold);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2)
      light(model,f,j*L/5,3.027,L/5-.488,.959,4,1,web,'#697a72');
    trim(0,4.233,.135,L+.217,.142,.292,tin);
  });
  const F=z+d/2;
  for(const U of [x-3.591,x+3.492]){
    box(b,U,.397,F+.172,2.377,1.454,.263,web);
    box(b,U,.498,F+.368,2.092,1.232,.508,'#9b845b');
    for(const k of sides){
      box(b,U+k*.556,.436,F+.622,.171,1.331,.162,web);
      box(b,U+k*.556,1.001,F+.722,.273,.223,.137,gold);
    }
    box(b,U,1.069,F+.636,2.19,.143,.118,web);
  }
  slope(b,x+1,2.661,F+.984,5.401,.107,2.067,-.144,olive);
  frost(model,x+1,2.733,F+.984,5.354,2.038,.172,-.144);
  board(a,'DROP  STORE',3.091,.462,6.427,.828,web);
  windsock(a,h);
  return model;
}
