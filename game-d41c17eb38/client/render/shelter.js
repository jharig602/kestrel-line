import {visibleWear} from '../../shared/items/lineSupply.js';
import { games, visiblePrize } from '../../shared/data/diversions.js';
/** A single picture from the raid renderer. The shelter never owns a second
 * WebGL context and never changes the raid camera, visibility map or uniforms. */
import { THREE as T, Builder, matrixAt } from './surface.js';
import { materialArray, LAYER } from './materials.js';
import { Wild } from './wild.js';
import { container } from './containers.js';
import { crate } from './rooms.js';
import { shape } from './people.js';
import { wornLook } from '../../shared/data/clothing.js';
import { makeRng } from '../../shared/core/rng.js';
import { stations } from './shelterKit.js';

const frame = 19.2, high = frame*760/1100;
const anchors = {
  gym:[-2.76,-.38,7.39], tub:[-5.48,-.3,7.55], coach:[1.09,-.28,6.92],
  pantry:[-2.82,1.94,-1.48],press:[2.85,1.94,-1.48],
  sewing:[-1.74,.14,2.59],armory:[5.12,.14,2.78],
  arcade:[3.2,1.05,2.41],
  shelves:[-4.64,.2,-1.9], infirmary:[-5.1,.5,.2], stove:[-1.75,.15,-2.05],
  radio:[1.22,.15,-2.03], bench:[4.3,.15,-1.96], miner:[3.9,.12,.73],
  crew:[-3.1,.4,1.1], rack:[-3.6,.12,2.93], range:[3.74,-.3,6.76]
};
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

