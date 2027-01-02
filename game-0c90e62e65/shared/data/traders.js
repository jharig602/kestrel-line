import { BIVOUAC } from '../tuning.js';
import { raise } from './stationLevels.js';
import { supply } from '../items/lineSupply.js';
import { outfit } from '../items/outfit.js';
import { rotation } from './rotation.js';
import { itemDef, valueOf, itemsWhere } from '../items/registry.js';
import { QUESTS } from './quests.js';
import { CURRENCIES, rateOf } from './money.js';

/**
 * The five handlers. Each buys one kind of thing well (`likes`), a few more badly (`takes`), and
 * nothing else at all. Between them the two you start with take everything but keepsakes. Each
 * opens up as you spend money with them and do them favours.
 *
 * You start knowing two. The rest have to be told about you: `meet` is who vouches, how many
 * jobs you must have finished for which people first, and what is said when it happens.
 */
export const TRADERS = [
  {
    id: 'vessel', name: 'Vessel', was: 'Depot quartermaster', likes: ['ammo', 'magazine', 'weapon', 'military'], takes: ['helmet', 'body', 'backpack', 'mod', 'tool', 'electronics', 'tags', 'key', 'case'], colour: '#b98a4a',
    line: 'Sign here. I still need it signed. I do not care that nobody reads them.',
    stock: [
      [1, 'l-clean','shotgun-alder','20g-buck','57-ball',
        'revolver-wren','38-lead','pistol-volna','pistol-zarya','762x25-ball','pistol-union','45-ball','shotgun-stub',
        'smg-pipit', '9mm-ball', 'smg-rattle', 'pistol-mk3', 'shotgun-farm', '12g-buck', '545-standard', 'carbine-line', 'rig-canvas', 'helm-liner', 'bag-sling', 'wallet', 'keyring', 'case-rounds', 'case-junk', 'case-tags', 'case-guest', ...itemsWhere(d => d.atVessel || d.type === 'magazine').map(d => d.id)],
      [2, 'carbine-tern','pistol-hornet','rifle-saddler','rifle-curlew','rifle-thistle','300wm-match','smg-stoker','shotgun-plover','pistol-needle','57-hp','20g-magnum','12g-magnum','10mm-hp','556-hp','556-trace',
        '357-flat','revolver-torch','smg-spur','carbine-rook','300-ball','shotgun-boar',
        'smg-shrew','carbine-talus','556-ball','20g-slug','68-ball',
        'revolver-marshal','38-plus','45-hp','pistol-jade','pistol-crane','pistol-brno','pistol-adler','pistol-fjord','10mm-ball','shotgun-twin',
        'smg-dart','shotgun-heath','9mm-trace','12g-field','helm-patrol','bag-courier','smg-wasp','shotgun-cairn','case-guns', 'shotgun-bell', 'carbine-rime', 'smg-cutter', 'carbine-marker', 'shotgun-drover', '762-standard', '545-tracer', '9mm-hollow', '12g-slug'],
      [3, 'carbine-moth','rifle-skua','762-match','shotgun-sluice','carbine-bearing','rifle-lantern','12g-flechette','12g-ripper','12g-fire','9mm-ripper','45-ripper','45-core','300-sub','762-trace',
        '357-jacket','revolver-bison','smg-kite','carbine-basin','rifle-rampart','300-core',
        'smg-swift','shotgun-weir','carbine-summit','rifle-cirque','rifle-sleet','338-match','556-tip','57-core',
        'pistol-gilt','50-ball','50-hp','10mm-core','762x25-steel','smg-tug','carbine-slate','carbine-larch','shotgun-patrol','rig-quay','545-patrol','762-soft','carbine-spruce','rifle-heron','case-trunk', 'rifle-signal', 'carbine-switch', 'rifle-kestrel', 'rifle-drift', '9mm-steel', '545-hp'],
      [4, 'g-bottle', 'rifle-boulder','rifle-gannet','50bmg-ball','50bmg-ap','300wm-ap','shotgun-thresher','12g-ap','20g-ap','68-ap','762-fire','rifle-ash','rifle-hail',
        'rifle-spire','rifle-anvil','338-ap','68-trace',
        'rifle-pike','rifle-breakwater','545-ap', '762-ap'],
    ],
  },
  {
    id: 'marchetti', name: 'Marchetti', was: 'Insurance loss adjuster', likes: ['helmet', 'body', 'value', 'streamer', 'backpack'], takes: ['weapon', 'doc', 'medical'], colour: '#7d8fa8',
    meet: { by: 'vessel', jobs: 2, of: ['vessel', 'ridgeway'], says: 'There is a man who insures things. Marchetti. I told him you bring the forms back. He repairs armour as well, and he will tell you what you are worth, which is unpleasant but accurate.' },
    line: 'Everything has a replacement cost. You, for instance, are quite affordable.',
    stock: [
      [1, ...outfit.filter(d=>d.tier===1).map(d=>d.id), 'rig-canvas', 'helm-liner', 'bag-sling', 'case-value'],
      [2, ...outfit.filter(d=>d.tier===2).map(d=>d.id), 'rig-scout', 'helm-signals', 'bag-day'],
      [3, ...outfit.filter(d=>d.tier===3).map(d=>d.id), 'rig-linesman', 'helm-breaker', 'bag-line'],
      [4, ...outfit.filter(d=>d.tier===4).map(d=>d.id), 'rig-quartermaster', 'bag-freight'],
    ],
  },
  {
    id: 'ridgeway', name: 'Ridgeway', was: 'Border-town doctor', likes: ['med', 'medical', 'food', 'house'], takes: ['value', 'doc'], colour: '#6fa58a',
    line: 'Sit. Which part hurts? No. Which part hurts most.',
    stock: [
      [1, 'med-bandage', 'med-tourniquet', 'med-tin', 'med-splint', 'med-mend', 'med-kick', 'l-water', 'l-rusks', 'case-med'],
      [2, 'med-defib', 'med-pills', 'med-dressings', 'med-pouch', 'med-field', 'l-peaches'],
      [3, 'med-surgery', 'med-case'],
      [4, 'med-stim', 'med-satchel', 'med-survival'],
    ],
  },
  {
    id: 'cousin', name: 'The Cousin', was: 'Never says', likes: ['doc', 'key', 'mod', 'tags'], takes: ['weapon', 'ammo', 'value', 'military'], colour: '#a1616f',
    meet: { by: 'marchetti', jobs: 2, of: ['marchetti'], says: 'I have a claimant with no name, no address and excellent merchandise. Everybody calls them The Cousin. Nobody will say whose. I have mentioned you. Count your change.' },
    line: 'You did not get it from me. You have never met me. That will be nine thousand.',
    stock: [[1, 'mod-brake'], [2, 'mod-reflex'], [3, 'mod-can'], [4, 'key-registry', 'key-suite', 'key-pump']],
  },
  {
    id: 'halvard', name: 'Halvard', was: 'Signals officer, second battalion', likes: ['electronics', 'tool'], takes: ['mod', 'doc', 'military'], colour: '#6d86b8',
    meet: { by: 'cousin', jobs: 2, of: ['cousin'], says: 'You know who buys batteries? Nobody buys batteries. Halvard buys batteries. Sits in the dark, listens to nothing. Go and be kind, and ask what it is that he hears.' },
    line: 'Keep the set warm and the talk short. They are still listening. Somebody is.',
    stock: [[1, 'l-battery', 'l-tape'], [2, 'l-repairkit', 'l-wires'], [3, 'mod-scope'], [4, 'l-circuit']],
  },
];
// Fixed item IDs and loyalty rows keep old listings and save data intact.
for(const d of supply){
  if(d.type==='loot')continue;
  const seller=({wearable:'marchetti',key:'cousin',med:'ridgeway',utility:'halvard'})[d.type]||'vessel';
  const vendor=TRADERS.find(t=>t.id===seller);
  const tier=Math.min(4,1+d.rarity);
  vendor.stock.find(row=>row[0]===tier).push(d.id);
}
export const trader = (id) => TRADERS.find((t) => t.id === id);

