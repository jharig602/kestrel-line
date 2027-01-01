// Shift office. Twin ridge chimneys and leaded dormers above a brick
// timekeeper's lodge. A projecting dial covers only the solid upper bay.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,disk,tin,iron,cream,frost,sunshade} from './depotFabric.js';
import {light,hip} from './basinDetails.js';
import {lintel} from './millJoinery.js';
const clinker='#924c3b',jade='#335550',lead='#434848',chalk='#dfd4b6',roof='#454e59';
function timepiece({model,x,z,d}){
  const b=model.bits,F=z+d/2;
  disk(b,x,4.927,F+.247,2.067,.328,jade);
  disk(b,x,4.927,F+.427,1.839,.114,lead);
  disk(b,x,4.927,F+.491,1.652,.049,chalk);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    const pt=r=>[x+Math.sin(a)*r,4.927+Math.cos(a)*r,F+.537];
    b.limb(pt(.619),pt(.779),j%3?.054:.092,iron);
  }
  for(const [dx,dy] of [[-.334,.227],[.418,.413]])b.limb([x,4.927,F+.557],[x+dx,4.927+dy,F+.557],.091,iron);
  disk(b,x,4.927,F+.6,.166,.088,clinker);
}
function lodgeRoof(a,h){
  const {model,x,z}=a,{bits:b,panes}=model,H=hip(a,h,.384,roof,jade);
  for(const k of sides){
    const X=x+k*5.269;
    box(b,X,H-1.277,z-.252,1.47,2.547,1.224,clinker);
    box(b,X,H+1.211,z-.252,1.662,.179,1.403,chalk);
    for(const s of sides){
      box(b,X+s*.357,H+1.373,z-.252,.494,.549,.568,'#894932');
      box(b,X+s*.357,H+1.789,z-.252,.599,.174,.687,lead);
      model.vents.push([X+s*.357,H+1.972,z-.252]);
    }
  }
  for(const j of [-1,0,1]){
    const U=x+j*4.683,V=z+4.556,Y=h+1.953;
    box(b,U,Y-1.429,V-1.583,3.114,1.533,3.322,jade);
    box(panes,U,Y-1.033,V+.115,2.586,.911,.11,'#65808b');
    for(const i of [-1,0,1])box(b,U+i*.684,Y-1.036,V+.197,.086,.913,.127,cream);
    box(b,U,Y-.67,V+.201,2.679,.081,.133,tin);
    box(b,U,Y+.083,V-1.556,3.511,.166,3.771,lead);
    frost(model,U,Y+.247,V-1.556,3.478,3.737,.174);
  }
}
export function quarryShift(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=6.531;
  faces(map,p,a,h,clinker,jade,cream,f=>{
    lintel(f);
    const {L,level,trim,bays,y,front}=f;
    for(const {u,width,glass,door} of bays){
      if(glass)trim(u,y+1.933,.131,width+.391,.222,.214,chalk);
      else if(!door&&width>=3)for(const k of sides){
        const U=u+k*(width/2-.286);
        trim(U,y+.039,.091,.378,2.17,.206,'#783929');
        trim(U,y+1.971,.16,.477,.154,.267,cream);
      }
    }
    trim(0,y+2.181,.141,L+.258,.14,.306,chalk);
    if(!level)return;
    for(let j=-3;j<=3;j++){
      if(front&&!j)continue;
      light(model,f,L*j/7,4.838,L/7-.785,.736,3,1,jade,'#617374');
    }
    trim(0,5.917,.133,L+.168,.156,.254,tin);
    trim(0,6.147,.171,L+.319,.182,.317,chalk);
    for(let i=-Math.floor(L/2);i<=Math.floor(L/2);i++)trim(i,5.968,.295,.169,.234,.159,jade);
  });
  sunshade(model,x+.5,z+d/2,2.461,4.271,1.264,jade,cream);
  timepiece(a);
  lodgeRoof(a,h);
  return model;
}
