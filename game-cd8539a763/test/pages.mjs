// Run with node test/pages.mjs [clicks] [seed]. The real menu on the real server, without a screen: somebody who presses whatever
// there is, with new, rich, hurt and odd saves. Nothing may throw, and no word shown may be `undefined`, `NaN` or the like.
import { setMaxListeners } from 'node:events';
import assert from 'node:assert/strict';
const CLICKS = Number(process.argv[2]) || 120, SEED = Number(process.argv[3]) || 1, LOUD = process.argv.length > 2;

// --- as much of a browser as the pages need ---------------------------------------------------------
const art = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'data' ? new Uint8ClampedArray(4) : art), apply: () => art, construct: () => art, set: () => true });
const camel = (k) => k.replace(/-(\w)/g, (_, c) => c.toUpperCase());
class Text { constructor(t) { this.data = t; } nodeType = 3; get textContent() { return this.data; } remove() { cut(this); } }
const cut = (n) => { const p = n.parentNode; if (p) { p.childNodes.splice(p.childNodes.indexOf(n), 1); n.parentNode = null; } };
class El extends EventTarget {
  nodeType = 1; childNodes = []; parentNode = null; attrs = {}; dataset = {}; className = ''; title = ''; disabled = false; hidden = false; value = ''; scrollTop = 0; scrollLeft = 0; scrollHeight = 0; clientHeight = 0; style = { cssText: '', setProperty(k, v) { this[k] = v; } };
  onclick = null; onpointerdown = null; onpointerup = null; onpointermove = null; onpointerenter = null; onpointerleave = null; oncontextmenu = null; oninput = null; onchange = null; onwheel = null; onkeydown = null;
  constructor(tag) { super(); this.tag = tag; if (tag === 'img') { this.src = ''; this.alt = ''; } if (tag === 'input') { this.type = 'text'; this.files = []; this.placeholder = ''; } if (tag === 'canvas') { this.width = this.height = 0; } }
  get classes() { return this.className.split(' ').filter(Boolean); }
  get classList() { const e = this, set = (l) => { e.className = l.join(' '); }; return { contains: (c) => e.classes.includes(c), add: (...c) => set([...new Set([...e.classes, ...c])]), remove: (...c) => set(e.classes.filter((q) => !c.includes(q))), toggle(c, on = !e.classes.includes(c)) { on ? this.add(c) : this.remove(c); return on; } }; }
  get children() { return this.childNodes.filter((n) => n.nodeType === 1); } get firstChild() { return this.childNodes[0] || null; } get firstElementChild() { return this.children[0] || null; } get lastElementChild() { return this.children.at(-1) || null; }
  get isConnected() { return this === document.documentElement || !!this.parentNode?.isConnected; } get parentElement() { return this.parentNode; }
  append(...k) { for (let n of k) { if (!n?.nodeType) n = new Text(String(n)); cut(n); this.childNodes.push(n); n.parentNode = this; } } appendChild(n) { this.append(n); return n; } prepend(...k) { const was = [...this.childNodes]; this.replaceChildren(...k, ...was); }
  replaceChildren(...k) { for (const n of [...this.childNodes]) cut(n); this.append(...k); } remove() { cut(this); }
  replaceWith(n) { const p = this.parentNode; assert(p, 'replaced something that is not on the page'); cut(n); p.childNodes[p.childNodes.indexOf(this)] = n; n.parentNode = p; this.parentNode = null; }
  get textContent() { return this.childNodes.map((n) => n.textContent).join(''); } set textContent(t) { this.replaceChildren(...(t === '' ? [] : [String(t)])); }
  setAttribute(k, v) { if (k.startsWith('data-')) this.dataset[camel(k.slice(5))] = String(v); this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; } hasAttribute(k) { return k in this.attrs; }
  contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; }
  is(q) { const m = /^([\w-]*)((?:\.[\w-]+)*)((?:\[[^\]]+\])*)$/.exec(q); assert(m, `this test cannot read the selector ${q}`); return (!m[1] || m[1] === this.tag) && m[2].split('.').filter(Boolean).every((c) => this.classes.includes(c)) && [...m[3].matchAll(/\[(?:data-)?([\w-]+)(?:="?([^"\]]*)"?)?\]/g)].every(([, k, v]) => { const has = this.dataset[camel(k)] ?? this.attrs[k]; return has !== undefined && (v === undefined || has === v); }); }
  matches(list) { return list.split(',').some((s) => { const p = s.trim().replace(/\s*>\s*/g, ' > ').split(/\s+/); let e = this; if (!e.is(p.pop())) return false; while (p.length) { const q = p.pop(); if (q === '>') { e = e.parentNode; if (!e?.is(p.pop())) return false; continue; } do e = e.parentNode; while (e && !e.is(q)); if (!e) return false; } return true; }); }
  *all() { for (const c of this.childNodes) if (c.nodeType === 1) { yield c; yield* c.all(); } }
  querySelectorAll(q) { return [...this.all()].filter((e) => e.matches(q)); } querySelector(q) { for (const e of this.all()) if (e.matches(q)) return e; return null; }
  closest(q) { for (let e = this; e; e = e.parentNode) if (e.matches(q)) return e; return null; }
  getClientRects() { return [this.getBoundingClientRect()]; } getBoundingClientRect() { return { left: 0, top: 0, right: 40, bottom: 40, width: 40, height: 40, x: 0, y: 0 }; } getContext() { return art; } toDataURL() { return 'data:,'; } focus() {} blur() {} select() {} setSelectionRange() {} scrollIntoView() {} scrollBy() {} setPointerCapture() {} releasePointerCapture() {} animate() { return { cancel() {}, finished: Promise.resolve() }; }
  click() { this.onclick?.({ target: this, currentTarget: this, clientX: 9, clientY: 9, preventDefault() {}, stopPropagation() {} }); }
}
const kept = new Map(), win = new EventTarget(), ticking = []; let faults = [];
const root = new El('html'), body = new El('body'); 
setMaxListeners(0, win); // No frames are drawn here, and a page that has gone lets go of its keys on the next one.
Object.assign(globalThis, { window: win, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, location: { search: '', reload() {} }, matchMedia: () => ({ matches: false, addEventListener() {} }), ImageData: class {}, Image: class {}, Path2D: class { constructor() { return art; } },
  localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) }, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, getComputedStyle: () => ({}),
  document: { documentElement: root, body, createElement: (t) => new El(t), createElementNS: (n, t) => new El(t), addEventListener() {}, elementFromPoint: () => null, querySelectorAll: (q) => root.querySelectorAll(q), querySelector: (q) => root.querySelector(q), getElementById: () => null } });
