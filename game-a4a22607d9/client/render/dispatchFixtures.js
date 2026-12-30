// Purpose-built fittings for the freight offices, border stores and mine.
import {THREE as T} from './surface.js';
const pair=[-1,1],oak='#925632',pine='#c48f59',walnut='#613c2a',steel='#9ba5a2',
  brass='#ce9f54',iron='#344147',black='#182326',blue='#365972',green='#326359',
  red='#b03a29',amber='#ebaa39',paper='#f1e3c5',mint='#81e5ad',drab='#656746';
const can=new T.CylinderGeometry(.5,.5,1,10);
const face=can.clone().rotateX(Math.PI/2),axle=can.clone().rotateZ(Math.PI/2);
const reel=new T.TorusGeometry(.44,.06,5,16);
const cap=new T.SphereGeometry(.5,8,5);
const roller=new T.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2);

function meter({add,rod,k},x,y,z,d){
  add(face,x,y,z,d,d,.064,black,44);
  add(face,x,y,z+.036,d*.814,d*.814,.026,paper,45);
  const a=.54+.38*k;
  rod([x,y,z+.05],[x+d*.343*Math.cos(a),y+d*.343*Math.sin(a),z+.05],.012,red);
  add(face,x,y,z+.056,.037,.037,.018,iron);
}

function docket({box,rod},x,y,z,turn){
  box(x,y,z,.281,.032,.356,walnut,51,turn);
  box(x,y+.032,z,.253,.016,.324,paper,40,turn);
  box(x,y+.048,z-.139,.109,.017,.04,steel,5);
  for(let j=0;j<4;j++)box(x-.016,y+.048,z-.064+j*.034,j===1?.118:.175,.004,.009,blue,40);
  rod([x+.073,y+.064,z+.111],[x+.147,y+.064,z-.036],.014,red);
}

// A varnished writing surface, raised edge and an actual knee opening.
function writingDesk({box},right,c){
  const side=right?1:-1;
  for(const s of pair)box(-side*.866,0,.318*s,.092,.721,.092,walnut,51);
  box(0,.24,-.325,1.744,.361,.048,c,51);
  box(side*.645,0,0,.485,.084,.699,walnut,51);
  box(side*.645,.075,0,.547,.639,.739,c,51);
  for(let j=0;j<3;j++){
    const y=.102+j*.192;
    box(side*.645,y,.372,.474,.168,.041,walnut,51);
    box(side*.645,y+.047,.399,.179,.076,.024,brass,5);
    box(side*.645,y+.07,.416,.113,.026,.023,iron);
  }
  box(0,.686,0,1.929,.076,.887,c,51);
  box(0,.737,.439,1.908,.033,.021,walnut,51);
  box(-side*.102,.762,.172,.857,.011,.424,green,24);
}

export function dispatchDesk(t){
  const {box,add,rod,k}=t;
  writingDesk(t,false,oak);
  // Enamel route diagram with three crossovers and paired signal lamps.
  box(0,.762,-.273,1.762,.381,.199,iron);
  box(0,.798,-.163,1.659,.301,.029,black,44);
  for(const s of pair){
    const y=.953+s*.072;
    box(0,y,-.145,1.556,.014,.012,paper,45);
    for(let i=0;i<5;i++)add(face,-.693+i*.344,y,-.13,.044,.044,.025,(i+k+s)%3?mint:red,45);
  }
  for(const x of [-.52,.01,.511])rod([x-.108,.885,-.14],[x+.108,1.022,-.14],.015,amber);
  box(.061,.773,.157,.945,.051,.386,iron);
  for(let j=-3;j<=3;j++){
    const x=.061+j*.123;
    box(x,.824,.163,.041,.013,.254,black,44);
    const z=(j+k)%2?.077:.244;
    rod([x,.83,.16],[x,.991,z],.024,steel);
    add(axle,x,.989,z,.074,.052,.052,j<0?red:j===0?amber:green,42);
  }
  docket(t,.741,.762,.137,.08);
  // Bakelite line telephone.
  box(-.642,.762,.132,.351,.102,.347,black,44);
  add(can,-.642,.875,.186,.206,.027,.206,steel);
  add(can,-.642,.893,.186,.107,.011,.107,black,44);
  for(const i of pair)add(can,-.642+i*.141,.91,.024,.114,.097,.114,black,44);
  box(-.642,.929,.024,.311,.055,.064,iron);
}

