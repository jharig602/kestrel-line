import { campaign,chapter } from '../../shared/data/line.js';
import { icon } from './icons.js';
import { WEAPONS } from '../../shared/items/weapons.js';
import { h, clock } from './dom.js';
import { modelKey,modelLevel,skillName, SKILLS, skillLevel, classes, exercises, gymXP, restLeft, restMinutes, classOf } from '../../shared/data/training.js';

const badges={maintenance:'bench',strength:'gym',endurance:'infirmary',speed:'skills',stealth:'rack',medic:'infirmary',scavenge:'shelves',marksman:'range',reload:'press'};
function badge(p,id) {
  if(id.startsWith('model/'))return h('img.skill-specimen',{src:icon(id.slice(6)),alt:''});
  if(badges[id])return h('i.skill-badge',{'data-skill':id,'data-station':badges[id],'aria-hidden':'true'});
  const gun=['primary','secondary','sidearm'].map(s=>p.inv.equip[s]?.id).find(key=>classOf(key)===id)
    || Object.keys(WEAPONS).find(key=>classOf(key)===id);
  return h('img.skill-specimen',{src:icon(gun),alt:''});
}
function meter(p,id) {
  const xp=Math.floor(p.skills[id]||0), k=SKILLS[id]||{per:60,name:skillName(id)}, n=SKILLS[id]?skillLevel(xp,id):modelLevel(xp);
  const start=k.per*n*n, end=k.per*(n+1)**2, progress=n===10?100:100*(xp-start)/(end-start);
  return h('div.skill-track',{},h('div',{},badge(p,id),h('b',{},k.name),h('span',{},'Lv '+n)),
    h('div.skill-rail',{},h('i',{style:'width:'+progress+'%'})),
    h('div',{},h('span',{},n===10?'Mastered':(end-xp).toLocaleString()+' XP to level '+(n+1)),
      h('span',{},xp.toLocaleString()+' XP')));
}

export function dossier(p,state,select,art) {
  const groups={field:'Field',arms:'Weapons',models:'Mastery'};
  const models=state.skillsTab==='models';
  const equipped=new Set(['primary','secondary','sidearm'].map(slot=>p.inv.equip[slot]?.id));
  const arms=state.skillsTab==='arms', held=new Set(['primary','secondary','sidearm'].map(slot=>classOf(p.inv.equip[slot]?.id)));
  const ids=Object.keys(SKILLS).filter(id=>arms ? id in classes || ['marksman','reload'].includes(id) : !(id in classes) && !['marksman','reload'].includes(id));
  return h('section.training',{},h('header.lodge-title',{},art,h('div.camp-label',{},'Contractor · 10 levels per skill'),h('h2',{},'Skills')),
    h('div.track-tabs',{},Object.entries(groups).map(([id,name])=>h('button',{'aria-pressed':String(id===(state.skillsTab||'field')),onclick:()=>{state.skillsTab=id;select('skills');}},name))),
    h('p',{},models?'Each level on this model reduces recoil buildup by 1% and reload time by 0.25%. Hits and reloads also train the class.':arms?'Hits and reloads train both general skills and the weapon class you use.':'Train at the gym or on contractor raids. These bonuses only apply to contractors.'),
    !arms&&!models&&h('article',{},h('b',{},'Open Season · Permanent upgrades'),
      campaign.map((row,i)=>row[5]&&h('p',{},(chapter(p)>i?'✓ ':'Stage '+(i+1)+' · ')+row[5])),
      h('div.track-source',{},'See Field contracts for objectives')),
    h('button.camp-enter',{onclick:()=>select(arms||models?'range':'gym')},arms||models?'Shooting range  ›':'Field gym  ›'),
    models?Object.keys(WEAPONS).sort((a,b)=>Number(equipped.has(b))-Number(equipped.has(a))||
      (p.skills[modelKey(b)]||0)-(p.skills[modelKey(a)]||0)).map(id=>h('article'+(equipped.has(id)?'.carried':''),{},
      equipped.has(id)&&h('em',{},'Equipped'),meter(p,modelKey(id)),h('div.track-source',{},classes[classOf(id)]))):
    ids.map(id=>h('article'+(held.has(id)?'.carried':''),{},held.has(id)&&h('em',{},'Equipped'),meter(p,id),
      h('p',{},SKILLS[id].text+' per level.'),h('div.track-source',{},SKILLS[id].source))));
}

export function gym(p,want,now,select) {
  const gain=gymXP(p);
  const rows=Object.entries(exercises).map(([id,name])=>{
    const btn=h('button', {onclick:async()=>{
      btn.disabled=true;
      await want('workout',{id},'good');
      if(btn.isConnected) update();
    }});
    function update() {
      const left=restLeft(p,id,now()), max=SKILLS[id].per*100-p.skills[id];
      btn.disabled=left>0 || max<=0;
      btn.textContent=max<=0?'Mastered':left?'Recovering · '+clock(Math.ceil(left/1000)):name+' · +'+Math.min(gain,Math.ceil(max)).toLocaleString()+' XP';
      return left>0;
    }
    update();
    function countdown() { if (btn.isConnected && update()) setTimeout(countdown,1000); }
    if (gain && restLeft(p,id,now())) setTimeout(countdown,1000);
    return h('article',{},meter(p,id),h('p',{},SKILLS[id].text+' per level.'),gain>0 && btn);
  });
  return h('section.training',{},h('p',{},gain?'Each exercise recovers in '+restMinutes(p)+' minutes.':'Build the gym to unlock deadlifts, rowing and shuttle runs.'),
    gain>0 && rows,h('button.recipe-link',{onclick:()=>select('tub')},'Recovery tub  ›'));
}
