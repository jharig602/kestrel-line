import { operatorLook } from '../operatorLook.js';
import { fieldCloth } from './fieldCloth.js';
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
  // Bind-space folds, twill, brushed edges and mud. Only the still uses
  // this shader. Keep the live raid's existing material and texture budget.
  mat.onBeforeCompile = shader => {
    const varying = 'varying vec3 clothPoint; varying float clothKind;\n';
    shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nclothPoint=position; clothKind=uv.x;');
    shader.fragmentShader = varying + fieldCloth + shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p = clothPoint;
      float soft = 1. - smoothstep(.1,.8,clothKind);
      diffuseColor.rgb=fieldPrint(diffuseColor.rgb,p,soft);
      // Dye speckle follows the clothing as the wearer turns.
      vec2 cell = floor(vec2(p.x+p.z*.63,p.y-p.z*.24)*410.);
      float grain = fract(52.982 * fract(dot(cell,vec2(.06711,.00584))));
      float u = p.x + p.z*.78;
      float fold = sin(p.y*103. + 2.1*sin(19.*u) + p.z*13.);
      float twill = sin(543.*p.y + u*176.)*(1.-smoothstep(.002,.008,fwidth(p.y)));
      float hem = smoothstep(.70,.88,cos(p.y*56.+u*5.));
      float dirt = 1.-smoothstep(.12,.47,p.y+grain*.06);
      float lens=smoothstep(2.5,3.,clothKind);
      diffuseColor.rgb *= 1. + soft*(.14*fold + .11*twill - .13*hem) + (grain-.5)*mix(.35,.02,lens);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.14,.091,.05),dirt*grain*.42);
      // Keep the amber lens clear of cloth print and metal speckle.
      // The inspection lights drive its reflections through the BRDF.
      diffuseColor.rgb += (1.-soft)*(1.-lens)*max(0.,grain-.90)*.33;
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      float enamel = 1.-smoothstep(.14,.5,abs(clothKind-1.));
      roughnessFactor=mix(.87,.35+.12*grain,enamel);
      roughnessFactor=mix(roughnessFactor,.21,lens);
    `);
  };
  const card=profile.inspection;
  const actor = makePerson(scene, card?.looks||(card?rosterLook(card):kitLook(profile)), // `looks`: somebody from the raid, as they were seen there
    { me:!card?.looks&&(!card||card.own||card.role==='contractor'), studio:mat });
  const clearStowed=card&&stowedWeapons(actor,card);
  actor.update({ x:0, y:0, z:0, aim:0, stance:STANCE.STAND }, .35);
  const light = (color, power, x, y, z) => {
    const lamp = new T.DirectionalLight(color, power);
    lamp.position.set(x,y,z);
    scene.add(lamp);return lamp;
  };
  scene.add(new T.HemisphereLight(0xd9f1ff,0x756556,1.65));
  // One key light resolves the outline of the held gun and gear on the
  // posed actor. Fill and rim use the same lighting setup as before.
  const key=light(0xffe2c2, 3.28, -4,5,3);
  key.target.position.y=.95;scene.add(key.target);
  key.castShadow=true;key.shadow.mapSize.setScalar(512);
  key.shadow.bias=-.00032;key.shadow.normalBias=.008;
  Object.assign(key.shadow.camera,{left:-1.6,right:1.6,bottom:-1.6,top:1.6,near:3,far:10});
  key.shadow.camera.updateProjectionMatrix();
  light(0xadd4e6, 3.42, 2,3,-4);
  light(0xffbf84, 1.53, -3,0,-2);

  const w = profile.lineup || innerHeight < 540 ? 360 : 576, h = w * 1.25;
  const target = new T.WebGLRenderTarget(w,h,{ samples:2, colorSpace:T.SRGBColorSpace });
  const camera = new T.OrthographicCamera(-.91,.91,1.1375,-1.1375,.1,16);
  camera.position.set(0,1.65,6);
  camera.lookAt(0,1,0);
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
        const alpha = gl.getClearAlpha(), old = gl.getRenderTarget(), face = gl.getActiveCubeFace(), mip = gl.getActiveMipmapLevel();
        let ready;
        try {
          gl.setRenderTarget(target); gl.setClearAlpha(0);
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
