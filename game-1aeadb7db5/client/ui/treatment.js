import { h } from './dom.js';
import { conditionIcon } from './injuryStatus.js';

// One key for the injury figure, inventory markings, details and search.
// Only direct treatments get wound icons. A painkiller won't set a bone.
const key={
  heavy:['Stops heavy bleeding','red heavy bleed'],
  light:['Stops light bleeding','orange amber light bleed'],
  fracture:['Sets fractures','purple broken bone splint'],
  hurt:['Restores HP','blue hurt heal health'],
  lost:['Restores blacked-out parts','black surgery blacked out limb'],
  revive:['Revives a teammate','green revive downed ally'],
  pain:['Pain relief','yellow painkiller'],
  stim:['Stamina + gradual HP','teal stim recovery']
};
const direct={'heavy-bleed':'heavy','light-bleed':'light',fracture:'fracture',blacked:'lost'};

export function treatmentKinds(d){
  if(d.type!=='med')return [];
  if(d.revive)return ['revive'];
  if(d.buff)return [d.buff];
  const result=Object.keys(direct).filter(k=>d.fixes?.includes(k)).map(k=>direct[k]);
  if(d.pool)result.push('hurt');
  return result;
}
export const treatmentText=d=>treatmentKinds(d).map(k=>key[k][0]).join(', ');
export const treatmentSearch=d=>treatmentKinds(d).map(k=>key[k].join(' ')).join(' ');

export function treatmentBadges(d,compact=false){
  if(d.type!=='med')return null;
  const kinds=treatmentKinds(d);
  const el=h('span.'+(compact?'med-marks':'med-effects'),{},kinds.map(k=>{
    const label=key[k][0];
    const tag=h('span.wound-tag',{'aria-label':label},conditionIcon(k),!compact&&label);
    tag.dataset.wound=k;
    return tag;
  }));
  if(compact)el.setAttribute('aria-hidden','true');
  return el;
}

// Explain limits that are easy to miss when selecting a treatment under fire.
export function treatmentNote(d){
  if(d.revive)return 'Raises each vital part to at least '+Math.round(d.revive*100)+'% HP.';
  if(d.buff)return (d.buff==='pain'?'Masks pain for '+d.dur+' s. Fractures remain.':'Boost lasts '+d.dur+' s.')+
    (d.thirst?' Costs '+d.thirst+' water.':'');
  if(d.keep!=null)return 'Stand still. Repaired parts return at 1 HP with '+Math.round(d.keep*100)+'% of their previous maximum.';
  if(d.pool&&!d.fixes?.length)return 'Heals wounds. Blood recovers separately once all bleeding stops.';
  const scope=d.wide?'Treats one whole region.':'Treats one injured part.';
  // server/mates.js also accepts these three for the separate Stabilize action.
  return ['med-bandage','med-dressings','med-tourniquet'].includes(d.id)
    ?scope+' Stabilize stops bleeding and adds 30 s for a downed teammate. They still need a revive.'
    :scope;
}
