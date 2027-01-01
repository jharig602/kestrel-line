import {kitFixtures} from './kitFixtures.js';
import {worksFixtures} from './worksFixtures.js';
import {lodgings} from './lodgings.js';
import {plantRooms} from "./plantRooms.js";
import {venueBenches} from './venueBenches.js';
import {technicalRooms} from './technicalRooms.js';
import {quarters} from './quarters.js';
import {districtTrades} from './districtTrades.js';
import {serviceRooms} from './serviceRooms.js';
// Purpose-built trade fixtures. All parts share the room batch, shadow
// pass and the existing plated, painted, glass and timber finishes.
import {THREE,matrixAt} from './surface.js';
import {serviceRig,paperFinishingRack,papermaker,paperRollers,transmitter,windingControls} from './productionFixtures.js';
import {chaletBed,chaletLoft} from './chaletBeds.js';
import {oreScreen,transitRack,bondedRack,trainOrders,warehouseDesk,converter,minePanel,dispatchDesk,feedRollers,refugeCot,customsCounter,winterPlanter} from './dispatchFixtures.js';
import {roleDesign} from './fixtureRoles.js';

const iron='#3b4649',black='#192329',steel='#a1aca8',paper='#ede2c4';
const teal='#28616a',oak='#91542e',red='#b33929',gold='#edaa42',mint='#9fefb6';
const pair=[-1,1];
const pot=new THREE.CylinderGeometry(.5,.5,1,10);
const dial=pot.clone().rotateX(Math.PI/2);
const roll=pot.clone().rotateZ(Math.PI/2);
const drum=new THREE.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const rim=new THREE.TorusGeometry(.433,.067,6,20);
const mic=new THREE.SphereGeometry(.5,9,6);

function bench({box},c){
  for(const s of pair){
    box(.794*s,0,0,.236,.061,.783,black,44);
    box(.794*s,.057,0,.119,.566,.679,c);
  }
  box(0,.137,-.282,1.531,.328,.063,iron);
  box(0,.612,0,1.932,.089,.903,c);
  box(0,.69,.419,1.914,.051,.083,black,44);
}

function onAir(t){
  const {box,add,rod,k}=t;
  bench(t,teal);
  // Counterweighted boom, grille and a suspended pop screen.
  add(pot,-.814,.725,-.239,.196,.055,.196,iron);
  rod([-.814,.741,-.239],[-.814,1.254,-.239],.042,steel);
  for(const h of [1.211,1.272])rod([-.81,h,-.24],[-.337,h+.211,.081],.026,black);
  add(dial,-.817,1.246,-.244,.123,.123,.085,gold);
  rod([-.337,1.483,.081],[-.337,1.312,.081],.034,iron);
  add(mic,-.337,1.243,.081,.175,.279,.175,steel);
  add(pot,-.337,1.23,.081,.178,.053,.178,black);
  rod([-.342,1.324,.089],[-.337,1.289,.233],.023,black);
  add(dial,-.337,1.206,.23,.217,.217,.022,black,44);

  // Raised tally lamp over a script rest. The lamp is paint, no new light.
  box(.333,.701,-.293,.846,.476,.146,iron);
  box(.333,.766,-.207,.638,.354,.036,paper,40);
  for(let i=0;i<6;i++)box(.287,.822+i*.043,-.185,.368+.061*((i+k)%3),.011,.008,iron,40);
  box(.333,1.161,-.294,.585,.136,.147,black);
  box(.333,1.187,-.216,.506,.083,.015,'#fa4a29',45);
  for(const s of pair)box(.333+s*.204,1.198,-.204,.026,.062,.011,paper,45);
  box(.255,.702,.101,.948,.034,.443,teal,4);
  box(.277,.736,.12,.586,.02,.334,paper,40,.065);
  rod([.391,.774,.22],[.57,.774,.012],.025,black);
  box(-.659,.701,.137,.282,.065,.321,iron);
  for(const s of pair)box(-.659+s*.06,.766,.137,.098,.044,.222,s<0?red:gold,45);
}