function build(scene,levels,look,keep,halos) {
  const rng=makeRng(711), main=new Builder(), glow=new Builder();
  const cylinder=keep(new T.CylinderGeometry(1,1,1,16));
  const sphere=keep(new T.SphereGeometry(1,14,9));
  const box=(...args)=>main.box(...args);
  const tube=(x,y,z,r,h,c)=>main.add(cylinder,matrixAt(x,y+h/2,z,r,h,r),c,.22);
  const round=(x,y,z,w,h,d,c,a=0)=>main.add(sphere,matrixAt(x,y,z,w,h,d,a),c,.29);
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
  const shade=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.74}));
  const ambient=new T.HemisphereLight(0xc8def8,0x8a7164,1.03);
  const sun=new T.DirectionalLight(0xb8d7ff,1.29);
  sun.position.set(-9,14,-7);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:11,bottom:-11,near:.5,far:46});
  const resolution=innerWidth<900?1024:2048;
  sun.shadow.mapSize.set(resolution,resolution);sun.shadow.normalBias=.018; sun.shadow.bias=-.00036;
  scene.add(ambient,sun);keep(sun.shadow);
  // A shadow under each piece, including in corners the sun never reaches.
  const mat=keep(new T.MeshBasicMaterial({map:keep(softStamp()),transparent:true,depthWrite:false,color:0x05090e,opacity:.87}));
  const plane=keep(new T.PlaneGeometry(1,1));
  function shadow(x,z,w,d,y=.012){
    const m=new T.Mesh(plane,mat); m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;
    m.position.set(x,y,z);scene.add(m);
  }
  function floor(w,d,layer,c,y,repeat) {
    const map=keep(tile(layer,repeat)),wood=layer===LAYER.wood;
    const f=mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({
      color:c,map,bumpMap:map,bumpScale:wood?.014:.036,roughness:wood?.56:.94
    }),false);
    f.rotation.x=-Math.PI/2; f.position.y=y;
  }
  floor(36,32,LAYER.snow,'#8ca6c8',-.46,[8,7]);
  floor(12.4,7.6,LAYER.wood,'#f8ede0',0,[2.55,1.6]);
  box(0,-.51,0,12.55,.49,7.7,'#352822');
  // Snowbound approach. Use the same fir geometry and needle cards as the maps.
  const grove=new Wild();
  for(const sign of pair){
    for(let n=0;n<9;n++){
      const x=sign*rng.range(7.8,11.2),z=-8+n*2.02+rng.next(),s=rng.range(.74,1.33);
      grove.add('fir',x,z,-.48,{size:s,tall:s*1.04});shadow(x,z,4,3.5,-.448);
      grove.add('juniper',x-sign,z+.7,-.47);
    }
    for(let n=0;n<28;n++) round(sign*rng.range(6.48,7.98),-.52,rng.range(-6,5),rng.range(.3,.92),rng.range(.16,.44),rng.range(.4,1.24),pale);
  }
  for(let n=0;n<11;n++)grove.add('fir',n*1.74-9,-7-rng.next()*2,-.5,{size:1.2,tall:1.35});
  const trash=[];
  grove.build(scene,{},trash,m=>m); trash.forEach(keep);
  for(let j=0;j<19;j++){
    const x=-.62-j*.21+(j%2?.12:-.12),z=5.01+j*.31;
    round(x,-.46,z,.075,.008,.149,'#3b4857',-.57);
  }
  // Cut the two near walls low. Glazed rear windows and bands of iron
  // still read at the scale of a phone screen.
  for(let j=0;j<12;j++){
    const y=.2*j;
    const timber=rng.pick(['#73523d','#5b4131','#704d37','#664533']);
    box(0,y,-3.87,12.65,.191,.23,timber,0,.18);
    for(const sign of pair)box(sign*6.19,y,0,.21,.191,7.7,timber,0,.2);
  }
  for(const x of [-6.16,-3.05,-.24,2.96,6.16]){
    box(x,0,-3.7,.21,2.56,.23,bark);
    for(const y of [.22,1.97])box(x,y,-3.7,.24,.12,.26,iron);
  }
  for(const x of [-4.62,1.35]){
    box(x,1.04,-3.71,2.15,1.24,.13,'#29262a');
    for(const a of [-1,0,1]) for(const h of [1.15,1.69]){
      lit(x+a*.65,h,-3.63,.584,.49,.029,h>1.5?'#6c9abc':'#436688');
      box(x+a*.65,h,-3.60,.59,.048,.065,'#9baeb4');
    }
    box(x,1.05,-3.54,2.22,.09,.36,'#825b40');
  }
  box(0,2.41,-3.85,12.8,.15,.36,bark);
  box(0,2.56,-3.85,12.89,.09,.39,pale);
  for(const s of pair){
    box(6.18*s,2.4,0,.31,.16,7.9,bark);box(6.18*s,2.56,0,.34,.085,8,pale);
    for(const z of [-3.68,-.88,1.63,3.65])box(6.03*s,0,z,.24,2.57,.24,bark);
    box(3.56*s,0,3.78,5.41,.38,.26,bark);
    box(3.56*s,.38,3.78,5.47,.055,.31,'#8d7964');
    shadow(6*s,0,2.35,14);
    for(const x of [1.03,3.7,5.96])box(x*s,-.46,3.83,.18,1,.31,'#3c312c');
  }
  shadow(0,-3.6,21,2.65);
  // Exposed wiring with small pools of light, batched with the fixtures.
  for(const x of [-5.92,-3,-.08,2.84]){
    const pt=t=>[x+t*2.92,2.37-.29*Math.sin(t*Math.PI),-3.44];
    for(let i=0;i<10;i++) {
      bar(pt(i/10),pt((i+1)/10),.024,'#13181a');
      if(i%2){
        const [u,y,z]=pt(i/10);
        tube(u,y-.07,z,.038,.075,iron);lit(u,y-.143,z,.064,.083,.064);
        shine(u,y-.11,z,.38);
      }
    }
  }
  light(-4.3,2.65,-2.42,0xffae65,5,5);
  light(-1.65,1.18,-2.42,0xff7a30,5.2,4.6);
  light(1.25,2.35,-2.5,0xffcc86,3.6,4.6);
  light(4.44,2.3,-2.48,0xffc782,5,5);
  light(.26,2.85,.74,0xffc183,8.6,6);
  light(4.1,1.8,1.2,0x65cfff,levels.miner?3.1:.6,4);
  light(-4.85,2.42,1.15,0xffc999,4,5);
  light(.3,1.7,4.18,0xffae54,4.3,4.7);
  light(-3.7,2.9,6.2,0xffbb73,levels.gym?8:2.6,5);
  if(levels.tub) light(-5.45,1,6.3,0x6adeff,1.7,2.6);
  light(4.2,2.7,6.76,0xffcf86,5.7,5.8);
  // A pair of hooded work lamps illuminate the practice yard.
  for (const x of [-4.18,5.65]) {
    const z=x<0?5.13:5.41;
    tube(x,-.46,z,.052,2.48,iron);
    tube(x,-.46,z,.128,.36,'#9c6232');
    box(x,1.9,z,.49,.26,.25,iron);
    box(x,2.16,z,.55,.052,.33,pale);
    lit(x,1.934,z+.136,.407,.155,.028);
    shine(x,1.98,z+.19,1.13);
  }
  // A woven runner, brass edging and a boot tray under the entrance light.
  box(0,.012,2.49,1.64,.016,2.35,'#613c2f');
  for(const s of pair){
    box(s*.69,.029,2.49,.05,.006,2.28,'#bd8953');
    box(s*.59,.029,2.49,.04,.006,2.28,'#25383c');
    for(let i=0;i<11;i++)box(i*.14-.7,.025,2.49+s*1.17,.067,.012,.095,'#be9f70');
  }
  for(let i=0;i<6;i++)for(const s of pair)
    box(.18*s,.029,1.6+i*.34,.42,.009,.09,i%2?'#b3915d':'#344a49',s*.45);
  box(-1.48,.01,3.23,.91,.07,.62,iron);
  for(let j=0;j<9;j++) box(-1.82+j*.085,.082,3.23,.046,.015,.52,'#7c6c56');
  // Stacked split logs, a frost cap and two iron uprights by the stove.
  for(const x of [-4.73,-2.35])box(x,-.42,4.3,.11,1.21,.11,iron);
  for(let row=0;row<4;row++)for(let j=0;j<9-row%2;j++){
    const x=-4.52+j*.246+row%2*.12, y=-.3+row*.213;
    bar([x,y,4.03],[x,y,4.65],.228,row%2?'#4f372c':'#684534');
    bar([x,y,4.65],[x,y,4.675],.186,'#c28c58');
  }
  for(let j=0;j<7;j++)round(-4.49+j*.32,.475,4.32,.34,.086,.33,pale);
  // Forward steps and fixed footlights.
  for(let n=0;n<3;n++)box(0,-.47,4.02+n*.38,2.25,.38-n*.12,.39,'#74513a');
  for(const x of [-1.14,1.14,5.72]){
    box(x,-.46,4.24,.13,1.24,.13,iron);
    lit(x,.78,4.24,.19,.28,.19);box(x,1.06,4.24,.28,.06,.28,iron);
    shine(x,.9,4.24,.87);
  }
  stations({box,bar,tube,lit,round,shine,shadow,crate:(...a)=>crate(main,...a),
    caseAt:(kind,x,y,a=0)=>container(main,{kind,x,y},a)},levels);
  // A restored cabinet on the front deck, facing the open wall.
  const cx=3.2, cz=2.26;
  shadow(cx,cz,2.5,2.1);
  box(cx,0,cz,1.24,1,.93,'#122437');
  box(cx,.94,cz-.09,1.23,1.1,.72,'#102130');
  for(const sign of pair) {
    box(cx+.594*sign,.03,cz,.08,2.12,.99,'#186c79');
    lit(cx+.588*sign,.08,cz+.51,.048,2.06,.038,'#4df9ed');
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
  shine(cx,1.47,cz+.54,1,'45,223,255');
  const won=id=>levels.display?.includes(id);
  if(won('precision')){
    box(.99,.84,.83,.41,.135,.41,'#392821');
    tube(.99,.975,.83,.085,.24,'#d28621');
    round(.99,1.28,.83,.228,.21,.228,'#ffb732');
    tube(.99,1.39,.83,.263,.08,'#ffd586');
    for(const s of pair)bar([.99+s*.19,1.2,.83],[.99+s*.35,1.45,.83],.054,'#fff2b1');
    shine(.99,1.41,.83,.46);
  }
  if(won('lights')){
    bar([1,.77,4.24],[5.73,.77,4.24],.028,iron);
    for(let i=0;i<10;i++)for(let k=0;k<4;k++)
      lit(1.29+i*.46,.664-k*.104,4.24,.38-.089*k,.112,.035,i%2?'#f89d43':'#82e2da');
  }
  if(won('drive')){
    const ridge=[[-.98,0],[-.36,.69],[.03,.25],[.34,.52],[.98,0]];
    box(3.17,2.64,-3.8,2.38,.96,.15,'#172840');
    for(let i=0;i<52;i++) {
      const [x,y]=ridge[Math.floor(i/13)], [a,b]=ridge[Math.floor(i/13)+1], t=i%13/13;
      lit(3.17+x+(a-x)*t,2.76+y+(b-y)*t,-3.7,.091,.076,.05,'#68fff4');
    }
    lit(3.17,2.709,-3.7,2.04,.047,.05,'#ff9561');
    shine(3,3,-3.56,1.8,'53,250,255');
  }
  // The exact contractor mesh, including dyed clothing, armour and the equipped gun.
  const {arrays}=shape(look,true),body=new T.BufferGeometry();
  for(const key of ['position','normal','color'])body.setAttribute(key,new T.BufferAttribute(arrays[key],3));
  body.setIndex(new T.BufferAttribute(arrays.index,1));
  const actor=mesh(body,shade);
  actor.position.set(-1.85,.015,.6);actor.rotation.y=.4;shadow(-1.85,.6,1.3,1.15);
  mesh(main.build(),shade);
  mesh(glow.build(),new T.MeshBasicMaterial({vertexColors:true}),false);
}

