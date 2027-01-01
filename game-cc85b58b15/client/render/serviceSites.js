import {THREE as T,matrixAt} from './surface.js';

// Local space of the site castings, before equipment turns and fits the batch.
const pair=[-1,1],iron='#404951',black='#172226',steel='#a7b6b5',gold='#dfa344',
  red='#b5412c',ivory='#f3e8c6',hide='#583324';
const drum=new T.CylinderGeometry(.5,.5,1,10);
const hub=drum.clone().rotateX(Math.PI/2);
const pipe=new T.CylinderGeometry(.5,.5,1,12,1,true).rotateZ(Math.PI/2);
const pipeEnd=new T.CircleGeometry(.5,12).rotateY(Math.PI/2);
const pipeBack=pipeEnd.clone().rotateY(Math.PI);
const plate=new T.BoxGeometry();
const types=new Set(['bagsCart','trolley','cart','snowmobile','spare','bits']);
export function serviceSites(b,kind){
  if(!types.has(kind))return;
  function box(x,y,z,w,h,d,c,tag=5,a=0){
    const start=b.uv.length;
    b.box(x,y,z,w,h,d,c,a,.22);
    b.finish(start,tag);
  }
  function add(geo,x,y,z,w,h,d,c,tag=5,a=0){
    const start=b.uv.length;
    const m=a?new T.Matrix4().makeRotationZ(a).scale(new T.Vector3(w,h,d)).setPosition(x,y,z):matrixAt(x,y,z,w,h,d);
    b.add(geo,m,c,.23);
    b.finish(start,tag);
  }
  if(kind==='bagsCart'){
    // Leather trunk bindings, clasp plates and necks of the bell cart.
    for(const s of pair){
      const x=s*.365,top=s<0?.943:.742;
      box(x,.432,0,.632,.019,.607,hide,17);
      for(const t of pair){
        box(x+t*.204,.291,0,.053,top-.275,.613,hide,17);
        box(x+t*.204,.39,.313,.072,.089,.021,gold);
        box(x+t*.204,.416,.328,.036,.036,.013,hide);
        box(s*.815,.343+t*.029,0,.106,.05,.105,hide);
        box(s*.815,1.24+t*.031,0,.092,.022,.098,hide);
        box(x+t*.095,top,.005,.034,.067,.059,gold);
        box(x+t*.285,top-.068,0,.046,.072,.611,'#b57f42');
      }
      box(x,top+.058,.005,.221,.035,.054,hide,17);
      box(x-.016,top-.17,.31,.139,.091,.013,ivory,4,.12);
      box(x-.016,top-.145,.326,.09,.016,.007,red,2);
      box(0,.19,s*.399,1.799,.022,.011,gold);
      box(s*.815,.28,0,.09,.045,.736,gold);
    }
    box(0,1.546,0,.458,.081,.093,hide,17);
  }else if(kind==='cart'||kind==='trolley'){
    for(const s of pair){
      for(const t of pair)add(hub,.65*s,.217,.44*t,.107,.107,.026,gold);
      box(-.919,.97,s*.363,.083,.056,.083,gold);
      box(-.919,1.02,s*.248,.093,.079,.174,'#252c30',7);
      if(kind==='cart'){
        // Each bundle is tied in its own skewed frame.
        const a=.064*s;
        function parcel(u,y,v,w,h,d,c,tag=6){
          box(.394*s+u*Math.cos(a)+v*Math.sin(a),y,v*Math.cos(a)-u*Math.sin(a),w,h,d,c,tag,a);
        }
        for(let i=-2;i<=2;i++)
          parcel(i*.133,.841,0,.126,.026,.726,i%2?'#d1a96e':'#ba8c5c');
        for(const t of pair){
          parcel(.213*t,.481,0,.045,.397,.749,'#37565a',5);
          parcel(.213*t,.876,.24,.077,.019,.085,steel,5);
          parcel(0,.532,.37*t,.647,.058,.021,'#98623c');
        }
        parcel(.013,.867,.018,.267,.009,.352,ivory,4);
        parcel(.013,.877,-.095,.221,.006,.062,red,2);
        for(const t of [-1,0,1])parcel(0,.877,.055+.043*t,.164,.006,.018,iron,2);
        box(0,.379,.458*s,1.804,.042,.005,iron);
      }else{
        // Long drain tubes on a braced steel bed, with open mouths.
        box(0,.464,.331*s,2.791,.043,.089,iron);
        box(0,.785,.415*s,2.831,.037,.045,black);
        for(const t of pair){
          box(1.24*t,.476,.433*s,.093,.341,.026,iron);
          box(1.24*t,.721,.447*s,.048,.046,.014,steel);
          for(let j=-1;j<=1;j++)add(plate,t*(.966+j*.104),.631,.436*s,.053,.237,.009,black,2,-.31);
          box(.68*t,.516,.438*s,.048,.295,.032,'#8c4829',17);
        }
        box(0,.518,.436*s,.538,.222,.017,iron);
        box(0,.577,.446*s,.356,.109,.012,ivory,2);
        for(const t of [-1,0,1])box(.072*t,.582,.453*s,.035,.1,.006,iron,2);
      }
    }
    if(kind==='trolley'){
      for(let i=0;i<5;i++){
        const top=i>=3,y=top?.814:.595,z=top?(i-3.5)*.25:(i-1)*.25;
        add(pipe,.148,y,z,2.457,.241,.241,i%2?'#627f85':'#456067');
        add(pipe,1.336,y,z,.089,.256,.256,steel);
        add(pipeEnd,1.382,y,z,1,.235,.235,black);
        add(pipeBack,-1.079,y,z,1,.241,.241,black);
      }
      for(const s of pair)for(const t of pair){
        const start=b.uv.length;
        b.limb([s*.68,.809,t*.435],[s*.68,.947,t*.195],.026,'#ab6631',.05);
        b.finish(start,17);
      }
      for(const s of pair)box(s*.68,.933,0,.055,.025,.392,'#ab6631',17);
    }
  }else if(kind==='spare'){
    // Rail wheelsets with raised flanges, axle boxes and hardwood chocks.
    for(const s of pair){
      const x=s*.475;
      for(const t of pair){
        add(hub,x,.471,t*.105,.265,.265,.105,iron);
        add(hub,x,.471,t*.387,.202,.202,.106,steel);
        add(hub,x,.471,t*.422,.146,.146,.048,black);
        box(x+t*.247,.008,0,.188,.122,.402,'#ae7742',6);
        box(x,.011,t*.166,.789,.049,.061,hide,6);
        box(x+t*.247,.126,0,.045,.018,.391,iron);
      }
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5,u=Math.cos(a),v=Math.sin(a);
        add(plate,x+.419*u,.47+.419*v,0,.034,.263,.159,'#717b78',5,a);
        if(j%2===0)add(hub,x+.141*u,.471+.141*v,0,.052,.052,.122,gold);
      }
    }
  }else if(kind==='bits'){
    for(let i=-3;i<=3;i++){
      const x=i*.242,y=.745+i*.063;
      add(drum,x,.271,0,.227,.081,.227,steel);
      add(drum,x,y-.052,0,.206,.053,.206,i<0?red:'#348285',2);
      add(drum,x,y-.108,0,.209,.033,.209,steel);
      for(const t of pair)box(x+t*.053,y+.009,.092,.037,.099,.026,hide);
      box(x,.23,.31,.183,.012,.111,ivory,4);
      box(x,.242,.31,.023*(i+4),.005,.039,iron,2);
    }
    for(const s of pair){
      box(.87*s,.22,0,.081,.237,.38,'#a57544',6);
      box(0,.338,s*.146,1.805,.097,.045,'#d1a66e',6);
      box(0,.052,s*.439,1.831,.042,.012,hide,6);
      for(const t of pair){
        box(.87*t,.018,.441*s,.086,.21,.007,iron);
        box(t*.867,.379,s*.174,.042,.034,.017,steel);
      }
    }
  }else if(kind==='snowmobile'){
    // The cast skids start 54 mm above grade. The track shoes and
    // replaceable ski runners close that gap without widening the sled.
    for(const s of pair)box(.918,0,s*.361,.846,.061,.083,iron);
    box(-.44,.033,0,1.772,.175,.538,black,7);
    for(let j=0;j<10;j++)box(-1.26+.178*j,0,0,.05,.151,.586,iron,7);
    for(let j=0;j<6;j++)box(-.81+.17*j,.639,0,.157,.04,.55,'#333739',7);
    box(-1.15,.341,0,.427,.249,.614,'#4e6456',2);
    box(-1.15,.571,0,.44,.043,.633,'#728773',2);
    box(.138,.65,0,.074,.218,.078,steel);
    add(plate,.88,.704,0,.649,.162,.675,'#ae301f',2,-.28);
    add(plate,1.123,.483,0,.224,.321,.63,iron,5,-.23);
    for(let i=0;i<4;i++)box(1.239-.012*i,.397+i*.05,0,.055,.023,.547,black);
    for(const s of pair){
      box(-1.15,.348,.191*s,.451,.28,.045,black,17);
      box(.118,.834,.206*s,.121,.091,.051,red,2);
      box(.869,.151,.36*s,.675,.038,.127,red,2);
      add(plate,.978,.252,.376*s,.44,.053,.061,steel,5,.476);
      add(plate,1.169,.247,.376*s,.396,.043,.052,iron,5,-.44);
      box(1.212,.607,s*.196,.048,.116,.176,ivory,1);
      box(.662,.475,.357*s,.56,.173,.023,black);
      for(let i=0;i<5;i++)add(plate,.46+i*.099,.561,.376*s,.041,.142,.018,iron,5,.28);
      box(.657,.386,.357*s,.793,.046,.024,ivory,2);
      add(plate,.494,.851,.263*s,.474,.034,.029,black,7,-.824);
      add(plate,.853,.803,.213*s,.58,.021,.082,ivory,2,-.28);
      box(-.356,.344,.319*s,1.12,.033,.165,iron);
    }
  }
}
