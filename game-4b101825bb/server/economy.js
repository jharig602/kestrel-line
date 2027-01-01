import { BIVOUAC, CRAFT, rung } from '../shared/tuning.js';
import { isWear } from '../shared/items/lineSupply.js';
import { fixed } from '../shared/data/logistics.js';
import { rotation, reserve, askPrice } from '../shared/data/rotation.js';
import { credit } from '../shared/data/training.js';
import { settleLockers } from './lockers.js';
import { SKILLS } from '../shared/data/training.js';
import { RECIPES, craftLevel, making, minutesOf, skillFor, yieldOf } from '../shared/data/workshop.js';
/**
 * Money: traders, repairs, insurance and the flea market.
 *
 * Every function here checks, then changes, then returns null - or returns a sentence and
 * changes nothing. The client is never trusted with a price; it sends what it wants, not
 * what it thinks it costs.
 */

import { newUid, itemDef, hasItem, itemsWhere, makeItem, valueOf } from '../shared/items/registry.js';
import { mined } from '../shared/data/miner.js';
import { EQUIP_SLOTS, gridOf, moveItem, canPlace, addToGrid, stow, partsFound, foundInGrids, usePart, isFull, locate, takeItem, consume, findSpot, everyItem } from '../shared/items/inventory.js';
import { bestOffer, trader, offerFor, knows, loyaltyOf, levelOf, STASH_ROWS, FLEA_LEVEL } from '../shared/data/traders.js';
import { project, nextOf, stillNeeds, handedIn } from '../shared/data/projects.js';
import { packed, canteenPrice, mailItems, mailQuote } from '../shared/data/haul.js';
import { CURRENCIES, purse, rateOf } from '../shared/data/money.js';
import { ARMOUR_ITEMS } from '../shared/items/armour.js';
import { readJson, writeJson, saveProfile, randomHex } from './profiles.js';

const STRANGER = 'They do not know you yet', NO_MARCHETTI = 'You do not know anybody who does that yet';

/** What a trader pays, or null for something they do not want. */
export function sellPrice(profile, t, it) {
  return offerFor(t, loyaltyOf(profile.traders[t.id]), it);
}
export function buyPrice(profile, t, id, n = 1,r=rotation()) {
  return askPrice(loyaltyOf(profile.traders[t.id]),id,n,r);
}
const ctxOf = (p) => ({ inv: p.inv, stash: p.stash });

export function buy(profile, traderId, id, n, quoted) {
  const t = trader(traderId);
  if (!t || !knows(profile, t.id)) return STRANGER;
  const row = t.stock.find((r) => r.includes(id));
  if (!row || typeof id !== 'string') return 'They do not sell that';
  if (loyaltyOf(profile.traders[t.id]) < row[0]) return `Needs loyalty ${row[0]} with ${t.name}`;
  const d = itemDef(id);
  n = Math.max(1, Math.min(d.stack, Math.floor(n) || 1));
  const r=rotation(),cost=buyPrice(profile,t,id,n,r);
  if(quoted!==undefined&&quoted!==cost)return 'Price changed · Check the latest supply';
  const error=reserve(profile,[{id,n}],r);
  if(error)return error;
  if (profile.money < cost) return 'You cannot afford that';
  if (!addToGrid(profile.stash, makeItem(id, { n, mag: 0 }))) return 'No room in your stash';
  reserve(profile,[{id,n}],r,true);
  profile.money -= cost;
  profile.traders[t.id].spent += cost;
  return null;
}

/** Settle what a scavenger brought home: these stay, those go to the canteen. All of it or none, and what is in neither list goes on waiting. */
export function settleHaul(p, keep, sell) {
  const has = (l, it) => Array.isArray(l) && l.includes(it.uid), kept = p.haul.filter((it) => has(keep, it) && !has(sell, it)), sold = p.haul.filter((it) => has(sell, it) && !has(keep, it));
  if (!kept.length && !sold.length) return 'That is already settled';
  const { stash, over } = packed(p.stash, kept);
  if (over.length) return 'Your stash has no room for all of that';
  p.stash.items = stash.items; p.money += sold.reduce((n, it) => n + canteenPrice(it, p), 0);
  p.haul = p.haul.filter((it) => !kept.includes(it) && !sold.includes(it));
  return null;
}

