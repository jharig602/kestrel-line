/** What somebody has written on a paper since: server/papers.js. Nothing, for one that has never been out in a raid. */
import { h } from './dom.js';
import { mapDef } from '../../shared/world/maps/index.js';
export function writing(item, now = false) {
  const w = item.intel; if (!w) return null;
  return h('div.writing', {}, h('small', {}, `${w.hand || 'Somebody has written on it since:'}`), w.news && h('p', {}, w.news), w.story && h('p', {}, w.story), !now && h('small', {}, `Found at ${mapDef(w.map)?.name || 'the Line'}. Old news now.`));
}
