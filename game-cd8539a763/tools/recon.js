// Offline, from a blank same-origin page. Use ?scale=long for expanded
// districts. Never pass a live scene, inventory, actors or assigned exits.
import { THREE as T, U } from '../client/render/surface.js';
import { buildLevel } from '../client/render/level.js';
import { loadMap } from '../shared/world/maps/index.js';
import { frame,pixelsPerMetre } from '../client/ui/recon.js';
import {slices,outline} from '../client/ui/cutaway.js';

// Pass interiors=true to capture only the upper floors and basement.
export async function photograph(id,save,interiors=false){
  const map=loadMap(id);
  await document.fonts.ready;
  const gl=new T.WebGLRenderer({preserveDrawingBuffer:true});
  gl.shadowMap.enabled=true;
  gl.shadowMap.type=T.PCFShadowMap;
  gl.toneMapping=T.ACESFilmicToneMapping;
  gl.toneMappingExposure=1.22;
  gl.setClearColor(0x101a20);
  const scene=new T.Scene(),level=buildLevel(map,[]);
  // Opaque red keeps roofs in place. Green would trigger the raid cutaway.
  const white=new T.DataTexture(new Uint8Array([255,0,255,255]),1,1);
  white.needsUpdate=true;U.uVis.value=white;
  U.uMe.value.set(-100,-100,0,1);U.uHaze.value.set(0,0,0,0);
  U.uTime.value=23.4;
  const sun=new T.DirectionalLight(0xffefd4,3.05);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);
  sun.shadow.normalBias=.045;sun.shadow.bias=-.00015;
  scene.add(level.root,sun,sun.target,new T.HemisphereLight(0xcce3ff,0xb9a884,1.60));
  try {
    // Bake the full vector layer at atlas density for this still image.
    for(const f of level.floors){
      const c=f.chartPaint,g=c.getContext('2d');
      g.save();g.setTransform(c.width/map.w,0,0,c.height/map.h,0,0);
      c.drawLines(g);g.restore();
    }
    const spec=slices(map),strip=document.createElement('canvas');
    if(interiors){strip.width=spec.w*pixelsPerMetre;strip.height=spec.h*pixelsPerMetre;}
    const floors=interiors?map.floors.map((_,z)=>z).slice(1):[map.light==='dark'?0:null];
    for(const z of floors){
      const bounds=frame(map,z??0,z===null);
      const {w,h}=bounds,x=bounds.x+w/2,y=bounds.y+h/2;
      const scale=pixelsPerMetre;
      gl.setSize(Math.round(w*scale),Math.round(h*scale),false);
      level.surveyFloor(z);
      const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,450);
      cam.position.set(x,270,y);cam.up.set(0,0,-1);cam.lookAt(x,0,y);
      sun.position.set(x-140,235,y-165);sun.target.position.set(x,0,y);
      const span=Math.hypot(w,h)*.51;
      Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:1000});
      sun.shadow.camera.updateProjectionMatrix();
      gl.render(scene,cam);
      if(interiors){
        if(gl.getContext().isContextLost())throw Error('Capture failed');
        const g=strip.getContext('2d'),box=spec.levels[z];
        g.save();g.scale(scale,scale);g.translate(-box.x,box.top-box.y);
        g.clip(outline(map.floors[z]).mask);
        g.drawImage(gl.domElement,box.x,box.y,w,h);
        g.restore();continue;
      }
      let shown=gl.domElement;
      if(id==='tram'){
        // The plan is what matters here; the trees around the shed only dazzle.
        const c=document.createElement('canvas'),g=c.getContext('2d'),k=8*16+2*12;
        c.width=shown.width;c.height=shown.height;
        g.filter='brightness(.16) saturate(.4)';g.drawImage(shown,0,0);g.filter='none';
        const a=[k-2,k-4,c.width-2*k+4,c.height-2*k+4];
        g.drawImage(shown,...a,...a);shown=c;
      }
      const photo=shown.toDataURL('image/webp',.78);
      if(gl.getContext().isContextLost()||!photo.startsWith('data:image/webp'))throw Error('Capture failed');
      if(!save)return photo;
      await save(bounds.file,photo);
    }
    if(interiors&&floors.length){
      const photo=strip.toDataURL('image/webp',.88);
      if(!photo.startsWith('data:image/webp'))throw Error('Capture failed');
      if(!save)return photo;
      await save(spec.file,photo);
    }
  }finally{
    level.dispose();gl.dispose();white.dispose();gl.forceContextLoss();
  }
}