export function trainOrders(t){
  const {box,add,rod,k}=t;
  writingDesk(t,true,walnut);
  // Outgoing train order slips in brass-fronted pigeonholes.
  box(-.343,.762,-.358,1.051,.359,.086,walnut,51);
  for(let i=-2;i<=2;i++)box(-.343+i*.249,.762,-.227,.034,.361,.282,pine,51);
  for(let j=0;j<2;j++){
    const y=.762+j*.16;
    box(-.343,y,-.229,1.034,.034,.279,oak,51);
    for(let i=0;i<4;i++){
      if((i+j+k)%5===0)continue;
      const x=-.713+.246*i;
      box(x,y+.034,-.175,.199,.041+.024*((k+i+j)%3),.237,(i+j)%2?paper:'#d3aa76',40);
      box(x,y+.01,-.086,.092,.045,.027,brass,5);
    }
  }
  box(-.343,1.094,-.228,1.067,.038,.323,oak,51);
  // Bound timetable with two flags, brass message key and green shade.
  for(const s of pair){
    box(-.102+s*.153,.773,.181,.296,.048,.343,paper,40);
    for(let j=0;j<5;j++)box(-.113+s*.153,.821,.084+.043*j,.211,.007,.009,blue,40);
    box(-.102+s*.311,.78,.159+s*.061,.042,.025,.086,s<0?red:blue,40);
  }
  box(-.621,.762,.166,.336,.054,.219,walnut,51);
  for(const s of pair)add(can,-.635+s*.114,.854,.163,.063,.074,.063,brass);
  rod([-.731,.883,.164],[-.512,.914,.163],.032,steel);
  add(can,-.506,.925,.163,.089,.039,.089,black,44);
  add(can,.684,.786,-.241,.222,.048,.222,brass);
  rod([.684,.8,-.241],[.684,1.06,-.241],.034,brass);
  add(axle,.684,1.045,-.166,.379,.148,.148,green,42);
  box(.684,.987,-.127,.343,.023,.107,paper,45);
  docket(t,.642,.762,.151,-.114);
}

export function warehouseDesk(t){
  const {box,add,k}=t;
  writingDesk(t,false,oak);
  // Spring balance and a parcel with crossed ties under the bow.
  box(-.54,.762,-.061,.661,.102,.578,blue);
  box(-.54,.861,-.211,.186,.322,.116,blue);
  meter(t,-.54,1.066,-.138,.339,k);
  add(can,-.54,.913,.108,.116,.094,.116,iron);
  box(-.54,.951,.102,.431,.043,.326,steel,5);
  box(-.54,.994,.124,.294,.123,.209,'#b98650',52);
  box(-.54,.994,.124,.032,.13,.216,paper,28);
  box(-.54,.994,.124,.299,.132,.019,walnut,28);
  docket(t,.12,.773,.174,-.052);
  // Bound ledgers between steel bookends.
  box(.532,.762,-.197,.72,.028,.322,iron);
  for(const s of pair)box(.532+s*.337,.79,-.197,.034,.281,.318,iron);
  for(let j=0;j<6;j++){
    const x=.267+j*.107;
    box(x,.79,-.212,.093,.264+(j+k)%3*.039,.246,[green,red,walnut][j%3],24);
    box(x,.842,-.083,.068,.078,.015,paper,40);
  }
  add(can,.618,.859,.188,.162,.194,.162,green);
  add(can,.618,.956,.188,.144,.013,.144,black,44);
}

