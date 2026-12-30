import assert from 'node:assert/strict';
import { makeHealth, maxHp, totalHp } from '../shared/sim/health.js';
import { applyMed } from '../shared/sim/medicine.js';
import { packHealth, unpackHealth } from '../shared/net/protocol.js';
import { healthBars, healthTotals, foodWater } from '../client/ui/healthBars.js';

const health=makeHealth();
const report=()=>healthTotals(unpackHealth(packHealth(health)));
assert.equal(healthTotals(null),null);
assert.deepEqual(report(),{hp:maxHp(),max:maxHp()});
const calf=health.parts.leftCalf,prior=calf.max;
calf.hp=0;calf.blacked=true;
health.parts.thorax.hp-=15;
assert.deepEqual(report(),{hp:totalHp(health),max:maxHp()});
applyMed({fixes:['blacked'],keep:.65},{left:1},health,'leftCalf');
const reduced=maxHp()-prior+calf.max;
assert(reduced<maxHp());
assert.deepEqual(report(),{hp:totalHp(health),max:reduced});
for(const part of Object.values(health.parts))part.hp=part.max;
assert.deepEqual(report(),{hp:reduced,max:reduced});

// Verify the numbers and warnings can change independently, including when
// blood regenerates but no part HP changes or a spectator has no reading.
const element=()=>({nodeType:1,style:{},dataset:{},children:[],
  setAttribute(k,v){this[k]=String(v);},append(child){this.children.push(child);}});
globalThis.document={createElement:element,createElementNS:element};
try{
  for(const labels of [true,false]){
    const supply=foodWater(labels);
    for(const [food,water,a,b] of [[100,30,'food','water'],[29.5,0,'food warn','water bad'],[0,2,'food bad','water warn'],[42.1,90,'food','water']]){
      supply.update({food,water});
      assert.equal(supply.food.className,a);
      assert.equal(supply.water.className,b);
      assert.equal(supply.food.children.at(-1).textContent,Math.ceil(food)+'%');
      assert.equal(supply.water.children.at(-1).textContent,Math.ceil(water)+'%');
    }
    supply.update(null);
    assert.equal(supply.food.children.at(-1).textContent,'—');
  }
  const meters=healthBars(),[hp,blood]=meters.el.children;
  const width=row=>row.children[1].children[0].style.width;
  for(const [n,level] of [[100,'normal'],[90,'normal'],[89,'low'],[65,'low'],[64,'critical'],[0,'critical'],[92,'normal']]){
    meters.update(health.parts,n);
    assert.equal(blood.dataset.level,level);
    assert.equal(width(blood),n+'%');
    assert.equal(width(hp),'100%');
    assert.equal(hp['aria-valuetext'],reduced+'/'+reduced);
  }
  meters.update(health.parts,undefined);
  assert(blood.hidden&&!hp.hidden);
  for(const part of Object.values(health.parts))part.hp=0;
  meters.update(health.parts,100);
  assert(!blood.hidden);
  assert.equal(width(hp),'0%');
  assert.equal(hp.dataset.level,'critical');
  assert.equal(width(blood),'100%');
  meters.update(null,null);
  assert(meters.el.hidden);
}finally{delete globalThis.document;}
console.log('Live HP, surgery, blood warnings, recovery and missing readings passed.');
