// Offline aerial photography. Run from a separate, blank page on the game
// origin. Only buildLevel's static scenery gets added. No actors, drops,
// extraction markings, weather, visibility masks or saved state.
import { THREE as T, U } from '../client/render/surface.js';
import { buildLevel } from '../client/render/level.js';
import { loadMap } from '../shared/world/maps/index.js';

export async function photograph(id){
  const map=loadMap(id),w=map.w+32,h=map.h+32;
  const scale=Math.min(10,3650/Math.max(w,h),Math.sqrt(8500000/(w*h)));
  const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  gl.setSize(Math.round(w*scale),Math.round(h*scale),false);
  gl.shadowMap.enabled=true;
  gl.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(), level=buildLevel(map,[]);
  const white=new T.DataTexture(new Uint8Array([255,0,255,255]),1,1);
  white.needsUpdate=true;U.uVis.value=white;
  U.uHaze.value.set(0,0,0,0);
  for(const [i,f] of level.floors.entries())f.group.visible=!map.floors[i].basement;
  const x=map.w/2,y=map.h/2;
  const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,450);
  cam.position.set(x,270,y);cam.up.set(0,0,-1);cam.lookAt(x,0,y);
  const sun=new T.DirectionalLight(0xffefd4,3.05);
  sun.position.set(x-140,235,y-165);
  sun.target.position.set(x,0,y);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(4096);
  const span=Math.hypot(w,h)*.51;
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:650});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.045;sun.shadow.bias=-.00015;
  scene.add(level.root,sun,sun.target,new T.HemisphereLight(0xcce3ff,0xb9a884,1.62));
  await document.fonts.ready;
  gl.render(scene,cam);
  const photo=gl.domElement.toDataURL('image/webp',.73);
  level.dispose();gl.dispose();white.dispose();gl.forceContextLoss();
  return photo;
}
