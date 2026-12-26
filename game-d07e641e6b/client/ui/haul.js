/** What a scavenger carried home, laid out on Maren's counter: keep this, sell that. The server does the sums again. */
import { h, mk } from './dom.js';
import { itemTile, hideTip } from './inv.js';
import { touchLayout } from '../touch.js';
import { itemDef } from '../../shared/items/registry.js';
import { canteenPrice, packed, wantedFor } from '../../shared/data/haul.js';

/** `selling` is a Set of uids that lives with the menu, so a redraw forgets nothing. */
export function haulScreen(p, selling, { done, later }) {
  const el = h('div.haul');
  const flip = (uid) => { selling.has(uid) ? selling.delete(uid) : selling.add(uid); draw(); };
  function draw() {
    hideTip();
    const at = el.querySelector('.things')?.scrollTop || 0, sold = p.haul.filter((it) => selling.has(it.uid)), kept = p.haul.filter((it) => !selling.has(it.uid)), over = new Set(packed(p.stash, kept).over.map((it) => it.uid));
    const all = (sell) => () => { selling.clear(); if (sell) for (const it of p.haul) if (!wantedFor(p, it)) selling.add(it.uid); draw(); };
    el.replaceChildren(
      h('h2', {}, 'What you brought back'),
      h('p.sub', {}, `${touchLayout ? 'Tap' : 'Click'} anything you do not want. Maren at the canteen buys it for the others.`),
      h('div.both', {}, h('button.small', { onclick: all(false) }, 'Keep everything'), h('button.small', { onclick: all(true) }, p.haul.some((it) => wantedFor(p, it)) ? 'Sell all but what jobs want' : 'Sell everything')),
      h('div.things.scroll', {}, p.haul.map((it) => {
        const sell = selling.has(it.uid), why = wantedFor(p, it), t = itemTile(it, 0, { bare: true }); t.onpointerdown = null;
        return h(`button.thing${sell ? '.sell' : ''}${over.has(it.uid) ? '.over' : ''}`, { onclick: () => flip(it.uid), 'aria-pressed': String(!sell) }, h('div.pic-box', {}, t),
          h('b', {}, itemDef(it.id).name, it.n > 1 && ` x${it.n}`), why && h('em', {}, `Wanted for ${why}`), h('span', {}, sell ? `Sell for ${mk(canteenPrice(it))}` : over.has(it.uid) ? 'No room in your stash' : `Keep, or ${mk(canteenPrice(it))}`));
      })),
      h('div.sum', {}, h('span', {}, over.size ? `${over.size} of these will not fit. Sell some, or make room and come back.` : `Keeping ${kept.length}, selling ${sold.length}`), h('b', {}, mk(sold.reduce((n, it) => n + canteenPrice(it), 0)))),
      h('div.foot', {}, h('button.go', { disabled: over.size > 0, onclick: () => { hideTip(); done(kept.map((it) => it.uid), sold.map((it) => it.uid)); } }, sold.length ? 'Shake on it' : 'Put it all in the stash'),
      h('button.later', { onclick: () => { hideTip(); later(); } }, 'Decide later')));
    el.querySelector('.things').scrollTop = at;
  }
  draw();
  return el;
}
