import assert from 'node:assert/strict';
import {activeSlot,selectCareer,startingSide,clearStartingSide,careers} from '../client/careers.js';
import {SAVE} from '../client/backup.js';
import {useStore,newProfile,loadProfile} from '../server/profiles.js';
import {hello} from '../server/session.js';
import {S2C} from '../shared/net/protocol.js';
import {mayChoose} from '../shared/data/hawks.js';

const data=new Map();
const local={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),
  get length(){return data.size;},key:i=>[...data.keys()][i]??null};
const storage={read:f=>local.getItem(SAVE+f),write:(f,t)=>local.setItem(SAVE+f,t)};
useStore(storage);
const original=newProfile('Original');
local.setItem(activeSlot(local,''),original.id);
assert(selectCareer(local,'',2,true,'scav'));
assert.equal(activeSlot(local,''),'kestrel.token');
for(const side of ['hawk','viper']){
  const n=careers(local,'').next;
  assert.equal(selectCareer(local,'',n,true,side),null);
  const slot=activeSlot(local,'');
  assert.equal(startingSide(local,'?p=2'),undefined);
  assert.equal(startingSide(local,''),side);
  const messages=[];
  const conn={id:n,local:true,localOwner:true,startingSide:startingSide(local,''),send:m=>messages.push(m)};
  hello(conn,{token:'',name:''});
  const p=messages.find(m=>m.t===S2C.PROFILE).p;
  assert.equal(p.faction,side==='hawk'?'hawk':null);
  assert.equal(p.sided,true);
  assert.match(p.name,side==='hawk'?/^Hawk /:/^Viper /);
  local.setItem(slot,p.token);
  assert.equal(startingSide(local,''),undefined);
  clearStartingSide(local,slot);
  useStore(storage);
  const saved=loadProfile(p.token);
  assert.equal(saved.sided,true);
  assert.equal(saved.faction,p.faction);
  assert(!mayChoose(saved));
}
assert(mayChoose(loadProfile(original.id)));
assert.deepEqual(careers(local,'').list.map(r=>r.player.side),[null,'Hawk','Viper']);
const guest={id:'guest',startingSide:'hawk',send(){}};
hello(guest,{token:'',name:''});
assert(mayChoose(guest.profile));
console.log('New careers start on the selected side before first save and first profile.');
