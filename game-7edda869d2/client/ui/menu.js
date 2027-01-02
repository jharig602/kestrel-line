import {stepInfo} from './stepInfo.js';
import {taskBatch} from '../../shared/data/taskBatch.js';
import {jobMaps,mapTitle} from './journal.js';
import { writing } from './writing.js';
import { mayChoose } from '../../shared/data/hawks.js';
import { sideChoice } from './sideChoice.js';
import { menuWarm } from './menuWarm.js';
import { ownSide, ownSides, setSide } from './mySide.js';
import { pageCue, receiptCue } from '../menuAudio.js';
import { kitUp as dress } from './kitUp.js';
import { directory } from './directory.js';
import { itemUses, usesPanel, matchesNeed, questFinder, needName } from './itemLinks.js';
import { journalIndex, newJournal, resetFilters, goalNote, journalMap, pinButton } from './journal.js';
import { debrief } from './debrief.js';
import { arcLabel, storyQuest, taskTally, routeKey, questTone, anywhereQuest } from './questSignals.js';
import { dispatchDesk } from './dispatch.js';
import { locked, shortages, labels } from '../../shared/data/logistics.js';
import { objectivePlace } from '../../shared/world/floors.js';
import { isInsured, insuranceMark } from './insurance.js';
import { greeting } from '../../shared/data/dispatches.js';
import { sectionEditor, showSections } from './stashSections.js';
import { locker } from './locker.js';
import { destinations, marketSwitch, menuBar, symbol } from './navigation.js';
import { maintenance, kitMenu, contractMenu, teamSummary } from './operations.js';
import { kitCheck, muster, soloMember } from './deployment.js';
import { lobby, stationPage } from './lobby.js';
import { inspectKit } from './inspectKit.js';
import { nextCoat } from './nextCoat.js';
import { tradeContext, listingGuide } from './tradeDesk.js';
import { stockPanel } from './stock.js';
import { dumpPanel, kitSettings, savedRules } from './dump.js';
import { rotation,remaining,askPrice } from '../../shared/data/rotation.js';
import { skillName } from '../../shared/data/training.js';
import { forgetHost } from '../invite.js';
import { forgetRecovery, recoveryPoints } from '../recovery.js';
import { keepFile, fileToOffer, refuseFile, tellMedals } from '../appSide.js';
import { rankOf, nextRank, ranks } from '../../shared/data/ranks.js';
import { cabinet } from './arcade.js';
import { portrait } from './portraits.js';
import { bivouac } from './bivouac.js';
import { closeBench, openBench, refreshBench } from './gunsmith.js';
import { touchLayout } from '../touch.js';
import { tasksForMap, mapTasks } from './mapTasks.js';
import { routeAccess } from '../../shared/data/routes.js';
import { planner, objectives } from './planner.js';
import { briefing } from './briefing.js';
/**
 * The Bivouac: everything between raids.
 *
 * One rule keeps this simple. The screen is a pure function of the last profile the server
 * sent, redrawn whenever a new one lands. Nothing here changes a number; it asks.
 */

import { h, mk, clock } from './dom.js';
import { icon } from './icons.js';
import { mailItems } from '../../shared/data/haul.js';
import { settings } from './settings.js';
import { letter } from './teamMail.js';
import { ending } from './ending.js';
import { mailScreen } from './haul.js';
import { gridEl, kitEl, setHost, itemTile, isDragging, hideTip, closeMenu, closePack, refreshMenu, partName } from './inv.js';
import { cap } from './padGlyph.js';
import { JOBS, label as keyOf } from '../padmap.js';
import { itemDef, valueOf } from '../../shared/items/registry.js';
import { wanted } from '../../shared/data/wanted.js';
import { CURRENCIES, purse, rateOf } from '../../shared/data/money.js';
import { packSave, readCopy, restore } from '../backup.js';
import { careers, selectCareer, planDeletion } from '../careers.js';
import { keepSaves, stopServer, guestsHere, isAway } from '../solo.js';
import { WEAPON_SLOTS, canGive, sizeOf, carriedWeight, carriedValue, everyItem, locate, topUpRoom } from '../../shared/items/inventory.js';
import { tailorPage } from './tailor.js';
import { HONORS, SPECIAL, pinBalance, specialById } from '../../shared/data/honors.js';
import { TAILOR, knowsTailor, POSTMASTER } from '../../shared/data/clothing.js';
import { sendSave, fetchSave } from '../moveSave.js';
import { squadBox, squadGo, keypad } from './squad.js';
import { friendsBox, befriend, offerFriend, inApp } from './friendsBox.js';
import { spaced } from '../../shared/number.js';
import { threatText, BOSSES, bossLocation } from '../../shared/data/threat.js';
import { mapIds, mapDef, loadMap } from '../../shared/world/maps/index.js';
import { TRADERS, trader, bestOffer, offerFor, knows, vouched, LOYALTY, loyaltyOf, levelOf, levelXp, SKILLS, skillLevel, FLEA_LEVEL } from '../../shared/data/traders.js';
import { notices } from "./notices.js";
import { SQUAD } from '../../shared/tuning.js';
import { QUESTS, STORY, NIGHT_LINE, MAREN, quest, questsFor, goalText } from '../../shared/data/quests.js';
import { whose, levelAs, coatOf } from '../../shared/data/sides.js';
import { ui, handling, audio, setVolume, questSound } from '../audio.js';
import { going, seats, crewFor } from '../../shared/data/crew.js';
import { KIND_NAME, kindName } from '../kinds.js';
import { forgetReports, readReport, reportDates } from './reportArchive.js';
import { updates } from './fieldNotes.js';
import { statsPage } from './stats.js';
import { passOn } from '../../shared/data/raidlog.js';
import { makeCare } from './care.js';
import { loadingScreen } from './loading.js';

const zoneName = (m, z) => objectivePlace(mapDef(m),z);
export const goalLine = (g) => goalText(g, (i) => itemDef(i).name, (m) => mapDef(m).name, zoneName);

