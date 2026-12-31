import { rifleBrass } from './rifleEffects.js';
import { MAT } from '../shared/sim/materials.js';

// Keep these samples on the same source as the hit. The server decides
// whether it was heard, its strength, position and the walls in between.
export function impactKind(mat) {
  switch (mat) {
    case MAT.PLYWOOD: case MAT.TREE: case MAT.LOW: return 'wood';
    case MAT.SHEET: case MAT.FENCE: case MAT.TALL: return 'steel';
    case MAT.OPEN: case MAT.ROCK: return 'earth';
    case MAT.GLASS: case MAT.SNOWBANK: return null;
    default: return 'brick';
  }
}

// A quiet tick, sometimes a second bounce. The action delay comes from
// the report recipe. A cylinder holds onto its cases until reloading.
export function landing(gun, surface, delay, random) {
  if (!gun || gun.cylinder) return;
  return {...contactSound(gun,surface),at:delay+.36+random*.095};
}

export function contactSound(gun,surface){
  const kind = surface === 'metal' ? 'steel' : surface === 'wood' ? 'wood' :
    ['grass','gravel','snow'].includes(surface) ? 'earth' : 'stone';
  const shell = gun.pellets > 1;
  const brass = !shell && !gun.sidearm && rifleBrass[gun.calibre];
  const gain = { snow:.009, grass:.018, gravel:.026, wood:.041, metal:.056, road:.044 }[surface] || .05;
  return {
    key: 'case ' + kind,
    rate: shell ? .71 : gun.sidearm ? 1.1 : (brass?.rate ?? .97),
    g: gain * (shell ? .76 : (brass?.gain ?? 1)),
  };
}