/** What a handler pays for this, at a loyalty: their own trade pays well, a few other things like scrap, and null is no thank you. Money fetches the same everywhere. */
export function offerFor(t, loyalty, it, r=rotation()) {
  const d = itemDef(it.id), among = (l) => l.includes(d.type) || l.includes(d.tag);
  if (it.funds?.length || it.cash || d.built) return null;
  if (CURRENCIES.includes(it.id)) return Math.round((it.n || 1) * rateOf(it.id));
  const share = among(t.likes) ? 0.54 + loyalty * 0.03 : among(t.takes) ? 0.3 : 0;
  return share ? Math.round(valueOf(it) * share * (it.id===r.wanted?1.35:1)) : null;
}

// Use the same quote in the item menu and on the server. Ties keep roster order.
export function bestOffer(p, item, r=rotation()) {
  if (item.keys?.length || item.pack?.items?.length ||
      (item === p.inv.equip.backpack && p.inv.bag?.items.length)) return null;
  let best = null;
  for (const t of TRADERS) {
    if (!knows(p,t.id)) continue;
    const price = offerFor(t, loyaltyOf(p.traders[t.id]), item,r);
    if (price > 0 && (!best || price > best.price)) best = { trader:t, price };
  }
  return best;
}

/** Jobs finished towards an introduction. */
export const vouched = (p, t) => QUESTS.filter((q) => t.meet.of.includes(q.from) && p.quests[q.id]?.s === 'done').length;
/**
 * Has this person been introduced to that handler? Worked out from the jobs they have done, so
 * there is nothing to save. Anybody already dealt with stays known: nobody is ever un-met.
 */
