import { reserveAt } from '../items/lineSupply.js';
import { fixtures } from './controls.js';
import { MAT } from '../sim/materials.js';
import { DECK } from '../sim/deck.js';
import { makeRng } from '../core/rng.js';
import { thresholds } from './doorways.js';
import { inZone } from './floors.js';
import { EVIDENCE } from '../data/evidence.js';
import { KEYS, DROPS } from '../data/fieldwork.js';

// The same authored district must load on the host, a joining peer and the
// offline camera. Placement never consumes the raid RNG or creates extra loot.
const preferred={
  ward:['medbox','cabinet'], desk:['cabinet','locker'], screen:['toolbox','cabinet'],
  machine:['toolbox','crate'], bunk:['locker','medbox'], meal:['crate','medbox'],
  home:['locker','crate','medbox'], plant:['toolbox','medbox'], pool:['locker','medbox'],
  ski:['locker','toolbox'], security:['ammobox','locker'], rack:['crate','ammobox'],
};
// These three identical shells need distinct search patterns. The dispensary
// has three pinned interactions and gets a fourth, ordinary pickup where it fits.
const crossing={orchard:2,weaver:1,linden:3,chemist:4};
const home=new Set('orchard weaver linden dyer hatter cottages flats pension rectory lodge staff chalet-n chalet-e chalet-w hides'.split(' '));
const security=new Set('customs inspection watch police custody barracks reserves bunker bridge dockers guard stores'.split(' '));

// Resolve the initial room and kind preference before re-arranging ordinary
// containers. Keep the winning box and never outrank it with a new arrival.
export function reservations(map) {
  const fixed=new Set(), rules=[];
  for (const clue of [...EVIDENCE,...KEYS,...DROPS]) {
    if(clue.map!==map.id)continue;
    const q=map.zones.find(r=>r.id===clue.zone);
    if(!q)continue;
    const dist=c=>Math.hypot(c.x-(clue.east?q.x1+1:q.x0),c.y-q.y0);
    const rank=c=>(c.kind===clue.kind?0:1000)+dist(c);
    const pool=map.containers.filter(c=>!fixed.has(c)&&!c.locked&&c.kind!=='safe'&&inZone(q,c));
    const best=pool.sort((a,b)=>rank(a)-rank(b)||(a.id<b.id?-1:1))[0];
    if(!best)continue;
    fixed.add(best);
    rules.push({q,rank,limit:rank(best)});
  }
  return {fixed,rules};
}

