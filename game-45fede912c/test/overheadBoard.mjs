import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dockSignage} from '../client/render/crossingKit.js';
import {Builder} from '../client/render/surface.js';

const level=readFileSync(new URL('../client/render/level.js',import.meta.url),'utf8');
assert(level.includes('dockSignage(props,mesh,skin,disposables,['));
const match=level.match(/\['DRY DOCK   9',[^\]]+\]/);
assert(match);
const dock=JSON.parse(match[0].replaceAll("'",'"'));
const shop=['ENGINE    SHED',214,7.7,129.74,11.32,1.21,'#702e21'];
const old=globalThis.document;
try{
 for(const signs of [[dock,shop],[dock,shop,shop,shop],[dock]]){
  const labels=[],parts=[],resources=[],street=new Builder();
  globalThis.document={createElement(tag){
   assert.equal(tag,'canvas');
   const ctx={fillRect(){},strokeRect(){},fillText(name){labels.push([name,this.font]);}};
   return {getContext(){return ctx;}};
  }};
  dockSignage(street,(b,mat,opts={})=>parts.push({b,mat,opts}),(o={},s={})=>({o,s}),resources,signs);
  assert.equal(labels.length,signs.length);
  assert.equal(labels[0][1],'bold 119px serif');
  assert(labels.slice(1).every(x=>x[1]==='bold 90px sans-serif'));
  assert.equal(resources.length,signs.length===1?1:2);
  const lifted=parts.filter(p=>p.mat.s.roof===6);
  assert.equal(lifted.length,2);
  const plate=lifted.find(p=>p.opts.cast!==false),face=lifted.find(p=>p.opts.cast===false);
  assert(plate.mat.s.grime && face.mat.o.map===resources[0]);
  const expected=new Builder();
  const [,x,h,z,w,H,c]=dock;
  expected.box(x,h,z-.13,w,H,.24,c);
  for(const k of ['p','c','n','i'])assert.deepEqual(plate.b[k],expected[k]);
  assert.equal(face.b.p.length,12);
  assert(face.b.uv.every(q=>q>=0&&q<=1));
  assert.equal(street.p.length,(signs.length-1)*expected.p.length);
  assert.equal(parts.filter(p=>!p.mat.s.roof).length,signs.length>1?1:0);
  for(const tex of resources)tex.dispose();
 }
 console.log('Dry Dock 9 face and backing share crane cutaway. Plate, cast shadow, heading and ground signs checked at three stages.');
}finally{
 if(old===undefined)delete globalThis.document;
 else globalThis.document=old;
}
