import { itemDef } from './registry.js';
import { sizeOf } from './inventory.js';

// Coordinates are stash cells. Labels and colors are display data only.
export const sections=[
  ['weapon','Weapons','#f4bf72'],['armor','Armor & helmets','#7ac5f6'],
  ['case','Boxes & cases','#cb9df4'],['ammo','Ammo','#82dac2'],
  ['magazine','Magazines','#addd81'],['mod','Attachments','#ff9e89'],
  ['backpack','Backpacks','#92aaff'],['wearable','Wearables','#ffbaea'],
  ['med','Medical','#ff8899'],['food','Food & drink','#f2d971'],
  ['grenade','Grenades','#f28d54'],['keys','Keys & key rings','#d5bd88'],
  ['money','Cash & wallets','#9fe3a8'],['tools','Tools & drones','#72dbed'],
  ['loot','Loot & documents','#bbcff0'],['overflow','Overflow','#c5cbd2']
];
export const sectionLimit=64;
export function sectionKind(item){
  const d=itemDef(item.id);
  if(d.eat)return 'food';
  switch(d.type){
    case 'body':case 'helmet':return 'armor';
    case 'cash':case 'money':case 'wallet':return 'money';
    case 'key':case 'keyring':return 'keys';
    case 'utility':case 'drone':return 'tools';
    case 'doc':return 'loot';
    default:return d.type;
  }
}
export function sectionPlan(list,stash){
  if(!Array.isArray(list)||list.length>sectionLimit||!stash)return null;
  const clean=[];
  for(const v of list){
    if(!v||!sections.some(([k])=>k===v.kind))return null;
    const {kind,x,y,w,h}=v;
    if(![x,y,w,h].every(Number.isSafeInteger)||x<0||y<0||w<1||h<1||
       x+w>stash.w||y+h>stash.h)return null;
    if(clean.some(a=>x<a.x+a.w&&y<a.y+a.h&&x+w>a.x&&y+h>a.y))return null;
    clean.push({kind,x,y,w,h});
  }
  return clean;
}

// The caller supplies movable entries in descending footprint order. Only
// coordinates change. Never mutate a stack, item, case or anchored entry.
export function arrangeSections(stash,plan,anchors,entries){
  const {w,h}=stash,mask=new Array(w*h).fill(''),used=new Uint8Array(w*h);
  const kinds=new Set(plan.map(s=>s.kind));
  const fill=(grid,x,y,width,height,value)=>{
    for(let r=y;r<y+height;r++)grid.fill(value,r*w+x,r*w+x+width);
  };
  for(const s of plan)fill(mask,s.x,s.y,s.w,s.h,s.kind);
  const mark=(e,on)=>fill(used,e.x,e.y,...sizeOf(e.item,e.r),on);
  anchors.forEach(e=>mark(e,1));
  // Test whole footprints. A rotated item must also stay wholly in its zone.
  function find(e,kind,bottom=false){
    const [width,height]=sizeOf(e.item);
    const variants=width===height?1:2;
    for(let row=0;row<h;row++)for(let x=0;x<w;x++)for(let r=0;r<variants;r++){
      const a=r?height:width,b=r?width:height,y=bottom?h-row-b:row;
      if(x+a>w||y<0||y+b>h)continue;
      let free=true;
      for(let j=y;j<y+b&&free;j++)for(let i=x;i<x+a;i++){
        const index=j*w+i;
        if(used[index]||(kind!==null&&mask[index]!==kind)){free=false;break;}
      }
      if(free)return {item:e.item,x,y,r};
    }
    return null;
  }
  const result=[...anchors],rest=[],spill=[];
  function place(e){mark(e,1);result.push(e);}
  for(const e of entries){
    const kind=sectionKind(e.item);
    if(!kinds.has(kind)){rest.push(e);continue;}
    const spot=find(e,kind);
    if(spot)place(spot);else spill.push(e);
  }
  // Marked gear gets first use of Overflow. Other gear keeps the usual
  // top-down order in neutral rows. Spend spare labeled cells only last.
  const excess=e=>kinds.has('overflow')&&find(e,'overflow');
  const deferred=[];
  for(const e of spill){
    const spot=excess(e)||find(e,'',true);
    if(spot)place(spot);else deferred.push(e);
  }
  for(const e of rest){
    const spot=find(e,'')||excess(e);
    if(spot)place(spot);else deferred.push(e);
  }
  for(const e of deferred){
    const spot=find(e,null,true);
    if(!spot){
      // Fragmentation can defeat a complete repack. Start from the
      // known-fitting layout and move individual pieces into free sections.
      used.fill(0);
      for(const a of [...anchors,...entries])mark(a,1);
      return [...anchors,...entries.map(original=>{
        const kind=sectionKind(original.item);
        if(!kinds.has(kind))return original;
        mark(original,0);
        const moved=find(original,kind)||excess(original)||find(original,'',true)||original;
        mark(moved,1);
        return moved;
      })];
    }
    place(spot);
  }
  return result;
}
