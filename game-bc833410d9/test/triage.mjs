import assert from 'node:assert/strict';
import { createRaid, joinRaid, raidAsk, tickRaid } from '../server/raid.js';
import { makeInventory, addToGrid, makeInvGrid } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { BLEED } from '../shared/sim/health.js';

function setup(...ids) {
  const raid = createRaid('checkpoint', 117, { populate: false });
  const inv = makeInventory(), conn = { id: 'first', send() {} };
  const items = ids.map(id => makeItem('med-' + id));
  for (const it of items) assert(addToGrid(inv.pockets, it) || addToGrid(inv.secure, it));
  const p = joinRaid(raid, conn, 'First', { inv, squad: 1 });
  const ask = (op = 'heal', fields = {}) => {
    assert.equal(raidAsk(raid, conn, { op, ...fields }), null);
    return p.action;
  };
  const complete = () => {
    const started = p.action;
    assert(started);
    for (let i = 0; i < 1000 && p.action === started; i++) tickRaid(raid);
    assert.notEqual(p.action, started);
  };
  return { raid, p, parts: p.actor.health.parts, items, ask, complete };
}

// Type comes before location, vital areas before a more damaged extremity.
{
  const { parts, ask, items: [tourniquet, bandage] } = setup('tourniquet', 'bandage');
  for (const k of ['rightFoot', 'thorax', 'neck', 'head']) parts[k].bleed = BLEED.HEAVY;
  parts.rightFoot.hp = 1;
  parts.thorax.hp = 5;
  parts.neck.hp -= 2;
  for (const part of ['head', 'neck', 'thorax', 'rightFoot']) {
    const a = ask();
    assert.equal(a.part, part);
    assert.equal(a.uid, tourniquet.uid);
    ask('cancel');
    parts[part].bleed = BLEED.LIGHT;
  }
  assert.equal(ask().part, 'head');
  ask('cancel');
  parts.head.bleed = BLEED.NONE;
  assert.equal(ask().uid, bandage.uid);
}

// Both sides follow the same order even if a lower tier has less HP.
// Within the leg tier, choose by HP percentage across thighs and calves.
for (const side of ['left', 'right']) {
  const other = side === 'left' ? 'right' : 'left';
  for (const bleed of [BLEED.HEAVY, BLEED.LIGHT, BLEED.NONE]) {
    const { parts, ask } = setup('tourniquet', 'bandage', 'tin');
    const order = ['head', 'neck', 'thorax', side+'Calf', other+'Thigh', side+'Hand', other+'Foot', 'stomach'];
    const fractions = [.98, .9, .8, .6, .7, .4, .3, .1];
    for (const [i, part] of order.entries()) {
      parts[part].hp = parts[part].max * fractions[i];
      parts[part].bleed = bleed;
    }
    for (const part of order) {
      assert.equal(ask().part, part);
      ask('cancel');
      parts[part].hp = parts[part].max;
      parts[part].bleed = BLEED.NONE;
    }
  }
}

for (const [flag, kit] of [['blacked', 'mend'], ['fractured', 'splint']]) {
  const { parts, ask } = setup(kit);
  const order = ['rightThigh', 'leftHand', 'rightFoot', 'leftForearm'];
  for (const part of order) {
    parts[part][flag] = true;
    if (flag === 'blacked') parts[part].hp = 0;
  }
  for (const part of order) {
    assert.equal(ask().part, part);
    ask('cancel');
    parts[part][flag] = false;
    parts[part].hp = parts[part].max;
  }
}

// Even slight HP damage comes before surgery. Treat breaks before taking a snack.
{
  const { p, parts, ask, complete } = setup('tin', 'mend', 'splint');
  const water = makeItem('l-water'), food = makeItem('l-tin');
  for (const it of [food, water]) assert(addToGrid(p.inv.pockets, it));
  p.actor.water = 18; p.actor.food = 28;
  parts.head.hp--;
  parts.thorax.hp -= 3;
  parts.leftCalf.hp = 2;
  Object.assign(parts.rightHand, { blacked: true, hp: 0 });
  parts.rightFoot.fractured = true;
  for (const part of ['head', 'thorax', 'leftCalf', 'rightHand', 'rightHand', 'rightFoot']) {
    const action = ask();
    assert.equal(action.part, part);
    assert.equal(action.pinned, parts[part].blacked);
    complete();
  }
  assert.equal(ask().uid, water.uid);
  complete();
  assert.equal(ask().uid, food.uid);
}

// A pooled kit must not lock the player into a second limb heal during a bleed.
{
  const { parts, ask, p, complete } = setup('tin', 'bandage');
  for (const k of ['leftShoulder', 'leftUpperArm', 'leftForearm', 'leftHand']) parts[k].hp = 2;
  ask();
  parts.head.bleed = BLEED.LIGHT;
  complete();
  assert(!p.action);
  assert.equal(ask().part, 'head');
}

// Scarce supplies, a bleeding blacked limb, rig storage and a partial kit.
{
  const { p, parts, ask, complete } = setup('mend', 'bandage');
  Object.assign(parts.rightFoot, { hp: 0, blacked: true, bleed: BLEED.HEAVY });
  parts.neck.bleed = BLEED.LIGHT;
  assert.equal(ask().part, 'neck'); // No heavy-bleed treatment yet.
  ask('cancel');
  const rig = p.inv.equip.body = makeItem('rig-scout');
  rig.pack = makeInvGrid(3, 2);
  const field = makeItem('med-field', { left: 1 });
  assert(addToGrid(rig.pack, field));
  assert.equal(ask().uid, field.uid);
  complete();
  assert.equal(parts.rightFoot.bleed, BLEED.NONE);
  assert(parts.rightFoot.blacked);
  assert.equal(ask().part, 'neck');
}

// Explicit targets stay manual. Untargeted kits and teammate help use the same order.
{
  const { raid, p, parts, ask, items: [kit] } = setup('cadet');
  parts.head.hp--; parts.leftHand.hp = 2;
  assert.equal(ask().part, 'head');
  ask('cancel');
  assert.equal(ask('heal', { uid: kit.uid }).part, 'head');
  ask('cancel');
  assert.equal(ask('heal', { uid: kit.uid, part: 'leftHand' }).part, 'leftHand');
  ask('cancel');
  const q = joinRaid(raid, { id: 'second', send() {} }, 'Second', { squad: 1 });
  Object.assign(q.actor, { x: p.actor.x + .3, y: p.actor.y, z: p.actor.z });
  const other = q.actor.health.parts;
  other.thorax.bleed = other.leftHand.bleed = BLEED.LIGHT;
  other.leftHand.hp = 1;
  assert.equal(ask('help', { id: q.actor.id }).part, 'thorax');
}

// A second application still works when the same region remains the priority.
{
  const { parts, p, ask, complete } = setup('tin');
  parts.leftThigh.hp = 1;
  parts.leftCalf.hp = 5;
  ask();
  complete();
  assert.equal(p.action?.part, 'leftCalf');
  complete();
  assert.equal(parts.leftCalf.hp, parts.leftCalf.max);
  assert.equal(p.action, null);
}
console.log('Raid triage passed for critical wounds, interrupted follow-ups, surgery, rig meds, supplies and teammate care.');
