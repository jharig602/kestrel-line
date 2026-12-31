// North Chalet. Dark larch, exposed king post and a vaulted front with
// a fan of timber rafters. Split chimney stacks stand either side of the ridge.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,cream,iron} from './depotFabric.js';
import {board} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {flue,gable} from './resortTimber.js';

const larch='#603825',cedar='#946440',stone='#91836f',ox='#8b392f';
function fanlight(a,h,H){
  const {x,z,d,model}=a,F=z+d/2,b=model.bits;
  box(b,x,h+.113,F+.189,15.24,.218,.294,cedar);
  for(let i=-4;i<=4;i++){
    const U=x+i*1.318,t=H-h-1.042-Math.abs(i)*.647;
    box(model.panes,U,h+.352,F+.146,1.227,t,.142,'#485a60');
    box(b,U,h+.273+t,F+.214,1.303,.104,.164,cedar);
  }
  box(b,x,h-.052,F+.366,.28,H-h-.064,.184,cream);
  for(const s of sides){
    for(const u of [2.66,5.317,7.932]){
      const U=x+s*u,Y=H-.474*u;
      box(b,U,Y-.442,F+.209,.232,.362,.617,cedar);
      box(b,U,Y-.382,F+.527,.238,.136,.062,ox);
    }
    b.limb([x+s*.083,h+.318,F+.368],[x+s*4.32,H-2.196,F+.368],.177,cedar);
    b.limb([x+s*4.137,h+.287,F+.348],[x+s*6.137,H-3.087,F+.348],.151,cedar);
  }
}
export function resortNorth(map,p){
  const a=envelope(p.q),{x,z,model}=a,h=5.451;
  faces(map,p,a,h,larch,cedar,stone,f=>{
    const {trim,front,bays,L,y,level}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      if(!level)trim(u,.027,.098,width-.021,.671,.183,stone);
      if(width>=2)for(const s of sides){
        const U=u+s*(width/2-.424);
        trim(U,y+.799,.124,.541,1.066,.153,ox);
        trim(U,y+1.128,.218,.58,.092,.074,cedar);
      }
    }
    trim(0,y+2.025,.113,L+.243,.176,.213,cedar);
    if(level)for(const s of sides)trim(s*(L/2-.38),.136,.088,.372,5.26,.238,cedar);
  });
  board(a,'NORTH  CHALET',4.581,.468,6.051,.558,ox);
  const H=gable(a,h,.474,'#674e42',cedar,larch);
  fanlight(a,h,H);
  for(const s of sides)flue(model,x+s*3.817,H-1.81,z+s*2.179,1.967,stone,iron);
  return model;
}
