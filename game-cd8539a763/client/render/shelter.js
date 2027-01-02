import {rangeSky} from '../rangeWeather.js';
import {surfaceClimate} from '../accumulation.js';
import {prepareYard,renderYard} from './campCourse.js';
import { anchors } from './shelterTiers.js';
import {rooms} from './shelterRooms.js';
import {approach,groundWear} from './shelterSnow.js';
import {oakBoards,develop} from './shelterLight.js';
import {joinery,lodgeDetails} from './shelterJoinery.js';
import {workFinish} from './shelterFinish.js';
import { games, visiblePrize } from '../../shared/data/diversions.js';
/** A single picture from the raid renderer. The shelter never owns a second
 * WebGL context and never changes the raid camera, visibility map or uniforms. */
import { THREE as T, Builder, matrixAt } from './surface.js';
import { materialArray, materialSteps, LAYER } from './materials.js';
import { Wild } from './wild.js';
import {prizes} from './shelterPrizes.js';
import { makeRng } from '../../shared/core/rng.js';
import { stations } from './shelterKit.js';

const frame = 29.5, high = frame*760/1100;
const pair = [-1,1], iron='#303a41', bark='#4c372c', pale='#c5d8ea';
const tile = (layer, repeat) => {
  const {data,width,height}=materialArray().image, size=width*height*4;
  const tex=new T.DataTexture(data.subarray(size*layer,size*(layer+1)),width,height);
  tex.colorSpace=T.SRGBColorSpace; tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.set(...repeat); tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter; tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
};

