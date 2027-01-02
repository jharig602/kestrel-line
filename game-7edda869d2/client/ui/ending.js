import { roleTitle } from '../kinds.js';
/** What happened: the first page after somebody is killed (asked for by the user). server/story.js says what there is to tell, and what is held back. */
import { ownSide } from './mySide.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';
import { partName } from '../../shared/items/body.js';
import { loadMap } from '../../shared/world/maps/index.js';
import { survey } from './recon.js';
import { terrainChart } from './terrainChart.js';
import { portrait } from './roster.js';

const TONES = ['#ff8f78', '#ffc46b', '#8fd0ff', '#b7a4ff', '#9be3b4'];
const name = (id) => itemDef(id).name, times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'), part = (p) => partName(p || 'thorax').toLowerCase();
const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
/** What somebody is, in the words of whichever side you went in on. */
export const whatIs = (q, role) => (q.kind === 'boss' ? 'Boss' : q.kind === 'guard' ? 'Boss guard' : q.kind === 'scav' ? 'Weasel' : q.kind === 'player' ? (q.mate ? 'Your squadmate' : roleTitle(q)) : q.mate ? 'Your hired '+ownSide() : q.hawk ? 'Hawk' : role === 'scav' || ownSide() === 'Hawk' ? 'Viper' : 'Rival Viper');
const some = (kind, n) => (n === 1 ? ({ Boss: 'the boss', 'Another player': 'another player' }[kind] || (kind.startsWith('Your') ? 'y' + kind.slice(1) : 'a ' + kind.replace(/^R(?=ival)/, 'r').replace(/^B/, 'b'))) : n + ' ' + (kind === 'Your squadmate' ? 'squadmates' : kind.startsWith('Your hired ') ? 'hired '+kind.slice(11)+'s' : kind === 'Another player' ? 'other players' : kind.replace(/^R(?=ival)/, 'r').replace(/^B/, 'b') + 's'));

/** Plain facts, the ones that decided it first. No advice: they were there. */
export function facts(r) {
  const s = r.story, out = [], hits = s.events.filter((e) => e.who !== undefined), n = hits.length, k = r.detail.by && !r.detail.own ? s.foes[0] : null;
  const kinds = new Map(); for (const q of s.foes) { const w = whatIs(q, r.role); kinds.set(w, (kinds.get(w) || 0) + 1); }
  if (s.foes.length > 1) out.push(`${s.foes.length + s.more} people hit you in the last minute: ${list([...kinds].map(([w, c]) => some(w, c)))}${s.more ? ` and ${s.more} more` : ''}.`);
  if (s.apart > 75) out.push('You were hit from two sides at once.');
  if (s.theirs) { const n = s.theirs.length, down = s.theirs.filter((q) => q.dead).length; out.push(n ? `They had at least ${n} more with them` + (down === n ? `, ${n === 1 ? 'already down' : 'all down'}.` : down ? `, ${down} of them down.` : ', still up as far as you saw.') : 'You did not see anybody with them.'); }
  const down = s.events.filter((e) => e.what === 'down').at(-1), up = s.events.filter((e) => e.what === 'up').at(-1), first = hits[0];
  if (n > 1 && s.seconds - first.t >= 1) out.push(`From the first of those hits to the end it took ${Math.round(s.seconds - first.t)} seconds.`);
  if (down && !(up && up.t > down.t) && s.seconds - down.t >= 2) out.push(`You were down for ${Math.round(s.seconds - down.t)} seconds.`);
  const blind = hits.filter((e) => !e.seen).length, stop = hits.filter((e) => e.stop).length, thru = hits.filter((e) => e.plate && !e.stop), plate = thru.at(-1)?.plate;
  if (blind) out.push(blind === n ? (n === 1 ? 'You could not see who was shooting.' : 'You could not see any of the attackers when they hit you.') : `You could not see who was shooting for ${blind} of the ${n} hits.`);
  if (stop || thru.length) out.push([stop && `Your armor stopped ${stop} of ${n} hits`, thru.length && `${thru.length}${stop ? '' : thru.length === 1 ? ' round' : ' rounds'} went through your ${name(plate)}`].filter(Boolean).join(', ') + '.');
  if (s.bled > 0 && s.bled >= (s.bled + s.shot) * 0.15) out.push(`Bleeding took ${s.bled} of the ${s.bled + s.shot} health you lost this raid.`);
  const l = s.left;
  if (l?.gun && !down) { if (l.loading) out.push(`You were reloading your ${name(l.gun)}.`); else if (l.mag === 0) out.push(`Your ${name(l.gun)} was empty.`); }
  if (l?.meds?.length) out.push(`Still in your bag: ${list(l.meds.map(([id, c]) => name(id) + (c > 1 ? ' ×' + c : '')))}.`);
  if (k?.gave) out.push(`You hit your attacker ${times(k.gave.n)} for ${k.gave.dmg} damage.${s.stands === false ? ' They are down as well.' : ''}`); else if (k) out.push('You did not hit your attacker.');
  if (s.party > 1 || s.yours) out.push(s.yours ? `${s.yours} of your squad ${s.yours === 1 ? 'is' : 'are'} still in there.` : 'No squadmates remained in the raid.');
  return out;
}

