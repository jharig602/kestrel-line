import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {indoors} from '../shared/world/floors.js';
import {raidMap,setControl} from '../shared/world/controls.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';
import {mapFixtures} from '../client/render/mapFixtures.js';
import {groundCells} from '../client/render/level.js';
import {roomData,equipmentPaint} from '../client/render/roomDay.js';

// A single genuine pane projects inward. A partition behind it must
// interrupt both the sky spill and the beam. A sealed wall admits neither.
{
  const w=13,h=w,cells=new Uint8Array(w*h),surface=new Uint8Array(w*h);
  const floor={w,h,walls:{w,h,cells},surface,deck:new Uint8Array(w*h).fill(DECK.SOLID)};
  const zone={id:'test',x0:2,y0:2,x1:10,y1:10,surface:'wood',furnish:'bunk'};
  const map={floors:[floor],zones:[zone],containers:[],extracts:[],posts:[],spawns:[]};
  for(let y=2;y<=10;y++)for(let x=2;x<=10;x++){
    surface[y*w+x]=2;
    if(x===2||x===10||y===2||y===10||y===5)cells[y*w+x]=MAT.BRICK;
  }
  const path=(data,y)=>data[4*(y*w+6)+1];
  const sealed=roomData(map,0,surface).data;
  assert.equal(path(sealed,4),0);
  cells[2*w+6]=MAT.GLASS;
  const lit=roomData(map,0,surface).data;
  assert(path(lit,4)>0);
  assert.equal(path(lit,6),0);
}

let floors=0,tiles=0,doors=0;
for(const id of mapIds()){
  const map=raidMap(loadMap(id));
  const styles=new Set();
  for(const [z,f] of map.floors.entries()){
    const {base}=groundCells(map,z), saved=base.slice();
    const {data,update}=roomData(map,z,base);
    assert.deepEqual(base,saved);
    const before=data.slice();
    assert.equal(update(map.changed),false);
    assert.equal(update(new Set(['power-0'])),false);
    let glass=0,open=0;
    for(let i=0;i<base.length;i++){
      const x=i%f.w,y=Math.floor(i/f.w),p=i*4;
      assert.equal(data[p],base[i]);
      if(data[p+3])styles.add(data[p+3]%8);
      if(!data[p+1])continue;
      assert(indoors(f,x,y,f.w)&&!f.basement&&map.light!=='dark',id);
      tiles++;
      for(const v of [data[p+1],data[p+2]])if(v){
        const k=(v-1)%120,d=1+Math.floor((k%30)/5),s=k%5-2;
        const [dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][Math.floor(k/30)];
        const u=x-d*dx+s*dy,t=y-d*dy-s*dx;
        assert.equal(f.walls.cells[t*f.w+u],v>120?MAT.OPEN:MAT.GLASS);
        assert(!indoors(f,u-dx,t-dy,f.w));
        if(v>120)open++;else glass++;
      }
    }
    if(!z&&!['tunnels','tram'].includes(id))assert(glass&&open,id);
    if(!z&&['checkpoint','blackpine'].includes(id)){
      const name=id==='checkpoint'?'Print Works':'Pine Lodge';
      const q=map.zones.find(q=>q.name===name&&q.furnish);
      let count=0;
      for(let y=q.y0+1;y<q.y1;y++)for(let x=q.x0+1;x<q.x1;x++)
        if(data[(y*f.w+x)*4+1])count++;
      assert(count>80,name);
      const lights=mapFixtures(map,z).filter(l=>l.zone===q.id&&l.kind==='interior');
      assert(lights.length>=2&&new Set(lights.map(l=>l.power)).size>1);
      console.log(name,count,'reachable tiles',lights.length,'interior lights');
    }
    // Only a shutter controlling a real exterior path can dirty this floor.
    const shutters=map.fixtures.doors.filter(d=>d.z===z);
    for(const d of shutters)setControl(map,d,true);
    if(update(map.changed)){
      assert.notDeepEqual(data,before);
      assert.deepEqual(roomData(map,z,base).data,data);
      doors+=shutters.length;
    }
    for(const d of shutters)setControl(map,d,false);
    update(map.changed);
    assert.deepEqual(data,before);
    floors++;
  }
  assert(styles.size>=2,id);
}
const props={c:[.1,.1,.1, .01,.01,.01, .01,.01,.01, .4,.4,.4],n:[0,1,0, 0,-1,0, 0,1,0, 0,1,0]};
equipmentPaint(props,3);
assert.equal(props.c[0],.1);
assert(props.c[7]>props.c[4]&&props.c[4]>.01);
assert.equal(props.c[10],.4);
assert(doors>0);
console.log({floors,tiles,doors});
