// East Chalet. Limewash and chestnut timberwork, a recessed pair of glazed
// roof bays and a gallery suspended just below the live upper windows.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,frost,iron} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {flue} from './resortTimber.js';

const lime='#dbc9ac',oak='#603826',chestnut='#925834',sage='#465d52',stone='#938575';
function gallery(b,x,F){
  for(const s of sides){
    const X=x+s*5.488;
    box(b,X,2.184,F+.673,6.413,.166,1.422,oak);
    box(b,X,2.843,F+1.313,6.511,.11,.169,chestnut);
    for(let i=0;i<=4;i++){
      const U=X-3.074+i*1.537;
      box(b,U,2.286,F+1.313,.146,.678,.17,oak);
      if(i<4)for(const k of sides)
        b.limb([U+.764-k*.691,2.359,F+1.313],[U+.764+k*.691,2.853,F+1.313],.089,chestnut);
    }
    for(const k of sides){
      box(b,X+k*3.076,2.843,F+.715,.169,.11,1.31,chestnut);
      // Corbels bear against the masonry piers, away from the glazing.
      const U=X+k*2.49;
      b.limb([U,1.531,F+.143],[U,2.226,F+1.29],.143,oak);
      box(b,U,1.462,F+.151,.177,.73,.213,chestnut);
    }
  }
}
function lights(a,H){
  const {model,x,z}=a,b=model.bits;
  for(const s of sides){
    const U=x+s*3.839,V=z+4.568,Y=H-4.568*.42;
    slope(b,U,Y+.067,V,3.333,.227,3.236,-.42,oak);
    slope(model.panes,U,Y+.192,V,3.128,.085,3.038,-.42,'#617578');
    for(const k of [-1,0,1])slope(b,U+k*.816,Y+.267,V,.082,.091,3.084,-.42,sage);
    frost(model,U,Y+.293,V,3.152,3.082,.171,-.42);
    flue(model,x+s*6.39,H-1.727,z-2.23,1.947,stone,iron);
  }
}
export function resortEast(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=5.688;
  faces(map,p,a,h,lime,oak,stone,f=>{
    const {front,trim,beam,bays,y,level,L}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      if(!level)trim(u,.033,.089,width-.039,.522,.163,stone);
      if(width>=2)for(const s of sides)trim(u+s*(width/2-.202),y+.103,.113,.163,1.939,.164,oak);
      if(level&&width>=3)
        beam([u-width/2+.282,y+.102,.133],[u+width/2-.282,y+1.968,.133],.152,chestnut);
    }
    trim(0,y+2.043,.103,L+.321,.145,.229,oak);
    if(level){
      if(front)for(const k of sides)light(model,f,k*6.743,4.651,3.014,.556,3,1,sage,'#4f656c');
      trim(0,5.391,.084,L+.171,.154,.192,chestnut);
    }
  });
  gallery(model.bits,x,z+d/2);
  board(a,'EAST  CHALET',4.636,.468,5.526,.597,sage);
  lights(a,hip(a,h,.42,'#494a49',oak,[26,16]));
  return model;
}
