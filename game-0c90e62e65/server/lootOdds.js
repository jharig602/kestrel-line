// Odds below are relative within a grade. Adding another Exotic cannot
// increase the chance of rolling Exotic, or dilute a protected hand-in.
import { itemDef, makeItem } from '../shared/items/registry.js';

export const itemWeights = {
  'g-bottle':.28,
  'l-goldbar':.55, 'l-crypto':.68, 'l-circuit':1.4, 'l-whistle':1.25,
  'l-motor':1.4, 'med-surgery':1.3, 'med-defib':.8, 'med-stim':1.2,
  'rig-bulwark':.26, 'helm-warden':.38, 'bag-freight':.5, 'bag-portage':.35,
  'wear-lampwick-mono':.25, 'wear-snowblind-twin':.05, 'wear-starling-array':.016,
  'rifle-pike':.85, 'rifle-anvil':.48, 'rifle-breakwater':.9, '338-ap':.55
};
export const weightOf=id=>itemWeights[id] ?? 1;
const general = [[69,27,3.8,.2],[53,34,9,4],[30,32,21,17]];
const equipment = [[65,29,5.6,.4],[46,34,17,3],[29,34,27,10]];
const equipmentTags=new Set(['armour','backpack','weapon','sidearm','mod']);

// Fixed chances per category draw. The remainder is shared by other items.
// Region and evidence quests use their independent site rolls in loot.js.
const protectedPicks = {
  electronics:[['l-battery',.23],['l-wires',.23],['l-fuse',.23]],
  medical:[['l-saline',.71]],
  tool:[['l-seal',.15]],
  house:[['l-matches',.22],['l-mittens',.22],['l-soap',.22]],
  food:[['l-tin',.14],['l-cocoa',.14],['l-coffee',.06],['l-brandy',.06]],
  value:[['l-watch',.5]],
  doc:['manifest','ledger','photo','roll','order','tape'].map(id=>['doc-'+id,1/6])
};
export function gradePick(rng, ids, odds) {
  const bins=[[],[],[],[]];
  for(const id of ids)bins[itemDef(id).rarity].push([id,weightOf(id)]);
  const tier=rng.weighted(bins.flatMap((bag,i)=>bag.length?[[i,odds[i]]]:[]));
  return rng.weighted(bins[tier]);
}
export function categoryPick(rng,tag,ids,danger){
  // Map safe keys keep the original odds independent of equipment tuning.
  if(tag==='key')return gradePick(rng,ids,[0,0,10,10.4*(1+.35*(danger-1))]);
  const reserved=protectedPicks[tag];
  if(reserved){
    let ticket=rng.next();
    for(const [id,share] of reserved)if((ticket-=share)<0)return id;
    ids=ids.filter(id=>!reserved.some(([key])=>key===id));
  }
  const odds=equipmentTags.has(tag)?equipment:general;
  return gradePick(rng,ids,odds[danger-1]);
}

// Compact second finds fit beside ordinary and quest inventory. Keep rare
// documents, boss gear, keepsakes and district relics off this list.
const finds={
  medical:[['med-stim','med-case','med-surgery','med-defib'],['med-satchel','med-survival']],
  motor:[['l-motor','l-repairkit','l-circuit'],['l-crypto','l-eth']],
  tool:[['l-repairkit','l-plate','l-motor'],['l-crypto','l-goldbar']],
  value:[['l-icon','l-chain','l-whistle'],['l-goldbar','l-eth']],
  electronics:[['l-circuit','l-micro','l-optics'],['l-crypto','mod-midnight']],
  house:[['l-icon','l-whistle','l-chain','wear-needle-soles'],['wear-drift-hood','l-goldbar']],
  military:[['mod-scope','mod-can','pistol-gilt','helm-flint'],['mod-midnight','wear-horizon-muffs','wear-blast-visor']]
};
export function premium(rng,kind,chance){
  const ids=finds[kind][rng.chance(chance)?1:0];
  const id=rng.weighted(ids.map(id=>[id,weightOf(id)]));
  return makeItem(id,{fir:true,...(id==='pistol-gilt'||id==='helm-flint'?{condition:rng.range(.52,.88)}:{})});
}
