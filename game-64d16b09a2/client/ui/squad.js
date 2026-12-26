/** Going in with friends: the box on the Deploy page, the list in a raid, and how you tell which of them is which. */
import { h } from './dom.js';
import { ui } from '../audio.js';
import { SQUAD } from '../../shared/tuning.js';
import { LONG, spaced } from '../../shared/number.js';
import { itemDef } from '../../shared/items/registry.js';
import { mapDef } from '../../shared/world/maps/index.js';

export const colourOf = (n) => SQUAD.COLOURS[n % SQUAD.COLOURS.length];
const dot = (n) => h('i.sq-dot', { style: `background:${colourOf(n)}` });

/**
 * `sq` is what the server last said, or null. `act(what, args)` asks it for something. A number and not a word, and buttons to
 * press it in with, because a television has no keyboard.
 */
export function squadBox(sq, { act, modal, close, late, solo, live }) {
  if (!sq) return h('div.squad', {}, h('div.lab', {}, 'Squad'), h('div.sq-start', {}, h('button', { onclick: () => act('make') }, 'Start a squad'), h('button', { onclick: () => keypad({ modal, title: 'Join a squad', hint: 'Whoever started the squad can see it on their Deploy page.', enter: async (code, say, gone) => { const r = await act('join', { code, gone, onRing: (check) => say('Waiting for them to let you in. Read them this check number.', check) }); if (!r.err && !gone()) close(); return r.err; } }) }, 'Join with a number')),
    solo && h('p.hint', {}, 'Whoever starts it runs the game for everybody, so they have to keep the page open. Your browsers talk to each other directly, which means you can each see the other\'s network address. Only play with people you know.'));
  const me = sq.members.find((m) => m.you), code = spaced(sq.code);
  return h('div.squad', {}, h('div.lab', {}, 'Squad', h('span', {}, `${sq.members.length} of ${sq.most}`)),
    h('div.sq-code', {}, h('b', {}, live === 'live' ? code : spaced()), h('span', {}, live === 'live' ? solo ? 'The number your friends type in. You are asked before anybody comes in' : 'The number your friends type in' : live === 'failed' ? 'Could not reach the service that introduces you. Leave the squad and start it again' : 'Getting a number')),
    sq.members.map((m) => h(`div.sq-who${m.here ? '' : '.away'}`, {}, dot(m.n), h('b', {}, m.name, m.you && h('small', {}, ' (you)')), h('span', {}, `Level ${m.level}${m.gun ? `, ${itemDef(m.gun).name}` : ', no weapon'}`),
      h(`em${m.ready || m.leader ? '.yes' : ''}`, {}, !m.here ? 'Lost connection' : m.raid ? 'In a raid' : m.leader ? 'Leads' : m.ready ? 'Ready' : 'Not ready'),
      me.leader && !m.you && h('button.small', { title: `Take ${m.name} out of the squad`, onclick: () => act('out', { n: m.n }) }, 'Remove'))),
    sq.late && h('button.go', { onclick: () => late(sq.late) }, `Go in after them, ${mapDef(sq.late).name}`),
    h('p.hint', {}, me.leader ? 'You pick the place and say when. ' : `${sq.members[0].name} picks the place and says when. `, sq.members.length > 1 && `With ${sq.members.length} of you there will be ${sq.members.length - 1} more ${sq.members.length > 2 ? 'contractors' : 'contractor'} than it says.`),
    h('button.small', { onclick: () => (solo && me.leader && sq.members.some((m) => !m.you) ? modal(h('div', {}, h('h3', {}, 'End the squad?'), h('p', {}, sq.members.some((m) => !m.you && m.raid) ? 'Somebody is still in a raid. It ends for them too, and they keep what they went in with.' : 'Everybody goes back to their own game.'), h('button.go', { onclick: () => { close(); act('leave'); } }, 'End it'))) : act('leave')) }, solo && me.leader ? 'End the squad' : 'Leave the squad'));
}
/** What the big button does while you are in one. */
export function squadGo(sq, { act, shut }) {
  const me = sq.members.find((m) => m.you), waiting = sq.members.filter((m) => !m.leader && (!m.ready || !m.here || m.raid));
  if (me.leader) return h('button.start', { disabled: shut || waiting.length > 0, onclick: () => act('go') }, h('b', {}, 'Go in together'), h('span', {}, sq.members.length < 2 ? 'Nobody else is here yet' : waiting.length ? `Waiting for ${waiting.map((m) => m.name).join(' and ')}` : 'Everybody is ready'));
  return h('button.start', { disabled: shut, onclick: () => act('ready', { on: !me.ready }) }, h('b', {}, me.ready ? 'Not ready after all' : 'Ready'), h('span', {}, me.ready ? `Waiting for ${sq.members[0].name}` : `${mapDef(sq.map).name}, with ${sq.members[0].name}`));
}
/** A number, by finger, controller or keyboard. `enter(code, say, gone)` resolves to what is wrong with it, or nothing. `say(text, big)` while it is at it, and `gone()` is true once the box has been closed. */
export function keypad({ modal, title, hint, enter }) {
  let n = ''; const shows = h('b.sq-typed'), says = h('p.hint', {}, hint); let busy = false;
  const put = async (d) => {
    if (busy) return; ui('click'); n = d === null ? n.slice(0, -1) : (n + d).slice(0, LONG); shows.textContent = spaced(n);
    if (n.length === LONG && d !== null) { says.textContent = 'Finding them'; busy = true; const err = await enter(n, (t, big) => { says.textContent = t; if (big) shows.textContent = big; }, () => !box.isConnected); busy = false; if (err) { ui('bad'); says.textContent = err; n = ''; shows.textContent = spaced(); } }
  };
  shows.textContent = spaced();
  const keys = h('div.sq-keys', {}, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => h('button', { onclick: () => put(d) }, String(d))), h('span'), h('button', { onclick: () => put(0) }, '0'), h('button', { title: 'Take the last one off', onclick: () => put(null) }, '‹'));
  const box = h('div.sq-pad', { tabindex: 0, onkeydown: (e) => { if (/^\d$/.test(e.key)) { e.preventDefault(); put(Number(e.key)); } else if (e.key === 'Backspace') { e.preventDefault(); put(null); } } }, h('h3', {}, title), shows, keys, says);
  modal(box); box.focus();
}