export function customsCounter(t){
  const {box,add,k}=t;
  // Brass interview grille with a clear pass-through, black stone
  // counter, sealed wickets and an ink pad for the customs stamp.
  box(0,0,0,1.781,.114,.719,walnut,51);
  box(0,.111,0,1.847,.722,.769,oak,51);
  for(let j=-2;j<=2;j++){
    box(.349*j,.178,.395,.304,.553,.023,walnut,51);
    box(.349*j,.216,.41,.244,.471,.023,oak,51);
  }
  box(0,.812,0,1.946,.087,.926,iron);
  box(0,.84,.458,1.902,.027,.019,brass,5);
  for(const s of pair){
    box(.899*s,.894,-.124,.083,.552,.087,walnut,51);
    for(let i=0;i<4;i++)box(s*(.311+i*.15),.899,-.124,.022,.491,.023,brass,5);
    box(.588*s,.923,-.124,.559,.052,.069,oak,51);
  }
  box(0,1.392,-.124,1.882,.074,.123,walnut,51);
  box(0,1.216,-.121,.658,.039,.05,brass,5);
  for(let i=-2;i<=2;i++)box(.109*i,1.245,-.124,.022,.156,.023,brass,5);
  box(0,.899,-.119,.519,.029,.548,steel,5);
  box(.021,.928,-.077,.323,.018,.389,paper,40,k*.02);
  box(.021,.946,-.023,.165,.012,.204,red,24);
  box(.021,.958,-.023,.071,.007,.082,brass,5);
  box(-.63,.9,.199,.262,.038,.163,walnut,51);
  box(-.63,.938,.199,.234,.014,.134,'#452657',24);
  box(-.392,.899,.243,.132,.036,.09,brass);
  add(can,-.392,.989,.243,.063,.117,.063,walnut,51);
  add(cap,-.392,1.044,.243,.117,.063,.101,walnut,51);
  add(can,.694,.912,.171,.202,.026,.202,black,44);
  add(cap,.694,.93,.171,.184,.167,.184,brass,5);
  add(can,.694,1.014,.171,.047,.045,.047,steel);
}

export function bondedRack({box,rod,add,k}){
  for(const x of [-1.393,0,1.393]){
    for(const s of pair){
      box(x,0,.381*s,.073,1.748,.075,blue);
      box(x,0,.381*s,.147,.064,.151,iron);
    }
    box(x,1.706,0,.106,.079,.858,blue);
  }
  for(const s of pair)rod([s*1.388,.131,-.398],[-s*1.388,1.691,-.398],.039,steel);
  for(let j=0;j<3;j++){
    const y=.092+.541*j;
    box(0,y,0,2.832,.061,.799,iron);
    box(0,y,.397,2.821,.065,.039,amber);
    for(let i=0;i<4;i++){
      if((j*2+i+k)%9===0)continue;
      const x=(i-1.5)*.674,h=.283+.063*((i+j+k)%3);
      box(x,y+.061,0,.582,h,.606,(i+j)%2?pine:'#b08253',52);
      for(const s of pair)box(x+.193*s,y+.061,0,.037,h+.013,.619,i%2?blue:green,39);
      box(x,y+.149,.313,.236,.114,.016,paper,40);
      box(x-.034,y+.206,.323,.126,.018,.009,black,40);
      box(x+.07,y+.164,.323,.049,.041,.01,red,40);
    }
  }
  // One locked bay, sliding wire gate on two tracks.
  for(const y of [.108,1.702])box(.683,y,.434,1.421,.047,.048,steel,5);
  for(let j=0;j<10;j++)box(.035+j*.143,.145,.434,.017,1.561,.017,steel,5);
  for(let j=0;j<6;j++)box(.683,.257+j*.254,.434,1.337,.018,.018,steel,5);
  box(.062,.838,.447,.192,.164,.048,black);
  add(face,.077,.932,.473,.081,.081,.032,brass,5);
}

