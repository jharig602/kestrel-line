import assert from 'node:assert/strict';
import { stowedGeometry } from '../client/render/studio.js';
import { weaponLengths } from '../client/render/people.js';
import { ITEMS } from '../shared/items/registry.js';

// The squad renderer builds bevels in drawing units. The final mesh must fit
// the character in metres, including vertices outside the flat silhouette.
function measure(id, mods = []) {
  const item = ITEMS[id];
  const geo = stowedGeometry({ id, slot: item.sidearm ? 'sidearm' : 'secondary', mods, magazine: item.magId });
  assert.ok(geo, id);
  for (const attr of ['position', 'normal']) {
    const data = geo.getAttribute(attr).array;
    assert.ok(data.length && data.every(Number.isFinite), id + ' ' + attr);
  }
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const length = max.x - min.x, width = max.y - min.y, height = max.z - min.z;
  assert.ok(length > 0 && length < weaponLengths[id] + .25, id + ' length ' + length);
  assert.ok(width > 0 && width < .17, id + ' width ' + width);
  assert.ok(height > 0 && height < .46, id + ' height ' + height);
  geo.dispose();
  return { length, width, height };
}

const weapons = Object.keys(weaponLengths);
for (const id of weapons) measure(id);
const fjord = measure('pistol-fjord', ['mod-hollow', 'mod-prism']);
assert.ok(fjord.length > .39 && fjord.length < .41);
assert.ok(fjord.width > .04 && fjord.width < .05);
assert.ok(fjord.height > .20 && fjord.height < .24);
const stub = measure('shotgun-stub');
assert.ok(stub.length > .34 && stub.length < .38);
assert.ok(stub.width > .04 && stub.width < .06);
assert.ok(stub.height > .13 && stub.height < .17);
console.log('Checked stowed geometry for', weapons.length, 'weapons including', weapons.filter(id => ITEMS[id].sidearm).length, 'sidearms');
