import {THREE as T,matrixAt} from './surface.js';

// Fittings are authored at their centre in metres, including the ceramic
// rim, controls and tubing. Everything joins the existing static batch.
const disc=new T.CylinderGeometry(.5,.5,1,12);
const door=new T.CylinderGeometry(.5,.5,1,28).rotateX(Math.PI/2);
const stud=new T.CylinderGeometry(.5,.5,1,6);
const up=new T.Vector3(0,1,0);
const tube=new T.CylinderGeometry(.5,.5,1,7);
const sides=[-1,1],rubber='#161b20',iron='#343c41',silver='#a2a8a7',cream='#e3d9bc',
  brass='#c98a38',red='#d63d21',blue='#1b5869',tile='#d7dfd9',black='#11181c';
function tools(b,x=0,z=0){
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
      b.add(tube,new T.Matrix4().compose(mid,q,new T.Vector3(t,len+t*.21,t)),c,.16);
    }
    b.finish(first,k);
  }
  return {add,box,run};
}

// Relay backup bank. Insulated links clear the vent plugs on each cover.
export function batteryBank(b,f){
  const {add,box,run}=tools(b);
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
        add(disc,x+u*.233,.846,z+.195*s,.122,.07,.122,u*s>0?red:black,45);
        add(stud,x+u*.233,.892,z+.195*s,.071,.036,.071,silver);
        if(u*s>0){
          box(x+.105,.816,z+.191*s,.072,.009,.018,cream,45);
          box(x+.105,.817,z+.191*s,.018,.009,.074,cream,45);
        }
      }
      for(let i=-2;i<=2;i++)add(stud,x+i*.099,.831,z-.147*s,.073,.038,.073,i===0?brass:silver);
      box(x,.39,z+.348*s,.409,.204,.012,cream,45);
      box(x,.516,z+.357*s,.406,.069,.01,brass,45);
      for(let k=0;k<3;k++)box(x-.048,.421+.031*k,z+.357*s,.255,.014,.01,black,44);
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
  box(1.125,1.013,.091,.23,.053,.286,'#ebae28',45);
  box(1.125,1.06,.074,.108,.112,.233,red,45);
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
  for(let i=0;i<4;i++)add(dome,.55+.06*i,.33+i*.029,-.284,.16,.104,.156,i%2?iron:'#998878',55);
}

function wash({box,add,run}){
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
    for(const a of sides)add(disc,x+a*.126,.764,-.378,.078,.059,.078,a===1?red:blue,45);
    box(.466*s,.461,.39,.711,.038,.023,iron);
  }
  box(0,.665,0,.058,.063,.743,iron);
  run([[-.88,.236,.187],[.882,.236,.187]],.073,'#794522');
  box(.761,.731,.371,.206,.052,.119,cream,23);
}

function sand({box,add,run}){
  box(0,0,0,1.911,.089,.931,iron);
  for(const s of sides){
    const x=.469*s;
    add(round,x,.516,-.034,.766,.768,.766,'#376666',42);
    add(dome,x,.893,-.034,.766,.292,.766,'#477777',42);
    for(const y of [.186,.843])add(round,x,y,-.034,.797,.056,.797,silver);
    add(round,x,1.036,-.034,.334,.111,.334,iron);
    for(let i=0;i<8;i++)add(stud,x+.133*Math.sin(i*.785),1.102,-.034+.133*Math.cos(i*.785),.037,.046,.037,brass);
    run([[x,1.06,0],[x,1.139,.401],[x,.443,.405],[0,.443,.405]],.081,'#9c7850');
    add(door,x,.765,.433,.17,.17,.039,cream);
    box(x,.743,.455,.011,.058,.011,black);
  }
  add(disc,0,.499,.409,.141,.055,.141,red,45);
}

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
  box(0,.471,.371,.432,.109,.022,brass,45);
}

function laundry({box,add}){
  // Paired front loaders. Keep the laundry room's working fixtures.
  for(const s of sides){
    const x=.49*s;
    box(x,0,0,.923,.106,.852,iron);
    box(x,.099,-.02,.953,.959,.805,tile,42);
    add(door,x,.528,.391,.685,.685,.09,iron);
    add(door,x,.528,.439,.562,.562,.047,silver);
    add(door,x,.528,.465,.492,.492,.044,'#15323a',43);
    box(x,.903,.39,.866,.123,.039,iron);
    box(x-.203,.922,.414,.284,.07,.024,'#8fbbc1',45);
    add(door,x+.234,.962,.417,.086,.086,.037,cream);
    box(x,1.048,-.02,.97,.046,.865,cream);
    if(s>0)for(let j=0;j<3;j++)box(x,1.095+j*.074,0,.563,.073,.439,j===1?blue:cream,17,j*.052);
  }
}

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
  if(seed<3)for(let j=0;j<2;j++)box(.93,.513+.047*j,.112,.129,.049,.295,j?cream:tile,17);
}

function cistern({box,add,run}){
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
