import { ui } from '../audio.js';
import { forecastPrice } from '../../shared/data/dispatch.js';
import { rosterPanel } from './roster.js';
import { h, mk } from './dom.js';
import { itemDef, ITEMS } from '../../shared/items/registry.js';
import { everyItem } from '../../shared/items/inventory.js';
import { RECIPES } from '../../shared/data/workshop.js';
import { STATIONS, trader } from '../../shared/data/traders.js';
import { rotation } from '../../shared/data/rotation.js';
import { quest } from '../../shared/data/quests.js';
import { BOSSES, bossLocation, threat, tourDays } from '../../shared/data/threat.js';
import { mapDef, mapIds } from '../../shared/world/maps/index.js';
import { sharePlan, shortages, fixed, surplus } from '../../shared/data/logistics.js';
import { TRACE, rung } from '../../shared/tuning.js';
import { SIGHTINGS } from '../../shared/data/sightings.js';
import { traceable, tracePrice, shipments, salvage, prizes, weekly, weekOf, dayMs, logOf } from '../../shared/data/dispatch.js';

const name=id=>itemDef(id).name;
const district=id=>mapDef(id).name;
const parts=needs=>Object.entries(needs).map(([id,n])=>n+' × '+name(id)).join(' · ');
const row=(title,detail,...actions)=>h('div.dispatch-row',{},h('div',{},h('strong',{},title),detail&&h('small',{},detail)),actions);
const heading=text=>h('h4',{},text);
const btn=(text,onclick,disabled=false)=>h('button',{onclick,disabled},text);
const fold=(title,contents)=>h('details',{},h('summary',{},title),contents);
const catalog=Object.keys(ITEMS).sort((a,b)=>name(a).localeCompare(name(b)));
const requests=list=>list.map(n=>row(n.n+' × '+name(n.id),n.name+(n.fir?' · raid find required':'')));
const rank={wish:0,craft:1,job:2,build:3};
const prioritized=list=>[...list].sort((a,b)=>rank[a.kind]-rank[b.kind]);

