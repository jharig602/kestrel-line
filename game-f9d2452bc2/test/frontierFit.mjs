import assert from 'node:assert/strict';
import {ITEMS,fitsPart} from '../shared/items/registry.js';
import {frontierProfiles} from '../client/render/frontierKit.js';
import {heldWeapon,appearance} from '../client/render/weaponMesh.js';
import {weaponLengths,shape} from '../client/render/people.js';
import {stowedGeometry} from '../client/render/studio.js';
import {hardware} from '../client/render/drops.js';
import {fieldModel} from '../client/ui/fieldModels.js';
let states=0;
for(const id in frontierProfiles){
 const len=weaponLengths[id];
 assert(Number.isFinite(len)&&len>0,id);
 for(const state of ['standard','out','extended','reserve']){
   const body={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b)}};
   const end=heldWeapon(body,id,[],state,1.2,.05,len);
   assert(end>.33&&body.p.length>1000&&body.p.every(Number.isFinite)&&body.n.every(Number.isFinite),id);
   assert(body.i.every(i=>i>=0&&3*i<body.p.length));
   assert.equal(body.bones.includes(14),state!=='out',id);
   const gun=appearance(id,[],state);
   const stowed=stowedGeometry({id,slot:ITEMS[id].sidearm?'sidearm':'primary',mods:[],magazine:gun.magazine?.id??null});
   assert(stowed.getAttribute('position').array.every(Number.isFinite),id);
   stowed.dispose();
   const drop=hardware(ITEMS[id],[],state);
   assert(drop.getAttribute('position').array.every(Number.isFinite),id);
   drop.dispose();
   if(gun.magazine){
     const mag=hardware(ITEMS[gun.magazine.id]);
     assert(mag.getAttribute('position').array.every(Number.isFinite),gun.magazine.id);
     mag.dispose();
   }
   states++;
 }
 const look=[3,'player',id,'helm-liner',null,null,null,1,[],14,null,null,[]];
 const {tip,arrays}=shape(look,true);
 assert(tip>.33&&Object.values(arrays).every(a=>a.every(Number.isFinite)),id);
}
console.log(states,'held and stowed states, 7 operator skins with registered weapons');
// Check the widest drum against every compatible grip. A gap along
// the shared vertical range prevents even an oblique grip cutting into it.
let count=0;
for(const id in frontierProfiles){
 const drum=ITEMS[ITEMS[id].reserveId];
 if(!drum?.drum)continue;
 for(const part of Object.values(ITEMS).filter(p=>p.slot==='grip'&&fitsPart(ITEMS[id],p))){
   const model=fieldModel(appearance(id,[part.id],'reserve'),false,true);
   const grip=model.filter(f=>f.part===part.id);
   const mag=model.filter(f=>f.mag);
   assert(grip.length&&mag.length);
   function edge(faces,h,dir){
     let limit=-Infinity;
     for(const {pts} of faces)for(let j=0;j<pts.length;j++){
       const [x,y]=pts[j],[u,v]=pts[(j+1)%pts.length];
       if(h===y)limit=Math.max(limit,x*dir);
       if((y<h&&h<v)||(y>h&&h>v))limit=Math.max(limit,dir*(x+(h-y)*(u-x)/(v-y)));
     }
     return limit;
   }
   for(const h of new Set([...grip,...mag].flatMap(f=>f.pts.map(p=>p[1])))){
     assert(-edge(grip,h,-1)-edge(mag,h,1)>1,id+' '+part.id);
   }
   count++;
 }
}
assert(count>0);
console.log(count,'compatible drum and grip pairs verified');
