import { reserve, rotation } from '../shared/data/rotation.js';
import { itemsWhere, itemDef, hasItem, makeItem, fitsMag, fitsPart, newUid, capacityOf } from '../shared/items/registry.js';
import { addToGrid, allowedIn, canPlace, EQUIP_SLOTS, compatibleWear, fitsSlot, gridsIn, makeInvGrid, makeInventory } from '../shared/items/inventory.js';
import { AMMO } from '../shared/items/ammo.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { loadOrder, pushRounds } from '../shared/items/feed.js';
import { TRADERS, knows, loyaltyOf } from '../shared/data/traders.js';
import { buyPrice } from './economy.js';

const recipe = it => ({
  id:it.id,n:it.n||1,
  ...(it.mag!==undefined ? { rounds:loadOrder(it).map(([id,n])=>[id,n]) } : {}),
  ...(it.mods ? { parts:Object.values(it.mods).filter(Boolean).map(m=>m.id), mag:it.magazine?.id||null } : {})
});
export function capture(inv,name) {
  const rows=[];
  for(const slot of EQUIP_SLOTS) if(inv.equip[slot]) rows.push({slot,...recipe(inv.equip[slot])});
  for(const [area,g] of [['rig',inv.equip.body?.pack],['pockets',inv.pockets],['bag',inv.bag]])
    for(const {item,x,y,r} of g?.items||[]) rows.push({area,x,y,r:r||0,...recipe(item)});
  return {name,rows};
}
const valid=slot=>Number.isInteger(slot)&&slot>=0&&slot<4;
export function saveKit(p,{slot,name,erase}) {
  if(!valid(slot))return 'Choose a preset';
  const next=capture(p.inv,String(name||'').trim().slice(0,22)||'Kit '+(slot+1));
  if(!erase&&!next.rows.length)return 'Equip your kit first';
  (p.loadouts||={})[slot]=erase?null:next;
  return null;
}
function seller(p,id,n) {
  const eligible=TRADERS.filter(t=>knows(p,t.id)&&t.stock.some(([tier,...stock])=>
    tier<=loyaltyOf(p.traders[t.id])&&stock.includes(id)));
  return eligible.map(t=>({from:t.id,cost:buyPrice(p,t,id,n)})).sort((a,b)=>a.cost-b.cost)[0];
}

