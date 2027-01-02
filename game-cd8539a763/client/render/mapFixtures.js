// Visual sources for the floor light atlas. All coordinates are metres on
// the unlifted floor. dx,dy point into the throw. bracket faces the support.
import {GATE} from './arcadeJoinery.js';
import {PENDANTS} from './tramDepot.js';
import {MAT} from '../../shared/sim/materials.js';
import {DECK} from '../../shared/sim/deck.js';
import {fixtures} from '../../shared/world/controls.js';
import {stops} from '../../shared/world/maps/cordon.js';
import {galleryPipes} from './crossings.js';
import {venue} from './venues.js';
import {streetFixtures} from './fixtureStreets.js';
export {buildFixture} from './fixtureModels.js';

const warm=[1,.622,.303],porcelain=[1,.814,.587],cool=[.624,.84,1];
const wall=new Set([MAT.BRICK,MAT.PLYWOOD,MAT.SHEET,MAT.CONCRETE]);
const sides=[-1,1],normals=[[0,1],[1,0],[-1,0],[0,-1]];
const inside=(q,x,y)=>x>q.x0&&y>q.y0&&x<q.x1&&y<q.y1;
const distance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const area=q=>(q.x1-q.x0+1)*(q.y1-q.y0+1);

// Reuse the lamps on existing structural models. These do not introduce
// hardware in midair when an overhead canopy or gallery is cut away.
function landmarks(map,add){
  const lamp=(x,y,up,colour,r,power,dx=0,dy=0,fixture='existing')=>{
    add({x,y,up,colour,r,power,fixture,kind:'ambient',dx,dy,exterior:map.light!=='dark'},fixture==='pipe-lens'?8.26:2.3);
  };
  switch(map.id){
    case 'garrison':
      for(const m of map.marks)if(m.id==='statue'){
        for(const side of sides)lamp(m.x+m.w/2+side*2.51,m.y+m.h/2,.13,porcelain,5.4,.83,-side,0);
      }
      break;
    case 'practice':
      // Both Bivouac ranges have the same timber backboard. Mount the
      // work lights behind the firing line, clear of the target lanes.
      for(const v of [11,17]){
        const l=mount(map.floors[0],2,v,1,0,.393);
        if(l)add({...l,up:1.631,colour:porcelain,r:8.39,power:1.04,
          kind:'ambient',fixture:'pack',exterior:true,zone:'line'},2.3);
      }
      break;
    case 'checkpoint':
      // Match the alternating overhead bars on the three toll banks.
      for(const [i,bank] of stops.entries())for(const [j,[x,y]] of bank.slice(0,-1).entries()){
        const a=i<2?-.32:0,t=j%2?-1.9:1.9;
        lamp(x+.5+(i<2?1.5:0)+t*Math.sin(a),y+4.5+t*Math.cos(a),4.184,cool,8.2,.92);
      }
      break;
    case 'freight':
      // Inside faces of the four transfer-bridge legs. The vessel guide
      // towers occupy solid cells, so they cannot host an atlas source.
      for(const k of sides)for(const y of [71.5,96.5])
        lamp(143.5+k*1.362,y,3.209,cool,7.76,.88,-k,0,'pack');
      break;
    case 'mill':
      for(const [lo,hi,v,r] of map.land.spans)for(const k of sides)
        lamp(k<0?lo+1.42:hi-1.42,v+.5+k*(r+.36),(r>2?7.6:4.72)+.155,[1,.159,.044],5.2,.48);
      break;
    case 'blackpine':
      lamp(85,121,.72,warm,5.1,.68,1,0,'mooring');
      lamp(87.6,127,.72,warm,5.1,.68,-1,0,'mooring');
      break;
    case 'resort':
      // Three groups of bulbs in the festoon over the hotel apron.
      for(const i of [2,9,16])lamp(94.5+i*.5,47.75,3.83-.38*Math.sin(i*Math.PI/18),warm,6.4,.76);
      break;
    case 'quarry':
      for(let x=66;x<142;x+=16)for(const k of sides)
        lamp(x,82.5+3*k,3.52,porcelain,7.4,.81,0,-k);
      break;
    case 'relay':
      for(const i of sides)for(const j of sides)
        lamp(128+i*1.8,56+j*1.8,2.12,[1,.106,.037],3.66,.51);
      break;
    case 'mall':
      for(const [x,y] of [[90,76],[130,76],[110,63],[110,89]])lamp(x,y,3.4,warm,8,.84);
      break;
    case 'tram':
      // Green shades on rods between the tracks, and one bulb left burning in every car.
      for(const [x,y] of PENDANTS)lamp(x+.5,y,2.4,warm,8.4,.9);
      for(const t of map.land.trams)add({x:t.x+11.5,y:t.y+3.5,up:1.7,colour:[1,.55,.24],r:4.6,power:.62,fixture:'existing',kind:'interior',zone:'tram-'+t.n,dx:0,dy:0,exterior:false},1.2);
      break;
    case 'tunnels':
      // Each pair of overhead main-line tubes already has a housing.
      // Alternate sides down the spine to keep dark intervals between bays.
      for(const [start,end] of [[12,40],[51,79],[89,115]]){
        for(let x=start,k=1;x<=end;x+=4,k=-k)
          lamp(x,39.5+k*4.08,2.535,porcelain,8.36,.94,0,-k);
      }
      // Read the actual pipe supports instead of building duplicate lamps
      // or assuming a regular spacing across the gallery junctions.
      galleryPipes(map,{box:(x,h,y,w,t,d)=>{
        if(h!==1.34||t!==.13||Math.max(w,d)!==.58)return;
        const turn=w<d;
        const dx=turn?Math.sign(.5-x%1):0,dy=turn?0:Math.sign(.5-y%1);
        if(Math.abs(y-39.5)<5.5&&x<121)return;
        lamp(x+.046*dx,y+.046*dy,h+t/2,turn?[.387,.904,.826]:warm,7.42,.86,dx,dy,'pipe-lens');
      }});
      break;
  }
}

