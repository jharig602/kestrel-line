// A section owns a route. The ordinary combat, hearing and extraction code
// still owns each member. No player coordinates are used to plan a route.
import { makeRng } from '../../shared/core/rng.js';
import { RAID } from '../../shared/tuning.js';
import { extraSections } from '../../shared/data/threat.js';
import { SURFACES } from '../../shared/world/floors.js';
import { navFor, indexOf, pointOf, randomPoint, clearWalk, snap } from './nav.js';
import { lineOfSight } from '../../shared/sim/grid.js';
import { another, nextStop, seenTo, setOff } from './orders.js';
import { ORDERS } from '../../shared/tuning.js';
import { atHalt, behind, holdHere, leaveTrail, stopHere, sweeping } from './halts.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const types=['road','recon','military'];
const alive=b=>b.actor.alive&&!b.actor.health.down&&!b.gone;
const cache=new WeakMap();

export function roster(map,seed,budget){
  const rng=makeRng(seed^0x6d5a13);
  const extra=extraSections(map);
  const area=map.core?.contour?.area??(map.core?map.core.w*map.core.h:map.contour?.area??map.w*map.h);
  // A custom map with a small roster still needs three independent route leaders.
  const base=budget-4*extra;
  const regular=base<6?0:area>=30000&&base>=9?2:1;
  const count=regular+extra;
  const roles=rng.shuffle([...types]);
  // Sniper teams are rare, rotate the slot and never add a second one.
  const sniper=map.light!=='dark'&&rng.chance(Math.min(.35,.13*count))?rng.int(0,count-1):-1;
  const plans=[];
  let left=base;
  for(let i=0;i<count;i++){
    const role=i===sniper?'sniper':roles[i%3];
    const cap=Math.min(role==='sniper'?3:5,left-3*(regular-i-1)-3);
    const size=i>=regular?4:rng.int(3,cap);
    if(i<regular)left-=size;
    plans.push({role,size,outer:i>=regular});
  }
  return plans;
}

// Cache lane samples once per compiled district. Expanded maps expose their
// actual road polylines. On older maps use contiguous paving or a trail.
function lanes(map,nav){
  if(cache.has(map))return cache.get(map);
  const result=[];
  function add(points){
    if(points.length>=3)result.push(points);
  }
  function trace(vertices){
    let row=[];
    for(let k=1;k<vertices.length;k++){
      const [x,y]=vertices[k-1],[u,v]=vertices[k],n=Math.ceil(Math.hypot(u-x,v-y)/10);
      for(let j=k===1?0:1;j<=n;j++){
        const i=snap(nav,x+(u-x)*j/n,y+(v-y)*j/n,0,3);
        if(i<0){add(row);row=[];continue;}
        const p=pointOf(nav,i);
        if(!row.length||gap(p,row.at(-1))>2)row.push(p);
      }
    }
    add(row);
  }
  for(const path of map.land?.roads||[])trace(path);
  const w=map.core?.w||map.w,h=map.core?.h||map.h,road=SURFACES.indexOf('road');
  const y0=map.core?.y0||0;
  const ground=map.floors[0].surface;
  const prior=result.length;
  for(const vertical of [false,true]){
    for(let a=1;a<(vertical?w:h)-1;a++){
      const end=vertical?h:w;
      let start=-1;
      for(let b=1;b<end;b++){
        const i=vertical?(b+y0)*map.w+a:(a+y0)*map.w+b;
        if(b<end-1&&nav.main[i]&&ground[i]===road){if(start<0)start=b;continue;}
        if(start>=0&&b-start>=18)trace(vertical?[[a,start+y0],[a,b-1+y0]]:[[start,a+y0],[b-1,a+y0]]);
        start=-1;
      }
    }
  }
  if(result.length===prior)for(const [, ...points] of (map.core||map).contour?.runs||[]){
    trace(y0?points.map(([x,y])=>[y,map.h-1-x]):points);
  }
  cache.set(map,result);
  return result;
}

