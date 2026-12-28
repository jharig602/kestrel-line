import assert from 'node:assert/strict';
import { waybill, firstStop } from '../client/ui/waybill.js';
import { loadMap } from '../shared/world/maps/index.js';
import { sectorFor, entriesFor } from '../shared/world/sector.js';
import { RAID, SIM } from '../shared/tuning.js';

const map=loadMap('checkpoint');
for(const role of ['pmc','scav']) {
  const sector=sectorFor(map,role);
  for(const p of entriesFor(map,role)){
    const me={...p,sector};
    const stop=firstStop(map,me,new Set(),0);
    assert.ok(stop,role+' '+p.id);
    assert.notEqual(stop.box.kind,'safe');
    assert.ok(stop.walk(me,1).metres<101);
  }
}
const fresh={stats:{raids:0}};
assert.equal(waybill('checkpoint',{stats:{raids:9}},'pmc'),null);
assert.equal(waybill('mill',fresh,'pmc'),null);
const ticket=waybill('checkpoint',fresh,'pmc',false);
const s={map,me:{...map.spawns[0]},total:1200*SIM.HZ,pred:{ticksLeft:1200*SIM.HZ},searched:new Set(),now:0,
  exits:[{name:'Closed',blocked:'Wait',x:1,y:1},{name:'Toll',cost:200,x:2,y:2},{name:'Free',x:120,y:90}]};
const at=t=>{s.now=t*1000;s.pred.ticksLeft=s.total-t*SIM.HZ;return ticket(s)};
assert.match(at(0),/Secure case/);
assert.match(at(7),/W A S D/);
s.me.x+=2;
assert.match(at(9),/search/);
s.near={verb:'Search'};
assert.match(at(10),/Shift-click/);
s.bagOpen=true;
s.searched.add('test');
assert.equal(at(12),'');
assert.equal(at(24),'');
s.bagOpen=false;
assert.match(at(25),/meds/);
assert.match(at(36),/Free/);
s.pred.health={head:{hp:20,max:30}};
assert.match(at(37),/H · Use/);
s.key=id=>id==='heal'?'D-pad':'A';
assert.match(at(38),/D-pad/);
s.down=true;
assert.equal(at(39),'');
s.down=false;s.pred.health=null;s.exits[2].pinned=true;
assert.ok(at(40).includes(RAID.EXTRACT_SECONDS+' s'));
assert.equal(at(901),'');
s.key=null;s.near=null;s.searched.clear();s.exits[2].pinned=false;
const coat=waybill('checkpoint',fresh,'scav',true);
assert.match(coat(s),/lose this kit/);
s.pred.ticksLeft-=9*SIM.HZ;s.me.y+=2;s.near={verb:'Search'};
assert.match(coat(s),/tap loot/);
console.log('Kestrel Crossing route, input, injury, extraction and expiry checks passed.');

const door=waybill('checkpoint',fresh,'pmc',true);
s.me={...map.spawns[0]}; s.near=null;s.now+=1000;
door(s);
const stop=firstStop(map,s.me,new Set(),s.now);
s.me=stop.walk(s.me,s.now).path.at(-1);
s.near={control:true,active:true,verb:'Close',name:'Steel door'};
s.now+=8000;s.pred.ticksLeft-=8*SIM.HZ;
assert.ok(door(s).includes('Face the '+stop.name));
s.near.verb='Search';
assert.match(door(s),/tap loot/);
