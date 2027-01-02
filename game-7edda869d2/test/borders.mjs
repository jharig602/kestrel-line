import assert from 'node:assert/strict';
import { mapIds,loadMap } from '../shared/world/maps/index.js';
import { bandAt,boundarySites,MINES,SNIPERS,PAD } from '../shared/world/border.js';
import { thresholds } from '../shared/world/doorways.js';
import { createRaid,joinRaid,tickRaid,acceptCommands } from '../server/raid.js';
import { SIM,BODY } from '../shared/tuning.js';
import { MAT } from '../shared/sim/materials.js';
import { emptyCommand } from '../shared/sim/commands.js';
import { circleFits,matAt } from '../shared/sim/grid.js';
import { navFor } from '../shared/world/nav.js';
import { EVENT } from '../shared/net/protocol.js';

let signs=0,moved=0;
for(const id of mapIds()){
  const m=loadMap(id),g=m.grid,nav=navFor(m);
  for(let i=0;i<g.cells.length;i++)if(i<g.w||i>=g.cells.length-g.w||i%g.w===0||i%g.w===g.w-1)
    assert(!nav.walk[i],id+' exterior rim '+i);
  const notices=boundarySites(m).filter(q=>q.kind<2);
  // The enclosed Depot and Tunnels have no open ground beyond the building.
  if(id!=='tunnels'&&id!=='tram')assert(notices.length>=2,id+' signed land crossings');
  else assert.equal(notices.length,0);
  let count=0;
  for(const q of notices){
    for(let t=q.from;t<=q.to;t++)for(let d=0;d<PAD;d++){
      const u=q.dx?q.x+q.dx*d:t,v=q.dy?q.y+q.dy*d:t;
      assert.equal(bandAt(g,u,v),(d<<2)|(q.kind+1));
      count++;
    }
    signs++;
    assert.equal(bandAt(g,q.x,q.y)&3,q.kind+1);
    for(let n=0;n<5;n++){
      const x=q.x+q.dx*n,y=q.y+q.dy*n;
      if(n<3||bandAt(g,x,y))assert(circleFits(g,x+.5,y+.5,BODY.RADIUS),[id,x,y]);
      else if(!circleFits(g,x+.5,y+.5,BODY.RADIUS))assert([MAT.BRICK,MAT.CONCRETE,MAT.SHEET,MAT.ROCK].includes(matAt(g,x,y)));
    }
  }
  assert.equal(g.border?.field.filter(Boolean).length||0,count);
  for(let i=0;i<g.cells.length;i++)if(bandAt(g,i%g.w,Math.floor(i/g.w))){
    assert([MAT.FENCE,MAT.ROCK,MAT.VOID].includes(g.cells[i]));
    assert(!nav.walk[i]);
  }
  for(const p of [...m.spawns,...m.extracts])assert(!bandAt(g,p.x,p.y));
  assert.equal(matAt(g,-55,-1),MAT.CONCRETE);
  for(const [z,f] of m.floors.entries()){
    const lanes=thresholds(f);
    for(const c of f.containers){
      // What went into the furniture stands where the furniture always did.
      if(c.host){moved++;continue;}
      const x=Math.floor(c.x),y=Math.floor(c.y);
      assert(!lanes.has(y*f.w+x),[id,c.id]);
      if(c.id!==[z,x,y].join('.'))moved++;
    }
  }
}
// Exercise both the rebuilt districts and historic surveys in real raids.
assert(signs>0);
const classic=await import('../shared/world/maps/classic.js');
const map=classic.loadMap('checkpoint');
for(const y of [12,13])for(const x of [108,109,110])assert.equal(matAt(map.grid,x,y),MAT.OPEN);
const enter=(kind,role='pmc',historic=false)=>{
  const r=createRaid(kind===SNIPERS?'relay':'blackpine',48211);
  const conn={id:1,log:[],send(m){this.log.push(m);}};
  const p=joinRaid(r,conn,'Scout',{role});
  const a=p.actor;
  if(historic)r.map=r.world.map=classic.loadMap(r.map.id);
  r.world.grid=r.map.grid;
  const q=boundarySites(r.map).find(q=>q.kind===kind-1&&q.y+q.x>6);
  const move=d=>acceptCommands(r,conn,[{...emptyCommand(p.highSeq+1,Math.atan2(q.dy,q.dx)),mx:d*q.dx,my:d*q.dy}]);
  Object.assign(a,{x:q.x+.5-q.dx,y:q.y+.5-q.dy,z:0});
  move(1);
  for(let i=0;i<SIM.HZ&&!a.perimeter;i++)tickRaid(r);
  assert.equal(a.perimeter?.kind,kind);
  assert(conn.log.some(m=>m.text?.includes('Turn back')));
  move(0);
  return {r,p,a,move};
};
for(const historic of [true,false])for(const kind of [SNIPERS,MINES]){
  const {r,a,move}=enter(kind,'pmc',historic);
  move(-1);
  for(let i=0;i<12;i++)tickRaid(r);
  assert(!a.perimeter&&a.alive);
  const run=enter(kind,'scav',historic);
  let hit=false;
  for(let i=0;i<3*SIM.HZ&&run.a.alive;i++){
    tickRaid(run.r);
    if(run.r.events.some(e=>e.kind===EVENT.HIT))hit=true;
  }
  assert(hit&&!run.a.alive);
  assert.equal(run.a.killer.border,kind===MINES?'mine':'sniper');
  assert.equal(run.p.outcome,'killed');
  const rush=enter(kind,'pmc',historic);
  rush.move(1);
  for(let i=0;i<3*SIM.HZ&&rush.a.alive;i++)tickRaid(rush.r);
  assert(!rush.a.alive);
}
console.log(signs,'lethal signs,',moved,'relocated loot points. Walk, warning, retreat, exposure and deaths passed.');
