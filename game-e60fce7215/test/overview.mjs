import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tourDays,threat} from '../shared/data/threat.js';
import {frame} from '../client/ui/recon.js';
import {bossAreas} from '../client/ui/bossAreas.js';

// Scale is selected once at module load, just as in the host worker.
if(!process.argv[2]){
  for(const scale of ['short','long']){
    const result=spawnSync(process.execPath,[fileURLToPath(import.meta.url),scale],{stdio:'inherit'});
    assert.equal(result.status,0,scale);
  }
  process.exit(0);
}
const scale=process.argv[2];
globalThis.location={search:'?scale='+scale};
const {mapIds,loadMap}=await import('../shared/world/maps/index.js');
const files=new Set();
assert.deepEqual(bossAreas({id:'practice'}),[]);
for(const id of mapIds()){
  const map=loadMap(id);
  assert.equal(!!map.land,scale==='long'||['checkpoint','freight'].includes(id));
  const aerial=frame(map);
  assert.equal(aerial.x+aerial.w/2,map.w/2);
  assert.equal(aerial.y+aerial.h/2,map.h/2);
  for(const bounds of [aerial,...map.floors.map((_,z)=>frame(map,z,false))]){
    const {w,h,file}=bounds;
    if(files.has(file)){assert.equal(id,'tunnels');continue;}
    files.add(file);
    if(map.land?.entries){
      const {survey}=await import('../client/ui/recon.js');
      assert.equal(survey(map),null);
      assert(w>0&&h>0);continue;
    }
    const bytes=readFileSync(new URL('../client/recon/'+file,import.meta.url));
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length,file+' truncated');
    const tag=bytes.toString('ascii',8,16);
    assert.ok(tag==='WEBPVP8X'||tag==='WEBPVP8 ',file);
    const width=tag==='WEBPVP8X'?bytes.readUIntLE(24,3)+1:bytes.readUInt16LE(26)&16383;
    const height=tag==='WEBPVP8X'?bytes.readUIntLE(27,3)+1:bytes.readUInt16LE(28)&16383;
    assert.ok(width>0&&height>0&&width<=3648&&height<=3648,file);
    assert.ok(Math.abs(width*h-height*w)<=(w+h)*.5,file+' camera aspect');
  }
  for(let i=0;i<5;i++){
    const now=i*tourDays;
    const areas=bossAreas(map,now);
    const posts=threat(map,now).posts.filter(p=>p.role==='boss');
    const forest=scale==='long'&&id==='blackpine';
    const starts=forest?map.land.hides:posts;
    assert.ok(areas.length>0);
    if(forest)assert.equal(areas.length,9);
    assert.deepEqual(areas.map(q=>[q.x,q.y,q.z]),starts.map(p=>[p.x,p.y,p.z||0]));
    for(const q of areas){
      const {x,y,w,h}=frame(map,q.z,false);
      assert.ok(q.x>=x&&q.x<x+w&&q.y>=y&&q.y<y+h,id+' boss off floor');
      if(id==='checkpoint')assert.equal(q.z,1);
      if(forest&&posts.length>1)assert.ok(q.radius>=Math.hypot(8,8));
    }
  }
}
console.log(scale,files.size,'overview frames and five patrol rotations passed');
