/**
 * Getting from here to there, across storeys.
 *
 * A* over tiles a body actually fits in. One graph per map, built once; stairs are simply
 * edges between floors, so nothing above this file has to know a route goes upstairs.
 */

import { circleFits } from '../sim/grid.js';
import {stairAt,stairTarget} from './maps/index.js';
import { flights,landing,flightAt } from './flights.js';
import { BODY } from '../tuning.js';

const cache = new WeakMap();
const NEIGHBOURS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];

export function navFor(map) {
  map = map.trainCover ? map : (map.baseMap || map); // Patrols can operate doors, never cross a standing coach.
  if (cache.has(map)) return cache.get(map);
  const { w, h } = map;
  const n = w * h;
  const walk = new Uint8Array(n * map.floors.length);
  const stair = new Int8Array(walk.length);
  const tight = new Uint8Array(walk.length);
  const links=new Map();
  map.floors.forEach((f, z) => {
    // Never guide players or route patrols through a lethal border.
    const safeGrid=f.walls.border?{...f.walls,border:null}:f.walls;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = z * n + y * w + x;
      walk[i] = circleFits(safeGrid, x + 0.5, y + 0.5, BODY.RADIUS) ? 1 : 0;
      if(walk[i]&&!map.land?.entries){
        stair[i]=stairTarget(map,z,stairAt(map,x+.5,y+.5,z))-z;
        if(stair[i])links.set(i,i+stair[i]*n);
      }
    }
  });
  // Rails block cross traffic. The edge joins the clear tiles beyond
  // the first and last tread, not two points at identical coordinates.
  for(const f of flights(map).list)for(const z of [f.lo,f.hi]){
    const dir=z===f.lo?1:-1, other=dir>0?f.hi:f.lo;
    for(let j=-1;j<=1;j++)walk[z*n+f.mid+j*f.stride]=0;
    const i=z*n+f.mid-dir*2*f.stride;
    stair[i]=other-z;
    links.set(i,other*n+f.mid+dir*2*f.stride);
  }
  // Hugging walls looks robotic and gets bodies caught on corners, so it costs a little.
  for (let i = 0; i < walk.length; i++) if (walk[i] && NEIGHBOURS.some(([dx, dy]) => !walk[i + dy * w + dx])) tight[i] = 1;

  const nav = { map, w, h, n, walk, stair, links, tight, main: null, open: [] };
  // Only ever send anybody to somewhere connected to a spawn.
  const s = map.spawns[0];
  if (s) {
    nav.main = flood(nav, indexOf(nav, s.x, s.y, s.z || 0));
    for (let i = 0; i < walk.length; i++) if (nav.main[i]) nav.open.push(i);
  }
  cache.set(map, nav);
  return nav;
}

export function indexOf(nav, x, y, z) { return z * nav.n + Math.floor(y) * nav.w + Math.floor(x); }
export function pointOf(nav, i) {
  const z = Math.floor(i / nav.n), k = i - z * nav.n;
  return { x: (k % nav.w) + 0.5, y: Math.floor(k / nav.w) + 0.5, z };
}

function flood(nav, start) {
  const seen = new Uint8Array(nav.walk.length);
  const stack = [start];
  while (stack.length) {
    const i = stack.pop();
    if (seen[i] || !nav.walk[i]) continue;
    seen[i] = 1;
    stack.push(i + 1, i - 1, i + nav.w, i - nav.w);
    if (nav.stair[i]) stack.push(nav.links.get(i));
  }
  return seen;
}

/** Nearest walkable, connected tile to a point. Bodies end up slightly off-grid. */
export function snap(nav, x, y, z, reach = 2) {
  const i = indexOf(nav, x, y, z);
  if (nav.main[i]) return i;
  const f=flightAt(nav.map,x,y,z);
  if(f){
    const q=landing(f,z), k=indexOf(nav,q.x,q.y,z);
    if(nav.main[k])return k;
  }
  let best = -1, bd = Infinity;
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const j = indexOf(nav, x + dx, y + dy, z);
    if (!nav.main[j]) continue;
    const p = pointOf(nav, j), d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) { bd = d; best = j; }
  }
  return best;
}

/**
 * Shortest route as a list of {x, y, z}, or null. `wary(point)` adds metres to a tile somebody would
 * rather not cross, which is how a flanker goes round instead of through.
 *
 * The working arrays belong to the graph and are stamped rather than cleared, so a route costs
 * only the tiles it looked at and leaves nothing behind for the garbage collector.
 */
