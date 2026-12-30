/**
 * Missions by the day and by the week: server/contracts.js pays them, and nobody has to accept one. Three a day and four a
 * week out of these, the same for everybody, and the two for a squad every week.
 *
 *   [id, name, what is asked, how many, money, xp, what one raid is worth towards it, options]
 *
 * The last but one is given { s, out, r, player, kit }: `s` is what they did, `out` whether they came home. Options: `best` keeps
 * the best single raid instead of adding up, `events` promises one of those out there, `level` hides it until then, `lose`
 * puts it back to nothing when it is not met.
 */
import { itemDef } from '../items/registry.js';
import { classOf } from './training.js';
import { makeRng } from '../core/rng.js';

const some = (s, f) => s.kills.filter(f).length, viper = (k) => k.kind === 'contractor', local = (k) => k.kind === 'scav';
const event = (s, ...kinds) => Number((s.events || []).some((e) => kinds.includes(e))), long = (r, minutes) => r.seconds >= minutes * 60;

export const DAILY = [
  ['medicine', 'Stock the clinic', 'Extract with three medical raid finds', 3, 11000, 310, ({ s, out }) => out ? s.loot.reduce((n, l) => n + (itemDef(l.id).type === 'med' ? l.n : 0), 0) : 0],
  ['survey', 'District survey', 'Visit three different areas in one successful raid', 3, 12500, 350, ({ s, out }) => out ? s.zones.length : 0, { best: true }],
  ['salvage', 'Salvage run', 'Extract with 45,000 mk of new finds across raids', 45000, 13000, 380, ({ s, out }) => out ? s.looted : 0],
  ['drop', 'First to the drop', 'Take something from a supply drop or an arms shipment and get out', 1, 16000, 480, ({ s, out }) => out ? event(s, 'drop', 'shipment') : 0, { events: ['drop', 'shipment'] }],
  ['radio', 'Answer the radio', 'Take part in any live event and get out', 1, 14000, 420, ({ s, out }) => out && s.fieldEvent ? 1 : 0, { events: ['drop', 'shipment', 'broadcast', 'ambush', 'convoy', 'hold', 'outage'] }],
  ['grid', 'Keep the lights on', 'Restart the grid when it fails', 1, 15000, 450, ({ s }) => event(s, 'outage'), { events: ['outage'], level: 3 }],
  ['bait', 'Take the bait', 'Take something from an ambush pack and get out', 1, 17500, 520, ({ s, out }) => out ? event(s, 'ambush') : 0, { events: ['ambush'], level: 4 }],
  ['quiet', 'Not a sound', 'Extract after three minutes without firing a shot', 1, 12000, 400, ({ s, out, r }) => Number(out && long(r, 3) && !s.shots)],
  ['locals', 'Thin them out', 'Stop four Roughnecks', 4, 11500, 380, ({ s }) => some(s, local)],
  ['vipers', 'Out of uniform', 'Stop two Vipers', 2, 15000, 480, ({ s }) => some(s, viper)],
  ['far', 'From over there', 'Stop somebody from 35 metres or more', 1, 13500, 420, ({ s }) => some(s, (k) => k.metres >= 35)],
  ['near', 'Close enough', 'Stop two people from inside eight metres', 2, 13500, 420, ({ s }) => some(s, (k) => k.metres < 8)],
  ['walk', 'The long way round', 'Walk 900 metres in raids you come home from', 900, 10500, 330, ({ s, out }) => out ? Math.round(s.metres) : 0],
  ['lids', 'Nothing left closed', 'Open 15 containers', 15, 11000, 340, ({ s }) => s.opened],
  ['brisk', 'In and out', 'Extract inside eight minutes with 15,000 mk of new finds', 1, 14500, 430, ({ s, out, r }) => Number(out && r.seconds <= 480 && s.looted >= 15000)],
  ['supper', 'Packed lunch', 'Eat or drink three times out there', 3, 9500, 280, ({ s }) => s.ate || 0],
  ['mend', 'Walk it off', 'Treat 120 HP of damage and get out', 120, 12500, 380, ({ s, out }) => out ? Math.round(s.healed) : 0],
];

