import { h } from './dom.js';
import { status } from './exfil.js';

function courierStatus(row,mine,mate){
  if(mate?.how===1)return 'Extracted';
  if(mate?.how===2)return 'Killed';
  if(row.away)return 'Disconnected';
  if(mate?.how===3)return 'Down';
  if(row.stage==null)return 'In raid';
  if(row.closed)return 'Drop closed';
  if(row.stage===3)return 'Complete';
  const leg=['Dispatch','Relay','Dead drop'][row.stage];
  if(row.stage<mine.stage)return leg+' · behind';
  return leg+(row.ready?' · in range':' · en route');
}

// Keep focus and scroll position stable between network snapshots.
export function rallyPanel(channel,exits,choose) {
  const el=h('section.rally',{'aria-label':'Squad routes',hidden:true});
  let last;
  const btn=(text,onclick)=>h('button.small',{type:'button',onclick},text);
  function paint(mates,picked){
    const rows=channel.rows(),mine=rows[0];
    const key=JSON.stringify([rows,picked?.id,mates.map(m=>[m.id,m.how,m.name]),channel.disabled(),exits.map(e=>[e.blocked,e.cost])]);
    if(last===key)return;
    last=key;
    el.hidden=!mine||!mates.length;
    if(el.hidden)return;
    const roster=rows.map((r,i)=>{
      const m=i?mates.find(q=>q.id===r.id):null;
      if(i&&!m)return null;
      const where=exits.findIndex(e=>e.id===r.exit);
      return h('div.rally-member',{},h('b',{},m?.name||'You'),
        h('span',{},courierStatus(r,mine,m)),where>=0&&h('strong',{},'#'+(where+1)));
    });
    const requests=rows.map((r,i)=>{
      const m=i?mates.find(q=>q.id===r.id):null;
      if(!r.supply||(i&&!m))return null;
      const need=r.supply.kind==='meds'?'medical supplies':(r.supply.calibre||'')+' ammo';
      return h('small.supply-note',{},(i?m.name:'You')+' · '+need);
    });
    const proposals=exits.map((e,i)=>{
      const votes=rows.filter(q=>q.exit===e.id).length;
      if(!votes)return null;
      return h('div.rally-route',{},h('span',{},'#'+(i+1)+' '+e.name,
        h('small',{},votes+' vote'+(votes===1?'':'s')+' · '+status(e))),
        picked===e?h('strong',{},'Tracking'):btn('Track',()=>choose(e)));
    });
    const actions=[];
    if(!channel.disabled()){
      if(picked&&!picked.task&&picked.id!==mine.exit)
        actions.push(btn((rows.some(q=>q.exit===picked.id)?'Agree on ':'Suggest ')+picked.name,()=>channel.vote(picked.id)));
      if(mine.exit!=null)actions.push(btn('Withdraw',()=>channel.vote(null)));
    }
    el.replaceChildren(h('div.lab',{},'Squad routes'),h('div',{},roster),h('div',{},requests),h('div',{},proposals),
      actions.length?h('div.rally-controls',{},actions):h('small',{},channel.disabled()?'Viewing squad routes':'Select an exit below to suggest it.'),
      mine.stage!=null&&h('small',{},'Share a stop on the same leg and floor within 12 m.'));
  }
  return {el,paint};
}