export function makeMenu(root, { shelter, ask, note, onDeploy, onMake, onVisit, onControls, onPad, onRange, solo, slot }) {
  const top = h('div.bar.command-bar'), page = h('div.page'), strip = h('header.station-strip'), dom = h('div.menuscreen.command', {}, top, strip, page);
  root.append(dom);
  const worldTime=()=>Date.now()+clockSkew;
  const warm = menuWarm(shelter,worldTime);
  function prepareMenu() {
    if (document.hidden || dom.style.display === 'none') warm.stop();
    else warm.update(p,st.map);
  }
  document.addEventListener('visibilitychange',prepareMenu);
  let asked = null, p = null, clockSkew = 0, sq = null, live = 'live', link = null;
  let preview, route=null, lineup=null, soloRole='pmc';
  const raidRole=()=>sq ? sq.role || 'pmc' : soloRole;
  function retireLineup(){
    lineup?.dispose();
    lineup=null;
  }
  const journal=newJournal();
  function closePreview() { preview?.dispose?.();preview?.remove();preview=null; }
  function showPreview() {
    closePreview();
    const map=loadMap(st.map);
    const tasks=objectives(map,p,raidRole()==='scav'?'scav':'contractor',goalLine);
    if(route?.map!==map.id) route={map:map.id,lines:[],stops:[]};
    ui('map');
    preview=planner(map,tasks,{studio:shelter?.inspect,prepare:ask,close:closePreview,lines:route.lines,stops:route.stops,scav:raidRole()==='scav',shared:!!sq});
    if(sq)preview.showRoster(sq.members);
    dom.append(preview);
  }
  let friends = null, friendsLate = false;
  const squadDo = async (what, args = {}) => { const r = solo && what==='make' && onMake ? await onMake(!!args.replace) : solo && what === 'join' ? { err: await onVisit(args.code, args) } : await ask('squad', { do: what, role: args.role, map: args.map, n: args.n, on: args.on, code: args.code }); ui(r.err ? 'bad' : 'move'); if (r.err && what !== 'join') note(r.err, 'bad'); return r; };
  const st = { tab: 'deploy', map: 'checkpoint', trader: 'vessel', task: null, flea: null, filter: '', finished: false, selling: null, side: 'contractor', stats: null, look: { side: null, only: null, open: null, show: 50 } };

  function openSettings() {
    ui('click');
    modal(settings({pads:onPad,raids:p?.stats?.raids,editControls:touchLayout?()=>{closeModal();onControls();}:null}));
  }

  /** Ask, and say what went wrong. A successful ask redraws by itself: the server pushes. */
  let crafts=[],rewards=[];
  const gearSounds = {
    addParts:'tool', cleanGun:'brush', unmake:'bolt', patch:'wrap', heal:'tear',
    load:'round', topUp:'round', unload:'eject'
  };
  const want = async (op, args, sound = 'move') => {
    const token=p?.token;
    // A stack can disappear into another stack before the reply arrives.
    const item = sound && (op==='move'||op==='quick'||op==='lockItem') && args?.uid != null
      ? locate({inv:p.inv,stash:p.stash},args.uid)?.item : null;
    if (sound) sound = receiptCue(op,args,sound,item && itemDef(item.id),op==='lockItem' && locked(p,item)) ?? sound;
    const r = await ask(op, args);
    if (token!==p?.token) return r;
    if (r.err) { ui('bad'); note(r.err, 'bad'); draw(); } else if (sound) {
      if (op==='accept'||op==='give'||op==='finish') {
        if (token===p?.token) questSound(op);
      } else if (op==='fit'||op==='strip') { /* The bench plays the fitted part. */ }
      else if (sound==='cash') ui(sound);
      else if (Object.hasOwn(gearSounds,op)) handling(gearSounds[op]);
      else if (op==='eat') handling(sound);
      else ui(sound);
    }
    if (!r.err && op==='craft' && token===p?.token){
      crafts=[args.id,...crafts].slice(0,8);
      note(itemDef(args.id).name+' started','good');
    }
    return r;
  };
  // Receipts are private to this profile. Ignore slow answers after changing
  // tabs, handlers or saves, even if the new profile has the same sale count.
  const browse = (history=false)=>({history, query:'',group:'',ready:false,seq:0});
  let market=browse(),exchange=browse();
  const tradeInfo=cycle=>tradeContext(p,cycle,supplyNeeds,id=>desk('Stash',id));
  async function receipts() {
    const open=market, request=++open.seq;
    const reply=await ask('sales');
    if(market!==open || open.seq!==request) return;
    open.sales=reply.data?.sales;
    open.error=reply.err;
    if(st.tab==='traders') draw();
  }
  function flipStock(history) {
    market=browse(history);
    if(history) receipts();
    draw();
    const shop=page.querySelector('.shop');
    if(shop)shop.scrollTop=0;
  }
  let stashFilter={};
  // Only linked visits form a return path. A normal tab switch ends it.
  let trail=[];
  function visit(tab,apply,target){
    const {station,recipeGroup,craftReady,stationFilter,side,task,finished}=st;
    const positions=[...page.querySelectorAll('.scroll')].map(el=>[el.scrollLeft,el.scrollTop]);
    trail.push({tab:st.tab,stashFilter,positions,station,recipeGroup,craftReady,stationFilter,side,task,finished,
      filters:{...journal,closed:new Set(journal.closed)}});
    closeMenu();closePack();closeModal();
    stashFilter={};st.tab=tab;apply();draw();
    for(const pane of page.querySelectorAll('.scroll'))pane.scrollTop=0;
    if(tab==='stash')page.querySelector('.locker-tools')?.reveal();
    else {
      const el=target();
      el?.classList.add('stock-target');
      const pane=el?.closest('.scroll')?.getBoundingClientRect(),box=el?.getBoundingClientRect();
      if(pane&&(box.top<pane.top||box.bottom>pane.bottom))
        el.scrollIntoView?.({block:'center',inline:'nearest'});
      el?.focus?.({preventScroll:true});
    }
  }
  function backToSource(){
    const {tab,positions,filters,stashFilter:previous,...state}=trail.pop();
    closePack();closeMenu();Object.assign(st,state,{tab});stashFilter=previous;
    Object.assign(journal,filters,{pins:journal.pins});draw();
    [...page.querySelectorAll('.scroll')].forEach((el,i)=>{
      if(positions[i])[el.scrollLeft,el.scrollTop]=positions[i];
    });
  }
  const findStock=need=>visit('stash',()=>{st.stashPane='stash';stashFilter={need};});
  function openUse(row){
    if(row.kind==='quest')return visit('tasks',()=>{
      resetFilters(journal);st.side=row.side;st.task=row.target;st.finished=false;
    },()=>page.querySelector('[data-goal="'+row.index+'"]'));
    visit('bivouac',()=>{
      st.campDesk=true;
      if(row.kind==='recipe'){
        st.station='craft';st.recipeGroup=row.group;st.craftReady=false;
      }else st.station=row.target;
    },()=>{
      const root=row.kind==='recipe'?page.querySelector('[data-recipe="'+row.target+'"]'):page;
      return root?.querySelector('[data-material="'+row.need.id+'"]');
    });
  }
  function go(tab,panel=null,stashPane='stash') {
    if(tab==='deploy'&&panel==='kit'){tab='stash';panel=null;stashPane='kit';}
    if(tab==='stash' && st.tab!=='stash')st.stashPane=stashPane;
    if(trail.length){trail=[];stashFilter={};closePack();}
    if(tab!==st.tab){stashFilter={};market=browse();}
    closeMenu();
    ui(tab===st.tab ? 'click' : pageCue(tab));
    st.panel=panel;st.tab=tab;
    if(tab==='flea')loadFlea();
    if(tab==='stats')loadStats();
    draw();
  }
  function navigate(id) {
    if(id==='loadout'||id==='stash'){
      st.stashPane=id==='loadout'?'kit':'stash';
      go('stash',null,st.stashPane);
      if(id==='stash')page.querySelector('.locker-tools')?.openSearch();
      else page.querySelector('.dump-head button')?.focus({preventScroll:true});
      return;
    }
    if(id==='care')return tend();
    if(id==='settings')return openSettings();
    if(id==='mail')return openMail();
    if(id==='contracts')return contractMenu(ops());
    if(id==='desk')return desk('Stash');
    if(id==='unpack'){go('stash');return openDump();}
    if(id==='kitset')return openKitSettings();
    if(id==='saves')return chooseGame();
    if(id==='gunsmith'){
      const gun=WEAPON_SLOTS.map(k=>p.inv.equip[k]).find(Boolean);
      if(gun)return openBench(base,gun.uid);
      st.stashPane='kit';go('stash',null,'kit');
      return note('Equip a weapon to open Gunsmith.');
    }
    if(id==='service')return service();
    if(id==='presets')return kitMenu(ops());
    if(id==='honors')return achievements();
    if(['region','jobs','keys','team'].includes(id))go('deploy',id==='team'?'crew':id);
    else if(id==='flea'||destinations.some(([key])=>key===id)){
      if(id==='tasks'){st.finished=false;st.task=null;}
      if(id==='traders'){market=browse();if(st.trader===TAILOR.id)st.trader='vessel';}
      go(id);
    }else{
      if(id==='craft')st.craftReady=false;
      if(id==='build')st.stationFilter=null;
      st.station=id;st.campDesk=true;go('bivouac');
    }
    for(const pane of page.querySelectorAll('.scroll'))pane.scrollTop=0;
    (page.querySelector('.station-back') || top.querySelector('nav .on'))?.focus({preventScroll:true});
  }
  function findAction() {
    ui('click');
    closeMenu();closePack();hideTip();
    const finder=directory(navigate,()=>{
      closeModal();
      top.querySelector('.open-finder')?.focus({preventScroll:true});
    },!touchLayout);
    modal(finder);
    finder.querySelector(touchLayout?'button':'input')?.focus({preventScroll:true});
  }
  function retry(message,again) {
    return h('div.locked.retry-page',{},h('p',{role:'alert'},message),h('button',{onclick:again},'Try again'));
  }
  let boardRequest = 0;
  async function loadFlea() {
    const request=++boardRequest;
    st.boardError=null;
    const r=await ask('flea');
    if(request!==boardRequest)return;
    if(r.err){
      st.boardError=r.err;
      if(st.tab==='flea'){if(st.flea)note(r.err,'bad');else draw();}
      return;
    }
    st.flea = r.data.offers;
    if (st.tab === 'flea') draw();
  }

  /** One life or the other. Used wherever a page is about only one of them. */
  let alerts;
  const badge=(n,title)=>n>0 && h('i.notice-count',{title:n+' '+title,'aria-label':n+' '+title},n);
  const sidePick = () => h('div.picks.sidepick', {}, [['contractor', ownSide()], ['scav', 'Weasel']].map(([id, name]) => h(`button.small${st.side === id ? '.on' : ''}`, { ariaPressed: String(st.side === id), onclick: () => { resetFilters(journal); st.side = id; st.task = null; ui('click'); draw(); } },
    name, h('em', {}, ` ${levelAs(p, id)}`), badge(alerts.sides[id],'jobs available or ready'))));
  const care = makeCare(() => p, () => Date.now() + clockSkew, want), tend = () => modal(h('div.health-panel', {}, h('h3', {}, 'Health, food and water'), care.panel()), 'cloth');
  const minutes = (n) => `${Number.isInteger(n) ? n : n.toFixed(1)} min`;
  /** What the scavenger button says: when the next coat is ready, or what is on the rack. */
  const coatWait = () => Math.ceil((p.scav.at - Date.now() - clockSkew) / 1000);
  const coatLine = () => { const l = levelAs(p, 'scav'), w = coatWait(); const line='Lv '+l+' · Rep '+p.scav.rep+(p.scav.rep<0?' · HOSTILE':''); return !routeAccess(p,mapDef(st.map)).scav.open ? line+' · Locked' : w>0 ? line+' · ready in '+clock(w) : line+' · Free kit · '+coatOf(p).name+(!sq && going(p,1,true).length?' · With '+going(p,1,true).map(q=>q.name).join(' & '):''); };
  const levelBar = (side) => { const x = whose(p, side).xp, l = levelAs(p, side), a = levelXp(l), b = levelXp(l + 1); return h('div.xp', { title: `${Math.round(x - a)} / ${b - a} xp` }, h('u', { style: `width:${(x - a) / (b - a) * 100}%` })); };

  let wants = () => [], supplyNeeds=[];
  const desk=(tab,id)=>modal(dispatchDesk({studio:shelter?.inspect,profile:()=>p,team:()=>sq,map:()=>st.map,now:mailNow,want,goal:goalLine},tab,id),'counter');
  const deskButton=(tab,title='Supply desk')=>h('button.small',{onclick:()=>desk(tab)},title);
  const base = {
    highlight:it=>st.tab==='stash'&&stashFilter.need&&matchesNeed(it,stashFilter.need),
    locked:it=>locked(p,it), extras:it=>labels(p,sq,it,supplyNeeds),
    // The home server handles the entire requested transfer in one transaction.
    service: want,
    builds: () => p.builds || {},
    insured: it => isInsured(p, it),
    range: (gun,mode) => onRange(p,gun,mode),
    magPrice: id => mk(askPrice(loyaltyOf(p.traders.vessel),id,1,rotation(mailNow()))),
    ctx: () => ({ inv: p.inv, stash: p.stash }), wanted: (it) => wants(it),
    move: (uid, to, n) => want('move', { uid, to, n }),
    quick: uid => want('quick', { uid }), fills: true,
    load: (uid, ammo) => want('load', { uid, ammo }),
    sortPack: async uid => { const r=await want('sort',{uid}); if(!r.err)note(itemDef(locate(base.ctx(),uid)?.item.id).name+' sorted','good'); },
    menu(item, at) {
      const d = itemDef(item.id), rows = [], ctx = base.ctx();
      if(st.tab==='stash'){
        const uses=itemUses(p,item);
        if(uses.length)rows.push(['Used for · '+uses.length+' ›',()=>{
          closePack();modal(usesPanel(item,uses,openUse));
        },true]);
      }
      if(at?.entry||at?.c==='equip')rows.push([locked(p,item)?'Unlock item':'Lock item',()=>want('lockItem',{uid:item.uid})]);
      rows.push(['Wishlist',()=>desk('Stash',item.id)]);
      // Asked of the stack you carry, or of the one in the stash: either way it is the one you carry that fills.
      const mine = at?.root === 'stash' ? [...everyItem({ inv: p.inv })].find((i) => i.id === item.id && topUpRoom(ctx, i)) : item, more = mine ? topUpRoom(ctx, mine) : 0;
      if (more) rows.push([`${mine === item ? 'Top up from the stash' : 'Top up what you carry'} (+${more})`, () => want('topUp', { uid: mine.uid })]);
      if (at?.c !== 'mod' && d.type !== 'case') rows.push([at?.root === 'stash' ? 'Take with you' : 'Put in stash', () => want('quick', { uid: item.uid }), true]);
      if(d.exchange && at?.root==='stash')rows.push(['Exchange for '+itemDef(d.exchange).name+' · loses raid stamp',
        ()=>want('reclaim',{uid:item.uid},'good')]);
      if (d.type === 'med' && !d.buff && !d.revive) rows.push(['Use now', () => want('heal', { uid: item.uid }, 'good')]);
      if (d.eat) rows.push([d.eat.food > 0 ? 'Eat now' : 'Drink now', () => want('eat', { uid: item.uid }, d.eat.food > 0 ? 'bite':'sip')]);
      if(d.type==='weapon')rows.push(['Weapon care',()=>maintenance(ops(),[item]),true]);
      if (item.maxDurability && item.durability < item.maxDurability - 0.5) rows.push(['Repair...', () => repairBox(item), true]);
      if (CURRENCIES.includes(item.id)) rows.push([`Change all your ${d.name} to marks`, () => want('exchange', { id: item.id }, 'cash')]);
      if (d.type === 'doc') rows.push(['Read', () => modal(h('div.paper', {}, h('h3', {}, d.name), h('p', {}, d.desc), writing(item)), 'unfold'), true]);
      if (at?.root === 'stash' && at.entry && sq?.members.some(m=>!m.you && m.here && !m.raid))
        rows.push(['Mail to squadmate', () => compose(item), true]);
      const best = bestOffer(p, item,rotation(mailNow()));
      if (best) rows.push([`Sell to ${best.trader.name} · ${mk(best.price)}`, async () => {
        const result = await want('sellBest', { uid:item.uid, quoted:best.price }, 'cash');
        if (!result.err) note(`Sold to ${best.trader.name} for ${mk(best.price)}`, 'good');
      }, true]);
      if (item.fir && at?.root === 'stash' && d.type !== 'case' && d.rarity<4) rows.push(['List on Line Exchange…', () => { st.tab = 'flea'; st.selling = item.uid; loadFlea(); draw(); }, true]);
      return rows;
    },
  };

  let arranging=false;
  async function runStashAction(action) {
    if(arranging || state?.sending)return;
    const sync=()=>dom.querySelectorAll('.stash-actions button').forEach(b=>{b.disabled=arranging;});
    arranging=true;
    sync();
    try { await action(); }
    finally { arranging=false; sync(); }
  }
  async function tidyStash() {
    const before=p.stash.items.length;
    const r=await want('sort');
    if(!r.err) note('Stash sorted · '+Math.max(0,before-p.stash.items.length)+' fewer loose stacks','good');
  }
  function stashControls(grid,filter,guide=false) {
    const plan=p.logistics?.sections||[];
    showSections(grid,plan);
    const edit=()=>modal(sectionEditor(p,closeModal,async sections=>{
      const reply=await want('stashSections',{sections},'good');
      if(!reply.err)note(sections.length?'Sections saved · Use Tidy up to sort':'Sections cleared','good');
      return reply.err;
    }));
    return locker(p.inv,p.stash,grid,filter,guide?uid=>openBench(base,uid):null,base.insured,{
      total:mk([...everyItem({stash:p.stash})].reduce((n,it)=>n+valueOf(it),0)),
      edit,sectionCount:plan.length,kit:()=>runStashAction(kitUp),rules:openKitSettings,tidy:()=>runStashAction(tidyStash),
      desk:()=>desk('Stash'),busy:arranging
    });
  }
  function stashPane(name,...context) {
    const grid=gridEl(p.stash,'stash');
    const {tools}=stashControls(grid,stashFilter);
    return h('div.col.scroll.stash-pane.'+name,{},tools,...context,grid);
  }
  /** Dress from the stash and its boxes: kitUp.js. */
  const kitUp=async()=>{
    const token=p.token;
    let moved=false, failed=false;
    await dress(()=>p,async (op,args)=>{
      const r=await ask(op,args);
      if(r.err)failed=true; else moved=true;
      return r;
    },savedRules(),company());
    if(token===p?.token)ui(moved?'kit':failed?'bad':'click');
  };

  /** Anybody to get up, or to be got up by: friends, or whoever you hired. */
  const company=()=>(sq?.members?.length||0)>1||going(p).length>0;
  /** How much Kit up packs and Unpack leaves, from wherever you are in the menu. */
  function openKitSettings() {
    ui('toggle');
    modal(kitSettings({kit:()=>{closeModal();runStashAction(kitUp);},unpack:()=>{closeModal();openDump();}}));
  }
  function openDump() {
    ui('cloth');
    modal(dumpPanel(p,company(),async (args,left)=>{
      const r=await want('dump',args);
      if(!r.err) {
        closeModal();
        note(args.ids.length+' moved to stash'+(left?' · '+left+' still on you':''),'good');
      }
    }));
  }
  async function dumpHaul(ids) {
    const selected=p.haul.filter(it=>ids.includes(it.uid)).map(it=>it.uid);
    if(!selected.length) {note('No new Weasel items','good');return;}
    const r=await want('haul',{action:'fit',ids:selected});
    if(!r.err) {
      const left=p.haul.filter(it=>selected.includes(it.uid)).length;
      note((selected.length-left)+' moved to stash'+(left?' · '+left+' in Mail':''),'good');
    }
  }
  let box = null;
  function closeModal() {
    if(!box)return;
    box.querySelector('.dispatch')?.dispose?.();
    box.querySelector('.kit-view')?.dispose();
    box.querySelector('.arcade-box')?.stop();
    const source=box.reportSource;
    box.dispose?.();
    box.remove();box=null;
    source?.focus({preventScroll:true});
    inbox?.focus?.({preventScroll:true});
    // One window often makes room for the next, so look once that is settled.
    if(friendsLate)setTimeout(()=>{if(box)return;friendsLate=false;if(st.tab==='deploy'&&st.panel==='crew'&&dom.style.display!=='none')draw();},50);
  }
  function playCabinet() {
    modal(cabinet(p.pastimes?.drive?.best || 0,score=>want('gameRecord',{id:'drive',score},null),closeModal));
  }
  function compose(item) {
    if (!sq) return;
    closeMenu(); hideTip();
    const form = letter(sq, p.stash, item, async args => {
      const r = await want('teamMail',args,'good');
      if (!r.err) {
        if (form.isConnected) closeModal();
        note('Team mail sent','good');
      }
      return r.err;
    }, base.insured);
    modal(form);
  }

  let inbox = null, state = null;
  const seen = new Set();
  const mailNow = worldTime;
  const unread = () => Math.max(0,p.mail.length-(p.mailSeen||0));
  const mailButton = () => {
    const count = mailItems(p,mailNow()).length + unread();
    return h('button.mail-link'+(count?'.hot':''),{onclick:openMail,title:'Field mail','aria-label':'Mail · '+count},
      symbol('mail'),h('span',{},'Mail'),badge(count,'deliveries and unread messages'));
  };
  function notifications(){
    ui('unfold');
    modal(updates(p,alerts,crafts,rewards,mailNow(),{
      mail:()=>{closeModal();openMail();},
      quest:(q,side,done=false)=>{closeModal();resetFilters(journal);st.finished=done;st.side=side;st.task=q.id;go('tasks');},
      item:id=>{closeModal();findStock({id});},
      trade:()=>desk('Trade')
    }));
  }
  function closeMail() {
    const returnToMail=inbox?.contains(document.activeElement);
    if(inbox?.isConnected)ui('fold');
    inbox?.remove(); inbox=null; state=null;
    if(returnToMail)top.querySelector('.mail-link')?.focus({preventScroll:true});
  }
  function redrawMail(reset=false) {
    if (!inbox) return;
    const list = inbox.querySelector('.mail-list')?.scrollTop || 0;
    const grid = inbox.querySelector('.mail-scroll')?.scrollTop || 0;
    const offset = inbox.querySelector('.mail-body')?.scrollLeft || 0;
    const body = inbox.querySelector('.mail-equipped')?.scrollTop || 0;
    const tabs = inbox.querySelector('.mail-tabs')?.scrollLeft || 0;
    const input=inbox.querySelector('.locker-search');
    const caret=input&&input===document.activeElement?[input.selectionStart,input.selectionEnd]:null;
    const refocus=inbox.contains(document.activeElement);
    inbox.replaceChildren(mailScreen(p,state,{now:mailNow(),history:showSales,send:sendMail,close:closeMail,redraw:redrawMail,
      stashTools:board=>stashControls(board,state.stashFilter??={}).tools}));
    if(caret){
      const next=inbox.querySelector('.locker-search');
      next.focus({preventScroll:true});
      next.setSelectionRange(...caret);
    }
    if(refocus&&!caret)inbox.focus({preventScroll:true});
    inbox.querySelector('.mail-list').scrollTop=reset?0:list;
    inbox.querySelector('.mail-scroll').scrollTop=grid;
    inbox.querySelector('.mail-equipped').scrollTop=body;
    inbox.querySelector('.mail-body').scrollLeft=offset;
    inbox.querySelector('.mail-tabs').scrollLeft=tabs;
  }
  async function sendMail(op,args,message) {
    const current = state;
    if (!current || current.sending || arranging) return;
    current.review = null;
    current.sending = true;
    const result = await want(op,args,args.action==='sell'?'cash':'move');
    if (current!==state) return;
    if (op==='buyBack' && !result.err && state.sales) state.sales=state.sales.filter(s=>s.id!==args.id);
    state.sending=false;
    state.uid=state.confirm=null;
    if (op==='fitMail') {
      const left=mailItems(p,mailNow()).filter(r=>args.ids.includes(r.item.uid)).length;
      message=(args.ids.length-left)+' stashed · '+left+' left in Mail';
    }
    state.message=result.err || message;
    redrawMail();
  }
  async function showSales() {
    const current = state;
    Object.assign(current,{sales:[],filter:null,review:null,confirm:null,uid:null,message:'Loading sales…'});
    const request = current.sales;
    redrawMail(true);
    const r = await ask('sales');
    if (state !== current || state.sales !== request) return;
    state.sales = r.data?.sales || [];
    state.message = r.err || 'Each item costs exactly what you received.';
    redrawMail(true);
  }
  function openMail(history=false) {
    closeMenu(); hideTip();
    if (!inbox) {
      ui('unfold');
      state={filter:null,uid:null,r:0};
      inbox=h('div.modal.post-office',{tabIndex:-1,onkeydown:e=>{
        if(box||!dismissKey(e))return;
        if(state.review||state.confirm||state.uid!=null){
          state.review=state.confirm=state.uid=null;
          state.message='';redrawMail();
        }else closeMail();
      }});
      dom.append(inbox);
      inbox.focus?.({preventScroll:true});
    }
    for (const {item} of mailItems(p,mailNow())) seen.add(item.uid);
    if (history === true) { showSales(); return; }
    if (unread() && !state.reading) {state.reading=true; ask('mailRead');}
    redrawMail();
  }
  function checkMail() {
    if (!p || dom.style.display==='none') return;
    if (inbox && !inbox.isConnected) closeMail();
    const now=mailNow(), arrived=mailItems(p,now).some(r=>!seen.has(r.item.uid));
    if (inbox) for (const el of inbox.querySelectorAll('time')) el.tick?.(now);
    if (!arrived && !unread()) return;
    if (box || isDragging() || document.querySelector('.gs-wrap') || document.querySelector('body>.menu')) return;
    if (inbox && !arrived && state.reading) return;
    if (inbox) { state.sales=null; state.filter=null; }
    openMail();
    draw();
  }
  function achievements() {
    const now=Date.now()+clockSkew;
    const won=a=>p.wardrobe.medals?.includes(a.id);
    const cards=[...HONORS].sort((a,b)=>Number(!!won(a))-Number(!!won(b))).map(a=>{
      const done=won(a), n=done?a.total:Math.min(a.total,a.read(p)||0);
      return h('div.honor'+(done?'.earned':''),{},
        h('i',{'aria-hidden':'true'},done?'✦':'☆'),
        h('div',{},h('b',{},a.name),h('small',{},a.goal+' · '+n.toLocaleString()+' / '+a.total.toLocaleString()),
          h('div.honor-track',{},h('div',{style:'width:'+100*n/a.total+'%'})),
          a.award && h('em',{},specialById.get(a.award).name),
          a.id==='nine' && h('div.hunt',{},
            h('small',{},'Both roles · Your kills and squad kills within '+SQUAD.SHARE+' m of you count. No extraction required.'),
            h('small',{},'Current assignments · Bosses may be off duty.'),
            Object.entries(BOSSES).map(([id,name])=>{
              const hit=p.bosses?.includes(id);
              return h('small'+(hit?'.hit':''),{},(hit?'✓ ':'○ ')+name+' · '+mapDef(bossLocation(id,now)).name);
            }))),
        h('strong',{},done?'✓ ':'+',a.pins+' pins'));
    });
    modal(h('div.honors',{},h('h3',{},'Achievements · '+HONORS.filter(won).length+' / '+HONORS.length),
      h('div.honor-wallet',{},h('b',{},'✦ '+pinBalance(p.wardrobe)+' pins'),
        h('button.small',{disabled:!knowsTailor(p),onclick:()=>{
          closeModal();st.trader=TAILOR.id;st.fitting={slot:'coat',filter:'Pins'};go('traders');
        }},knowsTailor(p)?'Visit Odile  ›':'Meet Odile first')),
      h('p.hint',{},'Rewards unlock automatically. Both roles earn pins for this career.'),
      p.rivals?.length>0 && h('div.rival-list',{},h('h4',{},'Rivals'),
        h('p.hint',{},'They killed you and got away. Any of them may turn up in a Viper raid.'),
        p.rivals.map(r=>h('div.rival',{},h('div',{},h('b',{},r.name),h('small',{},['Level '+r.level,r.times>1?'Killed you '+r.times+' times':'Killed you on '+mapDef(r.map).name].join(' · '))),
          r.gun && h('small.rival-gun',{},'Has your '+itemDef(r.gun).name),h('strong',{},r.bounty.toLocaleString()+' mk')))),
      h('div.honor-list.scroll',{},cards)));
  }
  const honorsButton=()=>h('button.small.honors-button',{onclick:achievements},'Achievements  ·  ✦ '+pinBalance(p.wardrobe));
  const ops=()=>({p,ask,want,modal,close:closeModal,note});
  const kits=()=>h('button.small.ops-open',{onclick:()=>kitMenu(ops())},'Presets');
  const contractButton=()=>h('button.small.ops-open',{onclick:()=>contractMenu(ops())},st.tab==='tasks'?'Daily & weekly':'Contracts');
  function dismissKey(e){
    if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||e.repeat||
      document.querySelector('.gs-wrap,.packwin,.menu,.planning,.padpage,.crew-inspector'))return false;
    e.preventDefault();e.stopPropagation();
    return true;
  }
  function modal(content, cue) {
    if(cue)ui(cue);
    closeModal();
    box=h('div.modal',{tabIndex:-1,onclick:e=>{if(e.target===box)closeModal();},
      onkeydown:e=>{if(dismissKey(e))closeModal();}
    },h('div.card',{},content,h('button.x',{onclick:closeModal},'Close')));
    dom.append(box);
    box.focus?.({preventScroll:true});
  }

  /** Everything they have that is money. Marks are what things cost; the rest can be changed into them. */
  function moneyBox() {
    const all = purse(p), other = all.reduce((n, c) => n + c.worth, 0);
    const row = (pic, name, n, worth, act) => h('div.coin', {}, pic, h('span', {}, name), h('b', {}, n), h('small', {}, worth), act);
    modal(h('div.moneybox', {}, h('h3', {}, 'Your money'), h('div.sum', {}, h('b', {}, mk(p.money)), h('span', {}, other ? `${mk(p.money + other)} with everything changed` : 'Marks. What everything here costs')),
      all.map((c) => row(h('img', { src: icon(c.id), alt: '' }), itemDef(c.id).name, c.n.toLocaleString('en-US'), c.n ? `worth ${mk(c.worth)}` : `${mk(rateOf(c.id))} each`,
        h('button.small', { disabled: !c.n, onclick: async () => { const r = await want('exchange', { id: c.id }, 'cash'); if (!r.err) moneyBox(); } }, 'Change to marks'))),
      h('p.hint', {}, 'Dollars, euros and Dogecoin turn up wherever banknotes do. A whole Bitcoin or Ethereum is very rare. Balances include the currencies inside your wallets.')));
  }

  function service(){
    ui('drawer');
    const guns=WEAPON_SLOTS.map(k=>p.inv.equip[k]).filter(Boolean);
    maintenance(ops(),guns);
  }
  async function repairBox(item) {
    const r = await ask('repairQuote', { uid: item.uid });
    if (r.err || !r.data?.trader) {note(r.err||'No repair available for this item','bad');return;}
    const q = r.data, roll = q.kit;
    modal(h('div', {}, h('h3', {}, `Repair ${itemDef(item.id).name}`), h('p', {}, `Now ${Math.round(item.durability)} of ${Math.round(item.maxDurability)}. Every repair takes a little of the maximum away for good.`),
      knows(p, 'marchetti') && h('button.go', { onclick: () => { closeModal(); want('repair', { uid: item.uid }, 'cash'); } }, `Marchetti: ${mk(q.trader.cost)}, back to ${Math.round(q.trader.max)}`),
      h('p.roll-quote', {}, roll.available ?
        `${roll.rolls} roll${roll.rolls===1?'':'s'} · ${roll.available} repair points · ${roll.available-roll.spend} left after repair` :
        'Keep an Armourer Roll in your stash, pockets or backpack.'),
      h('button.go.roll-repair', { disabled: !roll.available, onclick: () => { closeModal(); want('repair', { uid: item.uid, kit: true }); } },
        roll.available ? `${roll.treated<roll.missing?'Partial repair':'Armourer Roll'} · Use ${roll.spend} pts · ${Math.round(roll.after)} / ${Math.round(roll.max)} condition` : 'Armourer Roll · None available')));
  }

  let statsRequest=0, archived=new Set();
  async function reviewRaid(row,source){
    const token=p.token, entry=await readReport(token,row);
    if(!source.isConnected||token!==p.token||st.tab!=='stats'||box)return;
    try{
      if(entry){
        const report=resultScreen(entry.result,entry.changes,closeModal,null,null,shelter?.inspect,null,true);
        report.classList.add('modal','saved-report');
        report.setAttribute('role','dialog');
        report.setAttribute('aria-label','Saved raid report');
        report.setAttribute('aria-modal','true');
        report.reportSource=source;
        report.onkeydown=e=>{if(dismissKey(e))closeModal();};
        box=report;
        dom.append(report);
        report.querySelector('footer button').focus({preventScroll:true});
        return;
      }
    }catch{ /* Even a retired item or map must leave the summary usable. */ }
    archived.delete(row.at);
    st.look.open=row.at;
    draw();
    note('Full report unavailable. Showing the raid summary.','bad');
  }
  async function loadStats() {
    const request=++statsRequest;
    st.statsError=null;
    const [r,dates]=await Promise.all([ask('report'),reportDates(p.token)]);
    if(request!==statsRequest)return;
    if(r.err){st.statsError=r.err;if(st.stats && st.tab==='stats')note(r.err,'bad');}
    else {st.stats=r.data;archived=dates;}
    if(st.tab==='stats')draw();
  }
  /** The raid log, to keep or to send to whoever is tuning the difficulty. */
  const logText = () => JSON.stringify(passOn(st.stats));
  function savePicture(canvas, id) {
    canvas.toBlob((blob) => {
      if (!blob) return note('This browser would not make a picture of it', 'bad');
      const url = URL.createObjectURL(blob); h('a', { href: url, download: `kestrel-${id}-heat.png` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000); note('Picture saved. Check your downloads', 'good');
    }, 'image/png');
  }
  function saveLog() {
    const url = URL.createObjectURL(new Blob([logText()], { type: 'application/json' })), name = `kestrel-raids-${st.stats.made.slice(0, 10)}.json`;
    h('a', { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000); note('Backup download requested. Check your downloads.', 'good');
  }
  async function copyLog() {
    try { await navigator.clipboard.writeText(logText()); note('Copied. Paste it wherever you like', 'good'); } catch { note('This browser would not copy it. Save the file instead', 'bad'); }
  }

  // --- a copy of the whole save, for the game that lives in this browser ------------------
  const canBackup=()=>solo && !sq && !guestsHere() && !isAway();
  let pendingPoint, lastPoint='', nextPoint=0;
  let offered=false, settled=false;
  /** The app has a newer save than this window, or one where this window has none: from another computer, or from before a reinstall. */
  async function offerFile(){
    if(offered || !solo || !p?.token)return; offered=true;
    const row=await fileToOffer(localStorage,{id:p.token,raids:p.stats?.raids||0});
    // While they are being asked, the file stays as it is: the one here must not go over the top of it.
    if(!row){settled=true;autoBackup();return;}
    if(!canBackup() || dom.style.display==='none'){offered=false;return;}
    useCopy(row,'A newer save of yours',()=>{refuseFile(localStorage,row);settled=true;autoBackup();});
  }
  globalThis.addEventListener?.('pagehide',()=>{if(settled && solo && p?.token && !isAway())keepFile(localStorage,p.token,'',true);});
  function autoBackup(){
    if(solo && p?.token && !isAway()){tellMedals(p.wardrobe?.medals);if(settled)keepFile(localStorage,p.token,p.token+'/'+p.stats.raids);else offerFile();}
    if(!solo || !globalThis.indexedDB || !p?.token || dom.style.display==='none')return;
    const token=p.token, key=token+'/'+p.stats.raids;
    if(lastPoint===key && Date.now()<nextPoint)return;
    clearTimeout(pendingPoint);
    pendingPoint=setTimeout(async()=>{
      if(p.token!==token || dom.style.display==='none' || isAway())return;
      try{
        await recoveryPoints(token,localStorage);
        lastPoint=key;nextPoint=Date.now()+1200000;
      }catch{ /* File export remains available if this browser denies storage. */ }
    },800);
  }
  function backups(){
    if(!canBackup())return note('Leave the squad to manage your backups.', 'bad');
    const list=h('div.points',{},'Looking for recovery points…');
    const pick=h('input',{type:'file',accept:'.json,application/json',style:'display:none',onchange:()=>{
      const file=pick.files[0];pick.value='';if(file)openCopy(file);
    }});
    const token=p.token;
    function point(row,source){
      return h('button.career',{onclick:()=>useCopy(row,source)},
        h('b',{},source+' · '+new Date(row.who.made).toLocaleString()),
        h('span',{},row.who.name+' · Level '+row.who.level+' · '+row.who.raids+' raids · '+mk(row.who.money)),h('em',{},'Review'));
    }
    let busy=false;
    async function refresh(manual){
      if(busy||p.token!==token||!canBackup())return;
      busy=true;
      try{
        const points=await recoveryPoints(token,localStorage,manual);
        list.replaceChildren(...points.map(row=>point(row,'Local copy')));
        if(manual)note('Local backup is up to date','good');
      }catch{
        list.textContent='Local backups are unavailable here. Download a backup file instead.';
      }finally{busy=false;}
    }
    const before=readCopy(localStorage.getItem('kestrel.before'));
    modal(h('div.careers.recovery',{},h('h3',{},'Save backups'),
      h('p',{},'Download this career to keep it if your browser data is cleared. Keep the file private. It contains your login.'),
      h('div.picks',{},h('button.small',{onclick:saveCopy},'Download backup'),h('button.small',{onclick:()=>pick.click()},'Restore file'),pick),
      h('h3',{},'On this device'),h('p.hint',{},'The last three copies for this career stay in this browser. A copy is made when you return from a raid.'),
      list,h('button.small',{onclick:()=>refresh(true)},'Back up now'),
      before.who && point(before,'Before last restore')));
    refresh(false);
  }
  function chooseGame() {
    if (sq || guestsHere() || isAway()) return note('Leave the squad before changing games.', 'bad');
    const {list,next} = careers(localStorage,location.search);
    function open(n, fresh, side) {
      if (sq || guestsHere() || isAway()) return note('Leave the squad before changing games.', 'bad');
      const err = selectCareer(localStorage, location.search, n, fresh, side);
      if (err) return note(err, 'bad');
      stopServer();
      location.reload();
    }
    const describe=player=>player && [player.side,'Level '+player.level,player.raids+' raids'].filter(Boolean).join(' · ');
    function confirmDelete(n) {
      if(!canBackup())return note('Leave the squad before deleting a save.', 'bad');
      const plan=planDeletion(localStorage,location.search,n);
      if(!plan)return chooseGame();
      const {current,shared,player}=plan;
      const cancel=h('button',{onclick:chooseGame},'Cancel');
      const erase=h('button.erase-career',{onclick:async()=>{
        if(erase.disabled)return;
        if(!canBackup() || localStorage.getItem(slot())!==p.token)return note('Leave the squad and reopen saved games.', 'bad');
        const result=plan.remove();
        if(result.err)return note(result.err,'bad');
        erase.disabled=cancel.disabled=true;
        if(current){
          clearTimeout(pendingPoint);
          settled=false;
          stopServer();
        }
        modal(h('div.careers',{},h('h3',{role:'status'},'Removing save…')));
        const cleanup=[];
        if(globalThis.indexedDB){
          cleanup.push(forgetHost(result.slot));
          if(result.owner)cleanup.push(forgetRecovery(result.owner),forgetReports(result.owner));
        }
        const cleaned=await Promise.allSettled(cleanup);
        if(cleaned.some(r=>r.status==='rejected')){
          modal(h('div.careers',{},h('h3',{},'Save removed'),
            h('p',{},'This browser could not clear all local backup, report or invite data.'),
            h('button.go',{onclick:()=>location.reload()},'Continue')));
          return;
        }
        if(current)location.reload();
        else {chooseGame();note('Save '+n+' deleted','good');}
      }},'Delete save');
      modal(h('div.careers.delete-review',{},h('h3',{},'Delete save '+n+'?'),
        h('div.delete-who',{},h('b',{},player?.name || 'Unavailable save'),h('span',{},describe(player))),
        h('p',{},shared?'Another slot uses this character. Only this slot and its invite will be removed.':
          'This permanently removes the character, gear, progress, raid history and recovery copies from this browser.'),
        current && h('p',{},plan.next?'You’ll switch to '+plan.next.name+'.':'You’ll start over at Choose your side.'),
        h('p.hint',{},'Unlocked secure cases stay available. Downloaded files and app backups are separate.'),
        h('div.delete-actions',{},cancel,erase)));
      cancel.focus({preventScroll:true});
    }
    modal(h('div.careers.save-picker', {}, h('h3', {}, 'Saved games'),
      h('p', {}, 'Choose Viper or Hawk for a new game. Your current save stays here and unlocked secure cases carry over.'),
      h('button.go.new-career', {onclick:()=>modal(h('div.new-game',{},
        sideChoice(side=>open(next,true,side)),
        h('button.small',{onclick:chooseGame},'Back to saved games')))}, 'Start new game'),
      list.map(({n,current,player})=>h('div.career-row',{},
        h('button.career', {disabled:current || !player, onclick:()=>open(n,false)},
          h('b', {}, n + '  /  ' + (player?.name || 'Unavailable')),
          h('span', {}, describe(player)),
          h('em', {}, current ? 'Playing' : player ? 'Load' : '')),
        h('button.remove-career',{'aria-label':'Delete save '+n+' · '+(player?.name || 'Unavailable'),onclick:()=>confirmDelete(n)},'Delete'))),
      h('button.small',{onclick:backups},'Backup / Restore')));
  }
  const gameButton = () => solo && h('button.game-slots', {onclick:chooseGame,disabled:!!sq}, 'New Game / Load');
  function saveCopy() {
    if(!canBackup())return note('Leave the squad before exporting your save.', 'bad');
    keepSaves(true);
    const text = packSave(localStorage, p.token); if (!text || readCopy(text).err) { note('There is no save here to copy', 'bad'); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), name = `kestrel-save-${new Date().toISOString().slice(0,19).replaceAll(':','-')}.json`;
    h('a', { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000); note('Backup download requested. Check your downloads.', 'good');
  }
  const openCopy = async (file) => useCopy(file ? readCopy(await file.text().catch(() => '')) : { err: 'No file' }, 'The file');
  function useCopy(r, what, onNo) {
    if(!canBackup())return note('Leave the squad to restore a save.', 'bad');
    if (r.err) { ui('bad'); note(r.err, 'bad'); return; }
    const w = r.who, line = (name, level, money, raids) => `${name}: level ${level}, ${mk(money)}, ${raids} raids`;
    modal(h('div', {}, h('h3', {}, 'Use this save?'), h('p', {}, `${what}, from ${new Date(w.made).toLocaleString()}. `, h('b', {}, line(w.name, w.level, w.money, w.raids))),
      h('p', {}, 'It takes the place of what is here now. ', h('b', {}, line(p.name, levelOf(p.xp), p.money, p.stats.raids))),
      onNo && h('button.small', { onclick: () => { onNo(); closeModal(); } }, 'Keep this one'),
      h('button.go', { onclick: () => {
        if(!canBackup())return note('Leave the squad to restore a save.', 'bad');
        clearTimeout(pendingPoint);
        stopServer(); const err = restore(localStorage, slot(), r.copy);
        // The game has been stopped either way, so the page has to start again.
        if (err) { modal(h('div', {}, h('h3', {}, 'That did not work'), h('p', {}, err), h('button.go', { onclick: () => location.reload() }, 'Carry on'))); return; }
        location.reload();
      } }, 'Use it')));
  }
  /** Straight to another device. This one shows a number, and is asked before anything goes. */
  function sendOver() {
    keepSaves(true); const text = packSave(localStorage, p.token); if (!text || readCopy(text).err) { note('There is no save here to send', 'bad'); return; }
    const code = h('b.sq-typed', {}, spaced()), says = h('p.hint', {}, 'Getting a number'), act = h('div.picks'), card = h('div.sq-pad', {}, h('h3', {}, 'Send your save'), code, says, act); let stop = () => {};
    modal(card);
    stop = sendSave(text, {
      onCode: (n) => { code.textContent = spaced(n); says.textContent = 'On the other device, open the game, go to Bivouac, press Bring one here and type this in. Keep this open until it is done.'; },
      ask: (check) => {
        ui('good'); says.textContent = `A device has typed in your number. Send it only if that device shows the check number ${check} and is yours: the save is your login too.`;
        let pick; const answer = new Promise((r) => { pick = (v) => { act.replaceChildren(); says.textContent = v ? 'Sending' : 'Not sent. The number still works.'; r(v); }; });
        act.replaceChildren(h('button.go', { onclick: () => pick(true) }, 'Send it'), h('button', { onclick: () => pick(false) }, 'No'));
        return { answer, close() { if (act.firstChild) { act.replaceChildren(); says.textContent = 'They stopped waiting. The number still works.'; } } };
      },
      onDone: (err) => { act.replaceChildren(); code.textContent = err ? spaced() : 'Done'; says.textContent = err || 'It is there now. This one still has its own copy, and they do not stay in step: play on one of them, and send it back when you change over.'; },
    });
    // Closing the box is taking the number down.
    const gone = setInterval(() => { if (!card.isConnected) { clearInterval(gone); stop(); } }, 500);
  }
  const bringHere = () => keypad({ modal, title: 'Bring your save here', hint: 'On the device that has it, go to Bivouac and press Send it to another device.', enter: async (code, say, gone) => {
    try { const text = await fetchSave(code, { gone, onRing: (check) => say('Found it. If the other device shows this check number too, press Send on it.', check) }); if (gone()) return null; useCopy(readCopy(text), 'The one from your other device'); return null; } catch (e) { return e.message; }
  } });
  const copies = () => { const pick = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none', onchange: () => { const f = pick.files[0]; pick.value = ''; if (f) openCopy(f); } });
    return [h('h3', {}, 'Your save'), h('p.hint', {}, 'It is kept in this browser only. Save a copy in case that is ever cleared. It is your login too, so keep it to yourself.'),
      h('div.picks', {}, h('button.small', { onclick: sendOver }, 'Send it to another device'), h('button.small', { onclick: bringHere }, 'Bring one here')),
      h('div.picks', {}, h('button.small', { onclick: saveCopy }, 'Save a copy'), h('button.small', { onclick: () => pick.click() }, 'Use a copy'), pick)]; };

  // --- pages --------------------------------------------------------------------------
  const pages = {
    deploy() {
      setHost(base, draw);
      const lvl = levelAs(p,'contractor'), def = mapDef(st.map), wait = coatWait(), gun = p.inv.equip.primary || p.inv.equip.secondary || p.inv.equip.sidearm;
      const hasCoverage = [...everyItem({ inv: p.inv })].some(base.insured);
      const routes = mapIds().map(id => tasksForMap(p,mapDef(id)));
      const selected = routes.find(r=>r.map.id===st.map), access=selected.access;
      const role=raidRole(), scavSquad = role === 'scav';
      const squadPanel = squadBox(sq, { befriend: befriend(friends, note), compose, link: sq?.members[0].you ? link : null, now: mailNow, solo, live: solo && sq?.members[0].you ? live : 'live', act: squadDo, modal, close: closeModal, late: (map) => onDeploy({ map, role: sq.lateRole || 'pmc', squad: true }) });
      function panel(name) {
        if(name==='kit'){go('stash',null,'kit');return;}
        ui(name==='region'?'map':name==='jobs'?'unfold':'click');
        st.panel=name;
        draw();
        page.querySelector(name ? '.station-back' : '.choose-route')?.focus({preventScroll:true});
      }
      const back=()=>panel(null);
      /** Who comes with you from the Bunk Room, if there is anybody. */
      const listed=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
      const crewLine=()=>{
        const names=sq ? sq.crew || [] : going(p,1,scavSquad).map(q=>q.name);
        if(!seats(p.stations) && !names.length) return null;
        const status=names.length?(scavSquad?'Weasel crew · ':ownSides()+' · ')+listed(names)
          :sq?.members.length>3?'Crew stays home with four or more players'
          :scavSquad&&p.scav.rep<0?'Weasel crew needs rep 0'
          :crewFor(p,scavSquad).some(q=>q.out)?'Your crew is recovering':'Your crew stays home';
        return h('button.crew-line',{onclick:()=>{st.station='crew';st.campDesk=true;go('bivouac');}},status);
      };
      const inspectCoat=shelter?.inspect && p.coat ? ()=>modal(nextCoat(p,shelter.inspect,closeModal)) : null;
      const seeCoat=()=>inspectCoat && h('button.next-coat',{onclick:inspectCoat},'Inspect borrowed kit');
      const inspect=()=>shelter?.inspect && h('button.inspect-kit',{onclick:()=>modal(inspectKit(p,shelter.inspect,closeModal))},'Inspect');
      const work=()=>mapTasks(p,selected,q=>{
          if(q) { resetFilters(journal); st.finished=false; st.side=q.side || 'contractor'; st.task=q.id; }
          go('tasks');
        },alerts.tasks,routes[0],st);
      if (st.panel==='region') return stationPage('Choose map',back,
        h('section.region'+(st.cards?'.cards':''),{},
        routeKey(routes[0].anywhere,()=>{
          const list=page.querySelector('.any-jobs');
          list.open=true;
          list.scrollIntoView({block:'start'});
        },routes.some(r=>r.localOffers.some(t=>storyQuest(t.q)))),
        briefing(def, routes.indexOf(selected) + 1, showPreview,access),
        h('button.region-switch',{onclick:()=>{st.cards=!st.cards;draw();}},st.cards?'Region map':'Location cards'),
        h('div.maps', {}, routes.map(({map:m,access,local,localOffers}, index) => {
          const id=m.id, shut=!access.scav.open;
          return h('button.map.'+id+(st.map===id?'.on':'')+(shut?'.shut':''), {
            'aria-pressed': String(st.map===id),
            onclick: () => {
              ui('click'); if (sq) { squadDo('map', { map: id }); return; }
              st.map=id; journal.deploy=journal.lastDeploy=id; draw();
              page.querySelector('.station-body').scrollTop=0;
              const strip=page.querySelector('.maps'), card=strip.querySelector('.on');
              if (card && strip.scrollWidth>strip.clientWidth) strip.scrollLeft=card.offsetLeft-strip.offsetLeft+(card.offsetWidth-strip.clientWidth)/2;
              // Keep the selected route in reach when a short screen cannot fit the whole grid.
              if (!st.cards) card?.scrollIntoView({block:"nearest",inline:"nearest"});
            }
          }, h('span.route-code',{'aria-hidden':'true'}, String(index+1).padStart(2,'0')), h('b',{},m.name),
          h('span.map-info',{},shut?(Math.max(access.contractor.level,access.scav.level)>=m.level?'Task required':'Locked · Level '+m.level):!access.contractor.open?'Weasel access':m.minutes+' min',
            !shut && taskTally(local,true,localOffers.some(t=>storyQuest(t.q)))),
          h('span.foes', {}, threatText(m)[0]));
        }))),work());
      if (st.panel==='jobs') return stationPage(def.name,back,work());
      if (st.panel==='crew') return stationPage('Squad',back,deskButton('Team',sq?.trade?'Review trade · Supply desk':'Inspect gear & trade with squad'),...(p=>sq?[squadPanel,p]:[p,squadPanel])(friendsBox(friends,{sq,modal,close:closeModal,note})),crewLine(),contractButton(),
        sq && h('button.small',{onclick:playCabinet},'Arcade'));
      if (st.panel==='keys') return stationPage('Controls',back,
        h('div.keys', {}, (keyOf('use') ? [['Left stick', 'move, including on stairs'], ['Light tilt', 'move quietly'], ['Right stick', 'aim'], ...JOBS.map((j) => [keyOf(j.id), j.id==='reload'?'tap to reload, hold to load spare mags':j.label.toLowerCase()])] : [['WASD', 'move, including on stairs'], ['Mouse', 'aim and fire'], ['Right mouse', 'steady aim'], ['Shift', 'run'], ['C / X', 'crouch / lie down'], ['Alt', 'walk quietly'], ['F', 'search, take, interact'], ['Tab', 'your bag'], ['H', 'treat wounds'], ['E', 'eat or drink'], ['J', 'take painkillers'], ['R', 'tap to reload, hold to repack'], ['M', 'map'], ['O', 'show or hide exits'], ['Q', 'cycle grenades'], ['G', 'hold to aim, release to throw'], ['P', 'full screen'], ...(seats(p.stations) ? [['T', 'your crew: stay here or follow'], ['Y', 'your crew: hold fire']] : [])]).map(([k, t]) => h('div', {}, keyOf('use') ? cap(k) : h('kbd', {}, k), t))));
      const team=sq || {solo:true,role,members:[soloMember(p,role)]};
      lineup??=muster(team,shelter?.inspect,(op,args)=>want(op,args,null));
      lineup.refresh(team.members);
      const roleLock=sq && (!sq.members.find(m=>m.you)?.leader ? 'Leader selects the role' :
        sq.members.some(m=>m.raid) ? 'Teammate in raid' : '');
      function selectRole(next) {
        if(roleLock || next===role)return;
        if(sq)return squadDo('role',{role:next});
        ui('click');
        soloRole=next;
        closePreview();
        draw();
        page.querySelector('.raid-roles [aria-pressed="true"]')?.focus({preventScroll:true});
      }
      const selector=!mayChoose(p) && h('div.raid-roles',{role:'group','aria-label':'Raid role'},
        ['pmc','scav'].map(id=>h('button',{'aria-pressed':String(role===id),disabled:!!roleLock,
          'data-role':id,onclick:()=>selectRole(id)},id==='scav'?'Weasel':ownSide())),
        roleLock && h('small',{},roleLock));
      return lobby({ lineup, p, lvl, gun, selected, sq, scavSquad, panel,
        briefing:briefing(def,routes.indexOf(selected)+1,showPreview,access),
        inspect:inspect(), inspectCoat, gunsmith:()=>openBench(base,gun.uid),
        links:[
          h('button',{onclick:tend},symbol('aid'),'Health'),
          h('button',{onclick:()=>{st.station='crew';st.campDesk=true;go('bivouac');}},symbol('shield'),'Hires'),
          kits(),gameButton(),!touchLayout && h('button',{onclick:()=>panel('keys')},'Controls')],
        openTask:entry=>{
          resetFilters(journal);st.finished=false;st.side=entry.side;st.task=entry.q.id;go('tasks');
        },
        actions:[
          scavSquad ? h('div.sq-coat',{},h('b',{},'Weasel kit'),h('span',{},coatLine()),seeCoat()) : h('div.risk', {}, mk(carriedValue(p.inv, true)), h('span', {}, 'At risk')),
          st.map === 'checkpoint' && p.stats.raids <= 1 && h('div.line-slip', {}, h('b',{},'KL 217'),
            h('span',{},scavSquad?'Weasel · Leave alive to keep your haul.':'Death drops your kit. Your stash and secure case stay safe.')),
          !scavSquad && kitCheck(p,care.warning(),knows(p,'marchetti'),st,{
            gear:()=>panel('kit'),care:tend,repair:repairBox,clean:service,
            stock:group=>{
              go('stash');
              page.querySelector('.locker-tools')?.openSearch(group);
            },
            bench:uid=>openBench(base,uid)
          }),
          !scavSquad && care.strip(tend),
          crewLine(),
          !scavSquad && h('div.kit-row',{},h('button'+(gun?'':'.bare'),{onclick:()=>runStashAction(kitUp),title:'Fill empty slots and take supplies from the stash'},'Kit up'),
            h('button',{onclick:openDump,title:'Choose what to move into your stash'},'Unpack'),
            h('button',{onclick:openKitSettings,title:'How much Kit up packs and Unpack leaves on you'},'Kit settings')),
          !scavSquad && (p.insureCost || hasCoverage) && knows(p, 'marchetti') && h('button.ins', { title:'Pay once per item. Coverage lasts until loss. Insure returned gear again.', disabled: !p.insureCost, onclick: () => want('insure', {}, 'cash') }, !p.insureCost && insuranceMark(), p.insureCost ? `Insure gear · ${mk(p.insureCost)}` : 'Insured until lost'),
        ],
        starts:mayChoose(p)?[
          h('button.start.choose-side',{onclick:()=>askSide(true)},h('b',{},'Choose your side'),h('span',{},'Viper or Hawk · Before your first raid'))
        ]:[
          selector,
          sq ? squadGo(sq, { act: squadDo, shut: scavSquad ? !access.scav.open : !access.contractor.open, now: mailNow })
          : scavSquad ? h('button.start.scav', { disabled: !access.scav.open || wait > 0, onclick: () => onDeploy({ map: st.map, shared: false, role: 'scav' }) }, h('b', {}, 'Deploy as Weasel'), h('span', {}, !access.scav.open ? 'Weasel route locked' : wait > 0 ? 'Ready in '+clock(wait) : def.name+' · Keep your haul'))
          : h('button.start', { disabled: !access.contractor.open, onclick: () => onDeploy({ map: st.map, shared: false, role: 'pmc' }) }, h('b', {}, 'Deploy as '+ownSide()), h('span', {}, access.contractor.open?'Your own kit · Lv '+lvl:access.contractor.level<def.level?'Reach level '+def.level:'Task · '+access.contractor.step.name)),
          !solo && !sq && !scavSquad && h('button.start.lan', { disabled: !access.contractor.open, onclick: () => onDeploy({ map: st.map, shared: true, role: 'pmc' }) }, h('b', {}, 'Open raid'), h('span', {}, 'Other people on this server can be in it'))
        ] });
    },

    stash() {
      setHost(base, draw);
      const gun = p.inv.equip.primary || p.inv.equip.secondary || p.inv.equip.sidearm;
      const quick = h('div.rack-tools',{},
        shelter?.inspect && h('button.inspect-kit',{onclick:()=>modal(inspectKit(p,shelter.inspect,closeModal))},'Inspect'),
        gun && h('button.gs-open',{onclick:()=>openBench(base,gun.uid)},'Gunsmith'));
      const grid=gridEl(p.stash,'stash');
      const {tools,guide}=stashControls(grid,stashFilter,true);
      const kit=kitEl(p.inv);
      if(guide)kit.append(guide);
      const stash = h('div.col.scroll.stash-pane',{},tools,grid);
      // Wherever the mouse is on this page, the wheel moves the stash, unless what is under it has further to go itself.
      const wheel = (e) => { const c = e.target.closest('.scroll'); if (c && c.scrollHeight > c.clientHeight + 1) return; stash.scrollTop += e.deltaY * (e.deltaMode ? 32 : 1); };
      // Preserve both grids for drag and drop. On short screens either can take
      // the full workspace without remounting the grids or losing scroll.
      const switches=h('div.stash-switch',{'aria-label':'Inventory view',role:'group'});
      const pane=()=>st.stashPane||'stash';
      const views=[['stash','Stash'],['kit','Loadout'],['both','Both']];
      const buttons=views.map(([id,name])=>h('button',{'aria-pressed':String(pane()===id),onclick:()=>{
        st.stashPane=id;
        workspace.dataset.pane=id;
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(views[i][0]===id)));
      }},name));
      switches.append(...buttons);
      const workspace=h('div.two.stash-workspace', { onwheel: wheel,'data-pane':pane() },switches, h('div.col.scroll', {}, h('div.lab.dump-head', {}, 'Loadout', kits(), h('button.small.dump-open',{onclick:openDump,title:'Choose what to move into your stash'},'Unpack'),h('span', {}, `${carriedWeight(p.inv).toFixed(1)} kg · ${mk(carriedValue(p.inv))}`),quick), kit, h('p.hint', {}, keyOf('press') ? `${keyOf('press')} for what can be done with it, or hold it and move to drag. ${keyOf('turn')} turns it. ${keyOf('quick')} sends it across.` : touchLayout ? 'Swipe to scroll. Tap an item for actions. Hold it, or pull it sideways, to move it.' : 'Drag to move. R turns it. Shift-click sends it across. Ctrl-drag takes half. Right-click for more.')), stash);
      return workspace;
    },

    traders() {
      const sews = st.trader === TAILOR.id && knowsTailor(p), t = TRADERS.find((q) => q.id === st.trader) || TRADERS[0], s = p.traders[t.id], l = loyaltyOf(s), next = LOYALTY[l + 1];
      const cycle=rotation(mailNow());
      const asks = (q, it) => offerFor(q, loyaltyOf(p.traders[q.id]), it,cycle), priceOf = (it) => asks(t, it);
      const sell = (uid, to = t.id) => want('sell', { to, uid,day:cycle.day }, 'cash');
      // Somewhere to drop things: it says what this handler would give for what is in your hand.
      const counter = (q, e) => { const says = h('strong.gives'); e.append(says); e.dataset.sell = q.id; counters.push([q, e, says]); return e; }, counters = [];
      const holding = (it) => { for (const [q, e, says] of counters) { const n = it && asks(q, it); e.classList.toggle('offering', n > 0); e.classList.toggle('refusing', !!it && n === null); says.textContent = !it ? '' : n === null ? 'Not wanted' : `${mk(n)}`; } };
      setHost({ ...base, fills: false, quick: (uid) => sell(uid), across: 'Sell', sell, holding, buys: (id, it) => asks(trader(id), it) !== null, worth: priceOf, price: (it) => (priceOf(it) === null ? `${t.name} does not buy this` : `${t.name} pays ${mk(priceOf(it))}`) }, draw);
      const order=async ({item,cost,sale})=>{
        const open=market;
        if(open.busy)return;
        open.busy=true;
        try {
          if(sale) await want('buyBack',{id:sale,quoted:cost},'cash');
          else await want('buy',{from:t.id,id:item.id,n:item.n,quoted:cost},'cash');
        } finally { open.busy=false; }
      };
      return h(`div.trade${sews ? '.sewing' : ''}`, {},
        h('div.faces', {}, TRADERS.filter((q) => knows(p, q.id)).map((q) => counter(q, h(`button.face${q.id === t.id && !sews ? '.on' : ''}`, { 'data-handler':q.id, style: `--c:${q.colour}`, onclick: () => { st.trader = q.id; ui('click'); flipStock(false); } }, portrait(q.id), h('b', {}, q.name), h('span', {}, q.was), h('em', {}, `Loyalty ${loyaltyOf(p.traders[q.id])}`), QUESTS.some((k) => k.from === q.id && alerts.tasks.has(k.id)) && h('i.dot')))),
          knowsTailor(p) && h(`button.face${sews ? '.on' : ''}`, { 'data-handler':'tailor', style: `--c:${TAILOR.colour}`, onclick: () => { market=browse(); st.fitting = {}; st.trader = TAILOR.id; ui('click'); draw(); } }, portrait(TAILOR.id), h('b', {}, TAILOR.name), h('span', {}, TAILOR.was), h('em', {}, 'Clothes & secure cases')),
          nextMeet() && h('p.hint.intro-note', {}, portrait('letter'), `${nextMeet().meet.of.map((id) => trader(id).name).join(' and ')} might introduce you to somebody. ${vouched(p, nextMeet())} of ${nextMeet().meet.jobs} jobs done for them.`)),
        sews ? tailorPage(p, want, st.fitting ??= {}, shelter?.inspect) : h('div.col.scroll.shop', {}, h('div.contact-line', {style:`--c:${t.colour}`}, portrait(t.id),
          h('div',{},h('small.contact-rank',{},'Loyalty '+l),h('b',{},t.name),h('p.quote',{},greeting(p,t)))), counter(t, h('div.counter', {}, h('span', {}, `Drop something here to sell it to ${t.name}`))),
          !market.history && next && h('div.loyalty-note', {}, `Loyalty ${l + 1} · ${mk(Math.max(0,next.spent-s.spent))} more trade${s.rep<next.rep?' · '+(next.rep-s.rep)+' more reputation':''}`),
          stockPanel({cycle,trade:tradeInfo(cycle),left:remaining(p,cycle),equip:p.inv.equip,state:market,t,tier:l,money:p.money,total:p.buybackCount||0,wants,flip:flipStock,order})),
        !sews && stashPane('handler-stash',h('div.lab',{},touchLayout ? `Drag to ${t.name} · Tap for best price` : `Shift-click for ${t.name} · Right-click for best price`)));
    },

    flea() {
      setHost({ ...base, menu: (it, at) => (at?.root === 'stash' && it.fir ? [['List this...', () => { st.selling = it.uid; draw(); }, true]] : []), fills: false, across:'List on exchange', quick: (uid) => { const it = locate({ stash: p.stash }, uid)?.item; if (it?.fir) { st.selling = uid; draw(); } else note('Only things found in a raid can be listed', 'bad'); } }, draw);
      const lvl = levelOf(p.xp);
      if (lvl < FLEA_LEVEL) return h('div.locked.market-gate', {},
        h('div.market-sign',{},h('div.route-kicker',{},'Access restricted'),h('h2', {}, 'Line Exchange'),
          h('p',{},'Unlocks at Viper level '+FLEA_LEVEL),h('div.market-steps',{},
            Array.from({length:FLEA_LEVEL},(_,i)=>h(i<lvl?'i.on':'i'))),
          h('span',{},'Viper level '+lvl+' / '+FLEA_LEVEL),
          h('button.market-handlers',{onclick:()=>go('traders')},'Trade with handlers  ›')));
      if(!st.flea && st.boardError)return retry(st.boardError,()=>go('flea'));
      if (!st.flea) return h('div.locked', {}, h('p', {}, 'Reading the board...'));
      const cycle=rotation(mailNow());
      const order=async ({offer})=>{
        const state=exchange;
        if(state.busy)return;
        state.busy=true;
        try{
          await want('fleaBuy',{id:offer.id},offer.mine?'move':'cash');
          if(state===exchange)await loadFlea();
        }finally{state.busy=false;}
      };
      const sel = st.selling && locate({ stash: p.stash }, st.selling)?.item;
      const price = h('input', { type: 'number', min: 1,
        value: sel ? (st.quote?.uid === sel.uid ? st.quote.value : valueOf(sel)) : '',
        oninput: e => { st.quote = { uid: sel.uid, value: e.target.value }; } });
      return h('div.two.exchange-layout', {}, h('div.col.scroll.exchange-pane', {},
        stockPanel({cycle,trade:tradeInfo(cycle),equip:p.inv.equip,state:exchange,offers:st.flea,
          money:p.money,wants,order,refresh:loadFlea})),
      stashPane('exchange-stash',deskButton('Trade','Shipments · trade history'), sel ? h('div.listing', {}, itemTile(sel), h('div', {}, h('b', {}, itemDef(sel.id).name), listingGuide(sel,st.flea,p,cycle), h('div', {}, 'Ask ', price, ' mk, 6% fee up front'), h('button.go', { onclick: async () => { const r = await want('fleaList', { uid: sel.uid, price: Number(price.value) }, 'cash'); if (!r.err) { st.selling = null; st.quote = null; loadFlea(); } } }, 'Put it on the board'), h('button.small', { onclick: () => { st.selling = null; draw(); } }, 'Never mind'))) : h('p.hint', {}, touchLayout ? 'Tap a ✓ item to list it. ' : 'Shift-click a ✓ item to list it. ',
          sq ? 'Your squad can buy here. Unsold listings follow you home.' : 'Unsold items return by mail after an hour.')));
    },

    tasks() {
      setHost(base, draw);
      const lvl = levelAs(p, st.side), jobs = questsFor(st.side), mine = whose(p, st.side).quests, met = (q) => q.side === 'scav' || knows(p, q.from), from = (q) => (q.side === 'scav' ? MAREN : trader(q.from));
      const state = (q) => (mine[q.id]?.s === 'done' ? 'done' : mine[q.id] ? (ready(q) ? 'ready' : 'active') : met(q) && lvl >= q.level && q.after.every((a) => mine[a]?.s === 'done') ? 'new' : 'shut');
      const all = jobs.map((q) => [q, state(q)]).filter(([, s]) => s !== 'shut'), over = all.filter(([, s]) => s === 'done').length;
      const list = all.filter(([, s]) => (s === 'done') === st.finished).sort((a, b) => ['ready', 'active', 'new', 'done'].indexOf(a[1]) - ['ready', 'active', 'new', 'done'].indexOf(b[1]));
      const priority=q=>({'Report back':0,'Hand in':1,'New':3}[alerts.tasks.get(q.id)]??2);
      const campaign=st.side==='contractor';
      const chapters=STORY.filter(k=>mine[k.id]?.s==='done').length;
      const upcoming=STORY.find(k=>mine[k.id]?.s!=='done');
      const nextNight=NIGHT_LINE.find(k=>mine[k.id]?.s!=='done');
      const nightGate=nextNight && STORY.find(k=>nextNight.after.includes(k.id) && mine[k.id]?.s!=='done');
      list.sort(([a],[b])=>a.chapter && b.chapter ? a.chapter-b.chapter :
        a.chapter ? -1 : b.chapter ? 1 : a.nightChapter&&b.nightChapter?a.nightChapter-b.nightChapter : a.nightChapter?-1:b.nightChapter?1:priority(a)-priority(b));
      if(st.task&&journal.deploy!==undefined&&st.tab==='tasks'&&!st.finished)st.task=null;
      const index=journalIndex(journal,list,jobs,state,from,draw,st.finished,alerts.tasks);
      const cur = index.rows.find(([q]) => q.id === st.task) || index.rows[0];
      const soon = st.finished ? [] : jobs.filter((q) => !q.chapter && !q.nightChapter && state(q) === 'shut' && met(q) && q.after.every((a) => mine[a]?.s === 'done')).slice(0, 3);
      const [q, s] = cur || [], t = q && from(q), prog = q && mine[q.id];
      const status=(job,stage)=>alerts.tasks.get(job.id)==='Hand in'?'delivery':stage;
      const label={new:'New',active:'In progress',delivery:'Hand in',ready:'Report back',done:'✓ Finished',shut:'Locked'};
      const card=([k,ks])=>{
        const person=from(k),log=mine[k.id],maps=jobMaps(k);
        const total=k.goals.reduce((n,g)=>n+(g.n||1),0);
        const have=ks==='done'?total:k.goals.reduce((n,g,i)=>n+Math.min(g.n||1,log?.g[i]||0),0);
        return h('div.job-row',{},
          h('button.job-face',{'aria-label':'Filter by '+person.name,title:person.name,'aria-pressed':String(journal.handler===person.id),
            onclick:()=>index.filter(person.id)},portrait(person.id)),
          h('button.tk.'+ks+(status(k,ks)==='delivery'?'.delivery':'')+(k===q?'.on':''),
            {'data-job':status(k,ks),ariaPressed:String(k===q),onclick:()=>{
              st.task=k.id;ui('paper');draw();const pane=page.querySelector('.letter');if(pane)pane.scrollTop=0;
            }},
            h('b',{'data-track':questTone(k.side,storyQuest(k))},(journal.pins.has(k.id)?'⚑ ':'')+k.name),
            h('span',{},maps.length?maps.map(mapTitle).join(' · '):'Any map'),
            h('em',{},have+' of '+total)));
      };
      const submit=async button=>{
        const ids=index.turnable.map(k=>k.id),side=st.side,token=p.token;
        const plan=taskBatch(p,side,ids);
        const commit=async()=>{
          if(token!==p.token)return;
          button.disabled=true;
          try{
            const r=await want('turnInAll',{side,ids,preview:JSON.stringify(plan)},'good');
            if(!r.err&&token===p.token)rewards=[...index.turnable.filter(k=>plan.finished.includes(k.id)),...rewards].slice(0,8);
          }finally{button.disabled=false;}
        };
        if(!plan.items.length){
          if(!plan.finished.length)return note('Only protected supplies are available. Check locks and insurance.');
          return commit();
        }
        modal(h('div.task-review',{},h('h3',{},'Review hand-in'),
          h('p',{},'Insured items, locked supplies, equipped gear and loaded ammunition stay with you.'),
          h('div.scroll',{},plan.items.map(row=>h('div',{},h('b',{},row.n+' × '+itemDef(row.id).name),
            ' · '+jobs.find(k=>k.id===row.job).name,
            row.also.length>0&&h('p',{},'Also needed for '+row.also.map(id=>quest(id).name).join(', '))))),
          h('button.go',{onclick:()=>{closeModal();commit();}},'Confirm hand-in')));
      };
      const contact=q && campaign && p.traders[q.from], tier=contact && loyaltyOf(contact), target=tier && LOYALTY[tier+1];
      const context=!contact ? null : q.nightChapter
        ? h('div.job-context',{},'Night Line   /   Chapter '+q.nightChapter+' of '+NIGHT_LINE.length,
          h('span',{},'Boss and guard kills count for living squadmates within '+SQUAD.SHARE+' m of the target.'),
          q.goals.some(g=>g.bossFile) && h('span',{},'Each player on this job can search the boss’s pockets for a personal copy. Take it and extract alive.'))
        : q.chapter
        ? h('div.job-context',{},'Train 217   /   Chapter '+q.chapter+' of '+STORY.length)
        : h('div.job-context.loyalty',{},q.arc && h('b.arc-part',{},arcLabel(q)),h('b',{},(q.after.length?'Linked job':'Level '+q.level+' job')+'   /   '+t.name+' · Loyalty '+tier),
          h('span',{},target ? 'Next tier needs '+Math.max(0,target.rep-contact.rep)+' more rep and '+mk(Math.max(0,target.spent-contact.spent))+' more trade' : 'Maximum loyalty'));
      const delivery=q && s==='active' && alerts.tasks.get(q.id)==='Hand in';
      // Jump to the existing button so a player can see which items would be handed over.
      // The journal can stage a solo route, never commit a deployment or
      // change a shared squad plan. Keep the player in charge of role selection.
      const prepare=s==='active'&&!delivery;
      const remainingStops=prepare ? q.goals.filter((g,i)=>(prog?.g[i]||0)<(g.n||1)).map(g=>g.map||q.district).filter(Boolean) : [];
      const route=prepare && !anywhereQuest(q) && remainingStops.length && remainingStops.every(m=>m===remainingStops[0]) ? mapDef(remainingStops[0]) : null;
      const pickMap=!sq && (route?!routeAccess(p,route)[st.side].open:remainingStops.length>0);
      const nextAction=(s==='active' || s==='new' || s==='ready') && h('div.job-action',{},
          prepare && h('button.go.review-route',{onclick:()=>{
            if(route&&!sq&&!pickMap)st.map=journal.lastDeploy=route.id;
            go('deploy',pickMap?'region':null);
          }},sq?'Review squad plan':pickMap?'Review maps':'Prepare '+(st.side==='scav'?'Weasel':ownSide())+' · '+(route?.name||'Any map')),
          delivery && h('button.go',{onclick:()=>{
            const button=page.querySelector('.letter button.deliver');
            button?.scrollIntoView({block:'center'});
            button?.focus({preventScroll:true});
          }},'Review hand-in ↓'),
          s === 'new' && h('button.go', { onclick: () => want('accept', { id: q.id }) }, 'Take the job'), s === 'ready' && h('button.go.hot', { onclick: async () => {
            const reward = q.chapter && chapters === STORY.length - 1 && !p.wardrobe.owned.includes(POSTMASTER.id);
            const token=p.token;
            const r = await want('finish', { id: q.id });
            if(!r.err&&token===p.token)rewards=[q,...rewards].slice(0,8);
            if (!r.err && reward) note('Postmaster Case unlocked · Find your next circuit in Contracts', 'good');
          } }, 'Report back'));
      return h('div.two.tasks.journal', {}, index.maps,h('div.col.scroll.list', {}, sidePick(),
        h('div.log-shortcuts',{},contractButton(),deskButton('Records','Milestones')),
        h('div.picks.sidepick', {}, [[false, `To do (${all.length - over})`], [true, `Finished (${over})`]].map(([on, name]) => h(`button.small${st.finished === on ? '.on' : ''}`, { ariaPressed: String(st.finished === on), onclick: () => { st.finished = on; st.task = null; journal.onlyPins=false;journal.status=''; ui('click'); draw(); } }, name))),
        index.bar,
        !st.finished&&index.turnable.length>0&&h('button.batch-jobs',{onclick:e=>submit(e.currentTarget)},'Turn in all'),
        index.render(card),
        !index.rows.length && h('p.hint',{},list.length?'No matching jobs. Clear the trader or pinned filter.':st.finished?'Nothing finished yet.':'No jobs available right now.'),
        campaign && h('details.story-track.log-campaign',{},h('summary',{},'Campaign progress'),
          h('b',{},'Train 217 · '+chapters+' / '+STORY.length),
          h('small',{},upcoming?'Chapter '+upcoming.chapter+' · Level '+upcoming.level:'All chapters reported'),
          h('small',{},p.wardrobe.owned.includes(POSTMASTER.id)?'✓ Postmaster Case · New circuits in Contracts':'Story reward · Postmaster Case (4 × 3)'),
          h('b',{},'Night Line · '+NIGHT_LINE.filter(k=>state(k)==='done').length+' / '+NIGHT_LINE.length),
          h('small',{},nextNight?nightGate?'First finish Train 217 · Chapter '+nightGate.chapter:'Chapter '+nextNight.nightChapter+' · Level '+nextNight.level:'All chapters reported')),
        !journal.map&&!journal.handler&&!journal.onlyPins&&!journal.status&&soon.map(k=>h('div.tk.shut',{'data-job':'shut'},h('b',{},k.arc?'Part '+k.arc.part+' of '+k.arc.of:'Upcoming job'),h('span',{},from(k).name+' · Level '+k.level),h('em',{},label.shut)))),
        !q&&h('div.col.log-empty',{},h('h2',{},'No jobs in this view'),h('p',{},'Choose another filter or check the field contracts.')),
        q && h('div.col.scroll.letter', { 'data-job':status(q,s),style: `--c:${t.colour}` }, h('div.dispatch.'+(q.goals.find(g=>g.map)?.map || q.district || 'checkpoint'), {},
          portrait(t.id), h('div', {}, h('div.sub', {}, h('b.line-stamp',{},'KL 217'),t.name+'  /  '+t.was),h('h2', {}, q.name),h('span.job-flag',{},label[status(q,s)])),s!=='done'&&pinButton(journal,q,draw)), nextAction, context, q.side==='scav' && h('p.hint',{},greeting(p,t)), h('p.quote', {}, q.text), q.side === 'scav' && s !== 'done' && h('p.hint', {}, 'What you do as a Weasel counts. Things to hand over can come from anywhere, if they were found in a raid.'),
          q.district && s!=='done' && h('p.hint',{},'District stops · Work in any order across raids.'),
          q.district && s!=='done' && q.goals.some(g=>g.do==='cut'||g.do==='restore') && h('p.hint',{},'Use the lightning-bolt panel. If it is already in the requested position, switch it twice.'),
          s === 'active' && q.goals.filter((g) => g.do === 'give').length > 3 && h('button.small.all'+(alerts.tasks.get(q.id)==='Hand in'?'.deliver':''), { disabled:alerts.tasks.get(q.id)!=='Hand in', onclick: () => want('give', { id: q.id, goal: 'all' }) }, 'Hand over everything you have'), q.goals.length > 6 && h('div.lab', {}, `On the shelf: ${s === 'done' ? q.goals.length : (prog?.g || []).filter(Boolean).length} of ${q.goals.length}. Each has to be found in a raid`),
          q.goals.length > 6 ? h('div.shelf', {}, q.goals.map((g, i) => { const there = s === 'done' || prog?.g[i] > 0, d = itemDef(g.item); return h(`div${there ? '.there' : s==='active' && canGive(p,g.item)?'.deliver':''}`, { title: d.desc }, h('img', { src: icon(g.item), alt: '' }), h('span', {}, d.name), h('em', {}, there ? 'On the shelf' : s==='active' && canGive(p,g.item)?'Hand in':'Missing'),!there&&questFinder(p,g,i,findStock),!there&&stepInfo(q,g,p)); })) : h('div.goals', {}, q.goals.map((g, i) => { const n = g.n || 1, have = s === 'done' ? n : prog?.g[i] || 0; return h(`div.goal${have >= n ? '.met' : ''}`, {style:'--goal-progress:'+Math.min(100,100*have/n)+'%'}, h('span', {}, goalLine(g),goalNote(p,q,g,have>=n,s),have<n&&stepInfo(q,g,p)), h('em', {}, `${have}/${n}`), have<n&&questFinder(p,g,i,findStock), g.do === 'give' && s === 'active' && have < n && h('button.small'+(canGive(p,g.item)?'.deliver':''), { disabled:!canGive(p,g.item),title:'Requires a ✓ raid find', onclick: () => want('give', { id: q.id, goal: i }) }, 'Hand in')); })),
          journalMap(q),
          SPECIAL.filter(c=>c.job===q.id).map(c=>h('div.job-context',{},'Exclusive clothing · '+c.name,h('span',{},c.text))),
          h('div.lab', {}, 'Pays'), h('div.pays', {}, h('span', {}, mk(q.reward.money)), h('span', {}, `${q.reward.xp} xp`), h('span', {}, `+${q.reward.rep} reputation`), (q.reward.items || []).map(([id, n]) => { const e = h('i', { style: `background-image:url(${icon(id)})`, title: itemDef(id).name }, n > 1 && h('b', {}, n)); return e; })),
          s === 'done' && h('p.quote.done', {}, q.done)));
    },

    stats() {
      setHost(base,draw);
      if(!st.stats && st.statsError)return retry(st.statsError,()=>go('stats'));
      return statsPage(st.stats,st.look,{archived,reviewRaid,redraw:()=>{ui('click');draw();},save:saveLog,copy:copyLog,picture:savePicture,prepare:()=>go('deploy')});
    },

    record() {
      setHost(base,draw);
      const s=p.stats;
      const scav=st.side==='scav', mine=p.sides[st.side], lvl=levelAs(p,st.side), rec=([a,b])=>h('div.rec',{},h('span',{},a),h('b',{},b)), rate=(r)=>{const n=r.out+r.died+r.missing;return n?`${Math.round(100*r.out/n)}%`:'-';};
      const life=scav ? [['Reputation',p.scav.rep],['Borrowed kit',coatOf(p).name],['Wait for the next',minutes(coatOf(p).wait)]] : [];
      const next=nextRank(lvl);
      return h('div.record.scroll',{},h('div.profile-columns',{},
        h('section.profile-career',{},h('h3',{},p.name),sidePick(),
        h('button.service-rank',{onclick:()=>modal(h('div.rank-list',{},h('h3',{},scav?'The Weasels · Ranks':ownSide()+' Division · Ranks'),
          h('p.hint',{},scav?'Local crews hold the Line with borrowed gear. Keep what you extract and protect fellow Weasels to build trust.':ownSides()+' cross the Line on covert assignments. Bring your own kit and extract to bring it home.'),
          ranks.map(([min,name])=>h('div'+(name===rankOf(lvl)?'.current':min>lvl?'.future':''),{},h('span',{},'Lv '+min),name,h('small',{},levelXp(min).toLocaleString('en')+' XP')))))},
          h('i',{'aria-hidden':'true'},lvl),h('span',{},h('b',{},rankOf(lvl)),
            h('small',{},next ? next[1]+' at level '+next[0]+' · '+Math.ceil(levelXp(next[0])-whose(p,st.side).xp).toLocaleString('en')+' XP to go' : 'Highest rank')), '›'),
        rec(['Level',lvl]), levelBar(st.side), life.map(rec),
          [['Raids',mine.raids],['Got out',`${mine.out} (${rate(mine)})`],['Kills',mine.kills]].map(rec),
          scav && h('p.hint', {}, 'Below zero, locals attack on sight. Killing a friendly Weasel costs 2 rep. Weasel extracts and paid Viper exits earn 1. Maren’s tasks also rebuild trust.'),
          !scav && h('h3', {}, 'Skills'), !scav && Object.entries(SKILLS).map(([id, k]) => { const l = skillLevel(p.skills[id] || 0, id); return h('div.skill', {}, h('span', {}, k.name), h('i', {}, h('u', { style: `width:${l * 10}%` })), h('em', {}, l)); }),
        ),
        h('section',{},h('h3', {}, 'Both careers'), [['Raids', s.raids], ['Got out', s.out], ['Killed', s.died], ['Left behind', s.missing], ['Kills', s.kills], ['Best haul', mk(s.best)], ['In a row', s.streak]].map(([a, b]) => h('div.rec', {}, h('span', {}, a), h('b', {}, b))),
          h('button.small',{onclick:()=>go('stats')},'Raid records ›'),honorsButton()),
        h('section',{},h('h3', {}, 'Name'), nameBox(), gameButton(), solo && h('button.small',{onclick:backups},'Backup / Restore'), solo && copies(), h('h3', {}, 'Volume'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: audio.volume, oninput: (e) => { setVolume(Number(e.target.value)); } }))));
    },
    bivouac() {
      setHost(base,draw);
      const gun=p.inv.equip.primary || p.inv.equip.secondary || p.inv.equip.sidearm;
      // The same shelter, the same squad: only what is written on the page changes.
      const key=JSON.stringify([p.token,sq?.code,sq?.members.find(m=>m.you)?.seat,trail.length,trail.at(-1)?.tab,trail.at(-1)?.station]);
      const bench=gun && (()=>openBench(base,gun.uid));
      if(lodge?.key===key && page.contains(lodge.root) && lodge.root.refresh(p,sq,bench))return lodge.root;
      const root=bivouac(p,st,want,base.range,bench,care.panel,()=>Date.now()+clockSkew,shelter,playCabinet,service,()=>desk('Workshop'),findStock,
        {ask,sq,blocked:()=>!!(box||inbox||preview||dom.style.display==='none')});
      lodge={key,root};
      return root;
    },
  };
  /** The next person you have not met whose go-between you have. */
  const nextMeet = () => TRADERS.find((t) => !knows(p, t.id) && t.meet.of.every((id) => knows(p, id)));
  /** Somebody new knows your name. Said once, in the words of whoever vouched for you. */
  /** A new game: Viper or Hawk, before anything else. Closed without an answer, it is asked again next time. */
  function askSide(manual=false) {
    if (!p || box || (!manual && asked === p.token) || dom.style.display === 'none' || !mayChoose(p)) return;
    asked = p.token;
    modal(sideChoice(async (side) => { const r = await want('side', { side }, 'good'); if (!r.err) { closeModal(); note('You are a ' + ownSide(), 'good'); } }));
  }
  function introduce(t) {
    const by = trader(t.meet.by);
    modal(h('div.letter', { style: `--c:${t.colour}` }, h('div.sub', {}, `${by.name} has a word with you`), h('p.quote', {}, t.meet.says), h('div.new-contact',{}, portrait(t.id), h('div',{}, h('h2', {}, t.name), h('div.sub', {}, t.was))),
      h('button.go', { onclick: () => { closeModal(); st.trader = t.id; go('traders'); } }, `Meet ${t.name}`)));
    ui('good');
  }
  const ready = (q) => { const d = whose(p, q.side).quests[q.id]; return d?.s === 'active' && q.goals.every((g, i) => d.g[i] >= (g.n || 1)); };
  const nameBox = () => { const i = h('input', { value: p.name, maxLength: 18 }); return h('div.namebox', {}, i, h('button.small', { onclick: () => want('rename', { name: i.value }) }, 'Change')); };


  // Show the relevant live count alongside each section, including saves with two careers.
  function sectionStrip() {
    if(st.tab==='traders'||st.tab==='flea')return marketSwitch(st.tab,go);
    if(st.tab==='stats')return h('div.records-head',{},h('strong',{},'Raid statistics'),honorsButton(),
      deskButton('Records','Milestones'),h('button',{onclick:()=>navigate('record')},'Profile & ranks'));

    const heading = (art, section, title, status, level=null) => h('div.' + art, {},
      h('div.station-copy', {}, h('span', {}, section), h('h1', {}, title)),
      status && h('strong.section-status', {},status,
        level!==null && h('i',{'aria-hidden':'true',style:'--progress:'+Math.round(level*100)+'%'})));
    if (st.tab === 'stash') {
      const total = p.stash.w * p.stash.h;
      const used = p.stash.items.reduce((n,e) => {
        const [w,height] = sizeOf(e.item,e.r);
        return n + w * height;
      },0);
      return heading('freight','Quartermaster','Equipment stash', (total-used)+' / '+total+' slots free', (total-used)/Math.max(1,total));
    }
    if (st.tab === 'tasks') {
      const logs = Object.values(whose(p,st.side).quests);
      return heading('relay',st.side === 'scav' ? 'Weasel' : ownSide(),'Task journal',
        logs.filter(j=>j?.s==='active').length+' active  /  '+logs.filter(j=>j?.s==='done').length+' complete');
    }
    return null;
  }

  let lodge=null;
  function draw() {
    if (!p || isDragging()) return;
    prepareMenu();
    if(lineup && (st.tab!=='deploy' || st.panel || lineup.code!==sq?.code || lineup.roleKey!==raidRole()))retireLineup();
    wants = wanted(p); supplyNeeds=shortages(p); refreshBench(); refreshMenu();
    alerts=notices(p);
    top.replaceChildren(...menuBar({
      tab:st.tab,panel:st.panel,money:p.money,alerts,badge,mail:mailButton(),find:findAction,
      updates:h('button.updates-open',{onclick:notifications,title:'Notifications','aria-label':'Notifications','aria-haspopup':'dialog'},symbol('bell')),
      settings:openSettings,wallet:()=>{ui('unfold');moneyBox();},
      select:id=>{
        if(id==='bivouac')st.campDesk=false;
        if(id==='tasks'&&st.tab!=='tasks'&&(sq?.map||journal.lastDeploy)){
          journal.deploy=sq?.map||journal.lastDeploy;
          journal.onlyPins=false;st.finished=false;
        }
        if(id==='tasks'&&alerts.tasks.size&&st.tab!=='tasks'){
          if(!alerts.sides[st.side])st.side=st.side==='scav'?'contractor':'scav';
          st.finished=false;st.task=null;
        }
        go(id);
      }
    }));
    top.querySelector('nav .on')?.scrollIntoView?.({block:'nearest', inline:'nearest'});
    // Restore in-place updates only. A long stash must not open another page halfway down.
    const sameView=dom.dataset.section===st.tab && dom.dataset.panel===(st.tab==='deploy'&&st.panel||'');
    const keep=sameView?[...page.querySelectorAll('.scroll')].map(e=>e.scrollTop):[];
    hideTip();
    dom.dataset.section = st.tab; dom.dataset.panel = st.tab === 'deploy' && st.panel || '';
    const section = sectionStrip();
    strip.replaceChildren(...(section ? [section] : []));
    const focused = (st.tab==='stash' || st.tab === 'flea' || st.tab==='traders') && document.activeElement;
    const refocus = focused && page.contains?.(focused) && focused.tagName === 'INPUT'
      ? [focused.type, focused.selectionStart, focused.selectionEnd, focused.classList.contains('locker-search')] : null;
    const next=pages[st.tab]();
    // The Bivouac may hand back the page that is already up.
    const kept=page.contains(next);
    if(trail.length && !kept){
      const from=trail.at(-1);
      const label=from.tab==='stash'?'stash':from.tab==='tasks'?'quest':from.station==='craft'?'recipe':'upgrade';
      const container=next.querySelector(st.tab==='stash'?'.locker-tools':st.tab==='tasks'?'.letter':'.camp-info');
      const back=h('button.link-back',{onclick:backToSource},'‹ Back to '+label,
        st.tab==='stash'&&stashFilter.need?' · '+needName(stashFilter.need):'');
      if(st.tab==='stash')container?.prepend(back);
      else if(container){
        const frame=h('div.link-frame',{},back);
        container.replaceWith(frame);
        frame.append(container);
      }
    }
    const pane=st.tab==='traders'&&page.querySelector('.handler-stash');
    const replacement=pane&&next.querySelector('.handler-stash');
    if(replacement){
      // Keep the native scroll container mounted. Recreating it after a
      // purchase interrupts scrolling and rounds offsets at fractional zoom.
      const current=pane.parentNode;
      for(const name of ['.faces','.shop'])current.querySelector(name).replaceWith(next.querySelector(name));
      pane.replaceChildren(...replacement.children);
    }else if(!kept)page.replaceChildren(next);
    if (refocus) {
      const [type, start, end, stashSearch] = refocus;
      const input = page.querySelector(stashSearch?'.locker-search':type === 'search' ? '.supply-query' : type === 'number' ? '.listing input' : '.lab input');
      input?.focus({ preventScroll: true });
      if (type === 'text' || type==='search') input?.setSelectionRange(start, end);
    }
    [...page.querySelectorAll('.scroll')].forEach((e, i) => { if(e!==pane)e.scrollTop = keep[i] || 0; });
  }

  // Refresh only the label while waiting, including the final transition to ready.
  // Rebuilding the deploy screen every second also reset scroll and keyboard focus.
  setInterval(() => { if (p && dom.style.display !== 'none') for (const e of dom.querySelectorAll('.care,.carestrip')) e.tick(); }, 1000);
  setInterval(() => {
    if (!p || dom.style.display === 'none' || st.tab !== 'deploy') return;
    page.querySelector('.field-time')?.tick();
    if (raidRole() === 'scav') {
      const label = page.querySelector('.sq-coat span');
      if (label) label.textContent = coatLine();
      for (const el of page.querySelectorAll('.sq-wait')) el.tick?.();
    }
    const btn = page.querySelector('button.start.scav');
    if (!btn || !btn.disabled) return;
    const def=mapDef(st.map), open=routeAccess(p,def).scav.open, wait=coatWait();
    btn.querySelector('span').textContent = !open ? 'Weasel route locked' : wait > 0 ? 'Ready in '+clock(wait) : def.name+' · Keep your haul';
    btn.disabled = wait > 0 || !open;
  }, 500);
  setInterval(checkMail, 1000);

  return {
    rebuild(){
      go('deploy');
      const prepare=()=>modal(h('div.health-panel',{},
        h('h3',{},'Prepare for deployment'),care.panel(),
        h('button.go',{onclick:closeModal},'Review deployment')));
      if(!p.lastKit)return prepare();
      kitMenu({...ops(),rebuild:prepare});
    },
    el: dom, st, draw, openDump, dumpHaul, closeGame(){closePreview();closeModal();},
    refreshFlea() {
      if (st.tab === 'flea' && dom.style.display !== 'none') loadFlea();
    },
    show(on) { if (!on) {warm.stop();lodge=null;if(trail.length){trail=[];stashFilter={};}st.panel=null;retireLineup();} closePreview();dom.style.display = on ? '' : 'none'; if (on) { draw(); askSide(); checkMail(); autoBackup(); } else { closeMenu(); closeBench(); closeModal(); closeMail(); hideTip(); } },
    profile(np, now) {
      const met = p && p.id === np.id && TRADERS.filter((t) => !knows(p, t.id) && knows(np, t.id))[0];
      const sewn = p && p.id === np.id && !knowsTailor(p) && knowsTailor(np);
      if(p && p.token!==np.token){crafts=[];rewards=[];archived.clear();st.stats=null;statsRequest++;closeModal();}
      if(p && p.id!==np.id) {soloRole='pmc';trail=[];delete journal.deploy;delete journal.lastDeploy;Object.assign(journal,newJournal());retireLineup();st.showCheck=false;stashFilter={};closePreview();route=null;market=browse();exchange=browse();boardRequest++;statsRequest++;st.stats=null;st.statsError=st.boardError=null;st.flea=null;st.selling=null;st.quote=null;}
      if(market.history && st.tab==='traders') receipts();
      if(p && p.token===np.token) {
        const fresh=HONORS.filter(a=>np.wardrobe.medals?.includes(a.id) && !p.wardrobe.medals?.includes(a.id));
        if(fresh.length) note('Achievement · '+fresh.map(a=>a.name).join(' / ')+' · +'+fresh.reduce((n,a)=>n+a.pins,0)+' pins','good');
        const earned=SPECIAL.filter(c=>np.wardrobe.owned.includes(c.id) && !p.wardrobe.owned.includes(c.id) && !c.pins);
        if(earned.length) note('Odile · '+earned.map(c=>c.name).join(' / ')+' unlocked','good');
      }
      p = np; setSide(p); clockSkew = now - Date.now(); autoBackup();
      box?.querySelector('.dispatch')?.refreshTeam?.();
      if (dom.style.display !== 'none') draw();
      box?.querySelector('.care')?.tick();
      if (inbox) { if (!unread()) state.reading=false; redrawMail(); }
      if (met) introduce(met); else if (sewn) introduce(TAILOR);
      askSide(); checkMail();
    },
    get p() { return p; },
    worldTime,
    jobPinned(id){return journal.pins.has(id);},
    /** How the number is doing, when the game is running in this browser. */
    offerInvite(invite) {
      const msg=h('p.hint',{'aria-live':'polite'},'Join only if you trust the host. Your browsers connect directly and the host runs your game.');
      const join=h('button.go',{onclick:async()=>{
        if(join.disabled)return;
        join.disabled=true; msg.textContent='Connecting to the squad…';
        const result=await squadDo('join',{code:invite.code,invite,gone:()=>!join.isConnected});
        if(!join.isConnected)return;
        if(!result.err){closeModal();return;}
        msg.textContent=result.err;join.textContent='Try again';join.disabled=false;
      }},'Join squad');
      modal(h('div.sq-pad',{},h('h3',{},'Squad invitation'),h('b.sq-typed',{},spaced(invite.code)),msg,join,inApp(`squad=${invite.code}.${invite.key}`)));
    },
    /** Friends, once there are any to speak of. The page is only drawn again where they are on it. */
    set friends(f) { friends = f; },
    friendsMoved() { if (st.tab==='deploy' && st.panel==='crew' && dom.style.display!=='none') { if (dom.querySelector('.modal')) friendsLate = true; else draw(); } },
    offerFriend(card) { offerFriend(friends, card, { modal, close: closeModal, note }); },
    offerJoin(f, go) {
      const msg=h('p.hint',{'aria-live':'polite'},'You go to their game. Your own gear and stash come with you.');
      const join=h('button.go',{onclick:async()=>{ join.disabled=true; msg.textContent='Joining…'; const err=await go(); if(!join.isConnected)return; if(!err){closeModal();return;} msg.textContent=err; join.disabled=false; }},'Join');
      modal(h('div.fr-add',{},h('h3',{},f.name+' invites you'),msg,join));
    },
    live(s,url=null) { live = s; link=url; if (dom.style.display !== 'none') draw(); },
    get team(){return sq;},
    squad(now) { if(now?.map!==sq?.map || now?.code!==sq?.code || now?.role!==sq?.role) { closePreview();route=null; }if(sq && !now)soloRole=sq.role || 'pmc';sq = now; preview?.showRoster(sq?.members||[]); box?.querySelector('.dispatch')?.refreshTeam?.(); if (sq) st.map = sq.map; if (dom.style.display !== 'none') draw(); },
    loading: (o) => {
      warm.stop();
      const lines=route?.map===o.map ? route.lines : [];
      const stops=route?.map===o.map?Object.assign([...route.stops],{best:route.stops.best,spots:route.stops.spots}):[];
      route=null;
      return loadingScreen(p,o,{stops,studio:shelter?.inspect,lines,look: care.look(o.role === 'scav'), bar: levelBar, line: goalLine });
    },
    go,
  };
}

