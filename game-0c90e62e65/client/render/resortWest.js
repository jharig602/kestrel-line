// West Chalet. A long sunward pitch with two framed collector banks.
// The corner windows stay open on both floors. Planters stop below each sill.
import {envelope,sides,slope} from './blackpineJoinery.js';
import {faces,frost,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';
import {flue} from './resortTimber.js';

const red='#974932',cream='#e0ccb1',green='#34534b',brown='#583c30';
function collectors(a,h){
  const {x,z,d,model}=a,b=model.bits,V=z+3.317,rise=3.52;
  const H=deck(a,h,-2.193,rise,red,'#454c51','#546265',[24,7]);
  const pitch=-rise/(2.193+d/2+.337),Y=H+(V-z+2.193)*pitch;
  for(const s of sides){
    const U=x+s*4.892;
    slope(b,U,Y+.137,V,7.259,.178,4.716,pitch,tin);
    slope(b,U,Y+.241,V,7.046,.082,4.517,pitch,'#233746');
    for(const j of [-1,0,1])slope(b,U+1.771*j,Y+.302,V,.079,.109,4.596,pitch,iron);
    for(const j of [-1,0,1])slope(b,U,Y+.309+j*2.287*pitch,V+j*2.287,7.13,.116,.083,pitch,iron);
    frost(model,U,Y+.324,V,7.114,4.583,.166,pitch);
  }
  flue(model,x-6.183,H-.406,z-2.992,1.734,'#9a816a',iron);
}
export function resortWest(map,p){
  const a=envelope(p.q),{model}=a,h=5.841;
  faces(map,p,a,h,red,cream,brown,f=>{
    const {bays,front,level,trim,L,y}=f;
    if(front)lintel(f);
    for(const {u,glass,door,width} of bays){
      if(glass&&level){
        trim(u,y+.376,.234,width+.212,.309,.404,green);
        trim(u,y+.648,.419,width+.274,.076,.099,cream);
        for(const k of sides)trim(u+k*.339,y+.291,.262,.083,.189,.291,brown);
      }else if(!glass&&!door){
        if(!level)trim(u,.083,.111,width-.063,.389,.193,brown);
        if(width>=2)trim(u,y+.141,.113,.144,1.872,.194,brown);
      }
    }
    trim(0,y+2.038,.11,L+.259,.172,.221,cream);
    if(level){
      trim(0,5.532,.117,L+.202,.154,.238,green);
      for(const s of sides)light(model,f,L*.314*s,4.687,3.316,.581,3,1,green,'#607777');
    }
  });
  board(a,'WEST  CHALET',4.686,.453,6.013,.631,green);
  collectors(a,h);
  return model;
}
