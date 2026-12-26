/**
 * TUNNEL COMPLEX. No sky, no snow, nothing longer than one good corridor. Sound does the
 * work here, and a shotgun is finally the right answer.
 */
import { MAT } from '../../sim/materials.js';
import { FLOORS } from './art/tunnels.js';

const Z = (id, name, x0, y0, x1, y1, surface, z = 0) => ({ id, name, x0, y0, x1, y1, surface, z });

export const tunnels = {
  id: 'tunnels', name: 'Tunnel Complex', floors: FLOORS, light: 'dark', surface: 'rock',
  blurb: 'Two kilometres of service tunnel with the lights mostly out. Listen before you look.',
  level: 30, danger: 3, minutes: 20, key: 'key-pump',
  zones: [
    Z('north-line', 'North Line', 3, 9, 80, 12, 'metal'), Z('south-line', 'South Line', 3, 34, 80, 37, 'metal'),
    Z('spine', 'The Spine', 8, 21, 76, 24, 'road'),
    Z('barracks', 'Barracks', 13, 14, 25, 20, 'wood'), Z('generators', 'Generator Hall', 32, 14, 51, 20, 'metal'),
    Z('comms', 'Relay Room', 59, 14, 71, 20, 'tile'), Z('stores', 'Stores', 13, 25, 25, 32, 'road'),
    Z('workshop', 'Workshop', 32, 25, 51, 32, 'road'), Z('pumps', 'Pump Room', 59, 25, 71, 32, 'metal'),
    Z('north-cave', 'Upper Cavern', 36, 2, 48, 8, 'rock'), Z('south-cave', 'Lower Cavern', 58, 38, 70, 44, 'rock'),
  ],
  /** One of a kind, solid, and always here. Spawns name the one you arrive beside. */
  marks: [
    { id: 'loco', kind: 'loco', name: 'Dead Locomotive', x: 7, y: 9, w: 5, h: 2, mat: MAT.TALL },
    { id: 'borer', kind: 'borer', name: 'Tunnel Borer', x: 73, y: 36, w: 4, h: 2, mat: MAT.TALL },
    { id: 'icefall', kind: 'icefall', name: 'Blue Icefall', x: 44, y: 5, w: 2, h: 2, mat: MAT.TALL },
    { id: 'valve', kind: 'valve', name: 'Great Valve', x: 14, y: 38, w: 2, h: 2, mat: MAT.LOW },
    { id: 'clock', kind: 'clock', name: 'Station Clock', x: 43, y: 22, w: 1, h: 1, mat: MAT.LOW },
  ],
  spawns: [
    { id: 'west-portal', x: 4.5, y: 10.5, z: 0, radius: 1.2, mark: 'loco' }, { id: 'east-portal', x: 79.0, y: 35.5, z: 0, radius: 1.2, mark: 'borer' },
    { id: 'cave-mouth', x: 41.5, y: 3.5, z: 0, radius: 1.0, mark: 'icefall' }, { id: 'drain', x: 17.5, y: 41.0, z: 0, radius: 1.0, mark: 'valve' },
  ],
  extracts: [
    { id: 'west-portal', name: 'West Portal', x: 4.5, y: 10.5, z: 0, radius: 1.6, require: null },
    { id: 'east-portal', name: 'East Portal', x: 79.0, y: 35.5, z: 0, radius: 1.6, require: null },
    { id: 'air-shaft', name: 'Air Shaft', x: 64.5, y: 42.0, z: 0, radius: 1.3, require: { after: 480 } },
    { id: 'old-drain', name: 'Old Drain', x: 22.5, y: 40.5, z: 0, radius: 1.3, require: { fee: 15000 } },
  ],
  posts: [
    { role: 'boss', id: 'warden', x: 42.0, y: 18.5, z: 0 },
    { role: 'guard', x: 36.0, y: 19.5, z: 0 }, { role: 'guard', x: 49.0, y: 16.5, z: 0 }, { role: 'guard', x: 41.0, y: 26.5, z: 0 },
  ],
};
