import { itemDef } from './registry.js';

// Only used after the ordinary layout fails. At most 8×8 cells in a backpack.
// Try the largest rectangles at the first open cell, treating identical sizes
// as interchangeable. Unit items can always occupy the gaps at the end.
export function repack(entries,w,h) {
  const sizes=new Map(), singles=[];
  let area=0;
  for(const {item} of entries){
    const d=itemDef(item.id), a=Math.max(d.w,d.h), b=Math.min(d.w,d.h);
    if(a>Math.max(w,h)||b>Math.min(w,h))return null;
    area+=a*b;
    if(a===1){singles.push(item);continue;}
    const key=a+'x'+b;
    if(!sizes.has(key))sizes.set(key,{a,b,items:[]});
    sizes.get(key).items.push(item);
  }
  if(area>w*h)return null;
  const groups=[...sizes.values()].sort((x,y)=>y.a*y.b-x.a*x.b||y.a-x.a);
  const rows=Array(h).fill(0), placed=[], gaps=[];
  // Bound the work of a malicious or pathological packing request on the host.
  let budget=20000;
  function fit(cell,left){
    if(--budget<0)return false;
    if(!left)return true;
    while(cell<w*h && (rows[Math.floor(cell/w)] & (1<<(cell%w))))cell++;
    if(cell===w*h)return false;
    const x=cell%w, y=Math.floor(cell/w);
    for(const group of groups){
      const {a,b,items}=group;
      if(!items.length)continue;
      const item=items.pop();
      for(let turn=0;turn<=(a===b?0:1);turn++){
        const width=turn?b:a, height=turn?a:b;
        if(x+width>w||y+height>h)continue;
        const mask=((1<<width)-1)<<x;
        let bottom=y;
        while(bottom<y+height && !(rows[bottom]&mask))bottom++;
        if(bottom!==y+height)continue;
        for(let i=y;i<bottom;i++)rows[i]|=mask;
        placed.push({item,x,y,r:Number(itemDef(item.id).w!==width)});
        if(fit(cell+1,left-1))return true;
        placed.pop();
        for(let i=y;i<bottom;i++)rows[i]^=mask;
      }
      items.push(item);
    }
    if(gaps.length<w*h-area+singles.length){
      gaps.push(cell);
      if(fit(cell+1,left))return true;
      gaps.pop();
    }
    return false;
  }
  if(!fit(0,entries.length-singles.length))return null;
  for(let cell=0;cell<w*h&&singles.length;cell++){
    const x=cell%w,y=Math.floor(cell/w);
    if(!(rows[y]&(1<<x)))placed.push({item:singles.pop(),x,y,r:0});
  }
  return placed;
}
