import { fillArms } from './armsLoot.js';
import { categoryPick, weightOf, premium } from './lootOdds.js';
import { RIDE } from '../shared/tuning.js';
import { districtFind, specialty } from './reserves.js';
import { inZone } from '../shared/world/floors.js';
import { approach, evidenceSites } from '../shared/world/evidenceSites.js';
import { navFor } from '../shared/world/nav.js';
import { makeRng } from '../shared/core/rng.js';
import { SMART_GLASSES } from '../shared/items/smartGlasses.js';
/**
 * What is in things.
 *
 * A table is [id, weight, min, max]. An id starting with '#' means "anything tagged that",
 * weighted by rarity, so adding an item to the registry is enough to put it in the world.
 */

import { WEAPONS } from '../shared/items/weapons.js';
import { ITEMS, itemDef, itemsWhere, makeItem } from '../shared/items/registry.js';
import { SHELF, STREAMERS } from '../shared/items/streamers.js';
import { DRAW, FINDS as LYING, RAID, SCAVENGER } from '../shared/tuning.js';
import { DRAWS, atStar, isQuiet, SPECIALTIES } from '../shared/world/draws.js';
import { addToGrid, makeInvGrid, makeInventory, stow } from '../shared/items/inventory.js';

const RARITY_WEIGHT = [100, 34, 10, 2.6, 0.35];

const TABLES = {
  crate: [2, 4, [['#tool', 30], ['#military', 22], ['#electronics', 14], ['545-standard', 14, 15, 45], ['762-standard', 9, 10, 30], ['#mod', 6], ['#backpack', 4], ['#armour', 5], ['#weapon', 7]]],
  medbox: [2, 4, [['#med', 70], ['#medical', 34]]],
  toolbox: [2, 4, [['#tool', 80], ['#electronics', 22], ['l-repairkit', 4]]],
  locker: [1, 3, [['#house', 22], ['#food', 18], ['#value', 9], ['#armour', 7], ['9mm-ball', 14, 10, 40], ['#med', 12], ['#backpack', 5], ['#mod', 5], ['#key', 1.2], ['smg-rattle', 2], ['#sidearm', 5]]],
  cabinet: [1, 3, [['#doc', 5.6], ['#house', 24], ['#value', 14], ['#electronics', 14], ['#key', 2.2], ['#food', 10]]],
  ammobox: [2, 4, [
    ['#primaryammo', 44], ['#primarymag', 12], ['#sideammo', 23], ['#sidemag', 8], ['9mm-ball', 20, 20, 60], ['9mm-steel', 6, 10, 30], ['545-standard', 24, 20, 60], ['545-hp', 8, 10, 30], ['545-ap', 4, 8, 20], ['762-standard', 16, 15, 40], ['762-ap', 3, 5, 15], ['12g-buck', 14, 6, 20], ['12g-slug', 6, 4, 12]]],
  safe: [1, 2, [['l-chain', 22], ['l-icon', 10], ['l-goldbar', 4], ['l-crypto', 5], ['l-circuit', 17], ['l-micro', 10], ['mod-scope', 12], ['mod-can', 12], ['l-whistle', 8]]],
};
// These two direct AP stacks bypass the category picker. Give starter
// districts more standard rounds without changing kit or body ammunition.
const ammoTables=[.34,.72,1.55].map(scale=>TABLES.ammobox[2].map(([id,w,...rest])=>
  [id,id.endsWith('-ap')?w*scale:w,...rest]));
const LOOSE = [['#armour',4],['#backpack',3]];
const POCKET_FINDS = [['#tool', 22], ['#house', 20], ['#food', 15], ['#electronics', 14], ['#med', 12], ['#medical', 8], ['#value', 7], ['#military', 8], ['#doc', 1.2], ['cash', 5, 40, 500]];

/** What somebody who has been at it a while already has in a borrowed coat: things worth carrying out. */
const FINDS = [['#value', 40], ['#electronics', 30], ['#mod', 20], ['#medical', 10]];
/** On top of what the tables give: how often there are banknotes, and how many. */
const CASH = { locker: [0.18, 80, 900], cabinet: [0.22, 150, 1500], safe: [1, 3000, 5000] };
/** The very rare things. RAID.WINDFALL is how often a box, a safe or a body has one of them. */
const WINDFALL = [['l-eth', 46], ['l-bonds', 24], ['l-crest', 13], ['l-egg', 9], ['l-kestrel', 9], ['l-violin', 5], ['l-btc', 5]];

const UNIQUE=WINDFALL.filter(([id])=>itemDef(id).rarity===4);

