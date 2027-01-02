// Cosmetic air movement. One reusable transparent batch, no gameplay RNG.
// Local flocks never use a shooter's position, identity or bearing.
import {THREE as T,U,FLOOR_H} from './surface.js';
import {quick} from './temporalInputs.js';
import {heightAt} from '../../shared/world/maps/grades.js';
import {indoors} from '../../shared/world/floors.js';
import {MAT} from '../../shared/sim/materials.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const fract=x=>x-Math.floor(x);
const ash=[.74,.72,.62],mist=[.69,.8,.91],ice=[.84,.9,1],crow=[.024,.035,.044];
const leaf=[[.5,.19,.032],[.34,.22,.07],[.57,.37,.09]];
const machine=/^(boiler|iceplant|compressor|foundry|cooling|steam|pump-hall|pumps)$/;
const cell=(f,x,y)=>x>=0&&x<f.w&&y>=0&&y<f.h?(x|0)+(y|0)*f.w:-1;
const clear=(f,x,y)=>{const i=cell(f,x,y);return f.deck[i]&&!f.walls.cells[i];};

// Scan the roof boundary once. Recheck actual doors before crossing them.
export function airSites(map){
  const f=map.floors[0],trees=[],lips=[],engines=[];
  if(map.light!=='dark')for(let y=1;y<f.h-1;y++)for(let x=1;x<f.w-1;x++){
    const i=x+y*f.w;
    if(f.walls.cells[i]===MAT.TREE){trees.push({x:x+.5,y:y+.5,z:0});continue;}
    if(!clear(f,x,y)||indoors(f,x,y,f.w))continue;
    for(const [a,b] of dirs){
      if(!indoors(f,x+a,y+b,f.w)||!f.deck[i+a+b*f.w])continue;
      const seed=fract(i*.61803399+.12*a+.28*b);
      if(seed<.15||clear(f,x+a,y+b))lips.push({x:x+.5+a*.35,y:y+.5+b*.35,a,b,seed});
    }
  }
  const used=new Set();
  for(const q of map.fittings||[]){
    if(q.kind!=='valves'&&!(q.kind==='machine'&&machine.test(q.venue)))continue;
    const z=q.z||0, key=[q.venue,z,q.x>>4,q.y>>4].join('/');
    if(used.has(key))continue;
    used.add(key);
    engines.push({x:q.x+q.w*.5,y:q.y+q.h*.5,z,cold:q.venue==='iceplant'});
  }
  // The depot steam tunnel is hand authored without machinery fittings.
  if(map.id==='tram')for(const q of map.zones)if(q.id==='steam')
    engines.push({x:q.x0+1.6,y:q.y0+1.3,z:q.z,pipe:true});
  return {trees,lips,engines};
}
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
export function airborne(scene,mobile=false){
  const cap=mobile?92:188;
  const geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(cap*12),3).setUsage(T.DynamicDrawUsage),
    colours=new T.BufferAttribute(new Float32Array(cap*16),4).setUsage(T.DynamicDrawUsage);
  const index=[],coords=[];
  for(let i=0;i<cap;i++){
    const j=4*i;index.push(j,j+1,j+2,j,j+2,j+3);coords.push(-1,-1,1,-1,1,1,-1,1);
  }
  geo.setIndex(index);geo.setAttribute('position',points);geo.setAttribute('airTint',colours);
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  const lamp={value:null};
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{
    lamp,uVis:U.uVis,uWindow:U.uWindow,uSize:U.uSize,uNight:U.uNight,uFront:U.uFront},
    vertexShader:`
      uniform sampler2D lamp,uVis;
      uniform vec2 uSize;
      uniform vec4 uWindow,uFront;
      uniform float uNight;
      attribute vec4 airTint;
      varying vec2 localUV;
      varying vec4 tintAir;
      void main(){
        vec4 light=texture2D(lamp,position.xz/uSize);
        vec2 sightUV=(position.xz-uWindow.xy)/uWindow.zw;
        float seen=texture2D(uVis,clamp(sightUV,0.,1.)).g;
        float sky=(1.-light.a)*(1.-uNight*.83);
        vec3 lum=vec3(.088+.78*sky+.38*uFront.w)+min(light.rgb,vec3(.69));
        tintAir=vec4(lum*airTint.rgb,airTint.a*seen);
        localUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 localUV;
      varying vec4 tintAir;
      void main(){
        float alpha=abs(tintAir.a);
        if(tintAir.a<0.)alpha*=1.-smoothstep(.01,1.,dot(localUV,localUV));
        gl_FragColor=vec4(tintAir.rgb,alpha);
        #include <colorspace_fragment>
      }`});
  material.forceSinglePass=true;
  const mesh=quick(new T.Mesh(geo,material));mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  let n=0,level,sites,age=0,windPath=0,flock=null,cool=0,pending=false;
  function quad(x,h,y,w,dy,d,tilt,c,alpha,edge=0){
    if(n>=cap||Math.abs(alpha)<.002)return;
    const j=n++*4;
    points.setXYZ(j,x-w,h-dy,y-d);
    points.setXYZ(j+1,x+w,h-dy+tilt,y-d);
    points.setXYZ(j+2,x+w+edge,h+dy+tilt,y+d);
    points.setXYZ(j+3,x-w+edge,h+dy,y+d);
    for(let k=j;k<j+4;k++)colours.setXYZW(k,c[0],c[1],c[2],alpha);
  }
  function reset(l){
    level=l;sites=l&&!l.bare&&l.map.id!=='practice'?airSites(l.map):null;
    age=windPath=cool=0;flock=null;pending=false;mesh.visible=false;lamp.value=null;
  }
  function update(dt,me,weather,climate,reduced,onFlock){
    n=0;mesh.visible=false;
    const shot=pending;pending=false;
    if(!sites||reduced||!me||me.gone||me.dead){flock=null;return;}
    const map=level.map,z=me.z,f=map.floors[z];
    lamp.value=level.floors[z].lamp.value;
    const step=Math.min(.1,Math.max(0,dt)),sky=!z&&map.light!=='dark';
    age+=step;
    const wind=sky?clamp(((weather.wind||0)-1)/10):0,rain=sky?weather.rain||0:0,snow=sky?weather.snow||0:0;
    windPath+=step*wind;
    const dist=(x,y)=>(x-me.x)**2+(y-me.y)**2;
    if(shot&&sky&&age>=cool&&climate?.sun?.daylight>.17&&rain+snow<.55&&!indoors(f,me.x,me.y,f.w)){
      const tree=sites.trees.find(q=>dist(q.x,q.y)>30&&dist(q.x,q.y)<300);
      if(tree){
        cool=age+19;flock={...tree,born:age,dir:Math.sin(tree.x*77)>0?1:-1};
        onFlock?.(tree,me);
      }
    }
    if(!sky||flock&&age-flock.born>2.8)flock=null;
    if(flock){
      const q=flock;
      for(let i=0;i<(mobile?3:5);i++){
        const t=age-q.born-i*.095;
        if(t<0||t>2.3)continue;
        const x=q.x+t*q.dir*(4.3+i*.5),y=q.y+t*(i*.74-2)+Math.sin(i*4);
        const h=heightAt(map,q.x,q.y)+2.54+t*2.1+.19*Math.sin(2*i+4*t);
        const alpha=.94*clamp(t*7)*clamp((2.3-t)*2),flap=.24*Math.sin(24*t+i);
        quad(x,h,y,.145,.044,.053,0,crow,alpha);
        for(const s of [-1,1])quad(x-.032*q.dir,h+flap*.5,y+.18*s,.079,flap*.5*s,.165,0,crow,alpha,-q.dir*s*.102);
      }
    }
    // Pools of paper, leaf litter and dry dust travel with the ESE wind.
    // Wrap only at the feathered edge of a world-space window.
    if(wind>.025){
      const count=mobile?31:72,dry=1-Math.max(climate?.moisture||0,rain,snow,climate?.snow||0);
      for(let i=0;i<count;i++){
        const r=fract(i*.618+ .29),d=windPath*(1.6+4*r),p=age*(1.8+r*3)+i*11;
        const a=fract((i*17.23+d-me.x)/40)-.5,b=fract((i*11.8+d*.28-me.y)/40)-.5;
        const x=me.x+a*40,y=me.y+b*40+.18*Math.sin(p);
        if(!clear(f,x,y)||indoors(f,x,y,f.w))continue;
        const fade=clamp(4-9*Math.max(Math.abs(a),Math.abs(b)))*clamp(wind*3)*clamp(dry*2);
        const g=heightAt(map,x,y);
        if(i%4===0)quad(x,g+.27,y,.49,.22,.13,.06,ash,-.125*fade*wind);
        else{
          const paper=i%7===1&&map.id!=='blackpine',size=paper?.136:.071;
          const lift=(.5+.5*Math.sin(p*.65))**3*wind;
          quad(x,g+.12+lift*.84,y,size,.05*Math.sin(p),.74*size*Math.cos(p),.06*Math.sin(p*1.5),
            paper?ash:leaf[i%3],fade*(paper?.78:.44+.43*(climate?.leaf||0)),.056*Math.cos(p));
        }
      }
    }
    if(rain>.02||snow>.02&&wind>.05)for(const q of sites.lips){
      const {x,y,a,b,seed}=q;
      if(dist(x,y)>360||n>=cap-14)continue;
      const open=clear(f,x+a,y+b),g=heightAt(map,x,y);
      if(rain>.02&&seed<.15){
        const t=fract(age*(1.1+seed)+seed*43);
        const h=g+2.72*(1-t*t);
        quad(x,h,y,.022,.049+.21*t,.01,.004,mist,-.64*rain);
        if(t>.78)quad(x,g+.042,y,.15,.061,.11,0,mist,-.29*rain);
        if(open)quad(x+.36*a,g+.05,y+.36*b,.19,.09,.14,0,mist,-.22*rain);
      }
      if(open&&snow>.02&&wind>.05&&a+.28*b>0){
        for(let j=0;j<3;j++){
          const t=fract(age*(.7+.63*wind)+seed*6+j/3),reach=t*(1.1+1.12*wind);
          const u=x+reach*a,v=y+reach*b;
          if(!clear(f,u,v)||!clear(f,x+a*reach*.5,y+b*reach*.5))continue;
          quad(u,heightAt(map,u,v)+.14+.53*(1-t),v,.35,.21,.12,.042,ice,-.39*wind*snow*Math.sin(Math.PI*t));
        }
      }
    }
    // Valve outlets and refrigeration exhaust sit on the correct storey.
    for(const q of sites.engines)if(q.z===z&&dist(q.x,q.y)<296){
      for(let j=0;j<5;j++){
        const t=fract(age*.66+q.x+j*.2),size=.08+t*.27;
        const h=z*FLOOR_H+heightAt(map,q.x,q.y)+(q.pipe?.06:1.23)+(q.cold?-.96:1.28)*t;
        quad(q.x+.26*t+.085*Math.sin(age*3+j),h,q.y,size,size,size*.46,0,mist,-.26*Math.sin(Math.PI*t));
      }
    }
    if(n){geo.setDrawRange(0,n*6);points.needsUpdate=colours.needsUpdate=true;mesh.visible=true;}
  }
  return {mesh,reset,update,report(){pending=true;},dispose(){reset(null);scene.remove(mesh);geo.dispose();material.dispose();}};
}
