/**
 * Papers (asked for by the user): a document found in a raid has news of that raid written on it, and a little of the story. What it says is
 * true when it is read: who was seen where and with which guns, whether the boss is here, or a box worth opening. The place goes on the map
 * of whoever found it and of their squad.
 *
 * Nobody and nothing is changed by being written about. People who play are never in it, nor anybody who works for them, nor a rival.
 */
import { SIM, PAPERS } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { makeRng } from '../shared/core/rng.js';
import { zoneAt } from '../shared/world/floors.js';
import { inSector } from '../shared/world/sector.js';
import { itemDef } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { className } from '../shared/data/training.js';
import { unpacked } from '../shared/items/inventory.js';
import { HANDS, STORY } from '../shared/data/paperTrail.js';
import { BOSSES, threat } from '../shared/data/threat.js';
import { decide } from './trace.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const say = (n) => COUNT[n] || String(n);
export const isPaper = (id) => { const d = itemDef(id); return (d.type === 'doc' || d.tag === 'doc') && !id.startsWith('proof-'); };
const papers = (inv) => [...unpacked({ inv })].filter((it) => isPaper(it.id));
/** ".357 revolver", the way somebody would say it who saw it go past. */
function gunOf(a) {
  const w = a.weapon && WEAPONS[a.weapon.id]; if (!w) return null;
  const kind = /^revolver/.test(w.id) ? 'revolver' : className(w.id).toLowerCase().replace('smg', 'SMG');
  return `${w.calibre} ${kind}`;
}
const an = (s) => (/^(8|11|18|[aeiou])/i.test(s) ? 'an ' : 'a ') + s;
function armed(list) {
  const n = new Map(); for (const b of list) { const g = gunOf(b.actor); if (g) n.set(g, (n.get(g) || 0) + 1); }
  const [[g, k] = []] = [...n].sort((x, y) => y[1] - x[1]); if (!g) return '';
  // What is put in between closes with a comma of its own.
  return list.length === 1 ? ` with ${an(g)}` : k === list.length ? ` with ${g}s` : k > 1 ? `, ${say(k).toLowerCase()} of them with ${g}s,` : `, one of them with ${an(g)},`;
}
const floorOf = (map, z) => (map.floors?.[z]?.basement ? ' (below ground)' : z ? ' (upstairs)' : '');
/** One of several ways to say it: $W for who or what, $P for the place. */
const tell = (rng, ways, w, p) => rng.pick(ways).replace('$W', () => w).replace('$P', () => p).replace(/,([.,])/g, '$1');
const placeOf = (raid, a) => zoneAt(raid.map, a.x, a.y, a.z || 0) || zoneAt(raid.map, a.x, a.y, 0);
/** People of the map that may be written about, with the place each is at. */
function about(raid, p, kind) {
  return raid.bots.filter((b) => b.actor.kind === kind && b.actor.alive && !b.actor.health.down && !b.employer && !b.rival && inSector(p.actor.sector, b.actor) && gap(b.actor, p.actor) > PAPERS.FAR)
    .map((b) => ({ b, zone: placeOf(raid, b.actor) })).filter((q) => q.zone);
}

