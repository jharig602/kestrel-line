import { ownSides } from './mySide.js';
import { supplies } from './preflight.js';
import { construction, shopping } from './supplies.js';
import { dossier, gym } from './training.js';
import { rangeBonus, pendingSoak } from '../../shared/data/training.js';
import { buildable } from './notices.js';
import { games, visiblePrize } from '../../shared/data/diversions.js';
import { workshop } from './workshop.js';
import { h, mk } from './dom.js';
import { STATIONS } from '../../shared/data/traders.js';
import { CORNER, handedIn, inCorner } from '../../shared/data/projects.js';
import { partsFound } from '../../shared/items/inventory.js';
import { cabin } from './cabin.js';
import {trophyWall} from './trophyWall.js';
import { icon } from './icons.js';
import { ROMAN, TOP, workFor } from '../../shared/data/stationLevels.js';
import { mined } from '../../shared/data/miner.js';
import { away, seats, hurryCost, crewFor, going, SCAV_VETERAN } from '../../shared/data/crew.js';

// Immediate loading view and WebGL share the same orthographic layout.
const anchors = {water:[385.538,351.977],intel:[698.944,375.065],recycler:[815.602,487.203],gym:[213.649,412.539],tub:[245.077,188.893],coach:[388.337,192.918],pantry:[377.578,436.378],press:[934.701,406.159],sewing:[802.502,622.020],armory:[928.106,494.705],shelves:[908.693,628.843],infirmary:[141.279,510.981],stove:[485.428,374.907],radio:[596.219,378.241],bench:[835.804,395.607],miner:[699.580,463.300],crew:[260.838,519.729],rack:[132.644,609.271],corner:[257.068,624.670],range:[522.592,211.873]};
// 3:2 crops of the five dedicated station models in the finished shelter.
import {stationStrip} from './stationStrip.js';
const extraTiles=['water','intel','recycler','miner','crew'];
const tiles='skills gym range tub coach arcade pantry press sewing armory shelves infirmary stove bench radio rack'.split(' ');
function illustration(id) {
  const column=extraTiles.indexOf(id);
  if(column>=0)return h('i.lodge-art.station-photo',{'aria-hidden':'true',style:'background-image:url('+stationStrip+');background-position:'+column*25+'% 50%;background-size:500% 100%'});
  const index=tiles.indexOf(({build:'bench',craft:'bench',corner:'rack'})[id]||id);
  return h('i.lodge-art',{'aria-hidden':'true',style:'--u:'+(index%4)*100/3+'%;--v:'+Math.floor(index/4)*100/3+'%'});
}
const nextStep = {
  water:['Run a hose to the cistern.','Fit a mixing valve.'],
  intel:['Wire the district receivers.','Decode transmissions in house.'],
  recycler:['Mount a manual press.','Install a powered cutter.'],
  gym:['Lay a rubber floor and set up the barbell, rower and shuttle markers.','Add a rack and extra plates.','Install a pulley and cable tower.'],
  tub:['Connect the cedar plunge tub.','Fit the circulation pump and chiller.'],
  coach:['Mount a spotting scope and score board.','Install a second screen for reviewing shots.'],
  pantry:['Fit a drying cupboard and storage jars.','Add the preserving kettle and a bottle rack.'],
  press:['Bolt the manual press onto a trestle.','Fit a motor and a sorting tray.'],
  sewing:['Install a treadle machine and spool stand.','Add a powered stitcher and rolls of heavy fabric.'],
  armory:['Install a vise and a parts board.','Fit a second tool rail and an inspection lamp.'],
  range:['Set up steel plates and extend the lane.','Install the powered target rail.'],
  shelves:['Build the first storage rack.','Add a second rack and floor locker.','Fill the upper tier with supply cases.'],
  infirmary:['Replace the bedroll with a field cot.','Install a monitor and IV stand.'],
  stove:['Fit an oven plate and hang a stock pot.','Add a water barrel and a larder.'],
  bench:['Build a tool wall and a solid wood bench.','Add a press, task light and tool chest.'],
  rack:['Hang a rail with a few decent coats.','Add boots, a mirror and a shelf of finds.','Put up a second rail and a locked trunk.'],
  miner:['Bolt one rig to a frame and run a cable.','Add a second rig and a bigger fan.','Fill the frame and duct the heat outside.'],
  crew:['Put up a bunk and hand somebody the gear to start with.','Add the top bunk and a second set of gear.','Fit a weapon rack and hand over the good armor.'],
  radio:['Set up a receiver and signal monitor.','Install an aerial and a second receiver.'],
};

