// An offer is a temporary snapshot, never escrow. The host re-reads both
// stashes on every edit and confirmation and saves only the complete swap.
import { itemDef, newUid } from '../shared/items/registry.js';
import { addToGrid, locate, nested, takeItem } from '../shared/items/inventory.js';
import { fixed } from '../shared/data/logistics.js';
import { saveProfile } from './profiles.js';
import { rememberItems } from './logistics.js';

let serial=0;
function reserve(p,uid){
  const at=locate({stash:p.stash},uid),it=at?.item;
  if(!at?.entry||!it.fir||fixed(p,it)||p.insured.includes(uid)||it.pack?.items.length||it.keys?.length||it.cash||it.funds?.length)return null;
  if([...nested(p.stash)].some(([g,up])=>g===at.grid&&up.some(e=>fixed(p,e))))return null;
  return it;
}
function summary(it){
  if(!it)return null;
  const {id,n,left,durability,maxDurability,mag,ammoId}=it;
  return {id,n,left,durability,maxDurability,mag,ammoId,magazine:it.magazine?.id,
    mods:Object.values(it.mods||{}).filter(Boolean).map(m=>m.id)};
}
export function clearTrade(s,id){
  if(s?.trades)s.trades=s.trades.filter(t=>!t.sides.some(side=>side.id===id));
}
function active(s,id){
  if(!s.trades)return;
  s.trades=s.trades.filter(t=>t.until>Date.now());
  return s.trades.find(t=>t.sides.some(side=>side.id===id));
}
export function tradeView(s,id){
  const t=active(s,id);
  if(!t)return null;
  const me=t.sides.find(side=>side.id===id),other=t.sides.find(side=>side!==me);
  return {revision:t.revision,seat:other.seat,mine:summary(me.item),theirs:summary(other.item),
    confirmed:me.ready,accepted:other.ready,until:t.until};
}
export function swap(s,conn,other,m){
  const users=[conn,other],people=users.map(c=>c.profile);
  const [p,q]=people;
  let t=active(s,p.id);
  if(t&&(!t.sides.some(x=>x.id===q.id)||t.revision!==m.revision))return 'Trade changed. Review both offers again';
  if(!t&&(m.do!=='offer'||m.revision!=null))return 'Trade expired or cancelled';
  if(m.do==='cancel'){clearTrade(s,p.id);return null;}
  if(!t&&active(s,q.id))return 'That player has another trade open';
  if(!t){
    t={sides:people.map(({id})=>({id,seat:s.members.find(side=>side.id===id).seat}))};
  }
  const sides=people.map(user=>t.sides.find(x=>x.id===user.id));
  for(const [i,side] of sides.entries())if(side.item){
    const current=reserve(people[i],side.item.uid);
    if(!current||JSON.stringify(current)!==JSON.stringify(side.item)){
      clearTrade(s,p.id);return 'An offered item changed. Start a new trade';
    }
  }
  if(m.do==='offer'){
    const it=reserve(p,m.uid);
    if(!it)return 'Offer an unlocked, uninsured raid find from your stash. Empty containers first';
    sides[0].item=structuredClone(it);
    t.revision=++serial;t.until=Date.now()+120000;
    for(const side of sides)side.ready=false;
    if(!(s.trades??=[]).includes(t))s.trades.push(t);
    return null;
  }
  if(m.do!=='confirm'||sides[0].ready)return 'Waiting for the other player';
  if(!sides[1].ready){sides[0].ready=true;return null;}
  const drafts=people.map(user=>structuredClone(user));
  const items=sides.map((side,i)=>side.item&&takeItem({stash:drafts[i].stash},side.item.uid,true));
  for(const [i,side] of sides.entries()){
    if(!side.item)continue;
    const it=items[i],to=drafts[1-i];
    if(!it)return 'Empty the offered gear first';
    for(const part of [it,it.magazine,...Object.values(it.mods||{})])if(part)part.uid=newUid();
    const receipt=people[i].name+' traded '+itemDef(it.id).name+' ×'+it.n+' · raid find';
    rememberItems(to,[it]);
    if(!addToGrid(to.stash,it))return 'Both players need room in their stash';
    to.mail.push(receipt);
    drafts[i].mail.push('Traded '+itemDef(it.id).name+' ×'+side.item.n+' to '+to.name);
  }
  try{for(const draft of drafts)saveProfile(draft);}
  catch{
    for(const original of people)try{saveProfile(original);}catch{}
    clearTrade(s,p.id);
    return 'Trade could not be saved';
  }
  people.forEach((person,i)=>Object.assign(person,drafts[i]));
  clearTrade(s,p.id);
  for(const user of users)user.flushSave?.();
  return null;
}
