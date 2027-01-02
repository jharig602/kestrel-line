/**
 * Whole raids played the way a person plays them: from box to box, behind something as soon as there is trouble,
 * leaning out to shoot, dressing wounds out of sight, and off to an exit after four to nine minutes.
 *
 *   node tools/playtest.mjs [raids=24] [map,map] [--kit starter|good|late] [--root path/to/another/copy] [--aim 0.03] [--first 1] [--heads 0.2] [--hour 12] [--level 8] [--squad 5] [--hires 2] [--set RAID.MERCY=[1,4,4,4]]
 *
 * The head is the one enemies use (server/ai/brain.js, always this copy's, whatever --root says), but it sits in a
 * player's seat: orders go in as a player's do, healing, searching and loading are asked for like yours and take as
 * long, rounds run out, and enemies treat it as a player. HUMAN is its hands.
 *
 * --squad puts that many of them in together, each with a Kick Start: they keep near whoever is in front, tell each other
 * what they see, get each other up, and go home together. --hires gives the first one people who work for them
 * (server/ai/hires.js), each with a Kick Start. `out` is then the share of people who got out, `all out` of raids nobody was lost in.
 *
 * The second table is about the fights: how long they go on, from the first round either way to the last with no more than 15 s
 * between; how long an enemy lasts once hit; and how many of those who were hit got behind something, and dressed a wound, first.
 *
 * The third is about contractors only: a lull of up to 30 s, to dress a wound or change places, is still the same fight.
 *
 * --loot 1: they take things, one click every 0.4 s, the best for its size first and up to six a box, from bodies too,
 * and close it as soon as they are done. Without it they stand at each box for 14 seconds and take nothing. `loot` has what it cost them.

 * --boss 1: they go after the boss, and home once that is done or lost. Fourth table: how those fights go. With --set
 *   'RAID.THREAT.checkpoint=[[6,8],1,3.4]' the boss is always in. --gun gives them another gun, --ammo what it is loaded with.
 *
 * --flow DIR: they go where a job sends them, or to the best boxes, and stay about a quarter of an hour, instead of from box to
 *   box; and where everybody walks, fights, dies and gets stuck goes in DIR, a file a raid. Read by tools/flow.mjs.
 *
 * --role scav: in borrowed clothes, with whatever came in them, and the locals are no enemies until somebody makes them so.
 * `harm` in the output: what hit you, from how far, what it did, and what your hands were doing.
 *
 * It was set by the raid log of a real player on game-5a76b0e227 and the builds before it: six raids as a contractor,
 * five out alive, 3 kills and 14 boxes each, eight minutes, 37% of rounds on target. See PROGRESS.md for how near it comes.
 */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2), flag = (n, or = null) => { const i = args.indexOf(n); return i < 0 ? or : args.splice(i, 2)[1]; };
// KESTREL_DAY=20 plays them in January's snow; midsummer otherwise.
const DAY = Number(process.env.KESTREL_DAY ?? 172);
const sets = []; for (let i; (i = args.indexOf('--set')) >= 0;) sets.push(args.splice(i, 2)[1]);
const here = fileURLToPath(new URL('../', import.meta.url)), root = resolve(flag('--root', here)), kit = flag('--kit', 'good'), LOOT = Number(flag('--loot', 0)), role = flag('--role', 'pmc'), ammo = flag('--ammo', null), asLevel = Number(flag('--level', kit === 'late' ? 12 : kit === 'starter' ? 1 : 8)), aim = flag('--aim'), HEADS = Number(flag('--heads', 0.2)), hour = Number(flag('--hour', 12)), one = flag('--one'), from = Number(flag('--from', 1)), step = Number(flag('--step', 1)), size = Number(flag('--squad', 1)), hands = Number(flag('--hires', 0)), HUNT = flag('--boss'), GUN = flag('--gun', 'carbine-switch'), RIG = flag('--rig'), first = Number(flag('--first', 1));
const FLOW = flag('--flow', null), raids = Number(args[0]) || 24;
const load = (at) => (p) => import(pathToFileURL(resolve(at, p))), im = load(root), own = load(here);
const mean = (a) => a.reduce((n, x) => n + x, 0) / (a.length || 1), pc = (n, of) => (of ? `${Math.round(100 * n / of)}%` : '-');

