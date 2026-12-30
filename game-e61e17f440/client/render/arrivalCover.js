import {THREE,matrixAt} from './surface.js';
import {coachwork} from './coachwork.js';

const wheel=new THREE.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2);
const post=new THREE.CylinderGeometry(.5,.5,1,16);
const rock=new THREE.DodecahedronGeometry(.5);
const sides=[-1,1],iron='#353c3c',rubber='#202426',steel='#858e8b',ivory='#d9d3ba',
 rust='#91482e',gold='#dba337',red='#b73c2a',glass='#233c46',oak='#70513a',brass='#b78345';
const paint={medic:ivory,tram:'#347465',trailer:'#909c86',van:'#627987',shuttle:'#8b3b2e',cat:'#c3542d',loader:gold,carrier:'#7d6251',skidder:'#c78127',aid:'#e5d9c2'};
const stone={granite:'#63686b',ice:'#92adb8',roots:'#71553c',berm:'#8b6045',rib:'#534f49',cairn:'#80766a'};
const masonry=['blocks','garden','pier','abutment','statue','weight','kiln','bell','pulley','anchor','planter'];

// Local long axis is u. Turn the complete assembly into its authored
// rectangle, including tyres, signs, winding drums and detail normals.
export function coverModel(b,q){
 const {x,y,w,h,kind:k}=q,X=x+w/2,Z=y+h/2,turn=h>w,L=Math.max(w,h),D=Math.min(w,h);
 if(k==='tow')return coachwork(b,{...q,turn,rev:false});
 const pt=(u,a,v)=>[X+(turn?-v:u),a,Z+(turn?u:v)];
 const box=(u,a,v,l,t,d,c)=>b.box(...pt(u,a,v),l,t,d,c,turn?-Math.PI/2:0);
 const shape=(g,u,a,v,l,t,d,c)=>b.add(g,matrixAt(...pt(u,a,v),l,t,d,turn?-Math.PI/2:0),c,.28);
 const rod=(p,r,t,c)=>b.limb(pt(...p),pt(...r),t,c);
 function drum(u,a,r,c){
  shape(wheel,u,a,0,r*.83,r*.83,D-.18,c);
  for(const s of sides){
   shape(wheel,u,a,s*(D/2-.112),r,r,.114,iron);
   shape(wheel,u,a,s*(D/2-.052),r*.81,r*.81,.042,c);
   shape(wheel,u,a,s*(D/2-.029),r*.33,r*.33,.052,steel);
  }
 }
 if(stone[k]){
  const c=stone[k];
  for(let j=0;j<L;j++){
   const u=j-(L-1)/2,H=1.84+.29*Math.sin(j*3.6+x);
   box(u,0,0,.99,H-.49,D-.06,c);
   shape(rock,u,H-.47,0,1.04,1.22,D,c);
   for(const s of sides)shape(rock,u+.09,.42,s*D*.3,.83,1.14,D*.39,k==='ice'?'#c6d7da':c);
  }
  if(k==='roots'){
   for(let i=-3;i<=3;i++)rod([0,1.5,0],[i*.43,2.23+.46*Math.sin(i),.28*Math.cos(i)],.17,'#493627');
   for(const s of sides)rod([-L*.46,.14,s*.36],[.25,2.16,s*.32],.19,oak);
  }
  if(k==='cairn'){
   box(0,1.38,0,.25,1.75,.25,oak);
   box(0,2.25,0,.34,.77,.33,red);box(0,2.42,0,.35,.22,.34,ivory);
  }
  return;
 }
 if(paint[k]){
  const c=paint[k],work=['loader','cat','skidder','carrier'].includes(k),med=['aid','medic'].includes(k);
  box(0,.19,0,L-.09,.44,D-.31,iron);
  for(const a of sides)for(const s of sides){
   const u=a*(L*.5-.81),r=work?1.12:.8;
   shape(wheel,u,r/2,s*.79,r,r,.38,rubber);
   shape(wheel,u,r/2,s*.97,.57*r,.57*r,.05,steel);
   shape(wheel,u,r/2,s*.98,.34*r,.34*r,.035,iron);
  }
  box(0,.64,0,L-.19,.72,D-.22,c);
  const len=work?L*.48:L-.39,u=work?.21*L:0;
  box(u,1.35,0,len,.87,D-.26,work?glass:c);
  box(u,2.22,0,len+.08,.11,D-.16,work?gold:ivory);
  for(const s of sides){
   box(0,1.11,s*.897,L-.24,.16,.035,med?red:work?iron:ivory);
   box(u+s*(len/2-.01),1.42,0,.036,.68,1.57,glass);
   for(let j=0;j<(work?1:med||k==='van'?1:4);j++)
    box(work?u:u+len/2-.57-j*1.09,1.44,.883*s,work?len-.28:.88,.62,.041,glass);
   for(const t of sides)box(t*(L/2-.083),.81,.62*s,.057,.17,.36,t===1?ivory:red);
   if(med)for(const [a,d] of [[.19,.67],[.67,.19]])box(-.76,1.74-d/2,s*.888,a,d,.04,red);
   if(work)for(let j=0;j<6;j++)box(-1.27+j*.13,.78,s*.917,.052,.42,.032,rubber);
  }
  if(med)for(const s of sides)box(.86,2.34,.44*s,.3,.16,.57,s>0?red:'#2d7abd');
  if(k==='van')shape(wheel,0,2.49,0,.46,.46,.32,iron);
  if(k==='cat')for(const s of sides)box(0,.06,.8*s,L-.6,.42,.38,rubber);
  if(k==='carrier')drum(-1.07,1.72,1.39,steel);
  if(k==='tram')for(const s of sides)rod([-1,2.33,s*.34],[.43,3.09,s*.34],.064,iron);
  return;
 }
 if(masonry.includes(k)){
  const dark=k==='kiln'||k==='garden',c=dark?'#815341':'#827e73',n=Math.ceil(L/1.3);
  box(0,0,0,L-.03,.22,D-.03,iron);
  for(let i=0;i<4;i++)for(let j=0;j<n;j++){
   const t=L/n;
   box(t*(j-(n-1)/2),.22+i*.39,0,t-.014,.38,D-.066,(i+j)%3?c:dark?'#704735':'#938d80');
  }
  box(0,1.78,0,L-.02,.14,D-.02,dark?'#ad906f':'#aca695');
  if(k==='garden'||k==='pier')for(const s of sides)box(s*(L/2-.24),0,0,.47,2.21,D,oak);
  if(k==='kiln')shape(post,0,2.26,0,1.19,.7,1.19,'#483d36');
  if(k==='bell'){
   for(const s of sides)box(s*.98,1.92,0,.32,1.48,.41,oak);
   box(0,3.4,0,2.49,.26,.51,oak);
   shape(post,0,2.81,0,.92,.91,.92,brass);
   shape(post,0,2.36,0,1.16,.14,1.16,brass);
  }
  if(k==='statue'){
   shape(post,0,2.08,0,1.37,.32,1.37,iron);
   shape(rock,0,2.62,0,1.15,.95,.81,'#436259');
   shape(rock,0,3.21,0,.64,.79,.68,'#507167');
  }
  if(k==='pulley')drum(0,2.05,1.61,red);
  if(k==='anchor')for(const s of sides)shape(post,s*.78,2.31,0,.48,.83,.48,steel);
  if(k==='planter')for(let j=-1;j<=1;j++)shape(rock,j,2.02,0,.98,.86,1.32,'#425943');
  return;
 }
 if(k==='logs'||k==='pipe'){
  box(0,0,0,L-.06,.42,D-.06,oak);
  const along=new THREE.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2);
  const n=D*2;
  for(let j=0;j<3;j++)for(let i=0;i<n;i++)
   shape(along,0,.66+.48*j,(i-(n-1)/2)*.49,L-.08,.48,.48,k==='pipe'?rust:(i+j)%2?oak:'#956c47');
  for(const s of sides)box(s*L*.31,.07,0,.085,1.79,D-.015,iron);
  along.dispose();return;
 }
 // Sealed plant cabinets, cast housings and exposed winches.
 const c=({rescue:red,gauge:'#537a82',switch:gold,skip:rust,bucket:gold,hood:'#4e746c',
  jig:'#347185',toll:'#377369',wagon:rust,rig:gold,shelter:oak,winding:brass,tail:'#556757',
  dinghy:'#d3652f',kiosk:'#866046',hopper:'#617147',motor:'#426770'})[k]||'#5a6d70';
 box(0,0,0,L-.04,.26,D-.04,iron);
 box(0,.26,0,L-.14,1.48,D-.16,c);
 box(0,1.74,0,L-.04,.12,D-.07,steel);
 for(const s of sides){
  const v=s*(D/2-.068);
  for(let j=0;j<L;j++){
   const u=j-(L-1)/2;
   box(u,.34,v,.91,1.28,.034,c);
   for(let i=0;i<4;i++)box(u,1.24+i*.071,v+s*.023,.59,.029,.027,iron);
   box(u+.32,.74,v+s*.022,.048,.24,.043,steel);
  }
  box(0,.45,v+s*.021,L-.24,.087,.032,k==='rescue'?ivory:gold);
 }
 if(['winch','reel','pump','winding','axle','drum','motor'].includes(k)){
  drum(-.34,1.31,1.83,k==='axle'?rubber:k==='winding'?brass:rust);
  box(L/2-.39,1.86,0,.4,.37,D-.27,iron);
 }else if(k==='gauge'||k==='switch'||k==='vault'){
  for(const s of sides){
   box(0,1,s*(D/2-.03),.65,.46,.046,glass);
   for(let j=-2;j<=2;j++)box(j*.106,1.11,s*(D/2-.005),.043,j===0?.24:.13,.009,ivory);
  }
 }else if(['kiosk','rescue','toll'].includes(k)){
  box(0,1.87,0,L-.35,.77,D-.39,glass);
  box(0,2.64,0,L,.17,D,c);
  for(const s of sides)box(s*(L/2-.23),1.87,0,.17,.79,D-.31,ivory);
 }else if(k==='tail'||k==='jig'||k==='rig'){
  for(const s of sides)rod([-L*.4,1.79,s*.36],[L*.3,3.25,s*.36],.21,c);
  box(L*.28,1.79,0,.29,1.64,.97,c);
 }else if(k==='hopper'||k==='skip'||k==='bucket'||k==='dinghy'){
  for(const s of sides){
   box(0,1.87,s*.79,L-.17,.39,.18,c);
   box(s*(L/2-.18),1.87,0,.19,.39,1.76,iron);
  }
  box(0,1.87,0,L-.46,.07,1.44,iron);
 }else if(k==='hood'||k==='wagon')for(let i=-2;i<=2;i++)box(i*.8,1.86,0,.117,.19,D-.21,iron);
}
