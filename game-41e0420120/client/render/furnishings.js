import { design } from './districts.js';
import { THREE,matrixAt } from './surface.js';

const cylinder=new THREE.CylinderGeometry(.5,.5,1,14);
const spool=cylinder.clone().rotateX(Math.PI/2);
const roller=cylinder.clone().rotateZ(Math.PI/2);
const oval=new THREE.IcosahedronGeometry(.5,1);
const wood='#825035',dark='#212932',brass='#c08b47',tin='#a2aeb0',china='#f4e7ca',red='#a9362a',mint='#75d6ba';
const sides=[-1,1];

// The furniture map already owns the collision and search rectangles.
// Keep each composition inside one of those rectangles.
export function feature(b,f,district,box,top,k,index=0){
 const {w,h,venue}=f, plan=design(district,venue);
 if(!plan||w<2)return false;
 const {tone,style:s}=plan;
 const X=f.x+w/2,Z=f.y+h/2;
 const add=(g,x,y,z,a,t,d,c,angle=0)=>b.add(g,matrixAt(X+x,y,Z+z,a,t,d,angle),c,.15);
 const disc=(x,y,z,d,t,c)=>add(cylinder,x,y,z,d,t,d,c);
 const wheel=(x,y,z,d,t,c)=>add(spool,x,y,z,d,d,t,c);
 const rod=(x,y,z,a,t,d,r,c)=>b.limb([X+x,y,Z+z],[X+a,t,Z+d],r,c);
 const foot=(c=tone)=>{box(0,.04,0,w-.12,.26,h-.1,dark);box(0,.29,0,w-.24,.21,h-.18,c)};
 const sample=(f.x+3*f.y+f.z+plan.tone.charCodeAt(2))%5;
 // Alternating work bays: the service equipment goes with the trade.
 // The order comes from the map definition, so returning players see the
 // same arrangement even if another cabinet has been opened or looted.
 if(venue==='winding' && w===5){
   // Cable drum, cheek plates, reduction gear, brake and safety rail.
   foot('#483731');
   add(roller,0,.95,0,3.28,.78,.78,dark);
   for(let i=-9;i<=9;i++)add(roller,i*.16,.95,0,.136,.816,.816,tin);
   for(const side of sides){
     add(roller,1.56*side,.95,0,.141,1.1,1.1,red);
     box(1.84*side,.51,0,.46,.61,.62,red);
     add(roller,1.92*side,.96,0,.78,.4,.4,brass);
     for(let i=-2;i<=2;i++)box(i,.5,.87*side,.042,.59,.042,'#efaa26');
     box(0,1.07,.87*side,4.14,.042,.042,'#efaa26');
   }
   return true;
 }
 if(venue==='broadcast-level-4'&&w===4){
   // The live desk. Reels and tape path, meters, fader bank and desk mic.
   top(wood,.74);
   box(0,.74,0,3.88,.055,.84,'#35504d');
   box(-1.13,.795,-.094,1.34,.76,.47,dark);
   for(const side of sides){
     const x=-1.13+side*.312;
     wheel(x,1.247,.18,.575,.095,tin);
     wheel(x,1.247,.237,.14,.048,dark);
     for(let j=0;j<3;j++){
       const a=j*Math.PI*2/3;
       wheel(x+.174*Math.cos(a),1.247+.174*Math.sin(a),.233,.126,.015,'#303338');
     }
     wheel(-1.13+side*.21,.891,.21,.08,.038,brass);
   }
   box(.37,.8,-.21,1.49,.462,.31,dark);
   for(let j=0;j<3;j++)box(-.092+.46*j,1.04,-.038,.373,.16,.05,'#f8bd66');
   for(let j=0;j<10;j++){
     const x=-.247+.137*j;
     box(x,.801,.187,.028,.018,.331,dark);
     box(x,.824,.117+(j%3)*.073,.094,.043,.048,j%4?china:red);
   }
   disc(1.43,.83,.196,.31,.065,tin);
   rod(1.43,.85,.196,1.48,1.23,.156,.047,tin);
   add(oval,1.48,1.33,.156,.212,.332,.22,tin);
   for(let j=0;j<4;j++)box(1.48,1.266+j*.039,.258,.137,.018,.018,dark);
   disc(1.75,.884,-.115,.166,.17,china);
   disc(1.75,.972,-.115,.142,.013,'#533323');
   box(-.24,1.268,-.19,.191,.088,.126,'#ff421b');
   return true;
 }
 const alternate=index%3===1;
 if(alternate&&['ski','slalom','skate','canoe','timber','chute','saw'].includes(s)){
   top(wood,.71);box(0,.13,0,w-.21,.41,.79,dark);
   for(let n=0;n<w;n++){
     const u=n+.5-w/2;
     if(s==='saw'||s==='timber'||s==='canoe'){
       for(let j=0;j<3;j++)box(u,.71+j*.116,(j-1)*.041,.94,.109,.55,j%2?wood:'#bd8c56');
       box(u,1.06,0,.115,.027,.73,dark);
     }else{
       for(const a of sides){
         const x=u+.156*a;
         box(x,.714,0,.255,.076,.59,dark);box(x,.788,0,.236,.179,.56,n%2?red:tone);
         box(x,.93,-.145,.23,.237,.252,n%2?red:tone);box(x,1.163,-.145,.21,.032,.222,dark);
         for(const v of [.048,.161])box(x,.965,v,.201,.026,.048,china);
       }
     }
   }
   return true;
 }
 if(alternate&&['radio','tapes','weather','stars','sound','timing','cable','radar','rail','chart','survey','clock','archive','watch'].includes(s)){
   top(wood,.73);
   box(0,.731,0,w-.1,.037,.866,tone);
   for(let i=0;i<w;i++){
     const u=i+.5-w/2;
     if(!i||i===2){
       box(u,.77,-.079,.77,.338,.57,dark);
       for(const j of sides){
         disc(u+j*.182,1.124,-.069,.329,.064,tin);
         disc(u+j*.182,1.164,-.069,.111,.028,dark);
       }
       for(let j=-1;j<=1;j++)box(u+.179*j,.878,.218,.084,.082,.032,j===-1?red:mint);
     }else{
       box(u,.771,0,.72,.022,.606,china,.091);
       for(let j=-2;j<=2;j++)box(u+.026*j,.794,j*.084,.45,.008,.028,j<0?tone:wood,-.091);
       box(u+.254,.802,.041,.041,.027,.52,brass,.13);
     }
   }
   return true;
 }
 if((alternate||index%5===4)&&['ward','rescue','pharmacy','camp','den','pine','rug','pelt','hearth','hotel','lobby','linen','laundry'].includes(s)){
   const care=s==='ward'||s==='rescue'||s==='pharmacy', soft=s==='hotel'||s==='lobby';
   if(soft){
     top(wood,.51);
     for(const u of [-.46,.46]){box(u,.516,0,.428,.076,.49,tone,.16);box(u,.595,0,.37,.015,.435,china,.16)}
     disc(0,.656,0,.206,.294,brass);
     for(let i=0;i<7;i++)add(oval,.15*Math.sin(i),.85+.036*(i%3),.135*Math.cos(i),.194,.135,.167,i%2?red:china);
   }else{
     box(0,.053,0,w-.142,.685,.835,care?tin:wood);box(0,.74,0,w-.055,.069,.92,care?china:tone);
     for(let i=0;i<w;i++){
       const u=i+.5-w/2;
       for(const y of [.12,.413]){box(u,y,.427,.786,.26,.042,tone);box(u,y+.136,.46,.28,.034,.026,tin)}
       if(care&&i===0){
         box(u,.817,0,.71,.255,.61,red);box(u,1.076,0,.144,.024,.426,china);box(u,1.077,0,.423,.024,.143,china);
       }else if(care)for(let j=-1;j<=1;j++){
         disc(u+j*.213,.952,0,.171,.274,china);disc(u+j*.213,1.115,0,.121,.052,j===0?red:tone);
       }else for(let j=0;j<3;j++)box(u,.809+.091*j,0,.679,.09,.55,j===1?tone:china);
     }
   }
   return true;
 }
 // Four places inside the original two-metre footprint. Stools slide
 // under the table, leaving the aisles and navigation grid untouched.
 if(s==='mess' && w===2 && h===2){
   for(const i of sides)for(const j of sides)box(i*.72,0,j*.36,.085,.72,.085,dark);
   box(0,.63,0,1.91,.09,1.08,wood);
   for(let i=-1;i<=1;i++)box(0,.72,i*.35,1.94,.048,.34,i===0?'#99633d':'#845235');
   for(let i=0;i<4;i++){
     const a=i%2?1:-1, v=i<2?-1:1, n=(index*3+i)%7;
     const u=.48*a+((n%3)-1)*.049;
     if(n!==1){
       const z=v*(.68+.025*(n%4));
       disc(u,.043,z,.32,.062,dark);disc(u,.255,z,.085,.42,dark);
       disc(u,.47,z,.413,.091,n%2?'#715037':'#7d3431');
     }
     if(n===0 || n===5)continue;
     if(n===3){
       box(u,.771,v*.23,.55,.021,.34,china,.11);
       for(let j=-1;j<=1;j++)box(u,.793,v*.23+j*.068,.29,.009,.017,dark,.11);
       continue;
     }
     box(u,.778,v*.257,.59,.026,.412,n%2?'#8f998f':'#697775',.036*n);
     disc(u-.067,.839,v*.248,.303,.071,china);
     disc(u-.067,.881,v*.248,.245,.016,n===4?'#994326':'#c69b57');
     disc(u+.183,.878,v*.29,.115,.146,tin);disc(u+.183,.954,v*.29,.089,.012,dark);
   }
   if(index%2===0){
     disc(0,.96,0,.145,.379,'#364f42');disc(0,1.176,0,.154,.058,tin);
   }
   return true;
 }
 if(alternate&&['dining','bar','cafe','mess','bread','stage','curling'].includes(s)){
   top(wood,.81);box(0,.089,0,w-.18,.64,.777,tone);
   for(let j=0;j<w;j++){
     const x=j+.5-w/2;
     if(j%2===0){
       for(let n=0;n<5;n++)disc(x,.842+n*.042,0,.52,.033,china);
     }else for(const i of sides){
       disc(x+i*.18,.982,0,.188,.339,i<0?'#345045':'#652f28');
       disc(x+i*.18,1.214,0,.087,.136,brass);
       disc(x+i*.18,.973,0,.194,.116,china);
     }
   }
   return true;
 }
 if(alternate&&['engine','service','furnace','crusher','hydraulic','pump','winch','tools','assay','copper','power','conveyor','press','paper','explosive','fuel'].includes(s)){
   foot();box(0,.47,0,w-.18,.199,h-.145,tin);
   for(let j=0;j<w;j++){
     const u=j+.5-w/2;
     if((j+index)%2===0){
       disc(u,.896,0,.674,.455,tone);disc(u,1.134,0,.71,.072,brass);
       disc(u,1.18,0,.477,.076,dark);disc(u,1.236,0,.155,.05,tin);
     }else{
       box(u,.677,0,.708,.541,.64,dark);
       for(let m=-1;m<=1;m++)box(u,.919+m*.134,.318,.565,.058,.04,tone);
       box(u,1.223,0,.625,.052,.57,red);
     }
   }
   return true;
 }
 if(s==='engine'||s==='pump'||s==='power'||s==='hydraulic'||s==='furnace'||s==='crusher'){
   foot();
   const c=s==='furnace'?'#ad4628':tone;
   if(s==='power'){
     for(let i=0;i<w;i++){
       const u=i+.5-w/2;
       box(u,.45,0,.89,.67,h-.18,tone);
       for(const v of sides){disc(u+v*.27,1.16,0,.22,.18,v===1?red:dark);disc(u+v*.27,1.26,0,.134,.042,brass)}
       box(u,.68,h*.5-.072,.48,.29,.063,dark);box(u,.77,h*.5-.036,.28,.1,.026,brass);
     }
     box(0,1.28,0,w-.46,.056,.071,tin);
   }else{
     const n=w>=4?2:1;
     for(let j=0;j<n;j++){
       const u=n===1?0:(j-.5)*w*.5;
       add(roller,u,.785,0,1.43,.687,.69,c);
       for(const side of sides){add(roller,u+side*.58,.785,0,.13,.73,.73,tin);box(u+side*.715,.63,.05,.115,.67,.17,brass)}
       for(let i=-2;i<=2;i++)add(roller,u+i*.157,.785,0,.044,.727,.728,dark);
       disc(u,1.16,0,.251,.29,tin);disc(u,1.31,0,.44,.073,red);disc(u,1.351,0,.253,.025,dark);
       if(w>2)for(let e=0;e<2;e++){wheel(u+e*.33-.16,.91,.35,.25,.068,dark);wheel(u+e*.33-.16,.91,.394,.18,.026,e===0?china:brass)}
     }
     box(0,1.22,-.31,w-.24,.093,.105,c);
   }
 }else if(s==='bread'){
   top(wood,.75);box(0,0,0,w-.15,.72,h-.18,'#77432a');
   for(let i=0;i<w;i++){
     const u=i+.5-w/2;
     box(u,.76,0,.91,.053,h-.15,dark);
     for(const z of h===1?[0]:[-.43,.43])for(let j=-1;j<=1;j++){
       const a=u+j*.267;
       add(oval,a,.898,z,.24,.23,.697,(j+i+sample)%2?'#da8b3e':'#f4bf6a');
       for(let n=-1;n<=1;n++)box(a,1.001,z+n*.142,.113,.021,.031,'#975126',-.27);
     }
   }
 }else if(s==='bank'||s==='court'||s==='terrazzo'){
   const c=s==='bank'?'#195548':s==='court'?'#672d28':'#385668';
   box(0,.02,0,w-.12,.88,.77,'#513327');
   box(0,.28,.388,w-.21,.036,.018,brass);
   for(let j=0;j<w;j++)box(j+.5-w/2,.18,.401,.781,.44,.038,wood);
   box(0,.87,0,w-.03,.087,.918,c);
   for(let i=0;i<=w*5;i++){
     const u=i*.18-w*.45;
     box(u,Math.abs(u)<.34?1.22:.96,-.31,.023,Math.abs(u)<.34?.303:.563,.035,brass);
   }
   box(0,1.52,-.31,w-.1,.044,.059,brass);
   box(-.442,.964,.032,.51,.076,.42,'#651e20',.09);
   box(-.442,1.042,.032,.443,.016,.357,china,.09);
   if(s==='bank')for(let i=0;i<3;i++){
     box(.26+i*.173,.96,.07,.15,.132,.31,'#bed0a2');box(.26+i*.173,1.093,.07,.15,.016,.081,brass);
   }else {disc(.495,1.036,.121,.149,.18,dark);box(.455,.983,.25,.33,.026,.068,china)}
 }else if(s==='hotel'||s==='lobby'||s==='suite'&&f.kind==='pew'){
   box(0,.045,0,w-.07,.32,.85,'#462622');
   for(let j=0;j<w;j++){
     const u=.5+j-w/2;
     box(u,.353,.068,.91,.234,.732,'#934039');
     box(u,.34,-.32,.97,.66,.24,'#772e2d');
     for(const a of sides)for(const t of [.646,.85])wheel(u+.208*a,t,-.196,.039,.045,brass);
   }
   box(0,.994,-.32,w-.05,.036,.223,brass);
   for(const a of sides)box(a*(w/2-.103),.328,.035,.19,.43,.803,wood);
 }else if(s==='spa'||s==='water'||s==='drain'||s==='slurry'){
   box(0,.036,0,w-.03,.36,h-.04,tin);
   box(0,.402,0,w-.14,.042,h-.14,s==='spa'?'#398b91':'#304d54');
   for(const a of sides){
     box(0,.37,a*(h/2-.07),w-.11,.18,.136,china);
     box(a*(w/2-.074),.37,0,.125,.18,h-.14,china);
   }
   for(let j=0;j<6;j++)box(Math.sin(1.9*j)*w*.26,.45,Math.cos(j)*h*.23,.58,.008,.031,'#97ccd0',.075*j);
   for(const a of sides)box(a*.26,.41,h/2-.127,.058,.506,.07,tin);
   box(0,.91,h/2-.127,.574,.051,.06,tin);
 }else if(s==='ski'&&sample===4&&f.kind==='machine'){
   top(wood,.77);
   for(const side of sides){box(0,.816,side*.162,w-.12,.08,.19,side===1?tone:red);box(0,.906,side*.162,.41,.103,.17,dark)}
 }else if(s==='tapes'&&sample===1||s==='archive'){
   top(wood,.65);
   for(let j=0;j<w;j++)for(let n=0;n<4;n++){
     const u=.111+j+n*.231-w/2;
     const h0=.31+.069*((j+n+sample)%5);
     box(u,.65,0,.201,h0,.67,[tone,wood,'#234a4d',dark][(n+j)%4]);
     box(u,.62+h0,.337,.146,.063,.024,china);
   }
 }else if(s==='radio'&&sample===4||s==='weather'&&sample%2===0||s==='stars'){
   top(tone,.71);
   disc(0,.82,0,.692,.186,tin);disc(0,.93,0,.522,.089,dark);
   if(s==='weather'){
     box(0,.99,0,.067,.72,.067,china);
     for(let j=0;j<3;j++){
       const a=j*2.094,x=.31*Math.cos(a),z=.31*Math.sin(a);
       rod(0,1.56,0,x,1.56,z,.041,tin);add(oval,x,1.56,z,.21,.14,.21,brass);
     }
   }else{
     box(0,.98,0,.15,.35,.14,brass);add(roller,0,1.35,0,1.53,.439,.439,tin);
     add(roller,.74,1.35,0,.113,.558,.558,dark);add(roller,-.79,1.35,0,.195,.17,.17,brass);
   }
   for(const side of sides)box(side*(w*.5-.225),.714,0,.285,.11,.546,china);
 }else if(s==='press'||s==='service'||s==='tools'||s==='winch'||s==='conveyor'){
   foot();
   box(0,.47,0,w-.11,.284,h-.2,tone);
   if(s==='service'||s==='tools'){
     for(let j=0;j<w;j++){
       const u=j+.5-w/2;
       if((j+k)%2){disc(u,.899,0,.759,.29,dark);disc(u,1.046,0,.538,.045,tin);disc(u,1.07,0,.313,.034,dark)}
       else{box(u,.756,0,.843,.34,.57,red);box(u,1.103,0,.32,.083,.073,dark)}
     }
   }else for(let i=0;i<w;i++){
     const u=i+.5-w/2;
     wheel(u,.897,0,.694,h-.22,s==='winch'?wood:tin);
     wheel(u,.897,0,.272,h-.18,dark);
     for(const v of sides)box(u+v*.368,.584,0,.117,.588,h-.12,brass);
   }
 }else if(s==='dining' ||s==='cafe'||s==='mess'||s==='bar'||s==='curling'||s==='stage'&&venue!=='cinema'){
   const fine=s==='dining',bar=s==='bar',height=.76;
   top(fine?china:wood,height);
   box(0,height,0,w-.04,.021,.39,tone);
   if(fine)for(const i of sides)box(0,.57,i*(h/2-.047),w-.12,.19,.054,china);
   for(let j=0;j<w;j++){
     const u=j+.5-w*.5;
     if(s==='curling'){
       disc(u,.87,0,.61,.22,'#939798');disc(u,.99,0,.39,.07,j%2?brass:red);
       box(u,1.05,0,.27,.056,.073,dark);continue;
     }
     for(const v of h===1?[0]:[-.48,.48]){
       if(bar){
         for(const i of sides){disc(u+i*.19,.91,v,.15,.28,i<0?'#284538':'#85402a');disc(u+i*.19,1.12,v,.07,.14,brass);disc(u+i*.19,.93,v,.156,.1,china)}
         continue;
       }
       box(u,.786,v,.68,.015,.55,fine?'#9b8464':'#574f46');
       disc(u,.822,v,.425,.037,china);disc(u,.846,v,.32,.016,fine?'#e1d0ae':'#a35d30');
       for(const side of sides)box(u+side*.267,.814,v,.027,.023,.35,tin);
       disc(u+.24,.902,v-.19,.115,.142,fine?'#aac3ca':tin);
       box(u,.861,v,.21,.033,.108,tone,.26);
     }
   }
   if(fine||s==='stage'){
     disc(0,.936,0,.16,.31,brass);
     for(let i=-1;i<=1;i++)add(oval,i*.09,1.11,0,.147,.14,.16,i?red:china);
   }
 }else if(s==='canoe'){
   for(const u of [-.82,.82])box(u,0,0,.129,.53,.91,wood);
   for(const [height,c] of [[.46,tone],[.83,'#c48936']]){
     for(let i=-4;i<=4;i++){
       const u=i*.296,d=.85-i*i*.044,y=height+.009*i*i;
       box(u,y,0,.305,.19,d,c);
       if(d>.26)box(u,y+.185,0,.29,.019,d-.17,'#38291a');
       if(i===-2||i===2)box(u,y+.21,0,.115,.04,d,wood);
     }
   }
   box(0,1.106,0,2.29,.037,.055,china,.14);
   for(const j of sides)box(j*1.078,1.11,-j*.151,.39,.04,.18,wood,.14);
 }else if(s==='ski'||s==='skate'||s==='slalom'){
   box(0,0,0,w-.08,.21,.82,dark); box(0,.78,-.18,w-.1,.089,.12,tin);
   for(const i of sides)box(i*(w*.5-.125),.12,-.18,.092,.93,.105,wood);
   const n=s==='skate'?4:6;
   for(let i=0;i<n;i++){
     const u=(i+.5)*(w-.38)/n-(w-.38)*.5,c=[tone,china,'#b33c27','#e0ac43'][(i+k)%4],t=s==='slalom'?1.02:1.36+.08*(i%3);
     if(s==='skate'){
       for(const j of sides){box(u+j*.12,.31,.067,.2,.17,.54,tone);box(u+j*.12,.47,-.09,.2,.23,.23,china);box(u+j*.12,.22,0,.04,.1,.56,tin)}
     }else for(const j of sides){
       rod(u+j*.087,.16,.29,u+j*.087,t,-.198,.135,c);
       box(u+j*.087,.66,.17,.111,.194,.073,dark);
       box(u+j*.087,t-.13,-.108,.13,.066,.062,brass);
     }
   }
 }else if((s==='paper'&&f.kind==='machine')||s==='linen'){
   foot();
   for(const u of [-.87,0,.87]){
     wheel(u,.865,0,.78,h-.31,s==='linen'?'#af9279':'#ebdfc4');
     wheel(u,.865,0,.26,h-.27,wood);wheel(u,.865,0,.14,h-.22,dark);
     if(s!=='linen')box(u,1.254,0,.76,.018,h-.55,china);
   }
   for(const j of sides)box(j*1.31,.22,0,.19,1.03,h-.1,tone);
   box(0,1.29,0,2.82,.094,.09,brass);
 }else if(s==='saw'){
   foot();box(0,.49,0,w-.1,.13,h-.17,'#43605c');
   for(const v of [-.62,-.22]){add(roller,0,.814,v,2.8,.36,.36,'#644128');add(roller,0,.814,v,2.84,.271,.271,'#e2b17a')}
   wheel(0,.79,.298,1.05,.086,tin);wheel(0,.79,.298,.29,.19,brass);wheel(0,.79,.298,.12,.24,dark);
   for(let j=0;j<11;j++){
     const a=j*.284;
     rod(.45*Math.cos(a),.79+.45*Math.sin(a),.298,.55*Math.cos(a+.108),.79+.55*Math.sin(a+.108),.298,.088,tin);
   }
   for(const j of sides)box(j*.92,.62,.52,.7,.13,.43,wood);
 }else if(s==='ward'||s==='rescue'&&f.kind==='ward'){
   top(tin,.49);box(0,.49,0,w-.18,.148,.875,china);
   box(.21,.638,0,w-.64,.071,.87,tone);box(-.64,.64,0,.43,.133,.63,'#f0f1e9');
   box(.34,.716,0,.17,.015,.48,china);box(.34,.716,0,.48,.015,.17,china);
   for(const j of sides){box(.16,.48,j*.43,1.21,.237,.051,tin);box(.16,.71,j*.43,1.19,.062,.06,dark)}
   box(-.87,.32,-.36,.048,1.16,.054,tin);
   box(-.68,1.04,-.289,.52,.362,.126,dark);
   box(-.68,1.09,-.221,.436,.25,.022,'#073432');
   const ys=[0,0,.04,-.053,.11,0,0];for(let i=0;i<6;i++)rod(-.87+i*.06,1.19+ys[i],-.203,-.81+i*.06,1.19+ys[i+1],-.203,.022,mint);
   if(s==='rescue')box(.78,.721,0,.13,.058,.756,'#ff9629');
 }else if(s==='tapes'||s==='sound'||s==='radio'||s==='weather'||s==='radar'||s==='stars'||s==='timing'||s==='cable'){
   foot();box(0,.5,0,w-.1,.28,.87,tone);
   for(let j=0;j<w;j++){
     const u=j+.5-w*.5;
     if(s==='tapes'||s==='sound'&&j===0){
       box(u,.78,-.06,.93,.65,.27,dark);
       for(const side of sides){wheel(u+side*.214,1.14,.105,.4,.08,tin);wheel(u+side*.214,1.14,.16,.135,.047,dark)}
       box(u,.89,.11,.79,.055,.05,brass);
     }else if(s==='weather'||s==='radar'||s==='stars'){
       const rad=s==='radar'||j===1,face=rad?'#194b45':'#243759',light=rad?mint:'#c2e7ff';
       box(u,.78,-.085,.925,.72,.374,dark);
       wheel(u,1.157,.107,.677,.04,tin);wheel(u,1.157,.145,.605,.047,face);
       if(rad)for(let i=0;i<3;i++)box(u,1.06+.099*i,.184,.48,.012,.015,'#4a9677');
       rod(u,1.15,.192,u+.22*Math.sin(k+j),1.15+.22*Math.cos(k+j),.192,.025,light);
       wheel(u,1.15,.201,.061,.028,light);
     }else{
       box(u,.78,-.1,.92,.51,.39,dark);
       box(u,.835,.103,.76,.38,.034,s==='timing'?'#723728':'#1b4346');
       for(let i=0;i<7;i++)box(u-.303+i*.1,.87,.127,.051,.08+.22*Math.abs(Math.sin(i+j+k)),.014,i>4?brass:mint);
       if(s==='radio')box(u-.418,1.24,-.21,.035,.395,.036,tin);
     }
     for(let i=0;i<5;i++)box(u-.32+i*.16,.78,.317,.117,.071,.12,i===k%5?red:tin);
   }
 }else if(s==='assay'||s==='chart'||s==='rail'&&f.kind==='desk'||s==='survey'||s==='watch'){
   top(wood,.76);
   box(0,.76,0,w-.13,.035,.86,s==='assay'?tone:'#d8c69a');
   if(s==='assay'){
     for(let j=0;j<6;j++){
       const u=-.79+j*.305;
       box(u,.8,0,.287,.106,.68,wood);
       for(let i=0;i<3;i++)add(oval,u,.94,(i-1)*.196,.22,.203,.175,['#985033','#8ca694','#d6a44d','#4e5354'][(j+i)%4]);
     }
   }else if(s==='rail'){
     for(let n=0;n<3;n++){box(0,.8,-.24+n*.13,w-.41,.023,.052,dark);box(.18,.818,-.19+n*.13,.24,.024,.068,red,.13)}
     for(let n=0;n<6;n++){box(-.58+n*.22,.802,.234,.048,.26,.056,dark);disc(-.58+n*.22,1.08,.234,.126,.105,n%2?red:brass)}
   }else{
     for(let j=-1;j<=1;j++){box(j*.44,.8,.03*j,.395,.012,.59,j?'#628271':'#487697',.094*j)}
     box(0,.825,.15,1.34,.015,.036,red,-.18);
     disc(.63,.894,-.18,.315,.18,brass);disc(.63,.99,-.18,.253,.042,dark);box(.63,1.02,-.18,.21,.026,.043,china,.65);
   }
 }else if(s==='laundry'){
   foot();
   for(let i=0;i<w;i++){
     const u=i+.5-w/2;
     box(u,.18,0,.967,1.01,h-.18,'#c8cfca');
     wheel(u,.632,h*.5-.07,.718,.072,tin);wheel(u,.632,h*.5-.039,.559,.055,'#234854');
     box(u,1.031,h*.5-.074,.797,.117,.028,tone);
     if(i%2)for(let j=0;j<3;j++)box(u,1.2+.08*j,0,.65,.078,.588,j===1?tone:china);
   }
 }else return false;
 return true;
}
