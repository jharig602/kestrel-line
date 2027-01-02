import { greeting } from '../../shared/data/dispatches.js';
import { HONORS, pinBalance } from '../../shared/data/honors.js';
import { quest } from '../../shared/data/quests.js';
import { portrait } from './portraits.js';
import { h, mk } from './dom.js';
import { isHawk,hawkIssue,offered,CLOTHES, DYES, SECURE_CASES, POSTMASTER, WEAR_SLOTS, TAILOR, owns, wornLook } from '../../shared/data/clothing.js';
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
    h('p.fit-info', {}, 'Viper only. Unlocked cases also apply to new characters in this browser. If you die, you keep the contents but lose their raid-find stamp.'),
    [POSTMASTER, ...SECURE_CASES].map(c => {
      const mine = owns(p, c), blocked = c.requires && !p.wardrobe.owned.includes(c.requires);
      const story = c === POSTMASTER;
      const reason = story ? (mine ? 'Unlocked' : 'Story reward') :
        mine ? 'Owned' : w >= c.w && rows >= c.h ? 'Surpassed' : blocked ? c.requires==='secure-postmaster'?'Requires Postmaster Case':'Requires Courier Case' :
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
export function tailorPage(p, want, fitting = {}, openStudio) {
  const hawk=isHawk(p);
  const titles={'coat-issue':'Gate tunic','coat-parka':'Sentry parka','coat-rigger':'Signal harness','coat-smock':'Watch medic','legs-issue':'Patrol trousers','legs-cargo':'Observer cargo','legs-freight':'Quartermaster trousers','legs-carpenter':'Survey trousers','feet-mountain':'Ridge boots','feet-felt':'Outpost gaiters','dye-issue':'Border blue'};
  const catalog=list=>hawk?list.map(c=>titles[c.id]?{...c,name:titles[c.id]}:c):list;
  const garments=catalog(CLOTHES),dyes=catalog(DYES.filter(d=>offered(p,d)));
  const w=p.wardrobe, level=levelOf(p.xp), pins=pinBalance(w);
  const source=c=>c.job ? 'Quest · '+quest(c.job).name : c.medal ? 'Achievement · '+HONORS.find(a=>a.id===c.medal).name : '';
  const price=c=>c.pins ? c.pins+' pins' : mk(c.price);
  const page=h('section.col.tailor',{'aria-label':"Odile’s tailor shop"});
  // The inspection renderer borrows the raid GPU. Keep the last completed
  // frame while a newer fitting is prepared, then release the temporary rig.
  const model=h('canvas',{width:360,height:720,role:'img'});
  const angles=[-.99,0,Math.PI-.99,Math.PI];
  let request=0, drawing=false, pending;
  async function paint(){
    if(drawing)return;
    drawing=true;
    try{
      while(pending){
        const {version,profile,angle,look}=pending;
        pending=null;
        let studio;
        try{
          studio=await openStudio(profile);
          if(version!==request||!page.isConnected)continue;
          const frame=h('canvas');
          await studio.draw(frame,angle);
          if(version!==request||!page.isConnected)continue;
          model.width=frame.width;model.height=frame.height;
          model.getContext('2d').drawImage(frame,0,0);
          model.dataset.rendered='operator';
        }catch{
          if(version===request)flat(look);
        }finally{studio?.dispose();}
      }
    }finally{drawing=false;}
  }
  function flat(look){
    model.width=360;model.height=720;
    dressed(model.getContext('2d'),look,360,720);
    model.dataset.rendered='fallback';
  }
  function show(keepPosition = false) {
    const scroll = keepPosition ? page.querySelector('.fit-stock')?.scrollTop : 0;
    const slot=fitting.slot || 'legs';
    const on={...w.on,...fitting.on}, dye={...w.dye,...fitting.dye};
    const match=c=>!fitting.filter || fitting.filter==='All' ||
      (fitting.filter==='Owned' ? owns(p,c) : fitting.filter==='Pins' ? !!c.pins : !!source(c));
    if(slot!=='secure') {
      const options=garments.filter(c=>c.slot===slot && match(c));
      if(options.length && !options.some(c=>c.id===on[slot])) on[slot]=options[0].id;
    }
    const look=wornLook({faction:p.faction,wardrobe:{on,dye}});
    const picked=garments.find(c=>c.id===on[slot]), color=dyes.find(d=>d.id===dye[slot]);
    const changed=WEAR_SLOTS.some(([k])=>on[k]!==w.on[k] || dye[k]!==w.dye[k]);
    const tab=([k,name])=>h('button',{onclick:()=>{fitting.slot=k;show();},'aria-pressed':String(k===slot)},name);
    function select(c) {
      const set=c.slot?'on':'dye';
      (fitting[set] ??= {})[slot]=c.id;
      show(true);
    }
    function action(c) {
      const mine=owns(p,c), locked=level<(c.level||1);
      if (!mine && source(c)) return h('span.fit-unlock',{},source(c));
      const wearing=(c.slot?w.on:w.dye)[slot]===c.id;
      const text=wearing ? (c.slot?'Wearing':'Applied') : mine ? (c.slot?'Wear':'Apply dye') :
        locked ? 'Level '+c.level : (c.slot?'Buy · ':'Buy dye · ')+price(c);
      const click=()=>mine ? want('wear',c.slot?{id:c.id}:{id:c.id,on:slot},'move') : want('clothes',{id:c.id},'cash');
      return h('button.fit-action'+(wearing?'.worn':''),{disabled:wearing || locked || (!mine && (p.money<c.price || pins<c.pins)),
        title:!mine && pins<c.pins?'Earn more pins in Achievements':!mine && p.money<c.price?'Not enough money':text,'aria-label':text+' · '+c.name,onclick:click},text);
    }
    function card(c) {
      const equipped=w.on[slot]===c.id, label=equipped?'Wearing':owns(p,c)?'Owned':c.job?'Quest':c.medal?'Achievement':price(c);
      const key=c.name.replace(' Trousers','').replace(' Jacket','').replace(' Boots','');
      return h('button.garment',{'data-wear':c.id,'aria-pressed':String(c.id===picked.id),
        'aria-label':[c.name,c.text,label].join(', '),onclick:()=>select(c)},
        canvas(208,208,c.name,(g,a,b)=>clothingArt(g,a,b,c.id,look[slot==='coat'?0:1],hawk,look[slot==='coat'?6:7])),
        h('b',{},key),h('small'+(equipped?'.worn':''),{},label));
    }
    function swatch(d) {
      return h('button.fabric-sample',{'aria-pressed':String(color.id===d.id),'aria-label':d.name+(d.pins?' · '+price(d):''),
        title:d.name,onclick:()=>select(d),style:'--cloth:'+(d.colour || (hawk&&hawkIssue[slot]) || (slot==='coat'?'#4a665d':'#3a4d46'))},
        h('i',{},w.dye[slot]===d.id?'✓':''));
    }
    const profile={...p,wardrobe:{...w,on,dye}};
    const outfit=WEAR_SLOTS.map(([k])=>garments.find(c=>c.id===on[k]).name).join(', ');
    function preview(){
      const index=fitting.angle||0;
      model.setAttribute('aria-label',p.name+' · '+outfit+' · '+['Front','Right','Back','Left'][index]);
      if(!openStudio){flat(look);return;}
      pending={version:++request,profile,angle:angles[index],look};
      requestAnimationFrame(()=>{if(page.isConnected)paint();});
    }
    function turn(delta){
      fitting.angle=((fitting.angle||0)+delta+angles.length)%angles.length;
      preview();
    }
    const reset=()=>{delete fitting.on;delete fitting.dye;delete fitting.filter;show();};
    page.replaceChildren(
      h('div.fit-model',{},h('b',{},changed?'Trying on':'Equipped'),model,
        h('div.fit-turn',{},
          openStudio&&h('button',{'aria-label':'Turn left',onclick:()=>turn(-1)},'↶'),
          h('button.fit-reset',{disabled:!changed,onclick:reset},'Reset preview'),
          openStudio&&h('button',{'aria-label':'Turn right',onclick:()=>turn(1)},'↷'))),
      h('div.fit-stock.scroll',{},
        h('header',{},portrait(TAILOR.id),h('h2',{},"Odile’s workshop"),h('span',{},(hawk?'Hawk':'Viper')+' · Level '+level)),
        h('p.quote',{},greeting(p,TAILOR)),
        h('div.tailor-filter',{},h('b',{},'✦ '+pins+' pins'),
          ['All','Owned','Pins','Rewards'].map(label=>h('button.small',{'aria-pressed':String((fitting.filter||'All')===label),
            onclick:()=>{fitting.filter=label;if(slot==='secure')fitting.slot='coat';show();}},label))),
        h('div.fit-tabs',{},[...WEAR_SLOTS,['secure','Secure']].map(tab)),
        slot==='secure' ? cases(p,want,level) : [
        h('div.garments',{},garments.filter(c=>c.slot===slot && match(c)).map(card)),
        h('div.fit-order.garment-order',{},h('div',{},h('b',{},picked.name),h('span',{},picked.text)),action(picked)),
        color && fitting.filter!=='Rewards' && h('div.fit-colors',{},h('div.fit-swatches',{},dyes.filter(d=>!d.reward||owns(p,d)).filter(match).map(swatch)),
          match(color) ? h('div.fit-order',{},h('div',{},h('b',{},color.name),h('span',{},slot==='coat'?'Jacket dye':'Trouser dye')),action(color)) : h("p.fit-info",{},"Select a dye to preview it.")),
        color && h('p.fit-info',{},'Match your jacket and trousers to the ground. At a distance, staying low and still gives you more time before a patrol spots you.'),
        h('p.fit-info',{},'Earn pins in Tasks → Achievements. Select Wear or Apply dye to equip a purchase.') ]));
    preview();
    if (scroll) page.querySelector('.fit-stock').scrollTop=scroll;
  }
  show();
  return page;
}
