import { BOSSES } from '../shared/data/threat.js';
import { circuit,postRun,postStatus,routes } from '../shared/data/postmaster.js';
import { classOf } from '../shared/data/training.js';
import { campaign,chapter } from '../shared/data/line.js';
import { payDispatch } from './courier.js';
import { makeItem,itemDef } from '../shared/items/registry.js';

const DAY=86400000;
const daily=[
  ['medicine','Stock the clinic','Extract with three medical items found in raid',3,11000,310],
  ['survey','District survey','Visit three different areas in one successful raid',3,12500,350],
  ['salvage','Salvage run','Extract with 45,000 mk of new finds across raids',45000,13000,380]
];
const weekly=[
  ['survive','Long haul','Survive eight raids lasting at least two minutes',8,42000,1400],
  ['specialist','Six shooter','Get five kills with revolvers',5,29500,900],
  ['light','Travel light','Extract after two minutes without wearing body armour at any point',1,17000,500],
  ['team','Shared freight','Extract after your squad collects 250,000 mk in one raid',250000,37000,950],
  ['rescue','Lifeline','Revive a teammate and reach extraction with them alive',1,24000,700]
];
export function board(p,now=Date.now()) {
  const day=Math.floor(now/DAY),week=Math.floor((day+3)/7);
  return [daily[day%3],daily[(day+1)%3],...weekly].map(([id,name,text,target,pay,xp],i)=>{
    const dailyJob=i<2, key=(dailyJob?'D'+day:'W'+week)+'/'+id;
    const row=p.contracts?.[id],done=row?.key===key?row.progress:0;
    return {id,name,text,target,pay,xp,key,done,until:(dailyJob?day+1:(week+1)*7-3)*DAY,
      group:dailyJob?'Daily':i>=5?'Squad · weekly':'Weekly'};
  });
}
export function squadReport(player) {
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
  if(player.role==='scav')return;
  const gains={
    medicine:out?s.loot.reduce((n,l)=>n+(itemDef(l.id).type==='med'?l.n:0),0):0,
    survey:out?s.zones.length:0,salvage:out?s.looted:0,
    survive:Number(out&&r.seconds>=120),
    specialist:s.kills.filter(k=>k.weapon?.startsWith('revolver-')).length,
    light:Number(out&&r.seconds>=120&&player.lightRun&&!player.inv.equip.body),
    team:out&&team.length>1&&player.contributed?player.teamHaul||0:0,
    rescue:Number(out&&[...player.rescued||[]].some(mate=>mate.outcome==='extracted'||
      (!mate.over&&mate.actor.alive&&!mate.actor.health.down&&mate.actor.z===player.actor.z&&
       Math.hypot(mate.actor.x-player.actor.x,mate.actor.y-player.actor.y)<8)))
  };
  r.bounties=[];
  payDispatch(p,player,r);
  if(out){settleLine(p,r);settlePost(p,r);}
  for(const job of board(p,now)) {
    if(job.done>=job.target||!gains[job.id])continue;
    const best=['survey','team'].includes(job.id);
    const progress=Math.min(job.target,best?Math.max(job.done,gains[job.id]):job.done+gains[job.id]);
    (p.contracts||={})[job.id]={key:job.key,progress};
    if(progress===job.target){
      p.money+=job.pay;s.xp+=job.xp;
      r.bounties.push({name:job.name,pay:job.pay,xp:job.xp});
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