export function knows(p, id) {
  const t = trader(id), s = p.traders[id];
  return !!t && (!t.meet || vouched(p, t) >= t.meet.jobs || s.rep > 0 || s.spent > 0 || QUESTS.some((q) => q.from === id && p.quests[q.id]));
}

/** Reputation and spending needed for each loyalty level. */
export const LOYALTY = [null, { rep: 0, spent: 0 }, { rep: 1, spent: 60000 }, { rep: 3, spent: 260000 }, { rep: 6, spent: 700000 }];
export function loyaltyOf(state) {
  let l = 1;
  for (let i = 2; i <= 4; i++) if (state.rep >= LOYALTY[i].rep && state.spent >= LOYALTY[i].spent) l = i;
  return l;
}

/** Character level from experience. */
const originalXp = n => Math.round(420 * Math.pow(n-1,1.62));
const previousXp = n => Math.round(520 * Math.pow(n-1,1.72));
// A fixed extra step matters most in the first few raids.
const thirdXp = n => previousXp(n) + 600*(n-1);
/** Which curve a save's level was last counted on. Raise it with every change to levelXp. */
export const XP_CURVE = 4;
// The first five levels are left alone. From there each costs a little more than the one before it did.
// Going from curve 3 to 4 nobody's XP was touched, so levels came down. The user asked for that.
export const levelXp = n => thirdXp(n) + 150*Math.max(0,n-5)**2;
const levelOn = (curve,xp) => { let n=1; while(curve(n+1)<=xp)n++; return n; };
/** The level some XP was worth before curve 4. */
export const thirdLevel = xp => levelOn(thirdXp,Math.min(xp,1e8));
/** XP counted on the first two curves is carried to the third at the same level. From there on XP stays as it was earned. */
export function rescaleXp(xp,curve) {
  // From a damaged file: less than nothing is nothing, and no real save is anywhere near this many.
  if(!(xp>0)) return 0;
  xp=Math.min(xp,1e8);
  if(curve>=3) return xp;
  const before=curve===2?previousXp:originalXp, n=levelOn(before,xp);
  const fraction=(xp-before(n))/(before(n+1)-before(n));
  return thirdXp(n)+Math.floor(fraction*(thirdXp(n+1)-thirdXp(n))+1e-6);
}
export function levelOf(xp) { xp = Math.min(xp, 1e8); let n = 1; while (xp >= levelXp(n + 1)) n++; return n; }

