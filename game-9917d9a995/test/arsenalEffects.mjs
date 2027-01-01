import assert from 'node:assert/strict';
import { WEAPONS } from '../shared/items/weapons.js';
import { ITEMS, fitsPart, itemsWhere } from '../shared/items/registry.js';
import { makeGrid } from '../shared/sim/grid.js';
import { makeRng } from '../shared/core/rng.js';
import { caseProfiles, manualCycles } from '../client/rifleEffects.js';
import { casePool, mechanism } from '../client/ejection.js';
import { contactSound } from '../client/shotDebris.js';
import { boltCycle, GUNS } from '../client/synth.js';
import { makePowder } from '../client/render/powder.js';
import { appearance } from '../client/render/weaponMesh.js';
import { fieldModel } from '../client/ui/fieldModels.js';

const map={id:'practice',w:18,h:18,floors:[{w:18,h:18,walls:makeGrid(18,18),surface:new Uint8Array(324).fill(4)}]};
function plume(gun,mobile,quiet,remote=false){
  const pos=new Float32Array(9),col=new Float32Array(12),size=new Float32Array(3);
  const clouds=makePowder(pos,col,size,mobile);
  clouds.reset({map});
  clouds.emit({x:6,y:1,z:6},0,0,gun,quiet,remote);
  const n=clouds.write(0,.25,0,0,0,0,()=>false);
  assert.equal(n,remote?0:mobile?2:3);
  assert.equal(clouds.write(0,4,0,0,0,0,()=>true),0);
  return [size[0],pos[0]-6,-col[3]];
}
const guns=Object.values(WEAPONS);
const loads=new Set(guns.map(w=>w.calibre));
assert.equal(new Set([...loads].map(k=>caseProfiles[k].rate)).size,loads.size);
for(const gun of guns){
  const {id,calibre}=gun;
  const profile=caseProfiles[calibre],action=mechanism(gun);
  const hits=[],pool=casePool(6,(c,s)=>hits.push(s),()=>.5);
  const actor={x:4,y:5,z:0,stance:2,aim:0,weapon:{id,justFired:true}};
  pool.observe(actor,map);
  actor.weapon.justFired=false;
  if(action==='hinge'||action==='cylinder'){
    assert.equal(pool.cases.length,0);
    actor.weapon.reloading=.4;
    pool.observe(actor,map);
    pool.observe(actor,map);
  }
  assert.equal(pool.cases.length,1,id);
  const [c]=pool.cases;
  assert.equal(c.radius,profile.radius);
  assert.equal(c.length,profile.length);
  assert.equal(c.shell,!!profile.hull);
  assert.equal(contactSound(gun,'metal').rate,profile.rate);
  assert(contactSound(gun,'metal').g>contactSound(gun,'snow').g);
  if(action==='bolt'||action==='lever'||action==='pump'){
    const timing=manualCycles[id];
    assert.equal(c.delay,timing.eject);
    assert.equal(c.delay,GUNS[id].act[2]);
    assert(timing.lift<c.delay && c.delay<timing.close && timing.close+.05<60/gun.rpm,id);
    actor.x+=2;actor.aim=Math.PI/2;
    for(let j=0;j<100 && c.delay>0;j++)pool.update(1/120,map,actor);
    assert(c.delay<=0 && Math.hypot(c.x-actor.x,c.y-actor.y)<.4,id);
    for(const sr of [44100,48000]){
      const wave=boltCycle(sr,makeRng(77),id);
      assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
      for(const at of [timing.eject,timing.close]){
        const start=Math.round(at*sr);
        assert(wave.subarray(start,start+Math.round(.005*sr)).some(v=>Math.abs(v)>.1),id);
      }
    }
  }else assert(!manualCycles[id]);
  for(let j=0;j<180;j++)pool.update(1/60,map,actor);
  assert(c.rest && hits.length && hits.every(x=>x==='metal'),id);
  for(const mobile of [false,true]){
    const full=plume(gun,mobile,false);
    assert(plume(gun,mobile,true).every((v,k)=>v>0&&v<full[k]),id);
    plume(gun,mobile,false,true);
  }
}

// Magnify the five original seams. The rail and barrel must reach their
// mating surfaces even when inspection bevels are stripped for raid scale.
const seams=['carbine-marker','carbine-line','pistol-mk3','shotgun-drover','shotgun-farm'];
let checks=0;
for(const id of seams){
  const farm=id==='shotgun-farm';
  const mods=itemsWhere(m=>m.type==='mod'&&m.slot===(farm?'optic':'muzzle')&&fitsPart(ITEMS[id],m));
  assert(mods.length);
  for(const mod of mods)for(const floor of [true,false])for(const studio of [false,true]){
    const faces=fieldModel(appearance(id,[mod.id]),false,floor,studio);
    const part=faces.filter(f=>f.part===mod.id);
    const body=faces.filter(f=>!f.mag&&!f.part);
    assert(part.length);
    if(farm){
      // At the centre of the rail a solid foot must span the former air gap.
      assert(body.some(f=>f.pts.some(([x,y])=>x>=190&&x<=246&&y<8.6)
        && f.pts.some(([x,y])=>x>=190&&x<=246&&y>=9)),mod.id);
    }else{
      const front=Math.max(...body.flatMap(f=>f.pts.map(p=>p[0])));
      const socket=Math.min(...part.flatMap(f=>f.pts.map(p=>p[0])));
      assert(front>=socket,id+' '+mod.id);
    }
    checks++;
  }
}
console.log(guns.length,'weapons,',loads.size,'case profiles,',checks,'mount checks passed');
