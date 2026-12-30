import {offset} from './shelterPlan.js';
// Living quarters, in shelter metres. Y starts at the floor. The shelter
// owns both the light and the shadow pass. No extra draw calls here.
const pair=[-1,1], iron='#303638',black='#192225',steel='#909e9b',pewter='#556367',
 brass='#c89649',copper='#b36a39',wood='#935e38',oak='#b57a46',leather='#57392a',
 wool='#757850',khaki='#97916b',linen='#e5d7b7',pale='#c8cabb',red='#9c3d31';
export function livingKit(tools,levels){
 const {shelves=0,stove=0,infirmary=0,crew=0,rack=0}=levels;
 stores(offset(tools,15.586,0,7.36),shelves);
 hearth(offset(tools,0,0,-0.8),stove);
 clinic(offset(tools,-5.43,0,2.026),infirmary);
 quarters(offset(tools,-4.012,0,1.194),crew);
 outfitter(offset(tools,-5.42,0,3.1),rack);
 corner(tools,levels);
}

// A folded metal chest with a returned lip, reinforcing battens, latches
// and a folding front handle. All dimensions include the lid.
function chest({box,bar},x,y,z,w,h,d,c,trim=iron){
 const edge=z+d*.5;
 box(x,y,z,w-.026,h-.06,d-.022,c);
 box(x,y+h-.074,z,w,.069,d,trim);
 box(x,y+h-.02,z,w-.035,.02,d-.034,c);
 for(const s of pair){
  const u=x+s*w*.33;
  box(u,y+h-.017,z,.049,.026,d,trim);
  box(u,y+.009,edge-.009,.044,h-.009,.03,trim);
  box(u,y+h-.145,edge+.009,.064,.112,.029,steel);
  box(u,y+h-.121,edge+.029,.038,.035,.017,leather);
  box(x+s*(w*.5-.041),y,edge-.041,.069,.077,.078,trim);
 }
 box(x,y+h*.35,edge,.2,.101,.027,trim);
 bar([x-.079,y+h*.35+.057,edge+.032],[x+.079,y+h*.35+.057,edge+.032],.03,steel);
}
// The roll is held by web straps with stitched tabs on the upper face.
function roll({round,box},x,y,z,w,r,c){
 round(x,y+r,z,w*.5,r,r,c);
 for(const s of pair){
  const u=x+s*w*.287;
  box(u,y+1.68*r,z,.043,.038,r*1.18,leather);
  box(u,y+.62*r,z+.76*r,.041,r*1.12,.035,leather);
  box(u,y+1.8*r,z+.17*r,.049,.038,.063,brass);
 }
}
function footlocker(t,x,z,w,top){
 const {box,bar}=t;
 box(x,.016,z,w,.41,.58,'#805031');
 for(let k=-2;k<=2;k++)box(x,.427,z+k*.114,w-.023,.037,.108,k%2?wood:oak);
 for(const s of pair){
  box(x+s*(w/2-.037),0,z,.071,.49,.616,'#68462e');
  box(x+s*(w/2-.05),.363,z+.297,.099,.103,.036,pewter);
 }
 bar([x-w*.4,.041,z+.305],[x+w*.4,.403,z+.305],.052,oak);
 if(top)roll(t,x,.47,z,w*.86,.157,wool);
}
function stores(t,level){
 const {box,bar}=t,x=-5.155,z=-2.872;
 if(!level){
  footlocker(t,x-.294,z,.93,true);
  chest(t,x+.47,0,z+.046,.53,.411,.605,'#56624b');
  chest(t,x-.11,0,-2.196,1.19,.323,.549,'#485e69');
  return;
 }
 // A low bolted frame fits below the left window. A second module
 // stacks above the first, leaving a separate bay for the water plant.
 const h=level===1?1.18:1.968;
 for(const s of pair)for(const k of pair){
  const u=x+s*.745,v=z+k*.357;
  box(u,0,v,.056,h,.061,pewter);
  box(u,0,v,.105,.055,.105,iron);
  box(u,h-.052,v,.073,.068,.077,steel);
  if(k>0)for(let n=0;n<(level===1?3:4);n++)
   box(u,.146+n*(level===1?.451:.54),v+.032,.023,.039,.014,black);
 }
 for(const s of pair)bar([x+s*.74,.09,z-.355],[x-s*.74,h-.11,z-.355],.037,steel);
 const shelves=level===1?[.083,.553,1.023]:[.083,.593,1.103,1.613];
 for(const [j,v] of shelves.entries()){
  const half=level===3&&j===1,u=x-(half?.351:0);
  for(const k of [-1,0,1])box(u,v,z+k*.226,half?.705:1.433,.049,.217,k===0?oak:wood);
  box(u,v-.012,z+.35,half?.733:1.487,.074,.033,level===3?'#9c5932':pewter);
  if(j===0)chest(t,level===3?x-.35:x,v+.049,z,level===3?.635:1.365,.355,.593,'#55634c');
  else if(j===1){
   for(const s of half?[-1]:pair)chest(t,x+s*.342,v+.049,z,.638,.357,.57,s>0?'#73503a':'#344e5a');
  }else if(j===2){
   roll(t,x-.322,v+.049,z,.67,.168,'#80846a');
   chest(t,x+.328,v+.049,z,.587,.314,.53,'#794334');
  }else if(level===3){
   for(let n=0;n<4;n++){
    const u=x-.495+n*.33;
    box(u,v+.05,z,.313,.294,.53,n%2?'#ae8d62':'#988568');
    box(u,v+.343,z,.32,.038,.548,'#b99768');
    box(u,v+.176,z+.267,.158,.078,.013,linen);
    box(u,v+.21,z+.277,.105,.012,.009,inkBlue);
   }
  }else roll(t,x,v+.049,z,.912,.174,'#52615e');
 }
 if(level<2)return;
 // Fire-resistant lockbox beside the lower bays.
 const u=-5.56,v=-1.994;
 box(u,0,v,.69,.827,.693,'#354947');
 box(u,.06,v+.337,.597,.702,.06,iron);
 box(u,.091,v+.368,.538,.637,.026,'#5b7169');
 for(const y of [.18,.561])box(u-.294,y,v+.385,.056,.106,.046,steel);
 for(const [r,o,c] of [[.117,.39,black],[.087,.409,steel],[.049,.424,iron]])
  t.round(u+.053,.483,v+o,r,r,.022,c);
 bar([u-.187,.354,v+.415],[u-.11,.354,v+.415],.043,brass);
 if(level===3){
  // Integrate the locker in the two lower bays. A second floor
  // cabinet here would obstruct both doors and the infirmary headboard.
  const a=x+.351;
  box(a,.133,z,.672,.959,.574,'#415256');
  box(x-.001,.131,z,.034,.962,.681,pewter);
  for(const s of pair){
   const b=a+s*.157;
   box(b,.191,z+.286,.296,.827,.052,'#58706a');
   for(let n=0;n<4;n++)box(b,.811+n*.043,z+.317,.184,.018,.019,iron);
   box(b-s*.091,.493,z+.33,.033,.159,.047,steel);
   box(b,.728,z+.318,.129,.049,.015,khaki);
  }
  t.round(a+.064,.426,z+.325,.031,.031,.014,brass);
  chest(t,-4.751,.002,-2.008,.679,.316,.547,'#826247');
 }
}