/** Money worth about `n` marks. Some of it is dollars, euros or Dogecoin instead, for the same amount. */
const FOREIGN = [['usd', 45], ['eur', 35], ['l-doge', 20]];
function notes(rng, n) {
  if (!rng.chance(RAID.FOREIGN)) return makeItem('cash', { n, fir: true });
  const id = FOREIGN[pickIndex(FOREIGN.map((r) => r[1]), rng)][0], d = itemDef(id);
  return makeItem(id, { n: Math.min(d.stack, Math.max(1, Math.round(n / d.price))), fir: true });
}

const pools = new Map();
function pool(tag) {
  if (!pools.has(tag)) {
    const want = tag === 'sidearm' ? d => d.sidearm
      : tag === 'primarymag' ? d => d.type === 'magazine' && WEAPONS[d.gunId].family
      : tag === 'primaryammo' ? d => d.type === 'ammo' && /^(300|556|57|20g|338|68)-/.test(d.id)
      : tag === 'sidemag' ? d => d.type === 'magazine' && itemDef(d.gunId).sidearm
      : tag === 'sideammo' ? d => d.type === 'ammo' && /^(357-|38-|45-|50-|10mm-|762x25-)/.test(d.id)
      : tag === 'armour' ? (d) => ['helmet', 'body'].includes(d.type) : (d) => d.tag === tag || d.type === tag || (tag === 'mod' && d.reserve);
    pools.set(tag, itemsWhere((d) => want(d) && !d.lineSupply && !d.fieldStock && !d.evidence && !d.extraFind && !d.big && d.rarity < 4 && !WINDFALL.some(([id]) => id === d.id)).map((d) => [d.id, RARITY_WEIGHT[d.rarity]]));
  }
  return pools.get(tag);
}

/** One roll of a table. `luck` above 1 tilts weights toward the rarer things. */
function roll(table, rng, luck, fir = true, box = null, danger = 0) {
  const row = table[pickIndex(table.map((r) => r[1]), rng)];
  let id = row[0], n = rng.int(row[2] || 1, row[3] || 1);
  if (id[0] === '#') {
    const all=pool(id.slice(1));
    // Freight frames and full suits drop in the open or on bodies.
    const p=box && (id==='#armour'||id==='#backpack') ? all.filter(([key])=>{
      const {w,h}=itemDef(key);
      return w<=box.gw && h<=box.gh || h<=box.gw && w<=box.gh;
    }) : all;
    if (!p.length) return makeItem('l-water',{fir});
    id = danger ? categoryPick(rng,id.slice(1),p.map(([key])=>key),danger)
      : p[pickIndex(p.map(([q, w]) => w * Math.pow(luck, ITEMS[q].rarity)), rng)][0];
    if (itemDef(id).type === 'ammo') n = rng.int(10, Math.min(30,itemDef(id).stack));
  }
  if (id === 'cash') return notes(rng, n);
  const d = itemDef(id);
  const opts = { n, fir };
  if (['weapon', 'helmet', 'body'].includes(d.type)) opts.condition = rng.range(0.4, 0.95);
  if (d.type === 'weapon') opts.mag = rng.int(0, 8);
  if (d.type === 'wallet' && rng.chance(0.7)) opts.cash = rng.int(60, 2400);
  return makeItem(id, opts);
}
function pickIndex(weights, rng) {
  let r = rng.next() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) return i; }
  return weights.length - 1;
}

// Which one it is, is luck and nothing else: the user asked for repeats, so nobody is helped to the ones they lack. The second shelf is rarer.
const guests = STREAMERS.map(([id], i) => [id, i < SHELF ? 1 : LYING.SHELF]);
const keepsake = (rng) => makeItem(rng.weighted(guests), {fir:true});