export function dispatchDesk({studio,profile,team,map,now,want,goal},tab,chosen){
  const roster=rosterPanel(studio,(op,args)=>want(op,args,null));
  const body=h('div.dispatch-body'),tabs=h('div.dispatch-tabs'),balance=h('span'),status=h('div.dispatch-status',{'aria-live':'polite'});
  const root=h('div.dispatch',{},h('div.dispatch-header',{},'Supply desk',balance),tabs,status,body);
  let busy=false,query='',review=false;
  function open(next){ui('click');roster.close();tab=next;review=false;query='';chosen=null;status.textContent='';draw();}
  async function act(op,args={},message='Updated'){
    if(busy)return;
    busy=true;
    try{
      const {err}=await want(op,args);
      status.textContent=err||message;
      review=false;
      draw(true);
    } finally {busy=false;}
  }
  function draw(keep=false){
    const p=profile(),sq=team(),log=p.logistics||logOf(p),time=now(),top=keep?body.scrollTop:0;
    balance.textContent=mk(p.money);
    tabs.replaceChildren(...['Team','Stash','Trade','Workshop','Records','Catalog'].map(k=>btn(k==='Team'?'Squad':k==='Stash'?'Supplies':k,()=>open(k),k===tab)));
    body.replaceChildren();
    const show=(...elements)=>body.append(...elements);
    const stash=[...everyItem({stash:p.stash})];
    function wish(id){
      const n=h('input',{type:'number',min:0,max:999,value:log.wishes[id]||1,'aria-label':'Request '+name(id)});
      return row(name(id),'Reserve in addition to jobs and projects',n,
        btn(log.wishes[id]?'Update':'Request',()=>act('wish',{id,n:Number(n.value)})),
        !!log.wishes[id]&&btn('Clear',()=>{if(chosen===id)chosen=null;return act('wish',{id,n:0});}));
    }
    function search(items,render){
      const list=h('div'),input=h('input.dispatch-search',{type:'search',placeholder:'Find by name or item ID',
        'aria-label':'Search supplies',value:query,oninput:()=>{query=input.value;refresh();},
        onkeydown:e=>{
          if(e.key==='Escape'&&query&&!e.isComposing){
            e.preventDefault();e.stopPropagation();query=input.value='';refresh();
          }
        }});
      function refresh(limit=20){
        const q=query.trim().toLowerCase(),matches=items.filter(id=>(name(id)+' '+id).toLowerCase().includes(q));
        list.replaceChildren(...matches.slice(0,limit).map(render));
        if(matches.length>limit)list.append(btn('More · '+(matches.length-limit),()=>{ui('paper');refresh(limit+30);}));
        if(!matches.length)list.append('No matches');
      }
      refresh();show(input,list);
    }
    if(!sq)roster.close();
    if(tab==='Team'&&sq){
      roster.update(sq.members);
      show(heading('Squad lineup · select a teammate'),roster.band);
      const offer=sq.trade?.until>time?sq.trade:null,others=sq.members.filter(m=>!m.you&&m.here&&!m.raid);
      const partner=others.find(m=>m.seat===offer?.seat);
      const trade=(seat,op,uid)=>act('squadTrade',{code:sq.code,seat,do:op,uid,revision:offer?.revision},op==='confirm'?'Confirmation sent · completed trades appear in Mail':'Trade updated');
      const describe=it=>!it?'Nothing':[it.n+' × '+name(it.id),it.left!=null?'Uses '+it.left:'',
        it.durability!=null?Math.round(it.durability)+' / '+Math.round(it.maxDurability)+' durability':'',
        it.magazine&&name(it.magazine),it.mag?it.mag+' × '+name(it.ammoId):'',...it.mods.map(name)].filter(Boolean).join(' · ');
      if(others.length){
        show(heading('Trade raid finds'),h('p',{},'Raid stamps stay on traded finds. Offer one stack each within two minutes. Both players confirm, even if only one offers an item. Changing either offer resets both confirmations.'));
        if(partner){
          show(row('You give',describe(offer.mine),h('strong',{},offer.confirmed?'Confirmed':'Review')),
            row('You receive from '+partner.name,describe(offer.theirs),h('strong',{},offer.accepted?'Confirmed':'Review')),
            row('Expires at '+new Date(offer.until).toLocaleTimeString(),'Transfers directly between stashes',
              btn(offer.mine&&!offer.theirs?'Confirm gift':'Confirm trade',()=>trade(partner.seat,'confirm'),offer.confirmed),
              btn('Cancel',()=>trade(partner.seat,'cancel')),btn('Refresh',()=>draw())));
        }
        const eligible=stash.filter(i=>i.fir&&!fixed(p,i)&&!p.insured.includes(i.uid)&&!i.pack?.items.length&&!i.keys?.length&&!i.cash&&!i.funds?.length);
        for(const other of partner?[partner]:others)show(fold((partner?'Change offer to ':'Offer to ')+other.name+' · '+eligible.length+' eligible',
          eligible.length?eligible.map(it=>row(it.n+' × '+name(it.id),it.durability!=null?Math.round(it.durability)+' durability':it.left!=null?it.left+' remaining':'Raid find',
            btn('Offer',()=>trade(other.seat,'offer',it.uid)))):'Put unlocked, uninsured raid finds in your stash. Empty containers first.'));
      }
    }
    if(tab==='Team'){
      const members=sq?.members||[{name:p.name,you:true,here:true,plan:sharePlan(p,map(),false)}];
      const pairs=new Map();
      show(heading(district(sq?.map||map())+' · preflight'));
      for(const mate of members){
        const plan=mate.plan;
        const notes=plan?.warnings.join(' · ')||(sq?.role==='scav'?'Gear issued at entry':'Kit checks passed');
        show(row(mate.name+(mate.you?' · you':''),plan?notes:'Offline'));
        for(const j of plan?.jobs||[]){
          const key=j.id+'/'+j.step;
          if(!pairs.has(key))pairs.set(key,{...j,players:[]});
          pairs.get(key).players.push(mate.name+' ×'+j.n);
        }
      }
      show(heading('Objectives here · shared first'));
      if(!pairs.size)show(row('No active field objectives','Choose a job in Tasks.'));
      for(const j of [...pairs.values()].sort((a,b)=>b.players.length-a.players.length)){
        const g=quest(j.id)?.goals[j.step];
        show(row((j.players.length>1?'Together · ':'')+j.name,g?goal(g):j.zone,h('small',{},j.players.join(' · '))));
      }
      show(heading('Shopping lists'),h('p',{},'Your squad sees outstanding quantities. In raid, choose “Mark for” on a find to alert one teammate. Ordinary squad mail removes raid stamps.'));
      for(const m of members)if(m.plan)show(fold(m.name+' · '+m.plan.needs.length+' requests',requests(prioritized(m.plan.needs))));
    }
    if(tab==='Stash'){
      const rows=surplus(p),total=rows.reduce((a,r)=>a+r.price,0);
      show(heading('Stock control'),row('Consolidate supplies','Tidy also combines matching ammo and medical charges. Raid finds stay separate.',
        btn('Combine',()=>act('combineSupplies',{},'Supplies consolidated'))),
        row('Surplus · '+rows.length+' stacks','Reserves jobs, upgrades, requests, pins and queued work. Includes loose goods inside cases.',
        btn('Review '+mk(total),()=>{review=!review;draw();},!rows.length)));
      if(review){
        for(const r of rows)show(row(r.n+' × '+name(r.id),trader(r.to).name,h('strong',{},mk(r.price))));
        show(btn('Confirm sale · '+mk(total),()=>act('surplus',{quote:JSON.stringify(rows)},'Sold for '+mk(total))));
      }
      const own=[...everyItem(p)].filter(it=>log.locks.includes(it.uid));
      show(fold('Locked · '+own.length,own.map(it=>row(name(it.id),'Protected from sale, recycling and sorting',btn('Unlock',()=>act('lockItem',{uid:it.uid}))))),
        heading('Personal wishlist · '+Object.keys(log.wishes).length+' / 40'));
      if(chosen)show(wish(chosen));
      for(const id of Object.keys(log.wishes))if(id!==chosen)show(wish(id));
      show(fold('Outstanding needs',requests(prioritized(shortages(p)))),heading('Add a request'));
      search(catalog.filter(id=>id!==chosen&&!log.wishes[id]),wish);
    }
    if(tab==='Trade'){
      const r=rotation(time);
      show(heading('Daily shipments · midnight UTC'),row('Special · '+name(r.deal),'Shortage · '+name(r.short)+'   /   Wanted · '+name(r.wanted)));
      for(const o of shipments(p,time)){
        const t=trader(o.handler);
        show(row((t?.name||'Passing merchant')+' · '+name(o.id)+' ×1',
          (o.trade?parts(o.trade):mk(o.cost))+' · '+o.left+' left'+(t?' · Pays well for '+t.likes.join(', '):' · Today only'),
          btn(o.trade?'Barter':'Buy',()=>act('shipment',{handler:o.handler,quote:JSON.stringify(o)},'Delivered to stash'),!o.left)));
      }
      show(heading('Line Exchange · your last 80 trades'));
      if(!log.history.length)show(row('No settled trades','Your future purchases and sales will appear here.'));
      for(const t of log.history)show(row(t.side+' · '+name(t.id)+' ×'+t.n,new Date(t.at).toLocaleDateString()+' · '+mk(t.price/t.n)+' each',h('strong',{},mk(t.price))));
    }
    if(tab==='Workshop'){
      show(heading('Work orders · '+log.queue.length+' / 8'),h('p',{},'Pins and queued recipes add ingredients to your list. Starting uses stash materials now. Each station makes one thing at a time, and Mail delivers it when it is done.'));
      for(const [index,id] of log.queue.entries())show(row((index+1)+' · '+name(id),parts(RECIPES.find(r=>r.id===id).needs),btn('Remove',()=>act('unqueue',{id,index}))));
      if(log.queue.length)show(btn('Start batch',()=>act('startBatch',{quote:JSON.stringify(log.queue)},'Materials committed · check Mail for deliveries')));
      show(fold('Recipes · '+log.pins.length+' pinned',RECIPES.map(r=>{
        const station=STATIONS.find(k=>k.id===r.station);
        return row(r.n+' × '+name(r.id),station.name+' '+r.level+' · '+parts(r.needs),
          btn(log.pins.includes(r.id)?'Unpin':'Pin',()=>act('pinRecipe',{id:r.id})),
          btn('+ Queue',()=>act('queueRecipe',{id:r.id}),(p.stations[r.station]||0)<r.level||log.queue.length>=8));
      })));
      show(heading('Recycling Bay'));
      const valid=stash.filter(it=>!fixed(p,it)&&!p.insured.includes(it.uid)&&salvage(it,p.stations.recycler));
      if(!valid.length)show(row(p.stations.recycler?'No eligible gear':'Build the Recycling Bay','Empty, unmodified, uninsured gear in your stash can be broken down here.'));
      else show(fold('Eligible gear · '+valid.length,valid.map(it=>{
        const output=salvage(it,p.stations.recycler);
        const button=btn('Recycle',()=>{
          button.textContent='Confirm';
          button.onclick=()=>act('recycle',{uid:it.uid,quote:JSON.stringify(output)},'Components returned to stash');
        });
        return row(name(it.id),'Recover '+output.n+' × '+name(output.id),button);
      })));
      show(heading('Intelligence Office'));
      if(p.stations.intel){
        const level=p.stations.intel,seats=rung(TRACE.SEATS,level),trace=log.trace||[];
        show(heading('Item search · '+trace.length+' / '+seats),h('p',{},'They look for it in your next Viper raid and tell you and your squad where it is'+(level>=TRACE.BOX_LEVEL?', down to the box':level>=TRACE.PLACE_LEVEL?', down to the building':', down to an area')+'. It is not kept for you: somebody else may get there first. If it is not out there, '+Math.round(TRACE.BACK*100)+'% of the money comes back.'));
        const where=id=>level>=TRACE.MAP_LEVEL?'Most often at '+district(SIGHTINGS[id][0])+' · about '+SIGHTINGS[id][1]+' raids in 100':'';
        for(const t of trace)show(row(name(t.id),where(t.id)||'In your next Viper raid',btn('Cancel · '+mk(t.paid)+' back',()=>act('untrace',{id:t.id},'Cancelled · All of your money is back'))));
        if(trace.length<seats)search(catalog.filter(id=>traceable(id,level)&&!trace.some(t=>t.id===id)),id=>row((log.wishes[id]?'★ ':'')+name(id),where(id),
          btn('Search · '+mk(tracePrice(id)),()=>act('trace',{id,price:tracePrice(id)},name(id)+' · They will look for it in your next Viper raid'),p.money<tracePrice(id))));
        show(heading('Forecasts'));
      }
      if(!p.stations.intel)show(row('Build the office','Order forecasts for this rotation and the next, and have one item searched for in your raid.'));
      else for(const id of mapIds()){
        const price=forecastPrice(p);
        if(log.intel?.day!==Math.floor(time/dayMs)||!log.intel.maps.includes(id))
          show(row(district(id),'Valid until midnight UTC',btn('Order · '+mk(price),()=>act('intel',{id,price}))));
        else {
          const next=(Math.floor(time/tourDays)+1)*tourDays;
          const forecast=t=>{
            const a=threat(mapDef(id),t);
            return a.contractors+' base Vipers · '+(a.boss||'No boss')+' · '+a.guards+' guards · '+Math.round(100*a.chance)+'% patrol chance';
          };
          show(row(district(id),forecast(time),h('small',{},[next,...(p.stations.intel>=5?[next+tourDays]:[])].map(t=>'From '+new Date(t).toLocaleDateString()+' · '+forecast(t)).join('  |  '))));
        }
      }
    }
    if(tab==='Records'){
      const [handler,title,task,target]=weekly(time);
      const done=log.weekly?.week===weekOf(time)?log.weekly.n:0;
      show(heading('Weekly assignment · Viper'),row(trader(handler).name+' · '+title,task+' · '+done+' / '+target+' · resets Monday UTC',
        h('strong',{},done>=target?'Paid':'+16,000 mk · 450 XP')),heading('Personal bests · single raid'));
      const b=log.records;
      show(row((b.kills||0)+' kills · '+(b.assists||0)+' assists · '+(b.revives||0)+' revives',
        (b.damage||0)+' damage · '+(b.metres||0)+' m longest kill · '+mk(b.loot||0)+' extracted'));
      show(heading('Permanent dyes · equip at the tailor'));
      for(const d of prizes)show(row(d.name,d.goal,h('b',{style:'border-left:12px solid '+d.colour+';padding-left:8px'},p.wardrobe.owned.includes(d.id)?'Earned':'Locked')));
      show(fold('Weapon mastery · '+Object.keys(log.kills).length+' weapons',Object.entries(log.kills).sort((a,b)=>b[1]-a[1]).map(([id,n])=>row(name(id),n+' kills'))),
        fold('Districts extracted · '+log.maps.length+' / '+mapIds().length,mapIds().map(id=>row(district(id),log.maps.includes(id)?'Complete':'Viper extraction needed'))),
        heading('Boss trophies · '+(p.bosses?.length||0)+' / '+Object.keys(BOSSES).length));
      for(const [id,title] of Object.entries(BOSSES))show(row(title,district(bossLocation(id,time)),h('b',{},p.bosses?.includes(id)?'★ Claimed':'Open')));
    }
    if(tab==='Catalog'){
      const seen=new Set(log.seen);
      show(heading('Field catalog · '+seen.size+' / '+catalog.length+' collected'));
      search(catalog,id=>{
        const d=itemDef(id);
        return row((seen.has(id)?'✓ ':'')+name(id),d.type+' · '+d.w+'×'+d.h+' · '+mk(d.price)+' base · '+mk(d.price/(d.w*d.h))+' per slot',
          btn('Wishlist',()=>{ui('paper');tab='Stash';review=false;query='';chosen=id;draw();}));
      });
    }
    body.scrollTop=top;
  }
  draw();
  root.dispose=()=>roster.dispose();
  root.refreshTeam=()=>{if(tab==='Team')draw(true);};
  return root;
}