export function findPath(nav, from, to, { limit = Math.max(20000, nav.open.length), wary = null } = {}) {
  const a = snap(nav, from.x, from.y, from.z), b = snap(nav, to.x, to.y, to.z);
  if (a < 0 || b < 0) return null;
  const { n, w, walk, stair, tight } = nav;
  const m = nav.scratch ||= { g: new Float32Array(walk.length), came: new Int32Array(walk.length), seen: new Int32Array(walk.length), done: new Int32Array(walk.length), turn: 0, keys: [], tiles: [] };
  const { g, came, seen, done, keys, tiles } = m, turn = ++m.turn;
  keys.length = tiles.length = 0;
  const gz = Math.floor(b / n), gk = b - gz * n, gx = gk % w, gy = Math.floor(gk / w);
  const left = (i) => { const z = Math.floor(i / n), k = i - z * n, dx = k % w - gx, dy = Math.floor(k / w) - gy; // Octile distance matches the 8-way grid. A small weight for long,
    // open traversals bounds the work spent teasing apart equivalent paths.
    const u=Math.abs(dx),v=Math.abs(dy);
    if(!nav.map.land)return Math.hypot(dx,dy)+Math.abs(z-gz)*4;
    const weight=wary?1:1.15;
    return (Math.max(u,v)+.42*Math.min(u,v))*weight + Math.abs(z - gz) * 4; };
  const push = (f, i) => {
    let k = keys.length;
    keys.push(f); tiles.push(i);
    while (k > 0) { const p = (k - 1) >> 1; if (keys[p] <= f) break; keys[k] = keys[p]; tiles[k] = tiles[p]; k = p; }
    keys[k] = f; tiles[k] = i;
  };
  const pop = () => {
    const top = tiles[0], f = keys.pop(), i = tiles.pop(), len = keys.length;
    if (len) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= len) break;
        if (c + 1 < len && keys[c + 1] < keys[c]) c++;
        if (f <= keys[c]) break;
        keys[k] = keys[c]; tiles[k] = tiles[c]; k = c;
      }
      keys[k] = f; tiles[k] = i;
    }
    return top;
  };
  const relax = (i, j, cost) => {
    const v = g[i] + cost + (wary ? wary(pointOf(nav, j)) : 0);
    if (seen[j] === turn && v >= g[j]) return;
    seen[j] = turn; g[j] = v; came[j] = i; push(v + left(j), j);
  };

  seen[a] = turn; g[a] = 0; came[a] = -1; push(left(a), a);
  for (let looked = 0; keys.length && looked < limit;) {
    const i = pop();
    if (i === b) {
      const path = [];
      for (let k = b; k >= 0; k = came[k]) path.push(pointOf(nav, k));
      return path.reverse();
    }
    if (done[i] === turn) continue;
    done[i] = turn; looked++;
    for (const [dx, dy, c] of NEIGHBOURS) {
      const j = i + dy * w + dx;
      if (!walk[j] || done[j] === turn) continue;
      if (dx && dy && !(walk[i + dx] && walk[i + dy * w])) continue;   // no corner cutting
      relax(i, j, c + (tight[j] ? 0.5 : 0));
    }
    if (stair[i] && walk[nav.links.get(i)]) relax(i, nav.links.get(i), 5);
  }
  return null;
}

/** Can a body walk straight from a to b on one storey? */
export function clearWalk(nav, a, b) {
  if (a.z !== b.z) return false;
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const px = -(b.y - a.y) / (d || 1) * 0.33, py = (b.x - a.x) / (d || 1) * 0.33;
  for (let t = 0; t <= d; t += 0.3) {
    const x = a.x + (b.x - a.x) * t / (d || 1), y = a.y + (b.y - a.y) * t / (d || 1);
    if (!nav.walk[indexOf(nav, x + px, y + py, a.z)] || !nav.walk[indexOf(nav, x - px, y - py, a.z)]) return false;
  }
  return true;
}

/** A random connected point, optionally inside a zone or within range of somewhere. */
export function randomPoint(nav, rng, { zone = null, near = null, range = 0 } = {}) {
  // Look only where the answer can be. Guessing over the whole map and keeping what landed close
  // failed four times in five for a small range, and the bigger the map the worse it got.
  const pick = near ? () => {
    const a = rng.next() * 6.2832, d = Math.sqrt(rng.next()) * range;
    return [near.x + Math.cos(a) * d, near.y + Math.sin(a) * d, near.z];
  } : zone ? () => [rng.range(zone.x0, zone.x1 + 1), rng.range(zone.y0, zone.y1 + 1), zone.z || 0] : null;
  if (!pick) return pointOf(nav, nav.open[rng.int(0, nav.open.length - 1)]);
  for (let k = 0; k < 40; k++) {
    const [x, y, z] = pick();
    if (x < 0 || y < 0 || x >= nav.w || y >= nav.h) continue;
    const i = indexOf(nav, x, y, z);
    if (nav.main[i]) return pointOf(nav, i);
  }
  return null;
}

// A separate walking graph keeps the shared collision grid, projectiles,
// AI sight lines and contractor pathfinding unchanged.
const localGraphs=new WeakMap();
export function sectorNav(map,sector){
  map = map.trainCover ? map : (map.baseMap || map); // Patrols can operate doors, never cross a standing coach.
  const full=navFor(map);
  if(!sector)return full;
  if(localGraphs.has(map))return localGraphs.get(map);
  const {w,h,n,stair,tight}=full,walk=full.walk.slice();
  for(let z=0;z<walk.length;z+=n){
    if(sector.axis==='y')walk.fill(0,z+sector.h*w,z+n);
    else for(let row=z;row<z+n;row+=w)walk.fill(0,row+sector.w,row+w);
  }
  const nav={map,w,h,n,walk,stair,links:full.links,tight,open:[]},s=map.spawns[0];
  nav.main=flood(nav,indexOf(nav,s.x,s.y,s.z||0));
  for(let i=0;i<walk.length;i++)if(nav.main[i])nav.open.push(i);
  localGraphs.set(map,nav);
  return nav;
}
