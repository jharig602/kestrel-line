import { fieldRecipes, materials } from '../shared/items/fieldWork.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { locate, takeItem } from '../shared/items/inventory.js';
import { worthEating, swallow } from '../shared/sim/strain.js';
import { S2C } from '../shared/net/protocol.js';

function matches(inv,recipe,uids) {
  return Array.isArray(uids)&&uids.length===recipe.needs.length&&
    materials(inv,recipe).every((item,i)=>item&&item.uid===uids[i]);
}

export function prepareWork(p,m) {
  const recipe=fieldRecipes.find(r=>r.id===m.recipe);
  if(!recipe)return 'Unknown recipe';
  if(!matches(p.inv,recipe,m.inputs))return 'Check the supplies in your pockets and bag';
  if(recipe.id==='stew'&&(p.warmth??100)>=99&&!worthEating(p.actor,itemDef('l-tin').eat))
    return 'Already warm and full';
  return {kind:'craft',motion:recipe.id==='stew'?'eat':'sort',label:recipe.name,
    time:recipe.time,recipe,inputs:m.inputs.slice(),taken:p.stats.taken};
}

export function finishWork(p,act) {
  const {recipe,inputs}=act;
  if(!matches(p.inv,recipe,inputs))return 'Supplies changed · Nothing used';
  const ctx={inv:p.inv};
  if(recipe.result){
    // Swap in place even if every slot is occupied. Keep the result out
    // of found-in-raid objectives, salvage value and medical contracts.
    const slot=locate(ctx,inputs[0]).entry;
    const item=makeItem(recipe.result,{left:1});
    slot.item=item;
    p.own.uids.add(item.uid);
    for(const uid of inputs.slice(1))takeItem(ctx,uid);
  }else{
    for(const uid of inputs)takeItem(ctx,uid);
    swallow(p.actor,itemDef('l-tin').eat);
    p.warmth=Math.min(100,(p.warmth??100)+40);
    p.stats.ate=(p.stats.ate||0)+1;
    const used=p.stats.consumed||={};
    used['l-tin']=(used['l-tin']||0)+1;
  }
  const text=recipe.result?itemDef(recipe.result).name+' ready':'Hot stew · Warmth '+Math.round(p.warmth)+'%';
  p.conn.send({t:S2C.NOTE,soft:true,text});
  return null;
}
