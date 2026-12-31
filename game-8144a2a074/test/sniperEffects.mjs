import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { makeGrid } from '../shared/sim/grid.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { ITEMS, fitsPart, itemsWhere } from '../shared/items/registry.js';
import { casePool, mechanism } from '../client/ejection.js';
import { boltCycles } from '../client/rifleEffects.js';
import { boltCycle, GUNS } from '../client/synth.js';
import { contactSound } from '../client/shotDebris.js';
import { makePowder } from '../client/render/powder.js';
import { appearance } from '../client/render/weaponMesh.js';
import { fieldModel, finishes } from '../client/ui/fieldModels.js';

const guns=['curlew','skua','thistle','gannet'].map(n=>WEAPONS['rifle-'+n]);
const floor={w:12,h:12,walls:makeGrid(12,12),surface:new Uint8Array(144).fill(4)};
const map={id:'practice',w:12,h:12,floors:[floor]};
const brass=[];
let fits=0;
for(const gun of guns) {
  const id=gun.id, cycle=boltCycles[id];
  const actor={x:5,y:5,z:0,stance:2,aim:0,weapon:{id,justFired:true}};
  const pool=casePool(4,()=>{},()=>.5);
  pool.observe(actor,map);
  const [c]=pool.cases;
  assert.equal(mechanism(gun),id==='rifle-skua'?'auto':'bolt');
  assert.equal(c.delay,cycle?.eject ?? .018);
  brass.push([c.radius,c.length]);
  if(cycle) {
    assert.equal(GUNS[id].act[2],c.delay);
    assert(cycle.lift<c.delay && c.delay<cycle.close && cycle.close+.22<60/gun.rpm);
    for(const R of [44100,48000]){
      const wave=boltCycle(R,makeRng(259),id);
      assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
      assert(wave.subarray(0,Math.floor(cycle.lift*R)).every(x=>x===0));
      for(const at of [cycle.lift,c.delay,cycle.close,cycle.close+.046]){
        const start=Math.round(at*R);
        assert(wave.subarray(start,start+Math.ceil(.004*R)).some(x=>Math.abs(x)>.15),id);
      }
    }
  }
  const delay=c.delay;
  let ticks=0;
  while(c.delay>0 && ticks<120){pool.update(1/120,map,actor);ticks++;}
  assert(Math.abs(ticks/120-delay)<.0084);
  // Check the gap between the barrel and its fitted part in each rendering path.
  const mods=itemsWhere(m=>m.type==='mod'&&m.slot==='muzzle'&&fitsPart(ITEMS[id],m));
  assert(mods.length);
  for(const m of mods)for(const [drop,studio] of [[false,true],[false,false],[true,false]]){
    const faces=fieldModel(appearance(id,[m.id]),false,drop,studio);
    const end=finishes[id][0];
    let barrel=-Infinity, socket=Infinity,tip=-Infinity;
    for(const f of faces)for(const [x] of f.pts){
      if(f.part===m.id){socket=Math.min(socket,x);tip=Math.max(tip,x);}
      else barrel=Math.max(barrel,x);
    }
    assert(barrel>=socket && socket<end && tip>end,id+' '+m.id);
    fits++;
  }
}
assert.deepEqual(brass[0],brass[1]);
for(const k of [0,1])assert(brass[0][k]<brass[2][k] && brass[2][k]<brass[3][k]);
for(const surface of ['snow','grass','gravel','wood','metal','road']){
  const [a,b,c,d]=guns.map(g=>contactSound(g,surface));
  assert.deepEqual(a,b);
  assert(a.rate>c.rate && c.rate>d.rate && a.g<c.g && c.g<d.g);
}
function cloud(gun,mobile,quiet=false,remote=false) {
  const pos=new Float32Array(9),col=new Float32Array(12),sizes=new Float32Array(3);
  const smoke=makePowder(pos,col,sizes,mobile);
  smoke.reset({map});
  smoke.emit({x:5,y:1,z:5},0,0,gun,quiet,remote);
  const n=smoke.write(0,.25,0,0,0,0,()=>false);
  assert.equal(n,remote?0:mobile?2:3);
  assert.equal(smoke.write(0,3,0,0,0,0,()=>true),0);
  return [sizes[0],pos[0]-5,-col[3]];
}
for(const mobile of [false,true]){
  const clouds=guns.map(g=>cloud(g,mobile));
  for(const k of [0,1,2]){
    assert(new Set(clouds.map(c=>c[k])).size===4);
    assert(clouds.slice(0,3).every(c=>c[k]<clouds[3][k]));
  }
  guns.forEach((g,i)=>{
    assert(cloud(g,mobile,true).every((v,k)=>v>0 && v<clouds[i][k]));
    cloud(g,mobile,false,true);
  });
}
console.log(fits,'muzzle fits, brass, bolt timing and smoke passed.');
