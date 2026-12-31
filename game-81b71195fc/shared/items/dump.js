import { everyItem, moveItem, locate } from './inventory.js';
import { ITEMS, itemDef, valueOf, fitsMag } from './registry.js';
import { AMMO } from './ammo.js';
import { WEAPONS } from './weapons.js';

export const essentials=['wallet','keyring'];
const fixes=(d,what)=>!!d.fixes?.includes(what);
// Everything used up in a raid belongs to exactly one of these: the first that says yes. Going by what an item does,
// not by name, means one added later is counted without anybody having to remember this file.
export const SUPPLIES=[
  {id:'revive',name:'Revives',is:d=>!!d.revive},
  {id:'heal',name:'Healing kits',is:d=>!!d.pool},
  {id:'repair',name:'Limb repair',is:d=>fixes(d,'blacked')},
  {id:'splint',name:'Splints',is:d=>fixes(d,'fracture')},
  {id:'heavy',name:'Heavy bleeds',is:d=>fixes(d,'heavy-bleed')},
  {id:'light',name:'Light bleeds',is:d=>fixes(d,'light-bleed')},
  {id:'pain',name:'Painkillers',is:d=>d.buff==='pain'},
  {id:'stim',name:'Injectors',is:d=>d.type==='med'},
  {id:'food',name:'Food',is:d=>!!d.eat&&d.eat.food>Math.max(0,d.eat.water),score:it=>itemDef(it.id).eat.food},
  {id:'drink',name:'Drink',is:d=>!!d.eat,score:it=>itemDef(it.id).eat.water},
];
export const supplyOf=id=>SUPPLIES.find(s=>s.is(itemDef(id)))||null;
const worth=(s,rules)=>{const by=s.score||valueOf;return rules.cheap?it=>-valueOf(it):by;};

export function dumpRules(raw={}) {
  const limit=(n,d)=>[0,1,2,3,4,99].includes(n)?n:d;
  const always=Array.isArray(raw?.always)?raw.always.filter(id=>typeof id==='string'&&Object.hasOwn(ITEMS,id)):[];
  return {secondary:raw?.secondary!==false,sidearm:raw?.sidearm!==false,secure:raw?.secure===true,
    ammo:limit(raw?.ammo,2),mags:limit(raw?.mags,2),grenades:limit(raw?.grenades,0),
    ...Object.fromEntries(SUPPLIES.map(s=>[s.id,limit(raw?.[s.id],1)])),
    cheap:raw?.cheap===true,always:[...new Set(always)].slice(0,60)};
}

/**
 * What Kit Up still has to fetch: for each kind, how many are missing and what could fill it, first choice first, so
 * that something smaller can go in when the first choice has no room. "All" is for Dump; nobody wants the whole pantry on them.
 */
export function kitNeeds(p,options,squad=false) {
  const r=dumpRules(options),on=[...everyItem({inv:p.inv})],needs=[];
  let stash=[...everyItem({stash:p.stash})];
  const add=(is,n,score=valueOf)=>{
    const short=n-on.filter(is).length;
    const from=stash.filter(is).sort((a,b)=>score(b)-score(a));
    if(short<=0||!from.length)return;
    needs.push({n:short,uids:from.map(it=>it.uid)});
    // Counted from here on, so something always kept is not fetched again for its kind.
    const first=from.slice(0,short);on.push(...first);stash=stash.filter(it=>!first.includes(it));
  };
  for(const id of [...essentials,...r.always])add(it=>it.id===id,1);
  for(const s of SUPPLIES)if(s.id!=='revive'||squad)add(it=>supplyOf(it.id)===s,r[s.id]===99?1:r[s.id],worth(s,r));
  add(it=>itemDef(it.id).type==='grenade',r.grenades===99?1:r.grenades);
  return needs;
}

// Take one stack per distinct calibre first. Prefer the selected load, then
// the fullest compatible stack. Mixed magazines remain sealed throughout.
export function keepForKit(inv,r,squad) {
  const {primary,secondary,sidearm,...worn}=inv.equip;
  const guns=[primary,r.secondary && secondary,r.sidearm && sidearm].filter(Boolean);
  // Whatever else is worn stays on, by leaving out the guns and not by naming the slots: ears, eyes, face, hands and feet came later and were packed away.
  const keep=new Set([...guns,...Object.values(worn)].filter(Boolean));
  const loose=[...everyItem({inv})].filter(it=>!Object.values(inv.equip).includes(it));
  if(r.secure) for(const e of inv.secure?.items||[]) keep.add(e.item);
  function pick(match,n,score=valueOf) {
    const pool=loose.filter(match).sort((a,b)=>Number(keep.has(b))-Number(keep.has(a))||score(b)-score(a));
    for(const it of pool.slice(0,n))keep.add(it);
  }
  for(const id of essentials) pick(it=>it.id===id,1);
  for(const id of r.always||[]) pick(it=>it.id===id,99);
  for(const s of SUPPLIES)if(s.id!=='revive'||squad)pick(it=>supplyOf(it.id)===s,r[s.id]??1,worth(s,r));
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
