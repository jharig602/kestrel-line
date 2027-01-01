import { treatmentBadges } from './treatment.js';
/**
 * How the contractor is between raids, and what can be done about it. `strip()` is the line on the Deploy page
 * and `panel()` the whole of it. Both count up by themselves: call `tick()` now and then. The sum is the server's own
 * (shared/data/recovery.js), so what is shown is what you would set out with.
 */
import { h, mk } from './dom.js';
import { icon } from './icons.js';
import { figure } from './hud.js';
import { itemDef } from '../../shared/items/registry.js';
import { partName } from '../../shared/items/body.js';
import { everyItem } from '../../shared/items/inventory.js';
import { rested, healthOf, conditionOf, minutesLeft, patchCost, isWhole, wholeBody, inDanger } from '../../shared/data/recovery.js';
import { neediest } from '../../shared/sim/medicine.js';
import { worthEating } from '../../shared/sim/strain.js';

const part = (f) => (f >= 1 ? 100 : Math.min(99, Math.floor(f * 100)));
const tone = (n) => (n < 35 ? 'bad' : n < 70 ? 'warn' : '');
/** `get()` gives the profile, `now()` the server's time. */
export function makeCare(get, now, want) {
  const state = () => { const p = get(), body = rested(p.body, now(), p.stations); return { p, body, left: Math.ceil(minutesLeft(body, p.stations)), nums: [['Health', part(conditionOf(body))], ['Food', part(body.food / 100)], ['Water', part(body.water / 100)]] }; };
  const words = ({ body, left }) => {
    const parts = Object.values(body.parts), weak = inDanger(body).map((id) => partName(id).toLowerCase()), broken = parts.filter((q) => q.knit > 0).length;
    return [weak.length && `${weak.join(', ').replace(/, ([^,]*)$/, ' and $1').replace(/^./, (c) => c.toUpperCase())} barely holding`, broken && `${broken} broken`, left > 0 ? `Well again in ${left} min` : 'Fit and fed'].filter(Boolean).join(' · ');
  };
  const gauges = () => { const el = h('div.vitals', {}, ['Health', 'Food', 'Water'].map((n) => h('div', {}, h('span', {}, n), h('b'), h('i', {}, h('u'))))); el.set = (nums) => nums.forEach(([, n], i) => { const e = el.children[i]; e.className = tone(n); e.children[1].textContent = `${n}%`; e.children[2].firstChild.style.width = `${n}%`; }); return el; };

  function strip(open) {
    const g = gauges(), line = h('span'), el = h('button.carestrip', { onclick: open, title: 'See to yourself' }, g, line);
    el.tick = () => { const s = state(); g.set(s.nums); line.textContent = words(s); el.classList.toggle('fine', s.left === 0); };
    el.tick(); return el;
  }

  /** What you own that would do some good now: the one nearest used up, of each kind. */
  function useful(p, body) {
    const hurt = healthOf(body), you = { food: body.food, water: body.water, pulse: 0 }, best = new Map();
    for (const it of [...everyItem({ inv: p.inv, stash: p.stash })]) {
      const d = itemDef(it.id);
      if (!(d.type === 'med' && !d.buff && neediest(d, hurt)) && !(d.eat && worthEating(you, d.eat))) continue;
      const b = best.get(it.id) || { it, d, n: 0 }; b.n += it.n || 1;
      if ((it.left ?? 1e9) < (b.it.left ?? 1e9)) b.it = it;
      best.set(it.id, b);
    }
    return [...best.values()].sort((a, b) => (a.d.type === 'med' ? 0 : 1) - (b.d.type === 'med' ? 0 : 1) || a.d.price - b.d.price);
  }

  /** Only how you are, for reading. A scavenger is always somebody fresh. */
  function look(fresh) {
    const s = state(), body = fresh ? wholeBody(now()) : s.body, g = gauges(), f = figure();
    g.set(fresh ? s.nums.map(([n]) => [n, 100]) : s.nums); f.update(healthOf(body).parts);
    return h('div.careyou', {}, f.el, h('div', {}, g, h('p.sub', {}, fresh ? 'Fresh' : s.left ? words(s) : 'Fit and fed')));
  }

  function panel() {
    const g = gauges(), body = figure(), line = h('p.sub'), things = h('div.carelist'), bill = h('button.go');
    const el = h('div.care', {}, h('div.careyou', {}, body.el, h('div', {}, g, line, bill, h('p.hint', {}, 'Treating yourself trains First Aid. Ridgeway costs less, but teaches you nothing.'))), h('div.lab', {}, 'What you have that would help'), things);
    let shown = null;
    el.tick = () => {
      const s = state(), list = useful(s.p, s.body), cost = patchCost(s.body), key = list.map((q) => q.it.uid + q.it.left + q.n).join();
      g.set(s.nums); body.update(healthOf(s.body).parts); line.textContent = words(s);
      bill.hidden = isWhole(s.body); bill.disabled = s.p.money < cost; bill.textContent = `Ridgeway sees to all of it: ${mk(cost)}`; bill.onclick = () => want('patch', {}, 'cash');
      if (key === shown) return; shown = key;
      things.replaceChildren(...(list.length ? list.map(({ it, d, n }) => h('button.careuse', { onclick: (e) => { e.currentTarget.disabled = true; want(d.eat ? 'eat' : 'heal', { uid: it.uid }, d.eat ? (d.eat.food > 0 ? 'bite' : 'sip') : 'good'); } }, h('img', { src: icon(it.id), alt: '' }), h('span', {}, d.name, n > 1 && ` x${n}`,treatmentBadges(d)), h('em', {}, d.eat ? (d.eat.food > 0 ? 'Eat' : 'Drink') : d.pool ? `${Math.ceil(it.left)} left` : 'Use')))
        : [h('p.hint', {}, s.left ? 'Nothing. Ridgeway sells medicine, water and food, and time does the rest.' : 'You are fit and fed. Nothing to do.')]));
    };
    el.tick(); return el;
  }
  /** Said before you go, when one round would be enough. */
  const warning = () => { const n = inDanger(state().body).length; return n > 0 && 'You are badly hurt. One hit could kill you. Heal first, or let Ridgeway do it.'; };
  return { strip, panel, look, warning };
}
