import {THREE as T,matrixAt} from './surface.js';

// Fittings are authored at their centre in metres, including the ceramic
// rim, controls and tubing. Everything joins the existing static batch.
const disc=new T.CylinderGeometry(.5,.5,1,12);
const door=new T.CylinderGeometry(.5,.5,1,28).rotateX(Math.PI/2);
const stud=new T.CylinderGeometry(.5,.5,1,6);
const up=new T.Vector3(0,1,0);
const tube=new T.CylinderGeometry(.5,.5,1,7);
// Small cable runs use simpler, capped sections at each bend.
const jumper=new T.CylinderGeometry(.5,.5,1,5);
const sides=[-1,1],rubber='#161b20',iron='#343c41',silver='#a2a8a7',cream='#e3d9bc',
  brass='#c98a38',red='#d63d21',blue='#1b5869',tile='#d7dfd9',black='#11181c';
function tools(b,x=0,z=0,hose=tube){
  function box(u,y,v,w,h,d,c,k=5,a=0){
    const first=b.uv.length;
    b.box(x+u,y,z+v,w,h,d,c,a,.23);b.finish(first,k);
  }
  function add(mesh,u,y,v,w,h,d,c,k=5){
    const first=b.uv.length;
    b.add(mesh,matrixAt(x+u,y,z+v,w,h,d),c,.21);b.finish(first,k);
  }
  function run(points,t,c,k=5){
    const first=b.uv.length;
    for(let i=1;i<points.length;i++){
      const a=new T.Vector3(...points[i-1]),v=new T.Vector3(...points[i]).sub(a);
      const len=v.length(),q=new T.Quaternion().setFromUnitVectors(up,v.clone().normalize());
      const mid=a.addScaledVector(v,.5);mid.x+=x;mid.z+=z;
      b.add(hose,new T.Matrix4().compose(mid,q,new T.Vector3(t,len+t*.21,t)),c,.16);
    }
    b.finish(first,k);
  }
  return {add,box,run};
}

// Relay backup bank. Insulated links clear the vent plugs on each cover.
export function batteryBank(b,f){
  const {add,box,run}=tools(b,0,0,jumper);
  const seed=(f.x+3*f.y)%5,paint=['#31555a','#235563','#37647f','#594c35','#687463'][seed];
  for(const s of sides){
    box(0,0,s*.656,2.83,.158,.171,iron);
    box(s*1.325,.026,0,.12,.102,1.693,silver);
  }
  box(0,.15,0,2.85,.081,1.741,'#77736a',26);
  for(const s of sides){
    box(s*1.394,.22,0,.067,.14,1.719,iron);
    box(0,.224,.84*s,2.83,.119,.057,iron);
    for(let i=-6;i<=6;i++)box(i*.206,.249,s*.871,.135,.062,.015,i%2?'#eeb243':rubber,45);
    for(let j=-1;j<=1;j++){
      const x=j*.754-.301,z=s*.393;
      box(x,.235,z,.717,.49,.682,paint,42);
      box(x,.707,z,.737,.083,.707,rubber,44);
      box(x,.789,z,.676,.027,.624,'#343b40',44);
      for(const u of sides){
        box(x+u*.305,.308,z+.346*s,.029,.38,.027,iron);
        add(stud,x+u*.233,.846,z+.195*s,.122,.07,.122,u*s>0?red:black,45);
        add(stud,x+u*.233,.892,z+.195*s,.071,.036,.071,silver);
        // Moulded lifting bail, anchored between the terminals and vents.
        box(x+u*.209,.815,z,.061,.113,.063,black,44);
        box(x+u*.122,.816,z+.191*s,.072,.009,.018,cream,45);
        if(u*s>0)box(x+u*.122,.817,z+.191*s,.018,.009,.074,cream,45);
      }
      box(x,.914,z,.475,.041,.063,rubber,44);
      box(x,.912,z,.231,.046,.07,j===1?blue:'#bb772d',45);
      for(let i=-2;i<=2;i++)add(stud,x+i*.099,.831,z-.147*s,.073,.038,.073,i===0?brass:silver);
      box(x,.39,z+.348*s,.409,.204,.012,cream,45);
      box(x,.516,z+.357*s,.406,.069,.01,brass,45);
      box(x-.048,.447,z+.357*s,.255,.033,.01,black,44);
      if(j<1){
        const v=z+.195*s;
        run([[x+.233,.885,v],[x+.293,.963,v+.027*s],[x+.444,.959,v+.033*s],[x+.521,.885,v]],.049,iron,44);
      }
    }
  }
  run([[-1.288,.89,-.588],[-1.321,.973,-.416],[-1.318,.95,.41],[-1.288,.89,.588]],.051,black,44);
  // Disconnect with recessed meter, a safety handle and strain reliefs.
  box(1.123,.233,0,.445,.719,1.389,'#9e9a83',50);
  box(1.123,.951,0,.448,.058,1.389,iron);
  box(1.123,1.01,-.411,.325,.032,.282,black,44);
  box(1.123,1.043,-.411,.236,.006,.127,'#80b9ad',45);
  for(let i=0;i<5;i++)box(1.026+i*.044,1.049,-.411,.029,.007,.086,
    i>seed?iron:i<1?red:'#27543c',45);
  box(1.125,1.013,.091,.23,.053,.286,'#ebae28',45);
  box(1.125,1.06,.074,.108,.112,.233,red,45);
  box(1.125,1.16,.074,.185,.046,.298,red,45);
  box(1.125,1.206,.074,.107,.007,.033,cream,45);
  for(let i=0;i<5;i++)box(1.125,1.01,.34+i*.061,.31,.021,.032,rubber,44);
  for(const s of sides){
    run([[.686,.892,.588*s],[.77,1.03,.668*s],[.81,1.023,.756*s],[1.119,.817,.752*s],[1.119,.765,.65*s]],.061,s>0?red:rubber,s>0?45:44);
  }
}

