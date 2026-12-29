import assert from 'node:assert/strict';
import { gainFor,maps } from '../client/score.js';
import { toggled,setToggle } from '../client/movement.js';
const v={music:.6,soundtrack:.5,landscape:.2,shelter:0,deploy:.7,results:.9};
assert.equal(gainFor('lobby',v),.3);
assert.equal(gainFor('shelter',v),0);
assert.equal(gainFor('deploy',v),.35);
for(const scene of ['killed','missing','extracted']) assert.equal(gainFor(scene,v),.45);
for(const map of maps) assert.equal(gainFor(map,v),.1);
for(const scene of [...maps,'lobby','deploy','shelter','extracted']) assert.equal(gainFor(scene,{...v,soundtrack:0}),0);
for(const d of ['keyboard','touch','controller']) {
  for(const a of ['prone','sprint','crouch']) setToggle(d,a,a==='sprint');
  for(const a of ['prone','sprint','crouch']) assert.equal(toggled(d,a),a==='sprint');
}
console.log('Independent movement modes and master, raid, lobby, Bivouac, deployment and result volume passed.');
