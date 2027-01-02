/**
 * Tracks (Ty's idea): what somebody leaves on the ground stays there for a while, for anybody to read. Footprints in snow, deeper under a heavy pack; blood until the wound
 * is dressed, which bleedOn in ai/pursuit.js has always left for enemies. Falling snow fills them in, a blizzard in under a minute.
 *
 * raid.filled is how much has come down on them since the raid began: a mark is gone when it has grown by one. Nobody is told whose a track is, and a player gets one only
 * when they can see the ground it is on. Enemies go by prints as they go by blood, only while they are already after somebody, and only by prints worth the name: see `reads`.
 */
import { SIM, TRACKS } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { STANCE } from '../shared/sim/actor.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { climateAfter } from '../shared/world/year.js';
import { SURFACES } from '../shared/world/floors.js';
import { air, outdoors } from './ai/murk.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), now = (raid) => raid.world.tick * SIM.DT;
/** Roads are ploughed, and nothing shows on them: a way to lose whoever is behind you. */
const snowy = (raid, a) => { const f = raid.map.floors[a.z]; return (raid.cover || 0) > TRACKS.COVER && !a.z && outdoors(raid.map, a) && ['snow', 'rock'].includes(SURFACES[f.surface?.[Math.floor(a.y) * f.w + Math.floor(a.x)]]); };
/** 0 to 1: how deep one goes in. */
export const depth = (a, kg) => Math.max(0.1, Math.min(1, 0.16 + Math.max(0, kg - 8) / 50 + (a.sprinting ? 0.14 : 0) - (a.stance === STANCE.CROUCH ? 0.14 : 0)));
export const faded = (raid, d) => Math.min(1, Math.max(0, d.sheltered ? (now(raid)-d.at)/TRACKS.LASTS : (raid.filled || 0) - (d.filled ?? 0)));
/** Would an enemy who is looking for somebody make something of this one? */
export const reads = (raid, d) => d.deep * (1 - faded(raid, d)) >= TRACKS.READ;

/** Every tick, for everybody. `kg` is what they carry. */
export function treadOn(raid, p, kg) {
  const a = p.actor; if (!a.alive || a.stance === STANCE.PRONE || a.health.down) return;
  const last = p.trod; if (last && last.z === a.z && gap(last, a) < TRACKS.EVERY) return;
  const dir = last && last.z === a.z ? Math.atan2(a.y - last.y, a.x - last.x) : a.aim || 0; p.trod = { x: a.x, y: a.y, z: a.z };
  if (!last || !snowy(raid, a)) return;
  const list = (raid.prints ||= []); list.push({ x: a.x, y: a.y, z: a.z, dir, deep: depth(a, kg), at: now(raid), filled: raid.filled || 0, who: a.id, squad: p.conn ? null : p.squad });
  if (list.length > TRACKS.KEEP) list.splice(0, list.length - TRACKS.KEEP);
}

export function fillRate({cover,falling=0,wind=0}) {
  const drift=cover>TRACKS.COVER ? Math.min(1, Math.max(0,(wind-TRACKS.WIND_START)/(TRACKS.WIND_FULL-TRACKS.WIND_START))) : 0;
  return 1/TRACKS.LASTS + falling/TRACKS.BURIED + drift/TRACKS.DRIFT;
}

/** Twice a second: what the sky does to them, and who sees which. */
export function stepTracks(raid) {
  const dt = 0.5, t = now(raid);
  if (raid.startDay != null && raid.map.light !== 'dark' && (raid.coverAt ?? -99) <= t - 5) {
    raid.coverAt = t; air(raid); raid.cover = climateAfter(raid.mapId, raid.startDay, raid.startMinute, t).snow; const sky=raid.murk?.look(t,raid.squallEnd);
    raid.falling=sky?.snow||0; raid.wind=sky?.wind||0;
  }
  const rate = fillRate(raid); raid.filled = (raid.filled || 0) + rate * dt;
  for (const k of ['prints', 'blood']) { const list = raid[k]; if (!list) continue; let n=0; for (const d of list) if(faded(raid,d)<1) list[n++]=d; list.length=n; }
  for (const p of raid.players.values()) {
    if (p.over || p.awayAt || !p.actor.alive) continue;
    const a = p.actor, known = (p.tracks ||= new WeakSet()), out = [];
    for (const [kind, list] of [['step', raid.prints], ['blood', raid.blood]]) for (let i = (list?.length || 0) - 1; i >= 0 && out.length < TRACKS.SEND; i--) {
      const d = list[i]; if (d.who === a.id || d.z !== a.z || gap(d, a) > TRACKS.SIGHT || known.has(d) || visibilityOf(raid.map, a, d) !== SEEN.SEEN) continue;
      known.add(d); out.push([kind === 'blood' ? 1 : 0, Math.round(d.x * 100) / 100, Math.round(d.y * 100) / 100, d.z, Math.round((d.dir || 0) * 100) / 100, Math.round((d.deep ?? 0.5) * 100) / 100, Math.round(faded(raid, d) * 100) / 100, d.sheltered ? 1/TRACKS.LASTS : 0]);
    }
    if (out.length || (p.trackRate!=null && p.trackRate!==rate)) { p.trackRate=rate; p.conn.send({ t: S2C.NOTE, soft: true, tracks: out, fill: rate }); }
  }
}
