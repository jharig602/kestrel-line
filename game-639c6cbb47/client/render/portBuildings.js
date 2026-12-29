import {harborHold} from './harborHold.js';
import {harborLuggage} from './harborLuggage.js';
import {harborNet} from './harborNet.js';
import {harborInfirmary} from './harborInfirmary.js';
import {harborMail} from './harborMail.js';
import {basinDiesel} from './basinDiesel.js';
import {basinDispatch} from './basinDispatch.js';
import {basinSpirits} from './basinSpirits.js';
import {basinHall} from './basinHall.js';
import {basinMarine} from './basinMarine.js';
import {basinFoundry} from './basinFoundry.js';
import {engineShed} from './pierShed.js';
import {wheelhouse} from './pierBridge.js';
import {bondStore,railAid} from './pierService.js';
import {fishMarket,hullLoft} from './pierWorks.js';
import {shopfront} from "./quayside.js";
import {Builder,THREE,matrixAt} from './surface.js';
import {plating} from './dockNine.js';
import {cordonHouse} from './cordonArt.js';
import {MAT} from '../../shared/sim/materials.js';
const signs=[-1,1],dark='#242a2d',steel='#767f82',white='#e6decc',stone='#ba9b7b',copper='#a74f2e',glass='#1d3640',blue='#3f6578',gold='#e9a72f';
const pipe=new THREE.CylinderGeometry(.5,.5,1,24);
export function portBuilding(map,section){
 if(section.q.id==='hold')return harborHold(map,section);
 if(section.q.id==='luggage')return harborLuggage(map,section);
 if(section.q.id==='net')return harborNet(map,section);
 if(section.q.id==='netaid')return harborInfirmary(map,section);
 if(section.q.id==='parcels')return harborMail(map,section);
 if(section.q.id==='diesel')return basinDiesel(map,section);
 if(section.q.id==='dispatch')return basinDispatch(map,section);
 if(section.q.id==='distillery')return basinSpirits(map,section);
 if(section.q.id==='dockers')return basinHall(map,section);
 if(section.q.id==='engine')return basinMarine(map,section);
 if(section.q.id==='foundry')return basinFoundry(map,section);
 if(section.q.id==='depot')return engineShed(map,section);
 if(section.q.id==='bridge')return wheelhouse(map,section);
 if(section.q.id==='bond')return bondStore(map,section);
 if(section.q.id==='clinic')return railAid(map,section);
 if(section.q.id==='auction')return fishMarket(map,section);
 if(section.q.id==='boatyard')return hullLoft(map,section);
 const {q,count}=section,{x0,y0,x1,y1,id}=q,W=x1-x0+1,D=y1-y0+1,x=x0+W/2,z=y0+D/2;
 const skin=new Builder(),bits=new Builder(),facade=new Builder(),panes=new Builder(),b=bits;
 const result={skin,bits,facade,panes,vents:[],steel:true};
 const cylinder=(x,h,z,r,d,col)=>b.add(pipe,matrixAt(x,h+d/2,z,r,d,r),col);
 if(['bridge','engine','hold'].includes(id)){
  const cabin=id==='bridge',H=cabin?6.88:4.56,red='#93412d';
  const paint=cabin?white:red;
  for(const s of signs){
   for(const flip of [true,false]){
    const length=flip?D:W;
    const at=(u,y,o,w,h,d,col,B=b)=>B.box(x+(flip?s*(W/2+o):u),y,z+(flip?u:s*(D/2+o)),flip?d:w,h,flip?w:d,col);
    at(0,1.94,-.06,length+.2,H-1.94,.39,paint);
    for(let k=0;k<length;k++){
     const u=k+.5-length/2;
     const m=map.grid.cells[(flip?y0+k:s>0?y1:y0)*map.w+(flip?s>0?x1:x0:x0+k)];
     if(m!==MAT.OPEN)at(u,0,.044,1.003,1.96,.25,cabin?'#c3c4bb':red);
     else at(u,1.93,.11,1,.18,.36,gold);
     if(k%2===1)at(u,2.46,.18,.85,.65,.1,glass,panes);
     if(cabin){
      at(u,4.92,.19,.91,1.29,.14,glass,panes);
      at(u,6.24,.36,1,.12,.61,white);
     }
    }
    at(0,3.64,.12,length+.9,.19,.86,cabin?white:dark);
    at(0,H-.31,.22,length+.53,.25,.48,cabin?'#b83f2b':dark);
    if(flip)for(let k=-5;k<=5;k+=2)at(k,H-.1,.39,.07,1,.09,steel);
    if(flip)at(0,H+.81,.39,D,.084,.1,white);
   }
  }
  (cabin?skin:b).box(x,H-.12,z,W+.7,.2,D+.74,cabin?white:'#6a3223');
  if(!cabin){
   for(const s of signs){
    skin.box(x+s*3.35,H+.12,z,6.57,.42,D-1.71,'#aa4e30');
    for(let j=-4;j<5;j++)b.box(x+s*3.35,H+.54,z+j,6.51,.089,.13,'#803c29');
    for(let i=-2;i<=2;i++)b.box(x+s*7.62,H+.12,z+i*2,.58,.29,.58,gold);
   }
  }else{
   b.box(x,H,z,7.41,.82,4.2,white);
   cylinder(x,H+.83,z,.24,6.72,white);
   for(let j=0;j<3;j++)b.box(x,H+3+j*1.4,z,6-j,.16,.26,white);
   for(const s of signs){
    b.limb([x+s*4,H,z+3],[x,H+6,z],.048,dark);
    cylinder(x+s*5.7,H,z-2,1.98,3.44,'#b3311f');
    cylinder(x+s*5.7,H+3.44,z-2,2.09,.9,dark);
    cylinder(x+s*5.7,H+4.35,z-2,1.52,.041,'#101415');
    cylinder(x+s*2,H+.81,z,.08,3.81,steel);
   }
   b.box(x,H+7.46,z,.42,.26,.45,gold);
  }
  return result;
 }
 const foundry=id==='foundry',depot=id==='depot',bond=id==='bond',fish=id==='auction',cold=id==='netaid',office=id==='dispatch';
 if(!['foundry','depot','bond','auction','netaid','parts','diesel','sorting','boatyard','distillery','dispatch','pilot','union','clinic','switchman'].includes(id))return cordonHouse(map,section);
 const brick=foundry||depot||office||['parts','boatyard','switchman','diesel','distillery'].includes(id);
 const h=depot?8.1:foundry?7.2:cold?8.4:office?6.67:count*2.25+(fish||bond?3.36:2.04);
 shopfront(map,q,b,h,!fish);
 const wall=brick?(office?'#ab5538':foundry?'#9a492e':'#8d432e'):cold?'#cec8b9':fish?'#7b9fb0':'#c1af90';
 const trim=brick?stone:cold?white:blue;
 for(const s of signs)for(const flip of [true,false]){
  const len=flip?D:W;
  const at=(u,y,o,w,H,d,c,B=b)=>B.box(x+(flip?s*(W/2+o):u),y,z+(flip?u:s*(D/2+o)),flip?d:w,H,flip?w:d,c);
  const face=brick?facade:b;
  for(let j=0;j<len;j++){
   const u=j+.5-len/2;
   const m=map.grid.cells[(flip?y0+j:s<0?y0:y1)*map.w+(flip?s<0?x0:x1:x0+j)];
   if(m===MAT.OPEN){at(u,2,.26,1,.22,.96,trim);continue}
   if(m!==MAT.GLASS)at(u,0,.03,1.003,2.01,.21,wall,face);
   at(u,0,.137,1.005,.53,.17,'#68615b');
  }
  at(0,1.95,-.053,len+.21,h-1.92,.31,wall,face);
  at(0,h-.32,.08,len+.37,.24,.57,trim);
  const n=depot&&!flip?3:Math.max(2,Math.round(len/(office?3.12:4.73)));
  for(let j=0;j<=n;j++){
   const u=(j/n-.5)*len;
   at(u,0,.155,.37,h,.38,brick?'#713420':trim);
   at(u,.17,.2,.65,.68,.61,trim);
   if(j===n||cold)continue;
   const v=u+len/(2*n);
   if(depot&&!flip){
     const bay=9.24;
     at(v,2,.21,bay,4.32,.34,dark);
     for(const a of signs){
      at(v+a*bay/2,0,.26,.5,6.46,.54,stone);
      for(let m=0;m<6;m++)at(v+a*bay/2,.4+m*.38,.59,.42,.37,.09,m%2?gold:dark);
     }
     for(let m=0;m<17;m++){
      const u=(m-8)*.54,Y=6.26+1.04*Math.sqrt(1-(u/4.67)**2);
      at(v+u,6.24,.24,.56,Y-6.21,.28,dark);
      at(v+u,Y,.26,.59,.34,.33,stone);
     }
     at(v,6.47,.48,.91,.81,.08,gold);
    }else{
     const w=office?1.45:len/n*.66,H=h-2.97;
     at(v,2.31,.16,w+.32,H+.31,.14,trim);
     at(v,2.45,.26,w,H,.09,glass,panes);
     for(let i=1;i<4;i++)at(v+w*(i/4-.5),2.43,.33,.074,H,.093,steel);
     for(let i=1;i<H;i++)at(v,2.45+i,.32,w,.067,.091,steel);
     at(v,2.21,.29,w+.55,.14,.62,trim);
    }
  }
  if((bond||fish||office)&&!flip&&s>0){
    at(0,2.41,1.41,office?7.41:len+.4,.23,3.21,office?dark:blue);
    for(const t of signs)at(t*(office?3:len/2-.41),0,2.65,.17,2.41,.19,trim);
  }
 }
 if(cold){
  skin.box(x,h,z,W,.24,D,'#a4adae');
  for(let j=-1;j<=1;j++){
   b.box(x+j*4,h,z,3.52,1.26,3.7,white);
   cylinder(x+j*4,h+1.26,z,2.86,.14,dark);cylinder(x+j*4,h+1.43,z,.57,.29,steel);
   for(let k=0;k<6;k++)b.box(x+j*4,h+1.46,z,2.72,.06,.085,steel,k*.524);
  }
 }else{
  const n=foundry?7:depot?3:office?4:W>20?2:1,L=W/n,peak=depot?4.1:foundry?2.94:office?3.1:2;
  result.steel=!office;
  for(let i=0;i<n;i++){
   const C=x0+L*(i+.5),A=C-L*.5,B=C+L*.5,R=foundry?B-.81:C,F=z+D/2+.48,N=z-D/2-.48;
   for(const t of [N,F]){
    plating(facade,[A,h,t],[B,h,t],[R,h+peak,t],[R,h+peak,t],wall);
    for(const u of [A,B])b.limb([u,h,t],[R,h+peak,t],.22,trim);
   }
   for(const u of [A,B]){
    const color=office?'#bf5129':foundry&&u===B?'#809396':depot?'#494c51':fish?'#5f7e89':'#62696d';
    plating(skin,[u,h,N],[u,h,F],[R,h+peak,F],[R,h+peak,N],color);
    if(foundry||depot)for(let k=1;k<8;k++)b.limb([u,h,N+k*(F-N)/8],[R,h+peak,N+k*(F-N)/8],.091,steel);
   }
   b.box(R,h+peak-.069,z,.27,.19,D+1.06,steel);
   if(depot){
    b.box(C,h+peak-.54,z,2.22,.81,D*.66,glass);
    b.box(C,h+peak+.26,z,2.41,.16,D*.68,steel);
    for(let j=-4;j<=4;j++)b.box(C,h+peak-.48,z+j*2,2.28,.78,.113,steel);
   }
  }
 }
 if(foundry){
  const X=x-13,Z=z+5;
  for(let k=0;k<18;k++){
   const diam=4.55-.123*k;
   cylinder(X,h+k*1.54,Z,diam,1.55,k%3===0?'#924021':'#a7522d');
   cylinder(X,h+k*1.54,Z,diam+.099,.12,dark);
  }
  cylinder(X,h+27.71,Z,2.73,.48,stone);cylinder(X,h+28.2,Z,2.06,.041,dark);
 }
 return result;
}