export function converter(t){
  const {box,add,rod,k}=t;
  box(0,0,0,1.858,.129,.839,iron);
  box(0,.127,-.104,1.762,1.269,.593,green);
  box(0,1.39,-.089,1.828,.075,.67,steel);
  box(0,.231,.202,1.682,.678,.066,black,44);
  box(0,.964,.21,1.701,.359,.085,iron);
  // Three fused branches with differently thrown isolators.
  for(let j=-1;j<=1;j++){
    const x=j*.544;
    meter(t,x,1.141,.273,.286,(j+1+k)%6);
    for(const s of pair){
      box(x+s*.201,1.073,.255,.063,.134,.037,s<0?red:mint,45);
      box(x+s*.157,.303,.245,.09,.522,.029,'#bc693d',5);
      add(can,x+.148*s,1.488,-.071,.103,.049,.103,brass);
    }
    for(const y of [.381,.736]){
      box(x,y,.281,.284,.072,.116,steel,5);
      add(face,x,y+.035,.337,.166,.166,.054,brass);
    }
    add(can,x,.592,.306,.113,.298,.113,paper,13);
    const s=(j+k)%2===0?1:-1;
    rod([x,.418,.366],[x+s*.146,.695,.432],.043,steel);
    add(axle,x+s*.146,.695,.432,.132,.076,.076,s>0?red:black,44);
  }
  for(const s of pair)for(let j=0;j<5;j++)box(.888*s,.413+j*.12,-.094,.021,.058,.4,black,44);
  box(0,.125,.296,1.803,.091,.279,iron);
}

export function minePanel(t){
  const {box,add,rod,k}=t;
  box(0,0,0,1.811,.11,.767,iron);
  box(0,.104,-.113,1.694,.611,.498,blue);
  box(0,.698,0,1.905,.138,.869,amber);
  box(0,.824,.022,1.823,.054,.785,iron);
  box(0,.864,-.232,1.727,.748,.324,blue);
  box(0,1.573,-.228,1.805,.096,.409,amber);
  // Paired depth drums and an illuminated mine section in the centre.
  box(0,1.012,-.067,.45,.49,.029,black,44);
  for(const s of pair){
    const x=.536*s;
    box(.118*s,1.073,-.041,.017,.375,.016,steel);
    box(.118*s,1.219+s*(k-2.5)*.054,-.02,.088,.104,.028,s>0?mint:red,45);
    for(let i=0;i<5;i++)box(.174*s,1.11+.075*i,-.034,.074,.011,.017,paper,45);
    add(face,x,1.251,-.027,.497,.497,.149,black,44);
    add(reel,x,1.251,.059,.454,.454,.839,brass,5);
    for(let i=0;i<5;i++){
      const a=i*.4*Math.PI+s*k*.27;
      rod([x,1.251,.056],[x+.199*Math.cos(a),1.251+.199*Math.sin(a),.056],.022,i===0?red:steel);
    }
    add(face,x,1.251,.067,.126,.126,.089,steel);
    box(x,.878,.227,.468,.059,.288,blue);
    for(let i=-1;i<=1;i++)add(can,x+i*.123,.957,.213,.093,.054,.093,[mint,amber,red][1+i],45);
    for(let i=0;i<3;i++)box(x,.316+.082*i,.141,.382,.05,.031,black,44);
    for(let i=0;i<3;i++)box(x+.144*(i-1),1.621,-.21,.113,.067,.147,[mint,red,paper][1+i],45);
  }
  box(0,.878,.226,.266,.055,.344,black,44);
  rod([0,.913,.16],[0,1.177,.326],.042,steel);
  add(axle,0,1.177,.326,.225,.085,.085,red);
  for(const s of pair)rod([s*.751,.581,.118],[s*.751,.721,.38],.052,steel);
}