/** I to V, lit as far as it has come. The last one is gold: nothing more to do here. */
export const numerals=(k,n)=>h('span.camp-progress.numerals',{'aria-label':'Level '+n+' of '+k.cost.length},k.cost.map((_,i)=>h('i.numeral'+(i<n?'.on':'')+(i===TOP-1?'.top':''),{},ROMAN[i+1])));

/** The page keeps itself: `root.refresh()` takes a newer save and changes what is written on it. The picture, the people
 *  and where you stand stay put. Building the page again for every answer from the server showed as a flicker. */
export function bivouac(p, state, want, record, onRange, gunsmith, care, now, shelter, playCabinet, careGuns, desk, find, walk) {
  p={...p};
  const canvas=h('canvas',{'aria-label':'Cutaway of your winter shelter'});
  const stage=h('div.camp-stage',{},canvas);
  let illustrated=!shelter;
  const aside=h('div.camp-info.scroll'), detail=h('div.camp-detail'), overview=h('div.camp-overview');
  const menu=h('div.camp-tabs');
  const pins=new Map(),unplaced=new Set();
  let levels, ready, readyStations, readyTracks, readyCorner, built;
  const level=k=>levels[k.id] || 0;
  function tally() {
    levels=p.stations;ready=buildable(p);
    readyStations=STATIONS.filter(k=>ready.has(k.id)).length;
    readyTracks=CORNER.filter(k=>ready.has(k.id));readyCorner=readyTracks.length;
    built=STATIONS.reduce((sum,k)=>sum+level(k),0);
  }
  tally();
  const max=STATIONS.reduce((sum,k)=>sum+k.cost.length,0);
  const count=id=>partsFound(p,id);
  /** The next level: what it does, what it takes, and what has been handed in. The same for a station and for the Weasels' corner. */
  function nextLevel(k,step) {
    const n=level(k), cost=k.cost[n];
    if(!cost)return h('div.camp-complete',{},h('b.numeral.top',{},ROMAN[TOP]),' Finished');
    const needs=supplies(cost[1],count,handedIn(p,k.id)), ok=ready.has(k.id);
    const give=item=>want('addParts',{id:k.id,item},'good');
    const kinds=needs.parts.filter(q=>q.done<q.need&&q.stock>0).length;
    return h('div.camp-next',{},h('small',{},'Level '+ROMAN[n+1]+' · '+(ok?'Ready':needs.owned+' / '+needs.total+' parts')),h('b',{},k.text[n+1]),
      step && h('p',{},step),h('small',{},'✓ Raid finds · What you hand in stays'),
      shopping(needs,find,true,give),
      kinds>1 && !ok && h('button.recipe-link',{onclick:e=>{e.currentTarget.disabled=true;give();}},'Hand in everything you have ›'),
      h('button.camp-build',{disabled:!ok,onclick:async e=>{
        const button=e.currentTarget;button.disabled=true;
        try {await want('upgrade',{id:k.id},'good');} finally {button.disabled=false;}
      }},n?'Upgrade':'Build',h('span',{},mk(cost[0]))),
      cost[0]>p.money && h('small',{},mk(cost[0]-p.money)+' short'));
  }
  /** What the Weasels teach you. One is open at a time. */
  function corner() {
    return h('section.corner',{},h('button.station-return',{onclick:()=>select('build')},'‹  Station overview'),
      h('header.lodge-title',{},illustration('corner'),h('div.camp-label',{},'Weasel raids only'),h('h2',{},'Weasel Corner')),
      h('p.hint',{},'These work when you go in as a Weasel, alongside the Coat Rack. Your Viper gets nothing from them.'),
      CORNER.map(k=>{
        const n=level(k), open=state.corner===k.id;
        return h('article.corner-track'+(ready.has(k.id)?'.can-build':''),{},
          h('button.corner-head',{'aria-expanded':String(open),onclick:()=>{const at=aside.scrollTop;state.corner=open?'':k.id;select('corner');aside.scrollTop=at;}},
            h('strong',{},k.name),numerals(k,n),h('small',{},k.text[n])),
          open && nextLevel(k));
      }));
  }
  /** What the miner has made, and when the next one is due. */
  function coins() {
    const m=mined(p.miner,levels.miner,now()), min=Math.ceil(m.next/60000), of=m.next ? m.done%1 : 1;
    return h('div.camp-miner',{},h('div.camp-need',{},h('img',{src:icon('l-eth'),alt:''}),'Ethereum ready',h('b'+(m.ready?'.enough':''),{},m.ready+' / '+m.holds)),
      h('div.xp',{},h('u',{style:'width:'+Math.round(of*100)+'%'})),
      h('small',{},m.next ? 'Next one in '+(min>=60 ? Math.floor(min/60)+' h '+min%60+' min' : min+' min')+'. It runs while you are away' : 'Full. It has stopped until you collect'),
      h('button.camp-enter',{disabled:!m.ready,onclick:()=>want('coins',{},'good')},'Collect to the stash'));
  }
  /** Who sleeps here, how they are, and whether they come along. */
  function crew() {
    if(!seats(levels))return null;
    function roster(scav){
      const role=scav?'scav':'pmc', chosen=going(p,1,scav);
      return h('div.camp-crew',{},
        h('strong.crew-available',{},scav?'Weasels · Rep '+p.scav.rep:ownSides(),h('span',{},chosen.length+' of '+seats(levels)+' ready')),
        crewFor(p,scav).slice(0,seats(levels)).map((q,n)=>{
          const status=q.out?'Recovering · Misses '+q.out+(q.out>1?' raids':' raid')
            :q.stay?'Stays home':chosen.includes(q)?'Available':p.scav.rep<0?'Needs rep 0':'Reserve · Needs rep +1';
          return h('div.camp-need.bunk-person',{'data-status':q.out?'out':chosen.includes(q)?'in':'rest'},
            h('span',{},h('strong',{},q.name),h('small',{},' '+status)),
            h('b.enough',{},q.out ? h('button.small',{disabled:p.money<hurryCost(q),onclick:()=>want('crewCare',{n,role},'good')},'Ridgeway · '+mk(hurryCost(q)))
              : h('button.small',{'aria-pressed':String(!q.stay),onclick:()=>want('crewStay',{n,role,on:!q.stay})},q.stay?'Bring along':'Leave home')));
        }));
    }
    return h('div.camp-crew',{},roster(false),roster(true),
      h('button.recipe-link',{onclick:()=>select('infirmary')},'Sick Bay · Recovery after loss · '+away(levels)+(away(levels)===1?' raid':' raids')+' ›'),
      h('p.hint',{},'Weasel rep 0 unlocks one companion, +1 unlocks every bunk you have built, and +'+SCAV_VETERAN+' improves gear and medicine.'),
      h('p.hint',{},'They fill your squad up to four: three alone, two with one friend, one with two friends. In a squad everyone brings one in turn, so two players bring one each. Crew keep their kits. Only raids on their own side count toward recovery. Sick Bay speeds it up.'));
  }
  function prize(game) {
    const {id,name,rule,goal}=game, best=p.pastimes?.[id]?.best || 0;
    const visible=visiblePrize(p,id);
    return h('div.trophy-game',{},
      h('div',{},h('strong',{},name),h('small',{},'Best '+best+' / '+goal)),
      h('p',{},rule),
      h('div',{},h('span',{},game.prize),
        best>=goal && h('button.small',{onclick:()=>want('gameRecord',{id,hidden:visible})},visible?'Hide':'Display'),
        id!=='drive' && h('button.small',{onclick:()=>onRange(null,name)},'Play ›')));
  }
  // Scale the cached frame around the selected station. No extra GL pass.
  const zoom=h('button.camp-zoom',{onclick:()=>{state.closeup=!state.closeup;focusStation();}});
  function focusStation() {
    const id=state.station, target=id==='arcade'?cabinet:unplaced.has(id)?null:pins.get(id);
    const x=parseFloat(target?.style.left) || 50,y=parseFloat(target?.style.top) || 50;
    const origin=v=>Math.min(100,Math.max(0,v*2-50));
    stage.style.transformOrigin=origin(x)+'% '+origin(y)+'%';
    stage.classList.toggle('lodge-focus',!!state.closeup);
    visibility.hidden=!!state.closeup;
    zoom.textContent=state.closeup?'Zoom out':'Zoom in';
    zoom.setAttribute('aria-pressed',String(!!state.closeup));
    for(const [key,pin] of pins) pin.hidden=!!(state.hidePins||state.closeup||unplaced.has(key));
  }
  function select(id,again=false) {
    // A station chosen during the first bake must stay open when it finishes.
    if(!again && stage.isConnected && stage.hasAttribute('aria-busy'))state.campDesk=true;
    if(!again && !directory.hidden && !automaticIndex)toggleIndex(false);
    if(inCorner(id)){state.corner=id;id='corner';}
    state.station=id;
    if(automaticIndex)for(const button of directory.querySelectorAll('[data-target]'))
      button.setAttribute('aria-pressed',String(button.dataset.target===id));
    focusStation();
    const chosen=[...menu.children].find(el=>el.value===id);
    if(!again)requestAnimationFrame(()=>{if(chosen?.isConnected && state.station===id)
      menu.scrollLeft=chosen.offsetLeft-(menu.clientWidth-chosen.offsetWidth)/2;});
    for(const [key,pin] of pins) pin.setAttribute('aria-pressed',String(key===id));
    for(const e of menu.children) e.setAttribute('aria-pressed',String(e.value===id));
    const k=STATIONS.find(s=>s.id===id);
    if(illustrated) cabin(canvas,levels,id,p);
    record.hidden=!!k;detail.hidden=!k;
    aside.scrollTop=0;
    if(id==='skills'){
      record.hidden=true;detail.hidden=false;
      detail.replaceChildren(dossier(p,state,select,illustration(id)));return;
    }
    if(id==='arcade'){
      record.hidden=true; detail.hidden=false;
      detail.replaceChildren(h('header.lodge-title',{},illustration(id),h('div.camp-label',{},'Free play · 3 lives'),h('h2',{},'Night Shift')),
        h('button.camp-enter',{onclick:playCabinet},'Play arcade  ›'),
        h('p.hint',{},'Steer with the arrows or A / D. Finish a run to save your score.'),
        prize(games[2]),h('button.recipe-link',{onclick:()=>select('range')},'Range challenges ›'));
      return;
    }
    if(id==='corner'){
      record.hidden=true;detail.hidden=false;
      state.corner??=(CORNER.find(k=>ready.has(k.id))||CORNER[0]).id;
      detail.replaceChildren(corner());
      return;
    }
    if(id==='build'){
      record.hidden=true;detail.hidden=false;
      detail.replaceChildren(construction(STATIONS,level,count,p.money,ready,state,illustration,(to,track)=>{if(to==='corner')state.corner=track||readyTracks[0]?.id||state.corner;select(to);},id=>handedIn(p,id),readyTracks));
      return;
    }
    if(id==='craft'){
      record.hidden=true;detail.hidden=false;
      detail.replaceChildren(workshop(p,state,want,select,find,now));
      return;
    }
    if (!k) return;
    const n=level(k);
    const bar=numerals(k,n);
    detail.replaceChildren(...[
      h('button.station-return',{onclick:()=>select('build')},'‹  Station overview'),
      h('header.lodge-title',{},illustration(id),h('div.camp-label',{},n?'Level '+ROMAN[n]:id==='range'?'Open for practice':'Not installed',bar),
      h('h2',{},k.name)),
      id==='gym' && gym(p,want,now,select,walk&& (async id=>{
        // A player can open the station list before the map finishes mounting.
        await walking;
        if(root.isConnected)root.querySelector('.walk-camp')?.startGym(id);
      })),
      (id==='gym'||id==='tub') && walk && pendingSoak(p) && h('button.camp-enter',{onclick:()=>{
        const roam=root.querySelector('.walk-camp');
        if(roam)roam.walkToTub();
        else {state.campDesk=false;state.walkTub=true;}
      }},'Get in the recovery tub  ›'),
      id==='tub' && h('button.recipe-link',{onclick:()=>select('gym')},'Train at the gym  ›'),
      id==='coach' && h('button.recipe-link',{onclick:()=>select('range')},'Shooting range  ›'),
      id==='range' && h('section.training',{},
        h('p',{},'Land hits to train Marksmanship. Finish reloads to train Reloading. Both improve the gun class you used. Practice ammo is free.'),
        h('button.recipe-link',{onclick:()=>{state.skillsTab='arms';select('skills');}},'Weapon skills  ›'),
        h('button.recipe-link',{onclick:()=>select('coach')},'Coaching · '+100*rangeBonus(p)+'% XP  ›')),
      id==='range' && h('button.camp-enter',{onclick:()=>onRange()},'Solo drills  ›'),
      id==='range' && h('div.challenges',{},prize(games[0]),prize(games[1]),
        h('button.recipe-link',{onclick:()=>select('arcade')},'Arcade cabinet ›')),
      (k.group || ['rack','bench','stove','infirmary'].includes(id)) && h('button.recipe-link',{onclick:()=>{
        state.recipeGroup=k.group || {rack:'Armor',bench:'Guns',stove:'Meals',infirmary:'Medical'}[id];select('craft');
      }},'Craft from stash ›'),
      desk && ['water','intel','recycler','armory','pantry'].includes(id) && h('button.camp-enter',{onclick:desk},'Supply desk  ›'),
      id==='bench' && careGuns && h('button.camp-enter',{onclick:careGuns},'Weapon care  ›'),
      id==='bench' && gunsmith && h('button.camp-enter',{onclick:gunsmith},'Open Gunsmith  ›'),
      (n || ['range','shelves','infirmary','stove'].includes(id)) ? h('div.camp-bonus',{},h('small',{},'Current · '+(n?ROMAN[n]:'Not built')),(k.group || ['range','bench','radio'].includes(id) ? k.text.slice(id==='range'?0:1,n+1) : [k.text[n]]).join(' · ')) : null,
      id==='miner' && n>0 && coins(),
      id==='crew' && n>0 && crew(),
      nextLevel(k,nextStep[id][n]||workFor(id,nextStep[id].length,n+1)),
      (id==='infirmary' || id==='stove') && care()].filter(Boolean));
  }
  for(const k of STATIONS) {
    const [x,y]=[anchors[k.id][0]/11,anchors[k.id][1]/7.6];
    const pin=h('button.camp-pin',{'data-station':k.id,style:'left:'+x+'%;top:'+y+'%',onclick:()=>select(k.id)},h('i'));
    stage.append(pin); pins.set(k.id,pin);
  }
  // The corner has five separate upgrade tracks and one shared map position.
  const cornerPin=h('button.camp-pin',{'data-station':'corner',
    style:'left:'+anchors.corner[0]/11+'%;top:'+anchors.corner[1]/7.6+'%',
    onclick:()=>select('corner')});
  stage.append(cornerPin);pins.set('corner',cornerPin);
  const cabinet=h('button.camp-machine',{'data-station':'arcade',title:'Play Night Shift','aria-label':'Play Night Shift',onclick:()=>{select('arcade');playCabinet();}});
  stage.append(cabinet);
  for(const [value,title] of [['skills','Skills'],['corner','Weasel'],['rack','Coats'],['gym','Gym'],['range','Range'],['craft','Craft'],['arcade','Arcade'],['record','You'],['tub','Recovery'],['coach','Coaching'],['water','Water'],['intel','Intel'],['recycler','Recycle'],['pantry','Pantry'],['press','Press'],['sewing','Sewing'],['armory','Armory'],['shelves','Storage'],['infirmary','Sick Bay'],['stove','Stove'],['bench','Bench'],['radio','Radio'],['miner','Miner'],['crew','Bunks']])
    menu.append(h('button',{'data-station':value,value,onclick:()=>select(value)},title));
  if(desk)menu.prepend(h('button.supply-symbol',{onclick:desk},'Supply desk'));
  const visibility=h('button.camp-visibility',{onclick:()=>{
    state.hidePins=!state.hidePins;
    updatePins();
  }});
  function updatePins() {
    visibility.textContent=state.hidePins?'Show markers':'Hide markers';
    focusStation();
  }

  visibility.textContent=state.hidePins?'Show markers':'Hide markers';
  // All pins, including unbuilt stations and unplaced models, have a named destination.
  const directory=h('div.station-index',{hidden:true,onkeydown:e=>{
    if(e.key==='Escape'){e.stopPropagation();toggleIndex(false);}
  }});
  const browse=h('button.browse-base',{'aria-expanded':'false',onclick:()=>toggleIndex(directory.hidden)},'All stations');
  let automaticIndex=false;
  function toggleIndex(on,automatic=false){
    if(automaticIndex && !automatic)return;
    automaticIndex=automatic && on;
    browse.disabled=automaticIndex;
    directory.hidden=!on;
    browse.textContent=automaticIndex?'Preparing shelter…':on?'Back to shelter':'All stations';
    browse.setAttribute('aria-expanded',String(on));
    if(!on){if(!automatic)browse.focus({preventScroll:true});return;}
    const labels={craft:'Craft items',build:'Build & upgrade',record:'Profile & ranks',skills:'Skills',corner:'Weasel Corner',arcade:'Night Shift'};
    const names=new Map(STATIONS.map(k=>[k.id,k.name]));
    directory.replaceChildren(...[
      ['Workshop',['build','craft','bench','armory','press','sewing','recycler','shelves']],
      ['Personnel',['crew','corner','rack','skills','gym','range','coach','record']],
      ['Recovery',['infirmary','stove','pantry','water','tub']],
      ['Other stations',['intel','radio','miner','arcade']]
    ].map(([title,ids])=>h('section',{},h('h3',{},title),ids.map(id=>
      h('button',{'data-target':id,'aria-pressed':String(id===state.station),onclick:()=>select(id)},
        labels[id]||names.get(id), (ready.has(id)||(id==='corner'&&readyCorner>0))&&h('small',{},'Ready'))))));
    directory.scrollTop=0;
    if(!automatic)directory.querySelector('button')?.focus({preventScroll:true});
  }
  const step=(dir)=>menu.scrollBy?.({left:dir*menu.clientWidth*.75});
  const dock=h('div.lodge-dock',{},h('button',{'aria-label':'Previous stations',onclick:()=>step(-1)},'‹'),
    menu,h('button',{'aria-label':'More stations',onclick:()=>step(1)},'›'));
  const upgrades=h('button.module-open',{onclick:()=>select('build')}), progress=h('span'), meter=h('div.camp-meter',{'aria-hidden':'true'});
  // The number on the Bivouac tab counts these as well, and nothing on the page said where the last one was.
  const cornerUps=h('button.module-open.can-build',{onclick:()=>{state.corner=readyTracks[0]?.id||state.corner;select('corner');}});
  /** Everything outside the open station that says how far the base has come. */
  function marks() {
    const number=n=>n>0?[h('i.notice-count',{},n)]:[];
    for(const k of STATIONS){
      const pin=pins.get(k.id),n=level(k),can=ready.has(k.id);
      pin.classList.toggle('can-build',can);pin.classList.toggle('finished',n>=TOP);
      pin.title=k.name+(can?' · Ready to build':'');
      pin.setAttribute('aria-label',k.name+(n?', level '+ROMAN[n]:''));
      pin.firstChild.textContent=can?'↑':n?ROMAN[n]:(k.id==='range'?'›':'+');
    }
    const cornerName='Weasel Corner'+(readyCorner?' · '+readyCorner+' ready':'');
    cornerPin.classList.toggle('can-build',readyCorner>0);
    cornerPin.title=cornerName;cornerPin.setAttribute('aria-label',cornerName);
    cornerPin.replaceChildren(...(readyCorner?[h('i',{},readyCorner)]:[]));
    for(const tab of menu.children){
      if(tab.value==='corner'){tab.querySelector('i')?.remove();tab.append(...number(readyCorner));}
      if(tab.value)tab.classList.toggle('can-build',ready.has(tab.value)||tab.value==='corner'&&readyCorner>0);
    }
    upgrades.classList.toggle('can-build',readyStations>0);
    upgrades.replaceChildren('Upgrades',...number(readyStations));
    cornerUps.replaceChildren(...(readyCorner?['Weasel upgrades',...number(readyCorner)]:[]));
    cornerUps.style.display=readyCorner?'':'none';
    progress.textContent=built+' / '+max+' upgrades';
    meter.style.width=100*built/max+'%';
  }
  overview.append(h('div.camp-head',{},browse,upgrades,cornerUps,progress,visibility,meter),
    h('div.camp-view',{},stage,zoom,directory),dock);
  marks();
  aside.append(detail,trophyWall(p.trophies),record);
  select(state.station || 'build');
  const root=h('div.camp',{},overview,aside);
  function celebrate() {
    if (state.built==null || state.built>=built) return;
    root.classList.add('camp-upgraded');
    const pin=pins.get(state.station);
    if (pin) {
      const badge=h('div.camp-toast',{role:'status'},'Installed · Level '+ROMAN[levels[state.station]]);
      stage.append(badge);setTimeout(()=>badge.remove(),2400);
    }
  }
  celebrate();
  // Mount controls independently of the expensive lighting pass. A completed
  // frame replaces only the ground and rigs, preserving the route and squad.
  let walker, projection, people=false, lost=false;
  const controller=walk && import('./campWalk.js').catch(error=>{
    lost=true;console.warn('Walking is unavailable',error);
  });
  async function startWalk() {
    if(!controller)return;
    const module=await controller;
    if(!module || !root.isConnected)return;
    if(!walker){
      const ground=projection || cabin(document.createElement('canvas'),{...levels,grounds:true},null,p);
      walker=module.campWalk({...walk,onRange,root,canvas,stage,projection:ground,p,state,select,want});
    }
    if(!projection)return;
    walker(projection);
    if(shelter.walkers && !people){
      people=true;
      const rigs=await shelter.walkers(projection);
      if(root.isConnected)walker({},rigs);
      else rigs.dispose();
    }
  }
  // A cached frame goes straight to both the desk and the walk controller.
  // Keep the previous frame during upgrades. When a player beats the first
  // frame, offer real stations immediately. Only illustrate on render failure.
  const scene=()=>JSON.stringify([levels,games.filter(g=>visiblePrize(p,g.id)).map(g=>g.id)]);
  let shown, generation=0;
  function photograph() {
    shown=scene();
    if(!shelter){startWalk().catch(error=>console.warn('Walking is unavailable',error));return;}
    const version=++generation;
    const first=!projection;
    if(first){
      stage.setAttribute('aria-busy','true');
      if(directory.hidden)toggleIndex(true,true);
    }
    const fallback=()=>{
      if(version!==generation || !canvas.isConnected || projection || illustrated)return;
      illustrated=true;
      cabin(canvas,levels,state.station,p);
      startWalk().catch(error=>console.warn('Walking is unavailable',error));
    };
    shelter(canvas,p,basis=>{if(version===generation)projection=basis;}).then(async points=>{
      if(version!==generation || !root.isConnected)return;
      if(!points){fallback();return;}
      illustrated=false;
      if(points.arcade) {
        cabinet.style.left=points.arcade[0]+'%'; cabinet.style.top=points.arcade[1]+'%';
      }
      for(const [key,pin] of pins) {
        // A new module can precede its 3D prop. Keep it on the dock and
        // in the overview without pointing at an unrelated part of the scene.
        if(!points[key]){unplaced.add(key);continue;}
        const [x,y]=points[key];
        pin.style.left=x+'%';pin.style.top=y+'%';
      }
      stage.classList.add('camp-3d');focusStation();
      if(automaticIndex)toggleIndex(false,true);
      await startWalk();
    }).catch(error=>{
      fallback();
      console.warn('Shelter view unavailable',error);
    }).finally(()=>{
      if(version!==generation)return;
      if(automaticIndex)toggleIndex(false,true);
      stage.removeAttribute('aria-busy');
    });
  }
  photograph();
  state.built=built;
  /** A newer save, the squad as it is now, and the page's own record. False when the page has to be built again. */
  root.refresh=(save,squad,sheet,bench)=>{
    if(!root.isConnected||lost||walker&&!walker.alive())return false;
    for(const key of Object.keys(p))if(!(key in save))delete p[key];
    Object.assign(p,save);gunsmith=bench;
    if(walk)walk.sq=squad;
    record.replaceWith(sheet);record=sheet;
    tally();marks();
    select(state.station||'build',true);
    celebrate();state.built=built;
    walker?.refresh(squad);
    if(scene()!==shown)photograph();
    return true;
  };
  return root;
}
