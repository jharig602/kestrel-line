import { itemDef } from '../items/registry.js';

// One UTC rotation for every handler, including squad guests. Shortages
// apply to new supply only. A buyback always retains its original price.
const supply=['med-tourniquet','l-clean','med-tin','bag-sling','med-splint','helm-liner'];
const demand=['l-drill','l-coffee','l-screws','l-brandy','l-motor','l-battery','l-circuit'];
export function rotation(now=Date.now()){
  const day=Math.floor(now/86400000);
  return {day,short:supply[day%supply.length],deal:supply[(day+3)%supply.length],wanted:demand[day%demand.length]};
}
export function askPrice(tier,id,n=1,r=rotation()){
  const rate=id===r.short?1.18:id===r.deal ? .85 : 1;
  return Math.ceil(itemDef(id).price*n*(1.12-tier*.03)*rate);
}
export function remaining(p,r=rotation()){
  return Math.max(0,3-(p.ration?.day===r.day&&Number.isInteger(p.ration.used)?Math.max(0,p.ration.used):0));
}
export function reserve(p,rows,r=rotation(),commit=false){
  const units=rows.reduce((a,row)=>a+(row.id===r.short?row.n:0),0);
  if(!units)return null;
  if(units>remaining(p,r))return itemDef(r.short).name+' shortage · '+remaining(p,r)+' left until midnight UTC';
  if(commit)p.ration={day:r.day,used:3-remaining(p,r)+units};
  return null;
}