const inkBlue='#354352';
function hearth(t,level){
 const {box,bar,tube,round,lit,shine}=t,x=-1.78,z=-2.961;
 // Separate steel hearth plates and a raised front fender.
 for(const k of [-1,0,1])box(x+.114+.813*k,.004,z+.074,.805,.042,1.358,k?'#4e4943':'#5b554c');
 box(x+.114,.045,-2.247,2.44,.06,.048,pewter);
 for(const s of pair)for(const k of pair){
  const u=x+s*.27,v=z+k*.252;
  bar([u+s*.045,.046,v+k*.035],[u,.269,v],.076,iron);
  box(u+s*.045,.046,v+k*.034,.119,.036,.101,black);
 }
 // Cast barrel on four feet, bevelled rims and a separate ash tray.
 tube(x,.207,z,.455,.074,black);
 tube(x,.279,z,.421,.68,'#343539');
 for(const y of [.304,.885])tube(x,y,z,.434,.046,'#56534f');
 tube(x,.935,z,.472,.065,iron);
 tube(x,1,z,.431,.036,'#5b5d5a');
 tube(x,1.036,z+.114,.235,.018,black);
 const front=z+.421;
 box(x,.231,front,.48,.122,.112,'#434141');
 box(x,.261,front+.07,.185,.045,.075,steel);
 box(x,.396,front-.028,.624,.443,.134,iron);
 box(x,.424,front+.047,.53,.364,.037,black);
 lit(x,.466,front+.066,.452,.267,.021,'#b6421d');
 for(let n=-2;n<=2;n++){
  lit(x+n*.087,.464,front+.082,.073,.099+.094*Math.cos(n*2)**2,.014,'#ff9a36');
  box(x+n*.092,.429,front+.105,.017,.338,.024,'#323638');
 }
 box(x,.423,front+.128,.561,.038,.039,iron);
 for(const y of [.465,.737])box(x-.3,y,front+.039,.067,.074,.084,steel);
 bar([x+.252,.606,front+.085],[x+.352,.65,front+.124],.037,steel);
 round(x+.36,.65,front+.125,.047,.047,.047,'#a07541');
 shine(x,.578,front+.156,.9,'255,112,46');
 // Keep the rain cap directly beneath the shelter's existing plume.
 const a=-1.88,b=-3.21;
 tube(a,1.029,b,.127,2.174,'#252b2d');
 for(const y of [1.039,1.75,2.57,3.163])tube(a,y,b,.147,.057,'#706e67');
 tube(a,3.218,b,.168,.037,iron);
 for(const s of pair)box(a+s*.135,3.25,b,.024,.108,.036,pewter);
 tube(a,3.353,b,.218,.044,iron);
 // Stove wood lies between two end irons. Split faces point into the room.
 for(const s of pair)box(x-.752+s*.238,.047,z+.013,.041,.4,.594,pewter);
 for(let j=0;j<3;j++)for(const s of pair){
  const u=x-.752+s*.097,v=z+.01*s,y=.058+j*.113;
  box(u,y,v,.169,.113,.542,j%2?'#65422e':wood);
  box(u,y+.004,v+.271,.161,.103,.012,j%2?'#ad7549':'#c68f57');
  box(u+.021*s,y+.028,v+.279,.018,.055,.008,wood);
 }
 if(!level){
  // Lift-off iron plate and its wire bail before the mess pot is fitted.
  tube(x,1.054,z+.114,.217,.035,'#696967');
  tube(x,1.089,z+.114,.173,.01,'#41403f');
  for(const sign of pair)bar([x+sign*.112,1.099,z+.114],[x+sign*.091,1.169,z+.114],.022,steel);
  bar([x-.091,1.169,z+.114],[x+.091,1.169,z+.114],.036,leather);
  return;
 }
 // Enamel pot on the iron burner, lid rim, handles and steam vent.
 const v=z+.117;
 tube(x,1.05,v,.229,.039,'#454f51');
 tube(x,1.086,v,.24,.244,'#466869');
 tube(x,1.313,v,.254,.037,linen);
 round(x,1.35,v,.237,.064,.237,'#718983');
 tube(x,1.395,v,.059,.059,black);
 for(const s of pair){
  box(x+.273*s,1.24,v,.103,.037,.13,iron);
  bar([x+.275*s,1.252,v],[x+.183*s,1.512,v],.026,steel);
 }
 bar([x-.187,1.512,v],[x+.187,1.512,v],.027,steel);
 box(x,1.491,v,.189,.044,.047,leather);
 if(level===1)return;
 // Pressure vessel on a low stand, linked by a bent copper line.
 const u=-.84,q=-2.734;
 tube(u,.047,q,.283,.191,iron);
 tube(u,.232,q,.28,.688,'#50697d');
 round(u,.907,q,.28,.12,.28,'#718695');
 for(const y of [.27,.767,.898])tube(u,y,q,.291,.032,steel);
 tube(u,1.008,q,.097,.053,brass);
 bar([u,.48,q+.249],[u,.48,q+.359],.052,copper);
 tube(u,.417,q+.352,.036,.122,brass);
 box(u,.534,q+.351,.147,.031,.045,red);
 const pipe=[[u,1.054,q],[u,1.24,q],[u,1.24,-3.213],[-1.408,1.24,-3.213],[-1.408,.958,-3.213]];
 for(let j=1;j<pipe.length;j++)bar(pipe[j-1],pipe[j],.033,copper);
 for(const [X,Y,Z] of pipe.slice(1,-1))round(X,Y,Z,.034,.034,.034,brass);
 for(const s of pair)box(u+s*.289,.046,-3.421,.055,1.41,.096,wood);
 for(const h of [.932,1.39]){
  box(u,h,-3.39,.712,.046,.284,oak);
  for(let k=-1;k<=1;k++){
   tube(u+k*.177,h+.046,-3.39,.07,.145,k?khaki:red);
   tube(u+k*.177,h+.191,-3.39,.075,.027,steel);
  }
 }
}
// Rounded bolsters wrap the mattress edges. The blankets lap over the
// foot rail with a turned top sheet and a narrow stitched selvage.
function bedding(t,x,y,z,w,d,c,sheet,plain=false){
 const {box,round}=t;
 box(x,y,z,w-.057,.125,d-.057,sheet);
 for(const s of pair){
  round(x+s*(w*.5-.042),y+.069,z,.061,.071,d*.492,sheet);
  round(x,y+.068,z+s*(d*.5-.045),w*.49,.069,.06,sheet);
 }
 const start=z-d*.172,end=z+d*.497;
 box(x,y+.122,(start+end)/2,w,.068,end-start,c);
 for(const s of pair){
  box(x+s*(w*.5-.021),y+.042,(start+end)*.5,.057,.146,end-start,c);
  box(x+s*(w*.5-.048),y+.19,(start+end)*.5,.013,.006,end-start,'#b6ad8a');
 }
 box(x,y+.031,end,w,.159,.043,c);
 round(x,y+.188,start+.048,w*.5,.052,.117,plain?khaki:linen);
 box(x,y+.188,start+.134,w,.024,.053,plain?'#949569':pale);
 for(const a of [.16,.42,.7,.87])round(x,y+.182,start+(end-start)*a,w*.473,.025,.072,c,a===.7?.094:-.054);
 for(const v of [.103,.143])box(x,y+.191,end-v,w,.011,.024,plain?wool:'#cebc9b');
 const pillow=z-d*.35;
 round(x,y+.17,pillow,w*.415,.108,d*.122,plain?'#a29570':linen,-.028);
 round(x-.04,y+.194,pillow+.091,w*.337,.077,.099,plain?'#aa9f7e':'#f0e3c9',-.023);
}
function clinic(t,level){
 const {box,tube,bar,round,lit,shine}=t;
 const x=-5.024,z=-.106,bed=level?.496:.023;
 if(!level){
  bedding(t,x,bed,z,1.04,2.27,'#586748','#737559',true);
  roll(t,x,.012,1.302,1.08,.171,'#756649');
  return;
 }
 for(const s of pair){
  box(x+s*.538,.425,z,.057,.071,2.322,pewter);
  for(const k of pair){
   const v=z+k*.93;
   bar([x+s*.471,.034,v+s*.024],[x-s*.538,.473,v+s*.024],.061,steel);
   box(x+s*.471,0,v+s*.024,.117,.064,.103,iron);
  }
  box(x,.422,z+s*1.119,1.14,.073,.059,steel);
  round(x,.236,z+s*.93,.056,.056,.069,pewter);
 }
 bedding(t,x,bed,z,1.018,2.224,'#2e6262','#b4c6b8');
 // A packed trauma case remains accessible at the foot.
 const f=1.412;
 chest(t,x,0,f,.893,.363,.466,'#a44837','#623931');
 box(x,.363,f,.098,.019,.294,linen);
 box(x,.364,f,.311,.019,.097,linen);
 if(level===1)return;
 // Raised head guard and polished drip stand on a four-foot base.
 for(const s of pair)tube(x+s*.531,.469,z-1.1,.026,.47,steel);
 bar([x-.531,.919,z-1.1],[x+.531,.919,z-1.1],.042,steel);
 const iv=-5.786;
 for(const a of [0,Math.PI/2])box(iv,.02,-.788,.213,.055,.045,iron,a);
 tube(iv,.058,-.788,.024,1.98,steel);
 tube(iv,1.133,-.788,.041,.099,inkBlue);
 bar([iv-.075,2.036,-.788],[iv+.292,2.036,-.788],.034,steel);
 const u=iv+.225;
 tube(u,1.925,-.788,.013,.11,steel);
 box(u,1.572,-.788,.155,.302,.084,'#c6dfd9');
 round(u,1.858,-.788,.078,.081,.045,pale);
 round(u,1.584,-.788,.078,.057,.045,'#a9d4d1');
 box(u,1.702,-.742,.131,.093,.009,linen);
 box(u,1.761,-.734,.081,.022,.006,'#537f97');
 tube(u,1.476,-.788,.026,.084,pewter);
 const hose=[[u,1.48,-.788],[u-.042,1.226,-.693],[u-.038,.938,-.467],[x-.388,.777,-.312],[x-.207,.736,-.331]];
 for(let i=1;i<hose.length;i++)bar(hose[i-1],hose[i],.012,linen);
 // Instrument trolley clears the pantry and the head of the bunk.
 const a=-4.045,b=-1.179;
 for(const s of pair)for(const k of pair){
  const X=a+s*.263,Z=b+k*.208;
  box(X,.042,Z,.037,.761,.037,steel);
  round(X,.058,Z,.057,.057,.034,iron);
 }
 for(const y of [.182,.773])box(a,y,b,.632,.047,.514,pale);
 box(a,.23,b,.503,.187,.421,'#45696d');
 box(a,.275,b+.213,.171,.043,.022,steel);
 box(a,.82,b-.069,.484,.332,.189,inkBlue);
 box(a,.841,b+.019,.441,.29,.027,pale);
 lit(a,.88,b+.036,.372,.221,.012,'#103637');
 const trace=[[-.163,.972],[-.107,.971],[-.074,.992],[-.048,.947],[-.014,1.065],[.012,.926],[.043,.969],[.122,.971],[.154,.985]];
 for(let n=1;n<trace.length;n++){
  const p=trace[n-1],q=trace[n];
  bar([a+p[0],p[1],b+.055],[a+q[0],q[1],b+.055],.013,'#6ff3b4');
 }
 for(const s of [-1,0,1])lit(a+s*.099,.894,b+.052,.054,.016,.007,s?'#8bdacc':'#dca353');
 shine(a,1,b+.079,.243,'75,197,156');
 for(const s of [-1,0,1]){
  const X=a+s*.143;
  tube(X,.82,b+.161,.047,.096,s?'#bc743b':'#dee6dc');
  tube(X,.915,b+.161,.042,.033,s?steel:red);
 }
}

