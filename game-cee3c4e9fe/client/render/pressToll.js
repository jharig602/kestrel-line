// Toll Office. Each payment grille fills a solid bay. Numbered enamel
// plates and a projecting ticket tray sit below a separate rolling shade.
import {THREE} from './surface.js';
import {sides,box,brass,envelope,slate,slope} from './blackpineJoinery.js';
import {faces,cream,glass,iron,disk,gutters,frost} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
const putty='#bfa47e',merlot='#773527',wine='#542826',steel='#284448',roof='#9a5338';
function lane(model,x,z,width,n){
  const {bits,panes}=model;
  box(bits,x,.147,z+.142,width,1.932,.164,steel);
  box(panes,x,.932,z+.248,width-.29,1.079,.113,glass);
  box(bits,x,.211,z+.255,width-.234,.619,.174,merlot);
  for(const k of sides){
    box(bits,x+k*(width/2-.119),.068,z+.292,.213,2.155,.306,cream);
    box(bits,x+k*(width/2-.116),.121,z+.461,.117,1.998,.073,brass);
    box(bits,x+k*.629,.329,z+.343,.777,.331,.071,putty);
    bits.limb([x+k*.686,.426,z+.323],[x+k*.686,.831,z+.847],.086,wine);
  }
  for(let i=-5;i<=5;i++){
    const h=Math.abs(i)<=1?1.381:.906;
    box(bits,x+i*(width-.421)/11,h,z+.35,.038,2.021-h,.064,brass);
  }
  box(bits,x,1.351,z+.344,width-.19,.064,.089,brass);
  box(bits,x,.832,z+.536,width+.041,.099,.768,cream);
  box(bits,x,.935,z+.547,.64,.067,.476,iron);
  for(const k of sides)box(bits,x+k*.289,.967,z+.552,.066,.14,.483,brass);
  slope(bits,x,2.283,z+.602,width+.361,.114,1.206,-.193,merlot);
  frost(model,x,2.339,z+.602,width+.332,1.193,.119,-.193);
  box(bits,x,2.054,z+1.167,width+.466,.165,.151,wine);
  for(let j=-4;j<=4;j++)box(bits,x+j*width/9,2.082,z+1.251,.114,.091,.045,brass);
  disk(bits,x,2.917,z+.226,1.146,.141,brass);
  disk(bits,x,2.917,z+.314,.976,.083,steel);
  for(let j=0;j<n;j++)box(bits,x+(j-(n-1)/2)*.216,2.648,z+.377,.099,.553,.062,cream);
  for(const k of sides)box(bits,x,2.886+k*.274,z+.372,.218*n+.04,.071,.065,cream);
}
function eyebrow(model,x,z,h){
  const {bits,panes}=model;
  // Flared zinc apron over the projecting glazed fanlight.
  const n=24,apex=1.249,r=2.413;
  const at=a=>[r*Math.cos(a),apex*Math.sin(a)];
  const p=(a,v,t)=>{const [u,y]=at(a);return [x+u,h+y+t,z-v];};
  box(bits,x,h-.136,z-1.03,2*r,.237,2.222,steel);
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
    const [l,u]=at(a),[q,v]=at(b);
    const colour=new THREE.Color(i%2?'#52766d':'#4f7069').toArray();
    const start=panes.p.length;
    box(panes,x+(q+l)/2,h-.081,z-.089,l-q+.002,apex+.119,.139,glass);
    for(let j=start;j<panes.p.length;j+=3)if(panes.p[j+1]>h)
      panes.p[j+1]=h+((panes.p[j]-x)<(q+l)/2?v:u);
    const len=Math.hypot(l-q,v-u);
    bits.quad(p(a,0,0),p(a,2.682,0),p(b,2.682,0),p(b,0,0),[(v-u)/len,(l-q)/len,0],
      [[0,0],[0,1],[1,1],[1,0]],colour);
    bits.limb(p(a,0,0),p(b,0,0),.116,cream);
    if(i%3===0){
      bits.limb(p(a,0,.043),p(a,2.619,.043),.079,steel);
      if(i)bits.limb([x,h+.009,z+.053],p(a,-.056,-.018),.052,brass);
    }
  }
  disk(bits,x,h+.114,z+.072,.449,.163,brass);
  depositGrid(model,34,15,false,(u,v)=>{
    const a=.031+u*(Math.PI-.062);
    return {base:p(Math.PI-a,2.629*(1-v),-.028),depth:.183*Math.sin(a)**.75};
  });
}
export function pressToll(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,h=3.827,span=w/2+.376,run=d/2+.421;
  const {bits}=model;
  faces(map,p,scene,h,putty,wine,steel,({trim,bays,L,front})=>{
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&Math.abs(u)>4)lane(model,x+u,z+d/2,width-.352,u<0?1:2);
      else{
        for(let j=0;j<6;j++)trim(u,.235+j*.274,.102,width-.118,.253,.117,j%2?putty:cream);
        for(const k of sides)trim(u+k*(width/2-.089),.094,.131,.164,1.821,.137,merlot);
      }
    }
    trim(0,2.031,.104,L,.174,.171,steel);
    trim(0,3.533,.136,L+.238,.236,.271,wine);
    for(let i=0;i<L;i++)trim(i+.5-L/2,3.379,.194,.212,.187,.201,cream);
  });
  const F=z+d/2;
  // Ticket rates board on the stonework left of the actual entrance.
  box(bits,x-1.5,.369,F+.173,1.982,1.419,.149,steel);
  box(bits,x-1.5,.458,F+.274,1.817,1.238,.092,cream);
  for(let j=0;j<6;j++){
    box(bits,x-1.754,.602+j*.161,F+.33,1.021,.054,.031,j%2?steel:merlot);
    box(bits,x-.892,.602+j*.161,F+.33,.256,.054,.031,wine);
  }
  const pitch=.494;
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:true,tint:new THREE.Color(roof).toArray()});
  depositGrid(model,54,34,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run;
    return {base:[x+a,h+pitch*Math.min(span-Math.abs(a),run-Math.abs(b))-.019,z+b],depth:.228+.042*Math.cos(a*2.5+b*3)};
  });
  const ridge=h+pitch*run;
  for(const k of sides){
    box(bits,x+k*(span-.123),h-.127,z,.26,.137,2*run,wine);
    for(const s of sides)bits.limb([x+k*span,h+.035,z+s*run],[x+k*(span-run),ridge+.058,z],.162,merlot);
  }
  box(bits,x,ridge-.049,z,2*(span-run)+.244,.176,.216,merlot);
  eyebrow(model,x+.561,F-.245,h+.448);
  gutters(scene,span,run,h,steel);
  return model;
}