/** In a raid: who, how they are, how far and which way. */
export function squadList(mates, me) {
  return mates.map((m) => {
    const d = Math.hypot(m.x - me.x, m.y - me.y), way = Math.atan2(m.y - me.y, m.x - me.x) * 57.3 + 90;
    return h(`div${m.how ? '.gone' : ''}`, {}, dot(m.n), h('b', {}, m.name), m.how ? h('span', {}, m.how === 2 ? 'Down' : 'Got out') : h('span', {}, h('u', { style: `transform:rotate(${Math.round(way)}deg)` }, '↑'), ` ${Math.round(d)} m${m.z !== me.z ? (m.z > me.z ? ' up' : ' down') : ''}`),
      h('i.sq-bar', {}, h('u', { style: `width:${m.how === 2 ? 0 : Math.round(m.health * 100)}%;background:${colourOf(m.n)}` })));
  });
}
/** On the world: a ring on the ground, faint if there is a wall in the way, or an arrow at the edge of the screen. */
export function squadRings(g, s) {
  for (const m of s.mates) {
    if (m.how) continue;
    const o = s.others.find((q) => q.id === m.id), at = o || m, [x, y] = s.view.project(at.x, at.y, at.z, 0.03), W = s.view.w, H = s.view.h, e = 26;
    g.save(); g.strokeStyle = g.fillStyle = colourOf(m.n);
    if (x > e && y > e && x < W - e && y < H - e) {
      const [x1] = s.view.project(at.x + 0.55, at.y, at.z, 0.03), r = Math.max(9, Math.abs(x1 - x)); g.globalAlpha = o ? 0.9 : 0.4; g.lineWidth = 2; if (!o) g.setLineDash([4, 4]);
      g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0, 0, 7); g.stroke();
    } else {
      const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, k = Math.min((cx - e) / Math.abs(dx || 1), (cy - e) / Math.abs(dy || 1)), t = Math.atan2(dy, dx); g.translate(cx + dx * k, cy + dy * k); g.rotate(t); g.globalAlpha = 0.85;
      g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, 8); g.lineTo(-3, 0); g.lineTo(-7, -8); g.fill();
    }
    g.restore();
  }
}
