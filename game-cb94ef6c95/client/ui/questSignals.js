import { h } from './dom.js';

export const storyQuest=q=>!!(q.chapter||q.nightChapter);
export const questTone=(side,story)=>story?'story':side==='scav'?'scav':'contractor';
export const questInk=t=>t.story?'#ffda78':t.side==='scav'?'#79ebc2':'#8bd4ff';
export const anywhereQuest=q=>!q.district&&!q.goals.some(g=>g.map);

export function questCounts(rows){
  const counts={contractor:0,scav:0,story:0};
  for(const {q,side} of rows){
    counts[side]++;
    if(storyQuest(q))counts.story++;
  }
  return counts;
}

export function taskTally(rows,short=false,newStory=false){
  const {contractor,scav,story}=questCounts(rows);
  const label=contractor+' contractor, '+scav+' scavenger'+(story?', including '+story+' story':newStory?', story available':'');
  return h('span.quest-tally',{'aria-label':label,title:label},
    h('span',{'data-track':'contractor'},(short?'C ':'Contractor ')+contractor),
    h('span',{'data-track':'scav'},(short?'S ':'Scavenger ')+scav),
    story>0?h('span',{'data-track':'story'},'★'+(short?'':' Story')+(story>1?' '+story:''))
      :newStory&&h('span',{'data-track':'story'},'☆'));
}
export function routeKey(rows,openAnywhere,offers){
  return h('div.quest-key',{},
    h('span',{'data-track':'contractor'},'C · Contractor'),
    h('span',{'data-track':'scav'},'S · Scavenger'),
    h('span',{'data-track':'story'},'★ Story'),
    offers&&h('span',{'data-track':'story'},'☆ Available'),
    h('button.any-link',{type:'button',onclick:openAnywhere},'Any map · '+rows.length,taskTally(rows,true),'›'));
}