/** Hits one after another from the same person are one line. */
export function lines(s) {
  const out = [];
  for (const e of s.events) {
    const l = out.at(-1);
    if (e.what) out.push({ t: e.t, what: e.what });
    else if (l && l.who === e.who && e.t - l.to < 4) { l.n++; l.dmg += e.dmg; l.to = e.t; l.parts.add(part(e.part)); if (e.stop) l.stop++; if (!e.seen) l.blind++; if (e.bleed) l.bleed = true; }
    else out.push({ t: e.t, to: e.t, who: e.who, n: 1, dmg: e.dmg, parts: new Set([part(e.part)]), stop: e.stop ? 1 : 0, blind: e.seen ? 0 : 1, bleed: e.bleed });
  }
  return out.slice(-12);
}

/** The last half minute as it was on their own screen, on the real map: nobody is drawn who was not shown to them at the time. */
function chart(r) {
  const s = r.story, reel = (s.reel || []).filter((f) => s.seconds - f[0] < 31), canvas = h('canvas', { role: 'img', 'aria-label': 'Where it happened, seen from above' });
  if (!canvas.getContext) return null;
  const on = s.foes.map((q, i) => ({ ...q, i })).filter((q) => q.x !== null && q.z === s.at.z);
  const near = (q) => Math.hypot(q.x - s.at.x, q.y - s.at.y) < 45, all = [s.at, ...on.filter(near), ...reel.filter((f) => f[3] === s.at.z).map((f) => ({ x: f[1], y: f[2] })).filter(near)];
  const pad = 5, span = (k) => [Math.min(...all.map((q) => q[k])) - pad, Math.max(...all.map((q) => q[k])) + pad], [x0, x1] = span('x'), [y0, y1] = span('y');
  const W = 560, H = 420, size = Math.max(x1 - x0, (y1 - y0) * W / H, 18), left = (x0 + x1 - size) / 2, top = (y0 + y1 - size * H / W) / 2, k = W / size, X = (x) => (x - left) * k, Y = (y) => (y - top) * k;
  canvas.width = W; canvas.height = H;
  let g, map, ready = false, at = reel.length, timer = 0; const floors = new Map();
  const line = (a, b, tone, wide, dash = []) => { g.strokeStyle = tone; g.lineWidth = wide; g.setLineDash(dash); g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(b.x), Y(b.y)); g.stroke(); g.setLineDash([]); };
  const dot = (q, tone, size, text) => { g.fillStyle = tone; g.beginPath(); g.arc(X(q.x), Y(q.y), size, 0, 7); g.fill(); if (text) { g.fillStyle = '#10161b'; g.font = '700 24px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, X(q.x), Y(q.y) + 1); } };
  const ground = (z) => {
    if (!floors.has(z)) floors.set(z, terrainChart(map, z)); const c = floors.get(z);
    g.fillStyle = '#0a141c'; g.fillRect(0, 0, W, H); g.drawImage(c.canvas, X(c.x), Y(c.y), c.w * k, c.h * k); g.fillStyle = '#07111a55'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  };
  function whole() {
    ground(s.at.z);
    for (let i = 1; i < reel.length; i++) if (reel[i][3] === s.at.z && reel[i - 1][3] === s.at.z) line({ x: reel[i - 1][1], y: reel[i - 1][2] }, { x: reel[i][1], y: reel[i][2] }, '#ffffff99', 3);
    for (const q of [...on].reverse()) { line(q, s.at, TONES[q.i], q.i ? 2.5 : 4, q.unseen === q.hits ? [9, 8] : []); dot(q, TONES[q.i], 18, q.i + 1); }
    const u = X(s.at.x), v = Y(s.at.y); g.strokeStyle = '#fff'; g.lineWidth = 6; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(u - 11, v - 11 * d); g.lineTo(u + 11, v + 11 * d); g.stroke(); }
  }
  function moment(f) {
    const [t, x, y, z, aim, hp, others] = f, you = { x, y }; ground(z);
    g.fillStyle = '#ffffff18'; g.beginPath(); g.moveTo(X(x), Y(y)); g.arc(X(x), Y(y), 9 * k, aim - .8, aim + .8); g.fill();
    for (const [who, ox, oy, oz, clear] of others) if (oz === z) dot({ x: ox, y: oy }, who >= 0 ? TONES[who] : who === -1 ? '#8dff9f' : clear ? '#dfe5e8' : '#8d9aa3', who >= 0 ? 18 : 9, who >= 0 ? who + 1 : '');
    for (const e of s.events) if (e.who >= 0 && t - e.t >= 0 && t - e.t < .6) { const q = s.foes[e.who]; if (q && q.x !== null && q.z === z) line(q, you, TONES[e.who], 4, e.seen ? [] : [9, 8]); g.strokeStyle = '#ff6a55'; g.lineWidth = 5; g.beginPath(); g.arc(X(x), Y(y), 18, 0, 7); g.stroke(); }
    dot(you, '#fff', 11); when.textContent = `${Math.max(0, Math.round(s.seconds - t))} s before the end · health ${hp}%`;
  }
  const when = h('span.ending-when'), bar = h('input', { type: 'range', min: 0, max: reel.length, value: reel.length, 'aria-label': 'Move through the last half minute' });
  const draw = () => { if (!ready) return; bar.value = at; if (at >= reel.length) { when.textContent = 'Final position'; whole(); } else moment(reel[at]); };
  const play = h('button.small', { type: 'button', onclick: () => (timer ? stop() : start()) }, 'Replay · ' + Math.max(1,Math.round(s.seconds - (reel[0]?.[0] ?? s.seconds))) + ' s'), first = play.textContent;
  function stop() { clearInterval(timer); timer = 0; play.textContent = first; }
  function start() { if (at >= reel.length) at = 0; play.textContent = 'Pause'; timer = setInterval(() => { if (!canvas.isConnected || canvas.closest?.('[hidden]')) return stop(); at++; draw(); if (at >= reel.length) stop(); }, 200); draw(); }
  bar.addEventListener('input', () => { if (timer) stop(); at = +bar.value; draw(); });
  const prepare=setTimeout(() => {
    try {
      map=loadMap(r.map); g=canvas.getContext('2d'); ready=true; draw();
      // A roof would hide the room in the replay. Keep plans for indoor fights.
      const outside=p=>map.floors[0].openAir?.[Math.floor(p.y)*map.w+Math.floor(p.x)];
      const shot=!s.at.z && (map.id==='tunnels'||all.every(outside)) && survey(map);
      if(shot)shot.ready.then(ok=>{
        if(!ok||!ready||!canvas.isConnected)return;
        floors.set(0,shot);draw();
      });
    }
    catch { stop(); ready=false; el.replaceChildren(unavailable); unavailable.hidden=false; }
  },60);
  const el = h('figure.ending-map', {tabIndex:-1}, canvas, reel.length > 4 ? h('div.ending-play', {}, play, bar, when) : null,
    h('figcaption', {}, h('b',{},'× You'), h('span',{},'Numbers match attackers'),
      reel.length>4 && h('span.ending-ally',{},'● Squad'),
      on.some(q=>q.unseen===q.hits) && h('span',{},'– – Unseen fire')));
  const unavailable=h('p',{role:'status'},'Map unavailable. See the hit log for the sequence of events.');
  unavailable.hidden=true;
  el.append(unavailable);
  el.dispose = ()=>{ready=false;stop();clearTimeout(prepare);};
  return el;
}