function* build(scene,levels,keep,halos) {
  const rng=makeRng(711), main=new Builder(), glow=new Builder();
  const cylinder=keep(new T.CylinderGeometry(1,1,1,16));
  const sphere=keep(new T.SphereGeometry(1,14,9));
  const fineTube=keep(new T.CylinderGeometry(1,1,1,8));
  const stud=keep(new T.SphereGeometry(1,7,4));
  const box=(...args)=>main.box(...args);
  const tube=(x,y,z,r,h,c)=>main.add(r<.082?fineTube:cylinder,matrixAt(x,y+h/2,z,r,h,r),c,.22);
  const round=(x,y,z,w,h,d,c,a=0,tilt=0)=>main.add(Math.max(w,h,d)<.121?stud:sphere,tilt?new T.Matrix4().makeRotationX(tilt).scale(new T.Vector3(w,h,d)).setPosition(x,y,z):matrixAt(x,y,z,w,h,d,a),c,.29);
  const bar=(...args)=>main.limb(...args);
  const light=(x,y,z,c,power,reach)=>{
    const lamp=new T.PointLight(c,power,reach,1.65);
    lamp.position.set(x,y,z); scene.add(lamp);
  };
  const lit=(x,y,z,w,h,d,c='#fff1b2')=>glow.box(x,y,z,w,h,d,c,0,0);
  const shine=(x,y,z,r,colour='255,152,60')=>halos.push({x,y,z,r,colour});
  function mesh(geo,mat,cast=true) {
    const m=new T.Mesh(keep(geo),keep(mat)); scene.add(m);
    m.receiveShadow=true; m.castShadow=cast; return m;
  }
  const ambient=new T.HemisphereLight(0xc8def8,0x8a7164,.78);
  const sun=new T.DirectionalLight(0xb8d7ff,1.14);
  sun.position.set(-9,14,-7);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.5,far:46});
  if(levels.grounds){
    // Keep the whole course in the sun's projection, including the 50 m stop.
    const far=levels.range?18:6, span=levels.range?43:34;
    sun.target.position.set(far,0,-10);
    sun.position.set(far-19,51,-30);
    scene.add(sun.target);
    Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:112});
    sun.shadow.bias=-.00017;
  }
  const resolution=innerWidth<900?1024:2048;
  sun.shadow.mapSize.set(resolution,resolution);sun.shadow.normalBias=.027; if(!levels.grounds)sun.shadow.bias=-.00036;
  scene.add(ambient,sun);keep(sun.shadow);
  const sky=levels.grounds?rangeSky(levels.worldTime):null;
  const snow=sky?surfaceClimate(sky.climate,sky.deposits).snow:1;
  function floor(w,d,layer,c,y,repeat) {
    const wood=layer===LAYER.wood,map=keep(wood?oakBoards():tile(layer,repeat));
    const f=mesh(wood?new T.PlaneGeometry(w,d):approach(w,d,levels.grounds,levels.range),new T.MeshStandardMaterial({
      color:c,map,vertexColors:!wood,bumpMap:map,bumpScale:wood?.014:.036,roughness:wood?.56:.94
    }),false);
    if(!wood&&levels.grounds)groundWear(f.material,levels.range,snow);
    f.rotation.x=-Math.PI/2; f.position.set(0,y,wood?1.6:0);
  }
  if(levels.grounds)floor(144,112,LAYER.snow,'#b5c9d6',-.46,[19,15]);
  else floor(42,42,LAYER.snow,'#a5bbcf',-.46,[8,7]);
  floor(24,12.4,LAYER.wood,'#f5ece2',0,[3.15,1.77]);
  box(0,-.51,1.6,24.14,.49,12.48,'#352822');
  yield;
  // Snowbound approach. Use the same fir geometry and needle cards as the maps.
  const grove=new Wild(snow<.22);
  for(const sign of pair){
    for(let n=0;n<9;n++){
      const x=sign*rng.range(13.69,16.94),z=-14.11+n*3.15+rng.next(),s=rng.range(.74,1.33);
      if(levels.grounds && (sign<0||z < -9.3))continue;
      grove.add('fir',x,z,-.48,{size:s,tall:s*1.04});
      grove.add('juniper',x-sign,z+.7,-.47);
    }
    // Keep the established tree and wall grain seed sequence.
    for(let j=0;j<140;j++)rng.next();
  }
  if(levels.grounds){
    const trees=makeRng(747);
    function belt(x,z,dx,dz,n){
      for(let i=0;i<n;i++){
        const u=x+dx*i+trees.range(-.88,.88),v=z+dz*i+trees.range(-.83,.83);
        const size=trees.range(.7,1.32);
        grove.add('fir',u,v,-.45,{size,tall:size*1.02});
        if(i%2)grove.add('juniper',u+.9,v+1.2,-.47);
      }
    }
    belt(-23,-35,0,4,14);belt(-20,-34,0,3.15,18);belt(-17,16,3.23,0,23);
    belt(-18,-48,3.09,0,26);belt(-15,-43,0,3.1,8);
    belt(16,-6.7,3.5,0,13);belt(levels.range?57:32,-30,0,2.92,7);
    belt(21,-5,1.8,1.74,12);belt(33,12,2.95,0,9);
    for(let i=0;i<47;i++){
      const x=trees.range(-18,53);
      grove.add('juniper',x,trees.range(-47.8,-46.5),-.46);
      if(x>14)grove.add('juniper',x,trees.range(-10.8,-8.5),-.46);
    }
    for(let n=0;n<11;n++)rng.next();
  }else for(let n=0;n<11;n++)grove.add('fir',n*2.78-13.9,-17.36-rng.next()*2,-.5,{size:1.2,tall:1.35});
  const trash=[];
  grove.build(scene,{},trash,m=>m); trash.forEach(keep);
  yield;
  const weeds=makeRng(1749);
  for(const side of pair)for(let j=0;j<15;j++){
    const x=side*weeds.range(12.55,13.57),z=weeds.range(-10,9.8);
    for(let k=0;k<5;k++){
      const u=x+weeds.range(-.18,.18),v=z+weeds.range(-.15,.15);
      bar([u,-.49,v],[u+weeds.range(-.19,.14),weeds.range(-.11,.31),v+.095],.018,k%2?'#9c8862':'#766447');
    }
  }
  // Cut the two near walls low. Glazed rear windows and bands of iron
  // still read at the scale of a phone screen.
  for(let j=0;j<12;j++){
    const y=.2*j;
    const timber=rng.pick(['#73523d','#5b4131','#704d37','#664533']);
    box(-9.814,y,-4.67,4.58,.191,.23,timber,0,.18);
    box(2.931,y,-4.67,18.34,.191,.23,timber,0,.18);
    if(j>=10)box(-6.887,y,-4.67,1.31,.191,.23,timber,0,.18);
    for(const sign of pair)box(sign*12.04,y,1.6,.21,.191,12.5,timber,0,.2);
  }
  for(const x of [-11.96,-10.26,-7.92,-5.86,-3.05,-.24,2.69,5.86,9.19,11.96]){
    box(x,0,-4.5,.21,2.56,.23,bark);
    for(const y of [.22,1.97])box(x,y,-4.5,.24,.12,.26,iron);
  }
  for(const x of [-9.09,-4.18,1.35,10.36]){
    box(x,1.04,-4.51,2.15,1.24,.13,'#29262a');
    for(const a of [-1,0,1]) for(const h of [1.15,1.69]){
      lit(x+a*.65,h,-4.43,.584,.49,.029,h>1.5?'#6c9abc':'#436688');
      box(x+a*.65,h,-4.40,.59,.048,.065,'#9baeb4');
    }
    box(x,1.05,-4.34,2.22,.09,.36,'#825b40');
  }
  box(0,2.41,-4.65,24.32,.15,.36,bark);
  box(0,2.56,-4.65,24.39,.09,.39,pale);
  for(const s of pair){
    box(12.04*s,2.4,1.6,.31,.16,12.69,bark);box(12.04*s,2.56,1.6,.34,.085,12.8,pale);
    for(const z of [-4.48,-2.59,-.31,1.69,3.65,5.75,7.62])box(11.84*s,0,z,.24,2.57,.24,bark);
    box(6.53*s,0,7.78,11.16,.38,.26,bark);
    box(6.53*s,.38,7.78,11.19,.055,.31,'#8d7964');

    for(const x of [1.03,3.7,5.96,7.37,9.23,11.56])box(x*s,-.46,7.83,.18,1,.31,'#3c312c');
  }

  // Each outer window has a sill, a weather strip and an iron latch.
  for(const x of [-9.09,-4.18,1.35,10.36]){
    for(const i of pair)box(x+1.034*i,1.03,-4.393,.073,1.303,.094,'#624635');
    box(x,2.28,-4.389,2.169,.089,.112,'#573d31');
    for(const dx of [-.324,.324]){
      box(x+dx,1.116,-4.384,.047,1.157,.069,'#523930');
      box(x+dx,1.589,-4.336,.093,.106,.031,'#a27a46');
    }
    for(let j=0;j<4;j++)round(x-.83+.54*j,1.141,-4.19,.196,.024,.038,'#aec6d4');
  }
  // Exposed wiring with small pools of light, batched with the fixtures.
  for(const x of [-11.68,-8.76,-5.84,-2.92,0,2.92,5.84,8.76]){
    const pt=t=>[x+t*2.92,2.37-.29*Math.sin(t*Math.PI),-4.24];
    for(let i=0;i<10;i++) {
      bar(pt(i/10),pt((i+1)/10),.024,'#13181a');
      if(i%2){
        const [u,y,z]=pt(i/10);
        tube(u,y-.07,z,.038,.075,iron);lit(u,y-.143,z,.064,.083,.064);
        shine(u,y-.11,z,.38);
      }
    }
  }
  light(-5.24,2.65,-3.26,0xffae65,5,5);
  light(-1.65,1.18,-3.22,0xff7a30,8,5.2);
  light(1.25,2.35,-3.3,0xffcc86,3.6,4.6);
  light(7.68,2.3,-3.28,0xffd499,6.8,5);
  // Warm overhead reflector. Its own shadow frustum covers the main room.
  const work=new T.SpotLight(0xffd5a5,36,10,1.05,.66,1.72);
  work.position.set(-.34,4.55,1.92);
  work.target.position.set(.26,0,-.38);
  work.castShadow=true;work.shadow.mapSize.set(resolution/2,resolution/2);
  work.shadow.bias=-.00032;work.shadow.normalBias=.011;
  scene.add(work,work.target);keep(work.shadow);
  if(levels.intel>=2)light(4.13,1.53,-3.05,0x70cce1,.63,1.81);
  if(levels.recycler)light(7.65,2.21,-.14,0xf3b779,1.53,2.68);
  if(levels.display?.includes('drive'))light(3.38,3.07,-4.01,0x49f0da,1.67,2.33);
  light(4.34,1.86,-.94,0x65cfff,levels.miner?3.1:.6,4);
  light(-4.18,1.76,-3.89,0x9ac5fc,2.1,3.29);
  light(10.16,2.245,-.12,0xffc479,5.48,4.31);
  light(.28,1.98,6.96,0xffb477,6.1,5.48);
  light(-9.12,2.86,-2.36,0xffdcaa,8,5);
  light(-8.87,2.52,-11.32,0xffbf82,10,5.22);
  if(levels.tub)light(-8.8,1.13,-10.85,0x6adeff,2.81,2.7);
  light(-2.82,2.82,-12.06,0xffdfac,12,6.5);
  light(6.62,3.88,-12.16,0xffdaa6,15,8.59);
  light(-6.83,1.88,-4.941,0xffac67,2.85,3.03);
  light(-4.21,1.64,5.61,0x52b1d7,3.8,3.52);
  if(levels.grounds){
    for(const z of [-25.45,-20.55])light(-7.22,1.62,z,0xffda98,12,6.7);
    light(-1.42,3.5,-21.5,0xffe9c7,18,8.6);
  }
  yield;
  rooms({box,bar,tube,lit,round,shine,light},levels,rng);
  // A woven runner, brass edging and a boot tray under the entrance light.
  box(0,.012,6.49,1.64,.016,2.35,'#613c2f');
  for(const s of pair){
    box(s*.69,.029,6.49,.05,.006,2.28,'#bd8953');
    box(s*.59,.029,6.49,.04,.006,2.28,'#25383c');
    for(let i=0;i<11;i++)box(i*.14-.7,.025,6.49+s*1.17,.067,.012,.095,'#be9f70');
  }
  for(let i=0;i<6;i++)for(const s of pair)
    box(.18*s,.029,5.6+i*.34,.42,.009,.09,i%2?'#b3915d':'#344a49',s*.45);
  box(-1.48,.01,7.37,.91,.07,.52,iron);
  for(let j=0;j<9;j++) box(-1.82+j*.085,.082,7.37,.046,.015,.465,'#7c6c56');
  // Stacked split logs, a frost cap and two iron uprights by the stove.
  for(const x of [-4.73,-2.35])box(x,-.42,8.3,.11,1.21,.11,iron);
  for(let row=0;row<4;row++)for(let j=0;j<9-row%2;j++){
    const x=-4.52+j*.246+row%2*.12, y=-.3+row*.213;
    bar([x,y,8.03],[x,y,8.65],.228,row%2?'#4f372c':'#684534');
    bar([x,y,8.65],[x,y,8.675],.186,'#c28c58');
  }
  for(let j=0;j<7;j++)round(-4.49+j*.32,.475,8.32,.34,.086,.33,pale);
  joinery({box,bar,round,tube,lit,shine});
  lodgeDetails({box,bar,round,tube,lit,shine,light});
  // Forward steps and fixed footlights.
  for(let n=0;n<3;n++)box(0,-.47,8.02+n*.38,2.25,.38-n*.12,.39,'#74513a');
  for(const x of [-1.14,1.14,5.72]){
    box(x,-.46,8.24,.13,1.24,.13,iron);
    lit(x,.78,8.24,.19,.28,.19);box(x,1.06,8.24,.28,.06,.28,iron);
    shine(x,.9,8.24,.87);
  }
  yield;
  stations({box,bar,tube,lit,round,shine},levels);
  // A restored cabinet facing the open wall.
  const cx=-4.31, cz=4.956;

  box(cx,0,cz,1.24,1,.93,'#122437');
  box(cx,.94,cz-.09,1.23,1.1,.72,'#102130');
  for(const sign of pair) {
    const edge=cx+.594*sign;
    box(edge,.03,cz,.08,.988,.99,'#235266');
    box(edge,1.01,cz-.074,.08,.924,.842,'#224557');
    box(edge,1.91,cz+.1,.08,.241,1.02,'#b25d34');
    for(const j of [0,1,2])box(edge,.39+j*.053,cz+.502,.074,.025,.011,'#ed9a4b');
    bar([edge,1.004,cz+.62],[edge,1.176,cz+.353],.052,'#152436');
    bar([edge,1.76,cz+.366],[edge,1.93,cz+.59],.052,'#152436');
    tube(edge*.99,.007,cz+.373,.043,.055,iron);
    lit(edge,1.17,cz+.36,.018,.59,.019,'#58afbd');
    box(edge,.057,cz+.5,.023,.88,.015,'#b0a678');
  }
  box(cx,1,cz+.32,1.09,.89,.08,'#091526');
  lit(cx,1.13,cz+.371,.88,.64,.018,'#124465');
  for(let j=-3;j<=3;j++) lit(cx+j*.11,1.15,cz+.39,.106,.12+.31*Math.cos(j*.83)**2,.02,'#39c9d9');
  lit(cx+.25,1.6,cz+.4,.11,.11,.02,'#ffe492');
  box(cx,1.89,cz+.1,1.25,.26,1.04,'#172235');
  lit(cx,1.94,cz+.633,1.04,.155,.025,'#ff9e41');
  for(let j=-2;j<=2;j++)lit(cx+j*.16,1.967,cz+.657,.084,.095,.017,'#fff9a6');
  box(cx,.9,cz+.56,1.32,.13,.57,'#25687e');
  tube(cx-.31,1,cz+.67,.035,.19,iron);round(cx-.31,1.2,cz+.67,.088,.088,.088,'#ff463e');
  for(const n of [0,1])tube(cx+.16+n*.17,1.03,cz+.64,.058,.044,n?'#ffd451':'#cb4132');
  box(cx,.28,cz+.48,.36,.46,.05,iron);lit(cx,.58,cz+.516,.155,.045,.014,'#ff7642');
  for(let i=-4;i<=4;i++)box(cx+i*.047,2.152,cz-.159,.028,.009,.138,'#090f13');
  for(const sign of pair)for(let j=0;j<5;j++)box(cx+sign*.391,.228+j*.031,cz+.469,.167,.014,.021,'#070d13');
  for(const j of [-1,1])box(cx+.084*j,.51,cz+.524,.083,.031,.022,'#0c181f');
  shine(cx,1.47,cz+.54,.72,'45,223,255');
  // Both sides of each fabric fold take the same physical light.
  const flag=(a,b,c,colour)=>{
    const u=new T.Vector3(...b).sub(new T.Vector3(...a));
    const v=new T.Vector3(...c).sub(new T.Vector3(...a));
    const n=u.cross(v).normalize(),rgb=new T.Color(colour);
    for(const sign of pair){
      const start=main.p.length/3;
      for(const p of sign===1?[a,b,c]:[a,c,b]){
        main.p.push(...p);main.c.push(rgb.r,rgb.g,rgb.b);
        main.n.push(sign*n.x,sign*n.y,sign*n.z);main.uv.push(0,0);
      }
      main.i.push(start,start+1,start+2);
    }
  };
  const neon=(a,b,w,c)=>glow.limb([a[0],a[1],a[2]+.042],[b[0],b[1],b[2]+.042],w,c);
  yield;
  prizes({box,bar,tube,round,lit,shine,flag,neon},levels.display);
  yield;
  mesh(main.build(),workFinish(keep));
  mesh(glow.build(),new T.MeshBasicMaterial({vertexColors:true}),false);
}