// A separate seeded stream leaves mission items, equipment, keepsakes and
// subsequent rolls alone. Never retry, expand a box or displace an item.
const extraTags = {
  toolbox:['tool','electronics'], crate:['tool','electronics','military'],
  medbox:['medical'], ammobox:['military'], locker:['house','food'],
  cabinet:['house','value','electronics'], safe:['value'],
};
const extras = itemsWhere(d=>d.extraFind && !d.sources);
const regional = itemsWhere(d=>d.sources);
// Use only an unfilled bonus slot. A second player opening the same box
// sees the same item, even if they have different jobs or no job at all.
function regionalDrop(c,{seed,mapId}) {
  const pool=regional.filter(d=>d.region===mapId && d.sources.includes(c.kind));
  if (!pool.length) return null;
  let key=seed^0x36de4f17;
  for(const ch of mapId+'/'+c.id) key=Math.imul(key^ch.charCodeAt(0),16777619);
  const rng=makeRng(key);
  if(!rng.chance(c.kind==='safe' ? .58 : .4)) return null;
  return makeItem(rng.weighted(pool.map(d=>[d.id,d.rarity===2?2:3])),{fir:true});
}
export function bonusFind(c, mapId, seed) {
  let key=seed ^ 0x48a21a9b;
  for (const ch of mapId+'/'+c.id) key=Math.imul(key^ch.charCodeAt(0),16777619);
  const rng=makeRng(key);
  if (!rng.chance(c.kind==='safe' ? .22 : .35)) return null;
  const options=[];
  for (const d of extras) {
    if (d.region && d.region!==mapId) continue;
    if (!extraTags[c.kind].includes(d.tag)) continue;
    const weight=[100,38,7,2][d.rarity];
    options.push([d.id,weightOf(d.id)*weight*(d.region?3:1)]);
  }
  return rng.weighted(options);
}

// Fill an otherwise unused bonus slot, using its own PRNG. Base, evidence,
// keepsake and regional rolls consume exactly the same random draws.
const fieldTables={
  crate:[.38,[['weapon',42],['mod',30],['body',6],['helmet',6],['backpack',6],['military',10]]],
  ammobox:[.34,[['ammo',47],['magazine',37],['mod',16]]],
  toolbox:[.25,[['tool',35],['electronics',30],['mod',35]]],
  locker:[.26,[['food',35],['house',22],['backpack',8],['helmet',5],['weapon',12],['mod',18]]],
  medbox:[.26,[['med',58],['medical',42]]],
  cabinet:[.2,[['value',10],['doc',19],['electronics',24],['house',22],['food',25]]],
  safe:[.22,[['value',30],['doc',14],['mod',56]]]
};
const fieldPool=itemsWhere(d=>d.fieldStock);
function fieldDrop(c,{seed,mapId}){
  const [chance,table]=fieldTables[c.kind];
  let key=seed^0x1e56b4d7;
  for(const ch of mapId+'/'+c.id)key=Math.imul(key^ch.charCodeAt(0),16777619);
  const rng=makeRng(key);
  if(!rng.chance(chance))return null;
  const category=rng.weighted(table);
  const choices=fieldPool.filter(d=>(d.tag||d.type)===category && d.w<=c.gw && d.h<=c.gh);
  if(!choices.length)return null;
  const id=rng.weighted(choices.map(d=>[d.id,weightOf(d.id)*[8,6,3,1][d.rarity]]));
  const opts={fir:true};
  if(category==='ammo')opts.n=rng.int(6,Math.min(26,itemDef(id).stack));
  if(category==='magazine'||category==='weapon')opts.mag=rng.int(0,6);
  if(['weapon','body','helmet'].includes(category))opts.condition=rng.range(.42,.95);
  return makeItem(id,opts);
}

// One reachable, ordinary box per room. Resolve on the static survey so
// opening order, quest ownership and the current power state cannot move it.
const caches=new WeakMap();
export function roomStock(map){
  const base=map.baseMap||map;
  if(caches.has(base))return caches.get(base);
  const stock=new Map(),reserved=new Set([...evidenceSites(base).sites.values()].map(s=>s.box.id));
  for(const [room,items] of Object.entries(SPECIALTIES[base.id]||{})){
    const z=base.zones.find(z=>z.id===room);
    if(!z)continue;
    const box=base.containers.find(c=>!c.locked && !c.arms && !c.rations && c.kind!=='safe' && !reserved.has(c.id)
      && !stock.has(c.id) && inZone(z,c) && items.every(key=>{
        const d=itemDef('l-'+key);
        return d.w<=c.gw && d.h<=c.gh;
      }) && approach(base,navFor(base),c));
    if(box)stock.set(box.id,{room,items:items.map(key=>'l-'+key)});
  }
  caches.set(base,stock);
  return stock;
}