function lightType(map,q,f){
  const profile=venue(map,q),type=profile?.type;
  if(map.id==='blackpine'&&q.id.startsWith('ranger'))return ['sconce',[1,.553,.219],1.603];
  const work=q.furnish==='machine'||q.furnish==='rack'||type==='works';
  if(f.basement||map.id==='tunnels')
    return ['cage',type==='lodging'?warm:work?[1,.571,.221]:[.469,.813,1],1.588];
  if(['medical','lab','green','water'].includes(type)||q.furnish==='ward'||q.furnish==='screen')
    return ['strip',profile?.lamp||cool,1.726];
  if(type==='dining'||type==='lodging'||q.furnish==='bunk'||q.furnish==='meal')
    return ['shade',warm,1.597];
  if(work)return ['cage',profile?.lamp||porcelain,1.603];
  return ['sconce',profile?.lamp||porcelain,1.658];
}

// Only actual solid walls accept hardware. Check the cell opposite the
// fitting too, so the beam starts clear of a shelf, a stair or a door.
function mount(f,u,v,dx,dy,reach,short=false){
  const i=v*f.w+u,k=dy*f.w+dx;
  if(!wall.has(f.walls.cells[i]))return;
  for(const j of short?[i+k]:[i+k,i+2*k])if(f.deck[j]!==DECK.SOLID||f.walls.cells[j]!==MAT.OPEN)return;
  return {x:u+.5+dx*(.5+reach),y:v+.5+dy*(.5+reach),dx,dy,bracket:[-dx,-dy]};
}

// Match the installed bulb and its reflector. Long strips spread along
// the wall, enamel shades concentrate on the floor, cages wash both ways.
// Vary the bulb by bracket (including on rebakes), never by frame.
function interiorLamp(light,room){
  const {fixture,x,y,colour}=light;
  const unit=((Math.floor(x)*19+Math.floor(y)*7+room.z*13)%17)/16;
  const shade=fixture==='shade', strip=fixture==='strip';
  const gate=room.id==='ranger'||room.id==='ranger-level-2';
  const studio=room.id==='broadcast-level-4'||room.id==='cinema';
  const bridge=room.id==='bridge-level-3'||room.id==='switchman-level-2';
  const tint=studio?[1,.442,.199]:bridge?[.35,.78,.92]:colour;
  light.colour=gate?colour:[Math.min(1,tint[0]*(1.036-.064*unit)),tint[1],Math.min(1,tint[2]*(.91+.18*unit))];
  light.power*=(.90+.17*unit)*(studio?.74:strip?.94:shade?1.04:1);
  light.spread=strip?.52:shade?1.36:fixture==='sconce'?.82:1;
  light.throw=strip?.57:shade?.38:fixture==='sconce'?.66:.22;
  // Keep the actual brackets, circuit membership and working emergency
  // lamps. Direct a workshop task light onto its bench, leave a softer
  // secondary pool in the aisle. Sleeping rooms have low shaded bulbs.
  if(!studio&&!bridge&&!gate){
    const work=room.furnish==='machine', stock=room.furnish==='rack';
    const rest=room.furnish==='bunk'||room.furnish==='meal';
    const task=unit>.41;
    if(work||stock){
      const bulb=work?(task?[.8,.93,1]:[1,.695,.39]):[.95,.83,.63];
      light.colour=light.colour.map((c,i)=>c*.31+bulb[i]*.69);
      light.power*=task?1.09:.71;
      light.throw=work&&task?1.04:.47;
      light.spread=stock?.71:task?1.38:.83;
    }else if(rest){
      light.colour=[1,.49+.15*unit,.21+.1*unit];
      light.power*=task?.93:.67;
      light.spread=1.22+.58*unit;
    }else if(strip){
      light.spread=.41+.23*unit;
      light.power*=.96;
    }
  }
  return light;
}

