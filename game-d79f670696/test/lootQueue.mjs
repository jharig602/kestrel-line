import assert from 'node:assert/strict';
import {createRaid,joinRaid,tickRaid,raidAsk} from '../server/raid.js';
import {makeItem} from '../shared/items/registry.js';
import {makeInventory,addToGrid,makeInvGrid,locate} from '../shared/items/inventory.js';
import {S2C} from '../shared/net/protocol.js';

const raid=createRaid('checkpoint',731,{populate:false});
function player(id) {
  const conn={id,send(m){if(m.t===S2C.OPENED)this.box=structuredClone(m);if(m.t==='act')this.progress=m.a;}};
  const p=joinRaid(raid,conn,'Rook'+id,{inv:makeInventory()});
  p.actor.food=p.actor.water=10;
  return p;
}
const a=player(1),b=player(2);
const ask=(p,op,item,data={})=>raidAsk(raid,p.conn,{op,uid:item?.uid,...data});
function ok(p,op,item,data) { assert.equal(ask(p,op,item,data),null,op+' '+item?.id); }
function finish(p) {for(let i=0;i<450&&p.action;i++)tickRaid(raid); assert(!p.action);}
function put(grid,id,opts) {const it=makeItem(id,opts);assert(addToGrid(grid,it));return it;}
const got=(p,it)=>locate({inv:p.inv},it.uid)?.item;
const pos=(({x,y,z})=>({x,y,z}))(a.actor);
Object.assign(b.actor,pos);
const box={...pos,id:'test',grid:makeInvGrid(9,6),name:'Locker',seenBy:new Set([a.actor.id,b.actor.id])};
raid.containers.set(box.id,box);
a.open=b.open=box.id;
const here=it=>box.grid.items.some(e=>e.item.uid===it.uid);
const [one,two,three]=['l-tape','l-water','med-bandage'].map(id=>put(box.grid,id,{fir:true}));
for(const it of [one,two,three])ok(a,'take',it);
assert.equal(a.action.queue.length,2);
assert.deepEqual(a.conn.progress.order,[one.uid,two.uid,three.uid]);
assert(a.action.time>=.25&&a.action.time<=.75);
assert(ask(a,'take',one));
assert(here(one)&&here(two)&&here(three)&&!got(a,one));
tickRaid(raid);assert(here(one));
while(a.action&&a.action.uid===one.uid)tickRaid(raid);
assert(got(a,one).fir&&here(two)&&here(three));
ok(a,'cancel');
assert(!a.action);
for(let i=0;i<45;i++)tickRaid(raid);
assert(here(two)&&here(three));
// Competing claims never reserve a shared item. First to finish wins.
ok(a,'take',two);ok(a,'take',three);
ok(b,'take',three);finish(a);
assert(got(a,two)&&got(b,three)&&!got(a,three));
assert(!here(two)&&!here(three));
const send=it=>ok(a,'move',it,{to:{c:'loot'}});
send(one);send(two);assert(!here(one));
ok(a,'close');assert(!a.action&&got(a,two)&&got(a,one));
a.open=box.id;
send(one);send(two);finish(a);
assert(here(one)&&here(two)&&!got(a,one)&&!got(a,two));
ok(a,'take',one);ok(a,'take',two);a.stats.taken++;tickRaid(raid);
assert(!a.action&&here(one)&&here(two));
ok(a,'take',one);ok(a,'take',two);finish(a);
ok(a,'drop',one);ok(a,'drop',two);
assert(got(a,one)&&got(a,two));finish(a);
assert(!got(a,one)&&!got(a,two));
for(const it of [one,two])assert.equal([...raid.ground.values()].filter(q=>q.item?.uid===it.uid).length,1);
const stack=put(box.grid,'545-standard',{n:18,fir:true});
ok(a,'take',stack);stack.n--;finish(a);
assert(here(stack)&&!got(a,stack));
const items=Array.from({length:13},()=>put(box.grid,'l-tape'));
for(const it of items.slice(0,12))ok(a,'take',it);
assert.match(ask(a,'take',items[12]),/full/);
Object.assign(a.actor,{x:a.actor.x+12});tickRaid(raid);
assert(!a.action&&items.every(here));
console.log('Loot queue timing, duplicate requests, competing claims, changed stack, drops, range and cancellation passed.');
