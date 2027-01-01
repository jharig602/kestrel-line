import assert from 'node:assert/strict';
import {THREE,surface,matte} from '../client/render/surface.js';
import {shaftGeometry,sunShafts} from '../client/render/sunShafts.js';
import {roomData} from '../client/render/roomDay.js';
import {DECK} from '../shared/sim/deck.js';
import {MAT} from '../shared/sim/materials.js';

// At each wall orientation the centre of a window encodes zero lateral
// offset one cell in. Bricking it in must clear the entire room.
for(const [side,[dx,dy]] of [[1,0],[0,1],[-1,0],[0,-1]].entries()){
  const w=13,h=w,n=w*h,cells=new Uint8Array(n),base=new Uint8Array(n);
  const floor={w,h,walls:{cells,w,h},surface:base,deck:new Uint8Array(n).fill(DECK.SOLID)};
  const zone={id:'lit',z:0,x0:2,x1:10,y0:2,y1:10,surface:'wood'};
  const map={floors:[floor],zones:[zone],containers:[],extracts:[],posts:[],spawns:[]};
  for(let x=2;x<=10;x++)for(let y=2;y<=10;y++){
    base[y*w+x]=2;
    if(Math.max(Math.abs(x-6),Math.abs(y-6))===4)cells[y*w+x]=MAT.BRICK;
  }
  const step=dx+w*dy,opening=6*w+6-4*step;
  const read=()=>roomData(map,0,base).data;
  for(const [mat,expected] of [[MAT.GLASS,side*30+3],[MAT.OPEN,120+side*30+3],[MAT.BRICK,0]]){
    cells[opening]=mat;
    const data=read();
    assert.equal(data[4*(opening+step)+1],expected);
    if(!expected)assert(!data.some((v,i)=>i%4===1&&v));
  }
  cells[opening]=MAT.GLASS;cells[opening+step]=MAT.BRICK;
  assert.equal(read()[4*(opening+step*2)+1],0);
}
const shader={...THREE.ShaderLib.standard,uniforms:{}};
surface(matte(),{ground:{}}).onBeforeCompile(shader);
const src=shader.fragmentShader;
assert(src.includes(shaftGeometry));
assert(src.includes(sunShafts));
assert(src.indexOf(sunShafts)>src.indexOf('gl_FragColor.rgb = mix(c, uHaze.rgb'));
assert(THREE.ShaderChunk.shadowmap_pars_vertex.includes('uniform mat4 directionalShadowMatrix'));
assert.match(sunShafts,/defined\(GROUND\) && COUNTRY == 0/);
for(const term of ['min(seen.g,v)','uTubes.z','uNight','uSurvey','uClimate.w','uIn<.5','uStorey==0.'])
  assert(sunShafts.includes(term),term);
assert.doesNotMatch(sunShafts,/discard|gl_FragDepth|uVis|gl_FragColor\.a|uShown|uMe/);
assert(!/uniform sampler/.test(shaftGeometry));
console.log('All four opening orientations, obstruction, visibility and light guards passed');