root.append(body); URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
globalThis.setInterval = (f) => { ticking.push(f); return ticking.length; }; globalThis.setTimeout = (f, ms, ...a) => setImmediate(f, ...a); globalThis.clearTimeout = clearImmediate; // nothing here waits for a clock
const beat = () => new Promise((r) => setImmediate(r));
process.on('unhandledRejection', (e) => faults.push(e)); const cry = console.error; console.error = (...a) => { faults.push(a.find((x) => x instanceof Error) || new Error(a.join(' '))); };

const { makeMenu, resultScreen } = await import('../client/ui/menu.js'); const { mapSheet, figure } = await import('../client/ui/hud.js'); const { setHost, kitEl, gridEl, closeMenu } = await import('../client/ui/inv.js');
const { hello, ask } = await import('../server/session.js'); const { useStore, newProfile, saveProfile } = await import('../server/profiles.js'); const { S2C } = await import('../shared/net/protocol.js');
const { CORNER } = await import('../shared/data/projects.js'); const { makeRng } = await import('../shared/core/rng.js'); const { makeItem, itemDef, itemsWhere } = await import('../shared/items/registry.js'); const { addToGrid } = await import('../shared/items/inventory.js');
const { PARTS } = await import('../shared/items/body.js'); const { TRADERS, STATIONS, levelXp } = await import('../shared/data/traders.js'); const { QUESTS, SCAV_QUESTS, leftHere } = await import('../shared/data/quests.js'); const { mapIds, loadMap } = await import('../shared/world/maps/index.js');
const { tickRaid } = await import('../server/raid.js'); const { closeBench } = await import('../client/ui/gunsmith.js');
const files = new Map(); useStore({ read: (f) => files.get(f) ?? null, write: (f, t) => { files.set(f, t); } });