function approach(map,nav,rng,origin,radius){
  const a=rng.range(0,Math.PI*2);
  const x=origin.x+Math.cos(a)*radius,y=origin.y+Math.sin(a)*radius;
  if(x<3||y<3||x>=map.w-3||y>=map.h-3)return;
  const i=snap(nav,x,y,0,3);
  if(i>=0&&i<nav.n)return pointOf(nav,i);
}

// Reject an entire starting formation if it touches a reserved insertion,
// a different squad or a wall. This happens before any players are placed.
export function muster(raid,plan,rng,nearEntry){
  const {map}=raid,nav=navFor(map),core=map.core||map;
  const y0=core.y0||0;
  const outer=p=>!map.core?plan.outer:p.x>=core.w||p.y<y0||p.y>=y0+core.h;
  const free=p=>!nearEntry(raid,p)&&!raid.bots.some(b=>gap(b.actor,p)<(b.kind==='scav'?7:RAID.SQUAD_APART));
  const lane=plan.role==='road'?lanes(map,nav).filter(path=>path.some(p=>outer(p)===plan.outer)):[];
  const towns=plan.outer?map.land?.towns:map.zones.filter(q=>!q.z&&q.name&&(!map.core||!outer({x:q.x0,y:q.y0})));
  let best=null;
  for(let k=0;k<100;k++){
    let p;
    if(lane.length&&k<65)p=rng.pick(rng.pick(lane));
    else if(towns?.length&&k<65){
      const q=rng.pick(towns);
      p=approach(map,nav,rng,{x:q.x??(q.x0+q.x1)/2,y:q.y??(q.y0+q.y1)/2},rng.range(16,plan.outer?55:31));
    }else if(!plan.outer)p=randomPoint(nav,rng,{zone:{x0:1,x1:core.w-2,y0:y0+1,y1:y0+core.h-2}});
    else p=randomPoint(nav,rng);
    if(!p||p.z||outer(p)!==plan.outer||!free(p))continue;
    const room=Math.min(...raid.bots.map(b=>gap(b.actor,p)));
    if(best&&room<=best.room)continue;
    const places=[p];
    for(let j=0;j<32&&places.length<plan.size;j++){
      const q=approach(map,nav,rng,p,rng.range(1.6,4.8));
      if(q&&outer(q)===plan.outer&&places.every(s=>gap(s,q)>=1.5)&&free(q)&&clearWalk(nav,p,q))places.push(q);
    }
    if(places.length!==plan.size)continue;
    best={places,room};
    if(room>=(plan.outer?Math.min(170,Math.sqrt(map.w*map.h)/6):30))break;
  }
  return best?.places;
}

function circuit(map,nav,rng,origin,plan){
  const byDistance=(a,b)=>gap(origin,a)-gap(origin,b);
  const reach=Math.max(30,Math.min(180,Math.sqrt(map.w*map.h)*.17));
  if(plan.role==='road'){
    let path,at,dist=Infinity;
    for(const row of lanes(map,nav))for(let j=0;j<row.length;j++){
      const d=gap(origin,row[j]);
      if(d<dist){dist=d;path=row;at=j;}
    }
    if(path){
      const steps=Math.ceil(reach/10);
      const run=path.slice(Math.max(0,at-steps),at+steps+1);
      if(run.length>=3)return run;
    }
  }
  const points=[];
  const sites=map.zones.filter(q=>q.name&&!q.z).map(q=>({x:(q.x0+q.x1+1)/2,y:(q.y0+q.y1+1)/2,z:0})).sort(byDistance);
  for(const q of sites){
    if(gap(origin,q)>reach*2.5)break;
    const p=randomPoint(nav,rng,{near:q,range:plan.role==='military'?8:20});
    if(p&&gap(origin,p)>10&&points.every(t=>gap(p,t)>14))points.push(p);
    if(points.length===4)break;
  }
  for(let i=0;i<50&&points.length<4;i++){
    const p=approach(map,nav,rng,origin,rng.range(.45,1.1)*reach);
    if(p&&points.every(t=>gap(p,t)>14))points.push(p);
  }
  return points;
}