// Separate art identities, even though maps still reserve an identical
// two-metre space for them. Inventory and rendering use this registry.
export const waterFixtures={
  spa:{name:'Spa plunge pool',material:'ceramic',build:spa},
  bores:{name:'Thermal spring',material:'granite',build:spring},
  baths:{name:'Miner wash trough',material:'steel',build:wash},
  laundry:{name:'Front-loading washer pair',material:'paint',build:laundry},
  cistern:{name:'Runoff cistern',material:'concrete',build:cistern},
  filter:{name:'Sand filter pair',material:'paint',build:sand},
  sump:{name:'Sump pump',material:'steel',build:sump}, // Classic tunnels only.
  vault:{name:'Pressure filter',material:'steel',build:pressure}
};
const dome=new T.SphereGeometry(.5,18,10);
const tank=new T.CylinderGeometry(.5,.5,1,24).rotateZ(Math.PI/2);
const round=new T.CylinderGeometry(.5,.5,1,24);
export function waterFixture(b,f){
  const fixture=waterFixtures[f.venue];
  if(!fixture)throw Error('Missing fixture for '+f.venue);
  fixture.build(tools(b,f.x+f.w/2,f.y+f.h/2),(f.x+f.y+f.z)%5);
}

// Surface markings follow the water planes and share their material.
// Shallow incomplete rings catch light around each incoming stream.
const swirl=new T.RingGeometry(.452,.5,18,1,.41,4.791).rotateX(-Math.PI/2);
function eddies(add,x,y,z,size){
  for(const s of sides){
    const d=size*(s<0?.55:1);
    add(swirl,x,y,z,d,1,d*.687,s<0?'#b3dcd9':'#6dadaa',59);
  }
}
function spring({box,add,run},seed){
  // Elliptical mineral well with a low dry-stone coping and inlet spout.
  add(round,0,.147,0,1.85,.292,.89,'#615540',19);
  add(round,0,.3,0,1.684,.028,.71,'#338e83',59);
  for(let j=0;j<23;j++){
    const t=j*Math.PI*2/23,x=Math.cos(t),z=Math.sin(t);
    const w=.16+.082*Math.abs(z),h=.154+.07*Math.sin(j*74+seed);
    box(.866*x,.223,.403*z,w,h,.149,['#8d7f6f','#9d907c','#b4a289','#857963'][j%4],55,Math.atan2(-.409*x,-.873*z));
  }
  run([[-.77,.29,-.249],[-.77,.56,-.249],[-.67,.582,-.219],[-.53,.548,-.184]],.076,brass);
  add(disc,-.528,.425,-.18,.031,.236,.031,'#9fcfcb',43);
  // A basal flange, a ceramic collar and a short diffuser on the inlet.
  add(disc,-.77,.391,-.249,.136,.041,.136,iron);
  add(disc,-.77,.436,-.249,.105,.049,.105,silver);
  add(disc,-.532,.511,-.181,.091,.055,.091,'#85542c');
  eddies(add,-.528,.319,-.181,.251);
  for(let j=0;j<7;j++){
    const x=.271+.161*Math.sin(j*4.63+seed),z=.126*Math.cos(j*3.45);
    add(disc,x,.316,z,.021+.006*j,.009,.021+.006*j,'#87c6ba',59);
  }
  // Two weathered entry stones and a descending brass handhold.
  for(const s of sides){
    box(.311*s,.289,.324,.326,.069,.162,'#ada089',55);
    add(disc,.311*s,.377,.332,.083,.056,.083,iron);
  }
  run([[-.311,.378,.332],[-.311,.528,.332],[-.273,.563,.332],
       [.273,.563,.332],[.311,.528,.332],[.311,.378,.332]],.033,brass);
  for(let i=0;i<4;i++)add(dome,.55+.06*i,.33+i*.029,-.284,.16,.104,.156,i%2?iron:'#998878',55);
}