export function feedRollers(t){
  const {box,add,rod,k}=t;
  // Paired rails and cross rollers lead into a guarded pinch wheel.
  for(const s of pair){
    box(0,0,s*.714,2.803,.095,.182,iron);
    for(const i of pair)box(i*1.214,.081,s*.714,.14,.665,.153,green);
    rod([-1.218,.114,s*.714],[-.373,.696,s*.714],.049,steel);
    rod([1.218,.114,s*.714],[.373,.696,s*.714],.049,steel);
    box(0,.654,.694*s,2.819,.208,.161,green);
  }
  for(let j=-4;j<=4;j++){
    const x=.302*j;
    add(face,x,.817,0,.21,.21,1.287,steel);
    add(face,x,.816,0,.101,.101,1.623,iron);
    add(face,x,.816,.826,.061,.061,.028,brass);
  }
  for(const s of pair){
    box(.381,.784,s*.646,.241,.817,.17,iron);
    box(.381,1.021,s*.739,.165,.414,.026,steel);
    add(face,.381,1.343,s*.751,.177,.177,.069,red);
  }
  add(roller,.381,1.343,0,.219,.219,1.284,black,44);
  box(.381,1.434,0,.394,.213,1.544,amber);
  for(let i=-3;i<=3;i++)box(.381,1.647,i*.187,.333,.014,.076,iron,44,.275);
  // Rough bark and exposed rings, the cut end short of the aisle.
  add(axle,-.317,1.08,0,2.299,.339,.339,walnut,34);
  add(axle,-.319,1.08,0,2.304,.283,.283,pine,51);
  add(axle,-.317,1.08,0,2.313,.182,.182,oak,51);
  for(let i=0;i<4;i++){
    const a=i*.67+.47;
    rod([-1.427,1.08+.166*Math.sin(a),.166*Math.cos(a)],
      [.736,1.08+.166*Math.sin(a),.166*Math.cos(a)],.027,i%2?oak:walnut);
  }
  box(.977,.264,.677,.591,.329,.502,blue);
  for(const x of [.791,1.114])box(x,.541,.705,.057,.155,.161,iron);
  for(let i=0;i<4;i++)box(.979,.301+.064*i,.928,.429,.026,.015,black,44);
  box(1.214,.808,.675,.273,.119,.327,amber);
  add(can,1.214,.967,.675,.137,.081,.137,k%2?red:green,42);
}

export function refugeCot(t){
  const {box,add,rod,k}=t;
  // Folding camp frame, crossed steel legs with separate pivot bolts.
  for(const s of pair){
    for(const e of pair){
      rod([.831*s,.026,.32*e],[.643*s,.405,-.327*e],.037,steel);
      box(.831*s,0,.32*e,.077,.043,.08,black,44);
    }
    add(axle,.731*s,.203,0,.087,.061,.061,brass);
    add(axle,0,.402,.395*s,1.913,.054,.054,steel);
    add(face,.925*s,.403,0,.053,.053,.845,steel);
  }
  box(0,.373,0,1.857,.089,.802,drab,41);
  box(0,.461,0,1.785,.089,.74,'#9a9573',41);
  add(cap,-.672,.588,0,.433,.152,.634,paper,41);
  // Bivvy bag, boot end binding and a strapped medical roll.
  box(.2,.548,0,1.284,.079,.767,drab,53);
  for(let j=-2;j<=2;j++)add(axle,.203,.627,.153*j,1.237,.106,.153,k%2?drab:'#425647',53);
  add(face,.71,.738,0,.21,.21,.734,'#a95531',41);
  for(const s of pair)add(face,.71,.738,s*.241,.221,.221,.04,black,39);
  box(-.714,.038,.12,.49,.232,.468,red,39);
  for(const s of pair)box(-.714,s<0?.086:.141,.359,s<0?.043:.149,s<0?.159:.043,.018,paper,45);
  // Emergency lantern suspended from the folding head hoop.
  for(const s of pair)box(-.931,.42,.365*s,.044,.918,.043,iron);
  box(-.931,1.299,0,.044,.056,.768,iron);
  rod([-.931,1.315,.258],[-.762,1.315,.258],.032,iron);
  add(can,-.762,1.217,.258,.056,.203,.056,black);
  add(can,-.762,1.094,.258,.138,.208,.138,amber,45);
  for(const y of [.98,1.196])add(can,-.762,y,.258,.168,.045,.168,iron,44);
}

