import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { MAT } from '../shared/sim/materials.js';
import { impactKind, landing } from '../client/shotDebris.js';
import { impact, debris, skip, casing, place, GUNS } from '../client/synth.js';

function measure(x, rate) {
  let power=0, peak=0;
  for (const v of x) {
    peak=Math.max(peak,Math.abs(v));
    power+=v*v;
  }
  assert(peak>0 && peak<1);
  let t=0, left=.95*power;
  while (left>0) left-=x[t++]**2;
  return {peak,power,t95:Math.round(1000*t/rate)};
}
for (const [mat,kind] of [[MAT.TREE,'wood'],[MAT.PLYWOOD,'wood'],[MAT.SHEET,'steel'],
  [MAT.BRICK,'brick'],[MAT.ROCK,'earth'],[MAT.GLASS,null],[MAT.SNOWBANK,null]]) {
  assert.equal(impactKind(mat),kind);
}
for (const gun of Object.values(WEAPONS)) {
  const result=landing(gun,'road',GUNS[gun.id].act[2] || .035,.5);
  if (gun.cylinder) assert.equal(result,undefined);
  else assert(result.at>.36 && result.at<1.5 && result.g<=.05);
}
for (const rate of [44100,48000]) {
  const times={};
  for (const kind of ['hard','steel','wood','brick','earth']) {
    const values=[];
    for (let i=0;i<8;i++) {
      const x = kind==='hard' ? impact(rate,makeRng(i)) : debris(rate,makeRng(i),kind);
      const {peak,t95}=measure(x,rate);
      assert(peak<=.901);
      values.push(t95);
    }
    times[kind]=values.sort((a,b)=>a-b)[4];
    if(kind!=='hard') assert(times[kind]>times.hard*3 && times[kind]<310);
  }
  assert(measure(skip(rate,makeRng(23)),rate).t95<110);
  const levels={};
  for (const surface of ['metal','tile','wood','grass','snow']) {
    const drop=landing(WEAPONS['pistol-mk3'],surface,.04,.4);
    const x=casing(rate,makeRng(11),drop.key.slice(5));
    const {peak,t95}=measure(x,rate);
    levels[surface]=Math.round(20*Math.log10(peak*drop.g));
    assert(levels[surface]<-24);
    assert(['grass','snow'].includes(surface) ? t95<35 : t95>45);
  }
  assert(levels.snow<levels.grass && levels.grass<levels.metal);
  for(const [name,times] of [['hall',[.032,.057,.084]],['yard',[.034,.058,.121]]]) {
    const pair=place(rate,makeRng(4127),name);
    const energy=pair.reduce((sum,ear)=>sum+measure(ear,rate).power,0);
    assert(Math.abs(energy-2)<.0001);
    for(const time of times) {
      const i=Math.round(time*rate);
      const peak=Math.max(...pair.map(ear=>Math.abs(ear[i])));
      assert(peak>.038, name+' weak wall return '+time);
    }
  }
  console.log(rate,'ms to 95% energy',times,'case peak dBFS before ducking',levels);
}
