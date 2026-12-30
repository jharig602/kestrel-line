import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import * as classic from '../shared/world/maps/classic.js';
import {Builder} from '../client/render/surface.js';
import {furniture,refit} from '../client/render/specimen.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {fitting} from '../client/render/fittings.js';

// Live counts, silhouette range, triangle ceiling and required texture layers.
const roles={
  'Night shift bed':[8,.9,.95,2400,[41,51,53]],
  'Registry desk':[8,1,1.133,1450,[40,51,24]],
  'Relay crew bunk':[8,.84,.95,2600,[41,53,44]],
  'Dust clinic bed':[7,1.4,1.48,2700,[41,43,53]],
  'Flood relief cot':[7,1.4,1.48,2000,[41,43,53]],
  'Forecast desk':[7,1.1,1.25,1750,[40,51,5]],
  'Lift platform equipment':[7,1.5,1.611,1300,[5,44,45]],
  'Lift station equipment':[7,1.5,1.611,1450,[5,44,45]],
  'Map table':[7,1,1.152,1200,[5,40,43]],
  'Miners canteen table':[7,1,1.073,1700,[5,51,13]],
  'Pressure gauges':[7,1.45,1.519,1800,[5,44,45]],
  'Print archive shelves':[7,1.65,1.76,3600,[5,40,24]],
  'Ranger station desk':[7,1.1,1.227,1450,[5,24,43]],
  'Recovery bed':[7,1.4,1.48,2700,[41,51,53]],
  'Rescue stretcher':[7,1.3,1.48,1200,[5,39,53]],
  'Screening monitor':[7,1.4,1.472,1250,[43,44,45]],
  'Weather console':[7,1.65,1.747,1700,[40,43,45]],
  'Winch parts rack':[7,1.7,1.915,3600,[5,42,44]],
  'Assay bench':[6,1.2,1.25,1100,[5,19,40]],
  'Cable winding drum':[6,1.6,1.75,2700,[5,42,44]],
  'Nursery seedling bench':[6,1,1.123,3000,[13,26,40]],
  'Ore screen controls':[9,1.49,1.519,2500,[5,42,43,44,45]],
  'Transit pallet rack':[9,1.82,1.867,3500,[5,39,40,51]],
  'Bonded goods rack':[13,1.72,1.79,2300,[5,39,40,52]],
  'Train order desk':[13,1.1,1.14,1500,[5,40,51]],
  'Warehouse desk':[12,1.2,1.25,1400,[5,40,51]],
  'Converter panel':[11,1.45,1.52,2000,[5,13,44,45]],
  'Mine hoist panel':[11,1.63,1.71,1900,[5,44,45]],
  'Rail dispatch desk':[11,1.1,1.16,1900,[5,40,44,45]],
  'Sawmill feed rollers':[11,1.61,1.69,2500,[5,34,44,51]],
  'Tunnel refuge cot':[11,1.32,1.4,1500,[5,39,41,53]],
  'Customs counter':[10,1.41,1.47,1200,[5,24,40,51]],
  'Winter garden planter':[10,1.42,1.5,4500,[5,13,40,51]],
  'Broadcast transmitter':[18,1.6,1.69,3800,[5,13,44,45]],
  'Chalet bed':[18,.91,.95,3950,[41,51,53]],
  'Chalet loft bed':[18,.9,.95,2950,[41,51,53]],
  'Paper rollers':[18,1.6,1.683,3600,[5,40,42,44]],
  'Papermaking machine':[16,1.5,1.683,3100,[5,40,42,44]],
  'Tunnel hoist controls':[15,1.5,1.579,2300,[5,42,44,45]]
};
const totals={},examples=new Set(),palletLoads=new Set(),screenStates=new Set();
let old=0,skipped=0;
for(const id of ['relay','resort','mill','tunnels','blackpine','quarry','checkpoint','freight']){
  for(const legacy of [false,true]){
    if(legacy&&!classic.mapIds().includes(id))continue;
    const map=legacy?classic.loadMap(id):loadMap(id);
    const order=new Map();
    for(const f of map.fittings){
      const slot=f.z+'/'+f.venue,index=order.get(slot)||0;
      order.set(slot,index+1);
      const name=roleDesign(id,f)?.name;
      if(!roles[name])continue;
      const [,low,high,limit,needed]=roles[name];
      const fit=Object.freeze({...f}),empty=new Builder();
      assert.equal(tradeStation(empty,{...fit,w:1},id,index),false);
      assert.ok(empty.empty);
      const b=new Builder();
      b.profile=furniture[f.kind];
      const drawn=tradeStation(b,fit,id,index);
      if(!drawn){
        assert.ok(legacy&&empty.empty&&b.empty,name);
        skipped++;continue;
      }
      if(legacy)old++;
      else totals[name]=(totals[name]||0)+1;
      if(!examples.has(name)){
        const actual=new Builder();
        actual.profile=b.profile;
        fitting(actual,fit,id,index);
        assert.deepEqual(actual.p,b.p,name+' wrong model or extra generic dressing');
        examples.add(name);
      }
      // Preserve partially filled shelf bays and different switch positions.
      if(!legacy&&name==='Transit pallet rack')palletLoads.add(b.i.length);
      if(!legacy&&name==='Ore screen controls')screenStates.add(b.c.join(','));
      refit(b,0,b.profile);
      for(const a of [b.p,b.c,b.n,b.uv])assert.ok(a.every(Number.isFinite),name);
      assert.equal(b.n.length,b.p.length);
      assert.ok(b.i.length>0&&b.i.length/3<=limit&&b.p.length/3<=5000,name+' mesh budget');
      assert.ok(b.i.every(i=>Number.isInteger(i)&&i>=0&&3*i<b.p.length),name);
      const finishes=new Set();
      let top=0,foot=Infinity;
      for(let j=0;j<b.p.length;j+=3){
        const x=b.p[j]-f.x,y=b.p[j+1],z=b.p[j+2]-f.y;
        assert.ok(x>=0&&x<=f.w&&z>=0&&z<=f.h&&y>=0,[name,x,y,z]);
        assert.ok(Math.abs(Math.hypot(b.n[j],b.n[j+1],b.n[j+2])-1)<.001,name+' normals');
        finishes.add(Math.floor((b.uv[j/3*2]+.25)/4));
        top=Math.max(top,y);foot=Math.min(foot,y);
      }
      assert.ok(foot===0&&top>=low&&top<=high,[name,foot,top]);
      for(const tag of needed)assert.ok(finishes.has(tag),name+' missing layer '+tag);
    }
  }
}
// The room makeovers change how many of each there are. None may be gone altogether.
for(const name of Object.keys(roles))assert(totals[name]>0,name);
assert.ok(palletLoads.size>=2&&screenStates.size>=2);
console.log(totals,{old,skipped});
