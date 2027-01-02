/**
 * How to do one step of a job, in plain words: where to go, what to open or press, and when it counts. The letters set the
 * scene; this is the line under each step on the Tasks page. It says what server/errands.js and server/quests.js really ask
 * for, so change both together. test/directions.mjs reads every one of them.
 */
import { FINDS, KEYS } from './fieldwork.js';
import { EVIDENCE, BOSS_FILES } from './evidence.js';
import { WHERE_FOUND } from './whereFound.js';
import { BOSSES, patrol } from './threat.js';
import { FIELD } from '../tuning.js';
import { itemDef } from '../items/registry.js';
import { mapDef } from '../world/maps/index.js';
import { objectivePlace } from '../world/floors.js';

const BOX = { toolbox: 'toolboxes', crate: 'crates', locker: 'lockers', cabinet: 'filing cabinets', safe: 'safes', ammobox: 'ammo boxes', medbox: 'medical boxes', ground: 'lying on the floor', furniture: 'kitchen and room furniture' };
const ONE = { toolbox: 'toolbox', crate: 'crate', locker: 'locker', cabinet: 'filing cabinet', medbox: 'medical box', safe: 'safe', ammobox: 'ammo box' };
const WHO = { scav: 'Weasels', contractor: 'Vipers or Hawks', guard: 'guards' };
const list = (a, and = 'or') => (a.length < 2 ? a[0] || '' : `${a.slice(0, -1).join(', ')} ${and} ${a.at(-1)}`);
const nth = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
const mid = (q) => ({ x: (q.x0 + q.x1 + 1) / 2, y: (q.y0 + q.y1 + 1) / 2 });
/** Bosses who have one on them more often than not: BOSS in server/loot.js. */
const PAPERS = { 'doc-ledger': 'The Registrar', 'doc-photo': 'The Concierge', 'doc-roll': 'The Tunnel Warden' };
/** Which part of the map something is in, as on the planning map: north is up. */
export function partOf(def, at) {
  const x = at.x / def.w, y = at.y / def.h, ns = y < 0.36 ? 'north' : y > 0.64 ? 'south' : '', ew = x < 0.36 ? 'west' : x > 0.64 ? 'east' : '';
  return ns || ew ? `the ${ns}${ns && ew ? '-' : ''}${ew} of the map` : 'the middle of the map';
}
/** Where a place is, and how to get to the right floor of it. */
export function wayTo(mapId, zoneId) {
  const def = mapDef(mapId), q = def?.zones.find((z) => z.id === zoneId); if (!q) return '';
  const at = mid(q), part = partOf(def, at), z = q.z || 0; if (!z) return `In ${part}.`;
  const over = def.zones.filter((g) => !g.z && g.id !== zoneId && at.x >= g.x0 && at.x <= g.x1 + 1 && at.y >= g.y0 && at.y <= g.y1 + 1).sort((a, b) => (a.x1 - a.x0) * (a.y1 - a.y0) - (b.x1 - b.x0) * (b.y1 - b.y0))[0];
  if (z === def.basement) return `Underground, in ${part}${over ? `, below ${over.name}` : ''}. Stairs are marked ↕ on the map.`;
  return `In ${part}. ${over ? `Go into ${over.name} and take` : 'Take'} the stairs up to floor ${z + 1}.`;
}
const where = (g) => (g.zone ? wayTo(g.map, g.zone) + ' ' : '');
const OUT = 'Then leave by an exit: it only counts if you get out alive.';

function item(g) {
  const d = itemDef(g.item), file = BOSS_FILES.find((q) => q.id === g.item), proof = [...FINDS, ...EVIDENCE].find((q) => q.id === g.item), n = g.n || 1;
  const hand = `Get out alive with ${n > 1 ? 'them' : 'it'} and hand ${n > 1 ? 'them' : 'it'} in here.`;
  if (file) return `Put down ${BOSSES[file.boss]} at ${mapDef(g.map || { registrar: 'checkpoint', concierge: 'resort', warden: 'tunnels' }[file.boss]).name} and search the body. ${hand}`;
  if (proof) {
    const key = proof.lock && KEYS.find((k) => k.id === proof.lock), name = objectivePlace(mapDef(proof.map), proof.zone);
    return `${key ? `First find the key in ${objectivePlace(mapDef(key.map || proof.map), key.zone)}. ${wayTo(key.map || proof.map, key.zone)} Then go to ${name}. ` : `It is in ${name} at ${mapDef(proof.map).name}. `}${wayTo(proof.map, proof.zone)} Open the marked ${ONE[proof.kind] || 'box'}. ${g.trap ? 'Taking it alerts whoever is nearest, so be ready to leave. ' : ''}${hand}`;
  }
  if (d.type === 'tags' || g.item === 'l-tags' || g.item === 'l-scav-tags') return `Put down ${n > 1 ? n + ' ' : 'a '}${g.item === 'l-scav-tags' ? 'Weasel' : 'Viper'}${n > 1 ? 's' : ''} on any map, search the bod${n > 1 ? 'ies' : 'y'} and take the tag${n > 1 ? 's' : ''}. ${hand}`;
  const w = WHERE_FOUND[g.item + (g.map ? '@' + g.map : '')] || WHERE_FOUND[g.item]; if (!w) return `Find it in a raid. ${hand}`;
  const boxes = list(w[2].filter((k) => k !== 'ground').map((k) => BOX[k])), floor = w[2].includes('ground') ? (boxes ? ', and lying about in rooms' : 'lying about in rooms') : '';
  // Keepsakes are as likely on one map as on another, and never likely.
  if (g.item.startsWith('st-')) return `Rare, and it can be on any map. Best places: ${boxes}. ${hand}`;
  return `${g.map ? `At ${mapDef(g.map).name}, look in` : `Any map will do. ${mapDef(w[0]).name} is a good one. Look in`} ${boxes}${floor}. ${PAPERS[g.item] ? PAPERS[g.item] + ' often carries one too. ' : ''}${hand} One you bought does not count.`;
}
function boss(g) {
  const def = mapDef(g.map), ids = g.boss ? [g.boss] : patrol(def).filter((p) => p.role === 'boss').map((p) => p.id), near = list((def.haunts || []).map((q) => q.name));
  const place = near ? `Look around ${near}.` : 'They keep to the woods, so listen and look for a group that stays together.';
  return `${g.boss ? '' : `Right now that is ${list(ids.map((id) => BOSSES[id]), 'and')}. `}${place} Not in every raid: the deploy page says how often. Expect guards. A kill by a squadmate near the body counts too.`;
}