// The client names a recipe. The host plans every move and purchase in isolation.
// A failed quote, a full stash or an old confirmation never changes the live kit.
function plan(p,slot,budget) {
  const set=slot==='last'?p.lastKit:valid(slot)&&p.loadouts?.[slot];
  if(!set?.rows?.length||set.rows.length>120)throw Error('No saved loadout');
  const {inv:old,stash}=structuredClone({inv:p.inv,stash:p.stash});
  const inv=makeInventory(), loose=[], stock=[], purchases=[], missing=new Set(), swaps=new Set();
  inv.secure=old.secure;
  inv.pockets=makeInvGrid(old.pockets.w,old.pockets.h);
  for(const g of [old.pockets,old.bag,old.equip.body?.pack])
    for(const {item} of g?.items||[]) loose.push(item);
  if(old.equip.body)delete old.equip.body.pack;
  loose.unshift(...Object.values(old.equip).filter(Boolean));
  for(const [,g] of gridsIn({stash})) for(const entry of g.items)stock.push({entry,g});
  let total=0;
  function take(id,n=1) {
    const d=itemDef(id);
    if(!Number.isInteger(n)||n<1||n>d.stack)throw Error('Invalid stack');
    const result=[];
    for(const fir of [false,true]) {
      for(const it of [...loose,...stock.map(s=>s.entry.item)]) {
        if(it.id!==id||!!it.fir!==fir||it.pack?.items.length||!n)continue;
        const count=Math.min(n,it.n||1);
        if((it.n||1)>count) {
          it.n-=count;
          result.push({...it,n:count,uid:newUid()});
        } else {
          const i=loose.indexOf(it);
          if(i>=0)loose.splice(i,1);
          else {
            const [{entry,g}]=stock.splice(stock.findIndex(s=>s.entry.item===it),1);
            g.items.splice(g.items.indexOf(entry),1);
          }
          result.push(it);
        }
        if(!(n-=count))break;
      }
      if(!n)break;
    }
    if(n) {
      const offer=seller(p,id,n);
      if(!offer)missing.add(id);
      else { purchases.push({id,n,...offer});total+=offer.cost; }
      result.push(makeItem(id,{mag:0,n}));
    }
    const first=result[0];
    for(const it of result.slice(1)){first.n+=it.n;first.fir=!!first.fir&&!!it.fir;}
    return first;
  }
  // Only substitute compatible ammunition, never a different gun or magazine.
  function preferred(id) {
    if(!budget||!AMMO[id])return id;
    const base=seller(p,id,1)?.cost??Infinity;
    const best=Object.keys(AMMO).filter(k=>AMMO[k].calibre===AMMO[id].calibre)
      .map(k=>({k,c:seller(p,k,1)?.cost??Infinity})).sort((a,b)=>a.c-b.c)[0];
    if(best.c>=base)return id;
    swaps.add(id+' '+best.k);
    return best.k;
  }
  const work=[];
  for(const row of set.rows) {
    if(!Number.isInteger(row.n)||row.n<1||!hasItem(row.id))throw Error('One of these items is no longer available');
    const d=itemDef(row.id);
    if(!['weapon','magazine'].includes(d.type))continue;
    if(row.n!==1)throw Error('Invalid equipment count');
    const it=take(row.id);
    for(const [id,n] of loadOrder(it)) for(let left=n;left>0;left-=itemDef(id).stack)
      loose.push(makeItem(id,{n:Math.min(left,itemDef(id).stack)}));
    it.mag=0;delete it.layers;
    if(d.type==='weapon') {
      if(it.magazine&&it.magazine.id!==row.mag)loose.push({...it.magazine,n:1,mag:0,ammoId:it.ammoId});
      if(d.magId&&it.magazine?.id!==row.mag)it.magazine=null;
      loose.push(...Object.values(it.mods||{}).filter(Boolean));it.mods={};
    }
    work.push([row,it]);
  }
  for(const [row,it] of work) {
    const d=itemDef(it.id);
    if(d.type==='weapon'){
      if(row.mag&&it.magazine?.id!==row.mag){
        if(!d.magId||!hasItem(row.mag)||!fitsMag(it,{id:row.mag}))throw Error('Incompatible magazine');
        // Prefer the original empty insert over a loaded spare in storage.
        const index=loose.findIndex(v=>v.id===row.mag&&!v.mag);
        const mag=index<0?take(row.mag):loose.splice(index,1)[0];
        for(const [id,n] of loadOrder(mag))for(let left=n;left>0;left-=itemDef(id).stack)
          loose.push(makeItem(id,{n:Math.min(left,itemDef(id).stack)}));
        it.magazine={id:mag.id,uid:mag.uid,fir:mag.fir};
      }
      for(const id of row.parts||[]) {
        if(!hasItem(id)||!fitsPart(it,{id})||it.mods[itemDef(id).slot])throw Error('Incompatible attachment');
        it.mods[itemDef(id).slot]=take(id);
      }
    }
    const spec=WEAPONS[d.gunId||it.id];
    for(const [id,n] of row.rounds||[]) {
      if(!Number.isInteger(n)||n<1||!AMMO[id]||AMMO[id].calibre!==spec.calibre||
          (d.magId&&!it.magazine)||it.mag+n>capacityOf(it))throw Error('Incompatible ammunition');
      const use=preferred(id);
      for(let left=n;left>0;left-=itemDef(use).stack)take(use,Math.min(left,itemDef(use).stack));
      pushRounds(it,use,n);
    }
  }
  for(const row of set.rows) {
    const it=work.find(w=>w[0]===row)?.[1]||take(preferred(row.id),row.n);
    if(row.slot) {
      if(!EQUIP_SLOTS.includes(row.slot)||!fitsSlot(row.slot,it)||!compatibleWear(inv.equip,row.slot,it)||inv.equip[row.slot])throw Error('Check equipment slots');
      inv.equip[row.slot]=it;
      if(row.slot==='backpack'){inv.bag=makeInvGrid(...itemDef(it.id).grid);delete it.pack;}
      if(row.slot==='body'&&itemDef(it.id).grid)it.pack=makeInvGrid(...itemDef(it.id).grid);
    } else {
      const {x,y,r,area}=row, holder=area==='rig'?inv.equip.body:null;
      const grid=holder?holder.pack:['bag','pockets'].includes(area)&&inv[area];
      if(!grid||![x,y].every(Number.isInteger)||![0,1].includes(r)||!allowedIn(area,it,holder)||
          !canPlace(grid,it,x,y,r))throw Error('Check space in '+area);
      grid.items.push({item:it,x,y,r});
    }
  }
  for(const item of loose.sort((a,b)=>itemDef(b.id).w*itemDef(b.id).h-itemDef(a.id).w*itemDef(a.id).h))
    if(!addToGrid(stash,item))throw Error('Make room in your stash for '+itemDef(item.id).name);
  const alternatives=[];
  for(const id of missing){
    const d=itemDef(id);
    const pick=itemsWhere(alt=>{
      if(alt.type!==d.type||alt.price>=d.price)return false;
      if(d.type==='ammo')return AMMO[id].calibre===AMMO[alt.id].calibre;
      if(d.type==='weapon')return !!alt.sidearm===!!d.sidearm&&WEAPONS[id].calibre===WEAPONS[alt.id].calibre;
      if(d.type==='magazine')return d.gunId===alt.gunId;
      if(d.type==='med')return !!d.pool===!!alt.pool&&!!d.revive===!!alt.revive;
      return ['helmet','body','backpack'].includes(d.type);
    }).map(x=>({id:x.id,offer:seller(p,x.id,1)})).filter(x=>x.offer).sort((a,b)=>a.offer.cost-b.offer.cost)[0];
    if(pick)alternatives.push({insteadOf:id,...pick});
  }
  const error=missing.size?'Unavailable · '+[...missing].map(id=>itemDef(id).name).join(', '):
    total>p.money?'Not enough money':reserve(p,purchases);
  return {stash,inv,quote:{total,purchases,error,alternatives,swaps:[...swaps],name:set.name}};
}
export function kitQuote(p,m) {
  try{return plan(p,m.slot,m.budget===true).quote;}
  catch(e){return {error:e.message};}
}
export function applyKit(p,m) {
  try{
    const {stash,inv,quote}=plan(p,m.slot,m.budget===true);
    if(quote.error)return quote.error;
    if(JSON.stringify(quote)!==JSON.stringify(m.quote))return 'Loadout changed. Review the price again.';
    const shortage=reserve(p,quote.purchases,rotation(),true);
    if(shortage)return shortage;
    for(const row of quote.purchases)p.traders[row.from].spent+=row.cost;
    p.money-=quote.total;
    p.inv=inv;p.stash=stash;
    return null;
  }catch(e){return e.message;}
}