function wash({box,add,run},seed){
  for(const s of sides){
    box(.723*s,0,0,.082,.618,.682,iron);
    box(.723*s,0,0,.154,.043,.784,iron);
  }
  box(0,.418,0,1.89,.254,.768,'#77898c');
  for(const s of sides){
    box(.466*s,.669,0,.84,.021,.623,'#658587',59);
    box(.923*s,.651,0,.073,.081,.804,silver);
    box(0,.651,.381*s,1.89,.081,.062,silver);
    const x=.48*s;
    run([[x,.61,-.391],[x,1.07,-.391],[x,1.116,-.325],[x,1.116,-.116],[x,1.047,-.087]],.047,silver);
    // Seat both tap stems in the rolled back lip.
    for(const a of sides){
      const u=x+a*.126;
      add(disc,u,.743,-.376,.049,.072,.049,brass);
      add(disc,u,.788,-.378,.078,.039,.078,a===1?red:blue,45);
      box(u,.804,-.376,.099,.016,.025,silver,5,a*.255);
    }
    add(disc,x,1.031,-.087,.064,.043,.064,iron);
    if(s===(seed%2?1:-1)){
      add(disc,x,.856,-.087,.021,.329,.021,'#a4dad7',43);
      eddies(add,x,.695,-.087,.356);
    }else{
      add(disc,x,.692,.011,.121,.008,.121,silver);
      for(let i=-1;i<=1;i++)box(x+.028*i,.696,.011,.014,.005,.069,iron);
    }
    // A short trap runs under the two bowls into their common outflow.
    run([[x,.43,.011],[x,.219,.011],[x,.176,.066],[x,.176,.142],[x,.237,.187]],.059,silver);
    add(disc,x,.392,.011,.144,.057,.144,brass);
    for(const t of sides)add(stud,x+.249*t,.734,.38,.034,.017,.034,brass);
    box(.466*s,.461,.39,.711,.038,.023,iron);
  }
  box(0,.665,0,.058,.063,.743,iron);
  run([[-.88,.236,.187],[.882,.236,.187]],.073,'#794522');
  box(.761,.731,.371,.206,.052,.119,cream,23);
}

function sand({box,add,run},seed){
  box(0,0,0,1.911,.089,.931,iron);
  for(const s of sides){
    const x=.469*s;
    // Compression rings meet the base plate below the cylinder.
    add(disc,x,.116,-.034,.759,.071,.759,black,44);
    add(round,x,.516,-.034,.766,.768,.766,'#376666',42);
    add(dome,x,.893,-.034,.766,.292,.766,'#477777',42);
    for(const y of [.186,.843])add(round,x,y,-.034,.797,.056,.797,silver);
    add(round,x,1.036,-.034,.334,.111,.334,iron);
    for(let i=0;i<8;i++)add(stud,x+.133*Math.sin(i*.785),1.102,-.034+.133*Math.cos(i*.785),.037,.046,.037,brass);
    run([[x,1.06,0],[x,1.139,.401],[x,.443,.405],[0,.443,.405]],.081,'#9c7850');
    add(washerDial,x,.765,.421,.225,.225,.047,iron);
    add(washerDial,x,.765,.448,.176,.176,.022,cream,45);
    const a=.396+.38*(seed+(s>0?1:0));
    run([[x,.765,.464],[x+.067*Math.cos(a),.765+.067*Math.sin(a),.464]],.012,red,45);
    for(let j=-1;j<=1;j++)box(x+.054*j,.791+.022*(1-Math.abs(j)),.462,.011,.018,.009,black,44);
    for(const h of [.591,.922])add(stud,x,h,.399,.119,.046,.119,silver);
    // Band-mounted level sight with amber and blue reference bars.
    const u=x+.197*s;
    box(u,.302,.283,.108,.447,.061,black,44);
    box(u,.345,.319,.052,.378,.018,cream,45);
    box(u,.345,.332,.037,.104+.031*seed,.012,'#58abac',45);
    for(let j=0;j<4;j++)box(u+.038*s,.38+.089*j,.323,.027,.013,.016,brass);
  }
  add(disc,0,.499,.409,.141,.055,.141,red,45);
  box(0,.526,.41,.237,.028,.048,red,45);
  for(const s of sides)for(const t of sides)add(stud,s*.857,.098,t*.367,.067,.034,.067,silver);
}

