import { h } from './dom.js';
import { NEEDS } from '../../shared/tuning.js';
import { PARTS } from '../../shared/items/body.js';

// Use this raid's part limits. Surgery can reduce a limb's maximum, while
// a blacked-out limb still counts towards the amount of missing health.
export function healthTotals(parts){
  let hp=0,max=0;
  for(const part of PARTS){
    const q=parts?.[part];
    if(!Number.isFinite(q?.hp)||!Number.isFinite(q.max)||q.max<0)return null;
    max+=q.max;
    if(!q.blacked)hp+=Math.max(0,Math.min(q.max,q.hp));
  }
  return max>0?{hp:Math.round(hp),max:Math.round(max)}:null;
}

export function healthBars(){
  function bar(kind,label,name){
    const fill=h('i'),value=h('b');
    const row=h('div.med-meter.'+kind,{role:'meter','aria-label':name,'aria-valuemin':'0',hidden:true},
      h('span',{},label),h('div.med-track',{},fill),value);
    let last='';
    function paint(amount,max,level){
      if(!Number.isFinite(amount)||!max){row.hidden=true;last='';return;}
      const text=kind==='hp'?amount+'/'+max:amount+'%';
      if(text===last)return;
      last=text;
      row.hidden=false;
      row.dataset.level=level;
      row.setAttribute('aria-valuenow',amount);
      row.setAttribute('aria-valuemax',max);
      row.setAttribute('aria-valuetext',text);
      value.textContent=text;
      fill.style.width=100*amount/max+'%';
    }
    return {row,paint};
  }
  const hp=bar('hp','HP','Overall hit points'),blood=bar('blood','Blood','Blood level');
  const el=h('div.med-bars',{hidden:true},hp.row,blood.row);
  return {el,update(parts,reading){
    const total=healthTotals(parts);
    const fraction=total?total.hp/total.max:0;
    hp.paint(total?.hp,total?.max,fraction<.3?'critical':fraction<.6?'low':'normal');
    const pct=Number.isFinite(reading)?Math.max(0,Math.min(100,Math.round(reading))):null;
    blood.paint(pct,100,pct<65?'critical':pct<90?'low':'normal');
    el.hidden=hp.row.hidden&&blood.row.hidden;
  }};
}

const SVG = 'http://www.w3.org/2000/svg';
const GLYPH = {
  heart: 'M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z',
  food: 'M5 7a7 2.600 0 0 1 14 0v11a7 2.600 0 0 1-14 0zM5 10.500c3 2 11 2 14 0v1.600c-3 2-11 2-14 0z',
  water: 'M12 2c4 5.500 6.500 9 6.500 12.500a6.500 6.500 0 0 1-13 0C5.500 11 8 7.500 12 2z',
};
/** A small picture and what goes beside it. */
export function gauge(kind, title, ...beside) {
  const s = document.createElementNS(SVG, 'svg'), d = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); d.setAttribute('d', GLYPH[kind]); d.setAttribute('fill-rule', 'evenodd'); s.append(d);
  return h(`span.${kind}`, { title }, s, ...beside);
}

// Field kit and HUD read the same local actor, including while a search
// is open. Never derive these values from the inventory or the searched body.
export function foodWater(labels=false) {
  const fed=h('b'), wet=h('b');
  const food=gauge('food','Food',labels && h('small',{},'Food'),fed);
  const water=gauge('water','Water',labels && h('small',{},'Water'),wet);
  function paint(row,value,amount,kind) {
    const known=Number.isFinite(amount);
    const text=known?Math.ceil(amount)+'%':'—';
    const tone=kind+(known && amount<=0?' bad':known && amount<NEEDS.LOW?' warn':'');
    if(value.textContent!==text)value.textContent=text;
    if(row.className!==tone)row.className=tone;
  }
  return {food,water,update(me){
    paint(food,fed,me?.food,'food');
    paint(water,wet,me?.water,'water');
  }};
}