// Resolve only the IDs the player saw. Nothing in transit or newly delivered
// can be sold or moved by an old click. A stack either fits whole or stays put.
export function settleMail(p, m, now = Date.now()) {
  const selected = new Set(Array.isArray(m.ids) ? m.ids : [m.uid]);
  const bulkSale = m.op === 'sellMail';
  if (bulkSale && (m.action !== 'sell' || !Array.isArray(m.ids) || selected.size !== m.ids.length)) return 'Check your mail again';
  const rows = mailItems(p,now).filter(row=>selected.has(row.item.uid) && (bulkSale || m.op === 'fitMail' || row.op === m.op));
  if (!rows.length || rows.length !== selected.size) return 'Check your mail again';
  const moved = new Set();
  if (m.action === 'sell') {
    if (!bulkSale && rows.length !== 1) return 'Choose one item to sell';
    // Price the whole sale before any handler's standing changes.
    const offers = rows.map(({item,op}) => mailQuote(p,item,op==='haul'));
    if (offers.some(o=>!o)) return 'Check the new price';
    const total = offers.reduce((sum,o)=>sum+o.price,0);
    if (total !== m.quoted) return 'Check the new price';
    p.money += total;
    remember(p, rows.map(({item},i) => ({ item, price:offers[i].price, handler:offers[i].id })));
    for (const offer of offers) {
      if (offer.id) p.traders[offer.id].spent += Math.round(offer.price * .5);
    }
    for (const {item} of rows) moved.add(item.uid);
  } else if (m.action === 'loadout') {
    if (m.ids != null || !['collect','haul'].includes(m.op) || rows.length!==1 || m.uid!==rows[0].item.uid)
      return 'Choose one delivered item';
    const {item}=rows[0], {c,slot,x,y,r}=m.to||{};
    // Work with a private source grid, independent of real stash capacity.
    // Only commit a complete move into the exact place the player chose.
    const inv=structuredClone(p.inv);
    if (c==='equip') {
      if (!EQUIP_SLOTS.includes(slot) || inv.equip[slot]) return 'Choose an empty equipment slot';
    } else {
      const rig=inv.equip.body;
      if (!['pockets','bag','secure'].includes(c) && !(rig && c==='pack:'+rig.uid))
        return 'Choose a space on your Viper';
      const dest=gridOf({inv},c);
      if (!dest || !canPlace(dest,item,x,y,r?1:0)) return 'No room there. Item kept in Mail.';
    }
    const stash={w:itemDef(item.id).w,h:itemDef(item.id).h,items:[{item:structuredClone(item),x:0,y:0,r:0}]};
    const err=moveItem({inv,stash},item.uid,{c,slot,x,y,r:r?1:0});
    if(err || stash.items.length) return err || 'Item kept in Mail';
    p.inv=inv;
    moved.add(item.uid);
  } else if (m.action === 'place') {
    if (rows.length !== 1) return 'Choose one item to place';
    const {x,y} = m, r = m.r ? 1 : 0, {item} = rows[0];
    if (!canPlace(p.stash,item,x,y,r)) return 'No room there';
    p.stash.items.push({item,x,y,r});
    moved.add(item.uid);
  } else if (m.action === 'fit') {
    const area = ({item}) => itemDef(item.id).w * itemDef(item.id).h;
    for (const {item} of rows.sort((a,b)=>area(b)-area(a))) {
      // addToGrid can partly merge before it runs out of space.
      const trial = {...p.stash,items:p.stash.items.map(e=>({...e,item:{...e.item}}))};
      if (!addToGrid(trial,{...item})) continue;
      p.stash.items = trial.items;
      moved.add(item.uid);
    }
    if (!moved.size) return 'No room. Your items are still in Mail.';
  } else if (m.action === 'carry') {
    // Straight onto your Viper (asked for by the user). Tried on a copy first: a stack that only half goes would be split between the two.
    if (rows.length !== 1) return 'Choose one item to take with you';
    const {item} = rows[0];
    if (!stow({inv:structuredClone(p.inv)},structuredClone(item))) return 'No room on you. It is still in Mail.';
    stow({inv:p.inv},item);
    moved.add(item.uid);
  } else return 'Choose a mail action';
  const waiting = it=>!moved.has(it.uid);
  p.haul = p.haul.filter(waiting);
  for (const parcel of p.returns) parcel.items = parcel.items.filter(waiting);
  p.returns = p.returns.filter(parcel=>parcel.items.length);
  return null;
}

