/**
 * What pulls people where (asked for by the user: "each map should have its own famous places", and "where people don't go, give them reasons to").
 * star: the place a map is known for. `prize`: it did not earn that by itself, so there is something extra to find there.
 * quiet: worth a visit, and hardly anybody came in 384 simulated raids. The supply report favours them, a supply route passes, and most have a job.
 * Zone ids; the floors above and below go with them.
 */
export const DRAWS = {
  garrison: {star:['registry','vaulted','garage'],prize:true,known:'Command Hall, the Muster Vault and Transit Depot',quiet:['pumps','boiler','laundry','westpost','northpost']},
  checkpoint: { star: ['customs'], prize: true, known: 'Customs Hall and its seized goods', quiet: ['flats', 'bazaar', 'posthouse', 'rectory', 'motorpool', 'stable'] },
  mall: {star:['store','cinema','garden'],known:'the ice rink under the glass roof',quiet:['shelter','cellar','toyworks','iceplant']},
  tram: { star: ['hall'], known: 'the six trams in the Tram Hall', quiet: ['lamps', 'platform', 'power', 'archive'] },
  freight: { star: ['bridge', 'hold', 'dock'], prize: true, known: 'the ship in Dry Dock 9', quiet: ['boatyard', 'diesel', 'net', 'distillery'] },
  mill: { star: ['mill'], known: 'Paper Machine Hall', quiet: ['vaulted', 'clinic', 'mail'] },
  blackpine: { star: ['watch', 'tower-deck'], prize: true, known: 'the fire tower over Elk Meadow', quiet: ['rescue', 'payroll', 'hides'] },
  resort: { star: ['hotel'], known: 'the Kestrelhorn Hotel', quiet: ['wine', 'bores', 'club', 'barn', 'laundry'] },
  quarry: { star: ['winch'], known: 'Crusher Head', quiet: ['shop', 'print', 'depot', 'garage'] },
  relay: { star: ['broadcast'], known: 'Broadcast Hall', quiet: ['bunker', 'motor', 'cooling', 'exchange'] },
  tunnels: { star: ['turbines'], prize: true, known: 'Turbine Hall', quiet: ['barracks', 'compressor', 'reserves'] },
};
/**
 * Rooms hardly anybody sets foot in, floor by floor: the least visited half in 24 simulated raids a map on v2.47 (tools/playtest.mjs --flow).
 * Two in three dispatch radios hang in one of these (dispatchRelays.js). The user: "a good way to warm up a cold spot".
 */
const COLD = Object.fromEntries(Object.entries({
  // Measured on v2.69.
  mall: 'iceplant shelter cellar toyworks foodcourt security cinema games bank vault plough radios glasshouse fashion',
  tram: 'control archive lamps platform steam tram-2 tram-6 tram-9 tram-11 tram-17 workshop power sand paint',
  // Measured the same way on v2.68.
  garrison:'comms-level-3 tavern-level-2 registry-level-3 eastpost union-level-3 southpost pumps comms-level-2 vaulted print-level-2 bank-level-2 stores-level-2 registry-level-2 cold dorm-level-3 union-level-2 northpost',
  checkpoint: 'print-level-4 orchard print-level-3 registry flats-level-3 trades linden mezzanine bookshop hatter flats-level-2 weaver print-level-2 toll stable hideout cistern motorpool lodgeGate warden custody stationer drain',
  freight: 'bridge-level-3 dispatch-level-2 switchgear pedestrian switchman-level-2 ticket waiting engine-level-2 cold clinic bridge-level-2 distillery hold-level-2 bridge foundry diesel netaid depot',
  mill: 'clinic-level-2 payroll-level-2 mill-level-4 mill-level-3 filter vaulted sluice bakehouse-level-2 mill-level-2 pulper cottages depot',
  blackpine: 'seed-level-2 culvert bunk-level-2 boathouse ranger-level-2 cistern-pine shed lodge hides',
  resort: 'chalet-n-level-2 hotel-balcony upstairs chalet-e-level-2 chalet-w-level-2 boiler laundry suite lift-level-2 bores wine barn club skate glasshouse lodge',
  quarry: 'intake winch-level-4 screen-level-3 seals screen-level-2 refuge assay-level-2 tail office-level-2 shop winch-level-3 winch-level-2 weigh',
  relay: 'array-level-2 broadcast-level-4 dorm-level-2 ups broadcast-level-3 broadcast-level-2 weather-level-2 exchange cooling fuel bunker escape refuge parachute',
  tunnels: 'winding-level-2 turbines-level-2 comms pump-hall-level-2 compressor generators winding refit',
}).map(([map, rooms]) => [map, new Set(rooms.split(' '))]));
export const isCold = (map, id) => !!COLD[map.id]?.has(id);
const ground = (id) => String(id || '').replace(/-level-\d+$/, '');
const inside = (q, c) => (q.z || 0) === (c.z || 0) && c.x >= q.x0 && c.x < q.x1 + 1 && c.y >= q.y0 && c.y < q.y1 + 1;
export const isStar = (map, id) => !!DRAWS[map.id]?.star.includes(ground(id));
export const isQuiet = (map, id) => !!DRAWS[map.id]?.quiet.includes(ground(id));
/** Is this in the place the map is known for? */
export const atStar = (map, c) => map.zones.some((q) => isStar(map, q.id) && inside(q, c));

/** Rooms that stock something found nowhere else on the map (roomStock() in server/loot.js). They always keep a box to put it in. */
export const SPECIALTIES = {
  garrison:{'registry-level-3':['seal','pen'],'print-level-2':['mapcase','caliper']},
  checkpoint: {'print-level-4':['stamp','pen'],custody:['camera','seal']},
  mall: { toyworks:['scarf','fob'], security:['headset','camera'] },
  tram: { archive: ['punch', 'fob'], lamps: ['redlamp', 'pitlamp'] },
  freight: {'bridge-level-3':['bearing','manifest'],'switchman-level-2':['redlamp','punch']},
  mill: {'mill-level-4':['pen','seal'],vaulted:['mapcase','caliper']},
  blackpine: {'ranger-level-2':['compass','mapcase'],'seed-level-2':['thermometer','vials']},
  resort: {laundry:['scarf','fob'],'lift-level-2':['beacon','visor']},
  quarry: {'winch-level-3':['manometer','sheave'],'office-level-2':['cutout','copper']},
  relay: {'broadcast-level-4':['headset','studio'],'broadcast-level-2':['triode','cassette']},
  tunnels: {'turbines-level-2':['spanner','wheel'],'pump-hall-level-2':['pitlamp','lanyard']},
};
