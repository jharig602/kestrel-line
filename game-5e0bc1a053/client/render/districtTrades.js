import {pillow,quilts} from './chaletBeds.js';
// Furniture local to one venue. Dimensions match the occupied rectangles.
// Box heights are measured at the bottom, turned parts at the centre.
import {THREE as T} from './surface.js';
const pair=[-1,1],paper='#f2e4bf',pine='#cd9154',oak='#8b502e',dark='#452c21',
 steel='#a4b2b2',iron='#37454a',black='#172025',navy='#2d5069',paint='#d79834',
 teal='#2e6862',red='#a53427',brass='#d0a364',linen='#bdb493';
const round=new T.CylinderGeometry(.5,.5,1,12);
const hub=round.clone().rotateX(Math.PI/2),shaft=round.clone().rotateZ(Math.PI/2);
const belt=new T.TorusGeometry(.451,.049,5,16);
const oval=new T.SphereGeometry(.5,10,6);
const fish=new T.SphereGeometry(.5,8,5);

function frame({box},colour){
 for(const s of pair){
   for(const t of pair)box(.825*s,0,.344*t,.119,.779,.11,colour,51);
   box(.824*s,.124,0,.085,.119,.7,colour,51);
 }
 box(0,.13,0,1.655,.09,.08,colour,51);
 box(0,.721,0,1.928,.086,.914,pine,51);
 box(0,.697,.441,1.928,.051,.046,colour,51);
}

function shelves({box},metal){
 for(const s of pair)for(const t of pair){
   box(s*1.365,0,t*.402,.086,1.769,.072,metal);
   box(s*1.365,0,t*.402,.167,.058,.137,iron);
   box(s*1.365,1.761,t*.402,.107,.03,.091,steel);
 }
 for(let i=0;i<3;i++){
   const h=.118+i*.58;
   box(0,h,0,2.719,.073,.791,metal);
   box(0,h-.049,.394,2.735,.121,.048,iron);
   for(const s of pair)box(s*1.172,h-.027,.424,.171,.071,.014,brass,5);
 }
}

function barracks(t){
 const {box,rod,k}=t;shelves(t,'#50604f');
 for(const s of pair)rod([s*1.346,.168,-.44],[-s*1.346,1.733,-.44],.043,steel);
 for(let row=0;row<3;row++)for(let col=-1;col<=1;col++){
   const x=col*.855,y=.191+row*.58;
   if((row+col+k)%4===1){
     // Folded wool blankets and a retaining webbing strap.
     for(let j=0;j<3;j++)box(x,y+j*.105,0,.681,.106,.528,[linen,navy,'#6c704b'][j],41);
     box(x,y,0,.106,.329,.546,dark,39);
   }else{
     const c=(col+row+k)%2?'#6f7861':'#625337';
     box(x,y,0,.759,.341,.61,c,42);
     box(x,y+.328,0,.78,.076,.633,teal,42);
     for(const s of pair)box(x+s*.251,y+.233,.326,.062,.141,.044,steel,5);
     box(x,y+.095,.31,.253,.124,.021,paper,40);
     box(x,y+.14,.325,.181,.029,.012,black,40);
   }
 }
}

function auction(t){
 const {box,add,k}=t;shelves(t,'#346576');
 for(let row=0;row<3;row++)for(const s of pair){
   const x=.652*s,y=.191+.58*row,c=(row+k+s)%3?teal:navy;
   box(x,y,0,1.209,.193,.722,c);
   for(const edge of pair){
     box(x,y+.192,.341*edge,1.226,.091,.047,c);
     box(x+edge*.59,y+.19,0,.049,.094,.693,c);
   }
   box(x+.27,y+.061,.372,.291,.151,.017,paper,40);
   box(x+.27,y+.153,.383,.244,.04,.012,red,40);
   for(let j=-2;j<=2;j++)box(x-.263+j*.101,y+.055,.368,.041,.104,.016,black,44);
   // Tapered silver catch, glassy eyes and crossed tails resting on ice.
   box(x,y+.185,0,1.114,.061,.61,'#b5d9db',45);
   for(let j=-1;j<=1;j++){
     const z=.178*j,a=(j+row+k)%2?1:-1;
     add(fish,x+.038*a,y+.257,z,.824,.149,.153,j?'#93b2b6':'#699198',5);
     for(const v of pair)box(x-.414*a,y+.248,z+v*.037,.177,.061,.065,steel,5,-v*a*.4);
     add(round,x+.331*a,y+.312,z,.044,.013,.044,black,44);
   }
 }
}

