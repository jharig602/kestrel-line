/** What is in a gun safe or a pistol case (shared/world/armsBoxes.js). Dice of its own: the raid's number and which box. */
import { makeRng } from '../shared/core/rng.js';
import { FINDS } from '../shared/tuning.js';
import { fitsPart, itemDef, itemsWhere, makeItem } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';
import { gradePick } from './lootOdds.js';

const ODDS = [[60, 32, 8, 0.6], [42, 36, 19, 4], [26, 35, 28, 11]];
let stock = null;
const all = () => stock ||= { guns: itemsWhere((d) => d.type === 'weapon' && !d.sidearm && d.rarity < 4 && !d.tied), pistols: itemsWhere((d) => d.type === 'weapon' && d.sidearm && d.rarity < 4 && !d.tied),
  mods: itemsWhere((d) => d.type === 'mod' && d.rarity < 4 && !d.evidence), mags: itemsWhere((d) => d.type === 'magazine' && d.rarity < 4), ammo: itemsWhere((d) => d.type === 'ammo' && d.rarity < 4) };
const pick = (rng, list, tier) => list.length ? gradePick(rng, list.map((d) => d.id), ODDS[tier]) : null;

/** `kept` is what the box would have held and nothing may take away: keepsakes and the very rare things. */
export function fillArms(c, seed, mapId, danger, kept = []) {
  let key = seed ^ 0x7c19e3; for (const ch of `${mapId}/${c.id}`) key = Math.imul(key ^ ch.charCodeAt(0), 16777619);
  const rng = makeRng(key), g = makeInvGrid(c.gw, c.gh), tier = danger - 1, s = all(), put = (it) => it && addToGrid(g, it), big = c.arms === 'safe';
  const gun = (list, dressed) => {
    const id = pick(rng, list, tier), d = itemDef(id), it = makeItem(id, { fir: true, condition: dressed ? rng.range(0.9, 0.99) : rng.range(0.45, 0.95), mag: dressed ? WEAPONS[id].magSize : rng.int(0, 6) });
    if (dressed) for (const slot of new Set(s.mods.map((m) => m.slot))) { const fit = s.mods.filter((m) => m.slot === slot && fitsPart(it, m)); if (fit.length && rng.chance(0.8)) { const m = makeItem(pick(rng, fit, 2), { fir: true }); if (fitsPart(it, itemDef(m.id))) it.mods[slot] = m; } }
    return [it, d];
  };
  for (const it of kept) put(it);
  let last = null;
  if (rng.chance(big ? FINDS.GUN : FINDS.PISTOL)) { const [it, d] = gun(big ? s.guns : s.pistols, big && rng.chance(FINDS.DRESSED[tier])); put(it); last = d; }
  if (big && rng.chance(FINDS.SECOND)) put(gun(rng.chance(0.5) ? s.guns : s.pistols, false)[0]);
  for (let n = big ? rng.int(1, 3) : Number(rng.chance(0.4)); n > 0; n--) { const fit = last && rng.chance(0.6) ? s.mods.filter((m) => fitsPart({ id: last.id, mods: {} }, m)) : s.mods; const id = pick(rng, fit, tier); if (id) put(makeItem(id, { fir: true })); }
  // Something to put through it: for the gun that is there, and otherwise for whatever comes.
  const cal = last?.calibre, rounds = s.ammo.filter((d) => cal ? d.calibre === cal : big || itemsForPistols(s, d)), id = (last || rng.chance(0.8)) && pick(rng, rounds.length ? rounds : s.ammo, tier);
  if (id) put(makeItem(id, { fir: true, n: rng.int(12, Math.min(40, itemDef(id).stack)) }));
  if (last?.magId && rng.chance(0.5)) put(makeItem(last.magId, { fir: true, mag: rng.int(0, 10) }));
  return g;
}
const itemsForPistols = (s, d) => s.pistols.some((p) => p.calibre === d.calibre);