/** All they have of one other kind of money, on them and in the stash, into marks. */
export function exchange(p, id) {
  const had = CURRENCIES.includes(id) && purse(p).find((c) => c.id === id);
  if (!had) return 'Nobody changes that';
  if (!had.n) return 'You have none of that';
  const grids = [p.stash, p.inv.pockets, p.inv.bag, p.inv.secure];
  p.money += Math.round(consume(grids, id, had.n) * rateOf(id));
  return null;
}

export const KEYS_ON = 'Take the keys off it first';
export function sellBest(profile, uid, quoted) {
  if(fixed(profile,locate(profile,uid)?.item))return 'Unlock this item first';
  const at = locate(ctxOf(profile), uid);
  if (!at) return 'That is no longer there';
  const best = bestOffer(profile, at.item);
  if (!best) return 'No handler can buy that';
  if (best.price !== quoted) return 'The offer changed. Check the new price.';
  return sell(profile, best.trader.id, uid);
}

// Keep the latest 200 individual receipts, always including the entire latest
// transaction. A new receipt ID on resale makes retries harmless.
function remember(p, sales) {
  // A buyback restores the item but does not revive its old policy.
  const sold = new Set(sales.map(s => s.item.uid));
  p.insured = p.insured.filter(uid => !sold.has(uid));
  p.buyback = [...sales.map(s => ({ ...s, id:newUid() })), ...(p.buyback || [])].slice(0, Math.max(200, sales.length));
}

export function buyBack(p, {id, quoted}) {
  const index = p.buyback.findIndex(r => r.id === id);
  if (index < 0) return 'That sale is no longer available';
  const {price, item, handler} = p.buyback[index];
  if (quoted !== price) return 'Check the sale price again';
  if (p.money < price) return 'Not enough marks';
  const trial = {...p.stash, items:p.stash.items.map(e => ({...e,item:{...e.item}}))};
  if (!addToGrid(trial,{...item})) return 'Make room in your stash first';
  p.stash.items = trial.items;
  p.money -= price;
  // Undo the original trade credit so repeated sales cannot farm loyalty.
  const account = handler && p.traders[handler];
  if (account) account.spent = Math.max(0, account.spent - Math.round(price * .5));
  p.buyback.splice(index,1);
  return null;
}

export function sell(profile, traderId, uid, day) {
  if(fixed(profile,locate(profile,uid)?.item))return 'Unlock this item first';
  const t = trader(traderId);
  if (!t || !knows(profile, t.id)) return STRANGER;
  const at = locate(ctxOf(profile), uid);
  if (!at) return 'That is no longer there';
  if (at.item.funds?.length || at.item.cash) return 'Empty the wallet first';
  if (at.item.keys?.length) return KEYS_ON;
  if(day!==undefined&&day!==rotation().day)return 'Demand changed · Check the latest offer';
  const price = sellPrice(profile, t, at.item);
  if (price === null) return `${t.name} does not buy that`;
  if (!takeItem(ctxOf(profile), uid, true)) return 'Empty it first';
  remember(profile, [{ item:at.item, price, handler:t.id }]);
  profile.money += price;
  profile.traders[t.id].spent += Math.round(price * 0.5);
  return null;
}

// Use the same locations as before, including packs inside stash grids.
// Spend the shortest roll first so a new one is opened only when necessary.
function rolls(profile) {
  const stock=[];
  const visit=grid=>{
    if(!grid)return;
    for(const entry of grid.items){
      const it=entry.item;
      if(it.id==='l-repairkit'){
        const left=it.left??itemDef(it.id).uses;
        if(left>0)stock.push({grid,entry,left});
      }else if(it.pack)visit(it.pack);
    }
  };
  for(const grid of [profile.stash,profile.inv.pockets,profile.inv.bag])visit(grid);
  return stock.sort((a,b)=>a.left-b.left);
}

