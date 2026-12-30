// Crusher Head. The Redwater nameplate belongs to this four-storey tower.
// Open steel rakers and an enclosed head drive lift the roof silhouette.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,disk,faces,frost,gutters,iron,tin} from './depotFabric.js';
import {wedge} from './millJoinery.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';

const red='#883c2e',rust='#a75835',steel='#525b5c',amber='#c69346',silver='#939a91';
function crusherRoof(a,h){
  const {model,x,z,w,d}=a,{bits:b}=model,S=w/2+.357,R=d/2+.352,H=h+1.089,C=z+1.792;
  valleySheet(model,x,S,z-R,C,h,H,h,steel,rust,red);
  valleySheet(model,x,S,C,z+R,H,h,h,'#6d655b',rust,red);
  box(b,x,H-.044,C,2*S,.176,.352,tin);
  gutters(a,S,R,h,steel);
  box(b,x,H-.662,C,13.56,.918,6.416,iron);
  box(b,x,H+.193,C,13.779,.211,6.752,amber);
  frost(model,x,H+.412,C,13.636,6.571,.17);
  box(b,x,H+.414,C,1.542,2.041,4.934,steel);
  for(const s of sides){
    const X=x+3.468*s,V=z-5.547;
    box(b,X,H+.384,C,5.911,2.021,5.014,rust);
    box(model.panes,X,H+1.012,C+2.539,5.332,1.079,.097,'#4b6668');
    for(let i=-3;i<=3;i++)box(b,X+i*.678,H+.979,C+2.61,.109,1.131,.122,iron);
    for(const j of sides){
      const k=-j*.291;
      // Close each end gable beneath the sloping engine-house cap.
      wedge(b,x+6.284*s,H+2.267,C+j*1.259,.162,2.518,H+2.786,0,k,red);
      slope(b,X,H+2.836,C+j*1.389,6.936,.22,2.778,k,steel);
      frost(model,X,H+2.951,C+j*1.389,6.931,2.738,.186,k);
      box(b,X+j*2.846,H+.416,C+2.545,.24,1.994,.238,amber);
    }
    // Motor intake with offset counterweights alongside the bearing block.
    box(b,X,H+.564,C+2.763,2.754,1.601,.433,steel);
    disk(b,X,H+1.384,C+3.038,1.371,.181,amber);
    disk(b,X,H+1.384,C+3.147,.996,.125,iron);
    disk(b,X,H+1.384,C+3.244,.418,.114,tin);
    const U=x+7.169*s;
    can(b,U,h+1.023,V,2.28,1.432,steel);
    can(b,U,h+2.122,V,1.626,1.412,tin);
    can(b,U,h+2.692,V,1.824,.154,red);
    can(b,U,h+2.883,V,1.537,.151,iron);
    model.vents.push([U,h+2.966,V]);
  }
  box(b,x,H+3.16,C,13.711,.183,.37,red);
}
export function quarryWinch(map,p){
  const a=envelope(p.q),{model}=a,h=10.448;
  faces(map,p,a,h,rust,iron,silver,f=>{
    const {front,L,y,trim,beam,bays,level}=f;
    for(const {u,width,door,glass} of bays)if(!door&&!glass&&width>=2){
      for(const k of sides){
        const U=u+k*(width/2-.224);
        trim(U,y+.031,.126,.248,2.117,.267,iron);
        trim(U,y+.023,.229,.329,.217,.151,red);
      }
      if(width>=4){
        const flip=level%2?1:-1;
        beam([u-flip*1.808,y+.191,.149],[u+flip*1.808,y+1.953,.149],.173,silver);
        if(front)for(let i=-1;i<=1;i++)trim(u+i*.39,y+.069,.08,.101,1.909,.069,red);
      }
    }
    trim(0,y+2.038,.136,L+.301,.164,.334,iron);
    if(level!==3)return;
    for(let j=-3;j<=3;j++)if(!front||Math.abs(j)>1)
      light(model,f,j*L/7,9.167,L/7-.334,.897,4,2,steel,'#4d686e');
    trim(0,10.273,.125,L+.216,.154,.289,amber);
  });
  board(a,'REDWATER',9.006,.52,10,1.237,'#812f20');
  crusherRoof(a,h);
  return model;
}