function mail(t){
 const {box,rod,k}=t;frame(t,oak);
 box(0,.807,-.256,1.79,.659,.071,dark,51);
 for(let j=0;j<4;j++)box(0,.807+.21*j,-.153,1.79,.041,.292,oak,51);
 for(let j=-2;j<=2;j++)box(.431*j,.809,-.153,.043,.64,.291,pine,51);
 for(let j=0;j<12;j++){
   const x=(j%4-1.5)*.431,y=.848+Math.floor(j/4)*.21;
   if((j+k)%5!==0)box(x,y,-.104,.332,.05+.026*((j+k)%4),.252,j%3?paper:linen,40);
   box(x,y-.038,.002,.113,.033,.01,brass,5);
 }
 for(const s of pair){
   box(.622*s,.807,.227,.429,.116,.255,paper,40,.077*s);
   box(.622*s,.81,.227,.054,.12,.295,red,39);
 }
 box(0,.807,.221,.48,.019,.291,paper,40);
 for(const s of pair)rod([s*.231,.838,.084],[0,.838,.24],.009,oak);
 box(.146,.827,.143,.069,.009,.079,red,40);
}

function typesetter(t){
 const {box,rod,k}=t;frame(t,dark);
 for(let i=0;i<3;i++){
   box(.561,.162+.172*i,.013,.431,.168,.684,oak,51);
   box(.561,.171+.172*i,.367,.412,.149,.063,dark,51);
   box(.561,.213+.172*i,.408,.175,.043,.041,brass,5);
 }
 box(-.267,.807,-.071,1.249,.05,.69,dark,51);
 for(let j=-3;j<=3;j++)box(-.267+j*.202,.847,-.071,.024,.081,.686,pine,51);
 for(let j=-2;j<=2;j++)box(-.267,.847,-.071+j*.164,1.237,.081,.023,pine,51);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const x=-.772+i*.202,z=-.317+j*.164;
   if((i*3+j+k)%9===2)continue;
   box(x,.856,z,.144,.043,.112,(i+j+k)%4?steel:brass,5);
   box(x,.899,z,.074,.014,.043,iron,5);
 }
 box(.637,.807,-.066,.441,.083,.644,paper,40);
 for(let i=0;i<7;i++)box(.61,.891,-.292+.065*i,i%3?.288:.179,.008,.02,iron,40);
 rod([-.736,.838,.36],[.273,.838,.36],.044,iron);
 box(-.711,.834,.34,.061,.092,.153,steel,5);
 box(.209,.833,.34,.055,.092,.136,brass,5);
}

function bakery(t){
 const {box,add,rod,k}=t;frame(t,oak);
 box(-.33,.807,.011,1.093,.046,.768,'#e7c792',51);
 for(let j=-1;j<=1;j++){
   const x=-.335+.341*j;
   add(oval,x,.906,-.041,.283,.224,.541,(j+k)%2?'#f2dcac':'#c88944',40);
   for(let i=-1;i<=1;i++)box(x,1.009-.01*Math.abs(i),-.04+i*.121,.144,.009,.018,paper,40,.31);
 }
 add(shaft,-.302,.906,.321,.81,.109,.109,oak,51);
 add(shaft,-.302,.906,.321,1.144,.049,.049,pine,51);
 add(round,.591,.95,-.175,.46,.284,.46,navy,42);
 add(round,.591,1.095,-.175,.422,.018,.422,paper,40);
 rod([.51,1.089,-.202],[.758,1.411,-.281],.044,oak);
 box(.586,.807,.239,.477,.064,.279,linen,41);
 for(const s of pair)box(.58,.871,.239+s*.082,.473,.008,.018,red,41);
}