/** `q` is the job, `g` the step. */
export function directions(g) {
  const n = g.n || 1, at = g.map ? mapDef(g.map).name : '', here = g.map ? `At ${at}.` : 'On any map.';
  switch (g.do) {
    case 'give': return item(g);
    case 'visit': return `${where(g)}Walk in, then leave by an exit: it only counts if you get out alive.`;
    case 'search': return g.zone ? `${where(g)}Open any box or piece of furniture in there and look through it.` : `${here} Open ${n} different boxes, lockers, cabinets or safes and look through them. Several raids add up.`;
    case 'cut': return `${where(g)}Find the panel with the lightning bolt on the wall and switch the power off. If it is already off, switch it on and off again.`;
    case 'restore': return `${where(g)}Find the panel with the lightning bolt on the wall and switch the power on. If it is already on, switch it off and on again.`;
    case 'hold': return `${where(g)}Go in and stay inside for ${g.secs} seconds. You may move about, but if you step outside the count starts again.`;
    case 'use': return `${where(g)}Bring ${g.tag === 'drink' ? 'something to drink' : 'something to eat'} in your bag and have it while you are inside.`;
    case 'signal': return `${where(g)}Bring a ${itemDef(g.item).name} and throw it. It counts if you stand there or if it lands there.`;
    case 'plant': { const what = g.item ? itemDef(g.item).name : g.tag === 'gun' ? 'a spare gun' : 'something to eat'; return `${where(g)}Bring ${n > 1 ? n + ' × ' : ''}${what.replace(/^something/, n > 1 ? 'things' : 'something')} in your bag, go to the marked box and leave ${n > 1 ? 'them' : 'it'} there. You do not get ${n > 1 ? 'them' : 'it'} back. ${g.trap ? 'Somebody will hear of it, so do not hang about. ' : ''}${OUT}`; }
    case 'spy': return `${here} Keep ${n} different ${WHO[g.who]} in view for ${g.secs} seconds each, within ${FIELD.SPY} m. If you fire a shot, the one you are watching starts again.`;
    case 'ambush': return `${where(g)}Go in and stay hidden. After ${FIELD.CALL} seconds your false call goes out by itself and people come to look. Put down ${n} of them from the room or close by. If nobody answers, wait inside: it tries again.`;
    case 'hunt': return `${here} Every ${FIELD.HEARD} seconds a radio message tells you where your mark is, how far and which way. Follow it and put ${n > 1 ? 'them' : 'that one'} down. Other Vipers do not count.`;
    case 'event': return `${EVENT[g.kinds.join()] || 'Wait for the radio call, then go to the mark on your map.'} One comes in every raid while you have this job. ${OUT}`;
    case 'leave': return g.quiet ? `${here} Go in, leave by any exit, and do not fire once.` : g.within ? `${here} Leave by any exit before ${g.within} minutes have gone by.` : `${here} Have at least ${g.worth.toLocaleString('en')} mk of finds on you when you leave by any exit.`;
    case 'extract': return g.via ? `${here} Leave by the Smuggler Cut, a gap in the fence. It is on your raid map, and Vipers pay a fee there.` : `${g.map ? here : 'On any map.'} Leave alive by any open exit${n > 1 ? `, ${n} times in all` : ''}.`;
    case 'kill': {
      if (g.who === 'boss') return boss(g);
      if (g.who === 'guard' || g.who === 'detail') { const def = mapDef(g.map); return `${here} They stay close to the boss${def.haunts?.length ? `: look near ${list(def.haunts.map((q) => q.name))}` : ', who keeps to the woods'}.`; }
      return `${here} ${g.far ? `Be at least ${g.far} m away when you hit.` : g.part ? `The last hit has to be to the ${g.part}.` : 'Any gun, any distance.'} Several raids add up.`;
    }
  }
  return '';
}
const EVENT = {
  'drop,shipment': 'Wait for the radio to call a supply drop or an arms shipment. Go to the mark on your map, open the crate and take something.',
  'drop,shipment,convoy': 'Wait for the radio to call a drop, a shipment or a convoy. Go to the mark on your map, open it and take something.',
  ambush: 'When the radio warns of an ambush, go to the mark on your map. There is a weapons pack in the open with people watching it. Take something out of it.',
  hold: `When the radio calls an uplink, go to the mark on your map, start it and stay beside it until it has sent.`,
  outage: 'When the lights go out everywhere, go to the panel marked on your map and start it again.',
  convoy: 'When the radio calls a medical convoy, go to either stop marked on your map and take something from it.',
};
