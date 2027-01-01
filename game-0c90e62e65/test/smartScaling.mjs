// Smart upscaling (client/render/temporal.js): where each frame looks, which bodies it can follow, and that nobody gets it unasked.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { jitterAt, phases } from '../client/render/temporal.js';
import { presets, readUpscaling } from '../client/upscaling.js';
import { shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { itemsWhere, makeItem } from '../shared/items/registry.js';

const out = { set(x, y) { this.x = x; this.y = y; return this; } }, smart = presets.filter(([id]) => id.startsWith('smart'));
assert(smart.length >= 3); assert.equal(readUpscaling(null).smart, false); assert.equal(readUpscaling({ mode: 'performance' }).smart, false);
for (const [id, , ratio] of smart) {
  assert(readUpscaling({ mode: id }).smart); assert(ratio >= 1, id + ' would draw more than the screen');
  // Every pixel of the full picture is looked at in one round, and the looks lean to no side, or the picture would sit beside itself.
  const n = phases(ratio), cells = Math.ceil(ratio), seen = new Set(); let x = 0, y = 0;
  for (let i = 0; i < n; i++) { jitterAt(i, ratio, out); assert(Math.abs(out.x) <= .5 && Math.abs(out.y) <= .5); seen.add(Math.floor((out.x + .5) * cells) + ',' + Math.floor((out.y + .5) * cells)); x += out.x; y += out.y; }
  assert.equal(seen.size, cells * cells, id); assert(Math.abs(x / n) < .08 && Math.abs(y / n) < .08, id);
  jitterAt(0, ratio, out); const first = [out.x, out.y]; jitterAt(n, ratio, out); assert.deepEqual([out.x, out.y], first);
}
// Whoever adds a joint to people and goes past the limit would switch it off for everybody, with a body on screen only.
const most = Number(readFileSync(new URL('../client/render/temporalInputs.js', import.meta.url), 'utf8').match(/MAX_BONES=(\d+)/)[1]); let bones = 0;
for (const d of itemsWhere((q) => q.type === 'weapon')) { const it = makeItem(d.id); if (d.magId) it.magazine = makeItem(d.reserveId); for (const b of shape(kitLook({ inv: { equip: { primary: it } } }), true).arrays.skinIndex) if (b > bones) bones = b; }
assert(bones >= 15); assert(bones + 2 <= most, `bone ${bones} and a visor, room for ${most}`);
// Rain, the trail of a bullet and a laser are gone from an average of many frames, so all of them have to say what they are.
const { QUICK, quick } = await import('../client/render/temporalInputs.js'), { THREE } = await import('../client/render/surface.js'), { makeSights } = await import('../client/render/sights.js');
assert(quick(new THREE.Mesh()).layers.isEnabled(QUICK) && quick(new THREE.Mesh()).layers.isEnabled(0));
const scene = new THREE.Scene(); makeSights(scene); assert(scene.children.filter((m) => m.layers.isEnabled(QUICK)).length >= 2, 'the laser');
for (const f of ['fx.js', 'precipitation.js']) assert(/scene\.add\(quick\(/.test(readFileSync(new URL('../client/render/' + f, import.meta.url), 'utf8')), f);
console.log(`Smart upscaling: ${smart.length} modes, every pixel seen, ${bones + 1} joints of ${most}.`);
