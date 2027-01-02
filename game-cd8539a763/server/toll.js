import { makeRng } from '../shared/core/rng.js';
import { navFor,indexOf,clearWalk } from '../shared/world/nav.js';
import { everyItem,carriedValue,takeItem,stow } from '../shared/items/inventory.js';
import { itemDef,valueOf } from '../shared/items/registry.js';
import { BTN } from '../shared/sim/commands.js';
import { S2C } from '../shared/net/protocol.js';
import { canTouch } from '../shared/sim/vision.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const group=p=>p.side||p.profileId;
const active=(t,raid)=>!!t&&raid.bots.some(b=>t.guards.has(b.actor.id)&&b.actor.alive&&!b.actor.health.down);
const distance=(t,a)=>(a.z||0)===0?gap(t,a):Infinity;
const toward=(t,a)=>Math.abs(Math.atan2(Math.sin(a.aim-Math.atan2(t.y-a.y,t.x-a.x)),Math.cos(a.aim-Math.atan2(t.y-a.y,t.x-a.x))))<1;
export const tollPrice=p=>Math.round(Math.max(2000,Math.min(20000,carriedValue(p.inv,true)*.05)));
const free=p=>p.role==='scav'&&(!p.inv.bag||[...everyItem({loot:p.inv.bag})].reduce((sum,it)=>sum+valueOf(it),0)<=40000);
export function tollSite(map,seed,protectedAt=()=>false) {
  if(['tram','tunnels'].includes(map.id))return null;
  const roads=map.land?.lines?.filter(l=>l.kind==='road')||[];
  if(!roads.length)return null;
  const nav=navFor(map),rng=makeRng(seed^0x29c1f7);
  const walk=p=>p.x>=2&&p.y>=2&&p.x<map.w-2&&p.y<map.h-2&&nav.main[indexOf(nav,p.x,p.y,0)];
  const sites=[];
  for(const road of roads)for(let i=1;i<road.points.length;i++){
    const [ax,ay]=road.points[i-1],[bx,by]=road.points[i],len=Math.hypot(bx-ax,by-ay);
    if(len<15)continue;
    const dx=(bx-ax)/len,dy=(by-ay)/len;
    for(let along=8;along<len-7;along+=5){
      const x=ax+dx*along,y=ay+dy*along;
      const pt=(u,v)=>({x:x+dx*u-dy*v,y:y+dy*u+dx*v,z:0});
      const center=pt(0,0),a=pt(-7,0),b=pt(7,0);
      if(!walk(center)||protectedAt(center)||!walk(a)||!walk(b)||!clearWalk(nav,a,b))continue;
      const side=[1,-1].find(s=>{
        const c=pt(-7,7*s),d=pt(7,7*s);
        return walk(c)&&walk(d)&&clearWalk(nav,a,c)&&clearWalk(nav,c,d)&&clearWalk(nav,d,b)&&
          [pt(0,-2.4*s),pt(3,-2.4*s),pt(-2,-5*s),pt(3,-5*s),pt(0,-4.7*s)].every(p=>walk(p)&&!protectedAt(p)&&clearWalk(nav,p,center));
      });
      if(!side)continue;
      const slots=[pt(0,-2.4*side),pt(3,-2.4*side),pt(-2,-5*side),pt(3,-5*side)];
      const near=p=>map.zones.filter(q=>!q.z).map(q=>[q,Math.hypot((q.x0+q.x1)/2-p.x,(q.y0+q.y1)/2-p.y)]).sort((a,b)=>a[1]-b[1])[0]?.[0]?.name;
      sites.push({...center,dx,dy,side,slots,from:near(pt(-18,0)),to:near(pt(18,0))});
    }
  }
  const distinct=sites.filter(q=>q.from&&q.to&&q.from!==q.to);
  return rng.pick(distinct.length?distinct:sites)||null;
}
export function placeToll(raid,protectedAt) {
  const rng=makeRng(raid.seed^0x169267);
  if(!rng.chance(1/6))return;
  const site=tollSite(raid.map,raid.seed,protectedAt);
  if(!site)return;
  const locals=raid.bots.filter(b=>b.kind==='scav'&&!b.employer&&!b.home&&b.actor.alive)
    .sort((a,b)=>gap(a.actor,site)-gap(b.actor,site));
  const guards=locals.slice(0,rng.int(3,4));
  if(guards.length<3)return;
  const squad=raid.nextSquad++,ids=new Set(guards.map(b=>b.actor.id));
  for(const b of raid.bots)if(b.leader&&ids.has(b.leader.actor.id)&&!ids.has(b.actor.id))b.leader=null;
  guards.forEach((b,i)=>{
    const pos=site.slots[i];
    Object.assign(b.actor,pos);b.actor.aim=Math.atan2(site.y-pos.y,site.x-pos.x);
    b.squad=squad;b.leader=i?guards[0]:null;raid.squads.set(b.actor.id,squad);
    b.home={...site,area:{x0:site.x-12,x1:site.x+12,y0:site.y-12,y1:site.y+12,floors:[0]}};
    // Keep their ordinary beat recorded; the assigned post overrides it
    // while the toll is in operation, rather than deleting a supply route.
    b.orders=null;b.path=null;b.goal=null;b.camping=true;
  });
  raid.toll={...site,guards:ids,paid:new Set(),angry:new Set(),goods:[]};
}
export function tollPublic(t) {
  if(!t)return null;
  const {x,y,z,dx,dy,side,from,to}=t;return {x,y,z,dx,dy,side,from,to};
}
function trader(raid,a) {
  const p=raid.drivers.get(a.id);
  return p?.conn?p:p?.employer||null;
}
// Undefined means existing AI relations apply. No other bot teams get a truce.
export function tollRelation(raid,a,b) {
  const t=raid.toll;if(!t)return;
  const guard=t.guards.has(a.id)?a:t.guards.has(b.id)?b:null;
  if(!guard||!active(t,raid))return;
  const other=guard===a?b:a,p=trader(raid,other);
  if(!p)return;
  // A toll never clears a local's existing outlaw status or a guard's.
  if(other.team===guard.team&&(raid.outlaws?.has(other.id)||raid.outlaws?.has(guard.id)))return;
  const key=group(p);
  if(t.angry.has(key))return true;
  if(t.paid.has(key)||free(p))return false;
  if(distance(t,other)<40)return false;
}
function choices(p,price) {
  return [...everyItem({inv:p.inv})].filter(it=>!it.pack?.items.length&&valueOf(it)>=price)
    .map(it=>({uid:it.uid,name:itemDef(it.id).name,worth:Math.round(valueOf(it))})).sort((a,b)=>a.worth-b.worth).slice(0,40);
}
function tell(p,offer) {
  const signature=JSON.stringify(offer);
  if(signature!==p.tollNotice){p.tollNotice=signature;p.conn.send({t:S2C.NOTE,toll:offer});}
}
function anger(t,p){t.angry.add(group(p));t.paid.delete(group(p));tell(p,null);}
export function tollHit(raid,target,attacker){
  const t=raid.toll;if(!t?.guards.has(target.id))return;
  const p=trader(raid,attacker);if(p)anger(t,p);
}
export function tollCommand(raid,p,cmd) {
  const t=raid.toll;if(!active(t,raid)||p.over)return;
  const a=p.actor,d=distance(t,a),k=group(p);
  if(d>40){p.tollSide=null;p.tollDeclined=false;return;}
  const signed=(a.x-t.x)*t.dx+(a.y-t.y)*t.dy,cross=Math.abs((a.x-t.x)*t.dy-(a.y-t.y)*t.dx);
  if(!t.angry.has(k)){
    const paid=t.paid.has(k)||free(p);
    if((d<28&&(cmd.buttons&BTN.FIRE||cmd.buttons&BTN.ADS&&toward(t,a)))||
      (!paid&&d<6&&cmd.buttons&BTN.SPRINT)||
      (!paid&&p.tollSide!=null&&Math.sign(signed)!==p.tollSide&&cross<6))anger(t,p);
    if(d<18&&p.tollSide==null&&Math.abs(signed)>1)p.tollSide=Math.sign(signed);
  }
}
export function tollTick(raid,p) {
  const t=raid.toll;
  if(p.over||!p.actor.alive||!active(t,raid)){if(p.tollNotice&&p.tollNotice!=='null')tell(p,null);return;}
  const d=distance(t,p.actor),k=group(p);
  if(raid.outlaws.has(p.actor.id)||d>15||!canTouch(raid.map,p.actor,t,15)||p.tollDeclined||t.angry.has(k)||t.paid.has(k)||free(p)){if(p.tollNotice&&p.tollNotice!=='null')tell(p,null);return;}
  const price=tollPrice(p);
  tell(p,{price,items:choices(p,price),from:t.from,to:t.to});
}
export function tollAsk(raid,p,m) {
  const t=raid.toll,key=group(p);
  if(!active(t,raid)||raid.outlaws.has(p.actor.id)||distance(t,p.actor)>15||!canTouch(raid.map,p.actor,t,15)||t.angry.has(key)||p.over)return 'No toll offer here';
  if(t.paid.has(key)||free(p))return 'Your squad may pass';
  if(m.do==='leave'){p.tollDeclined=true;tell(p,null);return null;}
  if(p.last?.buttons&(BTN.ADS|BTN.FIRE|BTN.SPRINT))return 'Lower your weapon and stop first';
  const price=tollPrice(p);
  if(m.do==='pay'){
    if(!raid.payToll?.(p,price))return 'Not enough marks';
  }else if(m.do==='item'){
    const item=choices(p,price).find(i=>i.uid===m.uid);
    if(!item)return 'Choose an item worth the toll';
    const moved=takeItem({inv:p.inv},item.uid,true);
    if(!moved)return 'That item is gone';
    const guard=raid.bots.find(b=>t.guards.has(b.actor.id)&&b.actor.alive);
    if(!guard||!stow({inv:guard.actor.inv},moved,['bag','pockets']))t.goods.push(moved);
    raid.refresh?.(p);
  }else return 'Choose how to pass';
  t.paid.add(key);
  for(const q of raid.players.values())if(group(q)===key){tell(q,null);q.conn.send({t:S2C.NOTE,soft:true,text:'Weasel toll paid · Your whole squad may pass'});}
  return null;
}
