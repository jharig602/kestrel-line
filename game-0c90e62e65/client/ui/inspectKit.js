import { ownSide } from './mySide.js';
import { equipmentGrid, scaleEquippedArt } from './equipmentGrid.js';
import { isInsured, insuranceMark } from './insurance.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { previewGun } from './armory.js';
import { clothingArt } from './clothingArt.js';
import { garment, wornLook, WEAR_SLOTS } from '../../shared/data/clothing.js';
import { itemDef, capacityOf } from '../../shared/items/registry.js';
import { carriedWeight, everyItem } from '../../shared/items/inventory.js';


export function inspectKit(p, openStudio, close) {
  const canvas = h('canvas', {role:'img','aria-label':'Equipped '+(p.side||ownSide())});
  const status = h('small', {role:'status'}, 'Preparing portrait…');
  const stage = h('div.kit-stage');
  const label = h('strong');
  const caption = h('span');
  const list = h('div.kit-roll');
  const title = h('header',{},h('small',{},(p.side||ownSide())+'  /  '+carriedWeight(p.inv).toFixed(1)+' kg'),h('b',{},p.name));
  const root = h('section.kit-view', {role:'dialog','aria-label':'Inspect loadout',
    onkeydown:e=>{ if(e.key==='Escape') close(); }},
    title, stage, list, h('footer',{},label,caption));
  let studio, disposed=false, angle=0, drawing=false;
  root.dispose = () => { disposed=true; studio?.dispose(); };

  const views = ['Front','Right','Back','Left'];
  const turn = h('div.kit-turn',{},views.map((view,i)=>h('button',{
    onclick:()=>{ angle=i; render(); }
  },view)));
  async function render() {
    [...turn.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(angle===i)));
    if (!studio || drawing || disposed) return;
    drawing=true;
    try {
      let current;
      do {
        current=angle;
        await studio.draw(canvas, [-.99,0,Math.PI-.99,Math.PI][current]);
        status.textContent='';
      } while (!disposed && current!==angle);
    } catch { status.textContent='Portrait unavailable'; }
    finally { drawing=false; }
  }

  function entry(slot,name,art,show,item,cell=false) {
    const btn = h(cell?'button.kit-cell':'button',{'aria-pressed':'false',onclick:()=>{
      for(const b of list.querySelectorAll('button')) b.setAttribute('aria-pressed',String(btn===b));
      label.textContent=name;
      show();
    }});
    const text=h('b',{},isInsured(p,item) && insuranceMark(),name);
    if(cell) btn.append(h('small',{},slot),art,text);
    else {
      btn.append(art,h('span',{},h('small',{},slot),text));
      list.append(btn);
    }
    return btn;
  }
  const portrait = entry('Overview','Full kit',h('i.kit-bust',{'aria-hidden':'true'}),()=>{
    stage.replaceChildren(canvas,status,turn);
    caption.textContent=p.note||'Select gear to inspect it';
    render();
  });
  list.append(equipmentGrid('kit-inspection',(key,slot)=>{
    const item=p.inv.equip[key];
    if(!item) return null;
    const def=itemDef(item.id);
    const photo=()=>h('img',{src:icon(item.id,item),alt:def.name});
    return entry(slot,def.name,scaleEquippedArt(photo(),def),()=>{
      if (def.type==='weapon') {
        stage.replaceChildren(previewGun(item));
        caption.textContent=(item.magazine===null ? 'No mag' : item.mag+' / '+capacityOf(item)+' rounds')+'  ·  Drag to rotate';
      } else {
        stage.replaceChildren(photo());
        caption.textContent=item.maxDurability ? 'Condition  '+Math.round(item.durability)+' / '+item.maxDurability :
          def.grid ? def.grid.join(' × ')+' slots' : slot;
      }
    },item,true);
  }));
  const look=wornLook(p);
  if(look) for(const [slot,name] of WEAR_SLOTS) {
    const c=garment(p.wardrobe.on[slot]);
    if (!c) continue;
    const cloth=size=>{
      const tile=h('canvas',{width:size,height:size,role:'img','aria-label':c.name});
      clothingArt(tile.getContext('2d'),size,size,c.id,look[slot==='coat'?0:1]);
      return tile;
    };
    entry(name,c.name,cloth(100),()=>{
      stage.replaceChildren(cloth(460));
      caption.textContent=c.text;
    });
  }
  // A borrowed kit cannot be seen anywhere else, so what is in the pockets is here too.
  const worn=new Set(Object.values(p.inv.equip)), stacks=new Map();
  if(p.note) for(const item of everyItem({inv:p.inv})) {
    if(worn.has(item)) continue;
    const s=stacks.get(item.id)||{item,n:0};
    s.n+=item.n||1; stacks.set(item.id,s);
  }
  for(const {item,n} of stacks.values()) {
    const def=itemDef(item.id), photo=()=>h('img',{src:icon(item.id,item),alt:def.name});
    entry('Carrying',def.name+(n>1?' × '+n:''),photo(),()=>{
      stage.replaceChildren(photo());
      caption.textContent=def.desc||'';
    },item);
  }
  portrait.click();
  requestAnimationFrame(async()=>{
    if(disposed) return;
    portrait.focus({preventScroll:true});
    try {
      studio=await openStudio(p);
      if(disposed) studio.dispose();
      else render();
    } catch { status.textContent='Portrait unavailable'; }
  });
  return root;
}