function interiors(map,f,q,blocked,add){
  const [fixture,colour,up]=lightType(map,q,f);
  // The hotel subrooms end at the inside face of the containing room.
  // Their support lies one cell beyond the named rectangle.
  const inset=map.id==='resort'&&['kitchen','restaurant','lobby','suite','hotel-balcony'].includes(q.id);
  const bounds=inset?{x0:q.x0-1,x1:q.x1+1,y0:q.y0-1,y1:q.y1+1}:q;
  const balcony=q.id==='hotel-balcony';
  const candidates=[];
  const ranger=map.id==='blackpine'&&q.id.startsWith('ranger');
  // The map desk and public window flank the entrance. Keep warm light
  // inside the glass on both occupied floors, even with the shutter down.
  if(ranger)for(const u of [38,32]){
    const l=mount(f,u,q.y1,0,-1,.181);
    if(l)add({...l,fixture,colour,up,zone:q.id,kind:'interior',exterior:false,r:8.36,power:1.26},1.19);
  }
  for(let y=bounds.y0;y<=bounds.y1;y++)for(let x=bounds.x0;x<=bounds.x1;x++){
    if(!wall.has(f.walls.cells[y*f.w+x]))continue;
    for(const [dx,dy] of normals){
      if(!inside(bounds,x+dx,y+dy))continue;
      const l=mount(f,x,y,dx,dy,.181);
      if(!l||blocked(l.x,l.y,1.36))continue;
      // Prefer long clear throws and inward faces on the partitions.
      let reach=2;
      for(;reach<8;reach++){
        const i=(y+dy*(reach+1))*f.w+x+dx*(reach+1);
        if(f.deck[i]!==DECK.SOLID||f.walls.cells[i]!==MAT.OPEN)break;
      }
      const nearbyGlass=sides.some(k=>f.walls.cells[y*f.w+x+k*(dx?f.w:1)]===MAT.GLASS);
      const score=reach*.48+(inside(q,x,y)?1.2:0)+(nearbyGlass&&dy<0?1.327:0);
      candidates.push({...l,score});
    }
  }
  const n=Math.max(2,Math.min(19,Math.round(area(q)/61)));
  const chosen=[];
  while(chosen.length<n){
    let best,high=-Infinity;
    for(const c of candidates){
      let spread=100;
      for(const l of chosen)spread=Math.min(spread,distance2(l,c));
      if(spread<29)continue;
      const centre=Math.hypot(c.x-(q.x0+q.x1+1)/2,c.y-(q.y0+q.y1+1)/2);
      const score=c.score+Math.sqrt(spread)-centre*.144;
      if(score>high){best=c;high=score;}
    }
    if(!best)break;
    const {score,...l}=best;
    const light={...l,fixture,colour,up,zone:q.id,kind:balcony?'ambient':'interior',exterior:balcony,
      r:fixture==='shade'?6.18:fixture==='strip'?8.47:7.39,power:fixture==='shade'?.79:.963};
    if(!balcony)interiorLamp(light,q);
    if(add(light,3.35))chosen.push(light);
    else candidates.splice(candidates.indexOf(best),1);
  }
  // A small gatehouse can be ringed by cupboards. A short-throw lamp
  // against a clear cell still gives the operator a usable work light.
  if(!chosen.length&&!ranger){
    for(let v=q.y0;v<=q.y1;v++)for(let u=q.x0;u<=q.x1;u++)for(const [dx,dy] of normals){
      if(!inside(q,u+dx,v+dy))continue;
      const l=mount(f,u,v,dx,dy,.181,true);
      if(!l||blocked(l.x,l.y,1.14))continue;
      if(add({...l,fixture,colour,up,zone:q.id,kind:'interior',exterior:false,r:4.48,power:.82},1.64))return;
    }
  }
}

// These older elevations include lamps over their north and south doors.
// Use their exact centre rather than leaving a second head on the jamb.
function litHeader(map,q){
  if(['checkpoint','freight','tunnels'].includes(map.id)||q.id==='hotel')return false;
  return map.id!=='blackpine'||['watch','seed','shed'].includes(q.id);
}