const pot=new T.CylinderGeometry(.5,.366,1,10);
const leaf=new T.SphereGeometry(.5,6,4).scale(.114,.397,.173);
const fans=Array.from({length:8},(_,i)=>leaf.clone().rotateZ(.92).rotateY(i*Math.PI/4));
export function winterPlanter({box,add,rod,k}){
  // Slatted growing bench, copper irrigation and a mix of terracotta
  // pots. Leaves radiate from actual stalks in multiple canopy layers.
  for(const s of pair){
    for(const q of pair)box(s*1.268,0,q*.69,.117,.624,.119,walnut,51);
    box(0,.247,s*.69,2.668,.084,.067,oak,51);
    box(0,.519,s*.797,2.842,.169,.076,green);
    box(s*1.381,.52,0,.082,.167,1.596,green);
  }
  for(let i=-4;i<=4;i++)box(0,.527,.17*i,2.734,.086,.161,pine,51);
  for(const x of [-.85,0,.85])rod([x,.831,-.685],[x,.926,-.492],.024,brass);
  rod([-1.324,.836,-.685],[1.324,.836,-.685],.044,brass);
  for(const s of pair)box(s*1.289,.607,-.686,.063,.255,.064,iron);
  for(let i=-1;i<=1;i++)for(const s of pair){
    const x=i*.85+s*.053,z=s*.345,h=s<0?.651:.476;
    add(pot,x,.741,z,.488,.26,.488,'#ac5637',13);
    add(can,x,.868,z,.531,.066,.531,'#c77a54',13);
    add(can,x,.903,z,.453,.019,.453,walnut,34);
    rod([x,.909,z],[x,.718+h,z],.03,green);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      add(fans[j],x-.156*Math.cos(a),.533+h+j*.012,z+.156*Math.sin(a),
        1,1,1,['#517535','#325b38','#69984c'][(k+j+i+3)%3],26);
    }
    const c=(k+i)%2?'#c75036':'#f1c56e';
    add(cap,x,.718+h,z,.179,.169,.179,c,26);
    add(cap,x-.095,.724+h,z+.033,.126,.111,.126,c,26);
    box(x+.133,.904,z+.158,.019,.179,.019,oak,51);
    box(x+.133,1.02,z+.158,.13,.075,.026,paper,40);
  }
}

