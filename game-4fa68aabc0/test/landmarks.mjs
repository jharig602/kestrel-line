import assert from 'node:assert/strict';
import { mapIds, loadMap } from '../shared/world/maps/index.js';
import { MARK_LIGHT, landmark } from '../client/render/marks.js';
import { Builder } from '../client/render/surface.js';

const kinds = new Set(), names = new Set(), shapes = new Map();
for (const id of mapIds()) {
  const map = loadMap(id);
  for (const m of map.marks) {
    assert(!kinds.has(m.kind), id + ' repeats ' + m.kind);
    assert(!names.has(m.name), id + ' repeats ' + m.name);
    kinds.add(m.kind); names.add(m.name);
    // A renamed copy with a different paint job is still the same model.
    const local = new Builder();
    landmark(local, {...m,x:0,y:0});
    const shape = local.p.map(n=>Math.round(n*1000)).join();
    assert(!shapes.has(shape), m.name + ' duplicates ' + shapes.get(shape));
    shapes.set(shape,m.name);
    assert(MARK_LIGHT[m.kind], m.name + ' needs lighting');
    const mesh = new Builder();
    landmark(mesh, m);
    assert(mesh.p.length && mesh.p.every(Number.isFinite), m.name + ' invalid geometry');
    assert(mesh.i.length && mesh.i.every(i => i >= 0 && i < mesh.p.length / 3), m.name + ' invalid indices');
  }
  for (const spawn of map.spawns) assert(map.marks.some(m => m.id === spawn.mark), id + ' missing spawn landmark');
}
console.log('Built ' + kinds.size + ' unique landmarks with lighting and valid spawn references.');
