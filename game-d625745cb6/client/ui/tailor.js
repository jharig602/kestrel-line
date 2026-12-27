import { portrait } from './portraits.js';
import { h, mk } from './dom.js';
import { CLOTHES, DYES, SECURE_CASES, POSTMASTER, WEAR_SLOTS, TAILOR, owns, garment, wornLook } from '../../shared/data/clothing.js';
import { levelOf } from '../../shared/data/traders.js';
import { clothingArt, dressed } from './clothingArt.js';

function canvas(width,height,label,draw) {
  const el=h('canvas',{width,height,role:'img','aria-label':label});
  draw(el.getContext('2d'),width,height);
  return el;
}

function cases(p, want, level) {
  const { w, h:rows } = p.inv.secure;
  return h('div.secure-shop', {},
    h('h3', {}, 'Secure container · ' + w + ' × ' + rows),
    h('p.fit-info', {}, 'Contractor only. Unlocked cases also apply to new characters in this browser. If you die, you keep the contents but lose their Found in Raid status.'),
    [POSTMASTER, ...SECURE_CASES].map(c => {
      const mine = owns(p, c), blocked = c.requires && !p.wardrobe.owned.includes(c.requires);
      const story = c === POSTMASTER;
      const reason = story ? (mine ? 'Unlocked' : 'Story reward') :
        mine ? 'Owned' : w >= c.w && rows >= c.h ? 'Surpassed' : blocked ? 'Requires Courier Case' :
        level < c.level ? 'Level ' + c.level : p.money < c.price ? 'Short ' + mk(c.price - p.money) : '';
      const slots = Array.from({length:c.w*c.h}, (_,i) =>
        h(i%c.w < w && i < rows*c.w ? 'i' : 'i.extra', {}));
      return h('div.fit-order', {},
        h('div.case-layout', {'aria-hidden':'true', style:'--columns:'+c.w}, slots),
        h('div', {}, h('b', {}, c.name), h('span', {}, c.w+' × '+c.h+' · '+c.w*c.h+' slots'+(story?'':' · Level '+c.level)),
          story ? h('span', {}, mine ? 'Train 217' : 'Finish the Train 217 story') : !mine && h('span', {}, mk(c.price))),
        h('button.fit-action'+(mine?'.worn':''), {disabled:!!reason, 'data-case':c.id,
          'aria-label':c.name+' · '+(reason || 'Buy for '+mk(c.price)),
          onclick:story ? null : ()=>want('clothes',{id:c.id},'cash')}, reason || 'Buy upgrade'));
    }));
}

// A fitting is local to this menu.
export function tailorPage(p, want, fitting = {}) {
  const w=p.wardrobe, level=levelOf(p.xp);
  const page=h('section.col.tailor',{'aria-label':"Odile’s tailor shop"});
  function show(keepPosition = false) {
    const scroll = keepPosition ? page.querySelector('.fit-stock')?.scrollTop : 0;
    const slot=fitting.slot || 'legs';
    const on={...w.on,...fitting.on}, dye={...w.dye,...fitting.dye};
    const look=wornLook({wardrobe:{on,dye}});
    const picked=garment(on[slot]), color=DYES.find(d=>d.id===dye[slot]);
    const changed=WEAR_SLOTS.some(([k])=>on[k]!==w.on[k] || dye[k]!==w.dye[k]);
    const tab=([k,name])=>h('button',{onclick:()=>{fitting.slot=k;show();},'aria-pressed':String(k===slot)},name);
    function select(c) {
      const set=c.slot?'on':'dye';
      (fitting[set] ??= {})[slot]=c.id;
      show(true);
    }
    function action(c) {
      const mine=owns(p,c), locked=level<(c.level||1);
      const wearing=(c.slot?w.on:w.dye)[slot]===c.id;
      const text=wearing ? (c.slot?'Wearing':'Applied') : mine ? (c.slot?'Wear':'Apply dye') :
        locked ? 'Level '+c.level : (c.slot?'Buy · ':'Buy dye · ')+mk(c.price);
      const click=()=>mine ? want('wear',c.slot?{id:c.id}:{id:c.id,on:slot},'move') : want('clothes',{id:c.id},'cash');
      return h('button.fit-action'+(wearing?'.worn':''),{disabled:wearing || locked || (!mine && p.money<c.price),
        title:!mine && p.money<c.price?'Not enough money':text,'aria-label':text+' · '+c.name,onclick:click},text);
    }
    function card(c) {
      const equipped=w.on[slot]===c.id, label=equipped?'Wearing':owns(p,c)?'Owned':mk(c.price);
      const key=c.name.replace(' Trousers','').replace(' Jacket','').replace(' Boots','');
      return h('button.garment',{'data-wear':c.id,'aria-pressed':String(c.id===picked.id),
        'aria-label':[c.name,c.text,label].join(', '),onclick:()=>select(c)},
        canvas(208,208,c.name,(g,a,b)=>clothingArt(g,a,b,c.id,look[slot==='coat'?0:1])),
        h('b',{},key),h('small'+(equipped?'.worn':''),{},label));
    }
    function swatch(d) {
      return h('button.fabric-sample',{'aria-pressed':String(color.id===d.id),'aria-label':d.name,
        title:d.name,onclick:()=>select(d),style:'--cloth:'+(d.colour || (slot==='coat'?'#4a665d':'#3a4d46'))},
        h('i',{},w.dye[slot]===d.id?'✓':''));
    }
    const model=canvas(360,720,WEAR_SLOTS.map(([k])=>garment(on[k]).name).join(', '), (g,a,b)=>dressed(g,look,a,b));
    const reset=()=>{delete fitting.on;delete fitting.dye;show(true);};
    page.replaceChildren(
      h('div.fit-model',{},h('b',{},changed?'Trying on':'Equipped'),model,
        h('button.fit-reset',{disabled:!changed,onclick:reset},'Reset preview')),
      h('div.fit-stock.scroll',{},
        h('header',{},portrait(TAILOR.id),h('h2',{},"Odile’s workshop"),h('span',{},'Contractor · Level '+level)),
        h('p.quote',{},TAILOR.line),
        h('div.fit-tabs',{},[...WEAR_SLOTS,['secure','Secure']].map(tab)),
        slot==='secure' ? cases(p,want,level) : [
        h('div.garments',{},CLOTHES.filter(c=>c.slot===slot).map(card)),
        h('div.fit-order',{},h('div',{},h('b',{},picked.name),h('span',{},picked.text)),action(picked)),
        color && h('div.fit-colors',{},h('div.fit-swatches',{},DYES.map(swatch)),
          h('div.fit-order',{},h('div',{},h('b',{},color.name),h('span',{},slot==='coat'?'Jacket dye':'Trouser dye')),action(color))),
        h('p.fit-info',{},'Contractor only. Purchases are permanent. Select Wear or Apply dye to equip them.') ]));
    if (scroll) page.querySelector('.fit-stock').scrollTop=scroll;
  }
  show();
  return page;
}