// The screen-house operator can see all three discharge belts from
// one station. The panel repeats the chute colours on the feeder keys.
export function oreScreen(t){
  const {box,add,rod,k}=t;
  const ochre='#c78529',paint='#325460',light='#9daaa6',signal=[mint,amber,'#72c7db'];
  box(0,0,-.021,1.851,.093,.816,iron);
  box(0,.086,-.113,1.696,.608,.593,paint);
  box(0,.651,.012,1.914,.142,.895,ochre);
  box(0,.793,.004,1.881,.044,.851,iron);
  box(0,.695,.457,1.782,.067,.034,black,44);
  for(const s of pair)for(let j=0;j<4;j++){
    const x=s*(.618+j*.063);
    rod([x,.699,.478],[x+s*.034,.758,.478],.018,amber);
  }
  // A pair of louvred service doors with a recessed catch and kick plate.
  for(const s of pair){
    const x=s*.414;
    box(x,.141,.195,.771,.463,.034,iron);
    box(x,.168,.215,.713,.413,.027,paint);
    for(let j=0;j<4;j++)box(x,.232+j*.063,.237,.476,.028,.027,black,44);
    box(x-s*.233,.483,.243,.106,.049,.046,steel,5);
    box(x,.103,.276,.749,.062,.137,iron);
    for(const z of [-.309,.091]){
      box(s*.851,.298,z,.027,.163,.052,steel,5);
      box(s*.851,.251,z,.027,.053,.084,ochre);
    }
  }
  // The centre mimic diagram branches from a hopper into three grades.
  box(0,.836,-.221,1.772,.556,.389,paint);
  box(0,1.361,-.198,1.841,.067,.472,iron);
  box(0,.923,-.022,.788,.397,.055,black,44);
  box(0,.948,.008,.711,.343,.017,'#16413d',43);
  box(0,1.226,.021,.245,.034,.017,paper,45);
  for(const s of pair){
    rod([s*.104,1.229,.021],[s*.042,1.155,.021],.017,paper);
    box(s*.625,1.418,-.19,.435,.031,.319,black,44);
    for(let j=-2;j<=2;j++)box(s*.625,1.45,-.19+j*.057,.355,.01,.023,steel,5);
    meter(t,s*.622,1.131,-.009,.316,s<0?k:5-k);
    for(const q of pair){
      const x=s*.622+q*.088;
      rod([x,1.198,.044],[x+q*.012,1.214,.044],.011,q===1?red:iron);
    }
    for(let i=-1;i<=1;i++)add(face,s*.622+.094*i,.926,-.008,.062,.062,.066,i===0?amber:black,45);
  }
  box(0,1.13,.021,.518,.021,.019,paper,45);
  for(let i=-1;i<=1;i++){
    const x=i*.24,c=signal[i+1];
    box(x,1.069,.021,.016,.071,.017,paper,45);
    box(x,1.012,.024,.153,.024,.014,c,45);
    for(const s of pair)add(face,x+s*.074,1.024,.033,.042,.042,.022,c,45);
    // Matching annunciators stand proud of the top bezel.
    box(x,1.425,-.187,.214,.041,.174,black,44);
    box(x,1.466,-.187,.164,.049,.116,(k+i+3)%4?c:iron,45);
    box(x,.837,.227,.197,.047,.313,paint);
    box(x,.884,.201,.041,.011,.189,black,44);
    const v=.157+.032*((k+i+4)%4);
    box(x,.894,v,.123,.039,.056,light,5);
    box(x,.934,v,.11,.007,.013,black,44);
    box(x,.883,.342,.101,.034,.042,c,45);
  }
  // A mushroom stop under a safety hoop, and two rotary speed trims.
  add(can,.684,.861,.204,.251,.053,.251,ochre);
  add(can,.684,.907,.204,.103,.066,.103,iron);
  add(can,.684,.96,.204,.172,.067,.172,red,42);
  for(const s of pair){
    rod([.684+s*.139,.833,.131],[.684+s*.139,1.042,.131],.024,steel);
    add(can,-.648+s*.092,.859,.209,.142,.061,.142,black,44);
    add(can,-.648+s*.092,.905,.209,.095,.049,.095,steel);
    box(-.648+s*.092,.93,.209,.022,.009,.071,black,44,s*.49);
  }
  rod([.545,1.042,.131],[.823,1.042,.131],.024,steel);
}

