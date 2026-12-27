import { everyItem, moveItem, locate } from './inventory.js';
import { itemDef, valueOf, fitsMag } from './registry.js';
import { AMMO } from './ammo.js';
import { WEAPONS } from './weapons.js';

export const essentials=['med-bandage','med-tourniquet','med-splint','med-mend','l-water','l-rusks','wallet','keyring'];
export function dumpRules(raw={}) {
  const limit=(n,d)=>[0,1,2,3,4,99].includes(n)?n:d;
  return {secondary:raw?.secondary!==false,sidearm:raw?.sidearm!==false,secure:raw?.secure===true,
    ammo:limit(raw?.ammo,2),mags:limit(raw?.mags,2),grenades:limit(raw?.grenades,0)};
}

// Take one stack per distinct calibre first. Prefer the selected load, then
// the fullest compatible stack. Mixed magazines remain sealed throughout.
export function keepForKit(inv,r,squad) {
  const {primary,secondary,sidearm,helmet,body,backpack}=inv.equip;
  const guns=[primary,r.secondary && secondary,r.sidearm && sidearm].filter(Boolean);
  const keep=new Set([...guns,helmet,body,backpack].filter(Boolean));
  const loose=[...everyItem({inv})].filter(it=>!Object.values(inv.equip).includes(it));
  if(r.secure) for(const e of inv.secure?.items||[]) keep.add(e.item);
  function pick(match,n,score=valueOf) {
    const pool=loose.filter(match).sort((a,b)=>Number(keep.has(b))-Number(keep.has(a))||score(b)-score(a));
    for(const it of pool.slice(0,n))keep.add(it);
  }
  for(const id of essentials) pick(it=>it.id===id,1);
  pick(it=>itemDef(it.id).pool,1);
  if(squad)pick(it=>itemDef(it.id).revive,1);
  pick(it=>itemDef(it.id).type==='grenade',r.grenades);
  for(const gun of guns)pick(it=>fitsMag(gun,it)&&it.mag>0,r.mags,it=>it.mag);
  const queue=[];
  for(const cal of new Set(guns.map(g=>WEAPONS[g.id].calibre))) {
    const stacks=loose.filter(it=>AMMO[it.id]?.calibre===cal);
    const score=it=>Number(keep.has(it))*1000+Number(guns.some(g=>it.id===g.ammoId))*100+it.n;
    queue.push(stacks.sort((a,b)=>score(b)-score(a)));
  }
  const rounds=[];
  while(queue.some(q=>q.length))for(const q of queue)if(q.length)rounds.push(q.shift());
  for(const it of rounds.slice(0,r.ammo))keep.add(it);
  return keep;
}

// Preview and execution use the same inventory checks. Only whole stacks
// move. Worn packs moved by Empty all can hold overflow in the stash.
export function planDump(p,options,squad=false) {
  const ctx=structuredClone({inv:p.inv,stash:p.stash});
  const keep=options?.all===true?new Set():keepForKit(ctx.inv,dumpRules(options),squad);
  const area=it=>itemDef(it.id).w*itemDef(it.id).h;
  const candidates=[...everyItem({inv:ctx.inv})].filter(it=>!keep.has(it)).sort((a,b)=>area(b)-area(a));
  const moved=[],blocked=[];
  for(const it of candidates) {
    const at=locate(ctx,it.uid);
    // The pack may already have moved. Try to lay its contents out separately.
    const inside=at.root==='stash';
    const row={id:it.id,n:it.n,uid:it.uid};
    const err=moveItem(ctx,it.uid,{c:'stash'});
    if(err&&!inside)blocked.push(row);
    else moved.push(row);
  }
  return {ctx,moved,blocked};
}

export function dump(p,m) {
  if(!m.rules || typeof m.rules!=='object')return 'Choose a dump mode';
  const {ctx,moved}=planDump(p,m.rules,m.squad===true);
  if(!moved.length)return 'Nothing fits in your stash';
  if(!Array.isArray(m.ids)||m.ids.length!==moved.length||moved.some((it,i)=>it.uid!==m.ids[i]))
    return 'Inventory changed. Open Dump again.';
  Object.assign(p,ctx);
  return null;
}