// Scout cover overlooking the route. Only a real clear sight line counts.
function lookout(map,nav,rng,watch){
  let best=null,score=-1;
  for(let i=0;i<32;i++){
    const p=approach(map,nav,rng,watch,rng.range(9,23));
    if(!p||!lineOfSight(map.floors[0].walls,p.x,p.y,watch.x,watch.y))continue;
    const s=gap(p,watch)+(nav.tight[indexOf(nav,p.x,p.y,0)]?16:0);
    if(s>score){score=s;best={...p,watch};}
  }
  return best||watch;
}

export function organize(raid,plan,members,rng){
  const {map}=raid,nav=navFor(map),origin=members[0].actor;
  let route=circuit(map,nav,rng,origin,plan);
  if(plan.role==='sniper'||plan.role==='recon')route=route.map(p=>lookout(map,nav,rng,p));
  if(route.length<2)route=raid.runs[0].slice();
  const team={role:plan.role,outer:plan.outer,route,members,leader:members[0],index:0,dir:1,visits:0};
  team.index=route.reduce((n,p,i)=>gap(origin,p)<gap(origin,route[n])?i:n,0);
  for(const b of members)b.section=team;
  return team;
}

export function regroup(team){
  if(!alive(team.leader)){
    const next=team.members.find(alive);
    if(!next)return;
    team.leader=next;
    for(const b of team.members)if(alive(b))b.leader=b===next?null:next;
  }
}

// How far along their path the leader is. Not `step`: that is the furthest
// bit they can walk straight to, and a team that kept pace with it was 30 m in front.
function along(lead){
  const p=lead.path,a=lead.actor;let at=lead.step,d=Infinity;
  for(let i=Math.min(lead.step,p.length-1);i>=0&&i>lead.step-40;i--){
    if(p[i].z!==a.z)continue;
    const g=gap(p[i],a);
    if(g<d){d=g;at=i;}
  }
  return at;
}

// No room to walk abreast: one behind the other, down the way the leader went.
function file(team,i,nav){
  const lead=team.leader,room=Math.round(2.4*(i+1));
  // On the move, their place in the line a few steps from now. Aiming for where it is, the line falls apart.
  const p=lead.path?lead.path[Math.min(lead.path.length-1,along(lead)+14)-room]||behind(team,room):behind(team,room);
  return p&&p.z===team.leader.actor.z&&nav.main[indexOf(nav,p.x,p.y,p.z)]?p:null;
}

// Whoever is in front looks back. Somebody a long way behind is waited for,
// but not for ever, and not if they have stopped for a reason of their own.
export function waitsForThem(b,t){
  const team=b.section;
  if(team.leader!==b||b.state!=='walk')return false;
  if(t>=(team.lookBack||0)){
    team.lookBack=t+.5;
    const late=team.members.some(m=>m!==b&&alive(m)&&m.state==='walk'&&m.path&&gap(m.actor,b.actor)>(team.waiting?RAID.CLOSED_UP:RAID.STRAGGLING));
    if(!late){team.waiting=0;team.patience=0;}
    else if(!team.waiting&&t>=(team.patience||0))team.waiting=t;
    else if(team.waiting&&t-team.waiting>RAID.WAITS_FOR){team.waiting=0;team.patience=t+15;}
  }
  return !!team.waiting;
}

function advance(team){
  if(team.index+team.dir<0||team.index+team.dir>=team.route.length)team.dir*=-1;
  team.index+=team.dir;
}

