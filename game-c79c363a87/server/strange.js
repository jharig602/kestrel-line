/**
 * Reasons to pick up something else (asked for by the user: "it should encourage you to use guns that you're not familiar with").
 *
 * The game has always kept score of every gun: `skills['model/<id>']` grows with hits and reloads. From that comes one gun a day and one kind of gun a week that
 * this person hardly touches and could have in their hands today, bought or out of the stash. What is picked is written down at once, or using it would change it.
 * And `p.firsts` counts who was stopped with what, in either role: the first time with each gun pays, whatever else is going on.
 */
import { TRADERS, knows, loyaltyOf } from '../shared/data/traders.js';
import { classOf, classes, modelKey } from '../shared/data/training.js';
import { everyItem } from '../shared/items/inventory.js';
import { itemDef } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeRng } from '../shared/core/rng.js';
import { STRANGE } from '../shared/tuning.js';

export const GUNS = Object.keys(WEAPONS).filter((id) => classOf(id));
const used = (p, id) => p.skills[modelKey(id)] || 0;
/** A number of their own, so that two friends are not sent after the same gun. */
const own = (p, n) => makeRng((Math.imul((p.created / 1000) | 0, 2654435761) ^ Math.imul(n + 1, 40503)) >>> 0);

/** What they could carry today: in the stash, or sold to them for no more than SHARE of their money. */
export function withinReach(p) {
  const out = new Set([...everyItem({ stash: p.stash, inv: p.inv })].map((it) => it.id).filter((id) => WEAPONS[id] && classOf(id)));
  for (const t of TRADERS) if (knows(p, t.id)) for (const [loyalty, ...ids] of t.stock) if (loyaltyOf(p.traders[t.id]) >= loyalty) for (const id of ids) if (WEAPONS[id] && classOf(id) && itemDef(id).price <= Math.max(STRANGE.CHEAP, p.money * STRANGE.SHARE)) out.add(id);
  return [...out].sort();
}
/** The same one all day or week, once it has been read. */
function kept(p, slot, turn, choose) {
  const now = p.strange?.[slot]; if (now?.turn === turn && (WEAPONS[now.id] || classes[now.id])) return now.id;
  const id = choose(now?.id); if (id) (p.strange ||= {})[slot] = { turn, id }; return id;
}
export const gunToday = (p, day) => kept(p, 'gun', day, (last) => {
  const can = withinReach(p).filter((id) => id !== last).sort((a, b) => used(p, a) - used(p, b) || (a < b ? -1 : 1)).slice(0, STRANGE.OUT_OF);
  return can.length ? own(p, day).pick(can) : null;
});
export const kindThisWeek = (p, week) => kept(p, 'kind', week, (last) => {
  const can = [...new Set(withinReach(p).map(classOf))].filter((k) => k !== last).sort((a, b) => (p.skills[a] || 0) - (p.skills[b] || 0) || (a < b ? -1 : 1)).slice(0, 3);
  return can.length ? own(p, week + 7919).pick(can) : null;
});

/** The two missions, in the shape of those in missions.js. `learn` is what it does for the skill besides. */
export function strangeJobs(p, day, week) {
  if (!p.quests) return []; // not a whole profile
  const gun = gunToday(p, day), kind = kindThisWeek(p, week), out = [], round = (n) => Math.round(n / 500) * 500;
  if (gun) out.push({ day: true, tag: gun, m: ['strange-gun', 'Something different', `Stop ${STRANGE.KILLS} people with the ${itemDef(gun).name}. You ${used(p, gun) ? 'hardly use' : 'have never used'} one`, STRANGE.KILLS,
    round(Math.min(STRANGE.PAY[1], STRANGE.PAY[0] + itemDef(gun).price * STRANGE.BACK)), STRANGE.XP, ({ s }) => s.kills.filter((k) => k.weapon === gun).length, { learn: { [modelKey(gun)]: STRANGE.LEARN, [classOf(gun)]: STRANGE.LEARN } }] });
  if (kind) out.push({ day: false, tag: kind, m: ['strange-kind', 'Out of your habits', `Stop ${STRANGE.WEEKLY} people with ${/^[A-Z]{2}/.test(classes[kind]) ? classes[kind] : classes[kind].toLowerCase()}, the kind of gun you neglect`, STRANGE.WEEKLY,
    STRANGE.WEEKLY_PAY, STRANGE.WEEKLY_XP, ({ s }) => s.kills.filter((k) => classOf(k.weapon) === kind).length, { learn: { [kind]: STRANGE.LEARN * 2 } }] });
  return out;
}

/** Anybody stopped with a gun for the first time ever. Returns those guns. */
export function firsts(p, kills = []) {
  const fresh = [], had = p.firsts ||= {};
  for (const k of kills) if (GUNS.includes(k.weapon)) { if (!had[k.weapon]) fresh.push(k.weapon); had[k.weapon] = (had[k.weapon] || 0) + 1; }
  return fresh;
}
/** A save from before this was kept: what they have clearly used is not new to them. */
export const alreadyKnown = (skills = {}) => Object.fromEntries(GUNS.filter((id) => (skills[modelKey(id)] || 0) >= STRANGE.KNOWN).map((id) => [id, 1]));
