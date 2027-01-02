// Room coordinates are tile offsets from the northwest wall. A single
// placement supplies the art, walking grid, atlas and ballistic material.
// Keep the original shells, through doors, stair markers and search IDs.
const crossing={
 orchard:[
  ['partition',4,1,1,3],['partition',3,3],['bed',1,1,1,2],['stove',8,2,1,2],['sofa',1,6,3]],
 weaver:[
  ['loom',1,2,3,2],['yarn',1,6,3],['partition',7,3,1,1],['bed',8,1,1,2]],
 linden:[
  ['child',1,1,1,2],['toys',3,1,2],['partition',1,3,2],['partition',4,2,1,2],
  ['stove',8,2,1,2],['family',2,6,2]],
 chemist:[
  ['partition',5,1,1,3],['partition',3,3,2],['exam',4,1,1,2],
  ['stock',10,1,1,2],['dispense',8,3,2],['waiting',1,7,4],['wash',10,6,1,2]],
 stationer:[['glass',4,1,1,2],['line',1,3,2],['cables',8,2,1,2],['counter',2,7,3]],
 bakehouse:[['oven',1,2,1,2],['dough',3,3,3],['partition',9,2,1,2],['bread',11,4,2],['wash',12,7,1,2]],
 post:[['console',2,3,3],['partition',8,1,1,2],['lockers',10,1,1,3],['radio',2,7,2]],
 dogrun:[['kennel',1,2,3,2],['fence',5,1,1,3],['kennel',6,2,3,2],['feed',14,2,3],['wash',1,7,3]],
 rectory:[['books',1,2,1,2],['writing',3,1,2],['partition',7,3,2],['bed',9,1,1,2],['sofa',1,6,3]],
 bookshop:[['books',1,1,1,3],['books',4,1,1,3],['counter',7,3,2],['chair',1,7],['books',3,7,2]],
 bakeryRow:[['coffee',1,3,3],['wash',8,2,1,2],['family',2,7,2,2],['bread',7,4,2]],
 kilnRow:[['kiln',1,2,1,2],['tools',3,1],['partition',6,3,2],['bed',7,1,1,2],['chair',2,7]],
 clockhouse:[['clocks',1,2,1,3],['watch',3,3,2],['glass',7,4,2],['counter',7,5,2],['writing',1,10,3]],
 motorpool:[['engine',3,2,4,2],['tools',1,7,4],['partition',11,1,1,3],['parts',13,3,3],['lockers',15,6,1,2]],
 dyer:[['dye',1,3,3],['fabric',4,1,2],['partition',8,3,2],['bed',10,1,1,2],['family',2,6,2]],
 hatter:[['hats',1,1],['quilt',7,1]],
 stable:[['stall',1,3,1,1],['fence',3,2,1,2],['hay',6,3,2],['tack',1,8,3]],
 wool:[['bales',1,2,2,2],['bales',6,2,2,2],['scale',1,7,2]],
 posthouse:[['glass',5,1,1,2],['till',2,3,3],['lockers',12,1,1,3],['writing',9,6,2]],
 lodgeGate:[['stove',1,2,1,2],['bed',7,1,1,2],['partition',6,3,2],['writing',1,6,2]],
 toll:[['glass',4,1,1,2],['writing',1,3,2],['counter',7,3,3],['chair',1,8]],
 freightHouse:[['timetable',3,1,2],['ticket',1,4,3],['glass',7,3,2],['radio',1,8,2]],
 warden:[['glass',5,1,1,3],['writing',2,3,2],['interview',8,2,2,2],['keys',1,6,3]]
};
const port={
 diesel:[['engine',2,4,3,2],['tools',1,11,1,3],['partition',7,4,2],['parts',7,11,2]],
 net:[['net',1,2,1,3],['rope',7,3,2],['tools',1,9,3],['partition',4,1,1,2]],
 tackle:[['rope',1,4,3],['stock',9,1,1,3],['marine',1,8,3],['partition',7,3,2]],
 engine:[['engine',6,4,4,2],['valves',1,6,1,3],['parts',12,3,3],['tools',5,9,3]],
 'engine-level-2':[['glass',6,1,1,4],['glass',7,4,3],['glass',12,4,3],
  ['console',8,1,4],['radio',13,3,2],['breakers',1,6,1,4],['cables',4,9,3]],
 'bridge-level-2':[['berth',1,9,3],['berth',5,10,2],['partition',5,7,1,2],
  ['mess',7,5,3,2],['wash',11,1,2],['glass',10,1,1,3],['shower',14,1,1,2]],
 boatyard:[['hull',1,4,3,3],['tools',8,3,1,3],['partition',4,12,1,4],['parts',1,14,2]],
 distillery:[['still',1,2,2,2],['barrels',8,3,3],['till',1,8,3],['glass',5,1,1,3]],
 luggage:[['lockers',1,2,1,3],['lockers',9,2,1,3],['counter',2,9,3],['bags',7,9,3]]
};
const tall=new Set('stock books lockers cables breakers fabric clocks kennel stall tack parts net oven kiln still bales engine keys timetable cold shower'.split(' '));
const surface={partition:'w',glass:'g',fence:'f'};
export function roomPlans(def,floors){
 const {id,zones,fittings}=def,plans=id==='checkpoint'?crossing:id==='freight'?port:null;
 if(!plans&&id!=='resort')return;
 for(const q of zones){
  const hotel=id==='resort'&&['hotel','upstairs'].includes(q.id);
  if(!hotel&&!plans?.[q.id])continue;
  const z=q.z,g=floors[z];
  function put(model,u,v,w=1,h=1,number=0){
   const x=q.x0+u,y=q.y0+v,wall=surface[model];
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    if(g[j][i]!=='.'||i>=q.x1||j>=q.y1||i<=q.x0||j<=q.y0)
     throw Error(q.id+' '+model+' conflicts with '+g[j][i]+' at '+i+','+j);
    g[j][i]=wall||(tall.has(model)?'v':'o');
   }
   if(!wall)fittings.push({kind:model==='reception'||model==='guestDesk'?'desk':'interior',model,x,y,w,h,z,venue:q.id,number});
  }
  if(hotel){
   for(let i=fittings.length-1;i>=0;i--){
    const f=fittings[i];
    if(f.z!==z||f.venue!==q.id)continue;
    for(let j=f.y;j<f.y+f.h;j++)for(let k=f.x;k<f.x+f.w;k++)g[j][k]='.';
    fittings.splice(i,1);
   }
   if(z)guestFloor(put);else publicFloor(put);
  }else for(const spec of plans[q.id])put(...spec);
 }
}

