// The lodge and the actual practice level share a depth buffer. Move the
// camera, never the map, so floor UVs, baked light and cover stay registered.
import {THREE as T,U} from './surface.js';
import {buildLevel} from './prior-level.js';
import {mountTargets} from './targets.js';
import {yard} from '../../shared/sim/practice.js';
import {lineX,lineY} from '../../shared/camp.js';
import {firingPoint} from '../../shared/world/practiceYard.js';
import {rangeSky} from '../rangeWeather.js';
import {surfaceClimate} from '../accumulation.js';

const copied=v=>v?.isVector2||v?.isVector3||v?.isVector4?v.clone():v;
// Rendering must be synchronous within this scope. Restore all borrowed
// uniforms before another frame, including a raid started during warmup.
function borrow(){
  const saved=['uSize','uWindow','uMe','uFocus','uHaze','uYear','uClimate','uSettled','uStorm','uSky',
    'uVis','uTerrain','uRegionID','uCloud','uDetail','uSurvey','uShownCount','uIn'].map(key=>{
    const slot=U[key],v=slot.value;slot.value=copied(v);return [slot,v];
  });
  return {saved,restore(){for(const [slot,v] of saved)slot.value=v;}};
}
const standAt=(root,steel,map,keep)=>keep(mountTargets({root},{steel,world:{map,tick:0},targets:[{a:{x:18.5,y:14.5}}]},false));

// Build the yard and hand its programs to the driver. They are the raid's own and take some
// seconds the first time, so the page must not wait for them: draw once `ready` has settled.
export function prepareYard(gl,cam,{range},keep){
  const loan=borrow();
  try{
    const map=yard(range),level=keep(buildLevel(map,[],innerWidth<900,true));
    const scene=new T.Scene(),camera=cam.clone();
    camera.position.add(new T.Vector3(firingPoint.x-lineX,.39,firingPoint.y-lineY));
    camera.updateMatrixWorld();
    keep(mountTargets(level,{steel:!!range,world:{map,tick:0},targets:[]}));
    level.shelter(5,14,1); // Cut away the firing shelter above the walking aisle.
    level.centreLines(firingPoint.x,firingPoint.y,0);
    const light=new T.DirectionalLight(0xfff0cf,2.1);
    light.position.set(-19,51,-20);light.castShadow=true;
    light.target.position.set(map.w/2,0,map.h/2);light.position.add(light.target.position);
    Object.assign(light.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:.5,far:110});
    light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.027;keep(light.shadow);
    scene.add(level.root,light,light.target,new T.HemisphereLight(0xd7e9ff,0x8a7164,1.1));
    const yardNow=loan.saved.map(([slot])=>[slot,copied(slot.value)]);
    const ready=[];
    if(gl.extensions.has('KHR_parallel_shader_compile')){
      ready.push(gl.compileAsync(scene,camera));
      // The single stands are drawn without shadows, which is another set of programs.
      const root=new T.Group();scene.remove(level.root);scene.add(root);light.castShadow=false;
      for(const steel of [false,true])standAt(root,steel,map,keep);
      ready.push(gl.compileAsync(scene,camera));
      scene.remove(root);scene.add(level.root);light.castShadow=true;
    }
    return {map,level,scene,camera,light,yardNow,ready:Promise.all(ready)};
  }finally{loan.restore();}
}

export function renderYard(gl,cam,{worldTime},keep,{map,level,scene,camera,light,yardNow}){
  const old=gl.autoClear,loan=borrow();
  try{
    for(const [slot,v] of yardNow)slot.value=copied(v);
    const vis=keep(new T.DataTexture(new Uint8Array([255,255,255,255]),1,1));
    vis.needsUpdate=true;U.uVis.value=vis;U.uSurvey.value=1;U.uShownCount.value=0;U.uIn.value=0;
    U.uFocus.value.set(map.w/2,map.h/2);U.uHaze.value.set(0,0,0,0);
    U.uMe.value.set(firingPoint.x,firingPoint.y,0,0);
    const sky=rangeSky(worldTime??Date.now()),c=surfaceClimate(sky.climate,sky.deposits);
    U.uYear.value.set(c.green,c.leaf,c.snow,c.bloom);
    U.uClimate.value.set(c.moisture,c.degrees,c.pack,1);
    U.uSettled.value.set(sky.deposits?.water??0,sky.deposits?.powder??0);
    U.uStorm.value.set(sky.wet||0,sky.wind||0,0,.6);
    U.uSky.value.set(sky.cloud||0,sky.mist||0,sky.rain||0,sky.snow||0);
    gl.autoClear=false;
    gl.render(scene,camera);
    // Capture one of each real stand independently. The walk controller can
    // now move the targets every tick without baking ghosts into the ground.
    scene.remove(level.root);
    light.castShadow=false;
    const rt=keep(new T.WebGLRenderTarget(96,96,{colorSpace:T.SRGBColorSpace}));
    const bg=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha(),prior=gl.getRenderTarget();
    const plateCamera=new T.OrthographicCamera(-1,1,1,-1,.5,60);
    plateCamera.quaternion.copy(cam.quaternion);
    plateCamera.position.set(18.5,1.25,14.5);plateCamera.translateZ(18);
    try{
      gl.setRenderTarget(rt);gl.setClearColor(0,0);
      return [false,true].map(steel=>{
        const root=new T.Group();
        scene.add(root);
        standAt(root,steel,map,keep).update(firingPoint);
        gl.clear();gl.render(scene,plateCamera);scene.remove(root);
        const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
        const ctx=canvas.getContext('2d'),image=ctx.createImageData(96,96);
        gl.readRenderTargetPixels(rt,0,0,96,96,new Uint8Array(image.data.buffer));
        ctx.putImageData(image,0,0);
        return canvas;
      });
    }finally{
      gl.setClearColor(bg,alpha);gl.setRenderTarget(prior);
    }
  }finally{
    gl.autoClear=old;
    loan.restore();
  }
}
