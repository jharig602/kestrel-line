import assert from 'node:assert/strict';
import {AMMO,ammoStats} from '../shared/items/ammo.js';
import {makeItem} from '../shared/items/registry.js';
import {wearArmour} from '../shared/items/armour.js';
import {jamChance,weapon} from '../shared/items/weapons.js';
import {PART} from '../shared/items/body.js';
import {makeHealth} from '../shared/sim/health.js';
import {makeActor} from '../shared/sim/actor.js';
import {makeRng} from '../shared/core/rng.js';
import {resolveHit} from '../shared/rules/damage.js';
import {onFire} from '../shared/sim/shots.js';
import {spreadOf} from '../shared/sim/weapon.js';
import {popRound,pushRounds} from '../shared/items/feed.js';

function chest(plate,id='545-standard',pen=AMMO[id].pen) {
  const rng=makeRng(1);
  rng.weighted=()=>PART.THORAX;
  rng.chance=()=>false;
  return resolveHit({health:makeHealth(),loadout:{body:plate},id:2,stance:2},
    {ammoId:id,ownerId:1,pen,speed:AMMO[id].velocity},rng);
}
const basic='rig-canvas', heavy='rig-revetment', medium='rig-linesman';
const bare=chest(null).damage;
const hits=[basic,'rig-scout',medium,'rig-quartermaster',heavy].map(id=>chest(wearArmour(id)).damage);
assert(hits.every((n,i)=>n>0 && n<(hits[i-1]||bare)));
assert(hits.at(-1)<bare*.2);
assert.equal(chest(wearArmour(heavy,0)).damage,bare);
assert(chest(wearArmour(heavy,.25)).damage>hits.at(-1));
assert(chest(wearArmour(medium),'545-standard',52).damage>chest(wearArmour(medium),'545-standard',18).damage);
for(const id of [basic,heavy]){
  const plate=wearArmour(id);
  for(let i=0;i<4;i++)chest(plate);
  assert(plate.durability>0);
  for(let i=0;i<24;i++)chest(plate);
  assert.equal(plate.durability,0);
}
console.log('Thorax hit, bare then classes 1/3/4/5/6',bare,hits);
const guns={'.300':'carbine-rook','.357':'revolver-torch','5.56':'carbine-talus','5.7':'smg-shrew','20g':'shotgun-alder','.338':'rifle-cirque','.300 Win Mag':'rifle-thistle','.50 BMG':'rifle-gannet','6.8':'rifle-sleet','.38 Special':'revolver-wren','.45 ACP':'pistol-union','10mm':'pistol-fjord','.50 AE':'pistol-gilt','7.62×25':'pistol-zarya','9mm':'pistol-mk3','5.45':'carbine-line','7.62':'rifle-kestrel','12g':'shotgun-drover'};
for(const round of Object.values(AMMO)){
  assert([round.velocity,round.damage,round.pen,round.accuracy,round.jam].every(x=>Number.isFinite(x)&&x>0));
  assert(!ammoStats(round).includes('undefined'));
  const actor=makeActor(),cmd={buttons:0};
  const w=actor.weapon=makeItem(guns[round.calibre],{mag:0});
  const next=Object.values(AMMO).find(a=>a.calibre===round.calibre&&a.id!==round.id);
  pushRounds(w,next.id,1);
  pushRounds(w,round.id,1);
  const spread=spreadOf(actor,cmd);
  w.firedAmmo=popRound(w);
  assert.equal(w.ammoId,next.id);
  const world={rng:{next:()=>1,chance:q=>{assert.equal(q,round.jam);return true;}},sounds:[],tick:1,projectiles:[]};
  onFire({world},actor,cmd);
  assert.equal(world.projectiles.length,round.single?1:round.pellets||weapon(w.id).pellets);
  const p=world.projectiles[0];
  assert.equal(p.ammoId,round.id);
  assert.equal(p.speed,round.velocity*weapon(w.id).velocityFactor);
  assert(Math.abs(Math.atan2(p.dy,p.dx)-spread)<1e-7);
  assert(w.jam>0 && jamChance({...w,durability:25},round)>round.jam);
}
console.log(Object.keys(AMMO).length,'loads, fired stats, slug count and stoppages passed.');
