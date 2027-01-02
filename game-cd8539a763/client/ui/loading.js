import { ownSide } from './mySide.js';
import { equipmentGrid, scaleEquippedArt } from './equipmentGrid.js';
import { isInsured, insuranceMark } from './insurance.js';
import { survey } from './recon.js';
import { markedOrder } from './questSignals.js';
import { planner, objectives } from './planner.js';
import { rankOf } from '../../shared/data/ranks.js';
import {calendarAt,climate} from '../../shared/world/year.js';
import { terrain, timeText } from '../../shared/world/day.js';
/**
 * Between saying you will go and being there: who you are, what shape you are in, what you carry and what you came for.
 * The map is built and the graphics made ready behind it, and only then does the raid begin, so nobody is waiting for you
 * while you read. The leader starts the countdown after everyone loads.
 */
import { h } from './dom.js';
import { threatText } from '../../shared/data/threat.js';
import { loadingIcons } from './icons.js';
import { mapPlan } from './hud.js';
import { itemDef } from '../../shared/items/registry.js';
import { everyItem } from '../../shared/items/inventory.js';
import { mapDef, loadMap } from '../../shared/world/maps/index.js';
import { questsFor } from '../../shared/data/quests.js';
import { whose, levelAs, coatOf } from '../../shared/data/sides.js';
import { drawGrid } from './mapGrid.js';