// Orders resume only between combat decisions. Followers take separate
// positions off the leader's track and close up through narrow passages.
export function followRoute(raid,b,t,go,arrivals){
  const team=b.section,lead=team.leader,a=b.actor,l=lead.actor;
  const nav=navFor(raid.map),role=team.role;
  leaveTrail(team);
  if(sweeping(team,t)&&a.z===team.sweep.z&&gap(a,team.sweep)<30)return void atHalt(raid,b,t,go,arrivals);
  if(b!==lead){
    const i=team.members.filter(m=>m!==lead).indexOf(b);
    const at=lead.path?along(lead):0;
    // A stationary leader scanning or rummaging shouldn't rotate the formation.
    // Keep the approach direction until the lead moves, changes floors or falls.
    if(lead.path)team.haltFacing=null;
    else if(!team.haltFacing||team.haltFacing.id!==l.id||team.haltFacing.z!==l.z||gap(team.haltFacing,l)>1.2){
      team.haltFacing={id:l.id,x:l.x,y:l.y,z:l.z,aim:l.aim};
    }
    const angle=lead.path?bearing(l,lead.path[Math.min(at+4,lead.path.length-1)]):team.haltFacing.aim;
    // On the move they head for where their place is about to be. Heading for where it is, they stopped at every step.
    const on=lead.path?lead.path.slice(at,at+14).filter(q=>q.z===l.z).at(-1)||l:l;
    const side=(i%2?1:-1)*(role==='recon'?4:role==='road'?1.4:2.6);
    const back=2.6+Math.floor(i/2)*3;
    const x=on.x-back*Math.cos(angle)-side*Math.sin(angle),y=on.y-back*Math.sin(angle)+side*Math.cos(angle);
    const cell=snap(nav,x,y,l.z,2);
    const dest=cell>=0?pointOf(nav,cell):l;
    const goal=gap(dest,l)<16&&clearWalk(nav,on,dest)?dest:file(team,i,nav)||{x:on.x,y:on.y,z:l.z};
    const posted=!lead.path&&a.z===l.z&&gap(a,l)<Math.hypot(side,back)+1.5&&clearWalk(nav,a,l)&&
      !team.members.some(m=>m!==b&&alive(m)&&m.actor.z===a.z&&gap(m.actor,a)<1.6);
    if(!posted&&(a.z!==l.z||gap(a,goal)>(lead.path?1:2.2))&&!arrivals(raid,b,goal)&&go(raid,b,goal,'walk'))return;
    b.look=angle+(i===team.members.length-2?Math.PI:Math.sign(side)*1.3);
    b.until=t+(lead.path?.15:.65);
    return;
  }
  // Briefly let the rear catch up after corners. A firefight or stuck
  // follower cannot hold the rest of the team in place indefinitely.
  if(team.visits&&t<(team.regroupUntil||0)&&team.members.some(m=>alive(m)&&gap(m.actor,a)>12)){
    b.until=t+.6;
    return;
  }
  // The job first, then the round. Somewhere people are only just coming in can wait.
  team.orders=another(raid,b,team.orders,'contractor');
  let job=nextStop(team.orders,t);
  if(job&&arrivals(raid,b,job)){team.orders.later=t+40;job=null;}
  if(job){
    if(a.z!==job.z||gap(a,job)>1.8){
      setOff(team.orders);
      if(go(raid,b,job,'walk'))return;
      if(!team.orders.done)team.orders.later=t+20;
    }else{
      seenTo(team.orders);team.visits++;
      if(job.does==='search'&&stopHere(raid,team,t,true))return void atHalt(raid,b,t,go,arrivals);
      holdHere(raid,team,t,raid.rng.range(...ORDERS.HOLD));
      return void atHalt(raid,b,t,go,arrivals);
    }
  }
  const dest=team.route[team.index];
  if(arrivals(raid,b,dest)){advance(team);b.until=t+1;return;}
  if(a.z!==dest.z||gap(a,dest)>1.8){
    if(!go(raid,b,dest,'walk')){advance(team);b.until=t+1;}
    return;
  }
  team.visits++;
  if(stopHere(raid,team,t)){advance(team);return void atHalt(raid,b,t,go,arrivals);}
  advance(team);
  const watch=dest.watch||team.route[team.index];
  b.look=bearing(a,watch);
  const pause=role==='sniper'?raid.rng.range(15,27):role==='recon'?raid.rng.range(4,8):
    role==='military'?raid.rng.range(2,5):.65;
  b.glanceAt=b.until=t+pause;
  team.regroupUntil=b.until+3;
  if(role==='sniper'||role==='recon')b.crouch=true;
}
