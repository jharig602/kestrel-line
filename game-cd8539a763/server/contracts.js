import { BOSSES } from '../shared/data/threat.js';
import { circuit,postRun,postStatus,routes } from '../shared/data/postmaster.js';
import { classOf } from '../shared/data/training.js';
import { campaign,chapter } from '../shared/data/line.js';
import { payDispatch } from './courier.js';
import { DAILY,WEEKLY,TOGETHER,drawn } from '../shared/data/missions.js';
import { levelAs } from '../shared/data/sides.js';
import { makeItem,itemDef } from '../shared/items/registry.js';

import { firsts,GUNS,strangeJobs } from './strange.js';
import { STRANGE } from '../shared/tuning.js';
import { credit } from '../shared/data/training.js';

const DAY=86400000;
/** What is on this day and this week. One already begun stays until it is over, whatever else is drawn. */
function posted(p,now) {
  const day=Math.floor(now/DAY),week=Math.floor((day+3)/7),level=levelAs(p,'contractor');
  const draw=(list,n,key,turn,seed)=>{
    const fits=m=>level>=(m[7]?.level||0), can=drawn(list,list.length,0,seed+turn).filter(fits);
    const picks=drawn(list,n,turn,seed).filter(fits);
    for(const m of can)if(picks.length<n&&!picks.includes(m))picks.push(m);
    for(const m of list)if(!picks.includes(m)&&p.contracts?.[m[0]]?.key===key+'/'+m[0])picks.push(m);
    return picks.map(m=>({m,key:key+'/'+m[0]}));
  };
  const D='D'+day,W='W'+week,ends=((week+1)*7-3)*DAY;
  const own=strangeJobs(p,day,week);
  const mine=(d,group,until)=>own.filter(j=>j.day===d).map(({m,tag})=>({m,key:(d?D:W)+'/'+m[0]+'/'+tag,group,until}));
  return [...mine(true,'Daily',(day+1)*DAY),...mine(false,'Weekly',ends),...draw(DAILY,3,D,day,217).map(j=>({...j,group:'Daily',until:(day+1)*DAY})),
    ...draw(WEEKLY,4,W,week,8129).map(j=>({...j,group:'Weekly',until:ends})),
    ...TOGETHER.map(m=>({m,key:W+'/'+m[0],group:'Squad · weekly',until:ends}))];
}
export function board(p,now=Date.now()) {
  return posted(p,now).map(({m:[id,name,text,target,pay,xp],key,group,until})=>{
    const row=p.contracts?.[id];
    return {id,name,text,target,pay,xp,key,done:row?.key===key?row.progress:0,until,group};
  });
}
/** Events that would do for a mission they have not finished. There is one out there for whoever wants it. */
export function missionEvents(p,now=Date.now()) {
  return posted(p,now).filter(({m,key})=>m[7]?.events&&!(p.contracts?.[m[0]]?.key===key&&p.contracts[m[0]].progress>=m[3])).map(({m})=>m[7].events);
}
export function squadReport(player) {
  if(player.transferTeam)return player.transferTeam;
  if(!player.squad)return [];
  const raid=player.raidRef;
  // A quicker teammate can already be back in the lobby. Keep only a public
  // score line, never a reference to a guest's save or connection.
  const scores=new Map(raid.resultsByTeam?.get(player.squad));
  for(const q of raid.players.values())if(q.squad===player.squad){
    scores.set(q.actor.id,{name:q.name,kills:q.stats.kills.length,lifts:q.stats.lifts||0,
      assists:q.stats.assists||0,damage:Math.round(q.stats.damage),loot:q.stats.looted||0,
      state:q.outcome||'In raid'});
  }
  return [...scores.values()];
}
export function departing(raid,player) {
  if(!player.squad)return;
  const results=raid.resultsByTeam||=new Map();
  const scores=results.get(player.squad)||new Map();
  const s=player.stats;
  scores.set(player.actor.id,{name:player.name,kills:s.kills.length,lifts:s.lifts||0,
    assists:s.assists||0,damage:Math.round(s.damage),loot:s.looted||0,state:player.outcome});
  results.set(player.squad,scores);
  if(player.outcome!=='extracted')return;
  const team=[...raid.players.values()].filter(q=>q.squad===player.squad);
  const total=[...scores.values()].filter(q=>q.state==='extracted').reduce((n,q)=>n+q.loot,0)
    +team.reduce((n,q)=>n+(q.over?0:q.stats.looted),0);
  for(const q of team)if(q.contributed)q.teamHaul=Math.max(q.teamHaul||0,total);
}
export function settleContracts(p,player,r,now=Date.now()) {
  // Both roles keep honor credit even after a failed extraction.
  if(player.bossCredit)p.bosses=Object.keys(BOSSES).filter(id=>p.bosses?.includes(id)||player.bossCredit.has(id));
  if(player.guardCredit)p.stats.guards=(p.stats.guards||0)+player.guardCredit;
  const s=r.stats,out=r.how==='extracted',team=r.team=squadReport(player);
  if(s.repairs)p.stats.gridRestarts=(p.stats.gridRestarts||0)+s.repairs;
  if(team.length>1){
    if(out&&s.coveredExit)p.stats.coveredExits=(p.stats.coveredExits||0)+1;
    if(out&&s.lifts)p.stats.rescueRuns=(p.stats.rescueRuns||0)+1;
    const t=p.crewStats||={raids:0,escapes:0,assists:0,lifts:0};
    t.raids++;t.escapes+=Number(out);t.assists+=s.assists||0;t.lifts+=s.lifts||0;
    if(!t.firstRescue&&s.lifts&&out){t.firstRescue=true;r.badge='Lifeline · First successful rescue';}
    if(!t.firstAssist&&s.assists){t.firstAssist=true;r.badge=[r.badge,'Crossfire · First assist'].filter(Boolean).join(' / ');}
  }
  r.bounties=[];
  for(const id of firsts(p,s.kills)){
    const [pay,xp]=STRANGE.FIRST;
    p.money+=pay;s.xp+=xp;r.bounties.push({name:'First with the '+itemDef(id).name+' · '+Object.keys(p.firsts).length+' of '+GUNS.length+' guns',pay,xp});
  }
  if(player.role==='scav')return;
  payDispatch(p,player,r);
  if(out){settleLine(p,r);settlePost(p,r);}
  for(const {m:[id,name,,target,pay,xp,worth,how={}],key} of posted(p,now)) {
    const row=p.contracts?.[id],on=row?.key===key,done=on?row.progress:0;
    if(done>=target)continue;
    const got=worth({s,out,r,player});
    let progress,seen;
    if(how.set){seen=[...new Set([...(on&&row.seen||[]),...got])];progress=seen.length;}
    else progress=how.best?Math.max(done,got):how.lose&&!got?0:done+got;
    progress=Math.min(target,progress);
    if(progress===done)continue;
    (p.contracts||={})[id]={key,progress,...(seen?{seen}:{})};
    if(progress===target){
      p.money+=pay;s.xp+=xp;
      if(how.learn)credit(p.skills,how.learn);
      r.bounties.push({name,pay,xp});
    }
  }
}