function softStamp() {
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#fff');grad.addColorStop(.36,'#ffffffb0');grad.addColorStop(1,'#fff0');
  g.fillStyle=grad;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}

async function picture(gl,levels,look,w) {
  const h=Math.round(w*760/1100);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-frame/2,frame/2,high/2,-high/2,.5,70);
  cam.position.set(5.4,21,18);cam.lookAt(0,.1,0);cam.updateMatrixWorld();
  const project=(x,y,z)=>{
    const v=new T.Vector3(x,y,z).project(cam); return [(1+v.x)*w/2,(1-v.y)*h/2];
  };
  const halos=[],resources=new Set(),keep=o=>{resources.add(o);return o;};
  const old=gl.getRenderTarget(),face=gl.getActiveCubeFace(),mip=gl.getActiveMipmapLevel();
  const result=document.createElement('canvas');result.width=w;result.height=h;
  const g=result.getContext('2d');
  try {
    build(scene,levels,look,keep,halos);
    const rt=keep(new T.WebGLRenderTarget(w,h,{samples:2,colorSpace:T.SRGBColorSpace}));
    const data=g.createImageData(w,h);
    let ready;
    try {
      gl.setRenderTarget(rt); gl.render(scene,cam);
      ready=gl.readRenderTargetPixelsAsync(rt,0,0,w,h,new Uint8Array(data.data.buffer));
    } finally {
      // A player can enter the range while the GPU finishes this frame.
      gl.setRenderTarget(old,face,mip);
    }
    await ready;
    if(!data.data[3] || gl.getContext().isContextLost()) throw Error('Camp frame unavailable');
    g.putImageData(data,0,0);
    g.save();g.translate(0,h);g.scale(1,-1);g.drawImage(result,0,0);g.restore();
  } finally {
    for(const o of resources)o.dispose();
  }
  g.globalCompositeOperation='screen';
  for(const {x,y,z,r,colour} of halos) {
    const [cx,cy]=project(x,y,z),radius=w*r/frame;
    const halo=g.createRadialGradient(cx,cy,0,cx,cy,radius);
    for(const [p,a] of [[0,.87],[.19,.45],[.43,.2],[1,0]])halo.addColorStop(p,'rgba('+colour+','+a+')');
    g.fillStyle=halo;g.fillRect(cx-radius,cy-radius,2*radius,2*radius);
  }
  // Steam, chimney smoke and snow stay in the cached frame.
  const weather=makeRng(905);
  function plume(x,y,z,size,n,colour){
    for(let i=0;i<n;i++){
      const t=i/n,[u,v]=project(x+t*t*.48+weather.range(-.13,.13),y+t*size,z);
      const r=w*(.26+.48*t)/frame,cloud=g.createRadialGradient(u,v,0,u,v,r);
      cloud.addColorStop(0,'rgba('+colour+','+.15*(1-t)+')');cloud.addColorStop(1,'transparent');
      g.fillStyle=cloud;g.fillRect(u-r,v-r,r*2,r*2);
    }
  }
  plume(-1.88,3.4,-3.21,2.4,17,'187,199,214');
  if(levels.tub) plume(-5.56,.64,6.48,1.3,11,'162,241,255');
  for(let i=0;i<690;i++){
    const u=weather.next()*w,v=weather.next()*h;
    if(u>w*.22 && u<w*.81 && v>h*.16 && v<h*.74) continue;
    g.fillStyle='rgba(198,226,255,'+weather.range(.12,.6)+')';
    g.beginPath();g.arc(u,v,weather.range(.00032,.00135)*w,0,Math.PI*2);g.fill();
  }
  g.globalCompositeOperation='source-over';
  const vignette=g.createRadialGradient(w*.5,h*.48,h*.29,w*.5,h*.48,w*.59);
  vignette.addColorStop(0,'#030c1d00');vignette.addColorStop(.71,'#06132642');vignette.addColorStop(1,'#051021dd');
  g.fillStyle=vignette;g.fillRect(0,0,w,h);
  const points=Object.fromEntries(Object.entries(anchors).map(([id,a])=>{
    const [x,y]=project(...a);return [id,[100*x/w,100*y/h]];
  }));
  return {result,points};
}