function monitoring(t){
  const {box,add,rod,k}=t;
  bench(t,'#586973');
  for(const s of pair){
    const x=.446*s;
    // Short vented hoods keep the displays visible from above.
    box(x,.701,-.151,.872,.638,.501,iron);
    box(x,1.327,-.126,.882,.047,.558,iron,44);
    for(let i=0;i<5;i++)box(x,1.373,-.296+i*.055,.561,.008,.031,black,44);
    box(x,.798,.103,.747,.479,.044,black,44);
    box(x,.837,.125,.665,.397,.023,'#174536',43);
    if(s<0){
      const amp=i=>1.042+.132*Math.sin(.97*i+k)*Math.cos(i*.41);
      for(let j=0;j<13;j++)rod([x-.29+j*.044,amp(j),.147],[x-.246+j*.044,amp(j+1),.147],.016,mint);
    }else{
      for(let i=0;i<7;i++){
        const h=.059+.036*((i*3+k)%7),u=x-.251+i*.083;
        box(u,.879,.144,.052,h,.011,i===6?gold:mint,45);
        box(u,.887+h,.144,.052,.021,.011,red,45);
      }
    }
    add(dial,x-.292,.757,.111,.087,.087,.054,steel);
    for(let j=-1;j<=1;j++)box(x+j*.075,.749,.111,.046,.031,.034,j===0?mint:black,45);
    box(x,.701,.271,.715,.027,.176,black,44);
    for(let j=-1;j<=1;j++)box(x,.728,.271+.045*j,.551-j*.052,.019,.023,steel);
  }
}

function mixer(t){
  const {box,rod,k}=t;
  bench(t,iron);
  box(0,.701,0,1.82,.112,.804,black,44);
  box(0,.81,-.299,1.81,.384,.208,teal);
  for(const s of pair){
    box(s*.91,.701,-.032,.072,.183,.799,oak,37);
    const x=s*.384;
    box(x,.904,-.188,.612,.224,.04,black,44);
    box(x,.931,-.161,.562,.173,.021,paper,45);
    for(let j=-2;j<=2;j++)box(x+.105*j,1.049,-.145,.026,.038,.016,j===2?red:iron);
    rod([x,.94,-.135],[x+.056*(k%4-1.5)*s,1.041,-.135],.019,red);
  }
  // Split channels into two banks, with colour-coded fader caps.
  for(let i=-5;i<=5;i++){
    if(!i)continue;
    const x=.155*i;
    box(x,.812,.147,.023,.011,.369,steel);
    box(x,.822,.147+.041*((i*i+13+k)%7-3),.108,.042,.061,Math.abs(i)===5?red:paper,45);
    box(x,.813,-.104,.081,.062,.065,i<0?teal:gold,42);
    box(x,.813,.354,.079,.009,.023,(i+k)%3?mint:red,45);
  }
}

function records({box,rod,add,k}){
  // Pedestal files and upright cloth-bound production ledgers.
  for(const s of pair){
    const x=.706*s;
    box(x,0,0,.397,.709,.754,oak,37);
    for(let j=0;j<3;j++){
      box(x,.061+j*.207,.388,.358,.181,.028,'#bd8851',37);
      box(x,.143+j*.207,.41,.138,.042,.026,gold);
    }
  }
  box(0,.682,0,1.924,.082,.892,oak,37);
  for(let i=0;i<5;i++){
    const x=-.851+i*.086,h=.327+.039*((k+i)%3);
    box(x,.764,-.167,.081,h,.39,[teal,red,iron][i%3],40);
    box(x,.814,.032,.053,.151,.014,paper,40);
  }
  // Steel typewriter with raised carriage, paper guide and exposed keys.
  box(.064,.764,.01,.773,.122,.62,teal);
  box(.064,.876,-.127,.71,.152,.301,iron);
  box(.064,.988,-.203,.471,.317,.021,paper,40);
  add(roll,.064,1.022,-.145,.827,.113,.113,black,44);
  for(const s of pair)add(roll,.064+s*.421,1.022,-.145,.064,.144,.144,steel);
  for(let i=0;i<4;i++)box(.022,1.118+.041*i,-.19,.199+.047*i,.012,.011,iron,40);
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)
    box(.064+.079*i-.009*j,.883,.069+j*.066,.061,.033,.046,paper,45);
  box(.064,.883,.274,.336,.034,.035,black,44);
  for(let j=0;j<3;j++)box(.683,.764+j*.044,.085,.383,.044,.499,j===2?paper:teal,40,.053*j);
  rod([.614,.912,.257],[.776,.912,-.055],.025,red);
}

