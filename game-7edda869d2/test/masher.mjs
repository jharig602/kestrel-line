// Somebody who presses everything, at home and in a raid with a friend at the same boxes. After every press the items are
// counted: every round, part and coin. New things are in it as soon as they are in the registry. Run with bigger numbers to look harder.
import { newProfile, useStore, saveProfile } from '../server/profiles.js';
import * as session from '../server/session.js';
import { createRaid, joinRaid, tickRaid, raidAsk, acceptCommands } from '../server/raid.js';
import { makeItem, ITEMS, itemDef } from '../shared/items/registry.js';
import { stow, canPlace, makeInvGrid, addToGrid, everyItem, gridsIn, locate, findSpot } from '../shared/items/inventory.js';
import { fitsPart } from '../shared/items/registry.js';
import { TRADERS, bestOffer } from '../shared/data/traders.js';
import { PROJECTS } from '../shared/data/projects.js';
import { QUESTS } from '../shared/data/quests.js';
import { RECIPES } from '../shared/data/workshop.js';
import { loadOrder } from '../shared/items/feed.js';
import { makeRng } from '../shared/core/rng.js';
import { S2C } from '../shared/net/protocol.js';
import { SIM } from '../shared/tuning.js';
const files = new Map(); useStore({ read: (f) => files.get(f) ?? null, write: (f, t) => files.set(f, t) });
const ids = Object.keys(ITEMS), errs = new Map(), last = []; const note = (k, eg) => { const e = errs.get(k) || { n: 0, eg }; e.n++; errs.set(k, e); };
let crash = null; const ce = console.error; console.error = (...a) => { const e = a.find((x) => x instanceof Error); if (e) crash = e.message + ' @' + e.stack.split('\n').slice(1, 4).map((x) => x.replace(/.*kestrel\//, '').slice(0, 50)).join(' < '); }; const cl = console.log; console.log = () => {};
export function count(list) { const c = new Map(), uids = new Map(), add = (id, n) => { if (id === 'cash') id = 'CASH'; c.set(id, (c.get(id) || 0) + n); }; // loose or in a wallet, money is money
  const walk = (it, where) => { if (!it) return; if (it.uid) { if (uids.has(it.uid)) uids.set('DUP', `${it.id} ${uids.get(it.uid)} & ${where}`); uids.set(it.uid, where); }
    const d = itemDef(it.id), n = d.type === 'weapon' || d.type === 'magazine' ? 1 : it.n ?? 1; add(it.id, n);
    if ((d.type === 'weapon' || d.type === 'magazine') && it.mag > 0) for (const [id, k] of loadOrder(it)) add(id, k);
    if (it.magazine) walk({ ...it.magazine, n: 1, mag: 0 }, where + '>mag'); for (const m of Object.values(it.mods || {})) if (m) walk(m, where + '>mod');
    for (const e of it.pack?.items || []) walk(e.item, where + '>pack'); for (const k of it.keys || []) walk(k, where + '>key'); for (const e of it.funds || []) walk(e.item, where + '>fund'); if (it.cash) add('CASH', it.cash); };
  for (const [it, w] of list) walk(it, w); return { c, dup: uids.get('DUP') }; }
const inv = (p, w = '') => [...Object.entries(p.inv.equip).map(([k, i]) => [i, w + k]), ...['pockets', 'bag', 'secure'].flatMap((g) => (p.inv[g]?.items || []).map((e) => [e.item, w + g]))];
const neat = (g) => { if (!g) return true; const it = g.items; g.items = []; const ok = it.every((e) => canPlace(g, e.item, e.x, e.y, e.r) && g.items.push(e)); g.items = it; return ok; };
const diff = (a, b) => { const o = []; for (const k of new Set([...a.keys(), ...b.keys()])) if ((a.get(k) || 0) !== (b.get(k) || 0)) o.push([k, (b.get(k) || 0) - (a.get(k) || 0)]); return o; };
// Four times in five, something that ought to work.
function aim(m, ctx, deep, rng, p) { const at = (id) => id && locate(ctx, id), grids = [...gridsIn(ctx)];
  if (m.op === 'move') { const it = deep.find((i) => i.uid === m.uid); if (it && rng.chance(.7)) { const [c, g] = rng.pick(grids), spot = g && findSpot(g, it); if (spot) m.to = { c, ...spot }; } if (rng.chance(.6)) m.n = undefined; }
  if (m.op === 'fit' || m.op === 'strip' || m.op === 'insert' || m.op === 'eject') { const guns = deep.filter((i) => itemDef(i.id).type === 'weapon'), g = rng.pick(guns); if (g) { m.uid = g.uid; m.slot = rng.pick(Object.keys(g.mods || {}).filter((k) => g.mods[k])) || m.slot; const part = deep.filter((i) => m.op === 'fit' ? fitsPart(g, i) : m.op === 'insert' && itemDef(i.id).type === 'magazine' && itemDef(g.id).magId === i.id); if (part.length) m.part = rng.pick(part).uid; } }
  if (m.op === 'load' || m.op === 'topUp') { const q = rng.pick(deep.filter((i) => ['magazine', 'weapon'].includes(itemDef(i.id).type))); if (q) { m.uid = q.uid; const cal = itemDef(q.id).calibre || itemDef(itemDef(q.id).gunId || q.id)?.calibre, am = deep.filter((i) => itemDef(i.id).type === 'ammo' && (!cal || itemDef(i.id).calibre === cal)); if (am.length) m.ammo = rng.pick(am).id; } }
  const kindOf = { heal: ['med'], eat: ['food', 'drink'], deployTool: ['utility'], drone: ['drone'], throw: ['grenade'] }[m.op]; if (kindOf) { const q = rng.pick(deep.filter((i) => kindOf.includes(itemDef(i.id).type) || m.op === 'eat' && itemDef(i.id).eat || m.op === 'throw' && i.id.startsWith('g-') || m.op === 'heal' && i.id.startsWith('med-'))); if (q) { m.uid = q.uid; if (m.op === 'throw') m.kind = q.id.slice(2); } } return m; }
const JUNK = [null, undefined, -1, 0, 1.5, 1e9, NaN, '', 'x', {}, [], true, '__proto__'];

// ---- at home
const KEEP = ['move', 'quick', 'topUp', 'load', 'unload', 'insert', 'eject', 'fit', 'strip', 'sort', 'dump', 'saveKit', 'applyKit', 'saveBuild', 'collect', 'mailRead'];
const HOME = [...KEEP, ...KEEP, 'move', 'move', 'move', 'quick', 'buy', 'buyBack', 'sell', 'sellBest', 'exchange', 'haul', 'sellMail', 'fitMail', 'repair', 'insure', 'craft', 'reclaim', 'upgrade', 'addParts', 'coins', 'heal', 'eat', 'patch', 'accept', 'give', 'finish', 'fleaList', 'fleaBuy', 'cleanGun', 'workout', 'clothes', 'wear'];
const [H, Q] = [Number(process.argv[2] || 14), Number(process.argv[3] || 30)]; let done = 0, ok = 0; const okBy = {}, fine = {};
for (let seed = 1; seed <= H; seed++) { const rng = makeRng(seed * 104729), p = newProfile('Masher'); p.money = 5e6; p.xp = 9e5; for (const t of Object.values(p.traders)) { t.rep = 50; t.spent = 1e7; }
  for (let i = 0; i < 70; i++) { const id = rng.pick(ids), o = itemDef(id).stack > 1 ? { n: rng.int(1, itemDef(id).stack) } : {}; stow({ inv: p.inv, stash: p.stash }, makeItem(id, { fir: rng.chance(.5), ...o }), ['stash', 'bag', 'pockets']); }
  saveProfile(p); const out = [], conn = { send(m) { out.push(m); }, close() {}, local: true }; session.hello(conn, { token: p.id, name: 'M' }); const q = conn.profile, handler = session.ask || session.request; const trail = [];
  const everything = () => [...inv(q), ...q.stash.items.map((e) => [e.item, 'stash']), ...q.returns.flatMap((r) => r.items.map((i) => [i, 'returns'])), ...q.haul.map((i) => [i, 'haul']), ...q.fleaOffers.map((o) => [o.item, 'flea'])];
  let was = count(everything()), money = q.money;
  for (let k = 0; k < 400; k++) { const all = everything().map(([i]) => i).filter(Boolean), deep = [...everyItem({ inv: q.inv, stash: q.stash })], one = rng.pick(deep), two = rng.pick(deep), op = rng.pick(HOME);
    const packs = deep.filter((i) => i.pack).map((i) => 'pack:' + i.uid), c = rng.pick(['stash', 'bag', 'pockets', 'secure', ...packs.slice(0, 6), 'primary', 'secondary', 'sidearm', 'helmet', 'body', 'backpack', 'ears', 'face', 'eyes', 'hands', 'feet']);
    const m = { op, uid: one?.uid, part: rng.pick(deep.filter((i) => ['magazine', 'mod'].includes(itemDef(i.id).type)))?.uid ?? two?.uid, to: { c, x: rng.int(0, 9), y: rng.int(0, 12), r: rng.int(0, 1), slot: c }, n: rng.chance(.5) ? rng.int(1, 20) : undefined, id: rng.pick([one?.id, rng.pick(ids), 'shelves', 'bench', 'medbay', 'crew']), from: rng.pick(Object.keys(q.traders)), slot: rng.pick(['optic', 'muzzle', 'grip', 'laser', 'light', 'stock', 'magazine', 'foregrip', 'under']), ammo: rng.pick(deep.filter((i) => itemDef(i.id).type === 'ammo'))?.id, goal: 0, price: rng.int(1, 99999), kit: rng.chance(.5), day: undefined, name: 'a', index: rng.int(0, 2) };
    const t = rng.pick(TRADERS); if (op === 'buy') { m.from = t.id; m.id = rng.pick(rng.pick(t.stock).slice(1)); } if (op === 'sell') m.to = m.from; if (op === 'sellBest' && one) { m.quoted = bestOffer(q, one)?.price; } if (op === 'buyBack' && q.buyback.length) { const b = rng.pick(q.buyback); m.id = b.id; m.quoted = b.price; }
    if (op === 'craft') m.id = rng.pick(RECIPES).id; if (op === 'upgrade' || op === 'addParts') m.id = rng.pick(PROJECTS).id; if (['accept', 'give', 'finish'].includes(op)) { const open = Object.entries(q.quests).filter(([, s]) => s.s === 'active').map(([id]) => id); m.id = op !== 'accept' && open.length ? rng.pick(open) : rng.pick(QUESTS).id; m.goal = rng.int(0, 3); }
    if (['collect', 'haul', 'sellMail', 'fitMail'].includes(op)) { const w = [...q.returns.flatMap((r) => r.items), ...q.haul].map((i) => i.uid); m.uid = rng.pick(w); m.ids = w.slice(0, rng.int(1, 5)); m.action = op === 'sellMail' ? 'sell' : rng.pick(['take', 'keep', 'fit', 'collect']); } if (op === 'reclaim') m.uid = rng.pick(deep.filter((i) => itemDef(i.id).exchange))?.uid;
    if (rng.chance(.8)) aim(m, { inv: q.inv, stash: q.stash }, deep, rng); if (rng.chance(.06)) m[rng.pick(['uid', 'part', 'to', 'n', 'id', 'slot', 'from'])] = rng.pick(JUNK);
    crash = null; let err; out.length = 0; try { handler(conn, m); err = out.find((x) => x.t === S2C.ANSWER); if (err && !err.err) fine[op] = (fine[op] || 0) + 1; } catch (e) { crash = 'THROWN ' + e.message + ' @' + e.stack.split('\n').slice(1, 4).map((x) => x.replace(/.*kestrel\//, '').slice(0, 50)).join(' < '); }
    done++; trail.push(op); const eg = `seed ${seed} step ${k} ${JSON.stringify(m).slice(0, 260)}`; if (crash) note('HOME CRASH ' + op + ' ' + crash, eg);
    const now = count(everything()), d = diff(was.c, now.c); if (d.length) okBy[op] = (okBy[op] || 0) + 1; if (now.dup && !was.dup) note('HOME DUP ' + op + ' ' + now.dup.replace(/^\S+ /, ''), eg);
    if (KEEP.includes(op) && d.length) note(`HOME ${op} changed the count`, JSON.stringify(d).slice(0, 120) + ' ' + eg); if (!Number.isFinite(q.money) || q.money < 0 || !Number.isInteger(q.money)) note('MONEY ' + op, eg + q.money);
    if (KEEP.includes(op) && q.money !== money) note(`HOME ${op} changed money`, eg); for (const [n, g] of [['stash', q.stash], ['bag', q.inv.bag], ['pockets', q.inv.pockets], ['secure', q.inv.secure]]) if (!neat(g)) { note(`HOME ${op} left ${n} untidy`, eg); k = 1e9; break; }
    was = now; money = q.money; }
  session.goodbye(conn); }
cl(`${done} at home, said yes to:`, JSON.stringify(fine));
// ---- in a raid, two people at the same boxes
const RAID = ['move', 'move', 'move', 'take', 'take', 'takeAll', 'drop', 'search', 'search', 'close', 'cancel', 'heal', 'eat', 'load', 'unload', 'insert', 'eject', 'fit', 'strip', 'switch', 'mode', 'throw', 'deployTool', 'fieldWork', 'cleanField', 'reserve', 'passSupply', 'drone', 'help', 'operate', 'mark'];
const USES = new Set(['heal', 'eat', 'throw', 'deployTool', 'fieldWork', 'cleanField', 'reserve', 'drone', 'help']); const yes = {}; let did = 0;
for (let seed = 1; seed <= Q; seed++) { const rng = makeRng(seed * 7907), raid = createRaid('checkpoint', seed, { populate: false }); raid.nextWave = 1e9; const ps = [1, 2].map((id) => joinRaid(raid, { id, rtt: 0, send() {}, close() {} }, 'P' + id, { inv: newProfile('x').inv, squad: 'S' }));
  for (const p of ps) { Object.assign(p.actor, { x: ps[0].actor.x, y: ps[0].actor.y, z: ps[0].actor.z }); p.actor.food = p.actor.water = 40; for (let i = 0; i < 12; i++) stow({ inv: p.inv }, makeItem(rng.pick(ids)), ['bag', 'pockets', 'secure']); }
  const a0 = ps[0].actor; for (let b = 0; b < 3; b++) { const box = { x: a0.x, y: a0.y, z: a0.z, id: 'b' + b, grid: makeInvGrid(9, 9), name: 'Box', kind: 'crate', seenBy: new Set(ps.map((p) => p.actor.id)) }; for (let i = 0; i < 14; i++) addToGrid(box.grid, makeItem(rng.pick(ids))); raid.containers.set(box.id, box); }
  for (const c of [...raid.containers.values()]) if (!String(c.id).startsWith('b')) raid.containers.delete(c.id);
  const everything = () => [...ps.flatMap((p, i) => inv(p, 'P' + i)), ...ps.filter((p) => p.drone).map((p) => [p.drone.item, 'in the air']), ...[...raid.containers.values()].flatMap((c) => (c.grid?.items || []).map((e) => [e.item, 'box'])), ...[...raid.ground.values()].flatMap((g) => g.item ? [[g.item, 'ground']] : g.grid?.items ? g.grid.items.map((e) => [e.item, 'corpse']) : [])];
  let was = count(everything());
  for (let k = 0; k < 350; k++) { const p = rng.pick(ps); if (p.over || !p.actor.alive) break; const op = rng.pick(RAID), box = p.open !== null && (raid.containers.get(p.open) || raid.ground.get(p.open)), ctx = { inv: p.inv, loot: box?.grid }, deep = [...everyItem(ctx)], one = rng.pick(deep), two = rng.pick(deep), near = [...raid.containers.keys(), ...raid.ground.keys()];
    const packs = deep.filter((i) => i.pack).map((i) => 'pack:' + i.uid), c = rng.pick(['loot', 'bag', 'pockets', 'secure', ...packs.slice(0, 5), 'primary', 'secondary', 'sidearm', 'helmet', 'body', 'backpack', 'ears', 'face', 'eyes', 'hands', 'feet']);
    const m = { op, uid: one?.uid, part: rng.pick(deep.filter((i) => ['magazine', 'mod'].includes(itemDef(i.id).type)))?.uid ?? two?.uid, to: { c, x: rng.int(0, 8), y: rng.int(0, 8), r: rng.int(0, 1), slot: c }, n: rng.chance(.5) ? rng.int(1, 20) : undefined, id: ['search', 'reserve'].includes(op) ? rng.pick(near) : op === 'help' || op === 'passSupply' ? rng.pick(ps).actor.id : one?.id, slot: op === 'switch' ? rng.pick(['primary', 'secondary', 'sidearm']) : rng.pick(['optic', 'muzzle', 'grip', 'laser', 'light', 'stock', 'magazine']), ammo: rng.pick(deep.filter((i) => itemDef(i.id).type === 'ammo'))?.id, kind: rng.pick(['frag', 'smoke', 'kiln', 'arc', 'lark']), angle: rng.range(-3, 3), distance: rng.range(1, 14), do: 'launch', x: a0.x, y: a0.y, z: a0.z, need: 'ammo' }; if (rng.chance(.8)) aim(m, ctx, deep, rng); if (['throw', 'deployTool', 'drone', 'switch'].includes(op) && rng.chance(.8)) { raidAsk(raid, p.conn, { op: 'close' }); p.actor.throwReady = 0; }
    if (rng.chance(.06)) m[rng.pick(['uid', 'part', 'to', 'n', 'id', 'slot', 'kind', 'angle'])] = rng.pick(JUNK); const eg = `seed ${seed} step ${k} ${JSON.stringify(m).slice(0, 260)}`; let where = op;
    const check = (label, spend) => { const now = count(everything()), d = diff(was.c, now.c), bad = d.filter(([, n]) => (spend ? n > 0 : n !== 0)); if (now.dup && !was.dup) note('RAID DUP ' + label + ' ' + now.dup.replace(/^\S+ /, ''), eg); if (bad.length) note(`RAID ${label} changed the count`, JSON.stringify(bad).slice(0, 140) + ' ' + eg);
      for (const [i, q] of ps.entries()) for (const g of ['bag', 'pockets', 'secure']) if (!neat(q.inv[g])) note(`RAID ${label} left ${g} untidy`, eg); for (const b of raid.containers.values()) if (!neat(b.grid)) note(`RAID ${label} left a box untidy`, eg); was = now; };
    crash = null; try { const e = raidAsk(raid, p.conn, m); did++; if (!e) yes[op] = (yes[op] || 0) + 1; } catch (e) { crash = e.message + ' @' + e.stack.split('\n').slice(1, 4).map((x) => x.replace(/.*kestrel\//, '').slice(0, 50)).join(' < '); } if (crash) note('RAID CRASH ' + op + ' ' + crash, eg); check(op, USES.has(op));
    const acting = ps.map((q) => q.action?.kind || '').join('/'); for (const q of ps) { for (const w of Object.values(q.actor.health.parts)) Object.assign(w, { hp: Math.max(w.hp, 20) }); q.actor.alive = true; }
    for (let i = rng.int(0, 45); i--;) { crash = null; try { tickRaid(raid); } catch (e) { crash = e.message + ' @' + e.stack.split('\n').slice(1, 4).map((x) => x.replace(/.*kestrel\//, '').slice(0, 50)).join(' < '); } if (ps.some((q) => q.over)) break; if (crash) { note('TICK CRASH during ' + acting + ' ' + crash, eg); break; } } if (ps.some((q) => q.over || q.actor.health.down)) break; check('while ' + acting, true); } }
cl(`${did} in raids, said yes to:`, JSON.stringify(yes)); const tried = Object.values(fine).reduce((a, b) => a + b, 0) + Object.values(yes).reduce((a, b) => a + b, 0);
// It has to notice, or it proves nothing.
const twin = makeItem('l-water'); if (!count([[twin, 'a'], [structuredClone(twin), 'b']]).dup || !diff(count([[twin, 'a']]).c, count([]).c).length) note('BLIND', 'the count sees neither a copy nor a loss');
for (const op of ['move', 'quick', 'fit', 'insert', 'eject', 'buy', 'sell']) if (!fine[op]) note('NEVER ' + op, 'at home'); for (const op of ['move', 'take', 'drop', 'fit', 'insert', 'eat', 'heal']) if (!yes[op]) note('NEVER ' + op, 'in a raid');
for (const [k, e] of [...errs].sort((a, b) => b[1].n - a[1].n).slice(0, 20)) cl(e.n, k.slice(0, 260), '\n     ', e.eg.slice(0, 330));
cl(errs.size ? `${errs.size} kinds of trouble.` : `Masher: ${tried} things done by somebody pressing everything, and not an item made, lost or out of place.`); process.exit(errs.size ? 1 : 0);
