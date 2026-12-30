// Rental Shop. The existing district sign remains at the lintel. The
// raised monitor brings daylight down to the workshop on both sides.
import {THREE} from './surface.js';
import {roofing} from './blackpineRoofSteel.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,gutters,cream,iron,tin,frost,disk} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const enamel='#b55130',cedar='#83472d',teal='#32646a',roof='#587276';
function monitor({x,z,w,d,model},h){
  const S=w/2+.346,R=d/2+.359,b=model.bits,H=h+1.366;
  for(const k of sides){
    const v=z+k*R,c=z+k*1.138;
    valleySheet(model,x,S,Math.min(c,v),Math.max(c,v),k<0?h:H,k<0?H:h,h,roof,cedar,teal,[21,8]);
    box(model.panes,x,H-.031,c,S*2-.391,.933,.141,'#608493');
    for(let i=-6;i<=6;i++)box(b,x+i*(S-.16)/6,H-.132,c,.111,1.044,.244,iron);
    box(b,x,H-.048,c,2*S-.081,.129,.321,tin);
    box(model.facade,x+k*(S-.327),h-.219,z,.21,H-h+1.037,2.313,cedar);
    for(let j=0;j<3;j++)box(b,x+k*(S-.187),H+.122+j*.167,z,.102,.092,1.491,iron);
  }
  box(b,x,H+.753,z,2*S+.15,.132,2.536,iron);
  frost(model,x,H+.891,z,2*S+.12,2.519,.163);
  // The middle panel is part of the roof skin too, beneath its cap.
  roofing(model,x,S,z-1.138,z+1.138,H+.765,H+.765,new THREE.Color(roof).toArray());
  gutters({x,z,model},S,R,h,iron);
}
export function resortRental(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,F=z+d/2,b=model.bits,h=3.73;
  faces(map,p,a,h,cedar,teal,cream,f=>{
    const {front,L,trim,bays}=f;
    // Recess the broad cap under the fixed district sign. The bulb
    // stays on the original light source just below its lettering.
    if(front)lintel({...f,trim:(u,y,r,w,t,d,c)=>{
      if(r+d/2>.49&&y>2.125)trim(u,y,.238,w,t,.48,c);
      else trim(u,y,r,w,t,d,c);
    }});
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.038,.111,width-.042,.329,.146,teal);
      for(let i=1;i<width;i++)trim(u-width/2+i,.237,.098,.059,1.972,.116,'#603622');
    }
    trim(0,2.358,.151,L+.061,.169,.272,iron);
    if(!front)light(model,f,0,2.689,L-1.02,.642,Math.ceil(L/1.28),1,cream,'#567b82');
    else for(const k of sides)light(model,f,k*5.791,2.843,3.108,.417,3,1,teal,'#6f8a93');
  });
  const X=x+5.135;
  for(const y of [.609,1.487])box(b,X,y,F+.203,4.819,.111,.194,iron);
  // Different lengths and binding stances on the wall of snowboards.
  for(let j=-2;j<=2;j++){
    const u=X+j*.846,L=1.207+j*.081,c=[enamel,teal,cream,'#4888a2','#ae3e38'][j+2];
    box(b,u,1.156-L/2,F+.341,.446,L,.109,c);
    for(const k of sides){
      disk(b,u,1.156+k*L/2,F+.341,.446,.107,c);
      box(b,u,1.156+k*.356,F+.406,.471,.061,.029,k>0?iron:cream);
      b.box(u,1.079+k*.253,F+.464,.247,.152,.134,iron,j*.051+k*.224);
    }
  }
  for(let i=0;i<9;i++)box(b,x-3.18+i*.809,2.852,F+.161,.786,.38,.223,i%2?cream:enamel);
  monitor(a,h);
  return model;
}