// Two restocked neighbourhoods per raid. Pick from the static survey, never
// from the order players open containers. Only the area travels to the client.
const surveys=new WeakMap();
function localStream(seed,id){
  let key=seed^0x27f813;
  for(const ch of id)key=Math.imul(key^ch.charCodeAt(0),16777619);
  return makeRng(key);
}
function survey(map){
  const reserved=new Set([...evidenceSites(map).sites.values()].map(s=>s.box.id));
  const rooms=roomStock(map), nav=navFor(map), groups=new Map();
  for(const c of map.containers){
    if(c.arms||c.rations||c.kind==='safe'||c.locked||reserved.has(c.id)||rooms.has(c.id))continue;
    const zone=map.zones.filter(z=>inZone(z,c)).sort((a,b)=>
      (a.x1-a.x0+1)*(a.y1-a.y0+1)-(b.x1-b.x0+1)*(b.y1-b.y0+1))[0];
    if(!zone||!approach(map,nav,c,zone))continue;
    if(!groups.has(zone.id))groups.set(zone.id,{zone,sites:[]});
    groups.get(zone.id).sites.push(c);
  }
  return [...groups.values()].filter(g=>g.sites.length>=2);
}
export function restockedAreas(map,seed){
  const base=map.baseMap||map;
  if(!surveys.has(base))surveys.set(base,{list:survey(base),plans:new Map()});
  const {list,plans}=surveys.get(base);
  if(plans.has(seed))return plans.get(seed);
  const rng=localStream(seed,base.id),boxes=new Map(),areas=[];
  // One of the two is somewhere people hardly go, most of the time.
  const order=rng.shuffle([...list]);
  const few=order.filter(q=>isQuiet(base,q.zone.id)).length; // With only one such place it would be the same one every raid.
  if(rng.chance(DRAW.REPORT*Math.min(1,few/3))){const i=order.findIndex(q=>isQuiet(base,q.zone.id));if(i>0)order.unshift(...order.splice(i,1));}
  for(const {zone,sites} of order){
    if(areas.some(z=>z.name===zone.name || Math.hypot(z.x0-zone.x0,z.y0-zone.y0)<22))continue;
    areas.push(zone);
    for(const c of rng.shuffle([...sites]).slice(0,3))boxes.set(c.id,zone.id);
    if(areas.length===2)break;
  }
  // Keep a bounded set for concurrent raids.
  if(plans.size>=32)plans.delete(plans.keys().next().value);
  const plan={areas,boxes};
  plans.set(seed,plan);
  return plan;
}

/** The fourth argument is no longer used: it was the keepsakes somebody lacked. */
export function fillContainer(c, rng, danger = 1, _ = null, region = null) {
  const box = fillBox(c.arms && region ? { ...c, arms: null } : c, rng, danger, region);
  if (c.arms && region) {
    // Rolled as the box it was first, so every other box stays as it was.
    return fillArms(c, region.seed, region.mapId, danger, box.items.map((e) => e.item).filter((it) => itemDef(it.id).rarity === 4 || itemDef(it.id).evidence));
  }
  // A separate stream leaves all original contents, mission drops and other rolls intact.
  if (region?.stops && !c.locked && !c.evidence && !c.drop && !c.rations && (c.kind==='crate' || c.kind==='ammobox')) {
    const extra = localStream(region.seed ^ 0x217d, c.id);
    if (extra.chance(rideOdds(region.stops))) addToGrid(box,premium(extra,'military',RIDE.PREMIUM));
  }
  const smart=smartFind(c,region);
  if(smart)addToGrid(box,makeItem(smart,{fir:true}));
  return box;
}
export function smartFind(c,region) {
  if(!region?.map||c.evidence||c.drop||c.rations||!['cabinet','locker','crate','safe'].includes(c.kind))return null;
  const areas={relay:/monitoring|weather lab|command bunker|tape library/i,mall:/security office/i,garrison:/kit loft|command hall|mast room|muster vault/i};
  const match=areas[region.mapId];
  if(!match||!region.map.zones.some(z=>match.test(z.name)&&inZone(z,c)))return null;
  const rng=localStream(region.seed^0x5a4782,c.id);
  return rng.chance(.035)?rng.weighted(SMART_GLASSES.map((d,i)=>[d.id,[72,23,5][i]])):null;
}
export const rideOdds = stops => 1 - (1 - RIDE.PREMIUM) ** Math.min(stops, RIDE.MAX_BONUS_LEGS);
function fillBox(c, rng, danger, region) {
  const g = makeInvGrid(c.gw, c.gh);
  const [lo, hi, baseTable] = TABLES[c.kind];
  const table = c.kind==='ammobox' ? ammoTables[danger-1] : baseTable;
  const safe = c.kind === 'safe', [often, least, most] = CASH[c.kind] || [0];
  // First, while there is room for it.
  if (rng.chance((safe ? RAID.WINDFALL.safe : RAID.WINDFALL.box)[danger-1]))
    addToGrid(g,roll(safe ? WINDFALL : UNIQUE,rng,1));
  if (rng.chance(safe ? RAID.KEEPSAKE.safe : RAID.KEEPSAKE.box * danger)) addToGrid(g, keepsake(rng));
  if (!safe && rng.chance(RAID.PICKED_CLEAN)) return restock(g,c,region,danger);
  if (rng.chance(often)) for (let i = safe ? rng.int(...RAID.SAFE_NOTES) : 1; i > 0; i--) addToGrid(g, notes(rng, rng.int(least, most)));
  // Quest items keep their own chances even when the safe pays less.
  if(safe){
    if(rng.chance(.56))addToGrid(g,roll([['#doc',1]],rng,1,true,c,danger));
    if(rng.chance(.46))addToGrid(g,makeItem('l-watch',{fir:true}));
  }
  const n = safe ? 1 + Number(rng.chance([.04,.47,.82][danger-1]))
    : rng.int(lo,hi) - Number(rng.chance(RAID.PICKED_OVER));
  for (let i = Math.max(1, n); i > 0; i--) addToGrid(g, roll(table, rng, 1, true, c, danger));
  if (region && g.items.length) {
    const id=bonusFind(c,region.mapId,region.seed);
    if (id) addToGrid(g,makeItem(id,{fir:true}));
    else if(!c.evidence){
      const item=fieldDrop(c,region) || regionalDrop(c,region);
      if(item)addToGrid(g,item);
    }
  }
  // Keep the standard rolls, empty boxes and raid random stream intact.
  if(region?.map && g.items.length && !c.evidence && !c.rations && !c.locked && !safe){
    const local=roomStock(region.map).get(c.id);
    if(local){
      let key=region.seed^0x217ca5e;
      for(const ch of region.mapId+'/'+local.room)key=Math.imul(key^ch.charCodeAt(0),16777619);
      const pick=makeRng(key);
      if(pick.chance(.72))addToGrid(g,makeItem(pick.pick(local.items),{fir:true}));
    }
  }
  if(region?.map && g.items.length && !c.evidence && !c.rations && !safe && !roomStock(region.map).has(c.id)){
    const extra=districtFind(region,c);
    if(extra)addToGrid(g,extra);
  }
  return restock(g,c,region,danger);
}

