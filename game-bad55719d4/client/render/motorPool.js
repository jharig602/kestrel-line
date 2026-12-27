import {THREE,matrixAt} from './surface.js';
const rubber='#232629',iron='#454946',rim='#a7a69b',glass='#243e4b',light='#d6d0b6';
const wheel=new THREE.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2);
const cross=wheel.clone().rotateY(Math.PI/2);
export function motorPool(b,box,X,Z,turn,type,paint){
 const round=(u,h,v,r,d,c)=>b.add(turn?cross:wheel,turn?matrixAt(X+v,h,Z+u,d,r,r):matrixAt(X+u,h,Z+v,r,r,d),c,.15);
 const tracked=type==='snowcat',bus=type==='bus',car=type==='car',wagon=type==='wagon';
 const half=car?3.08:3.39,width=car?1.15:1.29;
 box(0,.34,0,half*2-.25,.32,1.94,rubber);
 for(const s of [-1,1]){
  if(tracked){
   box(0,.04,s*1.1,5.78,.77,.7,rubber);
   for(let j=-6;j<=6;j++)box(j*.46,.78,s*1.1,.21,.09,.73,iron);
   for(let j=-2;j<=2;j++)round(j*1.14,.4,s*1.45,.62,.06,'#7e6c4f');
  }else for(const u of (wagon?[-2.55,-1.65,1.65,2.55]:car?[-2,2]:bus?[-2.13,2.17]:[-2.35,-1.23,2.21])){
   const r=car?.82:wagon?.74:1.04;
   round(u,r/2,s*width,r,.34,rubber);
   round(u,r/2,s*(width+.17),r*.62,.05,rim);
   round(u,r/2,s*(width+.21),r*.3,.06,iron);
  }
 }
 if(wagon){
  box(0,.61,0,6.8,.2,2.86,iron);box(0,.81,0,6.64,1.48,2.71,paint);
  box(0,2.28,0,6.85,.11,2.84,iron);
  for(let j=-3;j<=3;j++)box(j,.81,0,.12,1.48,2.83,iron);
  for(let j=-4;j<=4;j++)box(j*.7,2.39,0,.08,.04,2.77,'#75766e');
  for(const s of [-1,1])box(1.56,1.48,s*1.37,.62,.41,.04,light);
  return;
 }
 const base=tracked?.88:.55,belt=car?1.13:tracked?1.51:1.38;
 box(0,base,0,half*2,belt-base,width*2,paint);
 const cx=bus?0:car?-.22:tracked?1.03:2.06;
 const span=bus?6.48:car?3.54:tracked?2.83:2.44,high=car?.73:bus?1.12:.94;
 box(cx,belt,0,span,high,width*2-.23,glass);
 box(cx,belt+high,0,span-(car?.62:.07),.15,width*2-.15,car?paint:light);
 for(const s of [-1,1]){
  for(let j=0;j<=(bus?6:2);j++){
   const u=cx-span*.5+.08+j*(span-.16)/(bus?6:2);
   box(u,belt,s*(width-.105),.1,high,.1,paint);
  }
  box(0,belt-.18,s*width,half*2-.05,.09,.036,bus||tracked?light:iron);
  box(cx-.22,belt-.32,s*width,.3,.06,.05,light);
  box(cx+span*.45,belt+.23,s*(width+.08),.21,.14,.24,rubber);
  box(s*half,base,0,.15,.21,width*2+.09,iron);
  for(const t of [-1,1])box(s*half,base+.28,t*(width-.3),.09,.18,.42,s>0?'#ffe5a3':'#c74832');
 }
 box(half,base+.25,0,.11,.25,1.13,rubber);
 box(half+.065,base+.34,0,.04,.055,1.08,rim);
 if(car){
  for(const s of [-1,1]){
   box(cx+s*1.51,belt+.52,0,.37,.16,width*2-.18,'#45616a');
   box(cx+s*1.18,belt+.88,0,.07,.04,1.84,iron);
  }
 }else if(bus){
  for(const u of [-1.89,1.89]){
   box(u,2.65,0,1.13,.12,1.43,'#8c958d');
   for(let j=-2;j<=2;j++)box(u+j*.17,2.77,0,.076,.025,1.15,iron);
  }
 }else if(tracked){
  box(-1.85,belt,0,2.52,.28,2.15,iron);
  for(let j=-3;j<=3;j++)box(-1.85+j*.31,belt+.28,0,.13,.08,1.83,'#80837c');
  box(cx,2.6,0,.3,.13,1.68,'#ee972d');
  box(3.14,.06,0,.38,.84,2.96,'#a04b24');box(3.14,.06,0,.44,.14,3,rubber);
 }else{
  box(-1.25,belt,0,4.01,1.06,2.49,'#57644d');
  box(-1.25,belt+1.06,0,4.01,.22,2.24,'#687357');
  for(const u of [-2.91,-1.27,.39]){
   box(u,belt,0,.095,1.12,2.53,'#3a4739');
   box(u,belt+1.28,0,.095,.03,2.29,'#3a4739');
  }
  box(.89,belt,-1.17,.15,1.42,.15,rubber);
 }
}