function quote(profile,it,stock) {
  if(!it.maxDurability)return null;
  const bench=profile.stations.bench||0;
  const missing=Math.max(0,it.maxDurability-it.durability);
  const spec=ARMOUR_ITEMS[it.id]?.maxDurability||100;
  const available=stock?.reduce((sum,r)=>sum+r.left,0)??0;
  const treated=stock?Math.min(available,missing):missing;
  const wear=treated*(stock?0.07:0.22)*rung(BIVOUAC.WEAR,bench)*(ARMOUR_ITEMS[it.id]?.repairWear ?? 1);
  const max=it.maxDurability-wear;
  const cost=stock?0:Math.ceil(itemDef(it.id).price*0.42*(ARMOUR_ITEMS[it.id]?.repairCost ?? 1)*(missing/spec)*rung(BIVOUAC.REPAIR,bench));
  return {cost,max,missing,treated,after:treated===missing?max:it.durability+treated-wear,
    ...(stock?{available,spend:Math.ceil(treated),rolls:stock.length}:{})};
}
export function repairQuote(profile,it,kit) {
  return quote(profile,it,kit?rolls(profile):null);
}
export function repair(profile,uid,kit) {
  const at=locate(ctxOf(profile),uid);
  const stock=kit?rolls(profile):null;
  const q=at&&quote(profile,at.item,stock);
  if(!q)return 'That cannot be repaired';
  if(q.missing<0.5)return 'Nothing wrong with it';
  if(kit){
    if(!q.available)return 'You need an Armourer Roll';
    let due=q.spend;
    for(const {grid,entry,left} of stock){
      const used=Math.min(left,due);
      entry.item.left=left-used;
      if(!entry.item.left)grid.items.splice(grid.items.indexOf(entry),1);
      due-=used;
      if(!due)break;
    }
  }else if(!knows(profile,'marchetti'))return NO_MARCHETTI;
  else if(profile.money<q.cost)return 'You cannot afford that';
  else {profile.money-=q.cost;profile.traders.marchetti.spent+=q.cost;}
  if(itemDef(at.item.id).type==='weapon')credit(profile.skills,{maintenance:Math.min(25,Math.floor(q.treated))});
  at.item.maxDurability=q.max;
  at.item.durability=q.after;
  return null;
}

// --- insurance ------------------------------------------------------------------------

export const INSURANCE = { rate: 0.09, minutes: 19 };
const insurable = (it) => isWear(itemDef(it.id)) || ['weapon', 'helmet', 'body', 'backpack'].includes(itemDef(it.id).type);

export function insuranceQuote(profile) {
  let cost = 0;
  for (const it of everyItem({ inv: { ...profile.inv, secure: null } })) if (insurable(it) && !profile.insured.includes(it.uid)) cost += valueOf(it) * INSURANCE.rate;
  return Math.ceil(cost);
}
export function insure(profile) {
  if (!knows(profile, 'marchetti')) return NO_MARCHETTI;
  const cost = insuranceQuote(profile);
  if (!cost) return 'Everything you are wearing is already covered';
  if (profile.money < cost) return 'You cannot afford that';
  profile.money -= cost;
  profile.traders.marchetti.spent += cost;
  for (const it of everyItem({ inv: { ...profile.inv, secure: null } })) if (insurable(it) && !profile.insured.includes(it.uid)) profile.insured.push(it.uid);
  return null;
}
/** Whatever was insured and is still lying on your body when the raid closes comes back. */
export function claim(profile, items, at = Date.now()) {
  const back = items.filter((it) => profile.insured.includes(it.uid));
  const ids = back.map(it => it.uid);
  if (!ids.length) return ids;
  // Consume coverage on loss, before mail collection or the looting check.
  profile.insured = profile.insured.filter(uid => !ids.includes(uid));
  const wait = INSURANCE.minutes * 60000 * rung(BIVOUAC.RETURNS, profile.stations.radio);
  profile.returns.push({ at: at + wait, items: back.map(({pack, ...it}) => ({ ...it, fir: false })), from: 'Marchetti' });
  return ids;
}
/** Hand over anything that is due and fits. */
export function collect(profile, now = Date.now()) {
  let got = 0;
  for (const r of profile.returns) {
    if (r.at > now) continue;
    r.items = r.items.filter((it) => { if (addToGrid(profile.stash, it)) { got++; return false; } return true; });
  }
  profile.returns = profile.returns.filter((r) => r.items.length);
  return got;
}

