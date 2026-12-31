import {THREE,U,FLASHES} from './surface.js';

// Diffusion of direct light only. Visibility and distance haze use their
// original weather inputs. Rain and snow already scatter light separately.
export function fogDiffusion(fog,rain,snow){
  return THREE.MathUtils.smoothstep(fog,.2,.94)*(1-THREE.MathUtils.smoothstep(Math.max(rain,snow),0,.35));
}

// Multiply the lit receiver instead of painting a constant red over it.
// The mask's transparent margins transmit all channels, including at night.
export function stain(map,clock){
  return new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2,
    blending:THREE.CustomBlending, blendSrc:THREE.ZeroFactor, blendDst:THREE.SrcColorFactor,
    uniforms:{mask:{value:map},clock},
    vertexShader:`
      varying vec2 vUv;
      varying vec3 transmission;
      ${clock?'attribute float born; uniform float clock;':''}
      void main(){
        vUv=uv;
        transmission=${clock?'mix(vec3(.76,.066,.04),vec3(.22,.046,.027),smoothstep(2.,65.,clock-born))':'vec3(.13,.12,.12)'};
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D mask;
      varying vec2 vUv;
      varying vec3 transmission;
      void main(){
        gl_FragColor=vec4(mix(vec3(1.),transmission,texture2D(mask,vUv).a),1.);
      }`,
  });
}

// A single light lookup per cold particle, independent of its screen area.
// Flame and powder have their own radiance and bypass this path.
export const particleVertex=`
  attribute vec4 tint;
  attribute float size,cold;
  uniform float uScale,uNight;
  uniform sampler2D uLamp,uVis;
  uniform vec2 uSize;
  uniform vec3 uTorch;
  uniform vec4 uBeam,uWindow,uHaze,uStorm,uSky,uFlash[${FLASHES}];
  varying vec4 vT;
  varying vec3 vLight;
  vec3 localLight(vec2 p){
    vec4 lamp=texture2D(uLamp,p/uSize);
    float openSky=step(.501,uHaze.w)*(1.-lamp.a);
    float day=1.-uNight;
    vec3 sky=mix(vec3(.032,.055,.10),vec3(.98,.97,.94),day);
    sky*=1.-.42*uSky.x*day;
    sky+=vec3(.56,.68,.9)*uStorm.z;
    vec3 light=mix(vec3(.028,.034,.044)*(1.+day),sky,openSky);
    light+=lamp.rgb*mix(1.,uStorm.w,openSky);
    vec2 delta=p-uTorch.xy;
    if(uBeam.w>0.){
      float d2=dot(delta,delta);
      float cone=smoothstep(uBeam.z,1.,dot(delta,uBeam.xy)*inversesqrt(max(.01,d2)));
      float seen=texture2D(uVis,(clamp(p,vec2(2.6),uSize-2.6)-uWindow.xy)/uWindow.zw).g;
      light+=vec3(.78,.83,.9)*cone*seen*seen*exp(-d2/uBeam.w);
    }
    for(int i=0;i<${FLASHES};i++){
      vec2 d=p-uFlash[i].xy;
      light+=vec3(1.,.7,.36)*uFlash[i].z*exp(-dot(d,d)/14.);
    }
    return min(vec3(1.25),light);
  }
  void main(){
    vT=tint;
    vLight=cold>.5?localLight(position.xz):vec3(1.);
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=size*uScale/-p.z;
  }`;

// Expand perpendicular to the projected flight path, so the line stays
// readable at raid zoom without extending either end of the visible segment.
export function tracerMaterial(){
  return new THREE.ShaderMaterial({
    // Added light cannot show on snow, so the trail also dims what is behind it: next to nothing in the dark, a warm line on white.
    transparent:true,depthWrite:false,blending:THREE.CustomBlending,
    blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    uniforms:{uScale:U.uScale},
    vertexShader:`
      uniform float uScale;
      varying vec2 vUv;
      varying vec3 energy;
      void main(){
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec4 p=mv*vec4(position.x,0.,0.,1.);
        vec2 axis=mv[0].xy*(-p.z)+p.xy*mv[0].z;
        vec2 across=vec2(-axis.y,axis.x)*inversesqrt(max(1.e-8,dot(axis,axis)));
        p.xy+=across*position.y*max(.065,-p.z*2.75/uScale);
        gl_Position=projectionMatrix*p;
        vUv=uv;
        #ifdef USE_INSTANCING_COLOR
          energy=instanceColor;
        #else
          energy=vec3(1.);
        #endif
      }`,
    fragmentShader:`
      varying vec2 vUv;
      varying vec3 energy;
      void main(){
        float x=vUv.x;
        float d=abs(2.*vUv.y-1.);
        float core=1.-smoothstep(.025,.48+.15*x,d);
        float halo=1.-smoothstep(0.,1.,d);
        float head=smoothstep(.68,.975,x);
        float taper=smoothstep(0.,.28,x)*(1.-smoothstep(.966,1.,x));
        float power=(.23+.33*x+.56*head)*taper;
        float shown=power*(.84*core+.16*halo);
        float dims=min(1.,1.6*energy.r)*(.52+.34*x)*smoothstep(0.,.12,x)*(1.-smoothstep(.966,1.,x))*smoothstep(0.,.7,1.-d);
        gl_FragColor=vec4(energy*mix(vec3(1.,.31,.054),vec3(1.,.68,.26),head)*shown,dims);
      }`,
  });
}