const studFace=stud.clone().rotateX(Math.PI/2);
function pressure({box,add,run}){
  for(const s of sides){
    box(s*.569,0,0,.128,.31,.76,iron);
    add(dome,s*.663,.537,0,.489,.729,.729,silver);
    add(tank,s*.625,.537,0,.054,.791,.791,iron);
    add(tank,s*.526,.537,0,.045,.769,.769,brass);
  }
  add(tank,0,.537,0,1.336,.74,.74,'#879390',5);
  run([[-.891,.518,0],[-.934,.516,0],[-.934,1.065,0],[.934,1.065,0],[.934,.516,0],[.891,.518,0]],.102,'#9c6034');
  add(door,.239,1.11,.096,.217,.217,.079,iron);
  add(door,.239,1.11,.141,.179,.179,.033,cream);
  box(.235,1.066,.163,.016,.078,.017,red,45);
  add(disc,-.308,1.149,0,.122,.178,.122,brass);
  for(let i=0;i<3;i++)box(-.308,1.232,0,.281,.036,.043,red,45,i*1.047);
  // Removable cartridge cover, lock bolts and a recessed drain cock.
  add(door,0,.535,.371,.49,.49,.138,iron);
  add(door,0,.535,.44,.391,.391,.047,blue,42);
  add(door,0,.535,.464,.208,.208,.037,brass);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    add(studFace,.216*Math.cos(a),.535+.216*Math.sin(a),.449,.043,.043,.037,silver);
  }
  box(0,.538,.485,.177,.031,.018,rubber,44);
  for(const s of sides){
    box(.568*s,.002,0,.271,.067,.855,iron);
    for(const q of sides)add(stud,.568*s,.071,q*.391,.054,.055,.054,brass);
    for(const h of [.636,.934])add(disc,.93*s,h,0,.134,.052,.134,iron);
    add(tank,.614*s,1.065,0,.064,.164,.164,silver);
    box(.385*s,.462,.369,.192,.137,.041,blue,42);
    for(let j=0;j<3;j++)box(.385*s,.482+j*.037,.392,.146-.023*j,.017,.016,cream,45);
  }
  add(disc,0,.134,0,.151,.171,.151,brass);
  box(0,.043,0,.279,.042,.061,red,45);
  run([[-.308,1.072,0],[-.308,.895,0]],.077,brass);
}