function quarters(t,level){
 const {box,tube,bar,round}=t,x=-3.248,z=.555;
 if(!level){
  // The room has no usable bed until its first work order.
  for(const s of pair){
   box(x+s*.322,.006,z,.087,.074,1.891,wood);
   box(x+s*.322,.082,z,.064,.068,1.882,oak);
  }
  box(x,.153,z-.293,.787,.156,.746,'#655d4f');
  roll(t,x,.304,z-.294,.84,.215,'#77735b');
  for(const s of pair)box(x+s*.2,.004,z+.422,.043,.088,.789,pewter);
  for(const v of [.186,.676])box(x,.153,z+v,.712,.06,.082,wood);
  for(const s of pair)box(x+s*.275,.31,z-.296,.058,.023,.694,leather);
  box(x,.211,z+.426,.43,.053,.542,'#72664b');
  box(x,.264,z+.412,.42,.035,.097,brass);
  return;
 }
 const top=level>1?1.736:.864;
 for(const s of pair)for(const k of pair){
  const u=x+s*.44,v=z+k*1.017;
  tube(u,0,v,.037,top,pewter);tube(u,.006,v,.056,.088,iron);
  round(u,top,v,.045,.046,.045,steel);
 }
 for(let i=0;i<Math.min(2,level);i++){
  const y=.306+i*.866;
  for(const s of pair){
   box(x+s*.429,y,z,.064,.103,2.07,wood);
   for(const k of pair)box(x+s*.442,y-.021,z+k*.96,.081,.156,.081,iron);
   bar([x-.438,y+.422,z+s*1.016],[x+.438,y+.422,z+s*1.016],.041,pewter);
  }
  for(let k=-4;k<=4;k++)box(x,y+.057,z+k*.22,.85,.035,.119,oak);
  bedding(t,x,y+.094,z,.796,1.957,i?'#8a4d3f':'#405c74',i?'#bca880':'#99997a');
 }
 if(level<2)return;
 // Safety rail and sloping rungs stop just short of the sewing table.
 bar([x-.438,1.618,z-1.017],[x-.438,1.618,z+1.017],.048,pewter);
 for(const k of pair)
  bar([x+.566,.019,z+.456+k*.188],[x+.447,1.424,z+.456+k*.188],.052,steel);
 for(let j=0;j<5;j++){
  const y=.187+j*.263,u=x+.565-y*.082;
  box(u,y,z+.456,.071,.037,.405,wood);
 }
 if(level===2)return;
 // A fitted weapon cradle and loaded field cases at the foot. Each
 // stock settles in a separate slot beneath the upper retaining bar.
 const f=1.761;
 box(x,0,f,.949,.13,.355,iron);
 box(x,.124,f-.124,.882,1.052,.062,wood);
 for(const s of pair)box(x+s*.439,.116,f-.061,.077,1.131,.171,iron);
 for(let j=0;j<3;j++){
  const u=x+(j-1)*.259,v=f+.031,c=j===1?'#635b43':'#815437';
  box(u,.117,v,.115,.261,.097,c);
  box(u,.127,v,.139,.043,.121,black);
  bar([u,.332,v],[u+.046,.467,v],.077,c);
  box(u+.04,.439,v,.089,.265,.116,iron);
  bar([u+.005,.501,v],[u-.087,.443,v],.047,black);
  box(u-.039,.554,v,.115,.144,.079,pewter);
  box(u+.051,.683,v,.073,.231,.093,c);
  tube(u+.05,.863,v,.024,j===1?.203:.314,black);
  box(u+.048,j===1?.988:1.079,v,.075,.036,.062,steel);
 }
 box(x,.741,f+.095,.904,.057,.058,pewter);
 box(x,.706,f+.134,.112,.137,.077,brass);
 chest(t,x,.005,z-.517,.669,.249,.692,'#596250');
}
function outfitter(t,level){
 const {box,bar,tube,round}=t,x=-4.701;
 if(!level){
  // Packed kit before the first rail is built.
  chest(t,x-.262,0,2.79,1.369,.428,.717,'#5e5546');
  roll(t,x-.273,.437,2.79,1.076,.194,'#435264');
  footlocker(t,x+.871,2.786,.699,false);
  return;
 }
 const rails=level===3?[2.408,2.965]:[2.662];
 const mid=level===3?2.686:2.662;
 const d=level===3?.98:.62;
 for(const s of pair){
  const u=x+s*1.061;
  box(u,0,mid,.091,.097,d+.144,iron);
  for(const z of rails){
   tube(u,.077,z,.034,1.823,steel);
   tube(u,1.785,z,.054,.098,pewter);
  }
  box(u,1.868,mid,.069,.069,d,iron);
  if(level>1)bar([u,.266,mid+d*.453],[u,1.74,mid-d*.45],.031,steel);
 }
 for(const [j,z] of rails.entries()){
  bar([x-1.128,1.847,z],[x+1.128,1.847,z],.057,pewter);
  // Broad and narrow coats alternate. The shoulders sit on wood
  // hangers. Hood rolls, cuffs and pocket seams follow each cut.
  for(let i=0;i<4;i++){
   const style=(i+2*j)%4,u=x+.502*(i-1.5),hem=[.532,.644,.445,.55][style];
   const c=['#687351','#3c5466','#825038','#666767'][style];
   const accent=[khaki,'#738895','#bf895a','#a6a087'][style];
   const neck=1.549;
   bar([u,1.776,z],[u,1.869,z-.03],.019,steel);
   bar([u,1.864,z-.031],[u,1.89,z+.023],.019,steel);
   bar([u,1.883,z+.031],[u,1.649,z+.031],.017,steel);
   for(const s of pair)
    bar([u,1.661,z+.031],[u+s*.191,1.542,z+.018],.036,wood);
   round(u,1.454,z,.209,.171,.131,c);
   box(u,hem,z,.339,1.464-hem,.221,c);
   if(style===0||style===2)round(u,neck,z-.025,.133,.117,.134,accent);
   else box(u,neck,z,.192,.062,.19,accent);
   for(const s of pair){
    const W=u+s*.188;
    bar([u+s*.144,1.499,z],[W,1.088,z+.017],.102,c,.167);
    bar([W,1.098,z+.017],[u+s*.175,.839,z+.09],.111,c,.14);
    box(u+s*.174,.777,z+.096,.102,.088,.135,accent);
    box(u+s*.086,hem+.119,z+.108,.114,.141,.036,c);
    box(u+s*.086,hem+.243,z+.113,.121,.044,.046,accent);
    box(u+s*.068,1.438,z+.119,.084,.029,.026,accent,s*.48);
   }
   box(u,hem+.013,z+.116,.017,1.493-hem,.019,iron);
   box(u,1.366,z+.135,.031,.067,.016,brass);
   box(u,hem,z+.006,.353,.038,.224,accent);
  }
 }
 if(level===1)return;
 // Slatted drip tray, felt-lined boot pairs and a top luggage shelf.
 for(let j=-3;j<=3;j++)box(x+.302*j,.061,mid+.199,.271,.047,.867,'#795333');
 for(const s of pair)box(x+s*.95,.107,mid+.201,.041,.057,.861,iron);
 // Keep the extra rear rail visible from overhead. Shorten the shelf
 // on the open side and carry its exposed edge on a crossbar.
 box(x,1.922,mid,2.336,.065,.565,wood);
 if(level===3)for(const s of pair)box(x+s*.538,1.902,mid,.069,.063,.662,pewter);
 chest(t,x-.496,1.987,mid,.996,.312,.529,'#656648');
 for(let j=0;j<3;j++)for(const s of pair){
  const u=x+(j-1)*.538+s*.098,v=mid+.328,c=j===1?'#363430':'#60442f';
  box(u,.111,v+.067,.152,.042,.354,black);
  round(u,.198,v+.124,.083,.071,.137,c);
  tube(u,.146,v-.011,.078,.218,c);
  tube(u,.348,v-.011,.084,.034,leather);
  tube(u,.379,v-.011,.061,.007,black);
  for(const dz of [.043,.083])box(u,.249,v+dz,.11,.018,.021,khaki);
 }
 if(level<3)return;
 roll(t,x+.556,1.988,mid,.922,.178,inkBlue);
 // The trunk sits beside the rail rather than inside the bunk locker.
 const u=-3.089,z=2.931;
 chest(t,u,0,z,.739,.553,.725,'#485f58');
 chest(t,u,.56,z,.669,.329,.632,'#775541');
}