// The transit bay takes a pallet per opening. Cross bearers leave real
// fork pockets visible under the loads; empty slots expose the back X.
export function transitRack({box,rod,k}){
  const upright='#355872',orange='#d2742d',zinc='#9da7a2',strap='#3d5049';
  const wood=['#b47a46','#c99661','#b88752'];
  for(const s of pair){
    const x=s*1.396;
    for(const q of pair){
      box(x,0,.393*q,.151,.073,.149,iron);
      box(x,.067,.393*q,.084,1.789,.078,upright);
      box(x,.087,.436*q,.106,.262,.041,orange);
      box(x,.081,.448*q,.123,.076,.037,iron);
      for(const y of [.631,1.456])box(x,y,.433*q,.027,.126,.014,black,44);
    }
    for(const y of [.215,1.001,1.746])box(x,y,0,.074,.043,.803,zinc,5);
    rod([x,.241,-.37],[x,.997,.369],.031,zinc);
    rod([x,.997,.369],[x,1.761,-.37],.031,zinc);
    rod([x,.232,-.407],[-x,1.738,-.407],.029,zinc);
  }
  for(let j=0;j<2;j++){
    const y=.133+j*.814;
    for(const s of pair){
      box(0,y,.356*s,2.787,.108,.093,orange);
      box(0,y+.078,.404*s,2.784,.02,.019,'#efaa54');
      for(const q of pair){
        box(q*1.312,y-.028,s*.413,.083,.157,.038,upright);
        box(q*1.312,y+.031,s*.438,.033,.034,.017,zinc,5);
      }
    }
    for(const side of pair){
      const x=side*.652;
      // Individual bearers plus a stencil on the outward beam.
      for(const s of pair)box(x+s*.401,y+.028,0,.09,.08,.723,iron);
      box(x,y+.014,.405,.23,.059,.015,paper,40);
      for(let b=0;b<3;b++)box(x-.068+.04*b,y+.022,.414,.014,.04,.009,black,40);
      box(x+.062,y+.022,.414,.048,.039,.009,side<0?blue:red,40);
      const type=(k+2*j+(side>0?1:0))%4;
      if(type===3&&k%3===0)continue;
      const deck=y+.108;
      for(const q of [-1,0,1])box(x+q*.497,deck,0,.099,.099,.812,oak,51);
      for(let i=-2;i<=2;i++)box(x,deck+.098,i*.162,1.161,.041,.143,wood[(k+i+3)%3],51);
      const top=deck+.139;
      if(type===0){
        // Reusable zinc-cornered crate with diagonal timber batten.
        box(x,top,0,1.109,.483,.706,wood[k%3],51);
        for(let i=-1;i<=1;i++)box(x,top+.48,i*.224,.943,.017,.212,wood[(k+i+3)%3],51);
        for(const s of pair){
          box(x+.499*s,top+.005,0,.063,.499,.745,iron,5);
          box(x,top+(s>0?.417:.016),.362,1.049,.064,.035,pine,51);
        }
        rod([x-.449,top+.052,.371],[x+.449,top+.462,.371],.051,pine);
        box(x+.261,top+.099,.383,.216,.121,.016,paper,40);
        box(x+.261,top+.147,.394,.132,.027,.009,red,40);
      }else if(type===1){
        // Strapped transit trunk with a lid seam and two brass catches.
        box(x,top,0,1.087,.377,.711,green);
        box(x,top+.377,0,1.108,.081,.722,iron);
        box(x,top+.455,0,1.028,.017,.632,'#577368');
        box(x,top+.473,-.107,.307,.012,.176,paper,40);
        box(x-.019,top+.486,-.119,.213,.005,.017,black,40);
        for(const s of pair){
          box(x+s*.365,top,0,.06,.479,.736,strap,39);
          box(x+s*.365,top+.32,.373,.089,.103,.024,brass,5);
        }
        box(x,top+.204,.362,.263,.126,.024,black,44);
        box(x,top+.271,.381,.193,.029,.025,zinc,5);
      }else{
        for(const s of pair){
          const u=x+s*.277,h=.342+.062*((j+(s>0?1:0)+k)%3);
          box(u,top,0,.531,h,.708,wood[(k+j+s+3)%3],52);
          box(u+s*.131,top,0,.054,h+.008,.719,type===2?strap:paper,39);
          box(u-s*.053,top+.116,.361,.179,.103,.014,paper,40);
          box(u-s*.053,top+.171,.371,.118,.018,.009,black,40);
        }
      }
    }
  }
}