const yieldMenu = () => new Promise(resolve=>setTimeout(resolve,0));
async function picture(gl,levels,w,current) {
  // The surfaces a little at a time, or the page would stand still for a second the first time.
  for(let steps=materialSteps(),since=performance.now();!steps.next().done;)if(performance.now()-since>5){
    await yieldMenu();
    if(!current())return null;
    since=performance.now();
  }
  const wide=levels.grounds, span=wide?90:frame, height=wide?56:high;
  const h=Math.round(w*height/span);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-span/2,span/2,height/2,-height/2,.5,70);
  cam.position.set(1.94,22.1,18.15);cam.lookAt(0,.1,-2.85);
  if(wide){
    cam.position.add(new T.Vector3(17,0,-12.15));
    cam.translateZ(20);cam.far=105;cam.updateProjectionMatrix();
  }
  cam.updateMatrixWorld();
  const project=(x,y,z)=>{
    const v=new T.Vector3(x,y,z).project(cam); return [(1+v.x)*w/2,(1-v.y)*h/2];
  };
  let plates,course;
  const halos=[],resources=new Set(),keep=o=>{resources.add(o);return o;};
  const old=gl.getRenderTarget(),face=gl.getActiveCubeFace(),mip=gl.getActiveMipmapLevel();
  const result=document.createElement('canvas');result.width=w;result.height=h;
  const g=result.getContext('2d');
  try {
    for(const _ of build(scene,{...levels,nativeYard:wide},keep,halos)){
      await yieldMenu();
      if(!current())return null;
    }
    await yieldMenu();
    if(!current())return null;
    const rt=keep(new T.WebGLRenderTarget(w,h,{samples:wide?0:2,colorSpace:T.SRGBColorSpace}));
    rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
    const data=g.createImageData(w,h);
    // The first time, the driver has some seconds of work on these programs. Let it have them without holding up the page.
    if(gl.extensions.has('KHR_parallel_shader_compile')){
      let programs;
      try {gl.setRenderTarget(rt);programs=gl.compileAsync(scene,cam);}
      finally {gl.setRenderTarget(old,face,mip);}
      await programs;
      if(!current())return null;
    }
    if(wide){
      try {gl.setRenderTarget(rt);course=prepareYard(gl,cam,levels,keep);}
      finally {gl.setRenderTarget(old,face,mip);}
      await course.ready;
      if(!current())return null;
    }
    let ready;
    try {
      gl.setRenderTarget(rt); gl.render(scene,cam);
      if(wide)plates=renderYard(gl,cam,levels,keep,course);
      const resolved=develop(gl,rt,w,h,keep,span,cam.far-cam.near);
      ready=gl.readRenderTargetPixelsAsync(resolved,0,0,w,h,new Uint8Array(data.data.buffer));
    } finally {
      // A player can enter the range while the GPU finishes this frame.
      gl.setRenderTarget(old,face,mip);
    }
    await ready;
    if(!current())return null;
    if(!data.data[3] || gl.getContext().isContextLost()) throw Error('Camp frame unavailable');
    g.putImageData(data,0,0);
    g.save();g.translate(0,h);g.scale(1,-1);g.drawImage(result,0,0);g.restore();
  } finally {
    for(const o of resources)o.dispose();
  }
  g.globalCompositeOperation='screen';
  for(const {x,y,z,r,colour} of halos) {
    const [cx,cy]=project(x,y,z),radius=w*r/span;
    const halo=g.createRadialGradient(cx,cy,0,cx,cy,radius);
    for(const [p,a] of [[0,.87],[.19,.45],[.43,.2],[1,0]])halo.addColorStop(p,'rgba('+colour+','+a+')');
    g.fillStyle=halo;g.fillRect(cx-radius,cy-radius,2*radius,2*radius);
  }
  // Steam stays in the cached frame. Walk weather is drawn separately.
  const weather=makeRng(905);
  function plume(x,y,z,size,n,colour){
    for(let i=0;i<n;i++){
      const t=i/n,[u,v]=project(x+t*t*.48+weather.range(-.13,.13),y+t*size,z);
      const r=w*(.26+.48*t)/span,cloud=g.createRadialGradient(u,v,0,u,v,r);
      cloud.addColorStop(0,'rgba('+colour+','+.15*(1-t)+')');cloud.addColorStop(1,'transparent');
      g.fillStyle=cloud;g.fillRect(u-r,v-r,r*2,r*2);
    }
  }
  plume(-1.88,3.4,-4.01,2.4,17,'187,199,214');
  if(levels.tub) plume(-8.86,.99,-10.84,1.3,27,'184,225,240');
  // The close camera exposes the whole floor, including both front corners.
  // Mask the projected walls instead of scattering flakes through the lodge.
  const cabin=new Path2D();
  cabin.moveTo(...project(-12.2,2.64,-4.7));
  cabin.lineTo(...project(12.2,2.64,-4.7));
  cabin.lineTo(...project(12.2,0,7.85));
  cabin.lineTo(...project(-12.2,0,7.85));
  cabin.closePath();
  for(let i=0;!wide&&i<690;i++){
    const u=weather.next()*w,v=weather.next()*h;
    if(g.isPointInPath(cabin,u,v)) continue;
    g.fillStyle='rgba(198,226,255,'+weather.range(.12,.6)+')';
    g.beginPath();g.arc(u,v,weather.range(.00032,.00135)*w*frame/span,0,Math.PI*2);g.fill();
  }
  g.globalCompositeOperation='source-over';
  const vignette=g.createRadialGradient(w*.5,h*.48,h*.29,w*.5,h*.48,w*.59);
  vignette.addColorStop(0,'#030c1d00');vignette.addColorStop(.71,'#06132642');vignette.addColorStop(1,'#051021dd');
  if(!wide){g.fillStyle=vignette;g.fillRect(0,0,w,h);}
  const points=Object.fromEntries(Object.entries(anchors).map(([id,a])=>{
    const [x,y]=project(...a);return [id,[100*x/w,100*y/h]];
  }));
  // Preserve the actual camera basis, including the small eastward yaw.
  const origin=project(0,0,0), axis=(...p)=>project(...p).map((v,i)=>v-origin[i]);
  return {result,points,projection:{plates,origin,east:axis(1,0,0),south:axis(0,0,1),up:axis(0,1,0),frame:span,rotation:cam.quaternion.clone()}};
}

