import assert from 'node:assert/strict';
import {Wild} from '../client/render/wild.js';

// At each stem, the three vertices run from one edge of the folded
// branch to the other. A snow cap must use the same orientation as its
// own needles, or the flakes bridge the gaps between the forks.
for(const bare of [true,false]){
  const wild=new Wild(bare);
  const triangleLimit=bare ? {fir:860,juniper:162} : {fir:1428,juniper:242};
  for(const kind of ['fir','juniper'])for(let i=0;i<4;i++){
    const r=(i+.01)/997;
    wild.add(kind,1,3,0,{r}).add(kind,4,8,0,{r});
  }
  for(const {kind,geo,at} of wild.beds.values()){
    const {uv,color,position}=geo.attributes;
    assert(geo.index.count/3<=triangleLimit[kind]);
    assert.notEqual(at[0][2],at[1][2],'shared geometry needs stable individual tints');
    const fans=[0,0];
    let caps=0,stem;
    for(let i=0;i<uv.count;i+=3){
      const u=uv.getX(i);
      const cap=u>.5;
      if(Math.abs(u-(cap ? .502 : .002))>1e-5)continue;
      assert.equal(uv.getY(i+1),.5);
      const sign=Number(uv.getY(i)>.5);
      if(cap){
        assert.equal(uv.getY(i),uv.getY(stem));
        assert(Math.abs(position.getY(i+1)-position.getY(stem+1)-.035)<1e-5);
        caps++;
      }else{
        stem=i;
        fans[sign]++;
        let tip=i+3;
        while(tip<uv.count && uv.getX(tip)<.497)tip+=3;
        assert(uv.getX(tip)<.5,'spray crossed into snow atlas');
        assert(color.getY(tip+1)>color.getY(stem+1)*4,'tips need separation from shaded roots');
      }
    }
    assert(Math.min(...fans)>.22*(fans[0]+fans[1]),kind+' lost mirrored fans');
    assert.equal(caps>0,!bare);
  }
}
console.log('Conifer and juniper tips, mirrored sprays, matched snow and triangle budgets passed.');
