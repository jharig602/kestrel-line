import { headsetText } from './headsets.js';
/**
 * Things that lie about as loot and can be put on. They stay what they were for a job, a station or a buyer;
 * nothing puts them on for you, since you may be carrying them home for one of those.
 * [slot, what it is good for, how much in percent, what to say, drawn as]
 */
export const foundWear = {
  'l-goggles': ['eyes', 'eyes', 30, 'less flash blindness', 'wear-fitter-goggles'],
  'l-visor': ['eyes', 'eyes', 22, 'less flash blindness', 'wear-slate-shades'],
  'supply-welding-hood': ['eyes', 'eyes', 44, 'less flash blindness', 'wear-blast-visor'],
  'l-headset': ['ears', 'ears', 10, 'of its own kind: headsets.js', 'wear-yard-monitor'],
  'l-scarf': ['face', 'face', 21, 'less heat loss', 'wear-coal-scarf'],
  'l-mittens': ['hands', 'warm', 8, 'less heat loss', 'wear-cable-mitts'],
  'st-boots': ['feet', 'feet', 20, 'quieter steps', 'wear-felt-patrol-boots'],
};
/** Writes it onto the items themselves, once, when they are all there. */
export function dressLoot(items) {
  for (const [id, [slot, kind, effect, says]] of Object.entries(foundWear)) {
    const d = items[id]; if (!d) throw Error('nothing to wear: ' + id);
    Object.assign(d, { slot, kind, effect, desc: slot === 'ears' ? `${d.desc} ${headsetText(id)}` : `${d.desc} ${effect}% ${says} when worn.` });
  }
}