const drumLip=new T.RingGeometry(.411,.5,24);
const drumHighlight=new T.RingGeometry(.415,.472,6,1,.49,1.74);
const drumSeam=new T.RingGeometry(.384,.443,7,1,3.32,2.47);
const washerDial=new T.CylinderGeometry(.5,.5,1,10).rotateX(Math.PI/2);
function laundry({box,add},seed){
  // Slightly mismatched coin machines on a common plinth. A stepped
  // rubber gasket holds the blue port glass below its pressed metal rim.
  for(const s of sides){
    const x=.49*s;
    box(x,0,0,.923,.106,.852,iron);
    box(x,.099,-.02,.953,.959,.805,s>0?tile:'#d4c9ad',42);
    add(door,x,.528,.391,.685,.685,.09,iron);
    add(door,x,.528,.439,.58,.58,.047,rubber,44);
    add(door,x,.528,.462,.492,.492,.042,s>0?'#193c48':'#214552',43);
    add(drumLip,x,.528,.466,.676,.676,1,silver);
    add(drumLip,x,.528,.487,.494,.494,1,'#396776',43);
    add(drumHighlight,x,.528,.485,.408,.408,1,'#648482',43);
    add(drumSeam,x,.528,.485,.417,.417,1,'#10262a',43);
    box(x-.305,.429,.436,.073,.191,.045,iron);
    box(x+.274,.478,.444,.068,.179,.062,cream,42);
    box(x+.282,.507,.477,.038,.109,.017,rubber,44);
    box(x,.903,.39,.866,.123,.039,iron);
    box(x-.257,.918,.413,.272,.087,.018,cream,42);
    box(x-.257,.963,.424,.175,.023,.014,iron);
    box(x+.02,.923,.412,.184,.076,.021,'#142e34',43);
    for(let i=0;i<3;i++)box(x-.036+.051*i,.941,.426,.027,.035,.009,
      i===seed%3?brass:'#7dc8b4',45);
    add(washerDial,x+.234,.962,.417,.094,.094,.037,cream);
    box(x+.231,.959,.436,.011,.043,.007,black,44);
    add(washerDial,x+.36,.965,.418,.049,.049,.032,s>0?red:brass,45);
    box(x,.126,.382,.812,.029,.015,iron);
    for(let i=0;i<4;i++)box(x+.272,.169+i*.035,.382,.192,.014,.018,iron);
    box(x,1.048,-.02,.97,.046,.865,cream);
    box(x,1.095,-.395,.859,.036,.062,silver);
    for(const side of sides){
      box(x+side*.455,.41,-.402,.02,.487,.055,iron);
      box(x+.477*side,.245,-.02,.01,.033,.54,silver);
    }
  }
  // Striped towels with staggered folds and a worn blue laundry caddy.
  for(let j=0;j<3;j++){
    const y=1.095+j*.074,x=.49+(j-1)*.025;
    box(x,y,0,.563,.073,.439,j===1?blue:cream,17);
    for(const s of sides)box(x+s*.198,y+.004,0,.029,.069,.445,j===1?cream:'#bb7448',17);
  }
  box(-.51,1.094,.015,.412,.135,.304,blue,42);
  box(-.51,1.222,.015,.436,.021,.33,silver);
  box(-.51,1.244,.015,.368,.011,.264,'#29464d',44);
  for(let j=0;j<4;j++){
    const x=-.649+j*.092;
    box(x,1.259,-.01,.072,.052,.19,[cream,'#e37e3e',silver,cream][j],17);
    box(x,1.266,.031,.075,.047,.037,blue,17);
  }
  for(let j=0;j<3;j++)box(-.5+j*.051,1.095,.294,.076,.007,.045,j===1?silver:brass,45,.22*j);
}

const glint=new T.RingGeometry(.466,.5,15,1,Math.PI*.94,Math.PI*.94).rotateX(-Math.PI/2);
const ripple=new T.RingGeometry(.464,.5,24).rotateX(-Math.PI/2);
function spa({box,add,run},seed){
  const enamel=['#87aba4','#708994','#7eadae','#315c64','#abc2bf'][seed];
  const rim='#d6cbb3';
  box(0,0,0,1.868,.081,.864,iron);
  box(0,.073,0,1.937,.347,.926,enamel,23);
  box(0,.419,0,1.797,.027,.79,'#197e85',59);
  for(const s of sides){
    box(0,.409,.439*s,1.964,.105,.109,rim,23);
    box(.934*s,.409,0,.096,.105,.775,rim,23);
    for(let j=0;j<15;j++){
      const x=(j-7)*.127;
      box(x,.108,.468*s,.122,.26,.02,j%4===seed?blue:enamel,23);
      box(x,.366,.472*s,.124,.043,.023,j%2?cream:blue,45);
      if(j%3===1)box(x,.513,.439*s,.008,.003,.106,iron);
    }
    const x=-.579+s*.193;
    run([[x,.436,-.232],[x,.729,-.232],[x,.8,-.261],[x,.824,-.305],[x,.824,-.377],[x,.788,-.432],[x,.514,-.432]],.037,'#cbd4cf');
    add(disc,x,.529,-.432,.082,.032,.082,silver);
    add(disc,.648+.106*s,.546,-.425,.091,.069,.091,s>0?brass:silver);
  }
  for(const y of [.505,.637])run([[-.77,y,-.226],[-.389,y,-.226]],.023,silver);
  run([[.65,.51,-.426],[.65,.69,-.426],[.65,.74,-.382],[.65,.74,-.215],[.65,.704,-.18]],.047,silver);
  // Inlaid tide line, hot and cold caps and two grates in the coping.
  for(const s of sides){
    box(0,.448,.381*s,1.774,.018,.011,'#82cec1',23);
    box(s*.881,.448,0,.011,.018,.769,'#82cec1',23);
    add(disc,.648+.106*s,.582,-.425,.061,.013,.061,s>0?red:blue,2);
    box(s*.658,.513,.44,.288,.01,.074,silver);
    for(let i=-3;i<=3;i++)box(s*.658+i*.036,.523,.44,.017,.005,.056,iron);
  }
  for(let i=0;i<3;i++){
    const d=.104+i*.133;
    add(ripple,.65,.448,-.18,d,1,d*.82,i===1?'#45aca8':'#83d1be',59);
  }
  for(let i=0;i<3;i++)
    add(glint,-.12+i*.103,.448,.034+i*.056,.481-.073*i,1,.173,i?'#339798':'#72c0b4',59);
  box(-.128,.514,-.435,.261,.023,.095,'#9b7549',6);
  add(disc,-.17,.591,-.434,.075,.118,.075,'#2c6960',1);
  add(disc,-.17,.661,-.434,.051,.025,.051,brass);
  box(-.078,.539,-.434,.074,.038,.059,cream,17);
  if(seed<3){
    for(let j=0;j<2;j++)box(.915,.513+.047*j,.112,.129,.049,.295,j?cream:tile,17);
    for(const s of sides)box(.915,.606,.112+s*.101,.129,.006,.022,blue,17);
  }
}