// --- the Bivouac ------------------------------------------------------------------------

/** Take the finished coins out of the miner, as many as there is room for. */
export function takeCoins(profile, now = Date.now()) {
  const m = profile.miner = settleMiner(profile, now);
  let got = 0;
  while (got < m.ready && addToGrid(profile.stash, makeItem('l-eth'))) got++;
  m.done = Math.max(0, m.done - got);
  return got ? null : m.ready ? 'No room in your stash' : 'Nothing finished yet';
}
const settleMiner = (p, now) => { const { at, done, ready } = mined(p.miner, p.stations.miner, now); return { at, done, ready }; };

/**
 * Hand in parts for the next level of something in the Bivouac, as many as there are and it still needs: one kind of them, or everything.
 * They are spent at once and stay with it. The money is only due when it is built.
 */
export function addParts(profile, id, item) {
  const s = project(id);
  if (!s || !nextOf(profile, s)) return 'Already as good as it gets';
  const needs = stillNeeds(profile, s), ids = Object.keys(needs).filter((k) => !item || k === item);
  if (!ids.length) return 'That is already handed in';
  let got = 0;
  for (const k of ids) {
    const n = usePart(profile, k, Math.min(needs[k], partsFound(profile, k)));
    if (n) { const given = (profile.parts[id] ??= {}); given[k] = (given[k] || 0) + n; got += n; }
  }
  return got ? null : 'Nothing for it in your stash or on your Viper with the raid-find stamp';
}

export function upgrade(profile, id) {
  const s = project(id);
  const lvl = s && (profile.stations[id] || 0);
  if (!s || !s.cost[lvl]) return 'Already as good as it gets';
  const [money] = s.cost[lvl], needs = stillNeeds(profile, s);
  if (profile.money < money) return 'You cannot afford that';
  const have = (item) => partsFound(profile, item);
  for (const [item, n] of Object.entries(needs)) if (have(item) < n) return `Needs ${n} x ${itemDef(item).name} with the raid-find stamp, in your stash or on your Viper`;
  for (const [item, n] of Object.entries(needs)) usePart(profile, item, n);
  if (id === 'miner') profile.miner = settleMiner(profile, Date.now());      // up to now it ran at the old speed
  profile.money -= money;
  profile.stations[id] = lvl + 1; delete profile.parts[id];
  settleLockers(profile);
  if (id === 'shelves'||id==='armory') profile.stash.h=Math.max(profile.stash.h,STASH_ROWS[profile.stations.shelves||0]+(profile.stations.armory||0));
  return null;
}

// --- the flea market --------------------------------------------------------------------

/**
 * One market shared by everyone on this server. Generated sellers keep it stocked; prices
 * wander, and every purchase nudges its item upward, so buying a thing out has a cost.
 */
const market = { drift: {}, offers: [], next: 1, at: 0 };
const NAMES = ['pallasite', 'grey_ivo', 'sevenboots', 'mrs.halloran', 'quietpaul', 'depot_rat', 'ninth_day', 'kettle', 'widow_lane', 'stamps4u'];
const FEE = 0.06;
export const fleaTradable = (d) => !['doc', 'cash', 'money', 'case'].includes(d.type) && d.rarity < 4 && !d.big;

