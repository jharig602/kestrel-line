import {THREE,U} from './surface.js';
import {roadSurface} from './roadLayout.js';
import {indoors,SURFACES} from '../../shared/world/floors.js';
import {DECK} from '../../shared/sim/deck.js';
import {heightAt} from '../../shared/world/maps/grades.js';
import {STANCE} from '../../shared/sim/actor.js';

const {smoothstep}=THREE.MathUtils;
const WATER=1,MUD=2,SNOW=3;
const shades=[null,[.73,.86,.95],[.43,.32,.22],[.88,.94,1]];

// Read the same retention and shelter data as the rain materials, once
// per planted boot. Loose ground holds mud longer than the paved lanes.
function surface(map,x,y){
  const f=map.floors[0],i=Math.floor(y)*f.w+Math.floor(x);
  if(x<0||y<0||x>=f.w||y>=f.h||f.deck[i]!==DECK.SOLID||f.walls.cells[i]||
    indoors(f,x,y,f.w)||map.land?.overWater?.[i])return 0;
  if(map.id==='resort'&&x>45&&x<76&&y>90&&y<107)return 0;
  const material=SURFACES[roadSurface(map,0)[i]];
  const soil=material==='snow',road=material==='road';
  if(!soil&&!road&&material!=='rock')return 0;
  const climate=U.uClimate.value,load=U.uSettled.value;
  const snow=Math.max(U.uYear.value.z,load.y);
  if(snow>(road ? .52 : .09))return SNOW;
  if(climate.y<1.5||snow>.09)return 0;
  const field=U.uReflection.value?.image?.data;
  const hold=field&&!field[i*4+3]?field[i*4]/255:0;
  if(load.x*hold>(road ? .19 : .58))return WATER;
  return soil&&Math.max(load.x,climate.x)>.44?MUD:0;
}

