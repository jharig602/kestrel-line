// Tracking Station. A closed, faceted radome over a ventilated steel drum.
// The snow cap tapers to zero on the steep outer facets.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,faces,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {deck} from './relayHardware.js';

const navy='#354b63',ivory='#cbcaba',blue='#51717e',orange='#b76537';
const dome=new THREE.IcosahedronGeometry(1,2);
dome.computeVertexNormals();
function radome(a,h){
  const {x,z,model}=a,b=model.bits,H=deck(a,h,.217,.613,ivory,navy,'#5b6c79');
  can(b,x,H+.311,z,7.739,1.596,blue);
  can(b,x,H+1.177,z,8.042,.299,iron);
  can(b,x,H+1.423,z,7.663,.233,orange);
  const Y=H+3.482,R=4.131;
  // Use each triangle's own normal so that winter light picks out panels.
  b.add(dome,matrixAt(x,Y,z,R,R,R),'#d3dadd');
  for(let i=0;i<24;i++){
    const q=i*Math.PI/12,U=x+3.888*Math.cos(q),V=z+3.888*Math.sin(q);
    box(b,U,H+.012,V,.105,1.093,.115,tin);
  }
  for(const k of sides){
    const U=x+k*6.69;
    box(b,U,H-.531,z,2.046,1.609,3.633,navy);
    box(b,U,H+1.015,z,2.201,.179,3.841,tin);
    for(let j=0;j<4;j++)box(b,U,H+.137+j*.212,z+1.846,1.681,.089,.183,blue);
  }
  depositGrid(model,15,36,true,(u,v)=>{
    const q=2*Math.PI*v,r=.014+u*3.249,load=.291-.256*u*u;
    return {base:[x+r*Math.cos(q),Y+Math.sqrt(R*R-r*r)-.109,z+r*Math.sin(q)],depth:load};
  });
}
export function relayArray(map,p){
  const a=envelope(p.q),{model}=a,h=5.883;
  faces(map,p,a,h,ivory,navy,tin,f=>{
    const {front,bays,trim,level,y,L}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,y+.061,.096,width-.067,.303,.138,navy);
      if(width>2)for(const k of sides){
        trim(u+k*(width/2-.29),y+.037,.132,.304,1.989,.245,blue);
        trim(u+k*(width/2-.29),y+1.556,.26,.281,.198,.084,orange);
      }
    }
    trim(0,y+2.063,.101,L+.18,.138,.208,navy);
    if(!level)return;
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2)
      light(model,f,j*L/5,4.696,L/5-.587,.771,3,1,navy,'#566d80');
    trim(0,5.63,.131,L+.23,.127,.277,orange);
  });
  board(a,'TRACKING   02',4.597,.47,8,.85,'#235275');
  radome(a,h);
  return model;
}