// A browser player's unsold goods live in their own save, never in the host's
// market.json. Only project them onto the shared board while they are here.
// Dedicated servers retain their persistent, offline market.
const stalls = new Map(), tickets = new WeakMap();
export function openStall(p, local) {
  stalls.delete(p.id);
  if (local) {
    const old = market.offers.filter(o => o.owner === p.id);
    if (old.length) {
      // Upgrade existing home listings without paying a second fee or resetting time.
      for (const { item, price, until } of old)
        if (!p.fleaOffers.some(o => o.item.uid === item.uid)) p.fleaOffers.push({ item, price, until });
      saveProfile(p);
      market.offers = market.offers.filter(o => o.owner !== p.id);
      saveMarket();
    }
  }
  // Recheck imported rows before sharing them with other players.
  p.fleaOffers = p.fleaOffers.filter(({ item }, i) => {
    if (i < 6 && fleaTradable(itemDef(item.id))) return true;
    p.returns.push({ at: 0, items: [item], from: 'Line Exchange' });
    return false;
  });
  if (local || p.fleaOffers.length) stalls.set(p.id, p);
}
export function closeStall(id) { stalls.delete(id); }
function board() {
  const rows = [...market.offers];
  for (const p of stalls.values()) for (const entry of p.fleaOffers) {
    if (!tickets.has(entry)) tickets.set(entry, randomHex(12));
    rows.push({ ...entry, id: tickets.get(entry), owner: p.id, who: p.name, entry });
  }
  return rows;
}
function removeOffer(o, seller) {
  if (o.entry) seller.fleaOffers = seller.fleaOffers.filter(row => row !== o.entry);
  else market.offers = market.offers.filter(row => row !== o);
}
export function loadMarket() {
  stalls.clear();
  const m = readJson('market.json');
  if (!m || !Array.isArray(m.offers)) {
    Object.assign(market, { drift: {}, offers: [], held: [], next: 1, at: 0 });
    return;
  }
  // Something listed by a newer copy of the game waits in `held` until this one knows what it is.
  const all = [...m.offers, ...(Array.isArray(m.held) ? m.held : [])].filter((o) => o?.item), known = (o) => hasItem(o.item.id);
  Object.assign(market, { drift: m.drift || {}, next: Number(m.next) || 1, at: Number(m.at) || 0, offers: all.filter(known), held: all.filter((o) => !known(o)) });
}
export function saveMarket() { writeJson('market.json', market); }

export function marketPrice(id) { return Math.round(itemDef(id).price * (market.drift[id] || 1) * 1.08); }

/** Move time along: prices drift, old offers go, new ones appear, player offers may sell. */
export function tickMarket(now = Date.now(), rnd = Math.random, profileOf = () => null, notify = () => {}) {
  if (now - market.at < 60000 && market.offers.length > 20) return;
  market.at = now;
  for (const d of itemsWhere(fleaTradable)) {
    const k = market.drift[d.id] || 1;
    market.drift[d.id] = Math.max(0.6, Math.min(1.7, k + (1 - k) * 0.05 + (rnd() - 0.5) * 0.06));
  }
  const paid = new Set();
  for (const o of board()) {
    if (!o.owner) continue;
    // Real people price things oddly. A bargain goes at once; greed sits there.
    const ratio = o.price / (marketPrice(o.item.id) * (o.item.n || 1) * Math.max(0.3, valueOf(o.item) / (itemDef(o.item.id).price * o.item.n)));
    const expired = now >= o.until;
    if (!expired && rnd() >= Math.max(0, Math.min(0.9, 0.85 - (ratio - 0.8) * 1.5))) continue;
    const seller = profileOf(o.owner);
    if (!seller) continue;
    if (expired) seller.returns.push({ at: 0, items: [o.item], from: 'Line Exchange' });
    else paySeller(seller, o);
    removeOffer(o, seller);
    paid.add(seller);
  }
  market.offers = market.offers.filter(o => o.owner || o.until > now);
  if (paid.size) {
    for (const q of paid) saveProfile(q);
    saveMarket();
    for (const q of paid) notify(q);
  }
  // Only a real death produces an engraved tag. Players can still trade theirs.
  const pool = itemsWhere(d=>d.tag!=='tags' && fleaTradable(d));
  while (market.offers.filter((o) => !o.owner).length < 46) {
    const d = pool[Math.floor(rnd() * pool.length)];
    if (rnd() < d.rarity * 0.2) continue;
    const n = d.stack > 1 ? Math.max(5, Math.round(d.stack * (0.3 + rnd() * 0.7))) : 1;
    const item = makeItem(d.id, { n, condition: 0.55 + rnd() * 0.45, mag: 0, fir: true });
    market.offers.push({ id: market.next++, item, price: Math.max(1, Math.round(valueOf(item) * (market.drift[d.id] || 1) * (0.98 + rnd() * 0.35))), who: NAMES[Math.floor(rnd() * NAMES.length)], until: now + 6e5 + rnd() * 24e5 });
  }
}
export function fleaView(profile) {
  return board().map(o => ({ id: o.id, item: o.item, price: o.price, who: o.who, mine: o.owner === profile.id, player: !!o.owner }))
    .sort((a, b) => b.player - a.player || itemDef(a.item.id).name.localeCompare(itemDef(b.item.id).name) || a.price - b.price);
}
const locked = (p) => (levelOf(p.xp) < FLEA_LEVEL ? `The Line Exchange opens at level ${FLEA_LEVEL}` : null);