export function shelterRenderer(gl) {
  let cache;
  const render = async (canvas,p)=>{
    const {primary,secondary,sidearm,helmet,body,backpack}=p.inv.equip,gun=primary||secondary||sidearm;
    const look=[1,'contractor',gun?.id,helmet?.id,body?.id,backpack?.id,null,1,
      Object.values(gun?.mods||{}).filter(Boolean).map(m=>m.id),0,wornLook(p),null,visibleWear(p.inv.equip)];
    const display=games.filter(g=>visiblePrize(p,g.id)).map(g=>g.id);
    const w=innerWidth<900?1210:1870, key=JSON.stringify([w,p.stations,look,display]);
    if(cache?.key!==key) {
      const levels={...p.stations,display}, previous=cache?.ready;
      const job=cache={key};
      job.ready=Promise.resolve(previous).catch(()=>{}).then(()=>new Promise(resolve=>setTimeout(resolve,0)))
        .then(()=>cache===job ? picture(gl,levels,look,w) : null);
    }
    const job=cache;
    let frame;
    try {frame=await job.ready;}
    catch(error) {
      if(cache===job) cache=null;
      throw error;
    }
    if(!frame || !canvas.isConnected) return null;
    const {result,points}=frame;
    canvas.width=result.width;canvas.height=result.height;
    canvas.getContext('2d').drawImage(result,0,0);
    return points;
  };
  // The loadout viewer borrows the same context only while open.
  render.inspect = async p => (await import('./studio.js')).studio(gl,p);
  return render;
}
