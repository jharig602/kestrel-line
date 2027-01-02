import { newWardrobe, wornLook } from '../../shared/data/clothing.js';
import { operatorLook } from '../operatorLook.js';
import { portraitFinish } from './portraitFinish.js';
import { weaponLengths } from './people.js';
import { meshFaces, appearance } from './weaponMesh.js';
import { fieldModel, finishes } from '../ui/fieldModels.js';
import { rosterLook, publicMag } from './rosterLook.js';
export { rosterLook };

// A single posed contractor, separate from the raid's actor cache. Each
// angle is a still. Never resize or draw into the live game's framebuffer.
import { THREE as T } from './surface.js';
import { makePerson } from './people.js';
import { finishEntry } from './entry.js';
import { STANCE } from "../../shared/sim/actor.js";

// The roster retires each scene before opening the next. Keep just one
// material alive briefly so Three can reuse its linked program. Never
// share a portrait's material, lights, actor or target with another.
const lastCloth = new WeakMap();
function retireCloth(gl,mat) {
  lastCloth.get(gl)?.();
  const release=()=>{
    clearTimeout(timer);
    lastCloth.delete(gl);
    mat.dispose();
  };
  const timer=setTimeout(release,3000);
  lastCloth.set(gl,release);
}

export function kitLook(p) {
  const e = p.inv.equip;
  return operatorLook(1, 'pmc', p, e, e.primary || e.secondary || e.sidearm);
}

// Build the same bevels as the ground model in native weapon units.
// Scaling the points first leaves the raised edges in metres instead.
export function stowedGeometry(gun){
  const len=weaponLengths[gun.id];
  if(!len||!finishes[gun.id])return null;
  const obj=appearance(gun.id,gun.mods,publicMag(gun));
  const raw={p:[],n:[],c:[],i:[],uv:[]};
  meshFaces(raw,fieldModel(obj,false,true),(x,y,z)=>[x,z,-y],false,3,gun.id);
  const geo=new T.BufferGeometry();
  for(const [key,attr] of [['p','position'],['c','color'],['n','normal']])
    geo.setAttribute(attr,new T.Float32BufferAttribute(raw[key],3));
  geo.setIndex(raw.i);
  const width=gun.slot==='sidearm' ? .00149 : .00197;
  geo.scale(len/finishes[gun.id][0],width,width);
  geo.translate(-len/2,0,0);
  return geo;
}

// Guns that aren't in hand follow the chest or thigh bone of this still.
// They never enter the live actor cache or change the raid silhouette.
function stowedWeapons(actor,card){
  const guns=card.gear.filter(row=>row.mods);
  const extra=[],bones=actor.mesh.skeleton.bones;
  for(const gun of guns.slice(1)){
    const holster=gun.slot==='sidearm',geo=stowedGeometry(gun);
    if(!geo)continue;
    const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,side:T.DoubleSide});
    const mesh=new T.Mesh(geo,matte);
    // Model axes are length, thickness, height. Rotate to point the
    // muzzle down the thigh or up alongside the left pack strap.
    mesh.rotateX(holster ? .08 : -.19);
    mesh.rotateZ(holster ? -1.5 : 1.48);
    mesh.rotateX(Math.PI/2);
    if(holster){
      mesh.position.set(.01,-.12,.131);
      bones[4].add(mesh);
    }else{
      mesh.position.set(card.gear.some(i=>i.slot==='backpack') ? -.32 : -.19,.13,-.241);
      bones[1].add(mesh);
    }
    extra.push(()=>{mesh.removeFromParent();geo.dispose();matte.dispose();});
  }
  return ()=>extra.forEach(release=>release());
}

