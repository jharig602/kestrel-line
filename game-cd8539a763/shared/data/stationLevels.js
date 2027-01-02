import { LOCKERS } from '../tuning.js';
/**
 * The upper levels of the Bivouac. Everything in it goes to five. The first ones are in traders.js and projects.js, as they always were,
 * so that nobody's save lost or gained anything when these were added; the numbers behind all of them are in BIVOUAC in shared/tuning.js.
 * { id: [[what it does, what is put in, money, { item: n }], ...] }
 */
export const TOP = 5;
export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const HIGHER = {
  water: [
    ['Mix hot cocoa', 'Add a copper heating coil.', 82000, { 'l-hose': 3, 'l-manometer': 1, 'l-kettle': 1 }],
    ['Mix sterile saline', 'Fit a charcoal column and a still.', 170000, { 'l-copper': 1, 'supply-glass-pipettes': 2, 'l-micro': 1 }],
    ['Two of everything you make here', 'Tap the spring under the floor.', 340000, { 'supply-hydraulic-pump': 2, 'l-copper': 2, 'l-valve': 3 }]],
  intel: [
    ['Forecasts at a quarter of the price. Searches for anything, down to the box it is in', 'Hang a map wall with strings and pins.', 150000, { 'l-mapcase': 2, 'l-orders': 1, 'l-circuit': 1 }],
    ['Forecasts for nothing. Search for two items a raid', 'Tap the line exchange.', 300000, { 'supply-field-switchboard': 2, 'l-cassette': 2, 'l-circuit': 2 }],
    ['Forecasts reach one rotation further. Searches tell you the best map for an item', 'Break the cipher they all use.', 560000, { 'supply-unit-cipher-wheel': 3, 'l-archive': 1, 'l-crypto': 1 }]],
  recycler: [
    ['Recover up to six components', 'Add a shear and a sorting table.', 110000, { 'supply-hacksaw-frame': 2, 'supply-clutch-disc': 1, 'l-drill': 1 }],
    ['Recover up to eight components', 'Bring in a belt and an air hammer.', 230000, { 'supply-air-compressor': 1, 'supply-fan-belt': 3, 'l-motor': 1 }],
    ['Recover up to ten components', 'Fire up a small furnace.', 440000, { 'supply-chain-hoist': 1, 'supply-hydraulic-pump': 1, 'l-motor': 3 }]],
  pantry: [
    ['Bake rye bread', 'Build a clay oven.', 80000, { 'supply-baking-scale': 1, 'supply-enamel-pan': 2, 'l-matches': 3 }],
    ['Press a bottle of brandy', 'Set up a fruit press and two barrels.', 165000, { 'l-flask': 2, 'l-copper': 1, 'supply-crystal-decanter': 1 }],
    ['Two of everything you make here', 'Dig a cold cellar and fill it.', 330000, { 'supply-cold-chain-bag': 2, 'l-kettle': 3, 'l-china': 3 }]],
  press: [
    ['Pack 5.56 Tip and 12ga Magnum', 'Add a second die set.', 165000, { 'supply-calibration-block': 2, 'l-caliper': 2, 'l-powder': 3 }],
    ['Pack .45 Ripper and 5.7 Core', 'Fit an annealer and a case trimmer.', 330000, { 'supply-spindle-chuck': 2, 'l-motor': 2, 'l-powder': 5 }],
    ['Pack 12ga and 6.8 armor-piercing', 'Bring in a turret press.', 620000, { 'supply-bench-vise': 2, 'l-plate': 3, 'l-powder': 8 }]],
  sewing: [
    ['Sew Frost Wraps and Felt Patrol Boots', 'Add a cutting table and leather needles.', 135000, { 'supply-thread-shears': 2, 'supply-darning-kit': 1, 'l-thread': 4 }],
    ['Sew Needle Soles and Mechanic Wraps', 'Fit a walking-foot machine.', 270000, { 'supply-parachute-silk': 1, 'l-motor': 2, 'l-thread': 6 }],
    ['Sew Drift Hoods and Courier Gloves', 'Hang a rail of finished patterns.', 520000, { 'supply-parachute-silk': 3, 'supply-stepper-driver': 1, 'l-plate': 2 }]],
  armory: [
    ['Sluice 12 · +3 stash rows · 200 mk off cleaning', 'Fit a lathe.', 260000, { 'l-repairkit': 1, 'supply-spindle-chuck': 1, 'l-caliper': 2 }],
    ['Lantern Rifle · +4 stash rows · 280 mk off cleaning', 'Add a mill and a rifling bench.', 480000, { 'l-repairkit': 2, 'supply-calibration-block': 2, 'l-optics': 1 }],
    ['Bearing Carbine · +5 stash rows · 360 mk off cleaning', 'Set up a test-firing barrel.', 860000, { 'l-repairkit': 3, 'supply-bench-vise': 2, 'l-optics': 2 }]],
  gym: [
    ['Hang a climbing rope · 1,800 XP per set', 'Hang a climbing rope and rings.', 190000, { 'l-shackle': 3, 'l-sheave': 1, 'l-axle': 1 }],
    ['Bring in a sled track · 2,100 XP per set', 'Lay a sled track.', 370000, { 'l-axle': 3, 'l-bearing': 4, 'l-motor': 2 }]],
  tub: [
    ['5 min between sets', 'Add a steam bench.', 140000, { 'l-kettle': 2, 'l-manometer': 1, 'l-hose': 3 }],
    ['4 min between sets', 'Add a second, hot tub.', 280000, { 'supply-hydraulic-pump': 1, 'l-manometer': 2, 'l-motor': 1 }],
    ['3 min between sets', 'Line it all with copper.', 530000, { 'l-copper': 3, 'supply-radiator-core': 2, 'l-valve': 3 }]],
  coach: [
    ['65% more XP at the range', 'Record every string of fire.', 165000, { 'l-camera': 1, 'l-tester': 1, 'l-circuit': 1 }],
    ['80% more XP at the range', 'Add a slow-motion projector.', 320000, { 'supply-film-projector': 1, 'l-camera': 2, 'l-lens': 1 }],
    ['Double XP at the range', 'Hang sensors down the whole lane.', 600000, { 'supply-optical-sensor': 4, 'supply-range-card-set': 2, 'l-scanner': 2 }]],
  range: [
    ['Fast movers', 'Fit a quicker motor to the rail.', 95000, { 'l-motor': 1, 'l-bearing': 2, 'l-sheave': 1 }],
    ['A drill of a full minute', 'Hang a clock and a longer belt.', 200000, { 'l-railclock': 1, 'supply-fan-belt': 2, 'l-motor': 2 }],
    ['Lit targets that move', 'Wire a lamp to every target.', 390000, { 'l-lamp': 2, 'l-relay': 5, 'supply-stepper-driver': 1 }]],
  shelves: [
    ['Stash 10x60', 'Hang a gantry from the roof beams.', 430000, { 'l-sheave': 2, 'supply-chain-hoist': 1, 'l-plate': 2 }],
    ['Stash 10x74', 'Dig out the back wall for a strongroom.', 780000, { 'l-bondlock': 2, 'supply-chain-hoist': 2, 'l-plate': 4 }]],
  infirmary: [
    ['Wounds mend in 6 minutes. Healing in raids 33% faster', 'Set up a clean operating table.', 260000, { 'supply-sterile-drapes': 2, 'supply-exam-light': 1, 'l-micro': 1 }],
    ['Wounds mend in 5 minutes. Healing in raids 36% faster', 'Bring in oxygen and a blood store.', 480000, { 'supply-oxygen-bottle': 2, 'supply-banked-blood': 4, 'supply-cold-chain-bag': 1 }],
    ['Wounds mend in 4 minutes. Healing in raids 40% faster', 'Fit a full ward.', 880000, { 'supply-portable-suction-unit': 2, 'supply-pulse-reader': 2, 'l-micro': 2 }]],
  stove: [
    ['Food and water come back in 6 minutes', 'Brick in a second hob.', 185000, { 'supply-enamel-pan': 1, 'l-kettle': 2, 'l-coffee': 2 }],
    ['Food and water come back in 5 minutes', 'Pipe hot water to a sink.', 360000, { 'l-copper': 1, 'supply-radiator-core': 1, 'l-hose': 4 }],
    ['Food and water come back in 4 minutes', 'Hire yourself a proper kitchen.', 680000, { 'supply-stove-kettle': 2, 'l-china': 4, 'l-brandy': 3 }]],
  bench: [
    ['Repairs cost 30% less', 'Add a grinder and a drill press.', 300000, { 'supply-grinding-wheel': 2, 'l-drill': 2, 'l-repairkit': 1 }],
    ['Repairs wear gear out 50% slower. Make infrared lamps', 'Add a plating bath.', 540000, { 'l-copper': 2, 'supply-calibration-block': 2, 'l-repairkit': 2 }],
    ['Repairs cost 45% less and wear gear out 60% slower. Make night vision', 'Set up a clean bench for optics.', 960000, { 'l-lens': 1, 'l-optics': 2, 'l-repairkit': 3 }]],
  rack: [
    ['Kit two grades better, with two good finds. Wait 58% shorter', 'Add a cobbler’s last and a mending chair.', 400000, { 'l-scarf': 1, 'supply-darning-kit': 2, 'l-tags': 6 }],
    ['Kit three grades better, with three good finds. Wait 65% shorter', 'Hang the good coat, the one nobody borrows.', 740000, { 'l-ring': 1, 'supply-parachute-silk': 2, 'l-tags': 10 }]],
  crew: [
    ['Both crews carry finer gear', 'Put up lockers and a stove of their own.', 360000, { 'carbine-line': 1, 'rig-linesman': 1, 'helm-breaker': 1, 'med-field': 2 }],
    ['Both crews carry the finest gear', 'Knock through the wall and give them a mess room.', 700000, { 'rig-quartermaster': 1, 'helm-breaker': 2, 'bag-freight': 1, 'med-case': 1 }]],
  miner: [
    ['One every 9 hours. Holds 5', 'Add a third frame.', 1100000, { 'l-circuit': 4, 'supply-copper-heat-sink': 3, 'l-crypto': 1 }],
    ['One every 8 hours. Holds 6', 'Cool it all with snow from the roof.', 1700000, { 'l-circuit': 5, 'supply-radiator-core': 2, 'l-crypto': 2 }]],
  radio: [
    ['Insurance returns in a third of the time', 'Raise a taller mast.', 280000, { 'l-radio': 2, 'supply-armored-cable': 2, 'l-beacon': 1 }],
    ['Searching 30% faster', 'Add a listening dish.', 520000, { 'supply-listening-dish': 1, 'l-triode': 2, 'l-radio': 3 }],
    ['Insurance returns in a fifth of the time', 'Join the Line’s own net.', 920000, { 'supply-listening-dish': 2, 'l-studio': 1, 'l-crystal': 2 }]],
  'rn-search': [[null, null, 240000, { 'l-scanner': 1, 'l-ratchet': 4, 'l-goggles': 1 }], [null, null, 460000, { 'l-camera': 2, 'l-scanner': 2, 'l-torch': 4 }]],
  'rn-pockets': [[null, null, 260000, { 'supply-parachute-silk': 1, 'l-thread': 6, 'l-spool': 2 }], [null, null, 500000, { 'supply-parachute-silk': 3, 'l-thread': 8, 'supply-thread-shears': 2 }]],
  'rn-legs': [[null, null, 230000, { 'l-feast': 3, 'l-honey': 3, 'l-flask': 2 }], [null, null, 440000, { 'l-feast': 5, 'l-chocolate': 5, 'l-compass': 1 }]],
  'rn-patch': [[null, null, 250000, { 'l-antibiotic': 3, 'supply-suture-scissors': 1, 'l-vials': 1 }], [null, null, 470000, { 'l-micro': 1, 'supply-wound-staples': 2, 'l-stethoscope': 2 }]],
  'rn-face': [[null, null, 220000, { 'l-brandy': 3, 'l-watch': 1, 'l-stamp': 1 }], [null, null, 430000, { 'l-musicbox': 1, 'l-brandy': 4, 'l-ring': 1 }]],
};
const gives=Object.values(LOCKERS);
/** One station or track with its upper levels on. Its own words win where it has any for that level. */
export const raise = (s) => { const more = HIGHER[s.id] || [], safe = gives.find((k) => k.station === s.id); return { ...s, text: [...s.text, ...more.map((m) => m[0]).filter(Boolean)].map((t, n) => safe && n ? `${t} · ${safe.name} in your stash, ${safe.ROWS[n] * 10} squares` : t), cost: [...s.cost, ...more.map((m) => [m[2], m[3]])] }; };
/** What is being put in for level `n`, for those above the first few. */
export const workFor = (id, had, n) => HIGHER[id]?.[n - 1 - had]?.[1] || '';