function receipt(p,o,side) {
  if(!p.logistics)return;
  p.logistics.history.unshift({id:o.item.id,n:o.item.n,price:o.price,at:Date.now(),side});
  p.logistics.history.length=Math.min(p.logistics.history.length,80);
}
function paySeller(seller, o) {
  receipt(seller,o,'Sold');
  seller.insured = seller.insured.filter(uid => uid !== o.item.uid);
  seller.money += o.price;
  seller.mail.push(`${itemDef(o.item.id).name} sold for ${o.price.toLocaleString('en')} mk`);
}
export function fleaBuy(profile, offerId, profileOf = () => null, notify = () => {}) {
  if (locked(profile)) return locked(profile);
  const o = board().find(q => q.id === offerId);
  if (!o) return 'Somebody got there first';
  const seller = o.owner === profile.id ? profile : o.owner && profileOf(o.owner);
  if (o.owner && !seller) return 'That seller is unavailable';
  if (seller !== profile && o.owner && Date.now() >= o.until) return 'That listing has expired';
  if (o.owner === profile.id) { profile.returns.push({ at: 0, items: [o.item], from: 'Line Exchange' }); }
  else {
    if (profile.money < o.price) return 'You cannot afford that';
    if (!findSpot(profile.stash, o.item)) return 'No room in your stash';
    profile.money -= o.price;
    receipt(profile,o,'Bought');
    // Bought goods lose their provenance, or quests could be finished from a sofa.
    const bought = structuredClone(o.item);
    for (const part of [bought, bought.magazine, ...Object.values(bought.mods || {})]) {
      if (part) { part.uid = newUid(); part.fir = false; }
    }
    addToGrid(profile.stash, bought);
    market.drift[o.item.id] = Math.min(1.7, (market.drift[o.item.id] || 1) * 1.02);
    if (seller) paySeller(seller, o);
  }
  removeOffer(o, seller);
  if (seller && seller !== profile) { saveProfile(seller); notify(seller); }
  return null;
}
export function fleaFee(price) { return Math.ceil(price * FEE); }
export function fleaList(profile, uid, price) {
  if(fixed(profile,locate(profile,uid)?.item))return 'Unlock this item first';
  if (locked(profile)) return locked(profile);
  const at = locate({ stash: profile.stash }, uid);
  if (!at) return 'List things from your stash';
  if (at.item.funds?.length || at.item.cash) return 'Empty the wallet first';
  if (at.item.keys?.length) return KEYS_ON;
  if (isFull(at.item)) return 'Empty it first';
  if (!at.item.fir) return 'Only things found in a raid can be listed';
  if (!fleaTradable(itemDef(at.item.id))) return 'Nobody will touch that';
  price = Math.floor(price);
  if (!(price > 0 && price < 1e8)) return 'Name a sensible price';
  if (board().filter((o) => o.owner === profile.id).length >= 6) return 'Six offers at a time';
  if (profile.money < fleaFee(price)) return 'You cannot cover the listing fee';
  profile.money -= fleaFee(price);
  takeItem({ stash: profile.stash }, uid);
  const entry = { item: at.item, price, until: Date.now() + 36e5 };
  if (stalls.has(profile.id)) profile.fleaOffers.push(entry);
  else market.offers.push({ ...entry, id: market.next++, who: profile.name, owner: profile.id });
  return null;
}