// Restocking also brings something to a picked-clean shelf. Do not displace
// gear or quest items if the regular contents already filled the grid.
function restock(g,c,region,danger){
  if(region?.map && DRAWS[region.map.id]?.prize && c.kind!=='safe' && !c.rations && !c.evidence && !c.locked && atStar(region.map,c) && !roomStock(region.map).has(c.id)){
    const rng=localStream(region.seed^0x5a7,c.id);
    if(rng.chance(DRAW.PRIZE))addToGrid(g,premium(rng,specialty(region.map,c),[.05,.12,.24][danger-1]));
  }
  if(region?.map && c.kind!=='safe' && !c.rations && !c.evidence && !c.locked){
    if(restockedAreas(region.map,region.seed).boxes.has(c.id)){
      const rng=localStream(region.seed,c.id);
      addToGrid(g,premium(rng,specialty(region.map,c),[.12,.28,.48][danger-1]));
    }
  }
  return g;
}
export function looseItem(rng, danger = 1) {
  const luck=1+(danger-1)*.35;
  const ordinary=roll(POCKET_FINDS,rng,luck);
  const gear=makeRng(rng.save()^0x464c4f52);
  // Do not change the raid stream, including the next placement.
  if(gear.chance([.0004,.001,.002][danger-1]))return roll(UNIQUE,gear,1);
  return gear.chance(.024) ? roll(LOOSE,gear,1,true,null,danger) : ordinary;
}

// ---------------------------------------------------------------------------
// What people are carrying
// ---------------------------------------------------------------------------

/**
 * Long tails on purpose. Most locals have a rattle gun and a cotton hat, but any one of them
 * may be the one who found something, and you only know by looking.
 *   cond, extra   ranges for wear and for how many odds and ends they carry
 *   hot           chance of the good ammunition; `odd` of something unusual but no better
 *   optic, muzzle chance of each. side: chance of a pistol as well
 */
