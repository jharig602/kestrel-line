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

export function basin(b,f){
  const {box,add,run}=tools(b,f.x+f.w/2,f.y+f.h/2);
  const seed=(f.x+f.y+f.z)%5;
  if(f.venue==='laundry'){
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
    return;
  }
  const spa=['spa','baths','bores'].includes(f.venue);
  const enamel=spa?['#87aba4','#708994','#7eadae','#315c64','#abc2bf'][seed]:'#6c797a';
  const rim=spa?'#d6cbb3':silver;
  box(0,0,0,1.868,.081,.864,iron);
  box(0,.073,0,1.937,.347,.926,enamel,spa?23:50);
  box(0,.419,0,1.797,.027,.79,spa?'#197e85':'#374f4f',59);
  for(const s of sides){
    box(0,.409,.439*s,1.964,.105,.109,rim,spa?23:5);
    box(.934*s,.409,0,.096,.105,.775,rim,spa?23:5);
    if(spa){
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
    }else{
      box(0,.132,.468*s,1.84,.065,.035,iron);
      for(const x of [-.828,-.33,.33,.828]){
        box(x,.078,.465*s,.054,.394,.044,iron);
        box(x,.361,.49*s,.031,.032,.012,silver);
      }
    }
  }
  if(spa){
    for(const y of [.505,.637])run([[-.77,y,-.226],[-.389,y,-.226]],.023,silver);
    run([[.65,.51,-.426],[.65,.69,-.426],[.65,.74,-.382],[.65,.74,-.215],[.65,.704,-.18]],.047,silver);
    if(seed<3)for(let j=0;j<2;j++)box(.93,.513+.047*j,.112,.129,.049,.295,j?cream:tile,17);
  }else{
    run([[-.766,.48,-.418],[-.766,.883,-.418],[-.716,.926,-.402],[.516,.926,-.402],[.567,.87,-.362],[.567,.87,-.163],[.567,.729,-.129]],.095,'#85765a');
    add(disc,-.766,.681,-.416,.151,.084,.151,brass);
    for(let i=0;i<8;i++)box(-.811+i*.073,.487,0,.035,.043,.804,iron);
    box(-.562,.52,0,.614,.04,.072,silver);
    box(.219,.297,.476,.293,.088,.027,brass,45);
  }
}
