import assert from 'node:assert/strict';
import {newProfile} from '../server/profiles.js';
import {rangeRequest} from '../server/training.js';
import {targetModes,rangeGuns,practice,drillInput} from '../shared/sim/practice.js';
import {BTN} from '../shared/sim/commands.js';
import {rangeSpot,targetPoint,lineX,lineY,walkable} from '../shared/camp.js';
import {firingPoint} from '../shared/world/practiceYard.js';
import {wallsOf} from '../shared/world/floors.js';
import {solidAt} from '../shared/sim/grid.js';
let runs=0;
for(let level=0;level<=5;level++){
  const profile=newProfile('Range');
  profile.stations.range=level;
  const gun=rangeGuns(profile).guns[0],conn={profile};
  for(const mode of targetModes(level)){
    const seed=++runs;
    const sim=practice(profile,gun,mode,seed);
    const start={op:'rangeStart',camp:true,mode,uid:gun.uid,seed};
    assert.equal(rangeRequest(conn,start,()=>{}),null);
    if(!level)assert.equal(rangeRequest(conn,{...start,mode:'Moving'},()=>{}),'Invalid drill');
    const inputs=[];
    for(let i=0;i<60;i++){
      const t=sim.targets[1];
      const row=[0,0,Math.atan2(t.a.y-sim.actor.y,t.distance),BTN.ADS|(i===0?BTN.FIRE:0)];
      inputs.push(row);drillInput(sim,row);
    }
    assert.equal(rangeRequest(conn,{op:'rangeInputs',seed,seq:0,inputs},()=>{},seed*2000),null);
    assert.equal(conn.drill.sim.score.shots,1);
    assert.equal(conn.drill.sim.score.hits,sim.score.hits);
    assert.deepEqual(conn.drill.sim.targets.map(t=>t.a.y),sim.targets.map(t=>t.a.y));
    if(mode!=='Paper')continue;
    const grid=wallsOf(sim.world.map,0);
    for(let y=0;y<grid.h;y++)for(let x=0;x<grid.w;x++){
      const [u,v]=targetPoint(x+.5-firingPoint.x,y+.5-firingPoint.y);
      if(walkable(u,v))assert(!solidAt(grid,x,y),[x,y]);
    }
    for(let seat=0;seat<6;seat++)assert(walkable(...rangeSpot(seat)));
    assert(walkable(lineX,lineY));
  }
}
console.log(runs+' shared drill replays, upgrade gates and walking clearance passed.');