const KITS = {
  scav: {
    weapon: [['rifle-saddler',4], ['smg-stoker',3], ['shotgun-plover',3], ['smg-spur',4], ['shotgun-boar',3], ['shotgun-alder',7], ['smg-shrew',3], ['carbine-talus',1], ['smg-pipit', 7], ['carbine-rime', 4], ['smg-rattle', 18], ['shotgun-farm', 22], ['pistol-mk3', 18], ['carbine-line', 20], ['shotgun-drover', 9], ['smg-cutter', 4], ['carbine-marker', 2.5], ['rifle-kestrel', 2]],
    body: [[null, 48], ['rig-canvas', 38], ['rig-scout', 11], ['rig-linesman', 1.5]], helmet: [[null, 56], ['helm-liner', 36], ['helm-signals', 7], ['helm-breaker', 1]],
    bag: [[null, 38], ['bag-sling', 42], ['bag-day', 16], ['bag-line', 3], ['bag-freight', 0.8]], cond: [0.25, 0.8], extra: [1, 4], hot: 0.06, odd: 0.25, optic: 0.06, muzzle: 0.07, side: 0.1,
  },
  contractor: {
    weapon: [['carbine-tern',5], ['carbine-moth',3], ['rifle-saddler',2], ['rifle-curlew',2], ['rifle-thistle',2], ['shotgun-sluice',4], ['carbine-bearing',4], ['rifle-lantern',4], ['carbine-rook',5], ['rifle-rampart',3], ['smg-kite',4], ['shotgun-weir',3], ['carbine-summit',5], ['smg-swift',5], ['rifle-cirque',2], ['rifle-sleet',2], ['shotgun-bell', 6], ['rifle-signal', 4], ['carbine-switch', 8], ['carbine-marker', 21], ['smg-cutter', 20], ['rifle-kestrel', 12], ['rifle-drift', 14], ['shotgun-drover', 13], ['carbine-line', 10]],
    body: [['rig-scout', 42], ['rig-linesman', 34], ['rig-quartermaster', 11], ['rig-canvas', 11], ['rig-revetment', 1.5]], helmet: [['helm-signals', 50], ['helm-breaker', 28], [null, 22]],
    bag: [['bag-day', 44], ['bag-line', 28], ['bag-sling', 18], ['bag-freight', 4], [null, 6]], cond: [0.5, 0.98], extra: [2, 5], hot: 0.28, odd: 0.4, optic: 0.45, muzzle: 0.35, side: 0.35,
  },
  guard: {
    weapon: [['rifle-boulder',2], ['carbine-tern',4], ['carbine-moth',2], ['rifle-skua',2], ['shotgun-thresher',2], ['carbine-bearing',3], ['carbine-basin',5], ['rifle-ash',2], ['rifle-hail',3], ['rifle-anvil',3], ['rifle-spire',2], ['carbine-talus',5], ['carbine-marker', 34], ['smg-cutter', 28], ['shotgun-drover', 20], ['rifle-drift', 16], ['rifle-kestrel', 6]],
    body: [['rig-scout', 40], ['rig-linesman', 55], ['rig-quartermaster', 5]], helmet: [['helm-signals', 56], ['helm-breaker', 32], [null, 12]],
    bag: [['bag-day', 60], ['bag-line', 26], ['bag-sling', 14]], cond: [0.55, 0.92], extra: [1, 4], hot: 0.25, odd: 0.3, optic: 0.35, muzzle: 0.25, side: 0.25,
  },
};
const ODD = { '9mm': ['9mm-hollow'], '5.45': ['545-hp', '545-tracer'], '7.62': ['762-standard', '762-trace'], '12g': ['12g-buck', '12g-magnum', '12g-flechette', '12g-fire'],
  '20g': ['20g-magnum'], '5.56': ['556-hp', '556-trace'], '5.7': ['57-hp'], '10mm': ['10mm-hp'], '.45 ACP': ['45-ripper'], '.300': ['300-sub'] };