function baker({box,add,rod,k}){
 for(const s of pair){
   for(const u of pair)box(.897*s,0,.396*u,.077,s<0?.909:.587,.083,oak,51);
   box(0,.229,.398*s,1.842,.156,.069,pine,51);
   box(.895*s,.343,0,.073,s<0?.491:.144,.756,oak,51);
 }
 box(0,.264,0,1.727,.226,.763,paper,41);
 add(pillow,-.637,.57,0,.442,.199,.667,paper,41);
 const wool=k%2?'#864036':'#46686a';
 const panels=[paper,linen,red,linen,wool,paper,wool,linen,wool,wool];
 quilts[k%3].forEach((mesh,i)=>add(mesh,0,.496,0,.984,1,1,panels[i],53));
 // Folded apron, pocket, ties and the baker's satchel.
 box(.473,.531,-.028,.392,.073,.489,paper,41);
 for(const s of pair)rod([.325,.609,s*.119],[.209,.582,s*.2],.019,linen);
 box(.492,.605,-.037,.174,.009,.218,linen,41);
 box(-.323,.004,.167,.662,.232,.483,dark,39);
 for(const s of pair)box(-.323+s*.181,0,.167,.058,.241,.492,pine,39);
 box(-.322,.097,.414,.18,.071,.027,brass,5);
}

function tunnelSeat({box,rod}){
 for(const s of pair){
   box(.709*s,0,0,.216,.071,.795,iron);
   box(.709*s,.063,0,.117,.416,.529,teal);
   rod([.709*s,.316,-.247],[.709*s,1.173,-.401],.067,iron);
   for(let j=0;j<2;j++)box(.709*s,.449,-.178+j*.384,.053,.296,.052,iron);
   box(.709*s,.731,.015,.074,.057,.503,steel,5);
 }
 for(let i=-2;i<=2;i++)box(0,.434,.144*i,1.921,.077,.124,i%2?oak:pine,51);
 for(let i=0;i<4;i++){
   box(0,.586+.149*i,-.272-.028*i,1.923,.126,.061,pine,51);
   for(const s of pair)box(.71*s,.618+.149*i,-.235-.028*i,.033,.033,.018,steel,5);
 }
 box(0,1.021,-.308,.26,.09,.037,teal);
 for(const s of pair)box(.089*s,1.04,-.284,.021,.049,.019,paper,40);
}

function base({box}){
 for(const s of pair){
   box(0,0,.654*s,2.843,.182,.198,black,44);
   for(let j=-2;j<=2;j++)box(j*.586,.116,.64*s,.117,.146,.264,steel);
 }
 box(0,.197,0,2.896,.12,1.727,iron);
}

function instruments({box,add,rod,k},x,y,z){
 box(x,y,z,.589,.461,.117,black,44);
 add(hub,x-.104,y+.234,z+.061,.312,.312,.076,steel,5);
 add(hub,x-.104,y+.234,z+.106,.251,.251,.022,paper,45);
 const a=.483+k*.381;
 rod([x-.104,y+.234,z+.122],[x-.104+Math.cos(a)*.098,y+.234+Math.sin(a)*.098,z+.122],.017,red);
 for(let j=-1;j<=1;j++)add(hub,x+.164,y+.232+.122*j,z+.081,.069,.069,.076,[red,paint,teal][j+1],45);
}

