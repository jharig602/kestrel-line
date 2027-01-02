/**
 * One more stop (Ty's idea): somebody is nearly at their way out, and the radio sometimes has an offer. Stay near the exit for STOP.HOLD seconds and a lorry comes that
 * takes what they found at double. Everybody else hears it too, and some of those out there come. Nobody has to: the circle works all the time as it always does.
 *
 * Each side is asked at most once a raid, and there is one lorry at a time. raid.stop = { side, exit, x, y, z, name, due, away, until }.
 */
import { SIM, STOP } from '../shared/tuning.js';
import { makeRng } from '../shared/core/rng.js';
import { exitState } from '../shared/world/exfils.js';
import { closeIn } from './ai/brain.js';

const near = (a, e, r) => (a.z || 0) === (e.z || 0) && Math.hypot(a.x - e.x, a.y - e.y) <= r;
const there = (p) => !p.over && !p.awayAt && p.actor.alive;
/** Is there an offer for somebody who has just come this close to a way out? */
function offer(raid, t, left, say) {
  if (raid.stop || left < STOP.LEFT || !raid.nextWave) return;
  const asked = (raid.stopAsked ||= new Set());
  for (const p of raid.players.values()) {
    if (!there(p) || p.actor.health.down || asked.has(p.side) || (raid.world.tick - p.startTick) * SIM.DT < STOP.FROM) continue;
    const e = p.exits.find((q) => near(p.actor, q, STOP.NEAR) && !exitState(q, t, p.role, p.perks?.money ?? Infinity).blocked); if (!e) continue;
    asked.add(p.side); if (!makeRng(raid.seed ^ 0x51c6e3 ^ asked.size * 7919).chance(STOP.CHANCE)) continue;
    raid.stop = { side: p.side, exit: e.id, x: e.x, y: e.y, z: e.z || 0, name: e.name, due: t + STOP.HOLD, away: 0, until: 0 };
    closeIn(raid, raid.stop, STOP.TEAMS);
    for (const q of raid.players.values()) if (!q.over) say(q, q.side === p.side ? `Radio: stay near ${e.name} for ${STOP.HOLD} seconds and a lorry takes your finds at double. Everybody heard that` : `Open channel: a lorry is on its way to ${e.name}. Somebody is waiting for it`, q.side === p.side);
    return;
  }
}
/** Twice a second. */
export function stepStop(raid, t, say) {
  const s = raid.stop, left = raid.world.ticksLeft * SIM.DT;
  if (!s) return offer(raid, t, left, say);
  if (s.gone) return;
  const mine = [...raid.players.values()].filter((p) => p.side === s.side && there(p)), tell = (text, good) => { for (const p of mine) say(p, text, good); };
  if (s.until) { if (t > s.until) { s.gone = true; tell(`The lorry has left ${s.name}`); } return; }
  s.away = mine.some((p) => !p.actor.health.down && near(p.actor, s, STOP.NEAR)) ? 0 : s.away + 0.5;
  if (s.away > STOP.AWAY || !mine.length) { s.gone = true; tell('Nobody was waiting. The lorry turned round'); return; }
  if (t >= s.due) { s.until = t + STOP.WAITS; tell(`The lorry is at ${s.name}. Leave within ${STOP.WAITS} seconds`, true); }
}
/** What the lorry pays somebody going home now. `worth` is what they found. */
export function stopPay(raid, p, how, detail, worth) {
  const s = raid.stop; if (how !== 'extracted' || !s?.until || s.gone || s.side !== p.side || detail.via !== s.exit) return;
  const k = (raid.map.danger || 1) - 1; detail.stop = { name: s.name, money: Math.round(Math.min(STOP.MOST[k], Math.max(STOP.LEAST[k], worth))), xp: STOP.XP }; p.stats.xp += STOP.XP;
}
export const stopRow = (raid, p) => { const s = raid.stop; return !s || s.gone || s.side !== p.side ? [] : [{ id: 'stop', kind: 'event', label: 'One more stop', name: `One more stop · ${s.name}`,
  text: s.until ? 'The lorry is there. Leave now and your finds count double' : 'Stay near this exit until the lorry comes and your finds count double', at: { x: s.x, y: s.y, z: s.z }, opens: Math.round(s.due * SIM.HZ), ...(s.until ? { until: Math.round(s.until * SIM.HZ) } : {}) }]; };