export const WEEKLY = [
  ['survive', 'Long haul', 'Survive eight raids lasting at least two minutes', 8, 42000, 1400, ({ out, r }) => Number(out && long(r, 2))],
  ['specialist', 'Six shooter', 'Get five kills with revolvers', 5, 29500, 900, ({ s }) => some(s, (k) => k.weapon?.startsWith('revolver-'))],
  ['light', 'Travel light', 'Extract after two minutes without wearing body armour at any point', 1, 17000, 500, ({ out, r, player }) => Number(out && long(r, 2) && player.lightRun && !player.inv.equip.body)],
  ['calls', 'On every channel', 'Take part in four different kinds of live event', 4, 44000, 1500, ({ s }) => s.events || [], { set: true, events: ['drop', 'shipment', 'ambush', 'convoy', 'hold', 'outage'] }],
  ['tour', 'Grand tour', 'Get out of three different places', 3, 38000, 1300, ({ out, r }) => out ? [r.map] : [], { set: true, level: 5 }],
  ['streak', 'Creature of habit', 'Get out four times in a row', 4, 40000, 1350, ({ out }) => Number(out), { lose: true }],
  ['hoard', 'Bulk order', 'Bring out 300,000 mk of new finds', 300000, 45000, 1400, ({ s, out }) => out ? s.looted : 0],
  ['guards', 'Below stairs', 'Stop six boss guards', 6, 46000, 1600, ({ s }) => some(s, (k) => k.kind === 'guard'), { level: 4 }],
  ['boss', 'To the top', 'Stop a boss', 1, 40000, 1500, ({ s }) => some(s, (k) => k.kind === 'boss'), { level: 5 }],
  ['sidearm', 'Reach for the holster', 'Stop five people with pistols', 5, 31000, 950, ({ s }) => some(s, (k) => classOf(k.weapon) === 'pistol')],
  ['shells', 'Both barrels', 'Stop six people with shotguns', 6, 31000, 950, ({ s }) => some(s, (k) => classOf(k.weapon) === 'shotgun')],
  ['ghost', 'Never there', 'Extract three times without firing a shot, three minutes or more each', 3, 34000, 1150, ({ s, out, r }) => Number(out && long(r, 3) && !s.shots)],
  ['clean', 'Not a scratch', 'Stop three people in one raid, take less than 60 damage and get out', 1, 36000, 1250, ({ s, out }) => Number(out && s.kills.length >= 3 && s.taken < 60)],
  ['caller', 'Regular round', 'Reach eight different areas in one raid and get out', 8, 30000, 1000, ({ s, out }) => out ? s.zones.length : 0, { best: true }],
];
/** Two more every week, for whoever has company. */
export const TOGETHER = [
  ['team', 'Shared freight', 'Extract after your squad collects 250,000 mk in one raid', 250000, 37000, 950, ({ out, r, player }) => out && r.team.length > 1 && player.contributed ? player.teamHaul || 0 : 0, { best: true }],
  ['rescue', 'Lifeline', 'Revive a teammate and reach extraction with them alive', 1, 24000, 700, ({ out, player }) => Number(out && [...player.rescued || []].some((mate) => mate.outcome === 'extracted' ||
    (!mate.over && mate.actor.alive && !mate.actor.health.down && mate.actor.z === player.actor.z && Math.hypot(mate.actor.x - player.actor.x, mate.actor.y - player.actor.y) < 8)))],
];

/** A few of a list for one day or week: a different few the next time, and all of them come round before any comes twice. */
export function drawn(list, n, turn, seed) {
  const rounds = Math.ceil(list.length / n), mixed = makeRng(seed + Math.floor(turn / rounds) * 7919).shuffle([...list]);
  const from = (turn % rounds) * n; return Array.from({ length: n }, (_, i) => mixed[(from + i) % list.length]);
}
