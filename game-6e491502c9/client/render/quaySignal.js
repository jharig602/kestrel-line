// The working signal box has two occupied levels. Keep the walkway
// below the upper sills, outside the ground opening and lamp envelopes.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,disk,can,frost,cream,tin,iron} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';

const red='#ac321e',wine='#782d20',coal='#3f474d',stone='#ae9572',insulator='#679186';
function semaphore(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-.524,z,1.014,.813,1.021,iron);
  box(bits,x,y+.247,z,.272,4.581,.261,cream);
  for(const k of sides){
    bits.limb([x+k*.431,y+.274,z],[x,y+1.522,z],.089,iron);
    const h=y+(k===1?4.011:2.538),s=k>0?.514:0;
    const p=(u,d=.273)=>[x+k*u,h+s*u,z+d];
    // Narrow white band between two painted blade sections.
    for(const [a,b,col] of [[.043,1.381,red],[1.381,1.793,cream],[1.793,2.192,red]])
      bits.limb(p(a),p(b),.392,col,.113);
    disk(bits,x,h,z+.239,.703,.338,iron);
    disk(bits,x,h,z+.467,.341,.143,tin);
    disk(bits,x-.391*k,h+.269,z+.253,.382,.218,iron);
    disk(model.panes,x-.391*k,h+.269,z+.385,.231,.081,k>0?insulator:red);
    bits.limb([x+.243*k,y,z-.117],[x+.243*k,h,z-.117],.046,tin);
    bits.limb([x+.243*k,h,z-.117],[x,h,z+.159],.097,iron);
  }
  can(bits,x,y+4.889,z,.422,.178,iron);
}
export function quaySignal(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,F=z+d/2,h=5.934;
  faces(map,p,a,h,'#8f4836',wine,stone,f=>{
    const {trim,L,front,level,y,bays}=f;
    if(!level){
      trim(0,1.979,.137,L+.153,.209,.301,wine);
      for(const {u,width,door,glass} of bays){
        if(door||glass)continue;
        for(let j=0;j<width;j++){
          const U=u-width/2+j+.5;
          trim(U,.209,.067,.947,1.597,.08,'#6e3927');
          trim(U,.301,.101,.745,1.437,.088,'#9f553c');
        }
      }
      return;
    }
    trim(0,y+.047,.121,L,.262,.226,stone);
    trim(0,4.239,.139,L,.144,.22,cream);
    trim(0,5.585,.146,L+.188,.237,.267,wine);
    for(const {u,width,glass} of bays){
      if(glass)continue;
      for(let j=0;j<8;j++)trim(u,y+.312+j*.183,.084,width-.009,.166,.115,j%3?cream:'#c7b290');
      for(const k of sides)trim(u+k*(width/2-.063),y+.217,.158,.123,1.692,.117,wine);
    }
    for(let j=-2;j<=2;j++){
      const u=j*L/5;
      if(front&&Math.abs(j)<2)continue;
      light(model,f,u,4.533,L/5-.255,.886,4,2,cream,'#4b6974');
    }
  });
  board(a,'SIGNAL BOX',4.583,.444,6.623,.848,wine);
  box(bits,x,2.134,F+.457,13.821,.139,1.069,iron);
  frost(model,x,2.273,F+.457,13.809,1.064,.106);
  for(let j=-5;j<=5;j++){
    const X=x+j*1.332;
    box(bits,X,2.143,F+.975,.071,.808,.076,wine);
    bits.limb([X,1.981,F+.103],[X,2.164,F+.916],.107,iron);
  }
  for(const y of [2.572,2.908])box(bits,x,y,F+.975,13.455,.072,.08,cream);
  const peak=hip(a,h,.417,coal,wine);
  semaphore(model,x,peak,z);
  for(const k of sides){
    const X=x+4.898*k;
    box(bits,X,h+.668,z,.174,2.207,.177,coal);
    for(const y of [h+2.063,h+2.563]){
      box(bits,X,y,z,2.313,.129,.141,iron);
      for(const j of [-3,-1,1,3]){
        can(bits,X+.319*j,y+.241,z,.145,.265,cream);
        can(bits,X+.319*j,y+.315,z,.204,.097,insulator);
      }
    }
  }
  return model;
}