function furnace({box,add,rod,k}){
  box(0,0,0,2.83,.23,1.744,iron);
  box(0,.209,-.145,2.616,1.102,1.337,'#963f27',42);
  // Cast vent above the firebox, between the pair of flues.
  box(0,1.302,-.192,.657,.039,.948,iron);
  for(let j=0;j<7;j++)box(0,1.341,-.551+j*.119,.497,.016,.072,black,44);
  for(const s of pair)box(s*.284,1.34,-.192,.058,.036,.895,steel,5);
  // Brick-lined circular mouth and a wheel blank resting on two rails.
  add(drum,0,.883,.511,1.247,1.247,.327,iron);
  add(drum,0,.883,.684,1.102,1.102,.068,black,44);
  add(rim,0,.883,.724,.982,.982,.532,'#e58840',45);
  add(rim,0,.883,.766,.739,.739,.794,'#a64625',42);
  for(let j=0;j<8;j++){
    const a=Math.PI*j/4+.15*k;
    rod([0,.883,.767],[Math.cos(a)*.32,.883+Math.sin(a)*.32,.767],.055,'#b95329');
  }
  add(drum,0,.883,.777,.243,.243,.189,'#bc592e',42);
  add(dial,0,.883,.878,.102,.102,.035,black,44);
  for(const s of pair){
    box(s*.215,.229,.682,.121,.337,.548,steel);
    box(s*1.14,.228,.521,.117,1.157,.171,iron);
    box(s*.934,1.293,-.133,.515,.075,1.334,steel);
    for(let i=0;i<4;i++)box(s*.878,.399+i*.093,.544,.293,.046,.057,black,44);
    add(pot,s*.564,1.47,-.372,.306,.441,.306,iron);
    add(pot,s*.564,1.66,-.372,.391,.081,.391,steel);
    add(pot,s*.564,1.702,-.372,.286,.018,.286,black,44);
  }
  add(dial,-.88,1.055,.561,.354,.354,.128,black);
  add(dial,-.88,1.055,.63,.287,.287,.029,paper,45);
  rod([-.88,1.055,.651],[-.798,1.117,.651],.022,red);
  box(.865,.886,.594,.341,.341,.176,gold);
  for(let j=-1;j<=1;j++)add(dial,.865+.093*j,1.047,.699,.079,.079,.084,j?black:red);
}

const stations={
  ...kitFixtures,
  ...worksFixtures,
  ...lodgings,
  ...plantRooms,
  ...venueBenches,
  ...technicalRooms,
  ...quarters,
  ...districtTrades,
  ...serviceRooms,
  'Ore screen controls':oreScreen,'Transit pallet rack':transitRack,
  'Bonded goods rack':bondedRack,'Train order desk':trainOrders,'Warehouse desk':warehouseDesk,
  'Converter panel':converter,'Mine hoist panel':minePanel,'Rail dispatch desk':dispatchDesk,
  'Sawmill feed rollers':feedRollers,'Tunnel refuge cot':refugeCot,
  'Customs counter':customsCounter,'Winter garden planter':winterPlanter,
  'Chalet bed':chaletBed,'Chalet loft bed':chaletLoft,
  'Broadcast transmitter':transmitter,'Tunnel hoist controls':windingControls,
  'Paper rollers':paperRollers,'Papermaking machine':papermaker,
  'Locomotive service rig':serviceRig,'Paper finishing rack':paperFinishingRack,
  'On-air studio console':onAir,'Monitoring console':monitoring,
  'Broadcast mixer':mixer,'Mill records desk':records,'Wheel furnace':furnace
};

export function tradeStation(b,f,map,index){
  if(!f.venue||!['screen','desk','machine','rack','bunk','plant','ward','ski','meal','pew'].includes(f.kind))return false;
  const draw=stations[roleDesign(map,f)?.name];
  if(!draw)return false;
  // Legacy rooms can share a role with a very different footprint. Keep
  // their fitted model rather than projecting a hot rail over the aisle.
  const deep=f.kind==='machine'||f.kind==='plant',width=deep||f.kind==='rack'?3:2;
  if(f.w!==width||f.h!==(deep?2:1))return false;
  const X=f.x+f.w/2,Z=f.y+f.h/2;
  const box=(x,y,z,w,h,d,c,finish=42,a=0)=>{
    const start=b.uv.length;
    b.box(X+x,y,Z+z,w,h,d,c,a,.18);b.finish(start,finish);
  };
  const add=(mesh,x,y,z,w,h,d,c,finish=5)=>{
    const start=b.uv.length;
    b.add(mesh,matrixAt(X+x,y,Z+z,w,h,d),c,.18);b.finish(start,finish);
  };
  const rod=([x,y,z],[u,h,v],width,c)=>{
    const start=b.uv.length;
    b.limb([X+x,y,Z+z],[X+u,h,Z+v],width,c);b.finish(start,5);
  };
  draw({box,add,rod,index,k:(f.x+f.y*3+index)%6});
  return true;
}
