// Local metres. The plant room machines share castings and controls, just
// as the bridge and payroll furniture share joinery. No extra mesh batches.
import {THREE as T} from './surface.js';
const pair=[-1,1],iron='#37454b',ink='#142027',steel='#9eaeaa',brass='#c99547',
  teal='#236474',green='#306054',red='#b83b26',ochre='#e8ad41',ivory='#e6d8b7',
  oak='#985a30',walnut='#603925',birch='#ba8752',sky='#71cde4',mint='#94f4bc';
const upright=new T.CylinderGeometry(.5,.5,1,12);
const face=upright.clone().rotateX(Math.PI/2),long=upright.clone().rotateZ(Math.PI/2);
const spool=new T.CylinderGeometry(.5,.5,1,8).rotateX(Math.PI/2);
const bulb=new T.SphereGeometry(.5,12,7);
const rim=new T.TorusGeometry(.461,.039,5,16);
const flat=rim.clone().rotateX(Math.PI/2);

function plinth({box},c=iron){
  for(const s of pair){
    box(s*1.016,0,0,.39,.124,1.796,ink,44);
    box(0,.107,s*.76,2.808,.143,.164,c);
  }
  box(0,.23,0,2.839,.073,1.764,iron,5);
}
function gauge({add,rod,k},x,y,z,d){
  add(face,x,y,z,d,d,.108,ink,44);
  add(face,x,y,z+.055,d*.822,d*.822,.026,ivory,45);
  const a=.44+k*.363;
  rod([x,y,z+.07],[x+.355*d*Math.cos(a),y+.355*d*Math.sin(a),z+.07],.019,red);
  add(face,x,y,z+.077,.038,.038,.021,iron);
}
function wheel({add,rod},x,y,z,d,c){
  add(rim,x,y,z,d,d,d,c,42);
  for(let j=0;j<5;j++){
    const a=j*2*Math.PI/5;
    rod([x,y,z],[x+d*.46*Math.sin(a),y+d*.46*Math.cos(a),z],.044,c);
  }
  add(face,x,y,z,.151,.151,.121,brass);
}
function pipe({rod},c,d,...points){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],d,c);
}
function compressor(t){
  const {add,box}=t;
  plinth(t,red);
  // A horizontal receiver with dished heads, belt drive and finned cylinders.
  add(long,0,.831,0,1.969,.904,.904,red,42);
  for(const s of pair){
    add(bulb,s*.972,.831,0,.664,.887,.887,red,42);
    add(long,s*.947,.831,0,.048,.927,.927,iron);
    box(s*.705,.301,0,.191,.34,.824,ink,44);
  }
  box(0,1.242,0,1.767,.098,.574,iron);
  add(long,.458,1.554,0,.631,.401,.401,teal,42);
  for(let i=0;i<5;i++)add(long,.301+i*.092,1.554,0,.031,.449,.449,iron);
  box(.46,1.332,0,.548,.125,.27,steel);
  box(-.48,1.332,.006,.75,.23,.417,iron);
  for(const x of [-.682,-.269]){
    add(upright,x,1.779,.016,.246,.48,.246,ink);
    for(let i=0;i<5;i++)box(x,1.597+i*.071,.009,.348,.032,.368,steel);
    box(x,1.942,0,.312,.114,.348,red);
  }
  wheel(t,-.477,1.457,.329,.596,iron);
  add(face,.424,1.494,.275,.248,.248,.134,iron);
  for(const s of pair)pipe(t,ink,.052,[-.485,1.46+s*.27,.33],[.437,1.493+s*.099,.33]);
  pipe(t,brass,.057,[-.79,1.967,0],[-1.031,1.947,0],[-1.115,1.14,0]);
  gauge(t,.272,.836,.469,.331);
  box(-.373,.728,.444,.472,.18,.041,ivory,45);
  for(let i=0;i<3;i++)box(-.379,.755+i*.047,.468,.383-i*.067,.019,.012,ink,44);
}
function cooling(t){
  const {add,box,rod}=t;
  plinth(t);
  box(0,.301,0,2.706,1.16,1.498,'#718d91');
  for(const s of pair){
    const x=s*.658;
    box(x,.42,.745,1.213,.91,.06,ink,44);
    for(let j=-5;j<=5;j++)box(x+j*.101,.447,.797,.042,.837,.059,steel,5);
    for(let j=-1;j<=1;j++)box(x,.861+j*.298,.838,1.181,.036,.041,iron);
    // Recessed fan wells face up into the gameplay camera.
    add(upright,x,1.49,0,1.242,.102,1.242,iron);
    add(upright,x,1.538,0,1.101,.029,1.101,ink,44);
    for(let i=0;i<7;i++){
      const a=2*Math.PI*i/7;
      box(x+.293*Math.cos(a),1.549,.293*Math.sin(a),.447,.044,.158,'#78989d',5,-a+.415);
    }
    add(upright,x,1.599,0,.27,.138,.27,steel);
    add(flat,x,1.609,0,.931,.46,.931,iron);
    for(let j=-1;j<=1;j++)rod([x-.56,1.63,j*.233],[x+.56,1.63,j*.233],.027,iron);
    box(s*1.361,.389,.526,.063,.982,.201,iron);
  }
  box(0,1.049,.826,.396,.297,.109,teal);
  for(const s of pair)add(face,s*.086,1.196,.888,.101,.101,.061,s===1?red:mint,45);
}
function heating(t){
  const {box,add}=t;
  plinth(t);
  // A jacketed hydronic unit and its small red expansion vessel.
  box(-.41,.29,0,1.658,1.457,1.411,'#ddd3b4');
  box(-.41,1.743,0,1.699,.079,1.463,iron);
  add(upright,-.77,1.988,-.221,.495,.334,.495,steel);
  add(upright,-.77,2.135,-.221,.549,.085,.549,iron);
  add(upright,-.77,2.177,-.221,.447,.017,.447,ink,44);
  for(let i=-3;i<=3;i++)box(-.064,1.822,i*.134,.497,.015,.061,ink,44);
  box(-.41,1.21,.72,1.59,.437,.078,teal);
  gauge(t,-.911,1.417,.785,.334);
  for(const x of [-.519,-.223,.073]){
    add(face,x,1.406,.767,.183,.183,.088,ink);
    box(x,1.387,.817,.044,.079,.015,ivory,45);
  }
  for(let j=0;j<6;j++)box(-.398,.458+j*.109,.718,1.287,.059,.037,iron);
  add(upright,.905,1.045,0,.689,.846,.689,red,42);
  for(const s of pair)add(bulb,.905,1.045+s*.417,0,.685,.464,.685,red,42);
  add(upright,.905,1.049,0,.716,.068,.716,brass);
  pipe(t,brass,.135,[.905,.511,0],[.905,.36,0],[.31,.36,0]);
  pipe(t,brass,.109,[.905,1.61,0],[.905,1.982,0],[.226,1.982,0],[.226,1.772,0]);
}
function steam(t){
  const {add,box}=t;
  plinth(t,'#55453b');
  add(face,-.28,1.102,-.09,1.515,1.515,1.556,'#425654',42);
  for(const s of pair){
    add(face,-.28,1.102,-.09+s*.676,1.592,1.592,.085,brass);
    box(-.28+s*.52,.289,0,.194,.482,1.18,iron);
  }
  add(face,-.28,1.102,.693,1.337,1.337,.134,iron);
  add(face,-.28,1.102,.757,1.11,1.11,.054,ink,44);
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6;
    add(face,-.28+.605*Math.sin(a),1.102+.605*Math.cos(a),.795,.084,.084,.084,steel);
  }
  wheel(t,-.28,1.102,.857,.779,red);
  add(upright,-.28,1.955,-.449,.557,.351,.557,iron);
  add(upright,-.28,2.116,-.449,.628,.086,.628,steel);
  add(upright,-.28,2.16,-.449,.493,.014,.493,ink,44);
  for(const x of [.728,1.064]){
    add(upright,x,1.037,.125,.153,1.486,.153,brass);
    for(const h of [.415,.886,1.458])add(upright,x,h,.125,.236,.076,.236,iron);
    gauge(t,x,1.757,.186,.302);
  }
  pipe(t,brass,.117,[1.061,1.354,.125],[1.06,1.354,-.483],[.38,1.354,-.483]);
}
function transfer(t){
  const {add,box}=t;
  plinth(t,green);
  // A coupled electric motor and centrifugal pump with vertical discharge.
  for(const x of [-.689,.601])box(x,.289,0,.718,.294,.84,iron);
  add(long,-.695,.945,0,1.122,.836,.836,green,42);
  for(let j=-3;j<=3;j++)add(long,-.695+.12*j,.945,0,.052,.937,.937,teal,42);
  box(-.706,1.388,0,.551,.167,.419,iron);
  box(-.706,1.546,0,.582,.038,.452,ochre);
  add(long,.01,.945,0,.39,.461,.461,ochre,45);
  add(long,.574,.945,0,.826,1.103,1.103,teal,42);
  add(long,.926,.945,0,.128,1.154,1.154,iron);
  add(long,1.197,.945,0,.445,.511,.511,steel);
  add(long,1.383,.945,0,.076,.74,.74,green,42);
  add(long,1.425,.945,0,.041,.426,.426,ink,44);
  add(upright,.529,1.609,-.139,.413,.831,.413,teal,42);
  add(upright,.529,2.012,-.139,.662,.079,.662,steel);
  add(upright,.529,2.048,-.139,.313,.023,.313,ink,44);
  for(let j=0;j<6;j++)add(upright,.529+.262*Math.cos(j*Math.PI/3),2.066,-.139+.262*Math.sin(j*Math.PI/3),.058,.044,.058,brass);
  add(face,.532,1.68,.125,.122,.122,.468,iron);
  wheel(t,.532,1.68,.389,.507,red);
  gauge(t,.534,.947,.559,.339);
}

