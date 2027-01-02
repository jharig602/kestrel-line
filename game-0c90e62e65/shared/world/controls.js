import { faceInset, panel } from './wallProfiles.js';
import { MAT } from '../sim/materials.js';
import { DECK } from '../sim/deck.js';
import { BODY } from '../tuning.js';

const layouts = new WeakMap();
const structural = new Set([MAT.BRICK, MAT.GLASS, MAT.CONCRETE, MAT.PLYWOOD, MAT.SHEET]);
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const CIRCUIT = 21;

// A door needs two real jambs, an unbroken lintel line and a walkable
// landing on each side. Never turn a break in a roadside fence into a door.
export function fixtures(map) {
  map = map.baseMap || map;
  if (layouts.has(map)) return layouts.get(map);
  const doors = [], panels = [], byId = new Map();
  map.floors.forEach(({w,h,walls:{cells},deck},z) => {
    const rooms = map.zones.filter(q => (q.z||0) === z && !q.openAir && !['road','grass','dirt','snow'].includes(q.surface));
    const clear = i => cells[i] === MAT.OPEN && deck[i] === DECK.SOLID;
    const reserved = [...map.spawns,...map.posts,...map.extracts,...map.containers].filter(p => (p.z||0) === z);
    const wall = i => structural.has(cells[i]);
    for (let i=2*w; i<cells.length-2*w; i++) {
      if (!wall(i) || i%w<2 || i%w>=w-2) continue;
      for (const step of [1,w]) {
        const horizontal = step===1, normal = horizontal ? w : 1;
        if (!wall(i-step)) continue;
        const gap = [];
        let j = i+step;
        while (gap.length<3 && clear(j) && clear(j-normal) && clear(j+normal)) {
          gap.push(j); j+=step;
        }
        if (!gap.length || !wall(j) || !wall(j+step) || (horizontal && j%w<=i%w)) continue;
        const x = i%w+.5+(horizontal?(gap.length+1)/2:0);
        const y = Math.floor(i/w)+.5+(horizontal?0:(gap.length+1)/2);
        if (!rooms.some(q => x>=q.x0-1 && x<=q.x1+2 && y>=q.y0-1 && y<=q.y1+2)) continue;
        const d = {id:'door-'+doors.length, kind:'door', x,y,z,horizontal, width:gap.length, gap};
        if (reserved.some(p => overlaps(d,p,p.radius || .65)) || doors.some(b=>b.z===z && distance(b,d)<3)) continue;
        doors.push(d);
        // Put the cabinet on the wall, offset from the handle so they can
        // be selected independently. Its interaction point is on the clear side.
        mount: for (const k of [i-step,j+step,i,j]) {
          if (cells[k]===MAT.GLASS) continue;
          for (const side of [1,-1]) {
            if (!clear(k+normal*side) || !clear(k+2*normal*side)) continue;
            const p = {id:'power-'+panels.length,kind:'breaker',horizontal,side,z,
              x:k%w+.5+(horizontal?0:side*.68),y:Math.floor(k/w)+.5+(horizontal?side*.68:0)};
            if (panels.some(b=>b.z===z && distance(p,b)<CIRCUIT) || reserved.some(b=>distance(p,b)<1.4)) continue;
            panels.push(p);
            break mount;
          }
        }
      }
    }
  });
  // A job that names a local circuit must have a switch within the room,
  // including workshops closer together than the ambient circuit spacing.
  for(const q of map.zones||[]){
    if(!q.id.startsWith('outer-')||panels.some(p=>p.z===0&&p.x>q.x0&&p.y>q.y0&&p.x<q.x1+1&&p.y<q.y1+1))continue;
    const {w,walls:{cells}}=map.floors[0];
    mount:for(const side of [1,-1])for(let j=q.y0+2;j<q.y1-1;j++){
      const i=(side===1?q.x0:q.x1)+j*w;
      if(!structural.has(cells[i])||cells[i]===MAT.GLASS||cells[i+side]||cells[i+2*side])continue;
      const p={id:'power-'+panels.length,kind:'breaker',horizontal:false,side,z:0,x:i%w+.5+side*.68,y:j+.5};
      if([...doors,...map.containers].some(a=>!a.z&&distance(a,p)<1.5))continue;
      panels.push(p);break mount;
    }
  }
  // Keep the fixture-selection order stable. Recess hardware to the actual
  // wall face only after the original reservation tests have run.
  for (const p of panels) {
    const dx=p.horizontal?0:-p.side, dy=p.horizontal?-p.side:0;
    const offset=faceInset(map.floors[p.z].walls,Math.floor(p.x)+dx,Math.floor(p.y)+dy,dx,dy);
    p.x+=dx*offset;
    p.y+=dy*offset;
  }
  for (const d of doors) d.depth=.20; // matches the physical shutter ribs
  for (const obj of [...doors,...panels]) byId.set(obj.id,obj);
  if (map.id==='mall') {
    // A shutter with a release bar on the vault side. Locate the two fixtures
    // geometrically so an extra doorway never changes which circuit is wired.
    const vault=map.zones.find(q=>q.id==='vault'), plant=map.zones.find(q=>q.id==='iceplant');
    const gate=doors.find(d=>d.z===vault.z&&d.horizontal&&d.y===vault.y1+.5&&d.x>vault.x0&&d.x<vault.x1);
    gate.key='pass-mall-bank';
    const main=panels.find(p=>p.z===plant.z&&p.x>plant.x0&&p.x<plant.x1&&p.y>plant.y0&&p.y<plant.y1);
    main.serviceExit=true;
  }
  const layout = {doors,panels,byId};
  layouts.set(map,layout);
  return layout;
}

