import { h } from './dom.js';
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
