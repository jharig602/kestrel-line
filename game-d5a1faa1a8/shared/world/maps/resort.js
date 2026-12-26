/**
 * KESTRELHORN HOTEL. Requisitioned, never given back. Two storeys around an open lobby, so
 * the gallery upstairs sees everything below and everything below sees the gallery.
 */
import { MAT } from '../../sim/materials.js';
import { FLOORS } from './art/resort.js';

const Z = (id, name, x0, y0, x1, y1, surface, z = 0) => ({ id, name, x0, y0, x1, y1, surface, z });

export const resort = {
  id: 'resort', name: 'Kestrelhorn Hotel', floors: FLOORS, light: 'night',
  blurb: 'Two floors of rooms nobody checked out of. The best loose loot on the Line and nowhere to hide in the lobby.',
  level: 12, danger: 2, minutes: 25, key: 'key-suite',
  zones: [
    Z('drive', 'Hotel Drive', 35, 35, 42, 53, 'road'),
    Z('hotel', 'Hotel', 20, 14, 58, 34, 'wood'),
    Z('lobby', 'Lobby', 33, 25, 44, 33, 'tile'),
    Z('restaurant', 'Restaurant', 21, 26, 31, 33, 'wood'),
    Z('kitchen', 'Kitchen', 46, 26, 57, 33, 'tile'),
    Z('lift', 'Lift Station', 5, 30, 14, 42, 'metal'),
    Z('chalet-n', 'North Chalet', 62, 6, 70, 12, 'wood'),
    Z('chalet-e', 'East Chalet', 66, 16, 74, 22, 'wood'),
    Z('chalet-w', 'West Chalet', 8, 46, 16, 52, 'wood'),
    Z('garage', 'Ski Shop', 56, 41, 70, 50, 'road'),
    Z('upstairs', 'Guest Floor', 20, 14, 58, 34, 'wood', 1),
    Z('suite', 'Suite 9', 21, 26, 25, 33, 'wood', 1),
  ],
  /** One of a kind, solid, and always here. Spawns name the one you arrive beside. */
  marks: [
    { id: 'coach', kind: 'coach', name: 'Overturned Coach', x: 42, y: 50, w: 6, h: 2, mat: MAT.TALL },
    { id: 'pylon', kind: 'pylon', name: 'Broken Ski Lift', x: 7, y: 18, w: 2, h: 2, mat: MAT.LOW },
    { id: 'stand', kind: 'stand', name: 'Hunting Stand', x: 74, y: 24, w: 2, h: 2, mat: MAT.LOW },
    { id: 'bell', kind: 'bell', name: 'Avalanche Bell', x: 43, y: 4, w: 2, h: 1, mat: MAT.LOW },
    { id: 'fountain', kind: 'fountain', name: 'Frozen Fountain', x: 38, y: 38, w: 3, h: 3, mat: MAT.LOW },
    { id: 'groomer', kind: 'groomer', name: 'Snow Groomer', x: 25, y: 39, w: 3, h: 2, mat: MAT.TALL },
  ],
  spawns: [
    { id: 'drive', x: 38.5, y: 51.0, z: 0, radius: 1.6, mark: 'coach' }, { id: 'pistes', x: 4.5, y: 20.5, z: 0, radius: 1.2, mark: 'pylon' },
    { id: 'treeline', x: 76.0, y: 27.0, z: 0, radius: 1.0, mark: 'stand' }, { id: 'ridge', x: 40.5, y: 3.5, z: 0, radius: 1.0, mark: 'bell' },
  ],
  extracts: [
    { id: 'coach-road', name: 'Coach Road', x: 38.5, y: 52.5, z: 0, radius: 1.8, require: null },
    { id: 'ridge-path', name: 'Ridge Path', x: 40.5, y: 3.0, z: 0, radius: 1.6, require: null },
    { id: 'last-gondola', name: 'Last Gondola', x: 9.5, y: 32.5, z: 0, radius: 1.6, require: { after: 600 } },
    { id: 'poacher', name: 'Poacher Track', x: 76.5, y: 16.5, z: 0, radius: 1.4, require: { fee: 12000 } },
  ],
  posts: [
    { role: 'boss', id: 'concierge', x: 38.5, y: 26.5, z: 0 },
    { role: 'guard', x: 33.5, y: 31.0, z: 1 }, { role: 'guard', x: 48.5, y: 27.5, z: 0 }, { role: 'guard', x: 29.5, y: 30.0, z: 0 },
  ],
};
