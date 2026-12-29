// Send only to members of this raid squad. A member's vote never changes
// another player's pin, starts a countdown or changes exit requirements.
import { supplyRequest } from './aid.js';
import { SIM } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { crewOf, able } from './mates.js';
import { atDispatch } from './courier.js';

function destination(raid,p){
  if(!p.rally||p.awayAt||p.over||!p.actor.alive)return null;
  // A free emergency ride must never turn into a paid vote when it closes.
  if(p.rally.special)return raid.incident?.exit===p.rally.exit?p.rally.exit:null;
  return p.exits.find(e=>e===p.rally.exit)||null;
}
export function suggestExit(raid,p,id) {
  if(!p.squad||!able(p)||p.awayAt||!crewOf(raid,p).some(q=>!q.over&&q.actor.alive))return 'No squadmates in this raid';
  if(id===null){p.rally=null;return null;}
  const emergency=raid.incident?.exit;
  const exit=emergency&&id===emergency.id?emergency:p.exits.find(e=>e.id===id);
  if(!exit)return 'Exit unavailable';
  if(destination(raid,p)===exit)return null;
  if(raid.world.tick<(p.nextRally||0))return 'Wait before suggesting another exit';
  p.nextRally=raid.world.tick+5*SIM.HZ;
  p.rally={exit,special:exit===emergency};
  for(const q of crewOf(raid,p))if(!q.over&&!q.awayAt)
    q.conn.send({t:S2C.NOTE,soft:true,text:p.name+' suggests '+exit.name+' · Open map to review'});
  return null;
}

// Cache per socket, including the caller. A rejoin needs a fresh copy.
// Share leg numbers and eligibility, never the next location.
export function sendRally(raid,p){
  if(!p.squad||p.over||p.awayAt)return;
  const team=crewOf(raid,p);
  const rows=team.length?[p,...team].map(q=>({
    id:q.actor.id,supply:supplyRequest(raid,q),stage:q.courier?.stage,closed:!!q.courier?.closed,
    ready:atDispatch(raid,q),away:!!q.awayAt,exit:destination(raid,q)?.id??null
  })):[];
  const stamp=JSON.stringify(rows);
  if(p.rallySent===stamp)return;
  p.rallySent=stamp;
  p.conn.send({t:S2C.NOTE,rally:rows});
}
