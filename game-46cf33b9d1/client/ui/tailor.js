/** The tailor's counter. Plain on purpose: what is for sale and what it does. How it all looks is somebody else's to draw. */
import { h, mk } from './dom.js';
import { CLOTHES, DYES, WEAR_SLOTS, TAILOR, owns } from '../../shared/data/clothing.js';
import { levelOf } from '../../shared/data/traders.js';

export function tailorPage(p, want) {
  const lvl = levelOf(p.xp), w = p.wardrobe;
  const buy = (c) => h('button.small', { disabled: p.money < c.price || lvl < (c.level || 1), onclick: () => want('clothes', { id: c.id }, 'cash') }, lvl < (c.level || 1) ? `Level ${c.level}` : mk(c.price));
  const piece = (c) => {
    const on = w.on[c.slot] === c.id, mine = owns(p, c);
    return h(`div.garment${on ? '.on' : ''}`, { 'data-wear': c.id }, h('b', {}, c.name), h('span', {}, c.text), on ? h('em', {}, 'Wearing') : mine ? h('button.small', { onclick: () => want('wear', { id: c.id }, 'move') }, 'Wear') : buy(c));
  };
  const dye = (d) => {
    const mine = owns(p, d), part = (k, name) => (w.dye[k] === d.id ? h('em', {}, `${name} ✓`) : h('button.small', { onclick: () => want('wear', { id: d.id, on: k }, 'move') }, name));
    return h('div.garment.dye', {}, h('i', { style: `background:${d.colour || '#4a665d'}` }), h('b', {}, d.name), mine ? h('span.parts', {}, part('coat', 'Jacket'), part('legs', 'Trousers')) : buy(d));
  };
  return h('div.col.scroll.tailor', {}, h('p.quote', {}, TAILOR.line), h('p.hint', {}, 'Paid for once and yours for good. You cannot lose clothes, and nobody can take them off you. Scavengers wear what they are lent.'),
    WEAR_SLOTS.map(([slot, name]) => [h('div.lab', {}, name), h('div.garments', {}, CLOTHES.filter((c) => c.slot === slot).map(piece))]),
    h('div.lab', {}, 'Colours'), h('div.garments', {}, DYES.map(dye)));
}