// --- reading what is on the page ---------------------------------------------------------------------
const WRONG = /\b(undefined|NaN|null|Infinity)\b|\[object|function ?\(/;
function read(where, from = root) {
  if (faults.length) { const e = faults[0]; faults = []; assert.fail(`${where}\n${e?.stack || e}`); }
  for (const e of from.all()) {
    for (const t of e.childNodes) if (t.nodeType === 3 && WRONG.test(t.data)) assert.fail(`${where}: says "${e.textContent.slice(0, 120)}" in <${e.tag} ${e.className}>`);
    for (const [k, v] of [['title', e.title], ['style', e.style.cssText], ['src', e.src], ['class', e.className], ...Object.entries(e.attrs)]) if (typeof v === 'string' && WRONG.test(v)) assert.fail(`${where}: ${k}="${v.slice(0, 120)}" on <${e.tag} ${e.className}>`);
  }
}

// --- the saves ----------------------------------------------------------------------------------------
const every = itemsWhere(() => true).map((d) => d.id ?? d), put = (p, id, opts) => { const it = makeItem(id, opts); it.fir = true; return addToGrid(p.stash, it); };
const rich = (p) => { p.money = 5e6; p.xp = levelXp(14); p.scav.xp = levelXp(9); p.scav.rep = 7; for (const s of STATIONS) p.stations[s.id] = s.cost.length; for (const t of TRADERS) p.traders[t.id] = { ...p.traders[t.id], rep: 9, spent: 9e5, met: true }; };
const SAVES = {
  new: () => {},
  broke: (p) => { p.money = 0; p.stash.items = []; p.inv.equip = {}; p.inv.bag = null; },
  hurt: (p, r) => { p.body.at = Date.now(); p.body.food = 3; p.body.water = 1; p.body.parts = Object.fromEntries(PARTS.map((id) => [id, { hp: 1, knit: r.chance(0.5) ? 1 : 0 }])); p.money = 9e4; },
  busy: (p) => { rich(p); assert(put(p,QUESTS.flatMap(q=>q.goals).find(g=>g.do==='give').item)); for (const q of QUESTS) p.quests[q.id] = { s: 'active', g: q.goals.map((g) => (g.n || 1) - 1) }; for (const q of SCAV_QUESTS) p.scav.quests[q.id] = { s: 'active', g: q.goals.map(() => 0) }; },
  ready: (p) => { rich(p); p.stations = {}; p.stash.h = 200; p.stash.items = []; for (const k of STATIONS) for (const [id, n] of Object.entries(k.cost[0][1])) for (let i = 0; i < n; i++) put(p, id); for (const [side, list] of [[p, QUESTS], [p.scav, SCAV_QUESTS]]) for (const q of list) side.quests[q.id] = { s: 'active', g: q.goals.map((g) => g.n || 1) }; p.body.at = Date.now(); p.body.parts = { thorax: { hp: 2, knit: 0 } }; },
  done: (p) => { rich(p); for (const q of QUESTS) p.quests[q.id] = { s: 'done', g: q.goals.map((g) => g.n || 1) }; for (const q of SCAV_QUESTS) p.scav.quests[q.id] = { s: 'done', g: q.goals.map((g) => g.n || 1) }; p.stats.raids = 40; p.miner = { at: Date.now() - 9e9, done: 2 }; },
  ...Object.fromEntries([0, 1, 2, 3].map((n) => [`hoard ${n + 1}`, (p, r) => { rich(p); p.stash.h = 200; p.stash.items = []; every.forEach((id, i) => { if (i % 4 === n) assert(put(p, id), `${id} fits`); }); p.haul = r.shuffle([...every]).slice(0, 14).map((id) => makeItem(id)); p.returns = [{at:0, from:'Flea market', items:[makeItem('l-rusks')]}, { at: Date.now() + 9e4, from: 'Marchetti', items: [makeItem('l-tape')] }]; }])),
};

let built = 0, handed = 0;
const campSays = (ui) => ['.camp-detail', '.record', '.module-open', '.camp-tabs button', '.camp-pin'].flatMap((q) => ui.querySelectorAll(q).map((e) => `${[...e.classes].sort().join('.')} ${e.style.display || ''} ${e.title || ''} ${e.textContent}`));
const said = new Map(), pressed = new Set(), asked = new Set(); let clicks = 0;
async function play(name, dress, seed) {
  const rng = makeRng(seed); Math.random = makeRng(seed + 7).next; const p = newProfile('Presser'); dress(p, rng); saveProfile(p); const notes = [];
  body.replaceChildren(); closeMenu(); closeBench(); const ui = new El('div'); body.append(ui); let i = 0; const waiting = new Map(), where = () => `${name}, seed ${seed}, page ${menu.st.tab}, after "${last}"`; let last = 'opening it'; const tried = new Set();
  const conn = { id: `c${seed}${name}`, rtt: 0, close() {}, send(m) { m = JSON.parse(JSON.stringify(m)); if (m.t === S2C.PROFILE) setImmediate(() => { try { menu.profile(m.p, m.now); } catch (e) { faults.push(e); } }); if (m.t === S2C.ANSWER) { setImmediate(() => { waiting.get(m.i)?.(m); waiting.delete(m.i); }); } } };
  const send = (op, a = {}) => new Promise((ok) => { asked.add(op); waiting.set(++i, (m) => { if (m.err) { const k = `${op}: ${m.err}`; said.set(k, (said.get(k) || 0) + 1); assert.notEqual(m.err, 'That did not work', `${where()}: ${op}`); assert.notEqual(m.err, 'Unknown request', op); } ok(m); }); ask(conn, { ...a, i, op }); });
  const menu = makeMenu(ui, { ask: send, note: (t) => { notes.push(t); if (WRONG.test(t)) faults.push(new Error(`note: ${t}`)); }, onDeploy: (o) => { const s = menu.loading(o); ui.append(s.el); read(`${where()}: the loading screen`, s.el); s.off?.(); s.el.remove(); }, onVisit: async () => 'No squad has that number', onControls() {}, onPad() {}, onRange() {}, solo: seed % 2 === 0, slot: () => 'kestrel.token' });
  menu.show(name!=='new'); hello(conn, { token: p.id, name: '' }); await beat(); await beat();
  if(name==='new'){
    // A solo hello can arrive while the boot screen still covers the menu.
    menu.show(true);
    assert(ui.querySelector('.side-card.hawk'));
    ui.querySelector('.modal .x').click();
    ui.querySelector('.choose-side').click();
    ui.querySelector('.side-card.hawk').click();
    await beat(); await beat();
    assert.equal(menu.p.faction,'hawk');
    assert.match(ui.querySelector('.start').textContent,/Deploy as Hawk/);
    const role=id=>ui.querySelector('.raid-roles [data-role="'+id+'"]');
    assert.equal(ui.querySelectorAll('.crew-person').length,1);
    assert.equal(role('pmc').textContent,'Hawk');
    const kit=JSON.stringify(menu.p.inv);
    role('scav').click();
    assert.match(ui.querySelector('.start').textContent,/Deploy as Weasel/);
    assert(!ui.querySelector('.gs-open'));
    assert(ui.querySelector('.sq-coat'));
    assert.equal(ui.querySelectorAll('.crew-person').length,1);
    role('pmc').click();
    assert.equal(JSON.stringify(menu.p.inv),kit);
    assert.match(ui.querySelector('.start').textContent,/Deploy as Hawk/);
    menu.show(false); menu.show(true);
    assert(!ui.querySelector('.choose-side'));
  }
  if(name==='ready'){
    // These routes share the same tab. The pane must change even when we
    // started in Stash, or the destination stays hidden on narrow screens.
    const jump=id=>{
      ui.querySelector('.open-finder').click();
      ui.querySelector('[data-jump="'+id+'"]').click();
    };
    jump('stash');
    assert.equal(ui.querySelector('.stash-workspace').dataset.pane,'stash');
    assert(ui.querySelector('.locker-tools.expanded'));
    ui.querySelector('.stash-sections').click();
    assert(ui.querySelector('.section-board'));
    ui.querySelector('.section-tools button')?.closest('.modal').querySelector('.x').click();
    assert(!(await send('stashSections',{sections:[{kind:'med',x:0,y:1,w:3,h:2}]})).err);
    assert(ui.querySelector('.grid .section-edge'));
    jump('loadout');
    assert.equal(ui.querySelector('.stash-workspace').dataset.pane,'kit');
    menu.go('traders');
    const layout=ui.querySelector('.trade-view');
    if(layout.textContent==='Grid view')layout.click(); // an earlier random press may have left the shelf as a list
    const original=layout.textContent;
    const offer=ui.querySelectorAll('.goods').find(el=>!el.classes.includes('locked')&&!el.classes.includes('short'));
    assert(offer);
    offer.click();await beat();await beat();
    assert(asked.has('buy'));
    ui.querySelector('.trade-view').click();
    // Exercise the exchange even if the random clicks prefer notifications.
    assert(put(p,'l-tape'));
    const tape=p.stash.items.at(-1).item;
    const listing=await send('fleaList',{uid:tape.uid,price:100});
    assert(!listing.err,listing.err);
    menu.go('flea');await beat();await beat();
    const exchange=ui.querySelector('.trade-view');
    assert.notEqual(exchange.textContent,original);
    exchange.click();
    assert.equal(exchange.textContent,original);
    const takeDown=ui.querySelector('.quote-row.mine .quote-buy');
    assert(takeDown&&!takeDown.disabled);
    takeDown.click();await beat();await beat();
    assert(asked.has('fleaBuy'));
    menu.go('bivouac');
    ui.querySelector('.camp-pin.can-build').click();
    const build=ui.querySelector('.camp-build');
    assert(build&&!build.disabled);
    build.click();await beat();await beat();
    assert(asked.has('upgrade'));
    menu.go('deploy');
  }
  // Exercise the individual collection paths before the general sweep can press Stash what fits.
  if (name === 'hoard 1') {
    const ready = ui.querySelectorAll('.receive');
    assert.equal(ready.length, p.haul.length + 1);
    ready.at(-1).click(); await beat(); await beat();
    assert.equal(p.returns.length, 1);
    ui.querySelector('.receive').click(); await beat(); await beat();
    assert.equal(p.haul.length, 13);
    const worn = JSON.stringify(p.inv);
    ui.querySelector('.carry-off').click(); await beat(); await beat();
    assert.equal(p.haul.length, 12); assert.notEqual(JSON.stringify(p.inv), worn);
    ui.querySelector('.later').click();
  }
  if (name === 'busy') {
    // The preceding profile may have saved a different district. Use
    // the visible filters to find the delivery before selling its item.
    menu.go('tasks');
    assert(ui.querySelector('.story-track'));
    ui.querySelector('.task-maps button').click();
    const filters=ui.querySelectorAll('.log-toolbar button');
    if(filters.length>1)filters.at(-1).click();
    const job = ui.querySelector('.tk.delivery');
    assert(job);
    job.click();
    const give = ui.querySelector('.goal .deliver');
    assert(give && !give.disabled);
    give.click(); await beat(); await beat();
    assert(asked.has('give'));
    menu.go('deploy');
  }
  if (name === 'hurt') {
    // Cover the paid treatment even when the sweep spends its clicks on supplies.
    ui.querySelector('.carestrip').click();
    const bill=ui.querySelector('.care .go');
    assert(bill && !bill.disabled && !bill.hidden);
    bill.click(); await beat(); await beat();
    assert(asked.has('patch'));
    ui.querySelector('.modal .x')?.click();
  }
  if (name === 'done') {
    const insure = ui.querySelector('.ins');
    assert(insure && !insure.disabled);
    insure.click(); await beat(); await beat();
  }
  const label = (e) => `${e.tag}.${e.className.replace(/ /g, '.')} "${(e.textContent || e.title).slice(0, 40)}"`;
  for (const tab of ['deploy', 'stash', 'traders', 'flea', 'tasks', 'bivouac', 'stats', 'record']) { last = tab; menu.go(tab); await beat(); await beat(); read(where()); assert(ui.querySelector('.page').textContent.length > 20, `${where()} has something on it`); }
  if(name==='ready'){
    assert(ui.querySelector(".record .service-rank"));
    ui.querySelector(".namebox input").value="Range Tester";
    ui.querySelector(".namebox button").click();await beat();await beat();
    assert(asked.has("rename"),"You page saves the player name");
  }
  // The Bivouac keeps its page when the save changes. It must then say what a new page would.
  if (name === 'ready') {
    menu.go('bivouac'); await beat(); await beat();
    for (const k of [...STATIONS, ...CORNER]) {
      menu.st.station = CORNER.includes(k) ? 'corner' : k.id; menu.st.corner = k.id; menu.draw();
      for (const press of ['Hand in', 'build']) {
        const camp = ui.querySelector('.camp'), was = JSON.stringify([menu.p.stations, menu.p.parts]), b = press === 'build' ? ui.querySelector('.camp-build') : ui.querySelectorAll('.camp-detail button').find((e) => e.textContent === press && !e.disabled);
        if (!b || b.disabled) continue;
        last = `${press} at ${k.name}`; b.click(); for (let n = 0; n < 4; n++) await beat(); read(where()); ui.querySelectorAll('.modal').forEach((e) => e.remove());
        if (JSON.stringify([menu.p.stations, menu.p.parts]) === was) continue;
        assert.equal(ui.querySelector('.camp'), camp, `${where()}: the page stayed`);
        // Healing gets cheaper by the second, so both pages are read at one moment.
        const real = Date.now, moment = real(); Date.now = () => moment; menu.draw(); const now = campSays(ui); if (press === 'build') built++; else handed++;
        menu.show(false); menu.show(true); assert.notEqual(ui.querySelector('.camp'), camp); assert.deepEqual(now, campSays(ui), `${where()}: the page that stayed is out of date`); Date.now = real;
      }
    }
  }
  // First every different button there is, page by page; then anything, in any order.
  const TABS = ['tasks', 'bivouac', 'deploy', 'stash', 'traders', 'flea', 'stats', 'record'];
  for (const tab of TABS) for (let n = 0; n < 45; n++, clicks++) {
    if (n === 1 && tab === 'flea') { const t = ui.querySelector('.grid .item .fir')?.closest('.item'); t?.onpointerdown({ button: 0, shiftKey: true, preventDefault() {} }); }   // picks something to put on the board
    // There are more things for sale than there are presses here.
    if (n === 2 && tab === 'flea') { const put = [...ui.querySelector('.page').all()].find((e) => e.onclick && e.textContent === 'Put it on the board'); if (put) { put.click(); for (let k = 0; k < 3; k++) await beat(); } }
    const top = body.children.filter((e) => e !== ui && !e.classes.includes('tip')).at(-1) || ui.querySelector('.modal'); if (!top && menu.st.tab !== tab) { menu.go(tab); await beat(); await beat(); }
    const fresh = [...(top || ui.querySelector('.page')).all()].filter((e) => e.onclick && e.tag !== 'div' && !e.disabled && !e.hidden && !tried.has(tab + label(e))), rest = fresh.filter((e) => e.textContent !== 'Close'), b = rest.find((e) => e.classes.includes('go')) || (top ? rest[0] : rest.at(-1)) || fresh[0];
    if (!b) { if (!top) break; closeMenu(); closeBench(); ui.querySelectorAll('.modal').forEach((e) => e.remove()); continue; }
    last = label(b); tried.add(tab + last); pressed.add(b.className.split(' ')[0] || b.tag); try { b.click(); } catch (e) { faults.push(e); } for (let k = 0; k < 3; k++) await beat(); read(where());
  }
  for (let n = 0; n < CLICKS; n++, clicks++) {
    // Whatever is on top is what can be pressed.
    const top = body.children.filter((e) => e !== ui && !e.classes.includes('tip')).at(-1) || ui.querySelector('.modal') || ui, able = [...top.all()].filter((e) => !e.disabled && !e.hidden && !e.closest('[disabled]'));
    const buttons = able.filter((e) => e.onclick && e.tag !== 'div'), tiles = able.filter((e) => e.onpointerdown || e.oncontextmenu), over = able.filter((e) => e.onpointerenter), typed = able.filter((e) => e.oninput), roll = rng.next();
    const at = { button: 0, pointerId: 1, pointerType: 'mouse', clientX: 99, clientY: 99, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} };
    const nav = ui.querySelectorAll('nav button'), pick = (l) => l[Math.floor((rng.next()) * l.length)];
    try {
      if (roll < 0.08 || !buttons.length) { const b = pick(nav); last = label(b); b.click(); if (top !== ui) { closeBench(); closeMenu(); } }
      else if (roll < 0.3 && tiles.length) { const t = pick(tiles); last = `right click on ${label(t)}`; t.oncontextmenu?.({ ...at, target: t }); }
      else if (roll < 0.4 && tiles.length) { const t = pick(tiles); last = `shift click on ${label(t)}`; t.onpointerdown?.({ ...at, shiftKey: true, target: t }); }
      else if (roll < 0.52 && over.length) { const t = pick(over); last = `pointing at ${label(t)}`; t.onpointerenter?.({ ...at, target: t }); read(where()); t.onpointerleave?.({ ...at, target: t }); }
      else if (roll < 0.55 && typed.length) { const t = pick(typed); t.value = pick(['a', 'zz', '', '12']); t.selectionStart = 0; last = `typing "${t.value}"`; t.oninput({ target: t }); }
      else { const fresh = buttons.filter((b) => !tried.has(label(b))), b = pick(fresh.length && rng.chance(0.7) ? fresh : buttons); last = label(b); tried.add(last); pressed.add(b.className.split(' ')[0] || b.tag); b.click(); }
    } catch (e) { faults.push(e); }
    for (let k = 0; k < 3; k++) await beat();
    if (n % 9 === 0) for (const f of ticking.slice(-3)) try { f(); } catch (e) { faults.push(e); }
    read(where());
  }
  menu.show(false); return p;
}

// Every current job, using the actual open/close buttons in both contexts.
{
  const {stepInfo}=await import('../client/ui/stepInfo.js');
  const profile=newProfile('Guide');
  for(const inv of [null,profile.inv])for(const q of [...QUESTS,...SCAV_QUESTS]){
    const guides=q.goals.map(g=>stepInfo(q,g,inv?null:profile,inv));
    body.replaceChildren(...guides);
    for(const guide of guides){
      const button=guide.querySelector('.step-toggle');
      button.click();
      assert.equal(body.querySelectorAll('.step-info').length,1);
      const text=guide.querySelector('.step-info').textContent;
      assert(text.includes('Where')&&text.includes('When it counts')&&!WRONG.test(text),q.id+' '+text);
    }
    guides.at(-1).querySelector('.step-toggle').click();
    assert(!body.querySelector('.step-info'));
  }
}
let seed = SEED * 100; 
const { cellFor } = await import('../client/ui/icons.js');
for (const [w, h] of [[833, 573], [573, 833], [740, 360], [360, 740], [390, 780], [720, 850], [1280, 800]]) assert(cellFor(w, h, true) * 10 + 38 <= w && cellFor(w, h, true) >= 28, `ten columns fit across ${w} by ${h}`);
for (const [name, dress] of Object.entries(SAVES)) await play(name, dress, seed++);
assert(built > 15 && handed > 15, `built ${built} and handed in ${handed} on a page that stayed`);

// --- a raid: the map, the bag, and what the page after it says, for every way it can end ----------------
// A death as server/story.js tells it: a named killer, somebody whose tag was never read, one nobody saw, and one of theirs already down.
const STORY = { seconds: 61, at: { x: 20, y: 20, z: 0 }, foes: [{ name: 'Olek', kind: 'contractor', level: 9, hits: 2, dmg: 70, stopped: 0, unseen: 0, x: 26, y: 20, z: 0, m: 9, gun: 'smg-kite', ammo: '545-standard', gave: { n: 1, dmg: 20 } }, { name: null, kind: 'guard', hits: 1, dmg: 8, stopped: 1, unseen: 1, x: null, y: null, z: 1, m: null, gun: 'g-frag', ammo: 'g-frag', gave: null }], more: 1,
  events: [{ t: 40, who: 0, part: 'thorax', dmg: 30, stop: false, seen: true, bleed: 1, plate: 'rig-scout' }, { t: 44, what: 'down' }, { t: 50, what: 'up' }, { t: 59, who: 1, part: 'head', dmg: 8, stop: true, seen: false }, { t: 60, who: 0, part: 'leftCalf', dmg: 40, seen: true }, { t: 60, part: 'leftCalf', dmg: 4, seen: true }],
  looks: null, stands: false, theirs: [{ kind: 'contractor', gun: 'smg-kite', looks: ['x', 'contractor', 'smg-kite', null, null, null, null, 1, [], 3, null, null, null], who: null, dead: true, got: true, name: null }], apart: 120, reel: [], yours: 2, party: 3, bled: 40, shot: 78, left: { gun: 'smg-kite', mag: 0, loading: true, meds: [['med-bandage', 2]] } };
{
  const p = newProfile('Goer'); SAVES.busy(p);
  // Keep the busy save's other jobs active while testing entry into every map.
  p.xp = levelXp(30);
  for (const id of ['line01','line02','line04','line05','line03','line06','line07']) {
    p.quests[id] = { s: 'done', g: QUESTS.find(q=>q.id===id).goals.map(g=>g.n || 1) };
  }
  p.stats.raids = 3; saveProfile(p); const sent = [], conn = { id: 'goer', rtt: 0, close() {}, send(m) { sent.push(JSON.parse(JSON.stringify(m))); } }; hello(conn, { token: p.id });
  for (const map of mapIds()) for (const role of ['pmc', 'scav']) {
    p.scav.at = 0; if (role === 'pmc' && !p.inv.equip.primary) p.inv.equip.primary = makeItem('carbine-line'); sent.length = 0; ask(conn, { op: 'deploy', map, role, i: 1 }); const w = sent.find((m) => m.t === S2C.WELCOME), kit = sent.findLast((m) => m.t === S2C.KIT); assert(w && conn.raid, `${map} as ${role}: ${sent.at(-1)?.err}`);
    const m = loadMap(map), side = role === 'scav' ? 'scav' : 'contractor', jobs = leftHere(side, (role === 'scav' ? p.scav : p).quests, map), where = `${map} as ${role}`, inv = conn.raid.players.get(conn.id).inv;
    const you = w.you?.x !== undefined ? w.you : { x: 5, y: 5, z: 0, aim: 0 };
    body.replaceChildren(mapSheet(m, you, m.extracts.map((e, i) => ({ ...e, blocked: i % 2 ? 'opens in 4 min' : null })), jobs.map((t) => ({ name: t.q.name, text: 'x', zone: t.g.zone, count: `${t.have}/${t.n}` })))); read(`${where}: the map`);
    setHost({ ctx: () => ({ inv }), menu: () => [], move() {}, quick() {}, drop() {}, wanted: () => [] }, () => {}); const f = figure(); f.update(conn.raid.players.get(conn.id).actor.health.parts); body.replaceChildren(f.el, kitEl(inv), gridEl(inv.pockets, 'loot', 'A box', 'take')); read(`${where}: the bag (${!!kit})`);
    const going = conn.raid, me = going.players.get(conn.id); ask(conn, { op: 'leave', i: 2 }); for (let i = 0; i < 90 && !me.over; i++) tickRaid(going); const result = sent.findLast((q) => q.t === S2C.RESULT);
    assert(Number.isSafeInteger(result?.recordAt) && result.recordAt===me.recordAt);
    const {start,kept:retained,cash,ammo,fee,lost}=result.ledger;
    assert([start,retained,cash,ammo,fee].every(Number.isFinite),where+' has a valid ledger');
    assert(role==='scav'?start===0&&lost.length===0:start>0);
    assert(!('ledger' in p.last));
    const r=result.r; assert(r, `${where} has a result`); ask(conn, { op: 'leave', i: 3 }); assert(!conn.raid, `${where}: and they are home`);
    const hits = ['scav', 'contractor', 'guard', 'boss', 'player'].map((kind) => ({ by: { name: 'Olek', kind }, part: 'leftCalf', metres: 31, weapon: 'carbine-line', ammo: '545-standard' }));
    for (const [how, detail] of [[r.how, r.detail], ['killed', { by: { name: 'Olek', kind: 'contractor' }, part: 'thorax', metres: 9, story: STORY }], ['missing', {}], ['killed', { away: true }], ['killed', { bled: true, by: null, part: 'thorax' }], ['killed', { own: true, by: { name: 'Goer', kind: 'player' }, weapon: 'g-frag', part: 'thorax', metres: 3 }], ['killed', { by: { name: 'Ann', kind: 'player' }, weapon: 'g-frag', part: 'thorax', metres: 9 }], ['extracted', { name: 'North Gate', fee: 500, banked: 900 }], ...hits.map((d) => ['killed', d])]) {
      const loot = [{ id: 'l-watch', n: 1 }, { id: '545-standard', n: 30 }], page = resultScreen({ ...r, how, detail, story: detail.story, levelUp: 4, rep: how === 'extracted' ? 1 : -1, stats: { ...r.stats, shots: 9, hits: 4, loot, kills: [{ name: 'Ines', kind: 'scav', part: 'head', metres: 12 }] } }, null, () => {});
      body.replaceChildren(page); assert(page.textContent.includes('Ines'), `${where}: says who you killed`); read(`${where}: the page after it (${how}, ${JSON.stringify(detail).slice(0, 60)})`); if (how !== 'extracted') assert(page.querySelector('p.why').textContent.length > 12, `${where}: says what happened (${how} ${JSON.stringify(detail)})`);
    }
  }
}
console.error = cry; const missed = 'accept buy coins collect finish flea fleaBuy fleaList give haul insure patch quick rename report sort upgrade'.split(' ').filter((op) => !asked.has(op)); assert.deepEqual(missed, [], 'the presses reach everything there is to do');
if (LOUD) console.log('asked for:', [...asked].sort().join(' '));
if (LOUD) console.log([...said].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${String(n).padStart(5)}  ${k}`).join('\n'));
console.log(`Passed pages: ${Object.keys(SAVES).length} saves, ${clicks} presses on the real menu, ${pressed.size} kinds of button.`);
process.exit(0);
