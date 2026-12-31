// Whoever you hired runs when you run and stays with you, and does not run when you walk beside them.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, acceptCommands, hire } from '../server/raid.js'; import { navFor, randomPoint, findPath } from '../server/ai/nav.js'; import { newProfile } from '../server/profiles.js'; import { BTN } from '../shared/sim/commands.js';
const l=console.log, from=1; console.log=()=>{}; for(const how of ['run','walk']){ const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y); const why={}; let T=0,S=0,far=0,D=[],worst=0,speed=0,mine=0,win=0,youS=0,kg=[],mv=0;
for(let s=+from;s<+from+8;s++){ const raid=createRaid(['checkpoint','freight','relay'][s%3],s*31,{populate:false,startMinute:720,startDay:172}); const c={id:1,rtt:0,send(){},close(){}},p=joinRaid(raid,c,'you',{inv:newProfile('x').inv}),a=p.actor,b=hire(raid,p,{level:6}); if(!b)continue; const nav=navFor(raid.map); let path=null,i=0,seq=0; kg.push(b.kg||0);
 for(let k=0;k<30*70;k++){ if(!path||i>=path.length){ const q=randomPoint(nav,raid.rng,{near:a,range:60}); path=q&&q.z===a.z?findPath(nav,a,q):null; i=0; if(path?.some(q=>q.z!==a.z))path=null; } let mx=0,my=0; const q=path?.[i]; if(q){ if(gap(q,a)<.5)i++; else{mx=(q.x-a.x)/gap(q,a);my=(q.y-a.y)/gap(q,a);} }
  const run=how==='run'&&k>90; acceptCommands(raid,c,[{seq:++seq,mx,my,aim:Math.atan2(my,mx),buttons:run?BTN.SPRINT:0}]); tickRaid(raid);
  if(k>120&&b.actor.alive&&a.z===b.actor.z){ const d=gap(a,b.actor); T++; D.push(d); if(d>10)far++; worst=Math.max(worst,d); if(a.sprinting){if(d>3&&!b.actor.sprinting){const w=b.actor.winded?'winded':b.actor.noSprint?'noSprint':!b.path?'no path '+b.state:b.target?'target':b.state!=='walk'?b.state:!b.chasing?'not chasing':'turning/other';why[w]=(why[w]||0)+1;}youS++; if(b.actor.sprinting)S++;} if(how==='walk'&&b.actor.sprinting&&d<4)win++; speed+=Math.hypot(b.actor.vx,b.actor.vy); mine+=Math.hypot(a.vx,a.vy);} } }
D.sort((x,y)=>x-y); const mid=D[D.length>>1], late=far/T;
 if(how==='run'){ assert(youS>3000,'you did run'); assert(S/youS>.8,`running with you ${(100*S/youS).toFixed(0)}% of the time`); assert(mid<6.5&&late<.12,`with you: ${mid.toFixed(1)} m, over ten metres ${(100*late).toFixed(0)}%`); }
 else { assert(mid<6,'close by at a walk'); assert(win/T<.02,'nobody runs circles round you'); }
 l(`${how}: ${mid.toFixed(1)} m behind, over ten metres away ${(100*late).toFixed(0)}% of the time${how==='run'?`, running for ${(100*S/youS).toFixed(0)}% of your run`:''}.`); }
// In a raid with people in it, you in bursts, and sideways: they leave whoever they are shooting at and come too.
{ let away = 0, all = 0, jogs = 0, jogged = 0;
  for (const [map, off] of [['mill', 0], ['blackpine', 0], ['quarry', 0], ['checkpoint', 1.2]]) for (let s = 1; s < (off ? 25 : 9); s++) { // sideways three times as many: with eight, whose fights they stop for decides it
    const raid = createRaid(map, s * 37, { populate: true, startMinute: 720, startDay: 172 }), c = { id: 1, rtt: 0, send() {}, close() {} }, p = joinRaid(raid, c, 'you', { inv: newProfile('x').inv }), a = p.actor, b = hire(raid, p, { level: 14 }); if (!b) continue;
    const nav = navFor(raid.map), g = (q, r) => Math.hypot(q.x - r.x, q.y - r.y); let path = null, i = 0, seq = 0;
    for (let k = 0; k < 30 * 90 && a.alive && b.actor.alive; k++) {
      for (const o of [a, b.actor]) { o.health.down = null; for (const w of Object.values(o.health.parts)) Object.assign(w, { hp: w.max, bleed: 0, fractured: false, blacked: false }); }
      if (!path || i >= path.length) { const q = randomPoint(nav, raid.rng, { near: a, range: 60 }); path = q && q.z === a.z ? findPath(nav, a, q) : null; i = 0; if (path?.some((q) => q.z !== a.z)) path = null; }
      let mx = 0, my = 0; const q = path?.[i]; if (q) { if (g(q, a) < 0.5) i++; else { mx = (q.x - a.x) / g(q, a); my = (q.y - a.y) / g(q, a); } }
      acceptCommands(raid, c, [{ seq: ++seq, mx, my, aim: Math.atan2(my, mx) + off, buttons: k > 90 && k % 240 < 180 ? BTN.SPRINT : 0 }]); tickRaid(raid);
      if (k < 150 || a.z !== b.actor.z) continue; const d = g(a, b.actor); all++; if (d > 10) away++; if (a.jogging) { jogs++; if (d < 7) jogged++; }
    } }
  assert(away / all < 0.35, `left behind ${(100 * away / all).toFixed(0)}% of the time`); assert(jogged / jogs > 0.7, 'and when you jog sideways');
  l(`in a raid: over ten metres away ${(100 * away / all).toFixed(0)}% of the time, and beside you for ${(100 * jogged / jogs).toFixed(0)}% of a jog.`); }
process.exit(0);
