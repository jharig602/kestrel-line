import { S2C } from '../shared/net/protocol.js';
import { itemDef,newUid } from '../shared/items/registry.js';
import { shareCount } from '../shared/items/aid.js';
import { locate,takeItem,roomForStack,addToGrid } from '../shared/items/inventory.js';
import { able,mateAt } from './mates.js';

export function supplyRequest(raid,p) {
  const r=p.supply;
  if(!r)return null;
  if(raid.world.tick>=r.until||!able(p)||p.awayAt){p.supply=null;return null;}
  return r;
}

export function handOver(raid,p,m,refresh) {
  const q=mateAt(raid,p,m.id);
  if(!q||p===q||!able(p)||!able(q)||p.awayAt||q.awayAt)return 'Stand beside an active squadmate';
  const request=supplyRequest(raid,q);
  if(!request||request.number!==m.request)return 'That request has ended';
  if([p,q].some(w=>w.action||w.actor.busy||w.actor.weapon?.reloading||w.towing||w.drone))return 'Wait for both players to have free hands';
  const ctx={inv:p.inv},at=locate(ctx,m.uid);
  const count=shareCount(at,request);
  if(!count||count!==m.count)return 'Item or amount changed · Check your bag';
  const item=at.item,body=q.inv.equip.body;
  const grids=[q.inv.pockets,q.inv.bag];
  if(body?.pack&&itemDef(body.id).takes?.includes(itemDef(item.id).type))grids.unshift(body.pack);
  // addToGrid can fill part of a stack and still fail. Only commit when
  // the same grid can take every round. Neither secure case is available.
  const grid=grids.find(g=>g&&roomForStack(g,{...item,n:count}));
  if(!grid)return q.name+' needs room in one pocket, rig or bag for '+count+' × '+itemDef(item.id).name;
  const given=count===item.n?takeItem(ctx,item.uid):{...item,uid:newUid(),n:count};
  if(given!==item)item.n-=count;
  // Starting gear does not become new loot or contract progress by passing it.
  if(itemDef(item.id).stack>1){
    const n=Math.min(count,p.own.n[item.id]||0);
    p.own.n[item.id]=(p.own.n[item.id]||0)-n;
    q.own.n[item.id]=(q.own.n[item.id]||0)+n;
  }else if(p.own.uids.delete(item.uid))q.own.uids.add(item.uid);
  addToGrid(grid,given);
  q.supply=null;
  refresh(raid,p);refresh(raid,q);
  const label=count+' × '+itemDef(item.id).name;
  p.conn.send({t:S2C.NOTE,soft:true,text:'Passed '+label+' to '+q.name});
  q.conn.send({t:S2C.NOTE,soft:true,text:p.name+' passed you '+label});
  return null;
}