function entrances(map,q,blocked,add){
  const f=map.floors[0],forest=map.id==='blackpine'||map.id==='resort';
  const factory=map.id==='quarry'||map.id==='freight'||q.furnish==='machine'||q.furnish==='rack';
  // A high yard floodlight already hangs on the east jamb at Ranger
  // House. The hooded lantern illuminates the opposite side of the door.
  if(map.id==='blackpine'&&q.id==='ranger'){
    const l=mount(f,34,q.y1,0,1,.393);
    if(l)add({...l,up:1.579,fixture:'lantern',kind:'porch',exterior:true,
      zone:q.id,colour:[1,.473,.143],r:7.95,power:1.49},2.23);
  }
  const outside=map.light!=='dark',choices=[];
  for(const [dx,dy] of normals){
    const horizontal=!!dy;
    const at=t=>horizontal?[t,dy>0?q.y1:q.y0]:[dx>0?q.x1:q.x0,t];
    const cell=t=>{const [x,y]=at(t);return f.walls.cells[y*f.w+x]};
    const end=horizontal?q.x1:q.y1;
    for(let t=(horizontal?q.x0:q.y0)+1;t<end;t++){
      if(cell(t)!==MAT.OPEN)continue;
      const first=t;
      while(t<end&&cell(t+1)===MAT.OPEN)t++;
      const [u,v]=at(first),i=(v+dy)*f.w+u+dx;
      if(f.deck[i]!==DECK.SOLID||f.walls.cells[i]!==MAT.OPEN)continue;
      const base={kind:'porch',zone:q.id,exterior:outside,r:6.1,power:.848,
        colour:forest?warm:factory?cool:porcelain};
      if(horizontal&&litHeader(map,q)){
        choices.push({...base,x:u+.5,y:v+.5+.99*dy,up:2.072,fixture:'existing',
          dx,dy,bracket:[0,-dy],rank:dy>0?9:6});
        continue;
      }
      // Front displays at the Checkpoint shops occupy even the solid
      // bays. Put a sconce at the side entrance instead.
      if(map.id==='checkpoint'&&dy>0)continue;
      // The open leaves of a train door cover the brick beside it. The lamp goes on the pillar past them.
      const gate=horizontal&&t-first>=GATE-1;
      // The Broadcast Hall control panels now occupy both close jambs.
      // Include the next masonry bay on the west approach.
      const offsets=map.id==='relay'&&q.id==='broadcast'&&dx<0?[1,2,3]:[1,2];
      for(const k of sides)for(const shift of gate?[5]:offsets){
        const along=(k<0?first:t)+k*shift;
        if(along<=(horizontal?q.x0:q.y0)||along>=end)continue;
        const [x,y]=at(along),l=mount(f,x,y,dx,dy,.393);
        if(!l||blocked(l.x,l.y,1.49))continue;
        if(gate){l.x+=k*.5;l.y+=dy*.27}
        choices.push({...base,...l,up:forest?1.567:1.636,
          fixture:forest?'lantern':outside?'pack':'cage',
          rank:(dy>0?7:dx?5:3)-shift});
      }
    }
  }
  let placed=0;
  for(const {rank,...light} of choices.sort((a,b)=>b.rank-a.rank)){
    if(add(light,4.29))placed++;
    if(placed===(area(q)>294?3:2))break;
  }
}

export function mapFixtures(map,z,existing=[]){
  map=map.baseMap||map;
  const f=map.floors[z],lights=[],onFloor=p=>(p.z||0)===z;
  const retained=existing.filter(onFloor);
  const {panels,doors}=fixtures(map);
  const keep=[...retained,...panels.filter(onFloor)];
  const avoid=[...doors,...map.containers,...map.extracts,...map.spawns,...map.posts].filter(onFloor);
  const blocked=(x,y,r,limit=1.14)=>avoid.some(p=>(p.x-x)**2+(p.y-y)**2<Math.max(p.radius||0,limit)**2)
    ||keep.some(p=>(p.x-x)**2+(p.y-y)**2<r*r);
  function add(l,gap){
    const i=Math.floor(l.y)*f.w+Math.floor(l.x);
    if(f.deck[i]!==DECK.SOLID||f.walls.cells[i]!==MAT.OPEN)return false;
    if(keep.some(p=>distance2(p,l)<gap*gap)||lights.some(p=>distance2(p,l)<gap*gap))return false;
    lights.push({...l,z});
    return true;
  }
  const rooms=map.zones.filter(q=>onFloor(q)&&q.surface&&!q.openAir&&q.surface!=='road');
  if(!z){
    landmarks(map,add);
    for(const q of rooms)if(q.furnish)entrances(map,q,blocked,add);
    for(const l of streetFixtures(map,blocked))add(l,4.08);
  }
  // Named rooms inside hotel envelopes get first pick of their own walls.
  for(const q of rooms.sort((a,b)=>area(a)-area(b)))interiors(map,f,q,blocked,add);
  return lights;
}