// Replace a fraction of existing occupied slots with comparable gear.
// Never fill deliberately empty slots or hand late armor to ordinary scavs.
// Hired contractors draw from the contractor table before the raid clears FIR.
const substitutes={
  'rig-canvas':['rig-sorter','rig-underpass','rig-ferry'],
  'rig-scout':['rig-ferry','rig-stoker','rig-pathfinder'],
  'rig-linesman':['rig-gantry','rig-porcelain'],
  'rig-quartermaster':['rig-redoubt','rig-gantry'],
  'rig-revetment':['rig-keystone','rig-bulwark'],
  'helm-liner':['helm-brakeman','helm-foundry','helm-rivet'],
  'helm-signals':['helm-skylark','helm-tarn','helm-lock'],
  'helm-breaker':['helm-flint','helm-switchyard'],
  'bag-sling':['bag-ticket','bag-quiver','bag-parcel'],
  'bag-day':['bag-wader','bag-aid','bag-climber'],
  'bag-line':['bag-toolbox','bag-climber'],
  'bag-freight':['bag-frost','bag-rapid']
};
function alternate(id,kind,boss,rng){
  if(!id || !substitutes[id])return id;
  const rare=boss || ['rig-quartermaster','rig-revetment','bag-freight'].includes(id);
  if(!rng.chance(rare ? .10 : .29))return id;
  if(boss && id==='helm-breaker')return rng.pick(['helm-switchyard','helm-bastion','helm-warden']);
  if(boss && id==='bag-freight')return rng.pick(['bag-frost','bag-portage']);
  if(kind==='scav' && id==='bag-freight')return id;
  return rng.pick(substitutes[id]);
}
const BOSS = {
  switcher:{weapon:'carbine-nightmail',body:'rig-linesman',helmet:'helm-patrol',bag:'bag-day',ammo:'545-ap',carry:[['l-railclock',1],['key-bond',.45]]},
  reed:{weapon:'smg-lowtide',body:'rig-quay',helmet:null,bag:'bag-courier',ammo:'9mm-steel',carry:[['l-watch',1],['med-case',.5]]},
  flint:{weapon:'shotgun-highwater',body:'rig-quay',helmet:null,bag:'bag-courier',ammo:'12g-slug',carry:[['l-chain',1],['mod-port',.6]]},
  forester:{weapon:'rifle-oldgrowth',body:'rig-linesman',helmet:null,bag:'bag-line',ammo:'300-core',carry:[['l-crest',1],['mod-scope',.5]]},
  assay:{weapon:'rifle-foolsgold',body:'rig-quartermaster',helmet:'helm-breaker',bag:'bag-freight',ammo:'50-ball',carry:[['l-geode',1],['l-goldbar',.45]]},
  echo:{weapon:'carbine-callsign',body:'rig-revetment',helmet:'helm-patrol',bag:'bag-day',ammo:'556-tip',carry:[['l-radio',1],['l-crypto',.5]]},
  provost:{weapon:'rifle-boulder',body:'rig-revetment',helmet:null,bag:'bag-day',ammo:'762-ap',carry:[['key-registry',.5],['l-crest',1],['l-crypto',.45]]},
  floorwalker:{weapon:'smg-tug',body:'rig-quartermaster',helmet:null,bag:'bag-courier',ammo:'9mm-steel',carry:[['l-whistle',1],['pass-mall-bank',1]]},
  motorman:{weapon:'shotgun-patrol',body:'rig-stoker',helmet:null,bag:'bag-courier',ammo:'12g-buck',carry:[['l-whistle',1],['l-railclock',.35]]},
  registrar: { weapon: 'rifle-registrar', body: 'rig-quartermaster', helmet: null, bag: 'bag-line', ammo: '762-ap', carry: [['key-registry', 0.5], ['doc-ledger', 0.6], ['l-goldbar', 0.6], ['mod-scope', 0.5]] },
  concierge: { weapon: 'smg-roomservice', body: 'rig-quartermaster', helmet: null, bag: 'bag-line', ammo: '45-core', carry: [['key-suite', 0.5], ['doc-photo', 0.6], ['l-goldbar', 0.7], ['mod-can', 0.6], ['l-brandy', 1]] },
  warden: { weapon: 'rifle-lockdown', body: 'rig-revetment', helmet: 'helm-breaker', bag: 'bag-freight', ammo: '762-ap', carry: [['key-pump', 0.5], ['doc-roll', 0.6], ['l-warhead', 0.4], ['l-crypto', 0.4]] },
};
const HOT = { '7.62×25':'762x25-steel', '.300':'300-core', '10mm':'10mm-core', '.45 ACP':'45-hp', '5.56':'556-tip', '5.7':'57-core', '20g':'20g-slug', '.338':'338-ap', '.300 Win Mag':'300wm-ap', '.50 BMG':'50bmg-ap', '6.8':'68-trace', '9mm': '9mm-steel', '5.45': '545-ap', '7.62': '762-ap', '12g': '12g-slug' };

/**
 * Dress somebody. The result is an ordinary inventory: it is exactly what you will find. `grade` is for a
 * player borrowing a coat (shared/data/sides.js); everybody else gets what they always got.
 */