function table({box},c){
  for(const s of pair){
    box(1.055*s,0,0,.612,.083,1.685,ink,44);
    box(1.055*s,.08,0,.57,.674,1.546,c);
    for(let j=0;j<3;j++){
      box(1.055*s,.108+j*.211,.774,.502,.188,.045,iron);
      box(1.055*s,.213+j*.211,.812,.296,.039,.044,steel,5);
    }
  }
  box(0,.102,-.572,1.616,.555,.208,iron);
  box(0,.746,0,2.867,.089,1.818,c);
  box(0,.829,0,2.899,.058,1.827,steel,5);
}
function plates(t){
  const {box,add}=t;
  table(t,green);
  // Twin optical heads travel on the bridge over a glass negative.
  box(-.369,.887,.048,1.747,.091,1.398,ink,44);
  box(-.369,.978,.048,1.563,.031,1.239,'#cbcaa1',45);
  box(-.364,1.009,.126,1.372,.016,.978,'#254358',43);
  for(let i=0;i<29;i++){
    const d=i%7?.028:.063;
    box(-.981+(i*29%43)*.029,1.025,-.281+(i*13%37)*.023,d,.008,d,ivory,45);
  }
  for(const x of [-1.159,.436]){
    box(x,.899,-.434,.157,.984,.351,green);
    box(x,1.917,-.366,.168,.051,.519,steel);
  }
  box(-.361,1.807,-.421,1.842,.236,.399,iron);
  add(long,-.371,1.966,-.15,1.643,.081,.081,steel);
  box(-.386,1.641,-.146,.708,.42,.558,green);
  for(const s of pair){
    const x=-.385+.171*s;
    add(upright,x,1.531,-.048,.249,.307,.249,ink,44);
    add(upright,x,1.418,-.048,.272,.057,.272,brass);
    add(upright,x,1.309,-.048,.183,.197,.183,steel);
    add(face,x,1.812,.138,.183,.183,.118,iron);
    add(face,x,1.812,.207,.133,.133,.051,sky,43);
  }
  box(.949,.887,-.278,.699,.83,.809,iron);
  gauge(t,.938,1.388,.152,.481);
  for(let i=0;i<4;i++)box(.945,1.717,-.538+.153*i,.427,.011,.083,ink,44);
  for(const s of pair)add(upright,.937+s*.134,.944,.48,.207,.121,.207,s===1?red:brass,45);
}
function motor(t){
  const {box,rod,add}=t;
  table(t,red);
  box(0,.887,-.771,2.727,1.218,.147,iron);
  box(0,2.062,-.719,2.794,.094,.334,red);
  // Graduated box spanners hang over pistons and a clamped rotor.
  for(let i=0;i<7;i++){
    const x=-1.136+i*.21,L=.69-.063*i;
    add(spool,x,1.926,-.645,.053,.053,.174,brass);
    add(rim,x,1.878,-.627,.172,.172,.321,steel);
    box(x,1.825-L,-.626,.065,L,.042,steel,5);
    for(const s of pair)rod([x,1.834-L,-.625],[x+.065*s,1.738-L,-.625],.042,steel);
  }
  for(let i=0;i<4;i++){
    const x=.482+i*.204;
    box(x,1.572,-.656,.151,.041,.156,iron,5);
    box(x,1.344,-.621,.039,.531,.044,steel,5);
    add(upright,x,1.792,-.619,.115,.336,.115,i%2?red:ochre,42);
    add(upright,x,1.621,-.619,.141,.072,.141,ink);
  }
  for(let i=-1;i<=1;i++){
    const x=-.774+i*.351;
    add(upright,x,1.086,.231,.316,.394,.316,steel);
    for(let j=0;j<3;j++)add(upright,x,1.125+j*.052,.231,.325,.018,.325,ink);
    add(face,x,1.015,.391,.105,.105,.023,iron);
  }
  box(.711,.887,.212,.855,.087,.702,teal);
  box(.711,.97,.212,.415,.261,.447,iron);
  for(const s of pair)box(.711,1.138,.23+s*.211,.632,.277,.186,teal);
  add(long,.69,1.401,.221,1.142,.134,.134,steel);
  for(let i=-2;i<=2;i++)add(long,.687+.098*i,1.401,.221,.063,.411,.411,brass);
  add(face,.711,1.116,.629,.122,.122,.506,steel);
  box(.72,1.089,.829,.657,.056,.069,steel,5);
}
function rack({box},c,levels){
  for(const s of pair)for(const q of pair){
    box(1.367*s,0,.351*q,.127,.074,.151,ink,44);
    box(1.367*s,.06,.351*q,.077,1.936,.086,c);
  }
  for(const h of levels){
    box(0,h,0,2.853,.079,.865,c);
    box(0,h+.018,.443,2.792,.049,.034,steel,5);
    if(h<1.9)box(0,h+.069,-.363,2.686,.123,.051,iron);
  }
}
function aerial(t){
  const {box,add}=t;
  rack(t,teal,[.147,.822,1.41,1.934]);
  for(let j=0;j<6;j++){
    const x=-1.097+j*.431;
    add(upright,x,.483,.012,.147,.524,.147,brass);
    for(let i=0;i<4;i++)add(upright,x,.344+i*.097,.012,.313,.063,.313,ivory,45);
  }
  for(let i=-1;i<=1;i++){
    add(long,0,1.168,.014+.213*i,2.399,.194,.194,steel);
    for(const s of pair)add(long,s*.985,1.168,.014+.213*i,.104,.24,.24,brass);
  }
  for(const s of pair){
    box(s*.942,.899,0,.421,.173,.681,iron);
    box(s*.651,1.488,.023,1.206,.358,.603,green);
    box(s*.651,1.825,.023,1.249,.063,.619,ink,44);
    box(s*.651,1.591,.337,.424,.147,.028,ivory,40);
    for(const u of pair)box(s*.651+u*.452,1.528,.337,.063,.342,.033,brass,5);
  }
}
function inspection(t){
  const {add,box,k}=t;
  rack(t,iron,[.157,.668,1.274,1.937]);
  // Numbered inspection trays sit under divided evidence bins.
  for(let j=0;j<4;j++){
    const x=-.965+.641*j,c=[teal,'#876643',red,green][(j+k)%4];
    box(x,.236,0,.598,.326,.725,c);
    box(x,.508,0,.62,.067,.748,steel,5);
    box(x,.337,.364,.276,.104,.028,ink,44);
    box(x,.748,0,.591,.425,.644,'#b18e65',4);
    for(const s of pair)box(x+.193*s,.746,0,.056,.441,.659,iron);
    box(x,.889,.333,.193,.17,.022,ivory,40);
    for(let i=-1;i<=1;i++)box(x+i*.043,.93,.347,.021,.095,.011,ink,44);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.503;
    box(x,1.352,-.021,.448,.466,.622,i%2?teal:green);
    box(x,1.415,.285,.368,.279,.033,iron);
    add(face,x,1.556,.328,.209,.209,.047,steel);
    add(face,x,1.556,.364,.122,.122,.039,ink);
    box(x,1.727,.296,.329,.066,.016,ochre,45);
  }
}
function charts(t){
  const {add,box}=t;
  rack(t,walnut,[.127,.742,1.316,1.933]);
  for(let i=0;i<3;i++){
    const y=[.206,.821,1.395][i];
    for(let j=-3;j<=3;j++){
      const x=.368*j,z=.287+((j+3*i)%3)*.045;
      if(j!==3)box(x+.184,y,0,.04,.528,.704,birch,4);
      const c=[ivory,'#cbb588','#dfc5a1'][Math.abs(j+2*i)%3];
      add(spool,x,y+.166,z-.311,.314,.314,.673,c,40);
      add(spool,x,y+.166,z+.031,.151,.151,.032,'#724935',4);
      add(spool,x,y+.166,z+.049,.092,.092,.009,ink,44);
      box(x,y+.329,.038,.218,.044,.497,(j+i)%2?teal:green,40);
    }
  }
}
function tapes(t){
  const {add,box,k}=t;
  rack(t,iron,[.128,.643,1.176,1.937]);
  for(let i=0;i<2;i++)for(let j=0;j<15;j++){
    const x=-1.187+.169*j,y=.207+i*.515;
    const c=['#825135',ink,teal,green,ink][(j+3*i+k)%5];
    box(x,y,.007,.152,.407,.61,c,44);
    box(x,y+.104,.317,.116,.233,.021,ivory,40);
    box(x,y+.261,.331,.099,.042,.014,j%3?red:teal,45);
  }
  for(const x of [-.925,-.32,.32,.925]){
    add(face,x,1.558,-.008,.531,.531,.338,ink,44);
    for(const s of pair)add(face,x,1.558,s*.184,.565,.565,.042,steel);
    add(spool,x,1.558,.214,.166,.166,.043,brass);
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3+k*.419;
      add(spool,x+.161*Math.cos(a),1.558+.161*Math.sin(a),.221,.131,.131,.038,iron);
    }
    box(x,1.255,0,.45,.112,.421,iron);
  }
}

