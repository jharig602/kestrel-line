import {hasInfrared,paintInfrared} from './infraredArt.js';
import { gearSheets, gearTiles } from './gearIcons.js';
// Each legacy WebP has five rows of five isolated 120px tiles.
// The list doubles as a manifest for the item-art coverage test.
const atlases = [
  ['dispatch', 'l-pitcap l-manometer l-sheave l-copper l-cutout l-cassette l-scanner l-studio l-triode l-headset l-rescuer l-pitlamp l-wheel l-lanyard l-spanner l-visor l-fob l-beacon l-scarf l-scent l-punch l-capsule l-bondlock l-manifest l-redlamp'],
  ['finds1', 'l-caliper l-grease l-bearing l-padlock l-ratchet l-capacitor l-relay l-speaker l-tester l-resistor l-compass l-flare l-goggles l-torch l-mapcase l-stethoscope l-scissors l-thermometer l-oximeter l-vials l-stamp l-railclock l-bell l-barometer l-lamp'],
  ['finds2', 'l-saw l-tapemeasure l-clamp l-brush l-shackle l-candle l-thread l-enamel l-kettle l-razor l-honey l-sardines l-apples l-lemon l-chocolate l-camera l-brooch l-harmonica l-pen l-ring l-passport l-ticket l-musicbox l-lens l-geode'],
  ['supplies', '9mm-ball 9mm-hollow 9mm-steel 12g-buck 12g-slug 545-standard 545-hp 545-ap 545-tracer 762-standard 762-ap mag-pistol-mk3 mag-smg-pipit mag-carbine-line mag-rifle-drift key-registry key-suite key-pump key-bond key-relay keyring cash usd eur l-doge'],
  ['kit', 'rig-canvas rig-scout rig-linesman rig-quartermaster rig-revetment helm-liner helm-signals helm-breaker bag-sling bag-day bag-line bag-freight case-rounds case-med case-value case-junk case-guest case-guns case-trunk med-defib g-frag g-smoke g-flash med-bandage med-pouch'],
  ['equipment', 'med-dressings med-tourniquet med-splint med-tin med-field med-case med-satchel med-mend med-surgery med-survival med-pills med-stim med-kick mod-scope wallet mod-handstop mod-grip mod-stock mod-wire mod-laser mod-prism mod-hush mod-can mod-brake mod-reflex'],
  ['loot1', 'l-tape l-screws l-pliers l-hose l-drill l-motor l-repairkit l-battery l-wires l-valve l-radio l-circuit l-crypto l-fuse l-meter l-crystal l-seal l-wrench l-spool l-powder l-plate l-optics l-warhead l-tags l-micro'],
  ['loot2', 'st-peanut st-mug st-shades st-wolf st-medal st-mask st-cookie st-root st-muffin st-shirt st-bear st-bacon st-halberd st-dice st-crown st-boots st-globe st-fedora l-goldmic l-violin l-watch l-chain l-icon l-goldbar l-kestrel'],
  ['loot3', 'l-soap l-matches l-tin l-coffee l-brandy l-saline l-antibiotic l-whistle l-mittens l-cocoa l-flask l-water l-rusks l-peaches l-egg l-eth l-btc l-bonds l-crest doc-order doc-tape doc-photo doc-roll doc-ledger doc-manifest'],
];
import { EVIDENCE, BOSS_FILES } from '../../shared/data/evidence.js';
import { KEYS } from '../../shared/data/fieldwork.js';
import { ITEMS } from '../../shared/items/registry.js';
export const artwork = new Map();
const loaded = new Map();
for (const [file, items] of atlases) {
  items.split(' ').forEach((id,cell) => artwork.set(id,{file,cell}));
}
artwork.set('l-clean',artwork.get('l-brush'));
artwork.set('l-scav-tags',artwork.get('l-tags'));
for(const [key,base] of Object.entries({
  'rig-quay':'rig-linesman','helm-patrol':'helm-signals','bag-courier':'bag-line',
  'med-cadet':'med-pouch','med-dawn':'med-stim','9mm-trace':'9mm-ball','545-patrol':'545-standard',
  '300-ball':'762-standard','300-core':'762-ap','357-flat':'9mm-ball','357-jacket':'9mm-steel',
  '38-lead':'9mm-ball','38-plus':'9mm-hollow','45-ball':'9mm-ball','45-hp':'9mm-hollow',
  '10mm-ball':'9mm-ball','10mm-core':'9mm-steel','50-ball':'762-standard','50-hp':'762-ap',
  '762x25-ball':'545-standard','762x25-steel':'545-ap',
  '556-ball':'545-standard','556-tip':'545-ap','57-ball':'9mm-ball','57-core':'9mm-steel',
  '20g-buck':'12g-buck','20g-slug':'12g-slug','338-match':'762-standard','338-ap':'762-ap',
  '68-ball':'762-standard','68-trace':'545-tracer',
  '762-soft':'762-standard','12g-field':'12g-buck',
  '12g-magnum':'12g-buck','12g-flechette':'12g-buck','12g-fire':'12g-buck','12g-ripper':'12g-slug','12g-ap':'12g-slug','20g-magnum':'12g-buck','20g-ap':'12g-slug',
  '9mm-ripper':'9mm-hollow','45-ripper':'9mm-hollow','45-core':'9mm-steel','10mm-hp':'9mm-hollow','57-hp':'9mm-hollow','556-hp':'545-hp','556-trace':'545-tracer',
  '762-trace':'545-tracer','762-fire':'762-ap','300-sub':'762-standard','68-ap':'762-ap','762-match':'762-standard','300wm-match':'762-standard','300wm-ap':'762-ap','50bmg-ball':'762-standard','50bmg-ap':'762-ap'
})) artwork.set(key,artwork.get(base));
for(const [key,base] of Object.entries({plum:'honey',mint:'water',stew:'tin',rye:'rusks',pliers2:'pliers',
 axle:'bearing',distress:'radio',dial:'meter',signal:'flare',orders:'mapcase',culture:'vials',salts:'antibiotic',
 beeswax:'candle',china:'enamel',pendant:'brooch',archive:'camera'}))artwork.set('l-'+key,artwork.get('l-'+base));