const NEWS = {
  weasels(raid, p, rng, used) {
    const by = new Map(); for (const q of about(raid, p, 'scav')) { const k = q.zone.id; if (!used.has('w/' + k)) by.set(k, [...(by.get(k) || []), q]); }
    if (!by.size) return null;
    const [k, list] = rng.pick([...by]), n = list.length, z = list[0].zone; used.add('w/' + k);
    return { ids: list.map((q) => q.b.actor.id), zone: z.id, short: `${say(n)} Weasel${n > 1 ? 's' : ''} at ${z.name}`, text: tell(rng, n > 1 ? ['$W were seen at $P.', '$W have moved into $P. They were not there yesterday.', '$W at $P. Knock first, or do not knock at all.', 'Keep away from $P tonight. $W were going through the cupboards.']
      : ['$W was seen at $P.', '$W is living at $P and talks to nobody.', '$W at $P. Jumpy. I left some bread and walked off slowly.'], `${say(n)} Weasel${n > 1 ? 's' : ''}${armed(list.map((q) => q.b))}`, z.name + floorOf(raid.map, list[0].b.actor.z)) };
  },
  team(raid, p, rng, used) {
    const by = new Map(); for (const q of about(raid, p, 'contractor')) if (!used.has('t/' + q.b.squad)) by.set(q.b.squad, [...(by.get(q.b.squad) || []), q]);
    if (!by.size) return null;
    const [squad, list] = rng.pick([...by]), n = list.length, z = list[0].zone, side = list[0].b.actor.hawk ? 'Hawk' : 'Viper'; used.add('t/' + squad);
    const who = n > 1 ? `${say(n)} ${side}s` : `A ${side}`;
    return { ids: list.map((q) => q.b.actor.id), zone: z.id, short: `${who} at ${z.name}`, text: tell(rng, ['$W went past $P. They walk as if they know the way.', '$W stopped at $P to look at a map. So they are not from here.', '$W at $P. They do not talk, they point.', 'I counted them at $P. $W, and every one of them looked up at my window.'], `${who}${armed(list.map((q) => q.b))}`, z.name) };
  },
  boss(raid, p, rng, used) {
    if (used.has('boss')) return null;
    const [q] = about(raid, p, 'boss'), here = raid.bots.some((b) => b.actor.kind === 'boss');
    if (q) { used.add('boss'); const name = BOSSES[q.b.actor.bossId]; return { ids: [q.b.actor.id], stays: true, zone: q.zone.id, short: `${name} is at ${q.zone.name}`, text: tell(rng, ['$W is here today, at $P, and has company.', 'They have put guards on $P again. That means $W.', '$W sat down to eat at $P. Nobody else was asked to sit.'], name, q.zone.name) }; }
    const id = !here && threat(raid.map).posts.find((q) => q.role === 'boss')?.id;
    if (!id || !rng.chance(PAPERS.ABSENT)) return null;
    used.add('boss'); return { short: `${BOSSES[id]} is not here today`, text: `${BOSSES[id]} did not come today. Nobody is guarding the usual rooms.` };
  },
  box(raid, p, rng, used) {
    decide(raid);
    const all = [...raid.containers.values()].filter((c) => !c.grid && c.planned && !c.stay && !c.traced && !c.locked && !used.has(c.id) && inSector(p.actor.sector, c) && gap(c, p.actor) > PAPERS.FAR);
    let best = null, worth = PAPERS.WORTH;
    for (let i = 0; i < PAPERS.LOOKS && all.length; i++) { const c = rng.pick(all), v = Math.max(0, ...c.planned.items.map((e) => itemDef(e.item.id).price * (e.item.n || 1))); if (v > worth) { best = c; worth = v; } }
    const z = best && placeOf(raid, best); if (!z) return null;
    used.add(best.id); best.traced = true;
    return { box: best.id, zone: z.id, short: `Something good left at ${z.name}`, text: tell(rng, ['Nobody has been through the $W at $P. There is something in there worth the walk.', 'I left it in the $W at $P. If I am not back by Sunday, it is yours.', 'They searched $P and never opened the $W. I was watching.', 'What we could not carry is in the $W at $P.'], best.name.toLowerCase(), z.name + floorOf(raid.map, best.z)) };
  },
};
/** What each sort of paper is most likely about, and then the others in turn. */
const FIRST = { 'doc-manifest': 'box', 'doc-ledger': 'box', 'doc-order': 'team', 'doc-tape': 'team', 'doc-photo': 'boss', 'doc-roll': 'weasels' };

/** Writes on this paper, once and for good. Returns the news, or null if there is none to tell. */
export function writeOn(raid, p, it) {
  let k = raid.seed ^ 0x2c9b17; for (const ch of String(it.uid)) k = Math.imul(k ^ ch.charCodeAt(0), 16777619);
  const rng = makeRng(k), used = raid.written ||= new Set(), first = FIRST[it.id] || rng.pick(Object.keys(NEWS));
  const order = [first, ...rng.shuffle(Object.keys(NEWS).filter((n) => n !== first))];
  let news = null; for (const n of order) { news = NEWS[n](raid, p, rng, used); if (news && !raid.papers?.some((r) => r.text === news.text)) break; news = null; }
  const all = STORY[raid.mapId] || [], left = all.filter((s) => !used.has(s)), story = all.length ? rng.pick(left.length ? left : all) : ''; used.add(story);
  it.intel = { map: raid.mapId, hand: rng.pick(HANDS[it.id] || HANDS.else), ...(news ? { news: news.text } : {}), story };
  return news;
}

/** Twice a second: has anybody got hold of a paper nobody has read? What they came in with is old news. */
export function stepPapers(raid) {
  const t = raid.world.tick * SIM.DT;
  for (const p of raid.players.values()) {
    if (p.over || !p.actor.alive) continue;
    const held = papers(p.inv);
    if (!p.papers) { p.papers = new Set(held.map((it) => it.uid)); continue; }
    for (const it of held) {
      if (p.papers.has(it.uid)) continue;
      p.papers.add(it.uid); if (it.intel) continue;
      const news = writeOn(raid, p, it); if (!news) continue;
      const row = { ...news, n: (raid.papers ||= []).length, side: p.side, at: t, paper: itemDef(it.id).name }; raid.papers.push(row);
      for (const q of raid.players.values()) if (!q.over && q.side === p.side) q.conn.send({ t: S2C.NOTE, soft: true, objective: true, text: `${row.paper}: ${news.short}${news.zone ? ' · On your map' : ''}` });
    }
  }
  for (const r of raid.papers || []) {
    if (r.gone) continue;
    const people = r.ids && raid.bots.some((b) => r.ids.includes(b.actor.id) && b.actor.alive);
    r.gone = r.box ? !!raid.containers.get(r.box)?.grid : r.ids ? !people || !r.stays && t - r.at > PAPERS.LASTS : t - r.at > PAPERS.LASTS;
  }
}
export const paperRows = (raid, p) => (raid.papers || []).filter((r) => !r.gone && r.side === p.side).map((r) => ({
  id: 'paper/' + r.n, kind: 'activity', label: 'Found paper', name: r.short, text: r.text, ...(r.zone ? { zone: r.zone } : {}) }));
