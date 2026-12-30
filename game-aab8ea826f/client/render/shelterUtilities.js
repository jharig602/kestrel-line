import {offset} from './shelterPlan.js';
// Surveyed in the same metres as the cabin. The intake is behind the pantry,
// the map desk between the two right-hand benches, and salvage on the apron.
const steel='#91a0a0', zinc='#636d6a',iron='#303b3d',black='#172229',
 brass='#daa153',ash='#bc8853',wood='#694434',cream='#e7d5ae',teal='#386764',
 red='#b85334',blue='#52778a',sides=[-1,1];

export function utilities(tools,{water=0,pantry=0,intel=0,recycler=0}){
 const {box,tube,round,bar,lit,shine}=tools;
 function bench(x,y,z,w,d,h,c){
  for(const i of sides)for(const j of sides){
   const a=x+i*(w/2-.07),b=z+j*(d/2-.07);
   box(a,y,b,.061,h,.061,c);
   box(a,y,b,.094,.053,.094,black);
  }
  for(const i of sides)bar([x+i*(w/2-.07),y+.16,z-d*.34],[x+i*(w/2-.07),y+.16,z+d*.34],.051,c);
  box(x,y+h-.135,z,w-.04,.091,d-.043,c);
  box(x,y+h-.044,z,w,.044,d,steel);
 }
 function pipe(points,r,c){
  for(let j=1;j<points.length;j++)bar(points[j-1],points[j],r,c);
  for(const [x,y,z] of points.slice(1,-1))round(x,y,z,r*.63,r*.63,r*.63,c);
 }
 function bottle(x,y,z,c,cap){
  tube(x,y,z,.069,.235,c);round(x,y+.231,z,.069,.048,.069,c);
  tube(x,y+.257,z,.035,.054,c);tube(x,y+.31,z,.041,.028,cap);
  tube(x,y+.045,z,.071,.106,cream);tube(x,y+.07,z,.072,.023,cap);
 }
 // Water service. A capped supply and a coiled hose stay with the bay.
 const x=-4.47,z=-3.93;
 box(x,.012,z,1.11,.03,.724,'#363f41');
 for(const s of sides){
  const u=x+s*.36;
  tube(u,.042,z-.235,.041,.57,zinc);tube(u,.607,z-.235,.058,.082,brass);
  box(u,.679,z-.235,.176,.031,.042,s<0?blue:red);
 }
 if(!water){
  for(let j=0;j<3;j++)for(let k=0;k<12;k++){
   const p=i=>[x+.24*Math.cos(i*Math.PI/6),.078+.045*j,z+.235*Math.sin(i*Math.PI/6)];
   bar(p(k),p(k+1),.047,teal);
  }
  bar([x+.23,.165,z],[x+.442,.077,z+.22],.047,teal);
  box(x+.454,.053,z+.218,.093,.064,.086,brass);
 }else{
  bench(x,.042,z,1.085,.68,.64,teal);
  box(x,.195,z,.93,.042,.54,zinc);
  for(const s of sides){
   const u=x-.214+s*.113;
   tube(u,.23,z+.051,.089,.359,s===1?cream:blue);
   for(const y of [.246,.554])tube(u,y,z+.051,.098,.045,steel);
  }
  const u=x-.187;
  tube(u,.682,z,.227,.758,blue);
  for(const y of [.69,1.022,1.379])tube(u,y,z,.243,.043,steel);
  round(u,1.439,z,.228,.081,.228,steel);
  tube(u,1.511,z,.067,.058,brass);
  pipe([[u,1.565,z],[u,1.694,z],[x+.301,1.694,z],[x+.301,1.34,z]],.036,'#bf7952');
  bar([u,1.236,z+.219],[u,1.236,z+.317],.048,brass);
  round(u,1.257,z+.323,.088,.088,.031,iron);
  round(u,1.26,z+.346,.071,.071,.012,cream);
  bar([u,1.25,z+.36],[u+.037,1.292,z+.36],.012,red);
  if(water===1){
   tube(x+.3,.682,z,.111,.65,cream);tube(x+.3,1.318,z,.131,.058,teal);
   bottle(x+.065,.682,z+.227,teal,zinc);
  }else{
   tube(x+.287,.682,z,.183,.148,teal);tube(x+.287,.83,z,.2,.463,'#d8ab44');
   for(const y of [.827,1.259])tube(x+.287,y,z,.211,.041,cream);
   tube(x+.287,1.294,z,.224,.052,iron);
   box(x+.287,.99,z+.23,.047,.044,.121,brass);
   box(x+.287,1.016,z+.262,.111,.041,.035,red);
   for(let j=0;j<3;j++)bottle(x+.071+j*.146,.239,z+.14,'#b99139',teal);
  }
 }
 // Forecast office. Flat chart chest, hinged weather board and recorder.
 {
  const x=3.977,z=-3.61;
  if(!intel){
   box(x,.005,z,1.372,.107,.54,wood);
   for(const i of sides)box(x+i*.458,.1,z,.064,.028,.57,zinc);
   for(let i=0;i<3;i++)bar([x-.49,.165,z-.15+i*.149],[x+.36+i*.089,.165,z-.15+i*.149],.105,i===1?cream:ash);
  }else{
   bench(x,0,z,1.68,.75,.78,iron);
   box(x,.78,z,1.69,.043,.76,ash);
   for(let k=0;k<4;k++){
    const y=.05+k*.148;
    box(x+.498,y,z,.473,.14,.61,teal);
    box(x+.498,y+.059,z+.316,.18,.037,.052,brass);
   }
   const u=x-.302;
   box(u,.822,z-.262,.984,.834,.071,wood);
   box(u,.883,z-.223,.889,.718,.017,'#b0af8c');
   for(let k=0;k<3;k++){
    box(u-.254+k*.257,1.16,z-.207,.178,.259,.012,k===1?blue:cream);
    round(u-.254+k*.257,1.419,z-.192,.026,.026,.018,red);
   }
   for(let k=0;k<7;k++)bar([u-.36+.1*k,1.06+Math.sin(k*1.27)*.094,z-.193],[u-.26+.1*k,1.06+Math.sin((k+1)*1.27)*.094,z-.193],.014,'#a3392b');
   box(u,.824,z+.096,.584,.018,.352,cream,-.15);
   for(let k=0;k<3;k++)box(u-.08,.843,z+.032+k*.065,.308,.005,.013,zinc,-.15);
   if(intel===1){
    box(x+.5,.828,z,.383,.208,.378,teal);
    tube(x+.5,1.039,z,.146,.188,cream);
    tube(x+.5,1.23,z,.159,.045,brass);
    bar([x+.325,1.11,z],[x+.503,1.11,z+.162],.019,iron);
   }else{
    box(x+.49,.823,z,.354,.039,.257,iron);
    box(x+.49,.86,z,.064,.333,.08,zinc);
    box(x+.46,1.006,z,.685,.511,.068,black);
    lit(x+.46,1.043,z+.036,.604,.432,.012,'#174553');
    for(let j=0;j<10;j++)lit(x+.21+j*.054,1.083,z+.045,.037,.147+.123*Math.cos(j*.78),.012,j===7?'#ff7739':'#7cdbc9');
    shine(x+.48,1.229,z+.086,.481,'60,194,215');
    for(let j=0;j<4;j++)box(x+.449,.835,z+.139+j*.042,.438,.027,.033,iron);
    bar([u-.36,1.614,z-.24],[u-.36,1.614,z+.046],.052,iron);
    lit(u-.36,1.55,z+.046,.246,.068,.114);
   }
  }
 }
 // Indoor salvage with a wheeled sorting cart and two removable hoppers.
 {
  const {box,tube,bar,round,lit}=offset(tools,0,.463,0);
  const x=7.46,z=-.31;
  for(const i of sides)for(const j of sides){
   const u=x+.552*i,v=z+.326*j;
   round(u,-.345,v,.053,.118,.118,black);
   round(u+i*.045,-.345,v,.02,.049,.049,steel);
   box(u,-.341,v,.057,.152,.091,zinc);
  }
  box(x,-.211,z,1.29,.082,.815,iron);
  for(const j of sides)box(x,-.138,z+j*.375,1.275,.138,.043,brass);
  for(const i of sides)bar([x-.58,-.13,z+i*.31],[x-.58,.398,z+i*.31],.041,steel);
  bar([x-.58,.398,z-.31],[x-.58,.398,z+.31],.041,steel);
  if(!recycler){
   for(let k=0;k<5;k++){
    box(x-.31+.17*k,-.129,z,.126,.155+.021*(k%2),.61,k%2?zinc:wood,.13);
    box(x-.29+.17*k,.058,z,.114,.169,.397,k%2?red:iron,-.21);
   }
   box(x,.221,z,.948,.063,.451,'#a5b9bf');
  }else{
   for(const i of sides){
    const u=x+.259*i;
    box(u,-.114,z,.479,.338,.568,i<0?teal:red);
    box(u,.117,z+.284,.169,.04,.046,steel);
    box(u,.221,z,.5,.045,.593,zinc);
    box(u,.266,z,.437,.008,.535,black);
    for(let j=0;j<4;j++)box(u-.151+j*.101,.273,z,.079,.052+.057*(j%2),.238,j%2?steel:brass,j*.29);
   }
   for(const i of sides)box(x+.568*i,-.126,z-.12,.082,1.391,.163,zinc);
   box(x,.452,z,1.187,.079,.673,iron);
   box(x,1.109,z-.12,1.298,.162,.304,brass);
   for(let k=0;k<6;k++)box(x-.51+k*.198,1.114,z+.035,.076,.149,.015,iron);
   tube(x,.858,z-.12,.068,.258,steel);
   box(x,.783,z-.12,.761,.084,.411,'#955037');
   if(recycler===1){
    bar([x+.551,.65,z],[x+.552,1.02,z+.292],.037,steel);
    bar([x+.552,1.02,z+.292],[x+.428,1.02,z+.292],.063,red);
   }else{
    box(x-.068,1.27,z-.12,.527,.229,.262,'#a34727');
    for(let i=0;i<6;i++)box(x-.26+i*.069,1.275,z-.12,.018,.241,.286,iron);
    bar([x-.315,1.424,z-.12],[x-.52,1.424,z-.12],.035,black);
    bar([x-.52,1.424,z-.12],[x-.52,.64,z-.12],.035,black);
    box(x+.414,.69,z+.113,.216,.291,.129,teal);
    lit(x+.414,.849,z+.182,.136,.089,.021,'#84ead2');
   }
  }
 }
 // Larder with a lifted lid, dry goods, then a stockpot and bottling tray.
 {
  const x=-4.41,z=-1.28;
  box(x,.009,z,1.22,.078,.688,wood);
  if(!pantry){
   for(let j=0;j<3;j++)for(const s of sides)box(x,.093+j*.107,z+s*.302,1.207,.087,.049,ash);
   for(const s of sides)box(x+s*.568,.09,z,.061,.324,.551,wood);
   for(const s of sides)round(x+s*.238,.312,z,.237,.182,.231,'#b69261');
   box(x,.446,z,.901,.036,.301,teal,.126);
  }else{
   for(const i of sides)for(const j of sides)box(x+.561*i,.081,z+.306*j,.076,1.113,.078,wood);
   for(const y of [.087,.579,1.08]){
    box(x,y,z,1.218,.07,.706,ash);
    box(x,y+.074,z+.333,1.159,.066,.039,wood);
   }
   for(let k=0;k<5;k++){
    const u=x-.402+k*.201;
    tube(u,.159,z+.11,.087,.274,k%2?'#a45c33':'#698047');
    tube(u,.199,z+.11,.089,.123,cream);tube(u,.429,z+.11,.093,.034,zinc);
    bottle(u,.651,z+.076,k%2?'#684337':'#b9904c',k%2?brass:red);
   }
   if(pantry===1){
    box(x,1.151,z,.76,.055,.447,wood,-.069);
    round(x-.088,1.279,z,.228,.119,.132,'#ba743b');
    for(let i=-1;i<2;i++)bar([x-.131+i*.102,1.369,z-.059],[x-.076+i*.102,1.376,z+.061],.017,cream);
   }else{
    const u=x-.241;
    tube(u,1.15,z,.277,.345,'#a85a31');
    for(const i of sides)box(u+i*.312,1.386,z,.102,.039,.129,iron);
    tube(u,1.494,z,.288,.035,steel);round(u,1.531,z,.267,.075,.263,zinc);
    tube(u,1.596,z,.063,.07,iron);
    for(let j=0;j<4;j++)bottle(x+.209+(j%2)*.153,1.151,z-.139+.243*(j>>1),'#bb5429',brass);
   }
  }
 }
}
