import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {deckGeometry} from '../client/render/level.js';
import {country} from '../client/render/country.js';
import {approach} from '../client/render/outlands.js';
import {sectorMeshes} from '../client/render/surface.js';

const noop=()=>{};
for(const id of mapIds()){
  const m=loadMap(id);
  if(id==='mill'){
    const {p,roadJoin}=deckGeometry(m,0);
    assert.equal(roadJoin.length,p.length/3);
    let joined=0;
    for(let i=0;i<roadJoin.length;i++){
      const x=p[3*i],y=p[3*i+2];
      if(Math.min(x,y,m.w-x,m.h-y)>=5)assert.equal(roadJoin[i],0);
      if(x>=32&&x<=37&&y>=0&&y<=2){assert.equal(roadJoin[i],255);joined++;}
    }
    assert(joined>0);
  }
  const {sheet}=country(m,{tree:noop,add:noop},()=>.63);
  if(id==='tunnels'||id==='tram'){assert(!sheet.approach);continue;}
  const tiles=sectorMeshes(sheet),attr=tiles[0].attributes.approach;
  assert(tiles.every(t=>t.attributes.approach===attr));
  assert.equal(attr.count,sheet.p.length/3);
  let lines=0;
  for(let i=0;i<attr.count;i++){
    const x=sheet.p[3*i],y=sheet.p[3*i+2],width=attr.getY(i);
    if(!width)continue;
    assert.equal(sheet.uv[i*2],0,'no paint on water');
    if(x<-38||x>m.w+38||y<-38||y>m.h+38)continue;
    const edge=approach(m,x,y);
    assert(Math.abs(edge-(Math.abs(attr.getX(i))-width/2))<.0001);
    if(edge<0)lines++;
  }
  if(['garrison','checkpoint','mill','freight','resort','relay'].includes(id))assert(lines>80,id);
}
console.log('Curve coordinates match the approaches on dry ground across all districts.');
