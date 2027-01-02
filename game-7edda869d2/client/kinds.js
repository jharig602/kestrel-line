/**
 * What sort of person somebody is. The clothes say it, in render/people.js; nothing in a raid
 * is ever labelled. The words are only for the list of who you killed, once you are home.
 *
 * Another person playing is dressed as whichever side they came in on. Which of them are
 * people is not something you can tell by looking.
 */

import { TEAM } from '../shared/sim/actor.js';

export const KIND_NAME = { landmine: 'land mine', sniper: 'perimeter sniper', scav: 'Weasel', contractor: 'Viper', guard: 'guard', boss: 'boss', player: 'another player', self: 'your own grenade' };
/** One of them, by what the host said of them: a contractor may be a Hawk. */
export const kindName = (q) => (q?.kind === 'contractor' && q.hawk ? 'Hawk' : KIND_NAME[q?.kind]);

/** The kind to dress a look = [id, kind, weapon, helmet, body, bag, bossId, team, mods, face] as. */
export const shownKind = (look) => (look[6] ? 'boss' : look[1] === 'player' ? (look[7] === TEAM.SCAVENGER ? 'scav' : 'contractor') : look[1]);