/** `look` is the figure and the bars, `bar` how far to the next level, `line` turns a goal into words. */
export function loadingScreen(p, o, { look, bar, line, lines=[], stops=[], studio }) {
  const scav = o.role === 'scav', side = scav ? 'scav' : 'contractor', me = whose(p, side), def = mapDef(o.map);
  // Model thumbnails are expensive on a cold cache. Show the item names
  // immediately, then fill the visible slots over successive browser turns.
  const pictures=[],icons=loadingIcons();
  function picture(id,item){
    const img=h('img',{alt:item?'':itemDef(id).name});
    pictures.push({img,id,item});
    return img;
  }
  const row = (slot, where) => {
    const it=inv.equip[slot];
    if(!it)return null;
    const d = itemDef(it.id), worn = it.maxDurability ? Math.round(it.durability / it.maxDurability * 100) : null;
    const status=[it.mag !== undefined && d.type === 'weapon' && it.mag+' loaded', worn!=null && worn+'%'].filter(Boolean);
    return h('div.kit-cell.ld-item',{},h('small',{},where),scaleEquippedArt(picture(it.id,it),d),
      h('b',{},isInsured(p,it) && insuranceMark(),d.name),status.length>0 && h('span',{},status.join(' · ')));
  };
  const bits = new Map();
  // A borrowed kit was settled after the last raid: server/coat.js.
  const inv = scav ? p.coat.inv : p.inv;
  for (const it of everyItem({ inv: { ...inv, equip: {} } })) {
    // Never mark an uncovered spare just because the same model is insured.
    const covered = isInsured(p,it), key = it.id + '/' + covered;
    if (!bits.has(key)) bits.set(key, {id:it.id, covered, n:0});
    bits.get(key).n += it.n || 1;
  }
  const worn = () => [equipmentGrid('ld-equipment',row), bits.size > 0 && h('div.ld-bits', {}, [...bits.values()].slice(0, 14).map(({id, n, covered}) => h('span', { title: itemDef(id).name }, picture(id), covered && insuranceMark(), n > 1 && h('em', {}, n))))];
  const gear = scav ? [p.scav.rep<0 && h('p.warn',{},'Negative reputation · Weasels will attack on sight.'),...worn()]
    : worn();

  const jobs = questsFor(side).filter((q) => me.quests[q.id]?.s === 'active').map((q) => {
    const left = q.goals.map((g, i) => [g, me.quests[q.id].g[i], g.n || 1]).filter(([, have, n]) => have < n), here = left.filter(([g]) => !g.map || g.map === o.map);
    return { q, left: here };
  }).filter(j=>j.left.length).slice(0, 3);
  // No ways out on it: which of them are open is settled when you arrive.
  const small = innerHeight <= 460, map = loadMap(o.map), stars = questsFor(side).filter((q) => me.quests[q.id]?.s === 'active').flatMap((q) => q.goals.filter((g, i) => g.zone && (!g.map || g.map === o.map) && me.quests[q.id].g[i] < (g.n || 1)));
  const photo=survey(map);
  const k=Math.min(5,1400/Math.max(map.w,map.h));
  const plan=h('canvas',{width:Math.round(map.w*k),height:Math.round(map.h*k)});
  const paintPreview=ok=>{
    const g=plan.getContext('2d');
    if(!ok){
      g.drawImage(mapPlan(map,null,[],stars,Math.ceil(k),small),0,0,plan.width,plan.height);
      return;
    }
    g.drawImage(photo.canvas,photo.x*k,photo.y*k,photo.w*k,photo.h*k);
    drawGrid(g,map,{k,dx:0,dy:0},plan.width,plan.height,Math.max(18,Math.round(plan.width/50)));
    g.textAlign='center';g.textBaseline='middle';g.shadowBlur=4;g.shadowColor='#000';
    g.fillStyle='#ffd36a';g.font='bold '+Math.max(22,plan.width/32)+'px sans-serif';
    for(const q of map.zones)if(stars.some(t=>t.zone===q.id)){
      g.fillText('★',(q.x0+q.x1+1)*k/2,(q.y0+q.y1+1)*k/2);
    }
  };
  let planTimer;
  if (!photo || photo.canvas) paintPreview(!!photo?.canvas);
  else {
    planTimer=setTimeout(()=>{if(!gone && plan.isConnected) paintPreview(false);},700);
    photo.ready.then(ok=>{
      clearTimeout(planTimer);
      if(!gone && plan.isConnected) paintPreview(ok);
    });
  }
  const skills = scav ? [['Reputation', p.scav.rep], ['Wait for the next coat', `${coatOf(p).wait} min`]].map(([a, b]) => h('div.rec', {}, h('span', {}, a), h('b', {}, b)))
    : [];
  const stamp=h('b',{},'Deploying'), clock=h('strong.ld-clock',{hidden:true});
  const fill = h('u'), says = h('span', {}, 'Getting ready');
  const {day,minute}=calendarAt(),season=climate(def.id,day,minute);
  const el = h(`section.loading.${def.id}`, { 'aria-label': 'Loading the raid' },
    h('header', {},h('div.ld-stamp',{},h('b',{},scav?'Weasel':ownSide()),['relay','resort'].includes(def.id)&&season.snow<.4?'Alpine':terrain(def.id),h('time',{},timeText(minute)+'  '+(def.light==='dark'?(def.id==='tram'?'Indoors':'Underground'):season.label+' · '+season.sun.phase))), h('h1', {}, def.name), h('p', {}, [`${def.minutes} minutes`, ...threatText(def)].join('  ·  '))),
    h('div.ld-cols', {},
      h('div', {}, h('h2', {}, scav ? 'Weasel' : p.name, h('em', {}, `${rankOf(levelAs(p,side))} · Lv ${levelAs(p, side)}`)), bar(side), look),
      h('div.ld-gear', {}, h('h2', {}, scav?'Issued kit':'Loadout'), gear,scav && skills),
      h('div.ld-orders', {}, h('h2', {}, 'Field orders'), jobs.length ? jobs.map(({ q, left }) => h('div.ld-job', {}, h('b', {}, q.name), left.slice(0, 3).map(([g, have, n]) => h('span', {}, stars.includes(g) && h('i', {}, '★ '), markedOrder(map,line(g),g),` (${have}/${n})`)))) : h('p', {},def.blurb)),
      h('div.ld-map', {},h('h2',{},'Sector map',h('em',{},'N ↑')),plan)),
    h('footer', {},stamp, h('i', {}, fill), says, clock));

  let board, deadline=null, timer, gone=false;
  async function thumbnails(){
    if(gone||board||!el.isConnected)return;
    const start=performance.now();
    while(pictures.length&&performance.now()-start<8){
      const {img,id,item}=pictures.shift();
      try{
        const url=await icons.next(id,item);
        if(url&&img.isConnected)img.src=url;
      }catch{/* Text and load status remain available. */}
      if(gone||board)return;
    }
    if(pictures.length)requestAnimationFrame(thumbnails);else icons.dispose();
  }
  requestAnimationFrame(thumbnails);
  function paint() {
    const tenths=Math.min(100,Math.max(0,Math.ceil((deadline-performance.now())/100)));
    clock.textContent=(tenths/10).toFixed(1);
    fill.style.width=(100-tenths)+'%';
  }
  // Clicks and controller inputs cannot accelerate the host clock or fire on entry.
  const block=e=>{
    if(e.target?.closest?.('.planning')) return;
    // The bench mounts on document.body, outside the planning sheet.
    if(board&&!el.classList.contains('ready')&&e.target?.closest?.('.prep-bench'))return;
    if(e.type==='keydown' && /^F\d+$/.test(e.key)) return;
    e.stopImmediatePropagation();
    // Scrolling the loadout must stay local, without changing weapons on entry.
    if(e.type==='wheel' && e.target?.closest?.('.ld-gear'))return;
    if(e.cancelable && e.type!=='touchstart') e.preventDefault();
  };
  const kinds=['keydown','pointerdown','mousedown','touchstart','wheel','contextmenu'];
  for(const k of kinds) window.addEventListener(k,block,{capture:true,passive:false});
  return {
    el,
    step(f,text) { fill.style.width=(f*100)+'%'; says.textContent=text; },
    stops,
    sketch:lines.map(({z,points})=>({z,points})),
    connect(floors,send,portraits=true) {
      icons.dispose();
      const inspect=studio&&(async profile=>{
        if(!await portraits||gone)throw Error('Preview unavailable');
        return studio(profile);
      });
      board=planner(map,objectives(map,p,side,line),{send,floors,scav,stops,shared:o.squad,studio:inspect});
      el.querySelector('.ld-cols').replaceWith(board);
      el.classList.add('meeting');
    },
    status(m) {
      board?.message(m);
      if(m.edit) return;
      const {count,total,left,transit}=m;
      if(gone) return;
      if(left==null) {
        deadline=null;clearInterval(timer);timer=null;clock.hidden=true;
        el.classList.remove('ready');
        says.textContent=(total===1?'Plan your route':'Squad ready '+count+' / '+total)
          +(m.crew?.length ? ' · Crew · '+m.crew.join(' + ') : '');
        stamp.textContent='Planning';
        fill.style.width=(100*count/total)+'%';
        return;
      }
      el.classList.add('ready');
      clock.hidden=false;
      stamp.textContent=total===1?'Ready':'Ready '+total+' / '+total;
      says.textContent='Deploying in';
      const next=performance.now()+left-(transit||0);
      deadline=deadline===null ? next : Math.min(deadline,next);
      paint();
      timer ??= setInterval(paint,33);
    },
    zero() {
      clearInterval(timer);
      fill.style.width='100%'; clock.textContent='0.0'; says.textContent='Entering raid';
    },
    off() {
      if (gone) return;
      gone=true; clearTimeout(planTimer); icons.dispose();clearInterval(timer);board?.dispose?.();
      for(const k of kinds) window.removeEventListener(k,block,{capture:true});
      el.classList.add('off'); setTimeout(()=>el.remove(),350);
    },
  };
}
