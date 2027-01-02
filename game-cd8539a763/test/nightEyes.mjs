// Lasers tell on whoever holds them, infrared only to night vision, and night vision has to be worn, switched on, and does without long glass.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, raidAsk, tickRaid, acceptCommands } from '../server/raid.js';
import { catches, goggled, gloom, shining } from '../server/ai/glints.js';
import { newProfile } from '../server/profiles.js';
import { ITEMS, itemDef, makeItem } from '../shared/items/registry.js';
import { spreadOf } from '../shared/sim/weapon.js';
import { nightSight } from '../shared/sim/beams.js';
import { packSelf, unpackSelf } from '../shared/net/protocol.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { wallsOf } from '../shared/world/floors.js';
import { castRay } from '../shared/sim/grid.js';
import { isOpaque } from '../shared/sim/materials.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { RAID, SIM } from '../shared/tuning.js';

const NIGHT = 40, NOON = 720;
const conn = { id: 1, rtt: 0, send() {}, close() {} };
/** You and one Viper on open ground at night, side on to each other. */
function scene(laser, minute = NIGHT, more = {}) {
  const raid = createRaid('checkpoint', 77, { populate: true, startMinute: minute, startDay: 200 }); tickRaid(raid);
  const inv = newProfile('x').inv, gun = inv.equip.primary = makeItem('carbine-marker'); gun.mods = { ...(laser ? { laser: makeItem(laser) } : {}), ...more };
  const p = joinRaid(raid, conn, 'you', { inv }), bot = raid.bots.find((b) => b.kind === 'contractor');
  for (const b of raid.bots) if (b !== bot) b.actor.alive = false;
  return { raid, p, you: p.actor, bot, a: bot.actor };
}
/** Somewhere with room for a beam to pass in front of somebody 9 m off to the side of it, who cannot see who holds it. */
function place(s) {
  const grid = wallsOf(s.raid.map, 0), clear = (x, y, aim, n) => !castRay(grid, x, y, Math.cos(aim), Math.sin(aim), n, isOpaque).hit;
  for (let x = 20; x < s.raid.map.w - 45; x += 3) for (let y = 20; y < s.raid.map.h - 20; y += 3) {
    if (!clear(x, y, 0, 34) || !clear(x + 26, y + 8, -Math.PI / 2, 8.5)) continue;
    Object.assign(s.you, { x, y, z: 0, aim: 0, vx: 0, vy: 0 }); Object.assign(s.a, { x: x + 26, y: y + 8, z: 0, aim: -Math.PI / 2, stance: 0 }); s.bot.look = -Math.PI / 2;
    if (visibilityOf(s.raid.map, s.a, { id: -1, x: x + 26, y, z: 0, stance: 0 }) === SEEN.SEEN) return;
  }
  assert.fail('nowhere open');
}
/** How often they notice a visible segment without learning the hidden origin. */
function turned(laser, minute, set = () => {}) {
  let n = 0; for (let k = 0; k < 6; k++) {
    const s = scene(laser, minute); place(s); set(s); const at = [s.you.x, s.you.y], back = [s.a.x, s.a.y]; let hit = false;
    for (let i = 0; i < 4 * SIM.HZ && !hit; i++) { Object.assign(s.you, { x: at[0], y: at[1], z: 0 }); Object.assign(s.a, { x: back[0], y: back[1] }); s.bot.state = s.bot.state === 'listen' ? 'listen' : 'idle'; s.bot.until = 1e9; s.bot.path = null; if (s.bot.glintAt === undefined) { s.bot.look = -Math.PI / 2; s.a.aim = -Math.PI / 2; } s.raid.world.tick += k; acceptCommands(s.raid, conn, [{ ...emptyCommand(i + 1, 0) }]); tickRaid(s.raid); hit = s.bot.glintAt !== undefined; }
    if (hit) {
      n++;
      assert.equal(s.bot.target,null);
      assert(s.bot.scan && Math.abs(s.bot.scan.bearing + Math.PI/2) < .3, 'check the visible stretch of beam');
      assert(Math.abs(Math.atan2(at[1]-back[1],at[0]-back[0])-s.bot.scan.bearing) > .7, 'no bearing to the hidden operator');
    }
  }
  return n;
}
{
  const s = scene('mod-fern'); place(s); const reach = RAID.SPOTS.contractor, b = shining(s.raid, s.you, false); assert(b?.line && b.end > 26);
  assert.equal(catches(s.raid, s.bot, s.you, b, reach), 'line'); s.a.y = s.you.y; s.a.aim = Math.PI; assert.equal(catches(s.raid, s.bot, s.you, { ...b, end: 25.8 }, reach), 'on');
  s.a.y = s.you.y + 8; s.a.aim = Math.PI / 2; assert.equal(catches(s.raid, s.bot, s.you, b, reach), null, 'not behind their back');
  const press = () => assert.equal(raidAsk(s.raid, conn, { op: 'beam' }), null), driver = s.raid.drivers.get(s.you.id), was = driver.last, aim = (on) => { driver.last = { ...emptyCommand(0, 0), buttons: on ? BTN.ADS : 0 }; };
  // Always on, only while aiming, off, and round again. The lamp goes by the same switch.
  s.you.weapon.mods.light = makeItem('fit-carriage-torch'); aim(false); let l = shining(s.raid, s.you, false); assert(l.line && !l.glow, 'as it comes, a lamp waits until you aim');
  press(); l = shining(s.raid, s.you, false); assert(l.line && l.glow, 'always on'); const hip = spreadOf(s.you, emptyCommand(0, 0));
  press(); assert.equal(shining(s.raid, s.you, true), null, 'only when aiming'); assert(spreadOf(s.you, emptyCommand(0, 0)) > hip, 'and no help from the hip'); aim(true); l = shining(s.raid, s.you, false); assert(l.line && l.glow);
  press(); assert.equal(shining(s.raid, s.you, true), null, 'switched off is off'); press(); assert(shining(s.raid, s.you, false)); delete s.you.weapon.mods.light; driver.last = was;
  s.you.sprinting = true; assert.equal(shining(s.raid, s.you, false), null); s.you.sprinting = false;
}
const seen = { night: turned('mod-fern', NIGHT), day: turned('mod-fern', NOON), none: turned(null, NIGHT), ir: turned('fit-nocturne-ir-laser', NIGHT), goggles: turned('fit-nocturne-ir-laser', NIGHT, (s) => { s.a.inv.equip.eyes = makeItem('wear-lampwick-mono'); }) };
assert(seen.night >= 5 && seen.goggles >= 5, JSON.stringify(seen)); assert(seen.day < seen.night); assert.equal(seen.none + seen.ir, 0);
{
  // The two switches, and what they are worth.
  const s = scene('fit-nocturne-ir-laser', NIGHT, { optic: makeItem('mod-alpine') }), hip = () => spreadOf(s.you, emptyCommand(0, 0)), ads = () => spreadOf(s.you, { ...emptyCommand(0, 0), buttons: BTN.ADS });
  Object.assign(s.you, { vx: 0, vy: 0 }); const bare = hip(), scoped = ads(); assert.equal(raidAsk(s.raid, conn, { op: 'nvg' }), 'You have no night vision on'); assert(!s.you.nvg);
  s.p.inv.equip.eyes = makeItem('wear-snowblind-twin'); assert.equal(raidAsk(s.raid, conn, { op: 'nvg' }), null); assert(s.you.nvg && goggled(s.raid, s.you));
  assert(hip() < bare, 'infrared helps once you can see it'); assert(ads() > scoped, 'and long glass does not'); assert.equal(unpackSelf(packSelf(s.you)).nvg, true);
  raidAsk(s.raid, conn, { op: 'nvg' }); assert(!s.you.nvg); assert.equal(unpackSelf(packSelf(s.you)).nvg, false); assert.equal(hip(), bare);
  raidAsk(s.raid, conn, { op: 'nvg' }); s.p.inv.equip.eyes = null; acceptCommands(s.raid, conn, [emptyCommand(1, 0)]); tickRaid(s.raid); assert(!s.you.nvg, 'taken off is off');
  assert(gloom(s.raid, 0) > 0.9 && gloom(scene(null, NOON).raid, 0) < 0.2);
}
for (const d of Object.values(ITEMS)) if (d.kind === 'night') { assert(d.gain > 1 && d.half > 0 && d.half < 0.9 && d.tubes); assert.equal(nightSight({ eyes: { id: d.id } }), itemDef(d.id)); }
console.log('looked round of six in four seconds:', JSON.stringify(seen));
