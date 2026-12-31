import {guestWritingDesk,hotelReception} from './hotelDesks.js';
import {THREE,matrixAt} from './surface.js';
const round=new THREE.CylinderGeometry(.5,.5,1,16),spool=round.clone().rotateX(Math.PI/2),pipe=round.clone().rotateZ(Math.PI/2);
const trout=new THREE.SphereGeometry(.5,8,5);
const brass='#b6824a',oak='#795139',maple='#b58754',iron='#333c40',tin='#98a29e',ivory='#ede3c8',teal='#376663',
 mint='#a6c8bb',blue='#365d77',red='#9f4031',gold='#d19b42',ink='#18292d',linen='#e0d8c2';
const stains=[red,teal,blue,gold,'#874f50',maple],pair=[-1,1];
const tone=c=>c===oak||c===maple?37:c===tin?12:c===iron?17:c===ivory?13:22;

// Long axis in local metres. The display side faces the aisle. Each
// assembly is built as one batch so details receive the same light.
export function roomModel(b,f){
 const detailed=f.refined||f.standalone!==undefined;
 const {model:k,x,y,w,h}=f,turn=h>w,L=Math.max(w,h),D=Math.min(w,h),X=x+w/2,Z=y+h/2;
 const stain=stains[(x+3*y)%stains.length];
 const A=L/2,B=D/2;
 const angle=turn?-Math.PI/2:0;
 const pt=(u,a,v)=>turn?[X-v,a,Z+u]:[X+u,a,Z+v];
 const box=(u,a,v,l,t,d,c,finish=tone(c))=>{
  const start=b.uv.length;
  b.box(...pt(u,a,v),l,t,d,c,angle,.22);
  b.finish(start,finish);
 };
 const shape=(g,u,a,v,l,t,d,c,finish)=>{
  const start=b.uv.length;
  b.add(g,matrixAt(...pt(u,a,v),l,t,d,angle),c,.25);
  if(finish!==undefined)b.finish(start,finish);
 };
 const can=(u,a,v,d,t,c)=>shape(round,u,a+t/2,v,d,t,d,c);
 const rod=(u,a,v,j,h,z,t,c)=>b.limb(pt(u,a,v),pt(j,h,z),t,c);
 const panel=(u,a,v,l,t,c)=>box(u,a,v,l,t,.035,c);
 function legs(top,c=oak){
  for(const p of pair)for(const s of pair)box(p*(A-.16),0,s*(B-.15),.078,top,.084,c);
  box(0,top-.09,0,L-.12,.09,D-.1,c);
 }
 function cabinet(c,top=ivory){
  box(0,0,0,L-.21,.13,D-.19,iron);
  box(0,.12,0,L-.12,.76,D-.14,c);
  for(let i=0;i<L;i++){
   const u=i-A+.5;
   panel(u,.18,B-.061,.86,.6,c);
   box(u,.69,B-.028,.29,.039,.04,top===tin?iron:tin);
  }
  box(0,.88,0,L-.045,.079,D-.044,top);
 }
 function screen(u,a,v){
  box(u,a,v,.42,.04,.24,iron);box(u,a,v,.063,.27,.067,iron);
  panel(u,a+.14,v,.64,.43,ink);panel(u,a+.17,v+.019,.575,.36,'#46787a');
  for(let j=0;j<4;j++)panel(u-.07,a+.22+j*.07,v+.04,.27+.06*(j%2),.014,mint);
  box(u,a,v+.21,.48,.039,.14,iron);
 }
 function bottle(u,a,v,c,t=.22){
  can(u,a,v,.116,t,c);can(u,a+t,v,.084,.048,ivory);
  can(u,a+t*.3,v,.119,t*.38,linen);
 }
 function tap(u,a,v){
  box(u,a,v,.69,.025,.55,tin);box(u,a+.025,v,.55,.018,.41,ink);
  box(u,a+.043,v,.46,.012,.32,'#607a7c');
  can(u,a,v-.29,.044,.29,tin);box(u,a+.26,v-.18,.039,.04,.24,tin);
 }
 function sofa(wide,c){
  if(detailed)box(0,0,0,wide-.12,.39,D-.14,oak);else box(0,.06,0,wide-.12,.33,D-.14,oak);
  box(0,.26,-B+.17,wide-.14,.66,.23,c,15);
  for(const s of pair)box(s*(wide/2-.135),.19,0,.17,.49,D-.1,c,15);
  for(let j=0;j<wide;j++){
   const u=(j-(wide-1)/2)*(wide-.47)/wide;
   box(u,.37,.09,(wide-.5)/wide,.16,D-.34,c,15);
   box(u,.52,-B+.32,(wide-.49)/wide,.34,.16,c,15);
  }
 }
 // Specialist stations use the same local axes and finishes as the room kit.
 if(k==='curtain'){
  box(0,0,0,L-.08,.17,.54,iron);
  for(const s of pair)can(s*(A-.1),.17,0,.05,1.4,tin);
  box(0,1.55,0,L-.12,.06,.062,tin);
  for(let j=0;j<12;j++){
   const u=(j-5.5)*(L-.26)/12,v=j%2?.046:-.046;
   box(u,.25,v,(L-.22)/12,1.29,.1,j%2?mint:'#7fa99c',31);
   box(u,1.33,v+.052,(L-.26)/12,.077,.012,ivory);
  }
  return;
 }
 if(k==='pigeon'||k==='bottles'){
  const wine=k==='bottles';
  if(!wine){
   // The tied bundle and waxed packet are readable from either aisle.
   box(-.35,1.825,0,.77,.187,.51,maple);
   box(-.35,2.012,0,.045,.012,.518,linen);
   box(-.35,2.012,0,.78,.009,.046,linen);
   box(-.18,2.012,.12,.193,.006,.121,ivory);
   box(.4,1.825,.06,.49,.082,.31,linen);can(.4,1.907,.06,.084,.017,red);
  }
  box(0,0,-.41,L-.08,1.82,.09,oak);
  for(let j=0;j<=4;j++)box(0,j*.44,0,L-.06,.065,.91,maple);
  for(let i=0;i<=L*2;i++){
   const u=(i-L)*.47;
   box(u,0,0,.043,1.8,.88,oak);
   if(i<L*2)for(let j=0;j<4;j++){
    if((i+j*3+x)%7===0)continue;
    if(wine){
     bottle(u+.14,.065+j*.44,.15,teal,.32);
     bottle(u+.3,.065+j*.44,.19,i%2?red:iron,.3);
    }else{
     box(u+.23,.065+j*.44,.16,.386,.057+((i+j)%4)*.056,.49,j%2?ivory:maple);
     panel(u+.23,.007+j*.44,.456,.15,.043,ivory);
    }
   }
  }
  return;
 }
 if(k==='diagram'){
  for(const s of pair)box(s*(A-.18),0,0,.087,1.9,.14,tin);
  panel(0,.6,.085,L-.08,1.34,oak);panel(0,.657,.122,L-.18,1.22,ink);
  for(const s of pair){
   panel(0,1.23+s*.237,.15,L-.32,.033,ivory);
   rod(-.49,1.23+s*.235,.153,.04,1.23,.153,.03,gold);
   for(let i=-3;i<=3;i++)panel(i*(L-.65)/7,1.31+s*.235,.152,.078,.052,i===s?red:mint);
  }
  return;
 }
 if(['chart','sorting','slab','mould','seedling'].includes(k)){
  legs(.85,k==='slab'?tin:oak);
  const sand=k==='mould',fish=k==='slab';
  box(0,.85,0,L-.185,.042,D-.16,sand?oak:fish?tin:k==='seedling'?ink:ivory);
  for(const s of pair)box(0,.85,s*(B-.09),L-.125,.086,.06,fish?tin:maple);
  if(k==='chart'){
   for(let i=-2;i<=2;i++)box(i*.32,.894,0,.009,.004,.71,tin);
   for(let i=-3;i<=3;i++){
    const u=i*(L-.54)/8;
    box(u,.9,.18*Math.sin(i),.31,.012,.27,'#89aaa7');
    can(u,.916,-.18*Math.cos(i),.044,.046,red);
   }
   shape(pipe,0,.965,-.32,L-.28,.13,.13,linen);
  }else for(let i=0;i<L;i++){
   const u=i-A+.5;
   if(sand){
    can(u,.89,0,.76,.043,ink);can(u,.933,0,.55,.031,brass);can(u,.964,0,.41,.015,iron);
   }else if(fish){
    for(const s of pair){
     const c=s===1?'#7b9893':'#5d7385',v=s*.18;
     shape(trout,u-.04,.961,v,.62,.146,.216,c);
     for(const side of pair)rod(u+.19,.951,v,u+.371,.951,v+side*.104,.051,c);
     rod(u-.117,1.005,v-.04,u+.153,1.005,v-.04,.033,ivory);
     can(u-.236,1.009,v,.043,.015,ink);
    }
   }else if(k==='seedling'){
    for(let j=-1;j<=1;j++)for(const s of pair){
     const v=u+j*.22;can(v,.89,s*.19,.2,.12,oak);
     for(const p of pair)rod(v,1,s*.19,v+p*.082,1.13+.062*p,s*.24,.065,p>0?'#829448':'#465631');
    }
   }else{
    box(u,.89,0,.59,.18,.44,i%2?maple:linen);
    box(u,1.07,0,.067,.009,.452,red);box(u-.13,1.07,.043,.151,.011,.117,ivory);
   }
  }
  return;
 }
 if(k==='helm'||k==='levers'||k==='microphone'||k==='scope'){
  cabinet(k==='helm'?teal:iron,tin);
  if(k==='helm'){
   for(const s of pair)screen(s*(A-.43),.96,-.19);
   shape(spool,0,1.29,.19,.61,.61,.086,oak);
   shape(spool,0,1.29,.23,.52,.52,.042,iron);
   for(let i=0;i<8;i++)rod(0,1.29,.28,.34*Math.cos(i*.785),1.29+.34*Math.sin(i*.785),.28,.035,brass);
   can(0,.96,.19,.088,.31,iron);
  }else if(k==='scope'){
   can(0,.96,0,.43,.063,iron);can(0,1.02,0,.09,.38,iron);
   shape(pipe,0,1.432,0,1.06,.214,.214,ivory);
   for(const s of pair)shape(pipe,.51*s,1.432,0,.21,.26+.073*s,.26+.073*s,ink);
   box(.63,.96,.24,.41,.055,.23,oak);
  }else if(k==='levers'){
   for(let j=-3;j<=3;j++){
    const u=j*.226,v=j%3?.21:-.2;
    box(u,.96,0,.09,.035,.64,iron);rod(u,.98,0,u,1.34,v,.04,iron);can(u,1.33,v,.102,.11,j%2?red:gold);
   }
  }else{
   can(-.64,.96,-.23,.21,.041,ink);can(-.64,1,-.23,.041,.63,iron);
   rod(-.64,1.58,-.23,.04,1.42,.073,.044,iron);can(.04,1.25,.073,.118,.22,ink);
   for(let i=0;i<6;i++){
    box(.27+i*.102,.96,.12,.045,.014,.46,ink);box(.27+i*.102,.975,(i%3)*.11,.077,.035,.067,i%2?ivory:red);
   }
  }
  return;
 }
 if(k==='sled'){
  for(const s of pair){
   const v=s*.32;
   box(-.1,0,v,L-.46,.073,.117,iron);
   rod(A-.33,.04,v,A-.088,.36,v,.079,iron);
   rod(A-.088,.36,v,A-.187,.52,v,.071,iron);
   for(const i of pair)box(i*(A-.49),.07,v,.086,.235,.071,red);
   box(-.096,.38,v,L-.65,.21,.094,red);
   rod(-A+.31,.26,v,-A+.117,1.03,v,.053,tin);
  }
  box(-A+.117,1.01,0,.071,.073,.73,iron);
  box(-.1,.265,0,L-.52,.12,.725,maple);
  box(-.11,.385,0,L-.8,.18,.55,gold,31);
  for(const i of pair)box(-.11+i*.31,.566,0,.091,.021,.59,ink);
  return;
 }
 if(k==='canoe'){
  for(const s of pair){
   box(0,0,s*.31,L-.24,.1,.084,iron);
   box(s*(A-.37),.1,0,.082,.32,.75,oak);
   box(0,.36,s*.32,L-.62,.26,.092,teal);
   for(const p of pair)rod(p*(A-.325),.51,s*.32,p*(A-.078),.71,0,.115,maple);
   box(s*.32,.58,0,.24,.052,.72,maple);
  }
  box(0,.36,0,L-.46,.071,.63,oak);
  return;
 }
 if(k==='pallet'){
  for(const s of pair)box(0,0,s*.67,L-.05,.16,.18,oak);
  box(0,.16,0,L-.05,.077,D-.08,maple);
  for(const s of pair)for(const j of pair)box(s*.43,.24,j*.436,.84,.87,.847,s===j?maple:oak);
  for(const s of pair)box(s*.53,.221,0,.077,.912,1.76,iron);
  panel(.51,.66,.864,.38,.23,ivory);
  return;
 }
 if(['wheel','roller','sieve','drum'].includes(k)){
  const drum=k==='drum',rim=k==='wheel',radius=drum?.46:rim?.39:.14;
  legs(.61,iron);
  for(const s of pair)box(0,.61,s*(B-.078),L-.13,.17,.085,gold);
  if(drum||rim){
   shape(pipe,0,.65+radius,0,L-.3,.19,.19,tin);
   for(const s of pair){
    const u=s*(A-.39);
    box(u,.61,0,.086,.09+radius,.27,iron);
    shape(pipe,u,.65+radius,0,.16,2*radius,2*radius,iron);
    shape(pipe,u+s*.083,.65+radius,0,.047,1.59*radius,1.59*radius,rim?tin:red);
   }
   if(drum)for(let j=-4;j<=4;j++)shape(pipe,j*(L-.98)/9,1.11,0,(L-.98)/9-.012,.74,.74,j%2?iron:tin);
  }else for(let j=0;j<7;j++){
   const u=(j-3)*(L-.35)/7;
   if(k==='roller')shape(spool,u,.78,0,.24,.24,D-.28,tin);
   else{
    box(u,.67+.052*j,0,(L-.31)/7,.14,D-.29,iron);
    for(let n=-3;n<=3;n++)box(u,.811+.052*j,n*.21,.047,.022,.132,tin);
   }
  }
  return;
 }
 if(['bed','child','quilt','berth','exam'].includes(k)){
  const lab=k==='exam',child=k==='child',berth=k==='berth',c=lab?mint:child?blue:berth?teal:stain;
  const base=lab?.69:.36;
  if(lab){
   if(detailed)box(0,0,0,L-.4,.16,.6,iron);else box(0,.05,0,L-.4,.11,.6,iron);can(0,.16,0,.25,.51,tin);
   box(0,.58,0,L-.17,.11,.8,tin);
  }else{
   box(0,.07,0,L-.14,.29,D-.12,oak);
   box(-A+.08,0,0,.12,1.02,D-.05,maple);
   for(const v of pair)box(-A+.08,0,v*(B-.09),.11,1.11,.12,oak);
  }
  box(0,base,0,L-.17,.18,D-.16,lab?teal:linen,39);
  box(.13*L,base+.178,0,L*.62,.092,D-.095,c,39);
  for(let j=0;j<4;j++)box(.13*L,base+.27,(j-1.5)*D*.19,L*.61,.012,.023,child?gold:lab?ivory:linen,31);
  box(-.16*L,base+.256,0,L*.08,.055,D-.08,ivory,15);
  for(let j=0;j<D;j++)box(-.314*L,base+.18,j-B+.5,L*.19,.12,.66,lab?mint:ivory,15);
  if(child){
   can(-.14,.68,.24,.21,.17,maple);
   for(const s of pair)can(-.14+s*.09,.82,.24,.079,.06,maple);
  }
  if(lab)for(const s of pair)box(.1,.7,.447*s,1.24,.095,.041,tin);
  if(berth)for(const s of pair){
   box(s*(A-.07),0,-B+.09,.056,1.89,.064,tin);
   box(s*(A-.32),.41,-B+.13,.47,1.39,.08,teal,15);
  }
  return;
 }
 if(k==='sofa'||k==='chair'||k==='waiting'){
  sofa(L,k==='waiting'?teal:stain);
  if(k==='waiting')for(let j=1;j<L;j++)box(j-A,.47,.08,.045,.17,.64,tin);
  else if(L>1)box(-A+.48,.52,-.011,.4,.36,.27,ivory,31);
  return;
 }
 if(k==='loom'){
  for(const s of pair){
   box(s*(A-.21),.04,0,.14,.19,D-.12,oak);
   box(s*(A-.21),.09,-.28,.136,1.62,.165,maple);
   box(s*(A-.21),.11,.46,.14,.72,.12,oak);
   rod(s*(A-.21),.2,.7,s*(A-.21),1.29,-.27,.084,oak);
  }
  for(const [a,v] of [[.77,.47],[1.61,-.28],[.41,-.64]])shape(pipe,0,a,v,L-.13,.149,.149,oak);
  for(let i=-13;i<=13;i++){
   const u=i*.088;
   rod(u,1.61,-.28,u,.78,.47,.021,i%4?linen:gold);
  }
  box(0,.715,.492,L-.55,.09,.45,red,31);
  for(let i=-3;i<=3;i++)box(i*.307,.805,.492,.073,.012,.45,ivory,31);
  for(const s of pair)box(.23*s,.138,.29,.19,.076,1.02,oak);
  return;
 }
 if(k==='bath'||k==='shower'||k==='wash'||k==='dye'){
  if(k==='bath'){
   if(detailed)box(0,0,0,L-.17,.47,D-.11,ivory);else box(0,.04,0,L-.17,.43,D-.11,ivory);box(0,.47,0,L-.059,.135,D-.05,ivory);
   box(0,.606,0,L-.29,.012,D-.264,'#739b9d');box(0,.619,0,L-.42,.01,D-.38,mint);
   for(const s of pair)can(-A+.17,.61,s*.19,.085,.13,tin);
   box(-A+.26,.74,0,.31,.046,.069,tin);
  }else if(k==='shower'){
   box(0,0,0,L-.05,.16,D-.06,ivory);panel(0,.16,-B+.07,L-.14,1.84,mint);
   can(0,.2,-.31,.046,1.65,tin);box(0,1.84,-.13,.044,.04,.39,tin);
   can(0,1.79,.035,.27,.048,tin);
   for(let i=0;i<8;i++)panel(-A+.12+i*.109,.21,.33,.113,1.61,i%2?teal:mint);
  }else{
   cabinet(k==='wash'?teal:oak,tin);
   for(let i=0;i<L;i++){
    const u=i-A+.5;tap(u,.96,.05);
    if(k==='dye')box(u,1.018,.05,.44,.024,.31,stains[i],15);
   }
  }
  return;
 }
 if(['stove','oven','kiln','cold'].includes(k)){
  cabinet(k==='stove'?teal:iron,tin);
  if(k==='stove'){
   for(let j=0;j<L;j++)for(const s of pair)for(const p of pair){
    const u=j-A+.5+s*.19;
    can(u,.96,p*.2,.304,.029,ink);can(u,.989,p*.2,.224,.015,iron);
   }
   for(let j=0;j<L;j++)panel(j-A+.5,.24,B-.023,.71,.42,ink);
   can(.24,.998,.18,.32,.25,red);can(.24,1.25,.18,.34,.042,tin);
  }else{
   box(0,.96,0,L-.13,.88,D-.12,k==='kiln'?red:tin);
   for(let j=0;j<L;j++){
    const u=j-A+.5;
    panel(u,.22,B-.031,.81,1.4,k==='cold'?ivory:ink);
    for(const h of [.44,.97,1.47])panel(u,h,B-.019,.54,.032,k==='cold'?iron:gold);
   }
   if(k==='kiln')can(0,1.84,0,.38,.31,iron);
  }
  return;
 }
 if(['family','dining','interview','mess'].includes(k)){
  const d=D===1?.64:1.02,metal=k==='mess';
  for(const s of pair)for(const t of pair)box(s*(A-.33),0,t*.23,.085,.73,.085,metal?tin:oak);
  box(0,.71,0,L-.26,.1,d,metal?tin:maple);
  if(k==='dining')box(0,.807,0,L-.24,.03,d+.02,linen,15);
  for(let j=0;j<L;j++)for(const s of pair){
   const u=j-A+.5;
   if(D>1){
    box(u,.08,s*.765,.5,.38,.4,oak);box(u,.46,s*.77,.53,.08,.4,stain,15);
    box(u,.49,s*.936,.51,.41,.06,stain,15);
   }
   if(k==='interview')box(u,.82,s*.29,.25,.03,.26,ivory,30);
   else{can(u,.84,s*d*.27,.29,.021,ivory);can(u+.23,.84,s*d*.27,.088,.13,teal)}
  }
  if(k==='dining')bottle(0,.84,0,teal,.25);
  return;
 }
 if(['engine','hull','still','barrels','valves','rope','scale','marine'].includes(k)){
  if(detailed)box(0,0,0,L-.07,.2,D-.07,iron);else box(0,.03,0,L-.07,.17,D-.07,iron);
  if(k==='engine'){
   box(0,.2,0,L-.28,.89,D-.53,teal);
   for(let j=0;j<L*2-1;j++){
    const u=j*.5-A+.5;
    box(u,1.06,0,.42,.37,1.37,iron);box(u,1.43,0,.39,.08,1.27,tin);
    for(const s of pair){
     can(u,.32,.74*s,.115,1.22,tin);
     shape(spool,u,.81,.878*s,.308,.308,.108,red);
     shape(spool,u,.81,.94*s,.156,.156,.044,iron);
    }
   }
   for(const s of pair)shape(pipe,0,1.55,s*.704,L-.15,.141,.141,red);
   shape(pipe,0,1.62,0,L-.2,.29,.29,iron);
  }else if(k==='hull'){
   for(const s of pair){
    box(s*.94,.2,0,.17,.19,2.71,oak);
    for(const p of pair)rod(s*.94,.32,p*1.27,s*.94,1.02,p*1.11,.115,oak);
   }
   for(let j=-3;j<=3;j++)for(const s of pair){
    rod(j*.44,.21,0,j*.44,1.17,s*1.25,.1,oak);
    rod(j*.44,1.17,s*1.25,j*.44,1.76,s*1.34,.105,maple);
   }
   for(const s of pair)for(let j=0;j<4;j++)box(0,1.12+j*.15,s*(1.28+j*.026),2.92,.141,.066,j%2?oak:maple);
  }else if(k==='still'){
   can(0,.2,0,1.51,1.08,'#b96a36');can(0,1.28,0,1.24,.24,brass);
   can(0,1.52,0,.51,.54,brass);shape(pipe,.39,1.96,0,.92,.106,.106,brass);
   for(const a of [.34,1.16])can(0,a,0,1.54,.062,iron);
   for(let i=0;i<6;i++)can(.76,.64+i*.126,.591,.32,.062,brass);
   can(.76,.2,.591,.174,1.24,tin);
  }else for(let j=0;j<L;j++){
   const u=j-A+.5;
   if(k==='valves'){
    if(!j){
     shape(pipe,0,.64,0,L-.08,.26,.26,tin);
     for(const s of pair)box(s*(A-.22),.2,0,.13,.36,.31,iron);
    }
    can(u,.71,0,.152,.51,iron);
    can(u,1.22,0,.469,.064,red);can(u,1.284,0,.29,.01,iron);
   }else if(k==='scale'){
    box(u,.2,0,.83,.13,.79,tin);can(u,.33,-.29,.061,.77,iron);
    shape(spool,u,1.06,-.26,.47,.47,.14,ivory);
    rod(u,1.06,-.18,u+.14,1.13,-.18,.024,red);
   }else{
    can(u,.2,0,.81,.89,k==='barrels'?oak:brass);
    for(let i=0;i<(k==='barrels'?3:9);i++)can(u,.24+i*(k==='barrels'?.38:.091),0,.86,.061,k==='barrels'?iron:k==='marine'?red:maple);
   }
  }
  return;
 }
 if(['stall','kennel','feed','hay','bales','bags','toys'].includes(k)){
  box(0,0,0,L-.08,.12,D-.08,oak);
  for(let j=0;j<L;j++){
   const u=j-A+.5;
   if(k==='kennel'||k==='stall'){
    for(const s of pair)box(u+s*.42,.12,0,.086,1.65,D-.12,oak);
    for(let n=-3;n<=3;n++)box(u+n*.1,.17,B-.1,.035,1.48,.05,tin);
    box(u,1.61,0,.97,.11,D-.09,maple);
    can(u,.12,.11,.41,.19,tin);
   }else if(k==='bags'){
    box(u,.12,0,.76,.81,.59,stains[j],14);
    for(const s of pair)box(u+.24*s,.12,0,.059,.83,.615,oak);
    box(u,.93,0,.24,.07,.09,iron);
   }else if(k==='toys'){
    for(let i=-1;i<=1;i++)box(u+i*.26,.12,0,.24,.25,.24,stains[j+i+2]);
    can(u,.37,0,.19,.25,gold);
   }else{
    for(let a=0;a<(k==='bales'?3:2);a++){
     box(u,.12+a*.52,0,.94,.51,D-.14,k==='bales'?linen:gold,31);
     for(const s of pair)box(u+.23*s,.12+a*.52,0,.049,.522,D-.12,oak);
    }
   }
  }
  return;
 }
 if(['clocks','lockers','cables','net','books','stock','yarn','fabric','breakers','parts','tack','keys','timetable'].includes(k)){
  const rack=k==='stock'||k==='breakers'||k==='lockers'||k==='parts',c=rack?tin:oak;
  const H=k==='yarn'?1.06:1.87,step=H/4;
  panel(0,.04,-B+.1,L-.08,H,iron);
  for(const s of pair)box(s*(A-.07),0,0,.071,H,D-.08,c);
  for(let i=0;i<=4;i++)box(0,i*step,0,L-.079,.052,D-.09,c);
  for(let j=0;j<L;j++){
   const u=j-A+.5;
   if(k==='lockers'||k==='breakers'){
    panel(u,.075,B-.06,.88,1.77,k==='lockers'?blue:iron);
    for(let n=0;n<6;n++)panel(u,1.61-n*.17,B-.039,.58,.047,k==='lockers'?iron:n===3?red:tin);
    box(u+.27,.7,B-.028,.072,.16,.04,gold);
    if(f.venue==='luggage'){
     panel(u,1.54,B-.021,.27,.153,ivory);
     for(let n=0;n<=j;n++)panel(u+.053*n-.064,1.57,B-.019,.025,.084,ink);
    }
   }else if(k==='clocks'){
    panel(u,.07,B-.06,.83,1.78,oak);
    shape(spool,u,1.39,B-.049,.63,.63,.08,ivory);
    for(const a of [j*.93,j+2.1])rod(u,1.39,B-.013,u+.24*Math.cos(a),1.39+.24*Math.sin(a),B-.013,.02,ink);
    box(u,.41,B-.027,.023,.65,.02,brass);shape(spool,u,.42,B-.023,.21,.21,.036,brass);
   }else if(k==='net'||k==='tack'||k==='cables'){
    for(let n=-3;n<=3;n++){
     const v=k==='net'?.22:.13;
     rod(u+n*.104,.15,v,u-n*.104,1.8,v,k==='net'?.017:.042,k==='net'?ivory:k==='tack'?oak:red);
    }
    if(k!=='net')shape(spool,u,.98,.29,.59,.59,.28,k==='tack'?maple:iron);
   }else if(k==='timetable'||k==='keys'){
    panel(u,.08,B-.06,.915,1.77,ink);
    for(let i=0;i<7;i++)for(const s of pair)
     panel(u+s*.21,.27+i*.205,B-.032,k==='keys'?.049:.29,k==='keys'?.13:.042,i%2?gold:ivory);
   }else for(let i=0;i<4;i++){
    const base=i*step+.054;
    if(k==='stock')for(let a=-2;a<=2;a++)bottle(u+.146*a,base,.12,a%2?ivory:teal,.24);
    else if(k==='books')for(let a=-3;a<=3;a++){
     box(u+a*.116,base,.154,.103,.29+((a+3+j+i)%4)*.029,.43,stains[(a+3+i)%6],30);
     panel(u+a*.116,base+.214,.372,.096,.026,gold);
    }
    else if(k==='parts')box(u,base,0,.78,.26,.75,i%2?blue:tin);
    else for(let a=-1;a<=1;a++)can(u+.253*a,base,.12,.222,step-.08,stains[(a+2+i+j)%6]);
   }
  }
  return;
 }
 if(k==='guestDesk')return guestWritingDesk({box,shape,rod},f.number);
 if(k==='reception')return hotelReception({box,shape,rod});
 if(['writing','interview','line','watch','tools','radio'].includes(k))legs(.96,k==='tools'?iron:oak);
 else cabinet(k==='dispense'?teal:k==='console'?iron:stain,['pass','tools','coffee','dough'].includes(k)?tin:maple);
 if(['console','radio','line','writing'].includes(k)){
  for(let j=0;j<L;j+=k==='console'?1:3)screen(j-A+.58,.96,-.16);
  if(k==='radio'||k==='line')for(let j=-2;j<=2;j++)can(.35+j*.13,.96,.16,.085,.11,red);
  if(k==='writing'){
   can(A-.32,.96,-.18,.21,.065,iron);can(A-.32,1,-.18,.031,.34,brass);can(A-.32,1.29,-.18,.33,.21,ivory);
  }
 }else if(k==='dispense'){
  for(const [l,t] of [[.5,.112],[.112,.5]])panel(0,.52-t/2,B-.025,l,t,ivory);
  for(let i=0;i<4;i++)bottle(-.77+i*.17,.96,-.23,i%2?teal:ivory);
  box(.47,.96,-.05,.51,.08,.42,ivory);can(.47,1.04,-.05,.29,.04,tin);
 }else if(k==='ticket'){
  const pane=detailed?A-.4:1.01;
  for(const s of pair)panel(s*(detailed?.32+pane/2:.81),.96,-.17,pane,.93,teal);
  box(0,1.88,-.17,L-.07,.093,.141,oak);
 }else if(k==='tools'||k==='watch'){
  for(let i=-2;i<=2;i++){
   const u=i*.16;
   box(u,.96,0,.055,.034,.46,tin);can(u,.96,.215,.109,.044,k==='watch'?gold:iron);
  }
  if(L>1)box(-A+.32,.96,-.06,.42,.315,.56,red);
 }else if(k==='hats'){
  can(0,.96,0,.73,.06,oak);can(0,1.02,0,.45,.31,maple);can(0,1.04,0,.458,.069,iron);
 }else if(k==='coffee'){
  box(0,.96,-.08,1.05,.57,.54,red);
  for(const s of pair){can(s*.21,.96,.273,.158,.19,ivory);can(s*.21,1.53,-.1,.312,.26,ink)}
 }else if(k==='bread'||k==='dough'||k==='pass'){
  for(let j=0;j<L;j++)for(const s of pair){
   const u=j-A+.5;
   box(u,.96,s*.19,.86,.044,.336,iron);
   if(k==='pass')can(u,1.004,s*.19,.31,.035,ivory);
   else box(u,1.004,s*.19,.67,.134,.245,k==='bread'?gold:linen,31);
  }
 }else if(k==='till'||k==='counter'||k==='host'){
  const pos=detailed&&L===1?-.19:-.38;
  box(pos,.96,0,.59,.131,.42,iron);panel(pos,1.09,-.18,.51,.24,teal);
  box(detailed&&L===1?.29:.35,.96,0,detailed&&L===1?.34:.47,.037,.42,ivory,30);
 }else throw Error('Missing room model '+k);
}
