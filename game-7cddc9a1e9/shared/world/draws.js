/**
 * What pulls people where (asked for by the user: "each map should have its own famous places", and "where people don't go, give them reasons to").
 * star: the place a map is known for. `prize`: it did not earn that by itself, so there is something extra to find there.
 * quiet: worth a visit, and hardly anybody came in 384 simulated raids. The supply report favours them, a supply route passes, and most have a job.
 * Zone ids; the floors above and below go with them.
 */
export const DRAWS = {
  checkpoint: { star: ['customs'], prize: true, known: 'Customs Hall and its seized goods', quiet: ['flats', 'bazaar', 'posthouse', 'rectory', 'motorpool', 'stable'] },
  freight: { star: ['bridge', 'hold', 'dock'], prize: true, known: 'the ship in Dry Dock 9', quiet: ['boatyard', 'diesel', 'net', 'distillery'] },
  mill: { star: ['mill'], known: 'Paper Machine Hall', quiet: ['vaulted', 'clinic', 'mail'] },
  blackpine: { star: ['watch', 'tower-deck'], prize: true, known: 'the fire tower over Elk Meadow', quiet: ['rescue', 'payroll', 'hides'] },
  resort: { star: ['hotel'], known: 'the Kestrelhorn Hotel', quiet: ['wine', 'bores', 'club', 'barn', 'laundry'] },
  quarry: { star: ['winch'], known: 'Crusher Head', quiet: ['shop', 'print', 'depot', 'garage'] },
  relay: { star: ['broadcast'], known: 'Broadcast Hall', quiet: ['bunker', 'motor', 'cooling', 'exchange'] },
  tunnels: { star: ['turbines'], prize: true, known: 'Turbine Hall', quiet: ['barracks', 'compressor', 'reserves'] },
};
const ground = (id) => String(id || '').replace(/-level-\d+$/, '');
const inside = (q, c) => (q.z || 0) === (c.z || 0) && c.x >= q.x0 && c.x < q.x1 + 1 && c.y >= q.y0 && c.y < q.y1 + 1;
export const isStar = (map, id) => !!DRAWS[map.id]?.star.includes(ground(id));
export const isQuiet = (map, id) => !!DRAWS[map.id]?.quiet.includes(ground(id));
/** Is this in the place the map is known for? */
export const atStar = (map, c) => map.zones.some((q) => isStar(map, q.id) && inside(q, c));
