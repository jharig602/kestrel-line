// A periodic 3-D humidity field. Build it once, then integrate into a small
// world-space map shared by all receivers. No scene, depth or actor samples.
import * as T from '../../node_modules/three/build/three.module.js';
const span=192, base=62, depth=24;
const wrap=x=>x-Math.floor(x);
const ease=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
export function humidity(){
  const w=64,h=32,field=new Float32Array(w*w*h);
  let seed=0x1928ac6;
  for(const [n,k,weight] of [[5,2,.52],[10,4,.28],[20,8,.14],[40,16,.06]]){
    const grid=Float32Array.from({length:n*n*k},()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    });
    let i=0;
    for(let z=0;z<h;z++){
      const c=z*k/h,lo=Math.floor(c),hi=(lo+1)%k,t=ease(c-lo);
      for(let y=0;y<w;y++){
        const b=y*n/w,j=Math.floor(b),next=(j+1)%n,v=ease(b-j);
        const p=(lo*n+j)*n,q=(lo*n+next)*n,r=(hi*n+j)*n,s=(hi*n+next)*n;
        for(let x=0;x<w;x++){
          const a=x*n/w,l=Math.floor(a),m=(l+1)%n,u=ease(a-l);
          field[i++]+=weight*mix(
            mix(mix(grid[p+l],grid[p+m],u),mix(grid[q+l],grid[q+m],u),v),
            mix(mix(grid[r+l],grid[r+m],u),mix(grid[s+l],grid[s+m],u),v),t);
        }
      }
    }
  }
  const tex=new T.Data3DTexture(Uint8Array.from(field,f=>Math.round(f*255)),w,w,h);
  tex.format=T.RedFormat;
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping;
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// Use the shared calendar, not the time the client connected. All three
// periods close over a 365-day year. Keep the coordinates small on mobile.
export function cloudPhase(out,day,minute,region){
  const d=day+minute/1440;
  return out.set(wrap(35.2*d+.137*region),wrap(9.8*d+.317*region),wrap(11.6*d+.23*region));
}

const march=/* glsl */`
uniform highp sampler3D field;
uniform vec3 phase;
uniform vec2 slope;
uniform float cover,wind;
varying vec2 at;
float condensate(vec2 p,float z){
  // A low, flatter condensation base, with wind shear towards the tops.
  vec2 shear=vec2(.963,.270)*(.025+.003*wind)*z*z;
  float water=texture(field,vec3(p-phase.xy-shear,z*.43-phase.z)).r;
  float cap=smoothstep(.43,1.,z);
  float level=.771-.565*cover+.185*cap+.095*(1.-smoothstep(.0,.17,z));
  return smoothstep(level-.075,level+.095,water)*(1.-smoothstep(.84,1.,z));
}
void main(){
  vec2 lean=slope*${(depth/span).toFixed(6)};
  float sunDepth=0.,transmission=1.,scatter=0.;
  const float stepZ=1./float(STEPS);
  for(int i=0;i<STEPS;i++){
    float z=(float(i)+.5)*stepZ;
    sunDepth+=condensate(at+lean*z,z);
    // A second ray looks up at the underside for reflections. Approximate
    // self-shadowing along the sun path at two distances above each sample.
    float rho=condensate(at,z);
    float block=condensate(at+lean*.13,z+.13)+condensate(at+lean*.34,z+.34);
    float absorbed=1.-exp(-rho*stepZ*5.);
    scatter+=transmission*absorbed*(.29+.71*exp(-block*1.16));
    transmission*=1.-absorbed;
  }
  float shade=1.-exp(-sunDepth*stepZ*3.65*length(vec3(slope,1.)));
  gl_FragColor=vec4(shade,scatter,1.-transmission,1.);
}`;

export function cloudVolume(mobile){
  const side=mobile?80:128;
  const map=new T.WebGLRenderTarget(side,side,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});
  const slope=new T.Vector2(),phase=new T.Vector3();
  const uniforms={field:{value:null},phase:{value:phase},slope:{value:slope},cover:{value:0},wind:{value:0}};
  const scene=new T.Scene(),camera=new T.Camera();
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,defines:{STEPS:mobile?8:12},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:march
  }));
  quad.frustumCulled=false;
  scene.add(quad);
  let lastMinute,lastDay,lastRegion;
  return (gl,U,climate,minute,direction)=>{
    const light=U.uCloudLight.value;
    if(!climate){light.set(0,0,0);return;}
    // Between simulation updates camera motion only changes the lookup.
    if(light.z===1 && U.uCloudMap.value===map.texture && lastMinute===minute &&
      lastDay===climate.day && lastRegion===U.uRegionID.value &&
      uniforms.cover.value===U.uSky.value.x && uniforms.wind.value===U.uStorm.value.y)return;
    uniforms.field.value??=humidity();
    cloudPhase(phase,climate.day??0,minute,U.uRegionID.value);
    // The directional light is mounted eight metres over its target.
    slope.set(direction[0],direction[2]).divideScalar(direction[1]+8);
    uniforms.cover.value=U.uSky.value.x;
    uniforms.wind.value=U.uStorm.value.y;
    const previous=gl.getRenderTarget();
    gl.setRenderTarget(map);
    try{gl.render(scene,camera);}finally{gl.setRenderTarget(previous);}
    lastMinute=minute;lastDay=climate.day;lastRegion=U.uRegionID.value;
    U.uCloudMap.value=map.texture;
    light.set(slope.x,slope.y,1);
  };
}

export const cloudLight=/* glsl */`
uniform sampler2D uCloudMap;
uniform vec3 uCloudLight;
vec2 skyPoint(vec2 slope){
  return (vW.xz+slope*(${base.toFixed(1)}-vW.y))/${span.toFixed(1)};
}
float cloudImage(vec3 ray){
  vec2 lean=ray.xz/max(.36,ray.y);
  vec2 uv=skyPoint(lean)+lean*${(.5*depth/span).toFixed(5)};
  vec2 sky=texture2D(uCloudMap,uv).gb;
  return mix(.5,.31+.17*sky.y+.49*sky.x,uCloudLight.z);
}
`;

export const cloudShade=/* glsl */`
  // Cloud going over, and a roof keeping the day out.
  float cloudDepth=texture2D(uCloudMap,skyPoint(uCloudLight.xy)).r;
  float sunBreak=open*uCloudLight.z*cloudDepth*(1.-.80*uNight)*(1.-.76*uSky.x*uSky.x);
  outgoingLight *= (1.-sunBreak*vec3(.42,.37,.29))*mix(1.,.72,lamp.a*sky);
`;
