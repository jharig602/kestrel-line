// Whoever you hired keeps up with you in a real raid: the real crew, both sides, hurt and shot at like anybody. Roughnecks' own once strolled (0% of the time at a run) because they are locals.
import assert from 'node:assert/strict';
import { S2C, C2S } from '../shared/net/protocol.js'; import { newProfile, useStore, saveProfile, mend } from '../server/profiles.js'; import { hello, ask } from '../server/session.js'; import { tickRaid, acceptCommands } from '../server/raid.js';
import { navFor, randomPoint, findPath } from '../server/ai/nav.js'; import { BTN } from '../shared/sim/commands.js'; import { makeItem } from '../shared/items/registry.js';
const files=new Map(); useStore({read:(k)=>files.get(k)??null,write:(k,v)=>files.set(k,v),has:(k)=>files.has(k),list:()=>[...files.keys()]});
const g=(q,r)=>Math.hypot(q.x-r.x,q.y-r.y); for (const role of process.argv[2] ? [process.argv[2]] : ['pmc','scav']) { const style=process.argv[3]||'bursts', why={}; let dn=0,fast=0,runs=0,D=[],n=0,deaths=0;
for (const map of ['checkpoint']) for (let s=1;s<9;s++){
 const p=newProfile('w'+map+s+role+style); p.stations.crew=3; p.xp=60000; p.stats.raids=9; mend(p); saveProfile(p); const sent=[],c={id:s+map,rtt:0,close(){},send(m){sent.push(m);}}; hello(c,{token:p.id});
 ask(c,{op:'deploy',map,role,i:1}); if(!c.raid){console.log(map,sent.findLast(m=>m.err)?.err);continue;} const raid=c.raid,me=raid.players.get(c.id),a=me.actor,hires=raid.bots.filter(b=>b.employer===me); n+=hires.length; a.untouchable=true;
 const nav=navFor(raid.map); let path=null,i=0,seq=0,off=0;
 for(let k=0;k<30*90&&a.alive;k++){
  a.health.down=null;for(const w of Object.values(a.health.parts))Object.assign(w,{hp:w.max,bleed:0,fractured:false,blacked:false});
  if(!path||i>=path.length){const q=randomPoint(nav,raid.rng,{near:a,range:70});path=q&&q.z===a.z?findPath(nav,a,q):null;i=0;if(path?.some(q=>q.z!==a.z))path=null;}
  let mx=0,my=0;const q=path?.[i],ph=k%600,go=style==='always'||ph<330; if(q&&go){if(g(q,a)<.5)i++;else{mx=(q.x-a.x)/g(q,a);my=(q.y-a.y)/g(q,a);}}
  acceptCommands(raid,c,[{seq:++seq,mx,my,aim:mx||my?Math.atan2(my,mx):a.aim,buttons:mx||my?BTN.SPRINT:0}]);tickRaid(raid);
  if(k<60||!(a.sprinting||a.jogging))continue;
  for(const b of hires){const m=b.actor;if(!m.alive)continue;if(m.health.down){dn++;continue;}const d=m.z===a.z?g(a,m):50;fast++;D.push(d);if(m.sprinting||m.jogging)runs++;else{const w=(m.winded?'winded':m.noSprint?'noSprint':b.target?'target':b.state)+(d<3?' near':d<6?' mid':d<50?' far':' otherfloor')+(b.path?'':' nopath')+(b.softly?' softly':'')+(m.noSprint?' '+b.state+' '+Object.entries(m.health.parts).filter(([k,w])=>/Leg|Thigh|Calf|Foot|Quad/i.test(k)&&(w.fractured||w.hp<=0||w.blacked)).map(([k,w])=>(w.fractured?'F':'')+(w.hp<=0||w.blacked?'0':'')).join('')+(b.meds??''):'');why[w]=(why[w]||0)+1;}}
 } deaths+=hires.filter(b=>!b.actor.alive).length; }
D.sort((x,y)=>x-y);console.log(role,style,'| hires',n,'dead',deaths,'down',dn,'| running',(100*runs/fast).toFixed(0)+'% | mid',D[D.length>>1]?.toFixed(1),'m 75%',D[Math.floor(D.length*.75)]?.toFixed(1),'90%',D[Math.floor(D.length*.9)]?.toFixed(1),JSON.stringify(Object.fromEntries(Object.entries(why).sort((x,y)=>y[1]-x[1]).slice(0,12).map(([k,n])=>[k,(100*n/fast).toFixed(0)]))));
assert(n>=5&&fast>3000);assert(runs/fast>.62,`${role}: running with you ${(100*runs/fast).toFixed(0)}% of the time`);assert(D[D.length>>1]<6.5,'and near you'); }
process.exit(0);
