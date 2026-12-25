/**
 * The five handlers. Each buys one kind of thing well and everything else badly, and each
 * opens up as you spend money with them and do them favours.
 */
export const TRADERS = [
  {
    id: 'vessel', name: 'Vessel', was: 'Depot quartermaster', likes: ['ammo', 'weapon', 'military'], colour: '#b98a4a',
    line: 'Sign here. I still need it signed. I do not care that nobody reads them.',
    stock: [
      [1, '9mm-ball', 'smg-rattle', 'pistol-mk3', 'shotgun-farm', '12g-buck', '545-standard', 'carbine-line'],
      [2, 'smg-cutter', 'carbine-marker', 'shotgun-drover', '762-standard', '545-tracer', '9mm-hollow', '12g-slug'],
      [3, 'rifle-kestrel', 'rifle-drift', '9mm-steel', '545-hp'],
      [4, '545-ap', '762-ap'],
    ],
  },
  {
    id: 'marchetti', name: 'Marchetti', was: 'Insurance loss adjuster', likes: ['helmet', 'body', 'value', 'backpack'], colour: '#7d8fa8',
    line: 'Everything has a replacement cost. You, for instance, are quite affordable.',
    stock: [
      [1, 'rig-canvas', 'helm-liner', 'bag-sling'],
      [2, 'rig-scout', 'helm-signals', 'bag-day'],
      [3, 'rig-linesman', 'helm-breaker', 'bag-line'],
      [4, 'rig-quartermaster', 'bag-freight'],
    ],
  },
  {
    id: 'ridgeway', name: 'Ridgeway', was: 'Border-town doctor', likes: ['med', 'medical', 'food', 'house'], colour: '#6fa58a',
    line: 'Sit. Which part hurts? No. Which part hurts most.',
    stock: [
      [1, 'med-bandage', 'med-tourniquet', 'med-tin', 'med-splint'],
      [2, 'med-pills', 'med-field'],
      [3, 'med-surgery'],
      [4, 'med-stim'],
    ],
  },
  {
    id: 'cousin', name: 'The Cousin', was: 'Never says', likes: ['doc', 'key', 'mod', 'tags'], colour: '#a1616f',
    line: 'You did not get it from me. You have never met me. That will be nine thousand.',
    stock: [[1, 'mod-brake'], [2, 'mod-reflex'], [3, 'mod-can'], [4, 'key-registry', 'key-suite', 'key-pump']],
  },
  {
    id: 'halvard', name: 'Halvard', was: 'Signals officer, second battalion', likes: ['electronics', 'tool'], colour: '#6d86b8',
    line: 'Keep the set warm and the talk short. They are still listening. Somebody is.',
    stock: [[1, 'l-battery', 'l-tape'], [2, 'l-repairkit', 'l-wires'], [3, 'mod-scope'], [4, 'l-circuit']],
  },
];
export const trader = (id) => TRADERS.find((t) => t.id === id);

/** Reputation and spending needed for each loyalty level. */
export const LOYALTY = [null, { rep: 0, spent: 0 }, { rep: 1, spent: 60000 }, { rep: 3, spent: 260000 }, { rep: 6, spent: 700000 }];
export function loyaltyOf(state) {
  let l = 1;
  for (let i = 2; i <= 4; i++) if (state.rep >= LOYALTY[i].rep && state.spent >= LOYALTY[i].spent) l = i;
  return l;
}

/** Character level from experience. */
export const levelXp = (n) => Math.round(420 * Math.pow(n - 1, 1.62));
export function levelOf(xp) { let n = 1; while (xp >= levelXp(n + 1)) n++; return n; }

export const FLEA_LEVEL = 4;

/** The Bivouac. Each station has a few levels; each level is money and things. */
export const STATIONS = [
  { id: 'shelves', name: 'Shelving', text: ['Stash 10x18', 'Stash 10x26', 'Stash 10x36', 'Stash 10x48'], cost: [[25000, { 'l-screws': 3, 'l-tape': 2 }], [90000, { 'l-drill': 1, 'l-screws': 5 }], [240000, { 'l-motor': 2, 'l-plate': 1 }]] },
  { id: 'infirmary', name: 'Sick Bay', text: ['Nothing yet', 'Healing 15% faster', 'Healing 30% faster'], cost: [[30000, { 'l-saline': 3, 'l-soap': 2 }], [120000, { 'l-antibiotic': 2, 'l-micro': 1 }]] },
  { id: 'bench', name: 'Workbench', text: ['Nothing yet', 'Repairs cost 20% less', 'Repairs wear gear out 40% slower'], cost: [[35000, { 'l-pliers': 2, 'l-powder': 2 }], [140000, { 'l-drill': 2, 'l-repairkit': 1 }]] },
  { id: 'radio', name: 'Listening Post', text: ['Nothing yet', 'Searching 25% faster', 'Insurance returns in half the time'], cost: [[28000, { 'l-battery': 3, 'l-wires': 3 }], [130000, { 'l-radio': 2, 'l-valve': 2 }]] },
];
export const STASH_ROWS = [18, 26, 36, 48];

/** Skills level by being used. Each point is a small thing; ten of them are not. */
export const SKILLS = {
  endurance: { name: 'Endurance', text: 'Sprint longer', per: 900 },
  marksman: { name: 'Marksmanship', text: 'Find a target', per: 260 },
  medic: { name: 'First Aid', text: 'Heal faster', per: 140 },
  scavenge: { name: 'Scavenging', text: 'Search faster', per: 12 },
};
export const skillLevel = (xp, id) => Math.min(10, Math.floor(Math.sqrt(xp / SKILLS[id].per)));