for(const e of [...EVIDENCE,...BOSS_FILES]) artwork.set(e.id,artwork.get(e.art));
for(const [i,k] of KEYS.entries())artwork.set(k.id,artwork.get(['key-registry','key-suite','key-pump','key-bond','key-relay'][i%5]));
for(const [key,art] of Object.entries({trailmix:'rusks',pinetea:'coffee',chowder:'tin',feast:'peaches',
    broth:'tin',jerky:'rusks',juice:'lemon',oats:'honey'})) artwork.set('l-'+key,artwork.get('l-'+art));
// Share the four magazine shells. Each gets a weapon-specific band and
// the extended version gets a second stripe when the icon is rendered.
export const magazineBands = {
  'shotgun-sluice':'#4d6470','shotgun-thresher':'#a07a3e','shotgun-plover':'#9a7448','pistol-needle':'#3d5a63','smg-stoker':'#6d4a35','carbine-bearing':'#5c6b52','rifle-lantern':'#a9986b','rifle-curlew':'#b98a4e','rifle-thistle':'#5a3626','rifle-skua':'#67756a','rifle-gannet':'#cfc5ab','carbine-nightmail':'#6f2f2a','smg-lowtide':'#3f6d63','shotgun-highwater':'#3b2a22','rifle-oldgrowth':'#4a3323','rifle-foolsgold':'#3d3a36','carbine-callsign':'#69726f','smg-roomservice':'#5c1f24','rifle-lockdown':'#3c536b','carbine-tern':'#9aa4a4','pistol-hornet':'#8a6a2c','carbine-moth':'#7a6a55','rifle-saddler':'#7a4528','rifle-boulder':'#7c7f7a',
  'carbine-rook':'#2d566b',
  'carbine-basin':'#b9623e',
  'smg-spur':'#a08253',
  'smg-kite':'#467769',
  'rifle-rampart':'#52634a',
  'rifle-ash':'#dcc599',
  'rifle-hail':'#528a9d',
  'pistol-union':'#a8562b',
  'pistol-fjord':'#d46b31',
  'pistol-gilt':'#332b2c',
  'pistol-zarya':'#9d3030',
  'pistol-volna':'#c57d36',
  'pistol-jade':'#268676',
  'pistol-crane':'#bc9c6b',
  'pistol-brno':'#293947',
  'carbine-talus':'#bd824c',
  'carbine-summit':'#62715a',
  'smg-shrew':'#ab6250',
  'smg-swift':'#3a7996',
  'rifle-cirque':'#536971',
  'rifle-spire':'#909770',
  'rifle-anvil':'#65694c',
  'rifle-sleet':'#557484',
  'pistol-adler':'#707c48',

  'smg-dart':'#c45e36','smg-tug':'#477369','carbine-slate':'#375776','carbine-larch':'#da9950','rifle-pike':'#637264','rifle-breakwater':'#4c636a',
  'smg-wasp':'#ffbf42','carbine-spruce':'#72bb88','rifle-heron':'#7e9acd',
  'pistol-mk3':'#daa775','smg-rattle':'#edac3a','smg-pipit':'#8fc277','smg-cutter':'#91c9eb',
  'carbine-line':'#ffb74d','carbine-marker':'#a0d077','carbine-switch':'#54d6c5','carbine-rime':'#d8e7e7',
  'rifle-kestrel':'#db8c47','rifle-drift':'#9acaf6','rifle-signal':'#da5a47','rifle-registrar':'#efd56f'
};
for (const gun of Object.keys(magazineBands)) {
  const family=gun.split('-')[0];
  const base={pistol:'pistol-mk3',smg:'smg-pipit',carbine:'carbine-line',rifle:'rifle-drift',shotgun:'rifle-drift'}[family];
  for (const prefix of ['mag-','long-','reserve-']) if (ITEMS[prefix+gun]) artwork.set(prefix+gun,artwork.get('mag-'+base)); // a tube has none
}
let onPaint;
export function whenPainted(fn) { onPaint=fn; }
const pending=new Set(), initial=new Set();
export function artPending(id) {
  return initial.has((gearTiles.get(id) || artwork.get(id))?.file);
}
if (globalThis.Image?.prototype?.decode) {
  // A temporary network or decode failure must not lock in the sketch for
  // the session. Retry missing sheets only and also recover on reconnect.
  async function load(file,attempt=0) {
    if (loaded.has(file) || pending.has(file)) return;
    pending.add(file);
    // A stalled request must not make a slot invisible indefinitely.
    if (!attempt) initial.add(file);
    const timeout = !attempt && setTimeout(() => {
      if (initial.delete(file)) onPaint?.(file);
    }, 2000);
    const sheet=new Image();
    sheet.decoding='async';
    sheet.src=new URL('../art/'+file+'.webp',import.meta.url).href;
    try {
      await sheet.decode();
      const [width,height]=gearSheets.get(file)||[600,600];
      if (sheet.naturalWidth===width && sheet.naturalHeight===height) loaded.set(file,sheet);
    } catch { /* Still usable with procedural art. */ }
    if (timeout) clearTimeout(timeout);
    initial.delete(file);
    pending.delete(file);
    onPaint?.(file);
    if(!loaded.has(file) && attempt<3) setTimeout(()=>load(file,attempt+1),1500*4**attempt);
  }
  const all=()=>Promise.all([...atlases,...gearSheets].map(([file])=>load(file)));
  globalThis.addEventListener?.('online',all);
  // Start the sheets with the module graph, but never hold boot for network I/O.
  void all();
}
// Inventory only. The world renderer still gets the original pickup art.
export function paintGear(g,id,w,h) {
  if(hasInfrared(id))return paintInfrared(g,id,w,h);
  const tile=gearTiles.get(id), sheet=tile && loaded.get(tile.file);
  if(!sheet)return false;
  const size=144*.91*Math.min(w/tile.w,h/tile.h);
  g.imageSmoothingQuality='high';
  g.drawImage(sheet,tile.x,tile.y,144,144,(w-size)/2,(h-size)/2,size,size);
  return true;
}
export function gearReady(id) {
  return hasInfrared(id)||loaded.has(gearTiles.get(id)?.file);
}
export function painted(id) {
  const tile=artwork.get(id);
  return tile && loaded.has(tile.file) ? tile : null;
}
export function drawTile(g,{file,cell},w,h) {
  // Fit the painted silhouette to tall and wide slots without stretching.
  const key=file+':'+cell;
  let size=bounds.get(key);
  const sheet=loaded.get(file);
  const x=cell%5*120,y=Math.floor(cell/5)*120;
  if(!size) {
    const thumb=document.createElement('canvas');
    thumb.width=thumb.height=120;
    const ctx=thumb.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(sheet,x,y,120,120,0,0,120,120);
    const data=ctx.getImageData(0,0,120,120).data;
    let l=119,r=0,t=119,b=0;
    for(let j=0;j<120;j++) for(let i=0;i<120;i++) {
      if(data[(j*120+i)*4+3]<110) continue;
      l=Math.min(l,i); r=Math.max(r,i); t=Math.min(t,j); b=Math.max(b,j);
    }
    size=[Math.max(1,r-l+1),Math.max(1,b-t+1),(l+r+1)/2,(t+b+1)/2];
    bounds.set(key,size);
  }
  const edge=120*.91*Math.min(w/size[0],h/size[1]);
  g.imageSmoothingQuality='high';
  g.shadowColor='#03070bb0';g.shadowBlur=3;g.shadowOffsetY=2;
  g.drawImage(sheet,x,y,120,120,w/2-size[2]*edge/120,h/2-size[3]*edge/120,edge,edge);
}
const bounds=new Map();