export function overlaps(d,a,r=BODY.RADIUS) {
  return (a.z||0)===d.z && Math.abs(a.x-d.x)<r+(d.horizontal?d.width:d.depth??1)/2
    && Math.abs(a.y-d.y)<r+(d.horizontal?d.depth??1:d.width)/2;
}

// Aim for the near face of the door. Casting to the centre of a shut
// door would fail the normal hand ray. Clamp to the span of double doors.
export function handleAt(d,a) {
  if (a.z!==d.z || Math.abs(a.x-d.x)>4 || Math.abs(a.y-d.y)>4) return null;
  if (d.kind==='breaker') return d;
  const along = v => Math.max(.16-d.width/2,Math.min(d.width/2-.16,v));
  const face = v => Math.sign(v)*(d.depth/2+.04);
  return {x:d.x+(d.horizontal?along:face)(a.x-d.x),
          y:d.y+(d.horizontal?face:along)(a.y-d.y),z:d.z};
}

export function circuitAt(map,a) {
  let best=null, range=CIRCUIT*CIRCUIT;
  for (const p of fixtures(map).panels) {
    if (p.z!==a.z) continue;
    const d=(a.x-p.x)**2+(a.y-p.y)**2;
    if (d<range) { range=d; best=p; }
  }
  return best;
}

// A site failure is an overlay. Keep every operator's local switch position
// intact when the generator comes back or a client reconnects.
export function setOutage(map,panel) {
  if(map.outage===panel)return;
  map.outage=panel;
  map.revision++;
}
export const circuitOff=(map,id)=>!!id && (!!map.outage || !!map.changed?.has(id));
export const unpowered=(map,at)=>!!(map.outage||map.powerCuts) && circuitOff(map,circuitAt(map,at)?.id);
export const doorSeconds=(map,d)=>unpowered(map,d)?1.8:.4;

// Daylight and unaffected circuits keep normal detection distances.
// The same nearest-panel rule drives the room lights and patrol recognition.
export function recognition(map,target,daylight) {
  if (!unpowered(map,target)) return 1;
  const light=map.light==='dark'||target.z===map.basement ? 0 : daylight ?? 1;
  return .68 + .32*light;
}

export function raidMap(baseMap) {
  const floors=baseMap.floors.map(f=>({...f,walls:{...f.walls}}));
  const live={...baseMap,baseMap,floors,grid:floors[0].walls,fixtures:fixtures(baseMap),
    changed:new Set(),powerCuts:0,outage:null,revision:0};
  if(baseMap.id==='mall')for(const d of live.fixtures.doors)if(d.key)setControl(live,d,true);
  return live;
}

// Copy only a touched floor. The cached survey, other raids and warm-up
// renderer must all continue to see the static openings.
export function setControl(map,d,active) {
  if (map.changed.has(d.id)===active) return;
  if (active) map.changed.add(d.id); else map.changed.delete(d.id);
  map.revision++;
  if (d.kind==='breaker') {
    map.powerCuts += active?1:-1;
    return;
  }
  const g=map.floors[d.z].walls;
  if (g.cells===map.baseMap.floors[d.z].walls.cells) g.cells=g.cells.slice();
  if (g.parts===map.baseMap.floors[d.z].walls.parts) g.parts=g.parts?.slice()||new Array(g.cells.length);
  for (const i of d.gap) {
    g.cells[i]=active?MAT.SHEET:MAT.OPEN;
    g.parts[i]=active?[panel(i%g.w,Math.floor(i/g.w),d.horizontal,d.depth)]:undefined;
  }
}

export function syncControls(map,ids,outage=null) {
  setOutage(map,outage);
  const next=new Set(ids);
  for (const id of map.changed) if (!next.has(id)) setControl(map,map.fixtures.byId.get(id),false);
  for (const id of next) {
    const d=map.fixtures.byId.get(id);
    if (d) setControl(map,d,true);
  }
}
