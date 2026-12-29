import { skillName } from '../../shared/data/training.js';
import { SKILLS, classOf } from '../../shared/data/training.js';
import { fullButton } from './full.js';
import { h } from './dom.js';
import { label as keyOf } from '../padmap.js';
import { targetModes } from '../practice.js';
import { itemDef } from '../../shared/items/registry.js';
import { locate } from '../../shared/items/inventory.js';

export function rangeMenu(session, resume, restart, leave, touch, pads) {
  const {profile,guns,index,sim}=session;
  const {score}=sim;
  const locations={equip:'equipped',bag:'bag',pockets:'pockets',stash:'stash',secure:'secure'};
  const gun=h('select',{'aria-label':'Practice weapon'},guns.map((it,i)=>
    h('option',{value:i},itemDef(it.id).name+' · '+(locations[locate(profile,it.uid)?.c] || 'loaner'))));
  gun.selectedIndex=index;
  const target=h('select',{'aria-label':'Target'},targetModes(profile.stations.range).map(t=>h('option',{},t)));
  target.value=sim.mode;
  const start=h('button.go',{onclick:()=>restart(gun.selectedIndex,target.value)},score.ended?'Retry drill':'Reset range');
  gun.onchange=target.onchange=()=>{ start.textContent='Start practice'; };
  return h('div.pause.range-options',{role:'dialog','aria-label':'Range options'},
    h('h2',{},score.ended?(sim.challenge?.name || 'Time up'):'Shooting range'),
    h('strong',{},score.hits+' / '+score.shots+' hits · '+score.points+' points'),
    h('div.range-gains',{},h('b',{},SKILLS[classOf(sim.actor.weapon.id)].name+' · '+score.reloads+' reloads'),
      Object.keys(score.gains).length ? Object.entries(score.gains).map(([key,xp])=>h('span',{},skillName(key)+' +'+xp+' XP')) : 'Land hits and finish reloads to earn XP'),
    sim.challenge && h('div',{},score.ended && score.points>=sim.challenge.goal ? 'Goal met · '+sim.challenge.prize : sim.challenge.rule),
    h('div.range-picks',{},gun,target),
    h('p',{},touch ? 'Tap the grenade to switch. Drag to aim and release to throw. Slide back to cancel. Free practice throws and reloads.' :
        keyOf('nade') ? keyOf('nadeKind')+' cycles grenades. Hold '+keyOf('nade')+' to aim with the stick and release to throw. Free practice throws and reloads.' :
        'Q cycles grenades. Hold G to aim with the mouse and release to throw. Free practice throws and reloads.'),
    h('div.range-actions',{},!score.ended && h('button',{onclick:resume},'Resume'),start,
      fullButton(true),h('button',{onclick:pads},'Controller'),h('button',{onclick:leave},'Exit range')),
    touch && h('div.range-actions',{},touch.settings(),h('button',{onclick:touch.edit},'Edit controls')));
}
