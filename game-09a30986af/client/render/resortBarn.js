// Sleigh Barn. The loft doors face the yard below a four-plane gambrel.
// Its cupola sits on the high seam, with louvres and a weathervane.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,gutters,frost,iron,tin,cream} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {board,light} from './basinDetails.js';
import {lintel,wedge} from './millJoinery.js';

const red='#903e2f',dark='#592e26',tile='#4a5254',brass='#b49052';
function loft(a,h){
  const {x,z,w,d,model}=a,b=model.bits,S=w/2+.345,R=d/2+.352;
  const stations=[[-R,0],[-4.462,2.117],[0,3.314],[4.462,2.117],[R,0]];
  for(let i=1;i<stations.length;i++){
    const [u,v]=stations[i-1],[r,s]=stations[i];
    valleySheet(model,x,S,z+u,z+r,h+v,h+s,h,tile,red,dark,[18,5]);
    if(i<4)box(b,x,h+s-.067,z+r,S*2+.088,.142,.219,tin);
  }
  gutters(a,S,R,h,iron);
  const H=h+3.314;
  box(b,x,H-.478,z,2.113,1.601,2.118,dark);
  for(let i=0;i<4;i++)box(b,x,H+.118+i*.245,z,2.237,.112,2.243,cream);
  box(b,x,H+1.064,z,2.274,.243,2.289,dark);
  for(const s of sides){
    for(const k of sides)wedge(b,x+k*1.066,H+1.214,z+s*.544,.142,1.088,H+1.487,0,-s*.401,dark);
    slope(b,x,H+1.517,z+s*.684,2.841,.152,1.387,-s*.401,red);
    frost(model,x,H+1.601,z+s*.684,2.821,1.367,.147,-s*.401);
  }
  box(b,x,H+1.129,z,.083,2.15,.083,iron);
  box(b,x,H+2.796,z,1.792,.069,.086,brass);
  for(const k of sides)b.limb([x+.91,H+2.831,z],[x+.49,H+2.831+k*.211,z],.08,brass);
  box(b,x-.688,H+2.58,z,.389,.501,.069,red);
}
export function resortBarn(map,p){
  const a=envelope(p.q),{model}=a,h=3.838;
  faces(map,p,a,h,red,dark,cream,f=>{
    const {turn,bays,trim,beam,L}=f;
    if(!turn)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      for(let j=1;j<width;j++)trim(u-width/2+j,.083,.092,.075,2.141,.096,dark);
      if(!turn&&width>=3){
        for(const k of sides)beam([u+k*(width/2-.23),.137,.193],[u-k*(width/2-.23),1.89,.193],.138,cream);
        trim(u,.074,.176,width-.138,.138,.132,cream);
      }
    }
    trim(0,2.278,.119,L+.198,.142,.231,cream);
    if(turn)light(model,f,0,2.684,5.83,.737,5,1,cream,'#495c60');
    else for(const k of sides)light(model,f,k*4.9,2.704,2.985,.662,3,1,cream,'#475858');
  });
  board(a,'SLEIGH  BARN',2.714,.481,5.68,.687,dark);
  loft(a,h);
  return model;
}
