/** Who is waiting on each map, in one place, so that what the menu says and what the raid does cannot differ. */
import { RAID } from '../tuning.js';

export const BOSSES = { registrar: 'The Registrar', concierge: 'The Concierge', warden: 'The Tunnel Warden' };

/** How much slower and wilder everybody is about a player here. */
export const mercyOn = (map) => (RAID.MERCY[map.danger] || 1) * (RAID.THREAT[map.id] || RAID.THREAT.else)[2];

/** { contractors, guards, boss: name or null, chance: of the boss and those guards being in } for a map. */
export function threat(def) {
  const [contractors, chance] = RAID.THREAT[def.id] || RAID.THREAT.else, boss = def.posts.find((p) => p.role === 'boss');
  return { contractors, guards: def.posts.filter((p) => p.role === 'guard').length, boss: boss ? BOSSES[boss.id] : null, chance };
}
const often = (c) => (c >= 1 ? '' : c > 0.65 ? ', most raids' : c > 0.45 ? ', every other raid' : ', some raids');
/** The same in words: how many contractors, then whoever else. */
export function threatText(def) {
  const t = threat(def), men = t.guards ? `${t.guards} guards` : '';
  return [`${t.contractors} contractors`, t.boss ? `${t.boss}${men && ` and ${men}`}${often(t.chance)}` : men ? men + often(t.chance) : 'No boss'];
}
