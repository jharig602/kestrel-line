import assert from 'node:assert/strict';
import {campContacts,motorCues} from '../client/activityAudio.js';
import {createFoley} from '../client/foley.js';
import {repPeriod,soakMs} from '../shared/data/training.js';
import {toss,stepThrows} from '../shared/sim/grenades.js';
import {GRENADES} from '../shared/sim/throws.js';
import {SIM} from '../shared/tuning.js';
import {floorsFromAscii} from '../shared/world/floors.js';
import {NOISE} from '../shared/sim/sound.js';
const testActor=(id,x=0)=>({pose:{x,y:0},activity:{id,seed:8,start:0}});
const ac={currentTime:0,createGain:()=>({gain:{},connect(){}})};
const hits=[];
const mix=createFoley(ac,{},(pan,gain)=>{assert.ok(gain>0);return{};},()=>hits.push(1),()=>hits.push(2),()=>hits.push(3),.8);
for(const [id,expected] of Object.entries({strength:['plates','floorWeight'],endurance:['slide','catch'],speed:['stride','pivot','stride'],tub:['immerse','emerge']})){
  for(const x of [0,5,15]){
    const a=testActor(id,x),list=[];
    for(let ms=0;ms<(repPeriod[id]||soakMs);ms+=16){
      campContacts(a,x?{x:0,y:0}:a,true,ms,(name,data)=>{
        list.push(name);assert.equal(data.pan,x/8);
        const count=hits.length;mix.handling(name,data);assert.ok(hits.length>count);
      });
    }
    assert.deepEqual(list,x>12?[]:expected);
  }
}
const a=testActor('tub');
for(const t of [0,1100,1150,1190,1240,3000,3630])campContacts(a,a,t!==1190,t,()=>assert.fail('late replay'));
const drive=motorCues(),heard=[],play=p=>heard.push(p.model);
drive([[1,0,'d-badger']],a.pose,0,play);
drive([[1.5,0,'d-badger']],a.pose,.2,play);
drive([[2,0,'d-moth'],[3,0,'d-moth']],a.pose,.4,play);
drive(null,a.pose,.6,play);
drive([[16,0,'d-moth']],a.pose,.8,play);
assert.deepEqual(heard,['badger','moth']);
for(const [kind,tag] of Object.entries({ruby:1,arc:2,kiln:3,lark:4,whistler:1})){
  const map={w:30,h:10,floors:floorsFromAscii([Array(10).fill('.'.repeat(30))])};
  const world={tick:1,map,sounds:[],actors:new Map()};
  assert.equal(toss(world,{x:3,y:4,z:0,id:1,alive:true},{kind,angle:0,distance:8}),null);
  const g=world.thrown[0];
  world.tick=g.start+Math.ceil(GRENADES[kind].fuse*SIM.HZ);
  if(kind==='whistler')world.actors.set(2,{id:2,alive:true,x:g.x+.2,y:g.y,z:0,vx:2,vy:0});
  stepThrows({world});
  assert.equal(world.sounds.find(e=>e.kind===(kind==='whistler'?NOISE.POWER:NOISE.BLAST))?.tag,tag,kind);
}
console.log('Passed camp contacts, attenuation, tab resume, device voices and throw tags');
import {createRaid,joinRaid} from '../server/raid.js';
import {remoteAction} from '../server/drones.js';
import {newProfile} from '../server/profiles.js';
import {addToGrid,makeInvGrid} from '../shared/items/inventory.js';
import {makeItem} from '../shared/items/registry.js';
import {CONTACT} from '../shared/sim/sound.js';
const raid=createRaid('checkpoint',11,{populate:false}),conn={id:1,send(){},close(){}};
const inv=newProfile('pilot').inv;
inv.pockets=makeInvGrid(5,4);
const drone=makeItem('d-moth');addToGrid(inv.pockets,drone);
const player=joinRaid(raid,conn,'Pilot',{inv});
for(const far of [false,true]){
  assert.equal(remoteAction(raid,player,{do:'launch',uid:drone.uid}),null);
  if(far)player.drone.x+=4;
  assert.equal(remoteAction(raid,player,{do:'end',id:drone.id}),null);
  const sound=raid.world.sounds.at(-1);
  assert.equal(sound.kind,NOISE.LAND);
  assert.equal(sound.tag&7,far?CONTACT.GEAR:CONTACT.SOFT);
}
console.log('Passed local drone retrieval and remote landings');
