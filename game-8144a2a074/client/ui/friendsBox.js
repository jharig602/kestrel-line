/** Friends on the Squad page: who is about, and one button to get together. The rest is client/friendDesk.js. */
import { h } from './dom.js';
import { ui } from '../audio.js';
import { mapDef, mapIds } from '../../shared/world/maps/index.js';
import { cardLink } from '../friendLines.js';

/** The same link, for whoever has the Windows app. Its own page needs none. */
export const inApp = (hash) => /Windows NT/.test(navigator.userAgent) && !/Electron/.test(navigator.userAgent) && h('p.hint', {}, 'Have the Windows app? ', h('a', { href: `kestrel-line://${hash}` }, 'Open it there'));
const place = (id) => (mapIds().includes(id) ? mapDef(id).name : 'the field');
function doing(f) {
  if (f.state === 'asked') return 'Asked. Waiting for them to say yes'; if (!f.on) return 'Not here';
  if (f.invited) return 'Invites you to their squad';
  const is = f.is || { at: 'menu' }, others = is.n > 1 ? `, ${is.n} in the squad` : '';
  return is.at === 'raid' ? `In a raid at ${place(is.map)}${others}` : is.at === 'squad' ? `In a squad, bound for ${place(is.map)}${others}` : 'In the Bivouac';
}
/** `sq` is our own squad or null. */
export function friendsBox(friends, { sq, modal, close, note }) {
  if (!friends) return null;
  const here = new Set((sq?.members || []).map((m) => m.friend?.code).filter(Boolean));
  const press = (text, busy, f, cls = 'button.small') => { const b = h(cls, { onclick: async () => { if (b.disabled) return; ui('click'); const was = b.textContent; b.disabled = true; b.textContent = busy; const err = await f(); if (err) note(err, 'bad'); if (b.isConnected) { b.disabled = false; b.textContent = was; } } }, text); return b; };
  const ask = (f) => modal(h('div', {}, h('h3', {}, `Remove ${f.name}?`), h('p', {}, 'You come off their list as well. Either of you can ask again later.'), h('button.go', { onclick: () => { friends.remove(f.code); close(); } }, 'Remove'), h('button', { onclick: close }, 'Keep')));
  const rows = friends.list().map((f) => h(`div.fr-row${f.on ? '.on' : ''}`, {}, h('i.fr-dot'), h('div.fr-who', {}, h('b', {}, f.name), h('span', {}, here.has(f.code) ? 'In your squad' : doing(f))),
    f.on && !here.has(f.code) && (f.invited || f.is?.at !== 'menu' && f.is?.room) && press('Join', 'Joining…', () => friends.join(f.code), 'button.small.go'),
    f.on && !here.has(f.code) && f.is?.at === 'menu' && !f.invited && press('Invite', 'Inviting…', async () => { const err = await friends.invite(f.code); if (!err) note(`Invited ${f.name}`, 'good'); return err; }),
    h('button.small.fr-off', { title: `Remove ${f.name}`, 'aria-label': `Remove ${f.name}`, onclick: () => ask(f) }, '×')));
  const asks = friends.asks().map((a) => h('div.fr-row.ask', {}, h('i.fr-dot'), h('div.fr-who', {}, h('b', {}, a.name), h('span', {}, 'Wants to be friends')),
    h('button.small.go', { onclick: () => { ui('click'); const err = friends.accept(a.code); if (err) note(err, 'bad'); } }, 'Accept'), h('button.small', { onclick: () => { ui('click'); friends.refuse(a.code); } }, 'No')));
  const near = (sq?.members || []).filter((m) => !m.you && m.friend && !friends.knows(m.friend) && !friends.asks().some((a) => a.code === m.friend.code)).map((m) => h('div.fr-row.on', {}, h('i.fr-dot'), h('div.fr-who', {}, h('b', {}, m.name), h('span', {}, 'In your squad')), befriend(friends, note)(m)));
  return h('div.squad.friends', {}, h('div.lab', {}, 'Friends', h('span', {}, rows.length ? `${friends.list().filter((f) => f.on).length} here` : '')), ...asks, ...rows, ...near,
    friends.elsewhere && h('p.hint', {}, 'The game is open somewhere else with this save. Your friends see you there.'),
    !rows.length && !asks.length && h('p.hint', {}, near.length ? 'Add them once and neither of you needs a code again.' : 'Add somebody once and you never need a code again: you see when they are here, and join each other with one button. People in your squad show up here too.'),
    h('button.small', { disabled: !friends.on, onclick: () => { ui('click'); addFriend(friends, { modal, close, note }); } }, 'Add a friend'));
}
/** The button by somebody in your squad. */
export const befriend = (friends, note) => (m) => m.friend && friends?.on && !m.you && !friends.knows(m.friend) && h('button.small', { onclick: () => { ui('click'); const err = friends.add(m.friend, m.name); note(err || `Asked ${m.name}`, err ? 'bad' : 'good'); } }, 'Add friend');

export function addFriend(friends, { modal, close, note }) {
  const link = cardLink(friends.card, location.href), says = h('p.hint', { 'aria-live': 'polite' }, 'Send your link to a friend, or paste theirs. Only one of you has to. The other says yes, and that is it for good.');
  const mine = h('input', { type: 'text', readOnly: true, value: link, 'aria-label': 'Your friend link', onfocus: () => mine.select() });
  const copy = h('button.go', { onclick: async () => { try { await navigator.clipboard.writeText(link); copy.textContent = 'Copied'; } catch { mine.focus(); mine.select(); copy.textContent = 'Copy it from the box'; } } }, 'Copy my link');
  const theirs = h('input', { type: 'text', placeholder: 'Paste a friend’s link', 'aria-label': 'Friend’s link', autocomplete: 'off', spellcheck: false, onkeydown: (e) => { if (e.key === 'Enter') add(); } });
  const add = () => { const card = friends.read(theirs.value), err = card ? friends.add(card) : 'That is not a friend link'; if (err) { ui('bad'); says.textContent = err; return; } ui('move'); close(); note('Asked. They show up here once they say yes', 'good'); };
  modal(h('div.fr-add', {}, h('h3', {}, 'Add a friend'), says, h('div.fr-line', {}, mine, copy), h('div.fr-line', {}, theirs, h('button', { onclick: add }, 'Add')),
    h('p.hint', {}, 'Friends connect directly, so you can each see the other’s network address. Only add people you know.')));
}
/** Somebody opened a friend link. */
export function offerFriend(friends, card, { modal, close, note }) {
  modal(h('div.fr-add', {}, h('h3', {}, 'Add this friend?'), h('p.hint', {}, 'Friends see when you are in the game and can join your squad without a code. They connect directly, so only add people you know.'),
    h('button.go', { onclick: async () => { await friends.ready; const err = friends.add(card); close(); note(err || 'Asked. They show up on the Squad page once they say yes', err ? 'bad' : 'good'); } }, 'Add friend'), inApp(`friend=${card.code}.${card.key}`)));
}
