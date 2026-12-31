// Lift 01. Twin exposed return sheaves at the front of the terminal.
// The raised machine house carries a louvred inlet and a weather cap.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,iron,tin,disk,gutters,frost} from './depotFabric.js';
import {light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {valleySheet} from './valleySheet.js';

const blue='#2e546c',gold='#dd9d39',grey='#8c9da1',red='#a84032';
function sheave(b,x,y,z,r){
  disk(b,x,y,z,2.207*r,.253,iron);
  disk(b,x,y,z+.14,2.096*r,.093,gold);
  disk(b,x,y,z+.197,1.789*r,.054,blue);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    b.limb([x,y,z+.242],[x+.931*r*Math.cos(a),y+.931*r*Math.sin(a),z+.242],.111,gold);
  }
  disk(b,x,y,z+.267,.641,.214,iron);
  disk(b,x,y,z+.403,.428,.109,tin);
  disk(b,x,y,z+.478,.187,.053,red);
}
export function resortTerminal(map,p){
  const a=envelope(p.q),{model,w,d,x,z}=a,b=model.bits,F=z+d/2,h=6.057,S=w/2+.334,R=d/2+.357;
  faces(map,p,a,h,grey,blue,iron,f=>{
    const {front,level,y,L,bays,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      if(!level)trim(u,.037,.093,width-.027,.419,.176,iron);
      if(width>=2)for(const s of sides)trim(u+s*(width/2-.156),y+.021,.142,.16,2.023,.241,blue);
    }
    trim(0,y+2.178,.102,L+.212,.124,.203,blue);
    if(level){
      if(front)light(model,f,0,4.797,9.323,.729,8,1,blue,'#506771');
      else light(model,f,0,4.797,L-.997,.729,10,1,blue,'#506771');
      trim(0,5.719,.127,L+.387,.151,.28,gold);
    }
  });
  const H=h+1.529;
  for(const s of sides){
    const X=x+(s<0?-9:7.5),r=s<0?.729:1;
    box(b,X,2.479,F+.14,2.407*r,3.154,.298,blue);
    for(const k of sides)b.limb([X+k*1.13*r,2.574,F+.293],[X,4.429,F+.51],.188,iron);
    box(b,X,4.019,F+.411,.578,.686,.661,iron);
    sheave(b,X,4.376,F+.696,r);
    box(b,X,2.944,F+.564,2.483*r,.194,1.134,red);
  }
  // Cable guide and rollers immediately below the top fascia.
  box(b,x-.75,5.509,F+.68,16.691,.073,.081,iron);
  box(b,x-9,5.128,F+.46,.134,.447,.653,blue);
  disk(b,x-9,5.344,F+.707,.337,.176,iron);
  for(let i=-2;i<=2;i++){
    box(b,x+2.046*i,5.674,F+.433,.128,.126,.791,blue);
    disk(b,x+2.046*i,5.694,F+.683,.281,.123,iron);
  }
  valleySheet(model,x,S,z-R,z-1,h,H,h,'#3f5867',grey,blue,[24,9]);
  valleySheet(model,x,S,z-1,z+R,H,h,h,'#465f6c',grey,blue,[24,11]);
  gutters(a,S,R,h,blue);
  box(b,x,H-.062,z-1,2*S,.173,.245,tin);
  box(b,x,H-.571,z-1,6.393,1.623,3.039,blue);
  for(const s of sides){
    box(model.panes,x+1.476*s,H-.053,z+.562,2.586,.784,.132,'#536e72');
    for(let i=0;i<4;i++)box(b,x+1.476*s,H-.037+i*.218,z+.669,2.623,.085,.189,grey);
  }
  box(b,x,H+.929,z-1,6.753,.161,3.449,iron);
  box(b,x,H+1.09,z-1,6.724,.076,3.447,red);
  frost(model,x,H+1.166,z-1,6.703,3.431,.219);
  return model;
}
