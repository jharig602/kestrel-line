// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import { Builder } from '../client/render/surface.js';
import { container } from '../client/render/containers.js';
import { fitting } from '../client/render/fittings.js';
import { containerStyles,styles } from '../client/render/containerStyles.js';
import { mapIds,loadMap } from '../shared/world/maps/classic.js';
import { MAT } from '../shared/sim/materials.js';

const models=new Set(),sites=new Set(),shapes=new Set();
let count=0;
function check(b,name,x,y,w,h){
  assert(b.p.length>0&&b.p.every(Number.isFinite)&&b.n.every(Number.isFinite),name);
  assert(b.i.every(i=>i>=0 && i<b.p.length/3),name);
  let height=0;
  for(let i=0;i<b.p.length;i+=3){
    const u=b.p[i]-x,v=b.p[i+2]-y;
    assert(u>=-.001&&u<=w+.001&&v>=-.001&&v<=h+.001&&b.p[i+1]>=-.001,name+' '+[u,b.p[i+1],v]);
    height=Math.max(height,b.p[i+1]);
  }
  return height;
}
for (const [kind,list] of Object.entries(styles))for(const {model,height} of list){
  for (let i=0;i<4;i++){
    const b=new Builder();
    container(b,{kind,x:.5,y:.5},i*Math.PI/2,model);
    const top=check(b,model,0,0,1,1);
    assert(Math.abs(height-top)<.06 && top<2,model+' '+top);
    if(!i)shapes.add(b.p.join(','));
  }
}
for(const id of mapIds()){
  const map=loadMap(id),before=JSON.stringify(map.containers),layout=containerStyles(map);
  assert.deepEqual(layout,containerStyles({...map}));
  assert.equal(JSON.stringify(map.containers),before);
  for(const c of map.containers){
    const style=layout.get(c.id);
    assert(styles[c.kind].includes(style));
    models.add(style.model);
    count++;
  }
  for(const f of map.fittings.filter(f=>f.site)){
    const b=new Builder();
    fitting(b,f,id);
    check(b,f.kind,f.x,f.y,f.w,f.h);
    sites.add(f.kind);
    for(let y=f.y-1;y<=f.y+f.h;y++)for(let x=f.x-1;x<=f.x+f.w;x++){
      const inside=x>=f.x&&y>=f.y&&x<f.x+f.w&&y<f.y+f.h;
      assert.equal(map.grid.cells[x+map.w*y],inside?(f.tall?MAT.TALL:MAT.LOW):MAT.OPEN,f.kind);
    }
  }
  if(id==='checkpoint'){
    for(let y=12;y<=20;y++)for(let x=34;x<=37;x++)assert.equal(map.grid.cells[y*map.w+x],MAT.OPEN);
    for(const [key,model] of Object.entries({'0.100.10':'mail','0.108.10':'tube','0.100.13':'single','0.108.13':'duffel'}))assert.equal(layout.get(key).model,model);
  }
}
assert.equal(models.size,32);
assert.equal(shapes.size,32);
console.log(count,'search points,',models.size,'models,',sites.size,'distinct roadside models.');