/** The page after a raid. It has one job: you must be able to say what happened. */
export function resultScreen(r, before, onDone, onWatch = null, onDump = null, openStudio = null, onPrepare = null, saved = false, onRebuild = null, next = null) {
  const out = r.how === 'extracted', d = r.detail, s = r.stats;
  const title = out ? 'YOU GOT OUT' : r.how === 'missing' ? 'LEFT BEHIND' : 'YOU DIED';
  let why = '';
  if (out) why = `${d.name}, after ${clock(r.seconds)}.${d.fee ? ` It cost ${mk(d.fee)}.` : ''}`;
  else if (d.border==='sector') why='A sniper shot you after you crossed into the Viper zone.';
  else if (d.border) why = d.border==='mine'?'You stepped on a land mine beyond the marked perimeter.':'A perimeter sniper shot you beyond the warning signs.';
  else if (d.gaveUp) why = 'You sat down in the snow and stopped.';
  else if (d.away) why = 'You lost your connection for too long, and the cold did the rest.';
  else if (r.how === 'missing') why = 'The window closed and you were still inside it.';
  else if (d.own) why = `Your own grenade killed you.${d.bled ? ' You bled out.' : ''}`;
  else {
    const what = d.weapon ? itemDef(d.weapon).name : null, ammo = d.ammo ? itemDef(d.ammo).name : null;
    const thrown = d.weapon && itemDef(d.weapon).type === 'grenade';
    why = d.by ? `${d.by.name}${d.by.kind === 'boss' ? ', the boss,' : `, ${{ scav: 'a Weasel', contractor: d.by.hawk ? 'a Hawk' : 'a Viper', guard: 'a guard', player: d.by.mate ? 'one of your own' : d.by.raidSide ? 'a '+kindName(d.by) : 'another player' }[d.by.kind] || 'somebody'},`} ${thrown ? 'caught you with a grenade' : `hit you in the ${partName(d.part || 'thorax').toLowerCase()}`}${Number.isFinite(d.metres)?' from '+d.metres+' m':''}${what && !thrown ? ` with a ${what}` : ''}${ammo ? `, firing ${ammo}` : ''}.${d.throughCover ? ' It came through the wall.' : ''}${d.bled ? ' You bled out.' : ''}` : 'You bled out.';
  }
  const trained = Object.entries(r.training || {}).filter(([id,n])=>(SKILLS[id]||id.startsWith('model/')) && n>=1)
    .map(([id,n])=>skillName(id)+' +'+Math.floor(n));
  const supplies = Object.entries(s.consumed || {}).map(([id,n]) => itemDef(id).name + (n > 1 ? ' ×' + n : ''));
  const hasNeeds = Number.isFinite(s.food) && Number.isFinite(s.water);

  return debrief(r,before,title,why,goalLine,[
    r.distinctions?.map(d=>h('p.sub',{},'Earned · '+d)), teamSummary(r),
    trained.length>0 && h('p.sub',{},'Skill XP · '+trained.join(' · ')),
    hasNeeds && h('p.sub', {}, supplies.length ? 'Consumed in raid · ' + supplies.join(', ') : 'No food or drink used in raid.'),
    s.kills.length > 0 && h('div.kills', {}, s.kills.map((k) => h('div', {}, h('b', {}, k.name+(k.level?' · '+rankOf(k.level)+' Lv '+k.level:'')), ` ${kindName(k) || KIND_NAME.scav}, ${partName(k.part || 'thorax').toLowerCase()}, ${Math.round(k.metres)} m`))),
    r.levelUp > 0 && h('p.lvl', {}, `${r.role === 'scav' ? 'Weasel' : ownSide()} level ${r.levelUp} · ${rankOf(r.levelUp)}`),
    !!r.rep && h('p.sub', {}, r.rep > 0 ? `Your reputation with the others went up by ${r.rep}.` : `Your reputation with the others went down by ${-r.rep}. You killed one of them.`),
    !out && r.role !== 'scav' && h('p.sub', {}, `Everything you wore is on the ground out there. Your secure items lost the raid-find stamp${d.insured ? `, and ${d.insured} insured item${d.insured > 1 ? 's' : ''} may come back. Insure returned gear again before deploying` : ''}.`),
    !saved && out && r.role === 'scav' && h('p.sub', {}, 'Next, say what you want to keep. Maren at the canteen buys the rest.'),
    d.crew?.length > 0 && h('p.sub', {}, d.crew.map((q) => q.name + (q.home ? ' got home' : ` was left behind and misses ${q.out} raid${q.out === 1 ? '' : 's'}`)).join('. ') + '.'),
  ],saved?[h('button.go.link-back',{onclick:onDone},'‹  Back to Stats')]:[
    onRebuild && h('button.rebuild-kit',{onclick:onRebuild},'Rebuild kit'),
    out && onDump && h('button.dump-result',{onclick:onDump},r.role==='scav'?'Move haul to stash':'Choose gear to stash'),
    onWatch && h('button.watch', { onclick: onWatch }, 'Watch your squad'),
    onPrepare && !(out && r.role==='scav')
      ? [h('button.stash-link',{onclick:onDone},'Open stash'),h('button.go',{onclick:onPrepare},'Prepare next raid  ›')]
      : h('button.go',{onclick:onDone},out && r.role==='scav'?'Review haul':'Open stash')], r.story && ending(r, openStudio), next);
}
