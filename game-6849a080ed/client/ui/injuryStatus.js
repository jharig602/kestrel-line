import { h } from './dom.js';
import { PARTS, partName } from '../../shared/items/body.js';
import { BLEED } from '../../shared/sim/health.js';

// The first active condition sets the main colour. Keep additional injuries
// on the same part visible, and do not count a fracture twice as generic hurt.
const status={
  heavy:['Heavy bleed','M9 1C7 5 2 10 2 15a7 7 0 0 0 14 0C16 10 11 5 9 1Zm10 1c-1 3-3 5-3 7a3.5 3.5 0 0 0 7 0c0-2-3-5-4-7Z'],
  light:['Light bleed','M12 2C9 7 4 12 4 15a8 8 0 0 0 16 0c0-4-5-9-8-13Zm0 5c3 4 5 6 5 8a5 5 0 0 1-10 0c0-2 2-4 5-8Z'],
  fracture:['Fracture','M2 5a3 3 0 0 1 5-2 3 3 0 0 1 5 3l-2 2 3 1-5 5-2-5a3 3 0 0 1-4-4Zm20 14a3 3 0 0 1-5 2 3 3 0 0 1-5-3l2-2-3-1 5-5 2 5a3 3 0 0 1 4 4Z'],
  lost:['Blacked out','M5 2l7 7 7-7 3 3-7 7 7 7-3 3-7-7-7 7-3-3 7-7-7-7Z'],
  hurt:['Hurt','M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z']
};
export function conditions(q){
  const list=[];
  if(q.bleed===BLEED.HEAVY)list.push('heavy');
  else if(q.bleed===BLEED.LIGHT)list.push('light');
  if(q.fractured)list.push('fracture');
  if(q.blacked)list.push('lost');
  if(!list.length&&q.hp<q.max)list.push('hurt');
  return list;
}
export function injuryRows(parts){
  if(!parts)return [];
  const rows=[];
  for(const part of PARTS){
    const kinds=conditions(parts[part]);
    if(kinds.length)rows.push({part,kinds});
  }
  const order=Object.keys(status);
  return rows.sort((a,b)=>order.indexOf(a.kinds[0])-order.indexOf(b.kinds[0]));
}
export function injuryGroups(rows){
  return Object.keys(status).flatMap(kind=>{
    const parts=rows.filter(row=>row.kinds.includes(kind)).map(row=>row.part);
    return parts.length?[{kind,parts}]:[];
  });
}

const support={
  revive:'M10 22V9l-5 5-3-3L12 1l10 10-3 3-5-5v13Z',
  pain:'M4 12 12 4a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8Zm6-2 4 4 4-4a2.83 2.83 0 0 0-4-4Z',
  stim:'M14 1 3 14h7L8 23l13-14h-8Z'
};
export function conditionIcon(kind){
  const d=status[kind]?.[1]??support[kind],ns='http://www.w3.org/2000/svg';
  const icon=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.setAttribute('aria-hidden','true');
  path.setAttribute('d',d);
  path.setAttribute('fill-rule','evenodd');
  icon.append(path);
  return icon;
}

export function injuryBadge(kind,parts=[],detail=false){
  const label=status[kind][0],icon=conditionIcon(kind);
  const where=parts.map(partName).join(', ');
  const tag=h('span.wound-tag',{'aria-label':where?label+' · '+where:label},
    icon,label,parts.length>1&&h('b',{},'×'+parts.length),
    detail&&parts.length===1&&h('small',{},where.replace(/^Left /,'L ').replace(/^Right /,'R ')));
  tag.dataset.wound=kind;
  return tag;
}

// Redraw only on a change of diagnosis or location, not each tick of HP loss.
export function updateWarnings(el,rows){
  const key=rows.map(r=>r.part+'-'+r.kinds.join('.')).join(',');
  if(el.dataset.wounds===key)return;
  el.dataset.wounds=key;
  const groups=injuryGroups(rows);
  el.classList.toggle('compact',groups.length>2);
  el.replaceChildren(...groups.map(({kind,parts})=>injuryBadge(kind,parts,groups.length<=2)));
}