if (!one) {
  const { mapIds } = await im('shared/world/maps/index.js'), maps = args[1] ? args[1].split(',') : mapIds(), PARTS = maps.length > 1 ? 3 : 6;
  const jobs = maps.flatMap((map) => Array.from({ length: PARTS }, (_, k) => [map, k])), got = Object.fromEntries(maps.map((m) => [m, []]));
  const work = async () => {
    for (let j; (j = jobs.shift());) await new Promise((done) => {
      const p = spawn(process.execPath, [fileURLToPath(import.meta.url), String(raids), '--one', j[0], '--from', String(j[1] + first), '--step', String(PARTS), '--first', String(first), '--root', root, '--kit', kit, '--squad', String(size), '--hires', String(hands), '--hour', String(hour), '--level', String(asLevel), '--loot', String(LOOT), '--role', role, ...(ammo ? ['--ammo', ammo] : []), '--heads', String(HEADS), ...(HUNT ? ['--boss', HUNT] : []), ...(FLOW ? ['--flow', resolve(FLOW)] : []), '--gun', GUN, ...(RIG ? ['--rig', RIG] : []), ...(aim ? ['--aim', aim] : []), ...sets.flatMap((s) => ['--set', s])], { stdio: ['ignore', 'pipe', 'inherit'] });
      let out = ''; p.stdout.on('data', (d) => { out += d; }); p.on('close', () => { try { got[j[0]].push(...JSON.parse(out.trim().split('\n').pop())); } catch { console.error(`${j[0]} failed`); } done(); });
    });
  };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism() >> 1)) }, work));
  const row = (r) => ({ raids: r.length, out: pc(r.filter((q) => q.out).length, r.length), kills: +mean(r.map((q) => q.kills)).toFixed(1), hit: pc(r.reduce((n, q) => n + q.hits, 0), r.reduce((n, q) => n + q.shots, 0)),
    shots: Math.round(mean(r.map((q) => q.shots))), minutes: +mean(r.map((q) => q.t / 60)).toFixed(1), boxes: Math.round(mean(r.map((q) => q.boxes))), struck: +mean(r.map((q) => q.struck)).toFixed(1), ...(size + hands > 1 ? { 'all out': pc(r.filter((q) => q.all).length, r.length), 'team kills': +mean(r.map((q) => q.team)).toFixed(1), 'helped up': +mean(r.map((q) => q.falls)).toFixed(1) } : {}), ...(hands ? { 'by hires': +mean(r.map((q) => q.hired)).toFixed(1), 'hires home': pc(r.reduce((n, q) => n + q.home, 0), r.length * hands) } : {}), 'got up': +mean(r.map((q) => q.lifted || 0)).toFixed(1),
    'out, boss in': pc(r.filter((q) => q.out && q.boss).length, r.filter((q) => q.boss).length), 'out, no boss': pc(r.filter((q) => q.out && !q.boss).length, r.filter((q) => !q.boss).length), 'dead in 1 min': pc(r.filter((q) => !q.out && q.t < 60).length, r.length), 'killed by': Object.entries(r.filter((q) => !q.out).reduce((n, q) => ({ ...n, [q.by || 'other']: (n[q.by || 'other'] || 0) + 1 }), {})).map(([k, n]) => `${k} ${n}`).join(', ') });
  console.table({ ...Object.fromEntries(maps.map((m) => [m, row(got[m])])), all: row(Object.values(got).flat()) });
  const mid = (a) => { const x = a.slice().sort((p, q) => p - q); return x.length ? +x[x.length >> 1].toFixed(1) : '-'; };
  const about = (r) => { const all = r.flatMap((q) => q.fights || []), foes = r.flatMap((q) => q.foes || []), of = (k) => foes.filter((f) => f.kind === k), dead = (k) => of(k).filter((f) => f.died !== null).map((f) => f.died), share = (k, what) => pc(of(k).filter((f) => f[what]).length, of(k).length);
    return { 'fights a raid': +(all.length / (r.length || 1)).toFixed(1), 'half last over': mid(all), 'mean s': +mean(all).toFixed(1), 'fighting, min': +(all.reduce((n, x) => n + x, 0) / 60 / (r.length || 1)).toFixed(1), ...Object.fromEntries(['contractor', 'guard', 'scav'].flatMap((k) => [[`${k} dies in`, mid(dead(k))], [`${k} covers`, share(k, 'covered')], [`${k} heals`, share(k, 'healed')], [`${k} lives`, pc(of(k).filter((f) => f.died === null).length, of(k).length)]])) }; };
  console.table({ ...Object.fromEntries(maps.map((m) => [m, about(got[m])])), all: about(Object.values(got).flat()) });
  const hired = (r) => { const all = r.flatMap((q) => q.hired_ || []), s = all.map((f) => f.s).sort((x, y) => x - y), at = (k) => (s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(s.length * k))]) : '-');
    return { 'a raid': +(all.length / (r.length || 1)).toFixed(1), 'half last over s': at(0.5), 'a quarter over s': at(0.75), 'a tenth over s': at(0.9), 'over a minute': pc(s.filter((x) => x > 60).length, s.length), 'they had': +mean(all.map((f) => f.men)).toFixed(1), 'they lost': +mean(all.map((f) => f.lost)).toFixed(1), 'all of them down': pc(all.filter((f) => !f.fatal && f.lost >= f.men).length, all.length), 'you died': pc(all.filter((f) => f.fatal).length, all.length), 'raid min': +mean(r.map((q) => q.t / 60)).toFixed(1) }; };
  const landed = (r, k) => { const n = {}; for (const q of r) for (const [p, c] of Object.entries(q.wounds?.[k] || {})) n[p] = (n[p] || 0) + c; const all = Object.values(n).reduce((x, y) => x + y, 0), of = (re) => pc(Object.entries(n).reduce((x, [p, c]) => x + (re.test(p) ? c : 0), 0), all), f = r.flatMap((q) => q.felled || []).filter((q) => q.k === k), s = f.map((q) => q.s);
    return { hits: +(all / (r.length || 1)).toFixed(1), head: of(/head|neck/), trunk: of(/thorax|stomach/), arms: of(/Shoulder|Arm|Forearm|Hand/), legs: of(/Thigh|Calf|Foot/), 'shot dead': f.length, 'by the first hit': pc(s.filter((x) => x < 0.05).length, s.length), 'and unhurt till then': f.filter((q) => q.s < 0.05 && q.whole > 0.85).length, 'inside a second': pc(s.filter((x) => x < 1).length, s.length), 'half inside s': mid(s), 'mean s': +mean(s).toFixed(1), 'by the head': pc(f.filter((q) => /head|neck/.test(q.part)).length, f.length) }; };
  { const every = Object.values(got).flat(); console.log('Hits and deaths by gunfire'); console.table({ 'on you': landed(every, 'on'), 'from you': landed(every, 'by'), 'between them': landed(every, 'among') }); }
  if (HUNT) { const about = (r) => { const b = r.filter((q) => q.hunt), won = b.filter((q) => q.hunt.won), f = b.filter((q) => q.hunt.from !== null), sum = (k) => f.reduce((n, q) => n + (q.hunt.hurt[k] || 0), 0), hurt = sum('boss') + sum('guard') + sum('contractor') + sum('scav');
    return { raids: b.length, 'got to them': f.length, 'boss killed': pc(won.length, f.length), 'all lost': pc(f.filter((q) => q.hunt.lost >= q.hunt.men).length, f.length), 'people lost': +mean(f.map((q) => q.hunt.lost)).toFixed(1), 'guards killed': +mean(f.map((q) => q.hunt.guards)).toFixed(1), 'of': +mean(f.map((q) => q.hunt.posted)).toFixed(1),
      'half last over s': mid(f.map((q) => q.hunt.to - q.hunt.from)), 'harm by boss': pc(sum('boss'), hurt), 'guards': pc(sum('guard'), hurt), 'other Vipers': pc(sum('contractor'), hurt), 'locals': pc(sum('scav'), hurt), 'others joined in': pc(f.filter((q) => q.hunt.joined > 0).length, f.length), 'won without them': pc(f.filter((q) => !q.hunt.joined && q.hunt.won).length, f.filter((q) => !q.hunt.joined).length), 'won with them': pc(f.filter((q) => q.hunt.joined && q.hunt.won).length, f.filter((q) => q.hunt.joined).length), 'guns on you': +mean(f.map((q) => q.hunt.guns)).toFixed(1), 'at once': +mean(f.map((q) => q.hunt.most)).toFixed(1) }; };
    const state = {}, h = Object.values(got).flat().filter((q) => q.hunt?.from != null).map((q) => q.hunt), all = (k) => h.reduce((n, q) => n + q[k], 0); for (const q of h) for (const [k, n] of Object.entries(q.doing)) state[k] = (state[k] || 0) + n; const sum = Object.values(state).reduce((n, x) => n + x, 0);
    console.log('What the boss and guards do: ' + Object.entries(state).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + pc(n, sum)).join(', ') + '. Three within 10 m ' + pc(all('close'), all('secs')) + ' of the time, two coming at once ' + pc(all('rush'), all('secs')) + ', out of their room ' + pc(all('out') * 5, sum) + '. First of yours down after ' + mid(h.filter((q) => q.falls.length).map((q) => q.falls[0])) + ' s, first of theirs ' + mid(h.filter((q) => q.theirs.length).map((q) => q.theirs[0])) + ' s.');
    const came = h.map((q) => q.came.filter((c) => c.s < 90)), many = (n) => pc(came.filter((c) => c.length >= n).length, h.length), why = {}; for (const c of came.flat()) if (c.s > 1) why[c.k + ' ' + c.st] = (why[c.k + ' ' + c.st] || 0) + 1;
    console.log('Others within 22 m in the first minute and a half: any ' + many(1) + ', three ' + many(3) + ', five ' + many(5) + '. Vipers ' + (came.flat().filter((c) => c.k === 'contractor').length / h.length).toFixed(1) + ' (teams ' + (came.reduce((n, c) => n + new Set(c.filter((q) => q.k === 'contractor').map((q) => q.sq)).size, 0) / h.length).toFixed(1) + '; two teams or more ' + pc(came.filter((c) => new Set(c.filter((q) => q.k === 'contractor').map((q) => q.sq)).size > 1).length, h.length) + '), locals ' + (came.flat().filter((c) => c.k === 'scav').length / h.length).toFixed(1) + '. There from the start ' + (came.flat().filter((c) => c.s <= 1).length / h.length).toFixed(1) + '. Then ' + Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, n]) => k + ' ' + n).join(', '));
    console.log('Vipers and guards both on you ' + pc(all('both'), all('secs')) + ' of the time, and leaving each other alone for ' + pc(all('pact'), all('both')) + ' of that. Harm they did each other a raid: ' + Math.round(all('cross') / h.length) + ', harm to you: ' + Math.round(h.reduce((n, q) => n + Object.values(q.hurt).reduce((x, y) => x + y, 0), 0) / h.length));
    { const at = {}; for (const q of h) (at[q.where + (q.floor ? ' floor ' + (q.floor + 1) : ' ground')] ||= []).push(q); console.log('By building: ' + Object.entries(at).map(([k, l]) => `${k} ${l.length} raids, boss killed ${pc(l.filter((q) => q.won).length, l.length)}, all lost ${pc(l.filter((q) => q.lost >= q.men).length, l.length)}, guards killed ${mean(l.map((q) => q.guards)).toFixed(1)}`).join('; ')); }
    console.log('Going after the boss'); console.table({ ...Object.fromEntries(maps.map((m) => [m, about(got[m])])), ...(maps.length > 1 ? { all: about(Object.values(got).flat()) } : {}) }); }
  { const r = Object.values(got).flat().filter((q) => q.three), all = (k) => r.reduce((n, q) => n + q.three[k], 0), a = (k) => (all(k) / (r.length || 1)).toFixed(1);
    console.log(`Two sides near you ${a('near')} s a raid, both after you ${a('both')} s, and at peace with each other for ${a('pact')} s of it. Harm they did each other near you: ${a('cross')} a raid.`); }
  console.log('Fights with contractors'); console.table({ ...Object.fromEntries(maps.map((m) => [m, hired(got[m])])), all: hired(Object.values(got).flat()) });
} else {
  const R = await im('server/raid.js'), T = await im('shared/tuning.js'), V = await im('shared/sim/vision.js'), P = await im('server/profiles.js'), I = await im('shared/items/inventory.js'), G = await im('shared/items/registry.js'), W = await im('shared/items/weapons.js');
  const AN = await im('shared/sim/anatomy.js').catch(() => null); // older copies have none
  const B = await own('server/ai/brain.js'), N = await own('server/ai/nav.js'), { BTN } = await own('shared/sim/commands.js');
  const F = FLOW && await import('./flowlog.mjs');
  for (const x of sets) { const [, where, key, value] = x.match(/^([\w.]+)\.(\w+)=(.+)$/), group = where.split('.').reduce((o, k) => o?.[k], T); if (!group || !(key in group)) throw new Error(`no ${where}.${key}`); group[key] = JSON.parse(value); }
  const { SKILLS, trainingOf } = await im('shared/data/training.js'), skilled = trainingOf(Object.fromEntries(Object.entries(SKILLS).map(([k, q]) => [k, q.per * 25])));
  const HUMAN = { react: 0.3, aim: Number(aim) || 0.028, settle: 0.6, turn: 13, sight: 48, nerve: 0.3, craft: 0.85, cover: 0.9, burst: [2, 4], rest: [0.12, 0.35], wait: 6 };
  const OPENED = 'o', dt = T.SIM.DT, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), out = [];
  const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  /** What they take in. `good` is about what the player in that log wore from the third raid on, at level 8. `late` is somebody ready for the last maps: level 12, half their skills learned, the best plates and piercing rounds. */
  const late = kit === 'late', round = ammo || (late ? '545-ap' : '545-standard');
  function pack() {
    const inv = P.newProfile('x').inv, ctx = { inv }, put = (id, o) => I.stow(ctx, G.makeItem(id, o));
    if (kit !== 'starter') {
      inv.equip.body = inv.equip.helmet = inv.equip.backpack = null;
      const gun = inv.equip.primary = G.makeItem(GUN, { condition: 0.95, ammoId: round }); gun.mods.optic = G.makeItem('mod-reflex');
      for (const id of late ? [RIG || 'rig-revetment', 'helm-breaker', 'bag-line'] : ['rig-quartermaster', 'helm-signals', 'bag-day']) put(id, { condition: 0.95 });
      for (let i = late ? 3 : 2; i--;) put(gun.magazine.id, { mag: 40, ammoId: round });
    } else put(inv.equip.primary.magazine.id, { mag: 20 });
    for (const [id, n] of [[round, 60], ['med-bandage', 1], ['med-field', 1]]) put(id, { n });
    return inv;
  }

  for (let seed = from; seed < first + raids; seed += step) {
    const raid = R.createRaid(one, seed * 131, { populate: true, startMinute: hour * 60, startDay: DAY, more: (size - 1) * T.SQUAD.MORE, crew: size, level: asLevel }); R.tickRaid(raid);
    const boss = raid.bots.some((b) => b.kind === 'boss'), chief = HUNT && raid.bots.find((b) => b.kind === 'boss');
    const hunt = chief ? { floor: 0, where: chief.home.area?.id || 'post', from: null, to: 0, won: false, lost: 0, men: size + hands, guards: 0, posted: 0, hurt: {}, joined: 0, guns: 0, most: 0, doing: {}, secs: 0, close: 0, rush: 0, out: 0, falls: [], theirs: [], came: [], cross: 0, both: 0, pact: 0 } : null, joined = new Set(), guns = new Set(), posted = raid.bots.filter((b) => b.kind === 'guard'); if (hunt) hunt.posted = posted.length; const ends = new Map(); raid.onEnd = (q, r) => { ends.set(q, r); }; let t = 0;
    const heads = [], up = (h) => !h.p.over && h.p.actor.alive && !h.p.actor.health.down, front = () => heads.find(up) || heads[0];
    const head = (id) => {
    const harm = { hits: 0, stopped: 0, light: 0, heavy: 0, broken: 0, black: 0, dealt: 0, m: [], from: {}, doing: {}, bleeding: 0, healing: 0, at: null }, hands = () => (p.action ? p.action.kind : p.open !== null ? 'open' : me.target ? 'fight' : 'none');
    const look = { open: null, grid: null, tried: new Set(), n: 0, since: 0 }, cost = { open: 0, moving: 0, took: 0, stops: 0, hitOpen: 0, hitMoving: 0, diedOpen: 0, caught: 0, back: [] }; let caughtAt = null, startKg = 99;
    const c = { id, rtt: 40, send(m) { if (LOOT && m.t === OPENED) { if (look.open !== m.id) Object.assign(look, { open: m.id, tried: new Set(), n: 0, since: raid.world.tick * dt }); look.grid = structuredClone(m.grid); } }, close() {} }, p = R.joinRaid(raid, c, `you${id}`, { ...(role === 'scav' ? { role } : { inv: pack() }), ...(size > 1 ? { squad: 'us' } : {}), ...(late ? { level: 12, perks: { training: skilled } } : {}) }), a = p.actor, nav = N.navFor(raid.map), limit = FLOW ? [600, 780, 960][seed % 3] : [240, 390, 540][seed % 3], plan = FLOW && id === 1 && !chief ? F.plan(raid, p) : null, ask = (m) => R.raidAsk(raid, c, m);
    // An enemy is told apart by having a temperament. The head must not come to terms with them, nor they with it.
    const drivers = { get: (id) => { const d = raid.drivers.get(id); return d && d.skill ? { actor: d.actor } : d; } }, view = Object.create(raid, { drivers: { value: drivers }, botLoots: { value() {} }, ...(size > 1 ? { bots: { get: () => [...raid.bots, ...heads.filter((h) => h.p !== p && !h.p.over).map((h) => h.me)] } } : {}) });
    const me = B.makeBot(a, { kind: role === 'scav' ? 'scav' : 'contractor', squad: size > 1 ? 'us' : `me${a.id}`, rng: raid.rng }); me.skill = { ...HUMAN }; me.eager = true; // a person does not sit in a corner for as long as they do
    // Wounds, food and loose rounds go through the raid like anybody's, further down.
    for (const k of ['meds', 'loose', 'blind', 'volley', 'spoils', 'shoutAt']) Object.defineProperty(me, k, { get: () => (k === 'shoutAt' ? 1e9 : 0), set() {} });
    startKg = I.carriedWeight(p.inv);
    const done = new Set(), tries = new Map(); let goal = null, seq = 0, taken = 0, boxes = 0, dwell = 0, wobble = raid.rng.next() * 6, leaving = false, wasHit = -99;
    const now = () => raid.world.tick * dt, bad = () => Object.values(a.health.parts).some((q) => q.bleed || q.fractured && !q.splinted || !q.blacked && q.hp < q.max * 0.7);
    const onWay = (at) => { const path = N.findPath(nav, a, at); if (path) Object.assign(me, { path, step: 0, goal: at, state: 'walk', repath: now() + 2, stuck: 0, seen: null }); return !!path; };

    if (size > 1) { I.stow({ inv: p.inv }, G.makeItem('med-kick')); raid.refresh(p); me.reviver = true; for (const k of ['down', 'falls']) Object.defineProperty(me, k, { get: () => p[k], set() {} }); }
    const turn = () => {
      if (p.over) return;
      const first = front(), leads = first.p === p, lead = first.p.actor;
      me.fightEnds = Infinity; const T0 = now();
      // Hit: which way it came from, and by whom, is what the red arc on the screen tells you.
      if (p.fight.taken > taken) { taken = p.fight.taken; wasHit = T0; const by = raid.world.actors.get(p.fight.blows.at(-1)?.id); if (by) B.onHurt(view, me, Math.atan2(by.y - a.y, by.x - a.x), by); }
      if (a.alive && !p.over) { if (Object.values(a.health.parts).some((q) => q.bleed)) harm.bleeding += dt; if (p.action?.kind === 'heal') harm.healing += dt; harm.at = hands(); }
      if (LOOT && p.open !== null) {
        cost.open += dt; const moving = p.action?.kind === 'transfer'; if (moving) cost.moving += dt;
        if (wasHit === T0) { cost.hitOpen++; if (moving) cost.hitMoving++; }
      }
      if (caughtAt !== null && (a.weapon?.justFired || T0 - caughtAt > 8)) { if (a.weapon?.justFired) cost.back.push(+(T0 - caughtAt).toFixed(2)); caughtAt = null; }
      const had = me.target, inv = a.inv; a.inv = null; const cmd = B.driveBot(view, me); a.inv = inv;
      // Somebody turns up while the box is open. From here to the first round is what the loot cost.
      if (LOOT && p.open !== null && me.target && !had && caughtAt === null) { caughtAt = T0; cost.caught++; if (p.action?.kind === 'transfer') cost.midway = (cost.midway || 0) + 1; }
      if (a.health.down) { cmd.seq = ++seq; R.acceptCommands(raid, c, [cmd]); return; }
      // One of theirs on the ground, and in reach.
      if (size + hands > 1 && !p.action && !me.target && T0 - wasHit > 1.5 && seq % 8 === 0) for (const q of [...raid.players.values(), ...raid.bots.filter((b) => b.employer)]) if (q !== p && q.actor.alive && q.actor.health.down && gap(q.actor, a) < 1.7 && !ask({ op: 'help', id: q.actor.id })) { me.path = null; me.state = 'idle'; break; }
      const foe = me.target && raid.world.actors.get(me.target), fight = foe && foe.alive && !me.lost;
      const dashing = me.path && me.state === 'cover' && me.dash;
      if (me.target) goal = null;

      if (fight && !dashing && a.weapon) {
        // A person's aim: loose at first, better the longer they look, and nothing like the wild shooting bots do at each other.
        wobble += dt * 2.6; const d = gap(foe, a), off = HUMAN.aim * (1 + 2.6 * Math.exp(-me.onTarget / HUMAN.settle) + Math.hypot(foe.vx, foe.vy) * 0.15 + Math.hypot(a.vx, a.vy) * 0.08);
        const want = Math.atan2(foe.y - a.y, foe.x - a.x) + (Math.sin(wobble) + Math.sin(wobble * 2.7 + 1)) * 0.62 * off, turn = HUMAN.turn * dt;
        cmd.aim = a.aim + Math.max(-turn, Math.min(turn, turnTo(a.aim, want))); cmd.buttons = cmd.buttons & ~BTN.FIRE | BTN.ADS;
        // Up and down as with a mouse: on the chest, and on the head for one burst in so many once they have it steady.
        if (AN) {
          if (!me.run && !me.pause && T0 > (me.pickAt || 0)) { me.atHead = me.onTarget > 1 && d < 25 && raid.rng.chance(HEADS); me.pickAt = T0 + 0.8; }
          const parts = AN.anatomy(raid.map, foe), q = parts.find((s) => s.part === (me.atHead ? 'head' : 'thorax')), at = AN.between(q.start, q.end, 0.5);
          cmd.pitch = AN.incline(raid.map, a, ...at) + (Math.sin(wobble * 1.61) + Math.sin(wobble * 2.19 + 2)) * 0.62 * Math.min(off, 0.3 / Math.max(1, d));
        }
        me.pause = Math.max(0, (me.pause || 0) - dt);
        const auto = W.weapon(a.weapon.id).modes.includes('auto') && a.weapon.mode === 'auto', seen = me.notice.get(me.target) >= 1;
        if (seen && !me.pause && Math.abs(turnTo(a.aim, want)) < 0.05 + 0.2 / Math.max(1, d) && (auto || !me.held)) { cmd.buttons |= BTN.FIRE; me.held = true; } else me.held = false;
        if (a.weapon.justFired) { me.run = (me.run || 0) + 1; if (!auto || me.run >= (d < 6 ? 8 : raid.rng.int(...HUMAN.burst))) { me.run = 0; me.pause = raid.rng.range(...HUMAN.rest); } }
      }

      // Nobody goes back to looting two seconds after a burst. They see to themselves, and watch, and then get on.
      if (me.target || a.weapon?.justFired) me.busyAt = T0;
      const quiet = !me.target && T0 - wasHit > 2.5, wary = T0 - Math.max(wasHit, me.busyAt ?? -99, me.alarmAt) < HUMAN.wait;
      if (quiet && wary && !p.action && (me.state === 'idle' || me.state === 'walk')) { me.path = null; me.state = 'idle'; me.until = T0 + 0.5; cmd.mx = cmd.my = 0; cmd.buttons = cmd.buttons & ~BTN.SPRINT | BTN.CROUCH; goal = null; }
      const settled = quiet && !wary && (me.state === 'idle' || me.state === 'walk');
      // Going through it: the best for its size first, a click at a time, and away as soon as there is nothing more to have.
      if (LOOT && settled && p.open !== null && look.open === p.open && seq % 12 === 0 && (!p.action || p.action.kind === 'transfer')) {
        const grids = look.grid?.parts ? Object.values(look.grid.parts) : [look.grid], all = grids.flatMap((g) => g?.items || []).map((e) => e.item).filter((it) => !look.tried.has(it.uid));
        const size2 = (it) => G.itemDef(it.id).w * G.itemDef(it.id).h || 1, best = look.n < 6 && I.carriedWeight(p.inv) < startKg + 12 ? all.sort((x, y) => G.valueOf(y) / size2(y) - G.valueOf(x) / size2(x) || (x.uid < y.uid ? -1 : 1))[0] : null;
        if (best) { look.tried.add(best.uid); if (!ask({ op: 'take', uid: best.uid })) { look.n++; cost.took++; } } else if (!p.action && T0 - look.since > 2 && (!p.frisk || look.n >= 6)) dwell = 0;
      }
      if (p.action) {
        // Hands full. Drop it if somebody turns up.
        if (me.target && p.action.kind !== 'throw') ask({ op: 'cancel' }); else if (!me.path || settled) { cmd.mx = cmd.my = 0; cmd.buttons = BTN.CROUCH; me.until = Math.max(me.until, T0 + 0.4); }
      } else if (p.open !== null && (me.target || dwell <= 0)) ask({ op: 'close' });
      else if (dwell > 0 && settled) { dwell -= dt; cmd.mx = cmd.my = 0; me.until = T0 + 0.5; } else if (quiet && !me.path || settled) {
        if (seq % 10 === 0 && (bad() || Math.min(a.food ?? 99, a.water ?? 99) < 45) && !ask({ op: 'heal' })) me.path = null;
        else if (seq % 10 === 5 && !a.weapon?.reloading) {
          const mag = [...I.everyItem({ inv: p.inv })].find((q) => a.weapon && G.fitsMag(a.weapon, q) && q.mag < G.capacityOf(q)); if (mag && (a.reserve || 0) < 15) ask({ op: 'load', uid: mag.uid, ammo: a.weapon.ammoId });
        }
      }
      if (settled && !p.action && dwell <= 0) {
        me.until = T0 + 1; me.errand = null; me.crouch = false; leaving ||= t > (chief ? 700 : limit) || size > 1 && !leads && first.leaving() || !a.weapon || a.weapon.mag === 0 && a.reserve === 0;
        // Footsteps close by turn your head.
        if (seq % 6 === 0) { const near = raid.bots.filter((b) => b.actor.alive && b.actor.z === a.z && gap(b.actor, a) < 8 && Math.hypot(b.actor.vx, b.actor.vy) > 1.5)[0]; me.ear = near ? { way: Math.atan2(near.actor.y - a.y, near.actor.x - a.x), at: T0 } : me.ear; }
        if (me.ear && T0 - me.ear.at < 1) cmd.aim = me.ear.way; else if (me.path) cmd.aim += turnTo(cmd.aim, Math.atan2(cmd.my, cmd.mx) + Math.sin(t * 1.3) * 0.7) * 0.25;
        const away = !leads && !leaving && (lead.z !== a.z || gap(lead, a) > 14);
        if (away && (!me.path || me.goal && gap(me.goal, lead) > 12 && seq % 30 === 0)) { goal = null; onWay(N.randomPoint(nav, raid.rng, { near: lead, range: 5 }) || lead); }
        else if (!me.path) {
          if (goal?.box && gap(goal, a) < 1.2 && goal.z === a.z) { done.add(goal.box); boxes++; ask({ op: 'search', id: goal.box }); dwell = LOOT ? 30 : 14; cost.stops++; goal = null; } else if (goal?.box) { const n = (tries.get(goal.box) || 0) + 1; tries.set(goal.box, n); if (n > 2) done.add(goal.box); goal = null; }
          if (!dwell || leaving) {
            if (chief && leads && !chief.actor.alive) leaving = true;
            if (chief && leads && !leaving) { if (!onWay(N.randomPoint(nav, raid.rng, { near: chief.home, range: 5 }) || chief.home)) leaving = true; } else if (leaving) { const e = p.exits.filter((q) => !q.require).sort((x, y) => gap(x, a) + Math.abs((x.z || 0) - a.z) * 14 - gap(y, a) - Math.abs((y.z || 0) - a.z) * 14)[(tries.get('out') || 0) % 2]; if (gap(e, a) > e.radius * 0.7 || (e.z || 0) !== a.z) { if (!onWay(N.randomPoint(nav, raid.rng, { near: e, range: e.radius * 0.6 }) || e)) tries.set('out', (tries.get('out') || 0) + 1); } } else {
              const cost = (b) => gap(b, a) + Math.abs(b.z - a.z) * 14, next = [...raid.containers.values(), ...(LOOT ? [...raid.ground.values()].filter((g) => g.corpse && gap(g, a) < 30) : [])].filter((b) => !done.has(b.id) && !b.locked && (leads || b.z === lead.z && gap(b, lead) < 14 && !heads.some((h) => h.p !== p && h.going() === b.id)) && (!plan || !leads || plan.wants(b))).sort((x, y) => cost(x) - cost(y))[0];
              if (next) { goal = { box: next.id, ...(N.randomPoint(nav, raid.rng, { near: next, range: 1.6 }) || next) }; if (!onWay(goal)) { done.add(next.id); goal = null; } else plan?.going(next.id); } else if (leads && plan?.next()) { const at = plan.at(); if (!onWay(at)) plan.skip(); } else if (leads) leaving = true; else onWay(N.randomPoint(nav, raid.rng, { near: lead, range: 4 }) || lead);
            }
          }
        }
      }
      if (dwell < 0) dwell = 0;
      if (a.weapon && (a.weapon.jam >= 9 || a.weapon.mag === 0)) cmd.buttons = cmd.buttons & ~BTN.FIRE | BTN.RELOAD;
      cmd.seq = ++seq; cmd.aim = turnTo(0, cmd.aim); R.acceptCommands(raid, c, [cmd]);
    };
    return { p, me, plan, harm, hands, turn, leaving: () => leaving, going: () => goal?.box, boxes: () => boxes, cost };
    };
    for (let k = 1; k <= size; k++) heads.push(head(k));
    const team = Array.from({ length: hands }, () => R.hire(raid, heads[0].p, { level: heads[0].p.actor.level || 1 })).filter(Boolean);
    for (const b of team) { b.reviver ||= !!I.stow({ inv: b.actor.inv }, G.makeItem('med-kick'), ['bag', 'pockets', 'secure']); }
    // Whoever the hires put down is on nobody's list but this one.
    const fallen = new Map(), ids = new Set(team.map((b) => b.actor.id)), foes = raid.bots.filter((b) => !b.employer); // those there from the start
    // Fights, for the second table.
    const hits = new Map(), hpOf = (b) => Object.values(b.actor.health.parts).reduce((n, q) => n + q.hp, 0), last = new Map(), rounds = []; let dealt = 0, busy = 0;
    const bouts = []; let shotsWas = 0, mineAt = -99;
    const bout = () => {
      const mine = heads.reduce((n, h) => n + h.p.stats.shots + h.p.fight.taken, 0), you = new Set(heads.map((h) => h.p.actor.id)); if (mine > shotsWas) mineAt = t; const men = raid.bots.filter((b) => b.kind === 'contractor' && !b.employer && b.actor.alive);
      const at = men.filter((b) => (you.has(b.target) || b.foe && you.has(b.foe.id) && t0() - b.foe.at < 12 || t0() - b.hurtAt < 6 && t - mineAt < 6) && heads.some((h) => gap(h.p.actor, b.actor) < 45));
      const live = mine > shotsWas || at.some((b) => b.actor.weapon?.justFired && (!b.target || you.has(b.target))); shotsWas = mine; if (!live || !at.length) return;
      let f = bouts.at(-1); if (!f || t - f.to > 30) bouts.push(f = { from: t, men: new Set() }); f.to = t; for (const b of at) { f.men.add(b); for (const m of men) if (b.squad && m.squad === b.squad && gap(m.actor, b.actor) < 30) f.men.add(m); }
    }, t0 = () => raid.world.tick * dt;
    // Where rounds land, and how long people last from the first of them. On you, from you, and between the rest.
    const wounds = { on: {}, by: {}, among: {} }, struck = new Map(), felled = [], hitWas = raid.onHit, yours = new Set(heads.map((h) => h.p.actor.id));
    const bot4 = (id) => { const d = raid.drivers.get(id); return d?.skill ? { state: d.state, on: d.target ? +d.onTarget.toFixed(1) : null, mark: d.mark && { head: d.mark.head, up: +d.mark.up.toFixed(2) }, t: d.target } : null; };
    raid.onHit = (o, shot, rec, dir) => {
      { const by = raid.drivers.get(shot.ownerId), at = raid.drivers.get(o.id); if (by?.kind && at?.kind && !by.employer && !at.employer && heads.some((h) => up(h) && h.p.actor.z === o.z && gap(h.p.actor, o) < 30)) trio.cross += rec.damage || 0; }
      const T0 = t0(), mine = yours.has(o.id), k = mine ? 'on' : yours.has(shot.ownerId) ? 'by' : 'among'; wounds[k][rec.part] = (wounds[k][rec.part] || 0) + 1;
      if (hunt) {
        const by = raid.drivers.get(shot.ownerId), at = raid.drivers.get(o.id), post = (d) => d?.kind === 'boss' || d?.kind === 'guard';
        if (mine && post(by) || yours.has(shot.ownerId) && post(at)) { if (hunt.from === null) hunt.floor = chief.actor.z; hunt.from ??= t; hunt.to = t; }
        // The boss's people and anybody else who is after you: do they still have a quarrel with each other?
        if (hunt.from !== null && t - hunt.to < 40 && by?.kind && at?.kind && !at.employer && !by.employer && post(by) !== post(at)) hunt.cross += rec.damage || 0;
        if (hunt.from !== null && mine && by?.kind && t - hunt.to < 40) { hunt.hurt[by.kind] = (hunt.hurt[by.kind] || 0) + (rec.damage || 0); guns.add(by); if (!post(by)) joined.add(by); }
      }
      const s = struck.get(o.id), open = !s || T0 - s.last > 12; struck.set(o.id, open ? { first: T0, last: T0, n: 1, k } : { ...s, last: T0, n: s.n + 1 });
      const before = bot4(shot.ownerId); const parts = Object.values(o.health.parts), whole = +((parts.reduce((x, q) => x + q.hp, 0) + rec.damage) / parts.reduce((x, q) => x + q.max, 0)).toFixed(2); const r = hitWas(o, shot, rec, dir); if (mine) { const h = heads.find((q) => q.p.actor.id === o.id), q = h.harm, w = raid.world.actors.get(shot.ownerId)?.kind || 'gone'; q.hits++; q.dealt += rec.damage || 0; if (rec.blocked) q.stopped++; if (rec.bleed === 1) q.light++; if (rec.bleed === 2) q.heavy++; if (rec.fractured) q.broken++; if (rec.blacked) q.black++; q.m.push(Math.round(Math.hypot(o.x - shot.shotX, o.y - shot.shotY))); q.from[w] = (q.from[w] || 0) + 1; q.doing[q.at] = (q.doing[q.at] || 0) + 1; } if (rec.killed) { const q = struck.get(o.id); felled.push({ k, s: T0 - q.first, n: q.n, part: rec.part, m: Math.round(Math.hypot(o.x - shot.shotX, o.y - shot.shotY)), kind: raid.world.actors.get(shot.ownerId)?.kind, gun: shot.weaponId, was: before, whole, pose: `${o.stance}${o.peek ? ' leaning' : ''}${o.sprinting ? ' running' : ''}` }); } return r;
    };
    const watch = () => {
      const did = heads.reduce((n, h) => n + h.p.stats.damage, 0), fired = heads.reduce((n, h) => n + h.p.stats.shots + h.p.fight.taken, 0);
      if (fired > busy) { const f = rounds.at(-1); if (f && t - f.to < 15) f.to = t; else rounds.push({ from: t, to: t, hit: false }); busy = fired; if (did > dealt || heads.some((h) => h.p.fight.taken > (h.was || 0))) rounds.at(-1).hit = true; for (const h of heads) h.was = h.p.fight.taken; }
      for (const b of foes) {
        const hp = hpOf(b), f = hits.get(b);
        if (did > dealt && hp < last.get(b) - 1 && !f) hits.set(b, { kind: b.kind, at: t, died: null, covered: false, healed: false });
        if (f && f.died === null) { if (!b.actor.alive) f.died = t - f.at; else { if (b.state === 'hide' || b.state === 'peek' || b.nook && gap(b.nook.hide, b.actor) < 1) f.covered = true; if (f.job === 'heal' && !b.job && hp > last.get(b)) f.healed = true; f.job = b.job?.kind; } }
        last.set(b, hp);
      }
      if (did > dealt && rounds.length) rounds.at(-1).hit = true;
      dealt = did;
    };
    const trio = { near: 0, both: 0, pact: 0, cross: 0 };
    const flow = FLOW ? F.recorder(raid, heads, FLOW, seed) : null;
    for (; heads.some((h) => !h.p.over) && raid.world.ticksLeft > 2; t += dt) { for (const h of heads) h.turn(); R.tickRaid(raid); flow?.tick(t); watch(); bout();
      // Two lots who are no friends of each other, both within 30 m of you: how often are both after you, and at peace with each other?
      if (raid.world.tick % 6 === 0) {
        const mine = heads.filter(up).map((h) => h.p.actor), by = raid.bots.filter((b) => b.actor.alive && !b.employer && mine.some((m) => m.z === b.actor.z && gap(m, b.actor) < 30));
        const pairs = by.flatMap((b, i) => by.slice(i + 1).filter((q) => B.hostile(raid, b.actor, q.actor)).map((q) => [b, q])), on = (b) => yours.has(b.target);
        if (pairs.length) trio.near += 0.2; const two = pairs.filter(([b, q]) => on(b) && on(q)); if (two.length) trio.both += 0.2; if (two.some(([b, q]) => b.truce.get(q.actor.id) > t0() || q.truce.get(b.actor.id) > t0())) trio.pact += 0.2;
      }
      // What they are all up to, five times a second while it lasts: near you at once, coming at you at once, and out of the room they hold.
      if (hunt?.from != null && t - hunt.to < 12 && raid.world.tick % 6 === 0) {
        const men = [...posted, chief].filter((b) => b.actor.alive), mine = heads.filter(up).map((h) => h.p.actor); hunt.secs += 0.2;
        const d = (b) => Math.min(...mine.filter((m) => m.z === b.actor.z).map((m) => gap(m, b.actor)), 99); let near = 0, coming = 0;
        for (const b of men) { hunt.doing[b.state] = (hunt.doing[b.state] || 0) + 1; const x = d(b); if (x < 10) near++; if (x < 20 && b.wasFar !== undefined && b.wasFar - x > 0.25) coming++; b.wasFar = x; if (gap(b.actor, b.home) > 14 || b.actor.z !== b.home.z) hunt.out += 0.2; }
        // Anybody else who has turned up: there already, sent by the noise, or on business of their own.
        for (const b of raid.bots) if (!b.home && !b.employer && !b.camePast && b.actor.alive && mine.some((m) => m.z === b.actor.z && gap(m, b.actor) < 22)) { b.camePast = true; hunt.came.push({ k: b.kind, sq: b.squad, s: +(t - hunt.from).toFixed(1), st: b.errand ? 'errand' : b.trouble && t0() - b.shotsAt < 60 ? 'noise:' + b.state : b.state }); }
        const rest = raid.bots.filter((b) => b.kind === 'contractor' && !b.home && !b.employer && b.actor.alive && mine.some((m) => m.z === b.actor.z && gap(m, b.actor) < 22));
        if (rest.length && men.length) { hunt.both += 0.2; if (men.some((b) => rest.some((q) => b.truce.get(q.actor.id) > t0()))) hunt.pact += 0.2; }
        if (near > 2) hunt.close += 0.2; if (coming > 1) hunt.rush += 0.2;
        for (const h of heads) if (!up(h) && !h.fell) { h.fell = true; hunt.falls.push(+(t - hunt.from).toFixed(1)); }
        for (const b of [...posted, chief]) if (!b.actor.alive && !b.fell) { b.fell = true; hunt.theirs.push(+(t - hunt.from).toFixed(1)); }
      }
      if (hunt && !chief.actor.alive) hunt.won ||= yours.has(chief.actor.killer?.id) || ids.has(chief.actor.killer?.id); if (hunt?.from != null && t - hunt.to < 40) hunt.most = Math.max(hunt.most, raid.bots.filter((b) => b.actor.alive && !b.employer && yours.has(b.target) && !b.lost).length); }
    flow?.done(t, ends); const three = trio;
    if (hunt) Object.assign(hunt, { joined: joined.size, guns: guns.size, lost: heads.filter((h) => ends.get(h.p)?.how !== 'extracted').length + team.filter((b) => !b.actor.alive).length, guards: posted.filter((b) => !b.actor.alive).length });
    for (const b of [...foes, ...raid.bots]) if (!b.actor.alive && ids.has(b.actor.killer?.id)) fallen.set(b, 1);
    const down = [...fallen.values()].reduce((n, k) => n + k, 0);
    const home = team.filter((b) => heads[0].p.hires?.some((q) => q.name === b.name && q.home)).length, theirs = heads.reduce((n, h) => n + h.p.stats.kills.length, 0), all = heads.every((h) => ends.get(h.p)?.how === 'extracted');
    for (const { p, boxes: opened, cost, harm } of heads) {
    if (!p.actor.alive && p.open !== null) cost.diedOpen = 1; cost.worth = ends.get(p)?.how === 'extracted' ? [...I.everyItem({ inv: p.inv })].filter((q) => q.fir).reduce((n, q) => n + G.valueOf(q), 0) : 0;
    const s = p.stats, result = ends.get(p), boxes = opened();
    out.push({ harm: { ...harm, healed: p.stats.healed }, bossDown: s.kills.some((k) => k.kind === 'boss' || k.boss), guards: s.kills.filter((k) => k.kind === 'guard').length, ...(LOOT ? { loot: cost } : {}), ...(p === heads[0].p ? { ...(hunt ? { hunt } : {}), three, wounds, felled, fights: rounds.filter((f) => f.hit).map((f) => f.to - f.from), foes: [...hits.values()].map(({ job, ...f }) => f), hired_: bouts.map((f) => ({ s: f.to - f.from, men: f.men.size, lost: [...f.men].filter((b) => !b.actor.alive).length, fatal: ends.get(p)?.how !== 'extracted' && t - f.to < 40 })) } : {}), hired: down, team: theirs, all, home, falls: p.falls || 0, out: result?.how === 'extracted', boss, t: result?.seconds ?? t, kills: s.kills.length, shots: s.shots, hits: s.hits ?? p.fight.hits, struck: p.fight.taken, lifted: raid.lifted || 0, boxes, by: result?.detail?.by?.kind || result?.how });
    }
  }
  console.log(JSON.stringify(out));
}