export function arrangeRoomLoot(map) {
  const {fixed,rules}=reservations(map);
  // Establish the authored door and power circuit IDs before touching storage.
  const hardware=fixtures(map);
  const w=map.w, dirs=[1,-1,w,-w];
  for (const [z,f] of map.floors.entries()) {
    const {cells}=f.walls, keep=thresholds(f);
    const index=c=>Math.floor(c.y)*w+Math.floor(c.x);
    const rooms=map.zones.filter(q=>q.z===z&&q.furnish&&!q.openAir);
    if(!rooms.length)continue;
    const rng=makeRng(0x43ab+w*387+z*547+map.h);
    // Doors, both approaches, quest interactions, patrol posts, spawn groups,
    // stair run choices and their landing cells take priority over storage.
    for(const p of [...map.posts,...map.spawns,...map.extracts,...fixed]){
      if((p.z||0)!==z)continue;
      const at=index(p), r=p.radius?Math.ceil(p.radius)+1:1;
      for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)keep.add(at+j*w+i);
    }
    for(const door of hardware.doors)if(door.z===z){
      const step=door.horizontal?w:1;
      for(const i of door.gap)for(let n=-2;n<=2;n++)keep.add(i+n*step);
    }
    for(const p of hardware.panels)if(p.z===z){
      const step=(p.horizontal?w:1)*p.side;
      const i=Math.floor(p.y-(p.horizontal?p.side*.68:0))*w+Math.floor(p.x-(p.horizontal?0:p.side*.68));
      keep.add(i+step);keep.add(i+2*step);
    }
    for(const [i,d] of f.deck.entries()) {
      if(d!==DECK.STAIR_UP&&d!==DECK.STAIR_DOWN)continue;
      for(const step of dirs)for(let n=0;n<=3;n++){
        const t=i+n*step, side=Math.abs(step)===1?w:1;
        keep.add(t);keep.add(t+side);keep.add(t-side);
      }
    }
    // Never cut a narrow route or create a dead pocket. The free neighbours
    // must all remain connected around this cell without crossing it.
    const open=i=>cells[i]===MAT.OPEN&&f.deck[i]===DECK.SOLID;
    function clear(i) {
      const near=dirs.map(d=>i+d).filter(open);
      if(near.length<2)return false;
      const seen=new Set([near[0]]);
      for(const j of seen)for(const d of dirs){
        const t=j+d;
        if(t!==i&&Math.abs(t%w-i%w)<=1&&Math.abs(Math.floor(t/w)-Math.floor(i/w))<=1&&open(t))seen.add(t);
      }
      return near.every(t=>seen.has(t));
    }
    const groups=rooms.map(q=>{
      const boxes=f.containers.filter(c=>inZone(q,c));
      const role=home.has(q.id)?'home':security.has(q.id)?'security':q.furnish;
      const area=(q.x1-q.x0-1)*(q.y1-q.y0-1);
      const signature=map.id==="checkpoint"&&z===0?crossing[q.id]:undefined;
      const target=signature??Math.min(6,Math.max(1,Math.round(Math.sqrt(area)/6)+rng.int(-1,2)));
      const spots=[];
      for(let y=q.y0+1;y<q.y1;y++)for(let x=q.x0+1;x<q.x1;x++){
        const i=y*w+x;
        if(!open(i)||keep.has(i))continue;
        const dx=Math.min(x-q.x0,q.x1-x),dy=Math.min(y-q.y0,q.y1-y);
        if(dx===1&&dy===1)continue;
        const fixture=dirs.some(d=>cells[i+d]===MAT.LOW);
        const backed=dirs.some(d=>[MAT.BRICK,MAT.PLYWOOD,MAT.CONCRETE,MAT.SHEET].includes(cells[i+d]));
        // Prefer the ends of workbenches, room dividers and usable wall runs.
        // Never scatter boxes in the middle of an empty floor.
        if(!fixture&&!backed)continue;
        spots.push({i,x:x+.5,y:y+.5,z,score:rng.next()*2+Number(fixture)+Number(dx>1&&dy>1)});
      }
      // The three cottages and the Dispensary share two perpendicular,
      // two-metre lanes between opposing entrances, including dressed layouts.
      if(signature){
        const cx=Math.floor((q.x0+q.x1+1)/2),cy=Math.floor((q.y0+q.y1+1)/2);
        for(let n=spots.length-1;n>=0;n--){
          const {x,y}=spots[n];
          if((x>=cx&&x<cx+2)||(y>=cy&&y<cy+2))spots.splice(n,1);
        }
      }
      const limits=rules.filter(r=>r.q.z===z&&r.q.x0>=q.x0&&r.q.x1<=q.x1&&r.q.y0>=q.y0&&r.q.y1<=q.y1);
      return {q,boxes,target,signature,limits,spots:spots.sort((a,b)=>b.score-a.score),role};
    });
    const moves=[];
    for(const g of groups)for(const c of g.boxes){
      if(fixed.has(c)||reserveAt(map.id,c)||c.locked||c.kind==='safe'||c.rations)continue;
      moves.push({g,c});
    }
    rng.shuffle(moves);
    moves.sort((a,b)=>Number(!!b.g.signature)-Number(!!a.g.signature));
    for(const {g,c} of moves){
      let best,score=-Infinity;
      // Upper workrooms need an ordinary container for specialty stock.
      const stay=z>0&&!g.boxes.some(b=>b!==c&&b.kind!=="safe"&&!fixed.has(b)&&!b.locked&&!b.rations);
      for(const dst of groups){
        if(dst!==g&&(stay||g.boxes.length<=(g.signature||1)||dst.boxes.length>=(dst.signature||6)))continue;
        if(dst.q.id==='chemist'&&!['cabinet','medbox','locker'].includes(c.kind))continue;
        const duplicate=dst.boxes.some(b=>b!==c&&b.kind===c.kind);
        const match=preferred[dst.role]?.includes(c.kind);
        const need=dst.target-dst.boxes.length+Number(dst===g);
        const misplaced=c.kind==='ammobox'&&['home','meal','ward','pool'].includes(dst.role);
        const value=need*(dst.signature?10:2)+(match?3:0)-(duplicate?2:0)-(misplaced?6:0)+rng.next()+Number(g===dst);
        if(value<=score)continue;
        const spot=dst.spots.find(s=>open(s.i)&&
          !dst.boxes.some(b=>b!==c&&Math.hypot(b.x-s.x,b.y-s.y)<(dst.q.id==="chemist"?1:2.5))&&
          !dst.limits.some(r=>inZone(r.q,s)&&r.rank({...s,kind:c.kind})<=r.limit)&&clear(s.i));
        if(spot){best={dst,spot};score=value;}
      }
      if(!best)continue;
      const {dst,spot}=best,old=index(c);
      cells[spot.i]=cells[old];
      cells[old]=MAT.OPEN;
      // Keep the ID, inventory, floor and loot stream. Only the physical
      // position changes. Both map.containers and f.containers reference c.
      c.x=spot.x;c.y=spot.y;
      g.boxes.splice(g.boxes.indexOf(c),1);
      dst.boxes.push(c);
    }
    // Safes stay in their original rooms. Give them a place against a desk
    // or partition when possible instead of always using the northeast corner.
    for (const g of groups) for(const c of g.boxes){
      if(c.kind!=='safe'||c.locked||reserveAt(map.id,c))continue;
      const spot=g.spots.find(s=>open(s.i)&&clear(s.i)&&
        g.boxes.every(b=>b===c||Math.hypot(b.x-s.x,b.y-s.y)>=2.5));
      if(!spot)continue;
      const old=index(c);
      cells[spot.i]=cells[old];cells[old]=MAT.OPEN;
      c.x=spot.x;c.y=spot.y;
    }
  }
}
