// The trigger arm and the bracing arm are not the same thing. Legs are.
import assert from 'node:assert/strict';
import { makeHealth, swayOf, kickOf, reloadOf, triggerOf, drawOf, mobilityOf, canSprint, limpOf, feltAs, troubles } from '../shared/sim/health.js';
import { PARTS } from '../shared/items/body.js';
const gone = (...parts) => { const h = makeHealth(); for (const p of parts) Object.assign(h.parts[p], { blacked: true, hp: 0 }); return h; };
const well = makeHealth(); for (const f of [kickOf, reloadOf, triggerOf, drawOf]) assert.equal(f(well), 1); assert.equal(swayOf(well), 0);

const right = gone('rightHand'), left = gone('leftHand');
assert(triggerOf(right) > 1.3 && triggerOf(left) === 1, 'the trigger finger is on the right hand');
assert(drawOf(right) > 1.2 && drawOf(left) === 1); assert(swayOf(right) > swayOf(left));
assert(reloadOf(left) > reloadOf(right) + 0.3, 'the left one changes magazines'); assert(kickOf(left) > 1 && kickOf(right) === 1);
assert(kickOf(gone('rightShoulder')) > kickOf(gone('leftShoulder')), 'the stock is in the right shoulder');

// A pistol does not need the left arm for anything but the magazine.
const arm = gone('leftShoulder', 'leftUpperArm', 'leftForearm', 'leftHand');
assert(swayOf(arm) > 0.05 && swayOf(arm, true) === 0); assert(kickOf(arm) > 1.3 && kickOf(arm, true) === 1);
const other = gone('rightShoulder', 'rightUpperArm', 'rightForearm', 'rightHand'); assert(swayOf(other, true) > 0.03 && kickOf(other, true) > 1.3);
assert(troubles(arm).includes('Unsteady aim') && !troubles(arm, true).includes('Unsteady aim')); assert(troubles(other).includes('Slow trigger'));

for (const k of ['Thigh', 'Calf', 'Foot']) { const a = gone('left' + k), b = gone('right' + k); assert.deepEqual([mobilityOf(a), canSprint(a), limpOf(a)], [mobilityOf(b), canSprint(b), limpOf(b)]); assert.equal(feltAs('left' + k, a.parts['left' + k]), feltAs('right' + k, b.parts['right' + k])); }
// Every injury that costs something says so, and no two in the same words as the other side of an arm.
for (const p of PARTS) { const q = gone(p).parts[p]; if (!['head', 'neck', 'thorax'].includes(p)) assert(feltAs(p, q), p + ' says nothing'); assert.equal(feltAs(p, well.parts[p]), ''); }
for (const k of ['Shoulder', 'UpperArm', 'Forearm', 'Hand']) assert.notEqual(feltAs('left' + k, gone('left' + k).parts['left' + k]), feltAs('right' + k, gone('right' + k).parts['right' + k]));
for (const p of PARTS.filter((q) => /houlder|rm$|Hand|igh|Foot/.test(q))) console.log(p.padEnd(15), feltAs(p, gone(p).parts[p]));
