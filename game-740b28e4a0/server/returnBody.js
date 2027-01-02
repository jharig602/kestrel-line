import { makeRng } from '../shared/core/rng.js';
import { everyItem, takeItem } from '../shared/items/inventory.js';
import { mapIds } from '../shared/world/maps/index.js';

// A living raid owns the corpse. The save owns only a marker until we can
// move the surviving items out of that corpse. Never copy loot into a save.
const sources = new Map();
const list=x=>Array.isArray(x)?x:[];
export function itemTree(item) {
  if (!item || typeof item !== 'object') return [];
  return [item, ...list(item.pack?.items).flatMap(e=>itemTree(e?.item)),
    ...list(item.keys).flatMap(itemTree), ...list(item.funds).flatMap(e=>itemTree(e?.item)),
    ...Object.values(item.mods || {}).flatMap(itemTree), ...itemTree(item.magazine)];
}
export function mendReturnBody(r, seen, sound) {
  if (!r || !mapIds().includes(r.map) || ![r.x,r.y,r.z,r.seed].every(Number.isFinite) || r.x<0 || r.y<0 || r.z<0) return null;
  const items=[];
  for (const it of Array.isArray(r.items)?r.items:[]) {
    const tree=itemTree(it), ids=tree.map(x=>x.uid);
    if (!tree.length || ids.some(id=>!id||seen.has(id)) || new Set(ids).size!==ids.length) continue;
    try { const fixed=sound(it); if(fixed){for(const x of itemTree(fixed)){seen.add(x.uid);x.fir=false;}items.push(fixed);} } catch {}
  }
  return { ...r, items, pending:!!r.pending };
}
export function rememberBody(p, player, result, insured) {
  const raid=player.raidRef, corpse=raid.ground.get(result.corpseId);
  if (!corpse?.grid || !['killed','missing'].includes(result.how)) return;
  const seed=(raid.seed ^ Math.imul(player.actor.id,0x5f3759df))>>>0, rng=makeRng(seed);
  const killer=raid.bots.find(b=>b.actor.id===player.killerId);
  // A known NPC's face and team can return in ordinary population seats.
  // Never reproduce a real player's character or copy anyone's equipment.
  const killerTeam=killer&&['scav','contractor'].includes(killer.kind)&&!killer.employer?
    [killer,...raid.bots.filter(b=>b!==killer&&killer.squad&&b.squad===killer.squad&&b.kind===killer.kind&&!b.employer)].slice(0,5)
      .map(b=>({name:b.actor.name,face:b.actor.face,kind:b.kind,hawk:!!b.actor.hawk})):null;
  p.returnBody={map:raid.mapId,x:corpse.x,y:corpse.y,z:corpse.z||0,seed,
    looks:structuredClone(corpse.looks),fall:structuredClone(corpse.fall),items:[],pending:true,
    name:player.name,camp:rng.chance(.4),killer:killerTeam?.[0]?.name||null,killerTeam};
  const excluded=new Set([...insured,...(p.rivals||[]).map(r=>r.gun?.uid).filter(Boolean)]);
  sources.set(p.id,{raid,corpseId:result.corpseId,record:p.returnBody,excluded});
}
export function settleBody(p) {
  const record=p.returnBody;
  if (!record?.pending) return false;
  const source=sources.get(p.id);
  if (!source || source.record!==record) {
    // A host restart may have destroyed the old live raid. Do not restore a
    // speculative copy that somebody could already have extracted with.
    record.pending=false; return true;
  }
  const body=source.raid.ground.get(source.corpseId), ctx={loot:body?.grid};
  if (body?.grid) {
    const rng=makeRng(record.seed ^ 0x43bc29);
    const candidates=[...everyItem(ctx)].filter(it=>!['l-tags','l-scav-tags'].includes(it.id)&&
      !itemTree(it).some(x=>source.excluded.has(x.uid)));
    const ordered=rng.shuffle(candidates);
    const keep=Math.round(ordered.length*rng.range(.4,.7));
    // Unpack first where possible; takeItem refuses a still-filled container.
    for(const it of ordered.slice(0,keep).sort((a,b)=>itemTree(a).length-itemTree(b).length)){
      const moved=takeItem(ctx,it.uid,true);
      if(moved){for(const part of itemTree(moved))part.fir=false;record.items.push(moved);}
    }
    // A chosen pack may still contain an item left to the old raid. If
    // it could not be moved safely, select another actual remaining item.
    for(const it of ordered)if(record.items.length<keep){
      const moved=takeItem(ctx,it.uid,true);
      if(moved){for(const part of itemTree(moved))part.fir=false;record.items.push(moved);}
    }
    source.raid.bodyChanged?.(source.corpseId);
  }
  record.pending=false;sources.delete(p.id);return true;
}
export function settleRaidBodies(raid, load, save, closed=false) {
  if (!closed&&[...raid.players.values()].some(p=>!p.over)) return;
  for (const [id,source] of sources) if(source.raid===raid){
    const p=load(id);
    if(p&&settleBody(p))save(p);
    else sources.delete(id);
  }
}
export function takeReturnBody(p, raid) {
  const record=p.returnBody;
  if(!record||raid.mapId!==record.map||sources.get(p.id)?.raid===raid)return null;
  settleBody(p);
  p.returnBody=null;
  return record;
}
