import assert from 'node:assert/strict';
import { cleanBlock } from '../client/ui/hudLayout.js';
import { issuesFor } from '../client/ui/fieldNotes.js';
import { makeItem } from '../shared/items/registry.js';

globalThis.location ??= {search:''};
globalThis.matchMedia ??= ()=>({matches:false,addEventListener(){}});
globalThis.window ??= globalThis;
globalThis.addEventListener ??= ()=>{};
globalThis.document ??= {documentElement:{classList:{toggle(){},add(){}}},addEventListener(){}};
const {raidNet}=await import('../client/ui/debrief.js');
const {pairFits}=await import('../client/ui/inv.js');

assert.deepEqual(cleanBlock(null),{});
assert.deepEqual(cleanBlock({x:115,y:-1,scale:190,opacity:15,other:'test'}),{x:100,y:0,scale:135,opacity:40});
assert.deepEqual(cleanBlock({x:NaN,scale:'wrong',opacity:67.8}),{opacity:68});
assert.deepEqual(issuesFor({role:'scav'}),[]);
assert.deepEqual(issuesFor({gear:[]}),['No weapon','No vest']);
const gear=[{slot:'primary',mods:[],rounds:0,fouling:62},{slot:'body',condition:[15,100]}];
const vitals={injuries:[['leg',2,45,true]],food:12,water:100,health:83};
assert.deepEqual(issuesFor({gear,vitals}),['Fracture','Food 12%','Unloaded','Gear below 30%','Clean gun']);
assert.deepEqual(issuesFor({gear:[{slot:'sidearm',mods:[],rounds:3},{slot:'body'}]}),[]);
const gun=makeItem('carbine-line'),mag=makeItem('mag-carbine-line'),ammo=makeItem(gun.ammoId);
for(const [a,b,match] of [[gun,ammo,true],[mag,ammo,true],[gun,mag,true],[mag,makeItem('pistol-mk3'),false],[gun,makeItem('l-tape'),false]]){
  assert.equal(pairFits(a,b),match);
  assert.equal(pairFits(b,a),match);
}
// Fired rounds and missing gear have already reduced the return valuation.
assert.equal(raidNet({start:5000,kept:1300,fee:0,cash:100,ammo:220}),-3600);
assert.equal(raidNet({start:900,kept:3500,fee:100,cash:800,ammo:60}),3300);
console.log('Passed HUD limits, inspection flags, compatibility and debrief estimates.');

const {interactionFocus,shownTarget}=await import('../client/ui/interactionFocus.js');
const focus=interactionFocus(),me={x:0,y:0,aim:0};
const body={id:'body',x:.95,y:0,body:true,loot:true};
const door={id:'door',x:.6,y:0,door:true,control:true};
const friend={mate:'Kim',x:.95,y:0};
const down={mate:'Ali',x:1.1,y:-.9,downed:true};
const chest={id:'box',x:1.16,y:.7,loot:true};
assert.equal(focus.pick([door,body],me),body);
assert.equal(focus.pick([door,body,chest],me,t=>t===chest?0:66),chest);
assert.equal(focus.pick([friend,body,chest],me,t=>t===friend?2:40),friend);
assert.equal(focus.pick([down,body],me,t=>t===body?0:100),down);
focus.cycle(me.aim);
assert.equal(focus.pick([down,body],me),body);
assert.equal(focus.pick([down,body],{...me,aim:Math.PI}),down);
assert.equal(focus.pick([],me),null);
assert.equal(focus.pick([door],me),door);
assert.equal(shownTarget(body,true),null);
assert.equal(shownTarget(chest,false),chest);
assert.equal(shownTarget(friend,true),friend);
assert.equal(shownTarget(door,true),door);
console.log('Passed doorway, teammate, container, cycling and ADS checks.');