function publicFloor(put){
 // Dining islands either side of the service aisle. Clear both stairwells.
 for(const x of [4,11,18])for(const y of [7,10,18,22])put('dining',x,y,3,2);
 put('host',18,15,3);put('coffee',9,1,6);put('bread',20,2,2);
 put('reception',37,8,9,2);put('keys',41,1,5);put('bags',26,2,5);
 for(const x of [26,40])for(const y of [5,17,22])put('sofa',x,y,y===22?3:4);
 for(const x of [29,44])put('family',x,19,2);
 put('partition',56,1,1,4);put('stock',50,1,4);put('wash',51,3,3);
 put('stove',59,1,6);put('oven',70,2,1,4);
 for(const x of [51,58,65])for(const y of [8,11,18,21])put(y===11?'pass':y===18?'wash':'dough',x,y,4);
 put('cold',50,25,6);put('wash',59,25,6);
}

function guestFloor(put){
 // A continuous east-west hall, alternating double doorways and deep
 // landings. The two end stairs and all balcony entrances stay clear.
 for(const [base,end] of [[1,22],[24,33],[35,47],[49,70]]){
  for(const y of [12,15])for(let x=base;x<=end;x++){
   if([5,6,16,17,27,28,39,40,54,55,65,66].includes(x))continue;
   put('partition',x,y);
  }
 }
 for(const [y,h] of [[1,11],[16,10]])put('partition',11,y,1,h);
 for(const [y,h] of [[1,6],[9,3],[16,3],[21,5]])put('partition',59,y,1,h);
 for(const [i,x] of [1,12,24,35].entries()){
  for(const south of [false,true]){
   const number=south?i+5:i+1,y=south?16:1;
   put('bed',x+1,y+5,2,2);
   put('guestDesk',x+5,y+7,3,1,number);
   put('partition',x+6,y+1,1,3);
   put('bath',x+7,y+1,2);
   put('chair',x+1,y+8);
  }
 }
 // Suite 9 occupies the east wing. Its lounge leads to the balcony.
 put('bed',52,3,3,2);put('sofa',50,9,4);put('guestDesk',55,10,3,1,9);
 put('bath',66,2,3);put('wash',64,5,2);put('shower',70,3,1,2);
 put('partition',63,1,1,2);put('partition',63,5,1,2);put('partition',64,6,3);put('partition',69,6,2);
 put('sofa',62,9,4);put('family',67,9,2,2);
 put('sofa',50,18,4);put('family',52,21,2,2);put('bags',55,24,3);
 put('bed',65,18,3,2);put('guestDesk',62,21,3,1,9);put('chair',70,17);
 put('bath',51,24,3);put('partition',50,23,4);
}

// Apply after the return flights are fixed. Entries are relative to the
// northwest wall. An '=' replaces a stock fixture at its original anchor.
import mill from './rooms/mill.js';
import blackpine from './rooms/blackpine.js';
import freight from './rooms/freight.js';
import checkpoint from './rooms/checkpoint.js';
import quarry from './rooms/quarry.js';
import resort from './rooms/resort.js';
import tunnels from './rooms/tunnels.js';
import relay from './rooms/relay.js';
import garrison from './rooms/garrison.js';
const details={garrison,mill,blackpine,freight,checkpoint,quarry,resort,tunnels,relay};
export const hasRoomDetails=id=>Object.hasOwn(details,id);
const high=new Set('pigeon bottles diagram drum'.split(' '));
export function roomDetails(def,floors){
 const plans=details[def.id];
 if(!plans)return;
 for(const f of def.fittings)if(f.model)f.refined=true;
 for(const q of def.zones){
  const z=q.z,g=floors[z];
  for(const [name,u,v,width,height] of plans[q.id]||[]){
   const replace=name.startsWith('='),model=replace?name.slice(1):name;
   const x=q.x0+u,y=q.y0+v,wall=surface[model];
   const prior=replace&&def.fittings.find(f=>f.venue===q.id&&f.z===z&&f.x===x&&f.y===y);
   if(replace&&!prior)throw Error('Missing fixture in '+q.id+' at '+x+','+y);
   const w=prior.w||width,h=prior.h||height;
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    if(!(replace?'ov':'.').includes(g[j][i])||i>=q.x1||j>=q.y1)
     throw Error(q.id+' '+model+' overlaps '+g[j][i]+' at '+i+','+j);
    g[j][i]=wall||((tall.has(model)||high.has(model))?'v':'o');
   }
   if(wall)continue;
   const spec={kind:'interior',standalone:!replace,model,x,y,w,h,z,venue:q.id};
   if(replace)Object.assign(prior,spec);
   else def.fittings.push(spec);
  }
 }
}
