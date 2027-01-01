import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tourDays,threat} from '../shared/data/threat.js';
import {frame,survey,approachName,pixelsPerMetre,mapLabel} from '../client/ui/recon.js';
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
  assert.ok(map.land?.entries);
  const aerial=frame(map);
  assert.equal(aerial.x+aerial.w/2,map.w/2);
  assert.equal(aerial.y+aerial.h/2,map.h/2);
  const names=map.zones.filter(q=>!q.z && q.name && !q.id?.startsWith('out-') && !q.id?.startsWith('outer-')).map(q=>mapLabel(map,q));
  assert.equal(new Set(names).size,names.length,id+' ambiguous ground labels');
  assert.equal(survey(map),null,'headless fallback');
  globalThis.Image=class {};
  for(const [z] of map.floors.entries()){
    const plan=frame(map,z,false);
    assert(plan.w>0&&plan.h>0);
    assert.equal(survey(map,z,false),null);
    if(z)assert.equal(survey(map,z),null);
  }
  assert.equal(new Set(map.spawns.map(s=>approachName(map,s))).size,map.spawns.length);
  assert.equal(approachName(map,{...map.spawns[0],z:1}),'');
  {
    const {w,h,file}=aerial;
    assert(!files.has(file));files.add(file);
    const bytes=readFileSync(new URL('../client/recon/'+file,import.meta.url));
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length,file+' truncated');
    const tag=bytes.toString('ascii',8,16);
    assert.ok(tag==='WEBPVP8X'||tag==='WEBPVP8 ',file);
    const width=tag==='WEBPVP8X'?bytes.readUIntLE(24,3)+1:bytes.readUInt16LE(26)&16383;
    const height=tag==='WEBPVP8X'?bytes.readUIntLE(27,3)+1:bytes.readUInt16LE(28)&16383;
    assert.ok(width>0&&height>0&&width<=3648&&height<=3648,file);
    assert.equal(width,w*pixelsPerMetre,file);
    assert.equal(height,h*pixelsPerMetre,file);
    const images=[];
    globalThis.Image=class {set src(url){this.url=url;images.push(this)}};
    const wrong=survey(map);
    images[0].naturalWidth=width-1;images[0].naturalHeight=height;
    images[0].onload();assert.equal(await wrong.ready,false);
    const offline=survey(map);
    images[1].onerror();assert.equal(await offline.ready,false);
    const shot=survey(map);
    assert.equal(survey(map),shot);
    const photo=images[2];
    assert.ok(photo.url.endsWith('/client/recon/long/'+id+'.webp'));
    photo.naturalWidth=width;photo.naturalHeight=height;photo.onload();
    assert.equal(await shot.ready,true);assert.equal(shot.canvas,photo);
    assert.equal(shot.x,-16);assert.equal(shot.y,-16);
    delete globalThis.Image;
  }
  for(let i=0;i<5;i++){
    const now=i*tourDays;
    const areas=bossAreas(map,now);
    const posts=threat(map,now).posts.filter(p=>p.role==='boss');
    const forest=id==='blackpine';
    const starts=forest?map.land.hides:map.haunts;
    assert.ok(areas.length>0);
    if(forest)assert.equal(areas.length,9);
    assert.ok(posts.length>0);
    if(forest)assert.deepEqual(areas.map(q=>[q.x,q.y,q.z]),starts.map(p=>[p.x,p.y,p.z||0]));
    else assert.deepEqual(areas.map(q=>[q.box,q.floors]),starts.map(q=>[[q.x0,q.y0,q.x1+1,q.y1+1],q.floors]));
    for(const q of areas){
      const {x,y,w,h}=frame(map,q.z,false);
      assert.ok(q.x>=x&&q.x<x+w&&q.y>=y&&q.y<y+h,id+' boss off floor');
      if(id==='checkpoint')assert.ok(q.floors.includes(1));
      if(forest&&posts.length>1)assert.ok(q.radius>=Math.hypot(8,8));
    }
  }
}
console.log(scale,files.size,'overview frames and five patrol rotations passed');