// Multiply the existing tread texture into the lit surface. Fragment
// visibility also clips a print at a doorway and in the survey view.
export function bootSteps(scene,mobile,sole){
  const limit=mobile?14:26;
  const marks=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new THREE.ShaderMaterial({
      uniforms:{sole:{value:sole},uVis:U.uVis,uWindow:U.uWindow,uSurvey:U.uSurvey},
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
      blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,
      vertexShader:`
        varying vec2 at,st;
        varying vec3 tint;
        void main(){
          vec4 point=instanceMatrix*vec4(position,1.);
          at=point.xz;st=uv;tint=instanceColor;
          gl_Position=projectionMatrix*modelViewMatrix*point;
        }`,
      fragmentShader:`
        uniform sampler2D sole,uVis;
        uniform vec4 uWindow;
        uniform float uSurvey;
        varying vec2 at,st;
        varying vec3 tint;
        void main(){
          float seen=texture2D(uVis,(at-uWindow.xy)/uWindow.zw).g;
          float dent=1.-texture2D(sole,st).r;
          gl_FragColor=vec4(vec3(1.)-tint*dent*seen*(1.-uSurvey),1.);
        }`
    }),limit);
  marks.setColorAt(0,new THREE.Color());
  marks.frustumCulled=false;marks.count=0;scene.add(marks);
  const prints=Array.from({length:limit},()=>({left:0,matrix:new THREE.Matrix4()}));
  const sprays=Array.from({length:mobile?6:12},()=>({active:false}));
  const ink=new THREE.Color(),foot=new THREE.Vector3();
  const poses=new WeakMap();
  let ground,frame=0,printIndex=0,sprayIndex=0;
  function reset(map){
    ground=map;frame+=2;marks.count=0;
    for(const p of prints)p.left=0;
    for(const s of sprays){s.active=false;s.pose=null;}
  }
  function contact(p,a,local,climb,dt){
    if(!ground||ground.light==='dark'||ground.id==='practice'||U.uClimate.value.w<.5||
       a.z!==0||a.dead||a.gone||a.alive===false||a.stance===STANCE.PRONE||climb||
       a.gesture||p.prone>.025||p.sensed||(!local&&a.perception!==2)||!p.root.visible)return;
    let pose=poses.get(p);
    if(!pose){pose={frame:-2};poses.set(p,pose);}
    const previous=pose.walk,continuous=pose.frame===frame-1;
    pose.walk=p.walk;pose.frame=frame;
    if(!continuous||dt<=0||dt>=.25)return;
    // Both support phases of the actual gait, including backward motion.
    // The bones are flat here, just before the body's weight passes over.
    const arc=p.walk-previous;
    if(!arc||Math.abs(arc)>=Math.PI)return;
    const phase=Math.PI*.5-Math.sign(arc)*.45;
    const landing=Math.floor((p.walk-phase)/Math.PI);
    const old=Math.floor((previous-phase)/Math.PI);
    if(landing===old)return;
    const boot=p.mesh.skeleton.bones[(Math.max(landing,old)&1)?9:6];
    boot.updateWorldMatrix(true,false);
    foot.set(.047,-.055,0).applyMatrix4(boot.matrixWorld);
    const x=foot.x,y=foot.z,h=heightAt(ground,x,y);
    if(Math.abs(foot.y-h)>.16)return;
    const kind=surface(ground,x,y);
    if(!kind)return;
    foot.set(1,0,0).transformDirection(boot.matrixWorld);
    const angle=Math.atan2(foot.z,foot.x),c=Math.cos(angle),s=Math.sin(angle);
    // A local boot can leave a short trail. A remote boot can only
    // disturb the surface while its owner is still fully in view.
    if(local&&kind!==WATER){
      const m=prints[printIndex++%limit];
      m.kind=kind;m.left=m.life=kind===SNOW?12:3.6;
      const rise=(u,v)=>heightAt(ground,x+u*.5,y+v*.5)-heightAt(ground,x-u*.5,y-v*.5);
      m.matrix.set(.43*c,0,-.23*s,x, rise(.43*c,.43*s),1,rise(-.23*s,.23*c),h+.014,
        .43*s,0,.23*c,y, 0,0,0,1);
    }
    const spray=sprays[sprayIndex++%sprays.length];
    spray.active=true;spray.x=x;spray.y=y;spray.h=h;spray.t=0;spray.kind=kind;
    spray.heading=angle+(arc<0?0:Math.PI);spray.pose=local?null:pose;
    spray.strength=.54+.46*Math.min(1,Math.abs(arc)/dt*.09);
  }
  function write(n,dt,storey,visible,pos,col,size){
    marks.count=0;
    if(storey!==0||!visible){reset(ground);return n;}
    for(const m of prints){
      if(m.left<=0)continue;
      // Loose snow scours away in a crosswind. Rain fills both mud and snow prints.
      const drift=m.kind===SNOW?Math.max(0,U.uStorm.value.y-3)*.115:0;
      m.left-=dt*(1+drift+U.uSky.value.w*2.4+U.uSky.value.z);
      if(m.left<=0)continue;
      const q=smoothstep(m.left/m.life,0,.78);
      const i=marks.count++;
      marks.setMatrixAt(i,m.matrix);
      marks.setColorAt(i,(m.kind===SNOW?ink.setRGB(.56,.44,.32):ink.setRGB(.42,.54,.65)).multiplyScalar(q));
    }
    if(marks.count){marks.instanceMatrix.needsUpdate=marks.instanceColor.needsUpdate=true;}
    for(const s of sprays){
      if(!s.active)continue;
      s.t+=dt;
      if(s.t>.34||(s.pose&&s.pose.frame!==frame)||!visible(s.x,s.y)){
        s.active=false;s.pose=null;continue;
      }
      const snow=s.kind===SNOW,water=s.kind===WATER,colour=shades[s.kind];
      const count=mobile?4:water?8:6;
      for(let i=0;i<count&&n<size.length;i++){
        const a=s.heading+Math.sin(i*4.57+s.x)*1.61;
        const speed=(.54+.16*(i%4))*s.strength;
        const t=s.t,dy=t*((water?1.14:.86)+.18*(i%4)-4.9*t);
        if(dy<=0)continue;
        const x=s.x+Math.cos(a)*speed*t,y=s.y+Math.sin(a)*speed*t;
        if(!visible(x,y))continue;
        pos[3*n]=x;pos[3*n+1]=s.h+.022+dy;pos[3*n+2]=y;
        col[4*n]=colour[0];col[4*n+1]=colour[1];col[4*n+2]=colour[2];
        col[4*n+3]=(water ? .91 : .69)*s.strength*(1-t/.35);
        size[n++]=(snow ? .145+.34*t : water ? .084 : .082)*(.84+.1*(i%4));
      }
    }
    frame++;
    return n;
  }
  return {reset,contact,write};
}
