/**
 * CUSTOMS CHECKPOINT. The road crossing itself: fast down the middle, and watched from
 * four buildings. The customs hall has an open gallery upstairs and the Registrar.
 */
import { MAT } from '../../sim/materials.js';
import { FLOORS } from './art/checkpoint.js';

const Z = (id, name, x0, y0, x1, y1, surface, z = 0) => ({ id, name, x0, y0, x1, y1, surface, z });

export const checkpoint = {
  id: 'checkpoint', name: 'Customs Checkpoint', floors: FLOORS, light: 'dusk',
  blurb: 'The crossing. One road, two inspection booths, and four buildings that can all see it.',
  level: 1, danger: 1, minutes: 20, key: 'key-registry',
  zones: [
    Z('road', 'The Crossing', 30, 2, 41, 41, 'road'),
    Z('customs', 'Customs Hall', 5, 5, 27, 18, 'tile'),
    Z('impound', 'Impound Yard', 5, 24, 28, 37, 'road'),
    Z('booths', 'Inspection Booths', 31, 12, 40, 20, 'wood'),
    Z('lane', null, 34, 10, 37, 24, 'road'),
    Z('warehouse', 'Transit Warehouse', 44, 5, 68, 21, 'metal'),
    Z('post', 'Guard Post', 48, 27, 62, 39, 'wood'),
    Z('registry', 'Registry Office', 5, 5, 27, 18, 'wood', 1),
    Z('mezzanine', 'Warehouse Mezzanine', 44, 5, 68, 17, 'metal', 1),
  ],
  /** One of a kind, solid, and always here. Spawns name the one you arrive beside. */
  marks: [
    { id: 'lorry', kind: 'lorry', name: 'Jackknifed Lorry', x: 38, y: 5, w: 5, h: 2, mat: MAT.TALL },
    { id: 'bus', kind: 'bus', name: 'Burned Bus', x: 38, y: 40, w: 6, h: 2, mat: MAT.TALL },
    { id: 'shrine', kind: 'shrine', name: 'Roadside Shrine', x: 1, y: 28, w: 1, h: 1, mat: MAT.LOW },
    { id: 'tower', kind: 'watertower', name: 'Water Tower', x: 67, y: 39, w: 2, h: 2, mat: MAT.LOW },
    { id: 'heli', kind: 'helicopter', name: 'Fallen Helicopter', x: 4, y: 2, w: 5, h: 2, mat: MAT.TALL },
    { id: 'statue', kind: 'statue', name: 'Stone Kestrel', x: 36, y: 33, w: 2, h: 2, mat: MAT.TALL },
  ],
  spawns: [
    { id: 'north-road', x: 35.5, y: 4.5, z: 0, radius: 2.0, mark: 'lorry' },
    { id: 'south-road', x: 35.5, y: 40.5, z: 0, radius: 1.0, mark: 'bus' },
    { id: 'west-wall', x: 2.5, y: 30.5, z: 0, radius: 1.0, mark: 'shrine' },
    { id: 'east-fence', x: 66.5, y: 36.5, z: 0, radius: 1.5, mark: 'tower' },
    { id: 'west-woods', x: 3.0, y: 8.5, z: 0, radius: 0.8, mark: 'heli' },
  ],
  extracts: [
    { id: 'north-gate', name: 'North Gate', x: 35.5, y: 3.5, z: 0, radius: 2.0, require: null },
    { id: 'south-gate', name: 'South Gate', x: 35.5, y: 40.5, z: 0, radius: 2.0, require: null },
    { id: 'smuggler-cut', name: 'Smuggler Cut', x: 1.5, y: 20.5, z: 0, radius: 1.2, require: { fee: 6000 } },
    { id: 'rail-siding', name: 'Rail Siding', x: 69.5, y: 23.5, z: 0, radius: 1.6, require: { after: 420 } },
  ],
  posts: [
    { role: 'boss', id: 'registrar', x: 12.5, y: 13.5, z: 1 },
    { role: 'guard', x: 10.5, y: 16.0, z: 0 }, { role: 'guard', x: 21.5, y: 8.0, z: 1 },
  ],
};
