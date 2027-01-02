import { ownSide } from './mySide.js';
import { h } from './dom.js';
import { objectivePlace } from '../../shared/world/floors.js';
import { EVIDENCE } from '../../shared/data/evidence.js';
import { KEYS } from '../../shared/data/fieldwork.js';

// Identify real destinations by ID. Item names, map-wide orders and player
// text must never be interpreted as pins or HTML.
export function markedOrder(map,text,goal) {
  const clue=goal.do==='give' && EVIDENCE.find(e=>e.map===map.id && e.id===goal.item);
  const key=clue?.lock && KEYS.find(k=>k.id===clue.lock);
  const locations=[];
  for(const id of [goal.placeId||goal.zone||clue?.zone,goal.nextPlaceId||key?.zone]){
    const zone=id && map.zones.find(q=>q.id===id);
    if(!zone)continue;
    const full=objectivePlace(map,id);
    // The brief Deploy card sometimes gives just the name of the pickup.
    if(clue&&!text.includes(zone.name))text+=(id===key?.zone?' · Key in ':' · ')+full;
    locations.push([text.includes(full)?full:zone.name,full]);
  }
  const via=goal.via && (map.extracts?.find(e=>e.id===goal.via)?.name || goal.via);
  if(via)locations.push([via,via]);
  const parts=[];
  let start=0;
  locations.sort(([a],[b])=>text.indexOf(a)-text.indexOf(b));
  for(const [name,label] of locations){
    const i=text.indexOf(name,start);
    if(!name||i<0)continue;
    parts.push(text.slice(start,i),h('mark.order-place',{},label));
    start=i+name.length;
  }
  parts.push(text.slice(start));
  return parts;
}

export const storyQuest=q=>!!(q.chapter||q.nightChapter);
// Which part of which story, for the jobs that are told in parts: shared/data/arcs.js.
export const arcLabel=q=>q.arc?q.arc.name+' · Part '+q.arc.part+' of '+q.arc.of:'';
export const questTone=(side,story)=>story?'story':side==='scav'?'scav':'contractor';
export const questInk=t=>t.story?'#ffda78':t.side==='scav'?'#ffad70':'#8bd4ff';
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
  const label=contractor+' '+ownSide()+' quests, '+scav+' Weasel quests'+(story?', including '+story+' story':newStory?', story available':'');
  return h('span.quest-tally',{'aria-label':label,title:label},
    h('span',{'data-track':'contractor'},(short?ownSide()[0]+' ':ownSide()+' ')+contractor),
    h('span',{'data-track':'scav'},(short?'W ':'Weasel ')+scav),
    story>0?h('span',{'data-track':'story'},'★'+(short?'':' Story')+(story>1?' '+story:''))
      :newStory&&h('span',{'data-track':'story'},'☆'));
}
export function routeKey(rows,openAnywhere,offers){
  return h('div.quest-key',{},
    h('span',{'data-track':'contractor'},ownSide()[0]+' · '+ownSide()),
    h('span',{'data-track':'scav'},'W · Weasel'),
    h('span',{'data-track':'story'},'★ Story'),
    offers&&h('span',{'data-track':'story'},'☆ Available'),
    h('button.any-link',{type:'button',onclick:openAnywhere},'Any map · '+rows.length,taskTally(rows,true),'›'));
}