function settleLine(p,r){
  const n=chapter(p),s=r.stats;
  if(!campaign[n])return;
  const passed=[s.opened>=4,s.zones.length>=5,s.damage>=180,s.fieldEvent,
    new Set(s.kills.map(k=>k.weapon).filter(classOf)).size>=2,
    s.looted>=75000&&r.seconds>=180];
  if(!passed[n])return;
  const [title,,pay,xp,id,upgrade]=campaign[n];
  (p.stations||={}).dispatch=n+1;
  p.money+=pay;s.xp+=xp;
  (p.returns||=[]).push({at:0,from:'Open Season',items:[makeItem(id,{fir:false})]});
  const name='Open Season · '+title+' · '+itemDef(id).name+' in Mail'+(upgrade?' · '+upgrade:'');
  r.bounties.push({name,pay,xp});
}

function settlePost(p,r) {
  const run=postRun(p,r.map);
  if(!run || !postStatus(run,r.stats).ready)return;
  const c=p.postmaster=circuit(p);
  c.cleared.push(r.map);
  const paid=(name,pay,xp)=>{
    p.money+=pay;r.stats.xp+=xp;r.bounties.push({name,pay,xp});
  };
  paid('Postmaster · Circuit '+run.round+' · '+c.cleared.length+'/'+routes.length,run.pay,run.xp);
  if(c.cleared.length===routes.length){
    c.cleared=[];c.rounds++;
    const gifts=['rifle-breakwater','rig-quartermaster','helm-breaker','med-satchel'];
    const id=gifts[(c.rounds-1)%gifts.length];
    (p.returns||=[]).push({at:0,from:'Postmaster',items:[makeItem(id,{fir:false})]});
    paid('Circuit complete · '+itemDef(id).name+' in Mail',100000,2500);
  }
}
