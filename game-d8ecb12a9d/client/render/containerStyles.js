// These are appearances of the map's seven searchable kinds. The server still
// owns the original id, grid, search time, cover and contents. Heights in metres.
import { zoneAt } from '../../shared/world/floors.js';

export const styles = {
  crate: [
    ['crate','Supply Crate',.81], ['duffel','Field Duffel',.49],
    ['drum','Salvage Drum',.94], ['pallet','Cargo Bundle',.79],
    ['trunk','Travel Trunk',.56], ['pack','Trail Pack',.83],
    ['cooler','Supply Cooler',.59],
  ],
  ammobox: [
    ['ammobox','Ammunition Box',.55], ['tube','Ammo Tubes',.87],
    ['belt','Belt Can',.43], ['ordnance','Ordnance Crate',.64],
    ['magazines','Magazine Pouch',.47],
  ],
  medbox: [
    ['medbox','Medical Box',.65], ['trauma','Trauma Bag',.51],
    ['firstAid','First Aid Tin',.32], ['cold','Medical Cooler',.84],
  ],
  toolbox: [
    ['toolbox','Tool Chest',1.01], ['tote','Tool Tote',.67],
    ['pail','Tool Bucket',.76], ['roll','Tool Roll',.37],
    ['case','Power Tool Case',.39],
  ],
  locker: [
    ['locker','Locker',1.85], ['single','Kit Locker',1.94],
    ['cage','Gear Cage',1.61], ['wardrobe','Wardrobe',1.77],
  ],
  cabinet: [
    ['cabinet','Filing Cabinet',1.47], ['mail','Mail Slots',1.65],
    ['archive','Archive Rack',1.82], ['card','Card Catalog',1.29],
  ],
  safe: [
    ['safe','Strongbox',1.12], ['vault','Drum Safe',.81],
    ['cash','Cash Box',.43],
  ],
};
for (const [kind, list] of Object.entries(styles)) {
  styles[kind] = list.map(([model,name,height]) => ({model,name,height}));
}

// Prefer appropriate props in a few distinctive rooms. Avoid the same model
// twice in a cluster, even in rooms containing several of the same loot type.
const rooms = {
  orchard:{crate:"cooler",locker:"wardrobe"}, weaver:{locker:"single",crate:"trunk"},
  linden:{crate:"pack",locker:"wardrobe"}, chemist:{medbox:"cold",ammobox:"magazines"},
  flats:{locker:"wardrobe",crate:"trunk"}, cottages:{locker:"wardrobe",crate:"duffel"},
  ranger:{locker:"single",crate:"pack"}, lodge:{locker:"wardrobe",crate:"pack"},
  canteen:{crate:"cooler"}, kitchen:{crate:"cooler"}, dorm:{locker:"single"},
  engine:{crate:"drum",toolbox:"pail"}, workshop:{crate:"pallet",toolbox:"pail"},
  watch: { crate:'duffel', ammobox:'tube', locker:'single', cabinet:'mail' },
  luggage: { crate:'trunk', locker:'wardrobe' },
  clinic: { medbox:'trauma', crate:'cooler' },
  diesel: { toolbox:'pail', crate:'drum' },
  dispatch: { cabinet:'mail' }, records: { cabinet:'archive' },
  bank: { safe:'vault', cabinet:'card' },
  outfit: { crate:'pack' }, rental: { locker:'cage' },
};
// Keep these out of the ordinary random style pools.
const arms = { safe:{model:'gunSafe',name:'Gun Safe',height:1.62}, pistol:{model:'pistolCase',name:'Pistol Case',height:.33} };
const layouts = new WeakMap();
export function containerStyles(map) {
  if (layouts.has(map)) return layouts.get(map);
  const layout = new Map(), placed = new Map();
  for (const c of map.containers) {
    if (c.arms) { layout.set(c.id,arms[c.arms]); continue; }
    const list = styles[c.kind];
    if (!list || c.host) continue;
    const zone = zoneAt(map,c.x,c.y,c.z);
    const preferred = rooms[zone?.id]?.[c.kind];
    let seed = 2166136261;
    for (const ch of map.id + '/' + c.id) seed = Math.imul(seed ^ ch.charCodeAt(0),16777619);
    let start = list.findIndex(v => v.model === preferred);
    if (start < 0) start = (seed >>> 0) % list.length;
    let choice, best = -1;
    for (let i=0; i<list.length; i++) {
      const style = list[(start+i)%list.length];
      let distance = 100;
      for (const p of placed.get(style) || []) {
        if (p.z===c.z) distance = Math.min(distance,(c.x-p.x)**2+(c.y-p.y)**2);
      }
      if (distance>best) { best=distance; choice=style; }
      if (best===100) break;
    }
    if (!placed.has(choice)) placed.set(choice,[]);
    placed.get(choice).push(c);
    layout.set(c.id,choice);
  }
  layouts.set(map,layout);
  return layout;
}
