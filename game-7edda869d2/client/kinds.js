/** Role labels for confirmed kills and searchable bodies. Live opponents are identified by clothing. */
import { TEAM } from '../shared/sim/actor.js';

export const KIND_NAME = { hawk: 'Hawk', landmine: 'land mine', sniper: 'perimeter sniper', scav: 'Weasel', contractor: 'Viper', guard: 'guard', boss: 'boss', player: 'another player', self: 'your own grenade' };
/** One of them, by what the host said of them: a contractor may be a Hawk. */
export const kindName = (q) => (q?.raidSide ? KIND_NAME[q.raidSide] + ' player' : q?.kind === 'contractor' && q.hawk ? 'Hawk' : KIND_NAME[q?.kind]);

/** The kind to dress a look = [id, kind, weapon, helmet, body, bag, bossId, team, mods, face] as. */
export const shownKind = (look) => (look[6] ? 'boss' : look[1] === 'player' ? (look[7] === TEAM.SCAVENGER ? 'scav' : 'contractor') : look[1]);

export function roleTitle(q) {
  const word = kindName(q) || '';
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function bodyLabel({ name, bodyKind }) {
  if (!name) return 'the body';
  const role = roleTitle({kind:bodyKind});
  return role ? name + ' · ' + role : name;
}