export const FLEA_LEVEL = 4;

/** The Bivouac. Each station has a few levels; each level is money and things. */
const built = [
  { id:'water',name:'Water Filter',group:'Provisions',text:['No filter','Purify water into canteens','Mix canteen lemonade'],cost:[[14000,{'l-hose':1,'l-thread':2}],[39000,{'l-valve':1,'l-plate':1}]] },
  { id:'intel',name:'Intelligence Office',text:['No reports','Order district forecasts for 1,000 mk. Search for one ordinary item a raid, down to an area','Half-price forecasts. Searches for rarer items, down to the building'],cost:[[24000,{'l-wires':2,'l-battery':2}],[68000,{'l-circuit':1,'l-motor':1}]] },
  { id:'recycler',name:'Recycling Bay',text:['No salvage','Recover up to two components','Recover up to four components'],cost:[[18000,{'l-pliers':1,'l-screws':2}],[48000,{'l-drill':1,'l-plate':1}]] },
  { id:'pantry', name:'Field Pantry', group:'Provisions', text:['No pantry','Prepare oats, jerky and mushroom broth','Bottle cloudberry juice and cook hunter’s stew'], cost:[[9000,{'l-screws':2,'l-tape':1}],[36000,{'l-kettle':1,'l-hose':1,'l-valve':1}]] },
  { id:'press', name:'Ammo Press', group:'Cartridges', text:['No press','Pack 9mm Tracer and 12ga Field Shot','Pack 5.45 Patrol and 7.62 Softpoint'], cost:[[21000,{'l-pliers':1,'l-screws':3}],[78000,{'l-motor':1,'l-bearing':1,'l-wires':2}]] },
  { id:'sewing', name:'Sewing Station', group:'Outfit', text:['No machine','Sew courier bags and Quay Guard vests','Reinforce helmets and Revetment harnesses'], cost:[[16000,{'l-thread':1,'l-screws':2}],[62000,{'l-motor':1,'l-tape':2,'l-pliers':1}]] },
  { id:'armory', name:'Gun Workshop', group:'Armory', text:['No workshop','Dart Courier and Bell Twelve · +1 stash row · 100 mk off cleaning','Rime Scout and Breakwater · +2 stash rows · 200 mk off cleaning'], cost:[[38000,{'l-drill':1,'l-pliers':1,'l-screws':2}],[125000,{'l-repairkit':1,'l-caliper':1,'l-plate':1}]] },
  { id:'gym', name:'Field Gym', text:['No training equipment','Unlock all three exercises · 900 XP per set','Add a weight rack · 1,200 XP per set','Install a cable tower · 1,500 XP per set'], cost:[[12000,{'l-screws':2,'l-tape':1}],[38000,{'l-plate':1,'l-pliers':1}],[92000,{'l-bearing':2,'l-motor':1,'l-wires':2}]] },
  { id:'tub', name:'Recovery Tub', text:['20 min between sets','12 min between sets','6 min between sets'], cost:[[18000,{'l-hose':1,'l-valve':1}],[63000,{'l-motor':1,'l-hose':2,'l-wires':1}]] },
  { id:'coach', name:'Coaching Station', text:['Standard range XP','25% more XP at the range','50% more XP at the range'], cost:[[22000,{'l-wires':2,'l-battery':2}],[76000,{'l-circuit':1,'l-fuse':2}]] },
  { id: 'range', name: 'Shooting Range', text: ['Paper targets at 10 and 25 m', '50 m lane and steel targets', 'Moving targets and timed drills'], cost: [[12000, { 'l-screws': 2, 'l-tape': 1 }], [42000, { 'l-motor': 1, 'l-wires': 2 }]] },
  { id: 'shelves', name: 'Shelving', text: ['Stash 10x18', 'Stash 10x26', 'Stash 10x36', 'Stash 10x48'], cost: [[25000, { 'l-screws': 3, 'l-tape': 2 }], [90000, { 'l-drill': 1, 'l-screws': 5 }], [240000, { 'l-motor': 2, 'l-plate': 1 }]] },
  { id: 'infirmary', name: 'Sick Bay', text: ['Wounds mend in 25 minutes', 'Wounds mend in 13 minutes. Healing in raids 15% faster', 'Wounds mend in 8 minutes. Healing in raids 30% faster'], cost: [[30000, { 'l-saline': 3, 'l-soap': 2 }], [120000, { 'l-antibiotic': 2, 'l-micro': 1 }]] },
  { id: 'stove', name: 'Stove', text: ['Food and water come back in 32 minutes', 'Food and water come back in 15 minutes', 'Food and water come back in 8 minutes'], cost: [[22000, { 'l-hose': 1, 'l-matches': 2 }], [85000, { 'l-flask': 2, 'l-hose': 2 }]] },
  { id: 'bench', name: 'Workbench', text: ['Nothing yet', 'Repairs cost 20% less', 'Repairs wear gear out 40% slower'], cost: [[35000, { 'l-pliers': 2, 'l-powder': 2 }], [140000, { 'l-drill': 2, 'l-repairkit': 1 }]] },
  { id: 'rack', name: 'Coat Rack', text: ['Nothing yet', 'Weasel kit a grade better. Wait 20% shorter', 'Kit a grade better, with one good find. Wait 35% shorter', 'Kit two grades better, with two good finds. Wait 50% shorter'], cost: [[24000, { 'l-mittens': 1, 'l-tape': 2 }], [88000, { 'l-mittens': 3, 'l-flask': 1 }], [210000, { 'l-watch': 1, 'l-tags': 4 }]] },
  { id: 'crew', name: 'Bunk Room', text: ['Nobody sleeps here', 'One Viper or Weasel companion with a Kick Start', 'Two companions · Weasels need +1 rep for more than one', 'A third companion · Both crews carry better gear'], cost: [[20000, { 'smg-rattle': 1, 'rig-canvas': 1, 'helm-liner': 1, 'bag-sling': 1 }], [70000, { 'carbine-marker': 1, 'rig-scout': 1, 'helm-signals': 1, 'bag-day': 1 }], [180000, { 'smg-cutter': 1, 'rig-linesman': 1, 'helm-breaker': 1, 'bag-line': 1 }]] },
  { id: 'miner', name: 'Ethereum Miner', text: ['Nothing yet', 'One Ethereum a day. Holds 2', 'One every 16 hours. Holds 3', 'One every 10 hours. Holds 4'], cost: [[150000, { 'l-circuit': 1, 'l-wires': 3 }], [360000, { 'l-circuit': 2, 'l-fuse': 3 }], [720000, { 'l-circuit': 3, 'l-crypto': 1 }]] },
  { id: 'radio', name: 'Listening Post', text: ['Nothing yet', 'Searching 25% faster', 'Insurance returns in half the time'], cost: [[28000, { 'l-battery': 3, 'l-wires': 3 }], [130000, { 'l-radio': 2, 'l-valve': 2 }]] },
];
export const STATIONS = built.map(raise);
export const STASH_ROWS = BIVOUAC.STASH_ROWS;

/** Skills level by being used. Each point is a small thing; ten of them are not. */
export { SKILLS, skillLevel } from './training.js';