export function studio(gl, profile) {
  const scene = new T.Scene();
  const mat = new T.MeshStandardMaterial({ vertexColors:true, roughness:.72 });
  const card=profile.inspection;
  const look=card?.looks||(card?rosterLook(card):kitLook(profile));
  // Inspected players carry public clothing, even when the card has no
  // local profile. Give them the same fitted hood and sleeves as their kit.
  const operator=card?.looks ? look[1]==='player'&&!!look[10] : !card||card.own||card.role==='contractor';
  const portrait=look.slice();
  if(operator&&!look[10])portrait[10]=wornLook({wardrobe:newWardrobe()});
  const actor=makePerson(scene,portrait,{me:operator,studio:mat});
  const clearStowed=card&&stowedWeapons(actor,card);
  actor.update({ x:0, y:0, z:0, aim:0, stance:STANCE.STAND }, .35);
  const light = (color, power, x, y, z) => {
    const lamp = new T.DirectionalLight(color, power);
    lamp.position.set(x,y,z);
    scene.add(lamp);return lamp;
  };
  scene.add(new T.HemisphereLight(0xdceaff,0x907b6a,1.21));
  // Warm key, cool sky and a weaker return from the floor.
  const key=light(0xffe6ce, 3.18, -3.3,4.2,4.6);
  key.target.position.y=.95;scene.add(key.target);
  key.castShadow=true;key.shadow.mapSize.setScalar(profile.lineup?512:1024);
  key.shadow.bias=-.00032;key.shadow.normalBias=.003;
  Object.assign(key.shadow.camera,{left:-1.6,right:1.6,bottom:-1.6,top:1.6,near:3,far:10});
  key.shadow.camera.updateProjectionMatrix();
  light(0xb5d8f5, 3.65, 2,3,-4);
  light(0xffd2a1, .86, -3,0,-2);
  // Low, broad fill keeps the eyes readable under a cap brim.
  light(0xffeee1, 1.3, 2.9,1.55,5.4);

  const w = profile.lineup || innerHeight < 540 ? 360 : 768, h = w * 1.25;
  const target = new T.WebGLRenderTarget(w,h,{ samples:2, colorSpace:T.SRGBColorSpace });
  const camera = new T.OrthographicCamera(-.91,.91,1.1375,-1.1375,.1,16);
  camera.position.set(0,1.65,6);
  camera.lookAt(0,1,0);
  const finish=portraitFinish(mat,target,camera);
  const data = new Uint8Array(w*h*4);
  const bitmap = document.createElement('canvas');
  bitmap.width=w; bitmap.height=h;
  const ctx = bitmap.getContext('2d');
  const frame = new ImageData(new Uint8ClampedArray(data.buffer),w,h);
  let closed = false, pending = false, prepared = false;
  // A fresh portrait can follow hundreds of terrain draws. Yield after
  // building the actor and return the shared framebuffer before any await.
  async function warmPortrait(){
    await new Promise(resolve=>setTimeout(resolve,0));
    if(closed)return;
    const old=gl.getRenderTarget(),face=gl.getActiveCubeFace(),mip=gl.getActiveMipmapLevel();
    let programs,materials;
    try{
      gl.setRenderTarget(target);
      if(gl.extensions.has('KHR_parallel_shader_compile'))programs=gl.compileAsync(scene,camera);
      else materials=gl.compile(scene,camera);
    }finally{
      gl.setRenderTarget(old,face,mip);
    }
    if(materials){
      // Without parallel compilation, compileAsync resolves on a timer.
      // Resolve first-use queries before a shadow draw can block them.
      await finishEntry(gl.getContext(),()=>!closed,()=>new Promise(resolve=>setTimeout(resolve,8)));
      if(closed)return;
      for(const m of materials)gl.properties.get(m).currentProgram?.getUniforms?.();
      await new Promise(resolve=>setTimeout(resolve,0));
    }else await programs;
    prepared=!closed;
  }
  function release() {
    clearStowed?.();
    actor.remove();
    actor.mesh.geometry.dispose();
    finish.dispose();
    key.shadow.dispose();
    target.dispose();
    if(profile.lineup&&prepared)retireCloth(gl,mat);
    else mat.dispose();
  }
  return {
    async draw(canvas, angle) {
      if (pending || closed) return;
      pending = true;
      try {
        if(!prepared&&profile.inspection){
          await warmPortrait();
          if(closed)return;
        }
        actor.root.rotation.y = angle;
        // Leave space ahead of long barrels as the inspection turns.
        // Translate the orthographic camera along its right axis so
        // clothing detail stays at a consistent scale through the turn.
        const edge=actor.look?.[2] ? actor.muzzle().x : 0;
        camera.position.x=Math.sign(edge)*Math.max(0,Math.abs(edge)-.81);
        const alpha = gl.getClearAlpha(), old = gl.getRenderTarget(), face = gl.getActiveCubeFace(), mip = gl.getActiveMipmapLevel();
        let ready;
        try {
          gl.setClearAlpha(0);
          finish.draw(gl,scene);
          gl.setRenderTarget(target);
          gl.render(scene,camera);
          ready = gl.readRenderTargetPixelsAsync(target,0,0,w,h,data);
        } finally {
          gl.setClearAlpha(alpha); gl.setRenderTarget(old,face,mip);
        }
        await ready;
        if (closed) return;
        if (gl.getContext().isContextLost()) throw Error('Graphics context unavailable');
        ctx.putImageData(frame,0,0);
        canvas.width=w; canvas.height=h;
        const g=canvas.getContext('2d');
        g.setTransform(1,0,0,-1,0,h);
        g.drawImage(bitmap,0,0);
      } finally {
        pending=false;
        if (closed) release();
      }
    },
    dispose() {
      if (closed) return;
      closed=true;
      if (!pending) release();
    },
  };
}