function desk({box},c,m=4){
  for(const s of pair){
    const x=s*.742;
    box(x,0,0,.376,.074,.834,ink,44);
    box(x,.072,0,.338,.623,.756,c,m);
    for(let i=0;i<3;i++){
      box(x,.094+i*.192,.387,.299,.171,.037,c,m);
      box(x,.192+i*.192,.412,.141,.031,.032,brass,5);
    }
  }
  box(0,.198,-.32,1.283,.446,.107,c,m);
  box(0,.688,0,1.934,.074,.938,c,m);
  box(0,.748,.435,1.929,.031,.058,ink,44);
}
function lamp({add,rod},x,z){
  add(upright,x,.788,z,.257,.057,.257,brass);
  rod([x,.801,z],[x,1.251,z],.044,brass);
  rod([x,1.233,z],[x,1.233,z+.21],.033,brass);
  add(long,x,1.218,z+.211,.406,.161,.161,green,42);
  add(long,x,1.157,z+.211,.357,.079,.076,'#ffe7a3',45);
  for(const s of pair)add(long,x+s*.204,1.217,z+.211,.035,.132,.132,brass);
}
function navigation(t){
  const {box,add,rod}=t;
  desk(t,oak);
  box(-.021,.762,.027,1.326,.022,.748,ivory,40);
  for(let i=-3;i<=3;i++)box(-.044+.163*i,.784,.012,.008,.006,.666,'#867360',40);
  for(let i=-2;i<=2;i++)box(-.011,.783,.024+i*.12,1.162,.006,.009,'#867360',40);
  pipe(t,teal,.039,[-.606,.802,-.117],[-.321,.802,.069],[-.198,.802,.223],[.061,.802,.184],[.297,.802,-.128],[.546,.802,-.218]);
  for(const s of pair){
    add(face,s*.693,.833,.177,.147,.147,.478,ivory,40);
    add(face,s*.693,.833,.419,.062,.062,.028,walnut,4);
    rod([.243,.812,.137],[.242+s*.132,.812,.335],.019,brass);
  }
  box(0,.762,-.387,1.224,.037,.065,brass,5);
  lamp(t,-.695,-.301);
  // Brass compass on its gimballed stand.
  add(upright,.687,.852,-.21,.362,.17,.362,iron);
  add(upright,.687,.943,-.21,.315,.054,.315,brass);
  add(upright,.687,.973,-.21,.244,.012,.244,ivory,45);
  rod([.61,.986,-.145],[.766,.986,-.279],.019,red);
}
function paymaster(t){
  const {add,box,rod}=t;
  desk(t,walnut);
  // Lockbox with a combination dial and an open counting tray.
  box(-.486,.762,-.123,.81,.611,.592,green);
  box(-.486,.821,.172,.693,.49,.065,iron);
  add(face,-.584,1.079,.222,.26,.26,.072,brass);
  add(face,-.584,1.079,.264,.192,.192,.036,ink,44);
  rod([-.584,1.079,.292],[-.55,1.151,.292],.022,ivory);
  box(-.251,.951,.254,.052,.255,.076,steel,5);
  box(-.498,1.368,-.132,.865,.061,.646,iron);
  box(.458,.762,.174,.82,.074,.447,oak,4);
  for(let i=0;i<4;i++){
    const x=.168+i*.196;
    box(x,.831,.164,.153,.026,.354,ink,44);
    box(x,.856,.164,.132,.059+.02*(i%3),.316,i%2?'#91a481':'#b4c3a3',40);
    box(x,.917+.02*(i%3),.164,.135,.009,.076,ivory,40);
  }
  for(let j=0;j<3;j++)box(.227,.762+j*.066,-.225,.412,.062,.302,j%2?red:walnut,4,j*.081);
  lamp(t,.689,-.331);
}
function wages(t){
  const {box,add}=t;
  desk(t,oak);
  // A typewriter carriage, exposed paper and brass-rimmed keys.
  box(-.378,.762,-.021,.923,.123,.618,green);
  box(-.378,.88,-.187,.855,.149,.289,ink,44);
  box(-.39,.986,-.219,.601,.433,.029,ivory,40);
  for(let j=0;j<5;j++)box(-.402,1.15+.044*j,-.201,.461-.046*(j%3),.011,.014,iron,40);
  add(long,-.38,1.061,-.126,.953,.137,.137,iron);
  for(const s of pair)add(long,-.38+s*.506,1.061,-.126,.066,.166,.166,brass);
  for(let i=0;i<3;i++)for(let j=-4;j<=4;j++)
    add(upright,-.38+.084*j+i*.015,.901,.018+i*.084,.067,.056,.067,ivory,45);
  box(-.349,.882,.261,.41,.046,.051,ink,44);
  box(.518,.762,.124,.713,.04,.508,green,4);
  for(const s of pair){
    box(.518+s*.169,.802,.124,.313,.025,.473,ivory,40);
    for(let j=-2;j<=2;j++)box(.518+s*.169,.827,.124+j*.075,.25,.007,.009,teal,40);
  }
  for(let i=0;i<4;i++){
    box(.173+i*.17,.762,-.302,.151,.243+i*.052,.22,[teal,walnut,red,green][i],40);
    box(.173+i*.17,.837,-.191,.114,.054,.016,ivory,40);
  }
}
function bridge(t){
  const {box,add,rod}=t;
  desk(t,teal,42);
  box(-.232,.761,-.204,1.424,.802,.442,iron);
  box(-.232,1.561,-.196,1.479,.071,.481,teal);
  add(face,-.481,1.164,.024,.718,.718,.078,ink,44);
  add(face,-.481,1.164,.064,.632,.632,.022,'#133e35',43);
  for(const d of [.218,.423,.599])add(rim,-.481,1.164,.077,d,d,.194,green,45);
  rod([-.481,1.164,.092],[-.295,1.388,.092],.022,mint);
  for(const [x,y] of [[-.359,1.376],[-.688,1.248],[-.56,.997]])box(x,y,.091,.047,.033,.013,mint,45);
  for(const y of [.983,1.338])gauge(t,.186,y,.031,.308);
  box(.728,.762,-.151,.423,.658,.481,teal);
  for(let i=0;i<5;i++)box(.728,1.067+.061*i,.096,.298,.031,.033,ink,44);
  for(const s of pair){
    box(.716+s*.081,.93,.103,.115,.074,.035,s===1?red:mint,45);
    rod([.725+s*.081,.772,.242],[.725+s*.081,1.032,.222*s+.203],.044,steel);
    add(bulb,.725+s*.081,1.032,.222*s+.203,.102,.102,.102,red,42);
  }
  add(face,-.017,1.037,.199,.103,.103,.366,steel);
  wheel(t,-.017,1.037,.366,.488,walnut);
}
export const plantRooms={
  'Navigation chart desk':navigation,'Paymaster desk':paymaster,
  'Wage clerk desk':wages,'Wheelhouse display':bridge,
  'Air compressor':compressor,'Cooling unit':cooling,'Heating boiler':heating,
  'Steam boiler':steam,'Water transfer pump':transfer,
  'Photographic plate reader':plates,'Motor pool service bench':motor,
  'Antenna parts rack':aerial,'Inspection rack':inspection,'Pilot chart rack':charts,
  'Tape shelves':tapes
};