export function shelterRenderer(gl, bake=picture) {
  // A click can adopt an in-flight background frame. Only a finished canvas
  // is retained, never a second renderer or a second copy of the grounds.
  let cache;
  function frameFor(p,grounds,background,worldTime) {
    const display=games.filter(g=>visiblePrize(p,g.id)).map(g=>g.id);
    const w=grounds?(innerWidth<900?2160:3240):(innerWidth<900?1210:1870);
    const key=JSON.stringify([w,p.stations,display]);
    if(cache?.key===key && Math.abs(worldTime-cache.worldTime)<600000){
      if(!background)cache.background=false;
      return cache;
    }
    const levels={...p.stations,display,grounds,worldTime}, previous=cache?.ready;
    const job=cache={key,background,worldTime};
    const current=()=>cache===job;
    job.ready=Promise.resolve(previous).catch(()=>{}).then(yieldMenu)
      .then(()=>current() ? bake(gl,levels,w,current) : null)
      .then(photo=>{
        job.finished=true;
        return current() ? photo : null;
      }).catch(error=>{
        if(current())cache=null;
        throw error;
      });
    return job;
  }
  const render = async (canvas,p,onReady,worldTime=Date.now())=>{
    const grounds=!!onReady, job=frameFor(p,grounds,false,worldTime);
    const photo=await job.ready;
    if(!photo || cache!==job || !canvas.isConnected) return null;
    const {result,points}=photo;
    if(grounds){
      // The desk gets a lodge crop. The walk camera can roam the full render.
      const {origin,south,up,frame:width}=photo.projection, k=result.width/width;
      const cw=k*frame,ch=cw*760/1100;
      const [x,y]=origin.map((n,i)=>n-2.85*south[i]+.1*up[i]-(i?ch:cw)/2);
      canvas.width=Math.round(cw);canvas.height=Math.round(ch);
      canvas.getContext('2d').drawImage(result,x,y,cw,ch,0,0,canvas.width,canvas.height);
      onReady({...photo.projection,grounds:result,points});
      return Object.fromEntries(Object.entries(points).map(([id,[u,v]])=>
        [id,[(u*result.width-100*x)/cw,(v*result.height-100*y)/ch]]));
    }
    canvas.width=result.width;canvas.height=result.height;
    canvas.getContext('2d').drawImage(result,0,0);
    onReady?.(photo.projection);
    return points;
  };
  render.warm=(p,worldTime=Date.now())=>frameFor(p,true,true,worldTime).ready;
  render.cancelWarm=()=>{
    if(cache?.background && !cache.finished)cache=null;
  };
  // The loadout viewer borrows the same context only while open.
  render.walkers = async projection => (await import('./campWalkers.js')).campWalkers(gl,projection);
  render.inspect = async p => (await import('./studio.js')).studio(gl,p);
  return render;
}