const rimValve=new T.TorusGeometry(.451,.049,5,16);
function cistern({box,add,run},seed){
  box(0,0,0,1.944,.438,.936,'#747774',16);
  box(0,.432,0,1.819,.022,.79,'#374f4f',59);
  for(const s of sides){
    box(0,.417,.439*s,1.964,.09,.109,silver);
    box(.934*s,.417,0,.096,.09,.775,silver);
    box(0,.132,.468*s,1.84,.065,.035,iron);
    for(const x of [-.828,-.33,.33,.828]){
      box(x,.078,.465*s,.054,.394,.044,iron);
      box(x,.361,.49*s,.031,.032,.012,silver);
    }
  }
  run([[-.766,.48,-.418],[-.766,.883,-.418],[-.716,.926,-.402],[.516,.926,-.402],[.567,.87,-.362],[.567,.87,-.163],[.567,.729,-.129]],.095,'#85765a');
  add(disc,-.766,.681,-.416,.151,.084,.151,brass);
  // Outlet coupling, falling water, concentric ripples and surface glints.
  add(disc,.567,.748,-.13,.143,.053,.143,iron);
  add(disc,.567,.587,-.13,.058,.278,.058,'#78b2b7',43);
  eddies(add,.567,.458,-.129,.442);
  for(let i=0;i<4;i++)
    box(.047+.058*Math.sin(i*seed),.455,.097+.054*i,.154+.076*Math.sin(i+seed),.005,.009,'#6c9792',59);
  // Structural support near the elbow, plus the feed isolation wheel.
  run([[.216,.462,-.419],[.216,.929,-.419]],.065,iron);
  box(.216,.803,-.412,.137,.149,.108,iron);
  run([[-.766,.681,-.407],[-.766,.681,-.208]],.042,brass);
  add(rimValve,-.766,.681,-.205,.291,.291,.291,red,45);
  for(let j=0;j<3;j++){
    const t=2*Math.PI*j/3;
    run([[-.766,.681,-.205],[-.766+.128*Math.cos(t),.681+.128*Math.sin(t),-.205]],.018,red,45);
  }
  for(const s of sides){
    box(.008,.455,s*.422,.136,.087,.101,iron);
    add(stud,.008,.549,s*.422,.057,.021,.057,brass);
  }
  for(let i=0;i<8;i++)box(-.811+i*.073,.487,0,.035,.043,.804,iron);
  box(-.562,.52,0,.614,.04,.072,silver);
  box(.219,.297,.476,.293,.088,.027,brass,45);
}

// Classic tunnel layout. Keep the pit, intake and discharge separate
// from the closed filter vessel in the current vault.
function sump({box,add,run}){
  box(0,0,0,1.962,.26,.963,'#616a6e',16);
  box(0,.252,0,1.822,.018,.824,'#33453e',59);
  for(const s of sides){
    box(0,.248,.448*s,1.953,.094,.084,iron);
    box(.935*s,.248,0,.078,.093,.871,iron);
  }
  for(let j=0;j<10;j++)box(-.86+j*.091,.309,0,.044,.027,.813,silver);
  add(round,.469,.483,0,.456,.511,.456,'#c08630',42);
  add(dome,.469,.727,0,.447,.215,.447,iron);
  run([[.46,.475,0],[.054,.475,0],[.054,.943,0],[.054,.943,-.396]],.116,'#747a78');
  add(disc,.054,.712,0,.178,.068,.178,brass);
}