// One transaction, even if several stacks or nested cases supply the materials.
export function craft(p,id,now=Date.now()) {
  const r=RECIPES.find(q=>q.id===id);
  if(!r)return 'Unknown recipe';
  if((p.stations[r.station]||0)<r.level)return 'Upgrade the station first';
  if(craftLevel(p)<skillFor(r))return 'Needs Crafting level '+skillFor(r);
  const stash=structuredClone(p.stash),bag=structuredClone(p.inv.bag),parcels=[];
  const err=putOnBench(p,r,stash,parcels,now,bag);
  if(err)return err;
  p.stash=stash;p.inv.bag=bag;p.returns.push(...parcels);learn(p,r);
  return null;
}
/** A point for each minute it takes, given at the start and taken back if it is stopped. The same for everybody, however fast they are. */
export function learn(p,r,sign=1){
  if(p.skills)p.skills.craft=Math.max(0,Math.min(SKILLS.craft.per*100,(p.skills.craft||0)+sign*minutesOf(r)));
}
/**
 * The parts leave `stash` now, and the backpack where the stash is short of them (never the pockets or the rig: that is the kit for the next raid), and what they become is a parcel in the mail that is due later: the clock runs whether anybody is here or not.
 * Made only of things found in raids it counts as found: that is the whole use of making a part somebody asks for. Otherwise what was bought goes first.
 */
export function putOnBench(p,r,stash,parcels,now,bag=null){
  const from=[stash,bag].filter(Boolean), take=(key,n,fir,plain)=>from.reduce((got,g)=>got<n?got+consume([g],key,n-got,fir,plain):got,0);
  const mine=[...making(p,r.station),...parcels.filter(q=>q.job.station===r.station)];
  if(mine.filter(q=>q.at>now).length>=CRAFT.LINE)return 'Finish something at this station first';
  const needs=Object.entries(r.needs), fir=needs.every(([key,n])=>foundInGrids(from,key)>=n), used=[];
  for(const [key,n] of needs){
    const bought=fir?0:Math.min(n,take(key,n,false,true));
    if(bought+take(key,n-bought,fir)!==n)return 'Missing '+itemDef(key).name;
    if(bought)used.push([key,bought,false]);
    if(n>bought)used.push([key,n-bought,true]);
  }
  const start=Math.max(now,...mine.map(q=>q.at));
  parcels.push({at:start+minutesOf(r,p)*60000,from:'Workshop',items:yieldOf(p,r).map(n=>makeItem(r.id,{n,mag:0,fir})),job:{id:r.id,station:r.station,start,used}});
  return null;
}
/** Take something off the bench again, with the parts back. What was waiting behind it moves up. */
export function unmake(p,at,id,now=Date.now()){
  const parcel=making(p).find(q=>q.at===at&&q.job.id===id&&q.at>now);
  if(!parcel)return 'That is finished. It is in the Mail';
  const {station,start,used}=parcel.job, back=used.map(([key,n,fir])=>({key,n,fir})), stash=structuredClone(p.stash);
  for(const {key,n,fir} of back)for(let k=0;k<n;k++)if(!addToGrid(stash,makeItem(key,{fir})))return 'Make room in your stash first';
  const saved=parcel.at-Math.max(start,now);
  p.stash=stash;p.returns=p.returns.filter(q=>q!==parcel);learn(p,RECIPES.find(r=>r.id===id),-1);
  for(const q of making(p,station))if(q.at>at){q.at-=saved;q.job.start-=saved;}
  return null;
}

// Convert a chosen surplus find, even from a case. Commit only if its
// replacement fits. The output is never credited as found in raid.
export function reclaim(p,uid){
  if(fixed(p,locate(p,uid)?.item))return 'Unlock this item first';
  const stash=structuredClone(p.stash);
  const it=takeItem({stash},uid,true);
  const output=it&&itemDef(it.id).exchange;
  if(!output)return 'Choose a supply find in your stash';
  if(!addToGrid(stash,makeItem(output)))return 'Make room in your stash first';
  p.stash=stash;
  return null;
}
