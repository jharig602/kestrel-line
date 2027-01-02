import {BAND_SIZE,bandIndex} from '../../shared/world/stormBand.js';
import {quick} from './temporalInputs.js';
import { THREE as T, U } from './surface.js';

// Store height at the actual deck vertices. Half floats permit linear sampling
// in WebGL 2 and a negative beach or a 19 m ridge needs no special encoding.
export function weatherGrades(map){
  const grid=map.land?.heights;
  const samples=grid?Uint16Array.from(grid,x=>T.DataUtils.toHalfFloat(x)):new Uint16Array(1);
  const tex=new T.DataTexture(samples,grid?map.w+1:1,grid?map.h+1:1,T.RedFormat,T.HalfFloatType);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// One instanced pass. Particles stay fixed to the landscape when the camera
// moves. Wrapping only happens at the far edges of its visible footprint.
export function precipitation(scene,mobile){
  const limit=mobile?5700:9500, seeds=new Float32Array(limit*4);
  let state=131998;
  for(let i=0;i<seeds.length;i++){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    seeds[i]=state/4294967296;
  }
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geometry.setIndex([0,1,2,0,2,3]);
  geometry.setAttribute('drop',new T.InstancedBufferAttribute(seeds,4));
  const lamp={value:null},terrain={value:null},offset={value:0},focus={value:new T.Vector3()};
  const band={value:new Float32Array(BAND_SIZE*2)},axis={value:new T.Vector3()};
  let lastBand;
  const material=new T.ShaderMaterial({
    depthWrite:false,transparent:true,defines:{BAND_SIZE},
    uniforms:{band,axis,lamp,terrain,offset,focus,uVis:U.uVis,uWindow:U.uWindow,uTime:U.uTime,uSky:U.uSky,uStorm:U.uStorm,uNight:U.uNight,
      uSize:U.uSize,uIn:U.uIn,uScale:U.uScale,uFront:U.uFront,uBeam:U.uBeam,uMe:U.uMe},
    vertexShader:/* glsl */`
      attribute vec4 drop;
      uniform sampler2D lamp,uVis,terrain;
      uniform vec4 uWindow,uMe,uBeam;
      uniform float uTime,uNight,offset,uIn,uScale;
      uniform vec2 uSize;
      uniform vec4 uSky,uStorm,uFront;
      uniform vec3 focus,axis;
      uniform vec2 band[BAND_SIZE];
      vec2 sampling(vec2 point){
        if(axis.y==0.)return uSky.zw;
        float at=clamp(axis.x-axis.y*dot(point,vec2(1.,.28)),0.,float(BAND_SIZE-1));
        int cell=min(int(at),BAND_SIZE-2);
        return mix(band[cell],band[cell+1],at-float(cell));
      }
      varying vec2 vLocal;
      varying vec4 vTint;
      varying float vIce;
      void main(){

        float s=drop.w, t=uTime;
        float group=fract(s*41.756);
        float gust=uFront.x;

        vec2 windDir=vec2(.963,.270);
        vec2 crossDir=vec2(-windDir.y,windDir.x);
        vec2 span=vec2(54.,42.);
        vec2 world=drop.xz*span;
        vec2 probe=mod(world+windDir*offset*(.32+.16*group)-focus.xz,span)-.5*span+focus.xz;
        vec2 phaseMix=sampling(probe);
        bool ice=fract(drop.w*157.37)<phaseMix.y/max(.00001,phaseMix.x+phaseMix.y);
        float squall=ice?uFront.y:uFront.z;
        float speed=ice?.74+s*1.53:7.6+s*4.1;
        float sail=ice?.65+.31*group:.32+.16*group;
        world+=windDir*offset*sail;
        float eddy=sin(world.x*.24-world.y*.35-t*1.62+group*1.4);
        float phase=t*(.81+.38*s)+group*36.;
        if(ice){
          world+=crossDir*(sin(phase)*(.16+.31*s)+.42*gust*eddy);
          world+=windDir*.18*cos(phase*.62);
        }else world+=crossDir*(.08*eddy*gust);
        world=mod(world-focus.xz,span)-.5*span+focus.xz;
        float altitude=texture2D(terrain,(world+.5)/(uSize+1.)).r;
        // The lower population skims the ground in a whiteout. The remainder
        // turns in the air and catches lamplight above the player's eyeline.
        float low=ice?uFront.y*(1.-smoothstep(.15,.36,group)):0.;
        float height=mod(drop.y*11.-speed*t,11.);
        float fade=smoothstep(0.,.55,height)*(1.-smoothstep(7.5,11.,height));
        height=mix(height,.16+height*.10+.11*eddy,low);
        vec3 p=vec3(world.x,altitude+height,world.y);
        vec4 light=texture2D(lamp,world/uSize);
        // Project the ray onto the local deck. This prevents flakes above
        // a hidden roof being drawn across a cutaway room or a window.
        vec2 foot=world+(world-cameraPosition.xz)*height/max(1.,cameraPosition.y-p.y);
        vec2 mid=mix(foot,world,min(1.,1.6/max(height,.01)));
        float cover=max(light.a,max(texture2D(lamp,foot/uSize).a,texture2D(lamp,mid/uSize).a));
        float cut=max(texture2D(uVis,(foot-uWindow.xy)/uWindow.zw).g,
                      texture2D(uVis,(mid-uWindow.xy)/uWindow.zw).g);
        float above=smoothstep(2.9,4.2,height)*(1.-uIn)*(1.-smoothstep(.05,.29,cut));
        float edge=1.-smoothstep(.06,.42,cover)*(1.-above);
        vec4 view=modelViewMatrix*vec4(p,1.);
        // Indoors only show weather through visible openings. A lamp or
        // the player's torch must never trace a roof hidden by the cutaway.
        edge*=mix(1.,smoothstep(.02,.65,cut),uIn);
        vec2 flow=windDir*sail*uStorm.y*(.84+.37*gust);
        if(ice)flow+=crossDir*cos(phase)*(.35+.28*gust);
        vec3 velocity=vec3(flow.x,-speed*(1.-.9*low),flow.y);
        vec2 projected=(modelViewMatrix*vec4(velocity,0.)).xy;
        vec2 dir=projected/max(.001,length(projected));
        float pixel=-view.z/max(uScale,1.);
        float nearBlur=smoothstep(6.,10.,height)*smoothstep(.77,1.,group);
        float tumble=.7+.3*sin(phase*2.2);
        float radius=ice?max(pixel*.64,(.015+.048*s*s)*tumble):max(.012,pixel*.72);
        float len=ice?radius*(1.1+.38*gust)+.014*uStorm.y*low:
          clamp(length(projected)*(.021+.014*s),.085,.48);
        radius*=1.+nearBlur*1.45;
        len+=.024*nearBlur;
        view.xy+=dir*position.y*len+vec2(dir.y,-dir.x)*position.x*radius;
        gl_Position=projectionMatrix*view;
        vec2 delta=world-uMe.xy;
        float range2=dot(delta,delta);
        float shaft=0.;
        if(uBeam.w>.01){
          float beamAxis=dot(delta,uBeam.xy)*inversesqrt(max(.001,range2));
          shaft=smoothstep(uBeam.z,1.,beamAxis)*(1.-smoothstep(.35*uBeam.w,uBeam.w,range2))*
            (1.-smoothstep(1.8,3.4,height))*cut;
        }
        // Thin the population on the dry side of the front, even when
        // the listener is still in heavy rain or has just stepped inside it.
        vec2 localFall=sampling(world);
        float intensity=localFall.x+localFall.y;
        float fraction=clamp(intensity/max(.0001,axis.z),0.,1.);
        float thin=1.-smoothstep(fraction,fraction+.06,fract(s*397.13));
        float alpha=ice?.31+.49*s:.135+.17*s;
        alpha*=thin*edge*fade*(1.-.67*uIn)*(.87+.25*squall)*min(1.,intensity*4.);
        alpha*=(1.-.55*nearBlur)*(.63+.37*smoothstep(.6,6.,range2));
        vec3 day=ice?vec3(.87,.92,1.):vec3(.46,.61,.74);
        vec3 night=ice?vec3(.22,.32,.49):vec3(.095,.16,.26);
        vec3 colour=mix(day,night,uNight)+uFront.w*vec3(.65,.77,1.);
        colour+=min(light.rgb,vec3(.64))*uStorm.w+shaft*vec3(.83,.74,.53);
        vTint=vec4(colour,alpha);
        vLocal=position.xy;
        vIce=ice?1.:0.;
      }`,
    fragmentShader:/* glsl */`
      varying vec2 vLocal;
      varying vec4 vTint;
      varying float vIce;
      void main(){
        float r=dot(vLocal,vLocal);
        float flake=1.-smoothstep(.055,.97,r);
        float trail=(1.-smoothstep(.1,1.,abs(vLocal.x)))*(.76+.24*vLocal.y)*(1.-smoothstep(.68,1.,abs(vLocal.y)));
        float a=mix(trail,flake,vIce)*vTint.a;
        if(a<.004)discard;
        gl_FragColor=vec4(vTint.rgb,a);
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;mesh.renderOrder=8;mesh.visible=false;mesh.name='Weather';scene.add(quick(mesh));
  let current=null;
  function clear(){
    mesh.visible=false;
    terrain.value?.dispose();
    lastBand=null;current=null;terrain.value=lamp.value=null;
    offset.value=0;
  }
  return {
    clear,
    reset(level){
      if(level.map!==current){clear();current=level.map;}
      lamp.value=level.floors[0].lamp.value;
      mesh.visible=false;
    },
    update(dt,target,below=false,strip){
      const {z:rain,w:snow}=U.uSky.value;
      let density=Math.min(1,rain+snow),count=snow+rain*(.76+.23*U.uFront.value.z);
      if(strip){
        if(strip!==lastBand){
          for(let j=0;j<BAND_SIZE;j++){
            band.value[2*j]=strip.rows[j].rain;
            band.value[2*j+1]=strip.rows[j].snow;
          }
          lastBand=strip;
        }
        const mid=bandIndex(strip,target.x,target.z),r=34*strip.scale;
        for(let j=Math.max(0,Math.floor(mid-r));j<=Math.min(BAND_SIZE-1,Math.ceil(mid+r));j++){
          const cell=strip.rows[j];
          density=Math.max(density,cell.rain+cell.snow);
          count=Math.max(count,cell.snow+cell.rain*(.76+.23*U.uFront.value.z));
        }
      }
      axis.value.set(strip?.origin||0,strip?.scale||0,density);
      mesh.visible=!!current&&!below&&density>.005;
      if(!mesh.visible)return;
      if(!terrain.value)terrain.value=weatherGrades(current);
      offset.value+=Math.min(dt,.12)*U.uStorm.value.y*(.84+.37*U.uFront.value.x);
      geometry.instanceCount=Math.min(limit,Math.ceil(limit*count));
      focus.value.copy(target);
    }
  };
}