export function makeKit(kind, rng, bossId = null, grade = 0, finds = 0, issue = null) {
  const inv = makeInventory();
  if (kind === 'scav') inv.secure = null;
  const put = (it) => stow({ inv }, it, ['bag', 'pockets']);
  // Rolling a new silhouette must not also reroll that actor's ammunition
  // or the next patrol. The kit and raid retain their existing stream.
  const gearRng=makeRng(rng.save()^0x4b4c4745);
  const boss = BOSS[bossId];
  const k = KITS[kind] || KITS.guard;
  const pick = (t) => t[pickIndex(t.map(([id, w]) => w * (id === null ? SCAVENGER.NOTHING ** grade : (1 + SCAVENGER.RARER * grade) ** ITEMS[id].rarity)), rng)][0];
  const cond = () => (boss ? rng.range(0.85, 1) : Math.min(0.98, rng.range(...k.cond) + SCAVENGER.SOUNDER * grade));

  const assigned=issue==='sniper'?'rifle-cirque':issue==='military'?'carbine-talus':
    issue==='recon'?'carbine-marker':null;
  const gun = makeItem(boss ? boss.weapon : assigned||pick(k.weapon), { condition: cond(), fir: true });
  const cal = WEAPONS[gun.id].calibre;
  gun.ammoId = boss ? boss.ammo : rng.chance(k.hot) ? HOT[cal] || gun.ammoId : ODD[cal] && rng.chance(k.odd) ? rng.pick(ODD[cal]) : gun.ammoId;
  if(issue==='sniper')gun.mods.optic=makeItem('mod-scope',{fir:true});
  else if (rng.chance(k.optic)) gun.mods.optic = makeItem(!itemDef(gun.id).sidearm && rng.chance(0.22) ? 'mod-scope' : 'mod-reflex', { fir: true });
  if (rng.chance(k.muzzle)) gun.mods.muzzle = makeItem(rng.pick(['mod-brake', 'mod-can']), { fir: true });
  inv.equip.primary = gun;
  for (const [slot, id] of [['body', boss ? boss.body : pick(k.body)], ['helmet', boss ? boss.helmet : pick(k.helmet)], ['backpack', boss ? boss.bag : pick(k.bag)]]) {
    // Patrol leads set the pace for a whole formation. Keep their issued
    // kit so a lighter random rig cannot pull them away from their team.
    if (id) put(makeItem(issue ? id : alternate(id,kind,boss,gearRng), { condition: cond(), fir: true }));
  }
  let rounds = rng.int(12, 44);
  if (gun.magazine) {
    const n = Math.min(rounds, gun.mag);
    if (put(makeItem(gun.magazine.id, { mag: n, ammoId: gun.ammoId, fir: true }))) rounds -= n;
  }
  if (rounds) put(makeItem(gun.ammoId, { n: rounds, fir: true }));
  if (!boss && !itemDef(gun.id).sidearm && rng.chance(k.side)) {
    inv.equip.sidearm = makeItem(pick(pool('sidearm')), { condition: cond(), fir: true });
  }
  if (kind !== 'scav') put(makeItem(rng.pick(['med-tin', 'med-field', 'med-tourniquet', 'med-bandage', 'med-pills', 'med-splint', 'med-dressings', 'med-pouch', 'med-mend']), { fir: true }));
  for (const [from, id] of [[1, 'med-bandage'], [2, 'l-water'], [3, 'med-tin']]) if (grade >= from) put(makeItem(id, { fir: true }));
  if (rng.chance(kind === 'scav' ? 0.2 : 0.4)) put(makeItem(rng.pick(['l-water', 'l-water', 'l-rusks', 'l-tin']), { fir: true }));
  for (const [id, p] of boss ? boss.carry : []) if (rng.chance(p)) put(makeItem(id, { fir: true, n: 1 }));
  const [often, least, most] = RAID.POCKET_MONEY[boss ? 'boss' : kind] || RAID.POCKET_MONEY.guard;
  if (rng.chance(often)) { const n = rng.int(least, most); put(kind === 'scav' && rng.chance(RAID.WALLETS) ? makeItem('wallet', { cash: n, fir: true }) : notes(rng, n)); }
  if (rng.chance(boss ? RAID.WINDFALL.boss : RAID.WINDFALL.body)) put(roll(WINDFALL, rng, 1));
  if (rng.chance(boss ? RAID.KEEPSAKE.boss : RAID.KEEPSAKE.body)) put(keepsake(rng));
  // On a stream of its own, so that nobody else's gear changes with it.
  const aid = makeRng(rng.save() ^ 0x3d1c77), who = boss ? 'boss' : kind;
  if (aid.chance(RAID.LIMB_KIT[who] ?? 0)) { const id = boss || aid.chance(0.2) ? 'med-surgery' : 'med-mend'; put(makeItem(id, { left: aid.int(1, itemDef(id).uses), fir: true })); }
  if (aid.chance(RAID.PAINKILLERS[who] ?? 0)) put(makeItem('med-pills', { left: aid.int(2, 4), fir: true }));
  for (let i = finds; i > 0; i--) put(roll(FINDS, rng, 2));
  for (let i = rng.int(...k.extra); i > 0; i--) put(roll(POCKET_FINDS,rng,kind==='scav'?1:1.35));
  return inv;
}
