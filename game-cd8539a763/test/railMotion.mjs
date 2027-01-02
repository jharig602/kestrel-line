import assert from 'node:assert/strict';
import {coachX,railEar} from '../client/railMotion.js';
import {railway} from '../shared/world/rail.js';
import {mapIds} from '../shared/world/maps/index.js';
import {TRAIN} from '../shared/tuning.js';
for(const id of mapIds()){
  for(const kind of ['train','tram']){
    const q=railway(id,kind);
    if(!q)continue;
    const hear=now=>railEar(q,{kind,start:0,now},q.stop);
    assert.equal(hear(TRAIN.ENTRY).dist,0);
    if(kind==='tram'){assert.equal(hear(0).dist,0);continue;}
    assert.equal(coachX(q,0),q.stop.x);
    assert.ok(hear(0).speed>hear(15).speed);
    assert.ok(hear(15).dist>hear(35).dist);
    assert.ok(hear(15).pan*q.direction<0);
    assert.ok(hear(TRAIN.ENTRY+TRAIN.STAND+10).pan*q.direction>0);
  }
}
console.log('Rail motion and stereo placement passed.');
