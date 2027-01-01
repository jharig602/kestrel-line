// Check the actual shader splice against the pinned Three release, then
// exercise both sides of the quarry's visual edge without changing the map.
import assert from 'node:assert/strict';
import {THREE,matte,surface,Builder} from '../client/render/surface.js';
import {loadMap} from '../shared/world/maps/index.js';
import {shoreline} from '../client/render/perimeter.js';
import {roadLayout} from "../client/render/roadLayout.js";
import {quarryShoulders,wheelWear} from '../client/render/shoulders.js';
import {seasonGround} from '../client/render/yearSurface.js';

const chunk=THREE.ShaderChunk.lights_fragment_begin;
for(const options of [{ground:{}},{country:1},{country:2},{country:3},{rim:true}]){
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  surface(matte(),options).onBeforeCompile(shader);
  const source=shader.fragmentShader;
  assert.equal(source.includes('groundPenumbra( directionalShadowMap'),!!options.ground);
  assert.equal(THREE.ShaderChunk.lights_fragment_begin,chunk);
  assert(source.includes('open*smoothstep(.2,.96,min(seen.g,seen.r))'));
  if(options.country===2){
    assert(source.includes(seasonGround));
    assert(!seasonGround.includes('#if COUNTRY != 2'));
    assert(seasonGround.includes('outside=1.-smoothstep(.015,.39,vFaceUV.x)'));
    assert(source.indexOf(seasonGround)<source.indexOf('vec3 stream=mix'));
    assert(source.includes('if(uClimate.w<.5)a.rgb='));
  }
}
// The secondary response is map-specific and uses the same visibility
// weight as the existing fill. No extra texture reads on the phone path.
const stage={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(stage);
const fragment=stage.fragmentShader;
const extra=fragment.slice(fragment.indexOf('#if defined(FOGGED) && !defined(ROOF)'),
                           fragment.indexOf('// Cloud going over'));
assert(extra.includes('if(uRegionID==4. && strength>0.)'));
assert(extra.includes('lowLight*strength*clearAir'));
assert(extra.includes('smoothstep(.015,.39,vFaceUV.x)'));
assert(!extra.includes('texture'));
assert(fragment.includes('!defined(RIM) && COUNTRY != 3'));
assert(fragment.includes('max(uYear.z,uSettled.y)'));
assert(fragment.includes('max(uSky.z,uSky.w)'));

// A brighter input must never produce a darker pixel. The largest slope
// of smoothstep over [a,b] is 1.5/(b-a), including at a grazing normal.
const [lo,hi]=extra.match(/lowLight=1.-smoothstep\(([.\d]+),([.\d]+)/).slice(1).map(Number);
const ceiling=Number(extra.match(/min\(diffuseColor.rgb,vec3\(([.\d]+)\)/)[1]);
const [bounce,sky,albedo]=[...extra.matchAll(/vec3\(([.\d]+),([.\d]+),([.\d]+)\)/g)].map(m=>m.slice(1).map(Number));
for(let i=0;i<3;i++){
  const lift=Math.max(bounce[i],sky[i])+ceiling*albedo[i];
  assert(lift>0 && lift*1.5<hi-lo);
}
const m=loadMap('quarry'),f=m.floors[0],surfaces=[f.deck,f.walls.cells,f.surface,m.land.overWater];
const originals=surfaces.map(s=>s.slice());
function sample(){
  const washes=[],ppm=20,seen=new Set();
  const original=globalThis.document;
  let gradients=0;
  const ink={
    createRadialGradient(x,y,zero,u,v,r){
      assert(x===u&&y===v&&zero===0&&r>.4&&r<1.4);
      gradients++;
      return {addColorStop(){}};
    },
    setTransform(...args){assert(args.every(Number.isFinite))},
    fillRect(...args){assert(args.every(Number.isFinite))}
  };
  const g={
    canvas:{width:f.w*ppm},
    save(){},restore(){},translate(){},
    drawImage(sheet,u,v,w,h,x,y,dx,dy){
      assert([u,v,w,h].every(Number.isInteger));
      assert(u>=0&&v>=0&&u+w<=sheet.width&&v+h<=sheet.height);
      assert(Math.abs(w-dx*ppm)<1e-8&&Math.abs(h-dy*ppm)<1e-8);
      for(const a of [x,y])assert(Math.abs(Math.round(a*ppm)-a*ppm)<1e-8);
      seen.add([u,v].join());
      washes.push([x+dx/2,y+dy/2,dx]);
    }
  };
  try{
    globalThis.document={createElement:()=>({getContext:()=>ink})};
    quarryShoulders(g,m);
  }finally{
    if(original===undefined)delete globalThis.document;else globalThis.document=original;
  }
  assert(gradients<=48&&seen.size>=32,'Cache varied shoulder stamps');
  return washes;
}
const patches=sample();
assert.deepEqual(sample(),patches);
const local=patches.filter(([x,y])=>Math.hypot(x-160,y-74)<8);
assert(local.length>=12,'Missing broken shoulder on the east rim');
const debris=[];
shoreline(m,new Builder(),{
  add(kind,x,y,z){
    if(x>140&&x<150&&y>65&&y<79&&z>0)debris.push(kind);
  }
},new Builder(),(x,y)=>Math.abs(Math.sin(x*97+y*17)));
assert(debris.includes('stone')&&debris.includes('grass'));
assert.deepEqual(surfaces,originals);
console.log('Sun shader isolated to the floor, dry bank shading before water,',local.length,
  'shoulder patches near 160,74 and',debris.length,'east rim plants and stones. Collision intact.');

// Keep the road bake independent of camera motion and preserve all
// survey knots while adding traffic wear at the correct offsets.
function painted(lines){
  const marks=[];
  const g=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{
    get:(o,key)=>o[key]??((...args)=>{
      if(key==='stroke')marks.push([key,g.lineWidth,g.strokeStyle]);
      else if(key!=='setLineDash'){
        assert(args.every(Number.isFinite));
        marks.push([key,...args]);
      }
    })
  });
  for(const line of lines)wheelWear(g,line,()=>({}));
  return marks;
}
for(const id of ['mill','blackpine']){
  const lines=roadLayout(loadMap(id)),snapshot=structuredClone(lines),marks=painted(lines);
  assert(marks.some(([name])=>name==='stroke'));
  assert(marks.some(([name])=>name==='fillRect'));
  if(id==='mill')assert(marks.some(([name])=>name==='ellipse'));
  assert.deepEqual(marks,painted(lines));
  assert.deepEqual(lines,snapshot);
}
