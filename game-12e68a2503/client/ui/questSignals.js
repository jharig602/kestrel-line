import { h } from './dom.js';

export const storyQuest=q=>!!(q.chapter||q.nightChapter);
// Which part of which story, for the jobs that are told in parts: shared/data/arcs.js.
export const arcLabel=q=>q.arc?q.arc.name+' · Part '+q.arc.part+' of '+q.arc.of:'';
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
  const label=contractor+' Viper quests, '+scav+' Roughneck quests'+(story?', including '+story+' story':newStory?', story available':'');
  return h('span.quest-tally',{'aria-label':label,title:label},
    h('span',{'data-track':'contractor'},(short?'V ':'Viper ')+contractor),
    h('span',{'data-track':'scav'},(short?'R ':'Roughneck ')+scav),
    story>0?h('span',{'data-track':'story'},'★'+(short?'':' Story')+(story>1?' '+story:''))
      :newStory&&h('span',{'data-track':'story'},'☆'));
}
export function routeKey(rows,openAnywhere,offers){
  return h('div.quest-key',{},
    h('span',{'data-track':'contractor'},'V · Viper'),
    h('span',{'data-track':'scav'},'R · Roughneck'),
    h('span',{'data-track':'story'},'★ Story'),
    offers&&h('span',{'data-track':'story'},'☆ Available'),
    h('button.any-link',{type:'button',onclick:openAnywhere},'Any map · '+rows.length,taskTally(rows,true),'›'));
}