export function ending(r, openStudio) {
  const s = r.story, d = r.detail, k = d.by && !d.own ? s.foes[0] : null, el = h('section.ending');
  const worn = (k && s.looks ? [s.looks[3], s.looks[4], s.looks[5]] : []).filter(Boolean), pic = (id) => h('img', { src: icon(id), alt: '' });
  const chip = (id, note) => h('span.ending-kit', {}, pic(id), h('span', {}, name(id), note && h('small', {}, note)));
  const figure = k && s.looks && openStudio && portrait({ gear: [], looks: s.looks }, openStudio);
  const map = chart(r), crew = (k && s.theirs || []).slice(0, 4).map((q) => ({ q, model: portrait({ gear: [], looks: q.looks }, openStudio) }));
  el.dispose = () => { figure?.dispose?.(); map?.dispose(); for (const { model } of crew) model.dispose(); };
  const elsewhere = (q) => (q.z !== s.at.z ? ', from another floor' : '');
  const hits=s.events.filter(e=>e.who!==undefined);
  const metric=(title,value)=>h('div',{},h('small',{},title),h('strong',{},value));
  const jump=(id,label,selector)=>h('button',{'data-ending':id,onclick:()=>{
    const target=el.querySelector(selector);
    target?.scrollIntoView({block:'start',inline:'nearest'});
    target?.focus({preventScroll:true});
  }},label);
  const notes=facts(r);
  const lead=k ? k.name || 'Unidentified' : d.own ? 'Your own grenade' : d.bled ? 'Blood loss' : 'Unidentified attacker';
  const subtitle=k ? [whatIs(k,r.role),k.level && k.kind!=='boss' && 'Level '+k.level].filter(Boolean).join('   /   ') : 'Cause of death';
  const incident=h('div.ending-top'+(figure?'':'.plain'),{},
    figure && h('div.ending-portrait',{},figure,h('small',{},'↔ Drag to rotate')),
    h('div.ending-who',{},h('div.ending-ident',{},h('small',{},subtitle),h('h3',{},lead)),
      k && d.rival && h('p.ending-rival',{},d.rival.sure ? (d.rival.took ? 'Got away with your '+name(d.rival.gun) : 'Got away')+' · You may meet again' : 'Still out there'),
      h('div.ending-metrics',{},
        metric(d.bled?'Cause':'Final hit',d.bled?'Blood loss':d.own?'Blast':d.part?partName(d.part):'Unknown'),
        k && metric('Distance',k.m===null?'Unseen':Number.isFinite(d.metres??k.m)?(d.metres??k.m)+' m':'Unknown'),
        hits.length>0 && metric('Hits blocked',hits.filter(e=>e.stop).length+' / '+hits.length)),
      k && (k.gun || worn.length) && h('div.ending-gear',{},
        k.gun && chip(k.gun,k.ammo && k.gun!==k.ammo ? name(k.ammo) : null),
        worn.map(id=>chip(id,ARMOUR_ITEMS[id]?.class?'Class '+ARMOUR_ITEMS[id].class:null))),
      h('div.ending-links',{},
        map && jump('replay','View map ↓','.ending-map'),
        jump('log','Hit log','.ending-sequence'),
        notes.length>0 && jump('notes','Fight details','.ending-notes'))));
  el.append(...[
    h('div.ending-overview',{},incident,map),
    h('div.ending-mid',{},
      s.foes.length>0 && h('div.ending-foes', {tabIndex:-1}, h('h3', {}, 'Attackers'), s.foes.map((q, i) => h('div.ending-foe', { style: `--tone:${TONES[i]}` }, h('b', {}, i + 1),
        h('div', {}, h('strong', {}, q.name || 'Unidentified'), h('small', {}, whatIs(q, r.role) + ', ' + (q.m === null ? 'out of sight' : `${q === k && d.metres ? d.metres : q.m} m`) + elsewhere(q) + (q.down ? ', down' : '')), h('small', {}, [q.gun && name(q.gun), q.ammo && q.ammo !== q.gun && name(q.ammo)].filter(Boolean).join(' · ')), h('i', {}, h('u', { style: `width:${Math.max(3, 100 * q.dmg / Math.max(1, ...s.foes.map((x) => x.dmg)))}%` }))),
        h('span', {}, h('b', {}, '−' + q.dmg), h('small', {}, q.hits + (q.hits === 1 ? ' hit' : ' hits')))))),
      notes.length>0 && h('div.ending-notes',{tabIndex:-1},h('h3',{},'Fight details'),h('ul',{},notes.map(text=>h('li',{},text))))),
    crew.length ? h('div.ending-team', {}, h('h3', {}, 'Seen with the attacker'), h('div', {}, crew.map(({ q, model }) => h('figure' + (q.dead ? '.dead' : ''), {}, model, h('figcaption', {}, h('b', {}, (q.name || 'Unidentified') + (s.foes[q.who] ? ` (${q.who + 1})` : '')), h('small', {}, whatIs(q, r.role)), h('small', {}, [q.gun && name(q.gun), q.got ? 'you got them' : q.dead && 'down'].filter(Boolean).join(' · '))))))) : null,
    h('h3.ending-sequence', {tabIndex:-1}, 'Hit log'),
    h('ol.ending-log', {}, lines(s).map((l) => h('li', l.what ? {} : { style: `--tone:${TONES[l.who] || '#9fb3bf'}` }, h('time', {}, `${Math.max(0, Math.round(s.seconds - l.t))} s before`),
      h('span', {}, l.what === 'down' ? 'You went down.' : l.what === 'up' ? 'Somebody got you up.' : `${s.foes[l.who] ? (s.foes[l.who].name || whatIs(s.foes[l.who], r.role)) + ` (${l.who + 1})` : 'Somebody else'} hit you${l.n > 1 ? ' ' + times(l.n) : ''}: ${[...l.parts].slice(0, 3).join(', ')}.` + (l.stop ? (l.stop === l.n ? ' Your armor stopped it.' : ` Armor stopped ${l.stop}.`) : '') + (l.bleed ? ' You started bleeding.' : '') + (l.blind === l.n ? ' Out of your sight.' : '')), l.dmg ? h('b', {}, '−' + l.dmg) : null)),
      h('li.last', {}, h('time', {}, 'Death'), h('span', {}, d.bled ? 'You bled out.' : d.own ? 'Your grenade exploded.' : d.part ? `Final hit to your ${part(d.part)}.` : 'You died.'))),
  ].filter(Boolean));
  return el;
}
