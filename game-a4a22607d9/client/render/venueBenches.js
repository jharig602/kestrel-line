// The benches use the same local metre axes as the fixed room fittings.
import {THREE as T} from './surface.js';
const sides=[-1,1],black='#1e272c',iron='#39444b',steel='#9da8aa',brass='#c99b56',
  dark='#55362b',oak='#91522f',ash='#cd9863',blue='#365574',pine='#2f6355',
  red='#aa3d2d',gold='#e7ae3b',paper='#f1e5c7',cream='#d9cdb4';
const pot=new T.CylinderGeometry(.5,.5,1,10);
const dial=pot.clone().rotateX(Math.PI/2),leaf=new T.SphereGeometry(.5,6,4);
const bulb=new T.SphereGeometry(.5,10,6);
function trestle({box},x,z,c,h=.752){
 for(const s of sides){
  for(const t of sides)box((x-.13)*s,0,(z-.109)*t,.093,h,.09,c,51);
  box((x-.13)*s,.107,0,.071,.082,z*2-.2,c,51);
 }
 box(0,h-.102,0,2*x-.21,.131,2*z-.158,dark,51);
 box(0,h,0,2*x,.081,2*z,c,51);
}
function growing(t){
 const {box,add,k}=t;trestle(t,1.408,.858,ash);
 for(const s of sides){
  box(1.338*s,.813,0,.051,.917,.078,iron);
  box(1.338*s,1.658,0,.049,.074,1.348,iron);
  box(0,1.699,s*.465,2.794,.081,.254,pine);
  box(0,1.669,s*.465,2.616,.036,.168,'#fff3c8',45);
  for(let j=-1;j<=1;j++){
   const x=.831*j,z=.39*s;
   box(x,.833,z,.79,.105,.707,'#784a31',26);
   box(x,.937,z,.743,.04,.662,'#43382b',55);
   for(const dx of [-.23,0,.23])for(const dz of sides){
    const X=x+dx,Z=z+dz*.148,y=1.061+.049*Math.sin(k+X*4+Z);
    box(X,.966,Z,.025,y-.904,.026,'#51692e',21);
    for(const a of sides)add(leaf,X+.048*a,y+.021*a,Z,.154,.092,.097,a===1?'#84a242':'#406333',21);
   }
   box(x+.271,.967,z+.261,.077,.25,.013,cream,40);
   box(x+.271,1.139,z+.261,.107,.059,.026,j===0?gold:pine,40);
  }
 }
}
function seedBank(t){
 const {box,add,k}=t;trestle(t,1.42,.873,oak);
 box(0,.824,-.734,2.77,.748,.088,dark,51);
 for(let j=0;j<4;j++)box(0,.832+j*.24,-.535,2.776,.04,.458,ash,51);
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.452;
  for(let j=0;j<3;j++){
   const y=.872+j*.24;
   box(x,y,-.511,.436,.19,.414,(i+j+k)%2?oak:dark,51);
   box(x,y+.042,-.298,.228,.105,.021,brass,5);
   box(x,y+.065,-.282,.168,.057,.021,paper,40);
   box(x,y+.021,-.27,.127,.036,.074,iron);
  }
 }
 for(const s of sides){
  const x=s*.949;
  box(x,.832,.28,.681,.23,.804,ash,51);
  for(let i=-2;i<=2;i++){
   const z=.286+i*.145;
   box(x,1.061,z,.541,.159+.035*(i%2),.084,i%2?cream:paper,40);
   box(x,1.19,z,.369,.049,.091,i%2?red:pine,40);
  }
 }
 for(const j of [-1,0,1]){
  add(pot,j*.266,.962,.004,.203,.261,.203,'#885135',42);
  add(pot,j*.266,1.108,.004,.214,.057,.214,steel,5);
 }
 box(-.079,.832,.478,.537,.021,.397,paper,40,-.103);
 for(let j=0;j<3;j++)box(-.1,.854,.44+j*.049,.269,.005,.011,blue,40,-.103);
}
function office(t){
 const {box}=t;trestle(t,.943,.437,dark,.724);
 for(let j=0;j<3;j++){
  box(-.563,.154+.184*j,-.011,.446,.17,.694,oak,51);
  box(-.563,.21+.184*j,.351,.124,.044,.069,brass,5);
 }
 box(.203,.805,.14,.752,.01,.456,'#2e4541',39);
}
function shiftRecords(t){
 const {box,rod,k}=t;office(t);
 for(let i=0;i<6;i++){
  const x=-.808+.139*i,h=.373+.042*((i+k)%3);
  box(x,.805,-.221,.129,h,.307,[blue,pine,red,dark][(i+k)%4],41);
  box(x,.805+h-.17,-.063,.094,.114,.012,paper,40);
  box(x,.862,-.063,.094,.017,.012,brass,5);
 }
 for(const s of sides){
  box(.181+.18*s,.818,.165,.357,.053,.397,oak,39);
  box(.181+.175*s,.871,.165,.333,.022,.367,paper,40);
  for(let j=-2;j<=2;j++)box(.181+.173*s,.894,.158+.054*j,.268,.005,.012,iron,40);
 }
 rod([.492,.916,.241],[.196,.916,.041],.021,red);
 box(.698,.802,-.174,.37,.201,.36,iron);
 for(let j=0;j<2;j++)box(.698,.849+.087*j,.011,.304,.048,.021,cream,40);
}
function shiftLead(t){
 const {box,add,rod,k}=t;office(t);
 box(-.61,.805,-.137,.422,.046,.352,iron);
 add(pot,-.662,.924,-.162,.214,.214,.214,red,42);
 add(dial,-.662,.941,-.032,.169,.169,.042,paper,45);
 rod([-.662,.94,-.005],[-.61,.987,-.005],.014,black);
 box(.159,.808,-.294,.887,.508,.082,blue);
 box(.159,.855,-.247,.801,.413,.023,'#203d40',43);
 for(let j=0;j<7;j++){
  const x=-.164+.103*j,y=.947+.045*((j+k)%5);
  box(x,.894,-.228,.063,y-.894,.022,j===5?gold:'#8fccae',45);
 }
 box(.123,.819,.081,.658,.071,.228,black,44);
 for(let j=-3;j<=3;j++)box(.123+.079*j,.89,.081,.061,.014,.169,steel);
 box(.71,.804,.11,.319,.061,.463,paper,40,.1);
 for(const s of sides)box(.71,.867,.103+s*.076,.193,.007,.026,blue,40,.1);
 rod([-.71,.838,.318],[-.492,.838,.087],.036,brass);
}
function toll(t){
 const {box,add}=t;
 box(0,0,0,1.887,.117,.863,black);
 box(0,.107,0,1.811,.779,.796,pine);
 for(let j=-6;j<=6;j++)box(j*.133,.139,.405,.041,.661,.035,'#4f7864');
 box(0,.865,0,1.946,.097,.911,oak,51);
 for(const s of sides){
  box(.894*s,.952,-.144,.049,.694,.081,brass,5);
  box(.607*s,1.064,-.149,.524,.513,.044,'#355766',43);
 }
 box(0,1.558,-.144,1.839,.087,.078,brass,5);
 box(0,1.384,-.139,.707,.179,.039,blue);
 box(0,.96,.166,.617,.041,.372,steel);
 box(0,.998,.166,.526,.016,.287,iron);
 for(let j=-1;j<=1;j++)add(pot,.121*j,1.037,.167,.088,.056,.088,brass,5);
 box(-.607,.96,.178,.381,.175,.312,black);
 box(-.607,1.123,.178,.33,.033,.271,steel);
 for(let i=-1;i<=1;i++)box(-.607+.088*i,1.151,.178,.059,.026,.099,i===0?red:paper,40);
 add(pot,.599,1.003,.163,.243,.08,.243,iron);
 add(bulb,.599,1.058,.163,.211,.169,.211,brass);
 add(pot,.599,1.156,.163,.046,.058,.046,iron);
}
function mess(t){
 const {box,add,k,index=0}=t;trestle(t,.955,.456,oak,.716);
 const setting=index%4;
 for(let j=-2;j<=2;j++)box(0,.796,.174*j,1.906,.02,.159,j%2?ash:'#ac7344',51);
 for(const s of sides){
  const x=.511*s;
  if(setting===1&&s===1){
   // A folded paper, a mug and one undisturbed place setting.
   box(x,.816,.066,.509,.027,.369,paper,40,-.18);
   box(x-.11,.844,.057,.223,.006,.271,steel,40,-.18);
   add(pot,x+.16,.916,-.256,.164,.198,.164,pine);
   add(pot,x+.16,1.016,-.256,.129,.01,.129,dark);
   continue;
  }
  if(setting===2||setting===3&&s<0){
   const z=s*.093;
   if(s<0){
    box(x,.816,z,.683,.043,.397,ash,51,.09);
    for(let j=-1;j<=1;j++)add(leaf,x+j*.155,.923,z,.214,.182,.263,j===0?gold:'#ae5726',40);
   }else{
    for(let i=0;i<4;i++)add(pot,x,.84+.041*i,z,.432,.049,.432,i%2?cream:steel,23);
    box(x-.271,.816,-.124,.145,.128,.228,paper,40,.18);
   }
   continue;
  }
  box(x,.816,0,.734,.036,.653,iron);
  box(x,.85,0,.684,.018,.599,steel);
  add(pot,x,.902,.053,.413,.07,.413,cream,23);
  add(pot,x,.943,.053,.332,.017,.332,(k+s)%3?'#a35527':'#838645',40);
  for(let j=-1;j<2;j++)add(leaf,x+j*.082,.959,.061,.089,.042,.063,gold,40);
  add(pot,x+.217,.935,-.174,.124,.14,.124,blue);
  add(pot,x+.217,1.006,-.174,.097,.01,.097,dark,39);
  box(x-.266,.875,.046,.039,.024,.344,iron,5);
 }
 add(pot,0,.957,-.175,.138,.281,.138,setting===2?pine:red);
 add(pot,0,1.116,-.175,.071,.058,.071,cream);
}
function pub({box,add,k}){
 box(0,0,0,1.899,.116,.834,dark,51);
 box(0,.109,0,1.843,.816,.756,oak,51);
 for(let i=-3;i<=3;i++)box(i*.257,.176,.385,.209,.617,.04,dark,51);
 box(0,.906,0,1.961,.125,.926,dark,51);
 box(0,1.025,0,1.904,.027,.853,'#bd7951',51);
 box(0,.166,.452,1.874,.047,.044,brass,5);
 for(const s of sides)box(s*.823,.149,.415,.047,.081,.108,brass);
 box(0,1.036,-.289,1.767,.112,.269,oak,51);
 for(let j=-4;j<=4;j++){
  const h=.203+.039*((k+j+6)%3),x=j*.164,c=[pine,'#7a401f',blue][(k+j+6)%3];
  add(pot,x,1.148+h/2,-.289,.126,h,.126,c,42);
  add(pot,x,1.19+h,-.289,.061,.117,.061,c,42);
  add(pot,x,1.243+h,-.289,.072,.036,.072,brass,5);
  box(x,1.213,-.226,.081,.083,.018,cream,40);
 }
 box(.097,1.051,.172,.628,.017,.318,black,44);
 for(let j=-1;j<=1;j++){
  add(pot,.118+j*.164,1.14,.18,.108,.146,.108,paper,23);
  add(pot,.118+j*.164,1.213,.18,.089,.011,.089,'#925224',40);
 }
}
function skiSchool({box,rod,k}){
 for(const s of sides){
  box(.892*s,0,0,.114,.098,.846,dark,51);
  box(.892*s,.082,-.144,.095,1.297,.109,oak,51);
  box(0,s<0?.078:1.051,-.14,1.858,.094,.097,oak,51);
 }
 box(0,0,.164,1.772,.093,.334,iron);
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.19,h=1.702-.159*(j>>1),c=[red,blue,gold,pine][((j>>1)+k)%4];
  const at=y=>[x,y,.188-y*.244];
  rod(at(.069),at(h),.134,c);
  rod(at(h),[x,h+.122,.297-h*.244],.113,c);
  box(x,h-.115,at(h)[2]+.068,.132,.043,.047,paper,42);
  for(const y of [.401,.667]){
   box(x,y,at(y)[2]+.072,.122,.091,.102,black,44);
   box(x,y+.054,at(y)[2]+.127,.073,.031,.023,steel);
  }
 }
}
export const venueBenches={
 'Germination bench':growing,'Seed storage bench':seedBank,'Shift records desk':shiftRecords,
 'Shift supervisor desk':shiftLead,'Toll counter':toll,'Union canteen table':mess,
 'Bar counter':pub,'Ski school rack':skiSchool
};