// A low dressing bench by the front window. The coat rail is independent.
// Leave the passage from the common room clear behind the bench.
function corner(t,levels){
 const {box,bar,tube,round}=t;
 const x=-7.12,z=7.121,canvas='#496057',strap='#c4a067';
 const search=levels['rn-search']||0,pockets=levels['rn-pockets']||0,
  legs=levels['rn-legs']||0,patch=levels['rn-patch']||0,face=levels['rn-face']||0;
 for(const i of pair)for(const j of pair){
  box(x+i*.973,0,z+j*.314,.075,.639,.069,iron);
  box(x+i*.973,0,z+j*.314,.095,.051,.093,black);
 }
 box(x,.137,z,2.023,.054,.664,wood);
 for(const i of pair)box(x,.513,z+i*.318,2.013,.084,.048,iron);
 for(let i=-2;i<=2;i++)box(x,.599,z+i*.158,2.131,.073,.153,i%2?oak:'#a9794b');
 // A waxed canvas holdall with a zip, reinforced ends and pocket flaps.
 const u=x-.572,v=z+.031;
 round(u,.831,v,.43,.194,.249,canvas);
 box(u,.679,v,.716,.242,.426,canvas);
 for(const i of pair){
  box(u+i*.248,.7,v,.047,.276,.445,strap);
  bar([u+i*.248,.956,v],[u+i*.106,1.07,v],.046,leather);
  box(u+i*.247,.899,v+.229,.058,.044,.021,brass);
 }
 bar([u-.105,1.07,v],[u+.105,1.07,v],.052,leather);
 box(u,.999,v,.446,.027,.017,pewter);
 for(let j=0;j<pockets;j++){
  const a=u+(j-1)*.234;
  box(a,.697,v+.252,.216,.19,.093,'#7e865c');
  box(a,.841,v+.257,.224,.068,.107,khaki);
  box(a,.816,v+.316,.049,.062,.016,leather);
 }
 // The runner's boot pair, calf wraps and a flask.
 if(legs){
  for(const i of pair){
   const a=x+.038+i*.102;
   box(a,.673,z+.042,.177,.045,.381,black);
   round(a,.764,z+.13,.089,.075,.141,leather);
   tube(a,.701,z-.031,.09,.223,'#815132');
   tube(a,.919,z-.031,.094,.041,legs>1?khaki:leather);
   tube(a,.958,z-.031,.067,.01,black);
   if(legs>1)for(let j=0;j<3;j++)box(a,.789+j*.046,z+.063,.128,.023,.031,linen);
  }
  if(legs>2){tube(x+.26,.672,z+.126,.08,.319,steel);tube(x+.26,.991,z+.126,.047,.04,black);}
 }else box(x+.057,.673,z+.044,.391,.022,.411,'#493829');
 // A trauma pouch, visible dressing rolls, then a second pouch.
 if(patch){
  const a=x+.57;
  if(patch>2)box(a,.673,z+.103,.37,.129,.304,canvas);
  const y=patch>2?.804:.673;
  box(a,y,z+.103,.375,.159,.294,red);
  box(a,y+.159,z+.103,.197,.012,.056,linen);
  box(a,y+.16,z+.103,.056,.012,.197,linen);
  if(patch>1)for(const s of pair)tube(x+.877,.674,z+.115+s*.088,.073,.158,linen);
 }
 // Field torch, inspection lens and compact camera on the inner ledge.
 if(search){
  const w=z-.258;
  bar([x-.299,.742,w],[x+.007,.742,w],.101,iron);
  bar([x-.007,.742,w],[x+.095,.742,w],.136,brass);
  if(search>1){
   tube(x+.251,.674,w,.101,.05,iron);tube(x+.251,.724,w,.082,.012,'#98b9c2');
  }
  if(search>2){
   box(x+.532,.674,w,.279,.169,.136,black);
   tube(x+.513,.841,w,.077,.049,steel);tube(x+.513,.891,w,.059,.012,'#334955');
  }
 }
 // Canteen contacts leave ID cards and a coffee tin.
 for(let j=0;j<face;j++){
  const a=x+.774+j*.071;
  box(a,.674+j*.014,z-.238,.148,.013,.195,linen);
  box(a,.687+j*.014,z-.271,.084,.005,.075,j===1?copper:pewter);
 }
 if(face===3){tube(x+.817,.674,z-.033,.072,.194,copper);tube(x+.817,.868,z-.033,.078,.017,steel);}
}