function generator(t){
 const {box,add,rod}=t;base(t);
 box(.652,.313,0,1.327,1.122,1.357,teal);
 add(shaft,-.599,.872,0,1.257,1.083,1.083,iron);
 for(let j=0;j<8;j++)add(shaft,-1.189+j*.151,.872,0,.044,1.136,1.136,j%3?steel:brass);
 for(const s of pair)box(-.606,.317,s*.429,1.22,.22,.148,paint);
 for(let j=0;j<8;j++)box(1.314,.47+j*.117,0,.04,.053,1.079,black,44);
 for(let j=-2;j<=2;j++)box(.649,1.433,j*.179,1.143,.041,.092,black,44);
 instruments(t,.434,.694,.716);
 for(let j=0;j<5;j++)box(.998,.704+j*.092,.684,.34,.041,.029,black,44);
 add(shaft,-.58,1.617,-.117,1.096,.303,.303,iron);
 for(const s of pair)add(round,-.614+s*.407,1.427,-.117,.126,.358,.126,brass);
 rod([-.99,1.612,-.116],[-1.214,1.779,-.117],.132,steel);
 box(0,.333,.746,2.56,.109,.047,paint);
}

function crusher(t){
 const {box,add,rod}=t;base(t);
 box(-.514,.311,0,1.518,1.21,1.138,'#92402a');
 add(hub,-.512,.994,.619,1.269,1.269,.249,iron);
 add(belt,-.512,.994,.776,1.213,1.213,1.363,paint);
 for(let s=0;s<8;s++){
   const a=s*Math.PI/4;
   rod([-.512,.994,.789],[-.512+.546*Math.cos(a),.994+.546*Math.sin(a),.789],.066,steel);
 }
 add(hub,-.512,.994,.832,.262,.262,.146,paint);
 add(hub,-.512,.994,.92,.124,.124,.044,black);
 box(.847,.315,0,.929,.383,1.24,teal);
 add(hub,.839,.966,0,.806,.806,1.289,teal);
 add(hub,.839,.965,.72,.437,.437,.228,steel);
 for(const s of pair){
   rod([-.411,.994+s*.566,.839],[.878,.965+s*.193,.839],.056,black);
   box(.875+.271*s,.391,.631,.093,.156,.087,brass);
 }
 for(let j=-3;j<=3;j++)box(-.524+j*.172,1.52,0,.102,.052,1.037,black,44);
 box(.112,.593,-.664,.286,1.148,.186,iron);
 box(.112,1.711,-.663,.297,.151,.196,paint);
}

function bindery(t){
 const {box,add,rod,k}=t;base(t);
 box(0,.306,-.095,2.55,.572,1.38,teal);
 box(0,.864,0,2.746,.096,1.602,steel,5);
 for(const s of pair){
   box(.796*s,.947,-.191,.143,.816,.617,iron);
   box(.796*s,.979,-.191,.158,.091,.635,brass);
   box(.836*s,.411,.611,.56,.311,.061,black,44);
   for(let j=0;j<4;j++)box(.836*s,.456+j*.065,.641,.46,.026,.03,steel);
 }
 box(0,1.69,-.191,1.866,.178,.656,teal);
 box(0,1.239,-.161,1.412,.118,.737,paint);
 add(round,0,1.679,-.161,.136,.674,.136,steel);
 add(belt,0,1.783,.194,.447,.447,.6,red,42);
 for(let i=0;i<3;i++)rod([0,1.783,.191],[.204*Math.cos(2.094*i),1.783+.204*Math.sin(2.094*i),.191],.033,steel);
 for(let i=0;i<3;i++){
   box(0,.96+i*.091,.115,1.004,.077,.718,paper,40);
   box(0,1.037+i*.091,.115,1.033,.014,.749,[dark,red,navy][(i+k)%3],41);
 }
 box(0,.967,.62,1.161,.081,.106,oak,51);
 for(let j=-5;j<=5;j++)box(j*.099,1.051,.62,.021,.015,j%2?.05:.086,brass,5);
 for(let i=0;i<2;i++)add(round,1.136,1.035,.407*i,.146,.144,.146,i?red:paint,45);
}

export const districtTrades={
 'Power generator':generator,'Typesetting desk':typesetter,'Baker bed':baker,
 'Barracks storage rack':barracks,'Bookbinding machine':bindery,
 'Bread preparation table':bakery,'Crusher drive':crusher,'Ferry post desk':mail,
 'Fish auction rack':auction,'Foot tunnel bench':tunnelSeat
};
