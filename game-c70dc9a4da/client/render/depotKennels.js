// Low isolation kennels, a screened exhaust ridge above the sleeping bays.
import {THREE,matrixAt} from './surface.js';
import {sides,box,envelope,slope} from './blackpineJoinery.js';
import {faces,tin,iron,cream,can,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
const rust='#8f3826',wall='#aa7750',dark='#4a3428',board='#c49460',green='#375247';
const bowl=new THREE.CylinderGeometry(.238,.157,.143,12);
function run({trim,beam},u,span){
  const L=span/2-.045;
  trim(u,.095,.146,2*L,1.763,.164,dark);
  for(let j=0;j<6;j++)trim(u,.221+j*.247,.241,L*2-.111,.221,.073,j%2?board:wall);
  trim(u,.169,.291,.889,.79,.065,iron);
  for(const s of sides){
    trim(u+s*.472,.129,.327,.078,.827,.082,cream);
    beam([u+s*.542,.898,.31],[u,1.279,.31],.113,rust);
    trim(u+s*(L-.058),.059,.493,.113,1.726,.127,green);
  }
  for(let j=-5;j<=5;j++)trim(u+j*(L-.126)/5,.264,.491,.033,1.41,.042,tin);
  for(const y of [.074,.692,1.644])trim(u,y,.497,L*2,.102,.114,green);
  trim(u,1.312,.529,.322,.158,.054,cream);
}
export function depotKennels(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene;
  const h=2.821,{bits}=model;
  faces(map,p,scene,h,wall,green,dark,face=>{
    const {front,trim,L,bays}=face;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width>=3){
        const count=width<4?1:2;
        for(let j=0;j<count;j++){
          const a=u+width*((j+.5)/count-.5);
          run(face,a,width/count);
          bits.add(bowl,matrixAt(x+a+.59,.129,z+d/2+.334,1,1,1),tin);
          can(bits,x+a+.59,.204,z+d/2+.334,.397,.018,'#486067');
        }
        continue;
      }
      for(let j=0;j<width*4;j++)trim(u-width/2+j*.25+.124,.19,.088,.233,1.748,.1,j%3?board:wall);
    }
    trim(0,1.945,.098,L+.19,.168,.211,dark);
    trim(0,2.154,.123,L,.421,.218,rust);
    for(let i=0;i<L;i+=2)trim(i+.5-L/2,2.119,.217,.104,.539,.127,cream);
    trim(0,2.61,.107,L+.19,.164,.221,green);
  });
  const edge=z+d/2;
  slope(bits,x,2.134,edge+.541,w+.371,.129,1.047,-.189,rust);
  box(bits,x,1.985,edge+1.048,w+.491,.144,.124,cream);
  frost(model,x,2.199,edge+.541,w+.37,1.047,.12,-.189);
  // Cast paw over the actual door.
  const paw=new THREE.SphereGeometry(.5,10,6);
  box(bits,x+1,2.148,edge+.272,1.084,.693,.189,green);
  for(const [u,y,r] of [[0,2.417,.317],[-.296,2.505,.14],[.296,2.505,.14],[-.117,2.632,.154],[.117,2.632,.154]])
    bits.add(paw,matrixAt(x+1+u,y,edge+.391,r*1.138,r,.084),cream);
  const span=w/2+.331,half=d/2+.482;
  for(const s of sides){
    const a=z+Math.min(s*half,0),b=z+Math.max(s*half,0);
    valleySheet(model,x,span,a,b,h+(s>0?1.31:0),h+(s<0?1.31:0),h,'#7d4538',wall,dark);
    const v=z+s*.774;
    box(model.panes,x,h+1.037,v,16.269,.974,.131,'#516873');
    for(let j=0;j<5;j++)slope(bits,x,h+1.219+j*.154,v+s*.077,16.109,.059,.173,-s*.63,tin);
    for(let j=-5;j<=5;j++)box(bits,x+j*1.617,h+1.11,v+s*.146,.15,.861,.129,green);
    slope(bits,x,h+2.077,z+s*.574,16.962,.116,1.19,-s*.334,rust);
    frost(model,x,h+2.133,z+s*.574,16.962,1.19,.162,-s*.334);
    box(bits,x+s*8.145,h+1.109,z,.131,.919,1.611,dark);
    for(let j=0;j<4;j++)box(bits,x+s*8.143,h+2.01+j*.048,z,.132,.061,1.545-j*.368,board);
  }
  for(let i=-8;i<=8;i++)for(const k of sides)
    slope(bits,x+i,h+2.135,z+k*.574,.059,.079,1.19,-k*.334,cream);
  box(bits,x,h+2.243,z,17.041,.124,.183,green);
  gutters(scene,span,half,h,green);
  return model;
}
