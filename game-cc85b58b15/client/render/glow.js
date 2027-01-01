/**
 * From light to picture.
 *
 * The world is drawn into a target that can hold light brighter than white, and only turned into
 * a picture here: shade where things meet, bright things spilling, then exposure and a grade, the
 * way film does it. Doing it in this order is why a lamp can glow without the snow washing out.
 */

import { easu, rcas } from './fsr1.js';
import { makeGather } from './temporal.js';
import { upscaling, setUpscaling, sourceSize, renderRatio } from '../upscaling.js';
import { THREE } from './surface.js';

const LOOK = {
  /** Contact shade: reach in metres, and strength. */
  reach: 1.14, shade: 1.68,
  bloom: 0.025, over: 1.38,
  exposure: 1.43, vignette: 0.086, grain: 0.005, colour: .87,
};
const VERT = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const LEVELS = 5;

export function makeGlow(gl, syncResolution=()=>{}) {
  const size = new THREE.Vector2(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), scene = new THREE.Scene(), flat = new THREE.Camera();
  quad.frustumCulled = false; scene.add(quad);
  const soft = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.HalfFloatType });
  const pass = (uniforms, fragmentShader, extra = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, ...uniforms }, vertexShader: VERT, fragmentShader: `varying vec2 v; uniform sampler2D t; uniform vec2 px; ${fragmentShader}`, ...extra });

  const picture = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  picture.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const shadeA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), shadeB = shadeA.clone(), steps = Array.from({ length: LEVELS }, soft), back = Array.from({ length: LEVELS }, soft);

  const uInv = { value: new THREE.Matrix4() }, uLens = { value: new THREE.Vector2() };
  // Around each point, how much of what is near stands over it.
  const occlude = pass({ uInv, uLens }, `uniform mat4 uInv; uniform vec2 uLens;
    vec3 at(vec2 q){ vec4 p=uInv*vec4(q*2.-1.,texture2D(t,q).r*2.-1.,1.); return p.xyz/p.w; }
    void main(){
      vec3 p=at(v), l=at(v-vec2(px.x,0.)), r=at(v+vec2(px.x,0.)), d=at(v-vec2(0.,px.y)), u=at(v+vec2(0.,px.y));
      vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(d.z-p.z)<abs(u.z-p.z)?p-d:u-p, n=normalize(cross(dx,dy));
      float R=${LOOK.reach.toFixed(3)}, spin=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, sum=0.;
      for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., a=spin+float(i)*2.39996; vec2 o=vec2(cos(a)*uLens.x,sin(a)*uLens.y)*(.16*k+.84*k*k)*R/-p.z;
        vec3 q=at(v+o)-p; float qq=dot(q,q), f=max(0.,1.-qq/(R*R)); sum+=f*f*max(0.,dot(q,n)-.013)/(sqrt(qq)+.026); }
      gl_FragColor=vec4(clamp(1.-sum/14.*2.4*${LOOK.shade.toFixed(3)},0.,1.),fract(-p.z*vec2(1./64.,1.)),1.); }`);
  const even = pass({ d: { value: new THREE.Vector2() } }, `uniform vec2 d; float far(vec4 c){ return floor(c.g*64.-c.b+.5)+c.b; }
    void main(){ vec4 c=texture2D(t,v); float z=far(c), s=c.r, w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(t,v+d*float(i)); float dz=abs(far(q)-z); float k=exp(-float(i*i)*.17-min(dz,64.-dz)*7.); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,c.b,1.); }`);
  const first = pass({}, `void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec3 c=min(texture2D(t,v+px*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(24.)); float m=max(c.r,max(c.g,c.b)); s+=c*max(0.,m-${LOOK.over.toFixed(2)})/(m+.4); } gl_FragColor=vec4(s*.25,1.); }`);
  const down = pass({}, 'void main(){ vec3 c=texture2D(t,v).rgb*.25; for(int i=0;i<4;i++) c+=texture2D(t,v+px*vec2(i%2==0?-1.2:1.2,i<2?-1.2:1.2)).rgb*.1875; gl_FragColor=vec4(c,1.); }');
  const up = pass({ base: { value: null } }, 'uniform sampler2D base; void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) c+=texture2D(t,v+px*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.); gl_FragColor=vec4(texture2D(base,v).rgb+c/16.*1.12,1.); }');
  // Film grain and night-vision noise must remain at display resolution.
  const display=`
    uniform float time;
    uniform vec4 tubes;
    float speck(vec2 at,float k){ return fract(sin(dot(at+k,vec2(12.9898,78.233)))*43758.5453); }
    vec3 displayEffects(vec3 c,float l,float haloEnergy){
      float n=fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*${LOOK.grain}*(1.-l*.6);
      if(tubes.x>0.){
        // One colour, because behind the tubes there is a screen and not the world. What is too bright runs over its edges.
        float y=dot(c,vec3(.36,.52,.12))+.16*haloEnergy;
        vec2 cell=floor(gl_FragCoord.xy/2.);
        // The grain is the light arriving a little at a time: worst where there is least.
        float a=speck(cell,floor(time*31.)), b=speck(cell.yx,floor(time*31.)+7.);
        y+=(a-.5)*tubes.z*(.5+.5*exp(-y*4.))+step(1.-.012*tubes.z*exp(-y*6.),b)*.34;
        y=max(0.,y);
        vec3 green=vec3(.20,1.,.34)*y+vec3(.55,.10,.42)*y*y*.75, white=vec3(.80,.98,1.)*y;
        // The rim of the eyepiece. One of them is a smaller window than four.
        vec2 r=(v-.5)*vec2(2.,1.85); float e=length(pow(abs(r),vec2(2.4)));
        float rim=1.-smoothstep(tubes.w>1.5?.86:.62,tubes.w>1.5?1.24:1.05,e)*.72;
        c=mix(c,mix(green,white,tubes.y)*rim,tubes.x);
      }
      return c;
    }
  `;
  const lens={time:{value:0},tubes:{value:new THREE.Vector4()}};
  const last = pass({ ...lens, glow:{value:null}, shade:{value:null}, reconstruct:{value:false} }, `
    uniform sampler2D glow,shade;
    uniform bool reconstruct;
    ${display}
    // Sharpen resolved scene detail before bloom, tone mapping and UI. Use a
    // single gain for all channels so dark cloth keeps its original hue.
    float luminanceAt(vec2 offset) {
      return dot(texture2D(t,v+px*offset).rgb,vec3(.2126,.7152,.0722));
    }
    vec3 resolveDetail(vec3 c) {
      float y=dot(c,vec3(.2126,.7152,.0722));
      float w=luminanceAt(vec2(-1.,0.)), e=luminanceAt(vec2(1.,0.));
      float n=luminanceAt(vec2(0.,1.)), s=luminanceAt(vec2(0.,-1.));
      float lo=min(y,min(min(w,e),min(n,s))), hi=max(y,max(max(w,e),max(n,s)));
      // Fade at hard silhouettes, luminous points and near-black fog.
      float amount=.29*(1.-smoothstep(.38,.92,(hi-lo)/(hi+.008)))*smoothstep(.002,.023,y);
      float detail=y-.25*(w+e+n+s);
      // Reduce shimmering single-texel peaks on roofs, fir needles and
      // patterned floors. Leave silhouettes and luminous points alone.
      float corner=min(abs(w-e),abs(n-s));
      float fine=1.-smoothstep(.025,.18,corner/(hi+.008));
      float peak=smoothstep(.12,.42,abs(detail)/(hi+.008))*fine;
      amount*=1.-.7*peak;
      return c*(1.+clamp(amount*detail/(y+.007),-.16,.18));
    }
    vec3 film(vec3 c){
      c*=${(LOOK.exposure / 0.6).toFixed(4)};
      c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;
      c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
      return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
    void main(){
      vec3 c=texture2D(t,v).rgb;
      if(!reconstruct)c=resolveDetail(c);
      float s=texture2D(shade,v).r;
      // Shade is not black: a little of what is round it still gets in.
      c*=mix(vec3(s*s,s*s*1.009,s*s*1.025),vec3(1.),.21);
      vec3 halo=texture2D(glow,v).rgb;
      c+=halo*${LOOK.bloom.toFixed(3)}*(1.+5.*tubes.x);
      c=film(max(c,0.)); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
      float l=dot(c,vec3(.30,.59,.11));
      c=mix(vec3(l),c,${LOOK.colour}+.033*(1.-l));
      // Lift dark midtones without lifting black fog or flattening snow highlights.
      float lift=smoothstep(.025,.19,l)*(1.-smoothstep(.23,.54,l));
      c+=vec3(.018,.025,.033)*lift;
      // Temper bright synthetic greens. Preserve lamp and signal colours.
      float leaf=max(0.,c.g-max(c.r,c.b));
      c=mix(c,vec3(l),min(.22,leaf*.73));
      // Fade the warm shoulder back to neutral for white snow and tracers.
      c+=vec3(.007,.004,-.002)*smoothstep(.34,.76,l)*(1.-smoothstep(.8,1.,l));
      vec2 q=(v-.5)*vec2(1.12,1.); c*=1.-smoothstep(.34,.88,length(q))*${LOOK.vignette};
      float energy=min(1.4,dot(halo,vec3(.33)));
      if(reconstruct){
        gl_FragColor=vec4(clamp(c,0.,1.),energy/1.4);
        return;
      }
      c=displayEffects(c,l,energy);
      gl_FragColor=vec4(c,1.); }`, { blending: THREE.NoBlending });

  const output=new THREE.Vector2();
  // RGBA8 holds perceptual values verbatim. An sRGB texture would decode
  // them back to linear light before EASU. Allocate only while enabled.
  const buffer=()=>new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
  const scale=pass({},easu,{blending:THREE.NoBlending});
  // Area resolve for 1–2x sources. Fractional scales can cover three
  // texels per axis. Weight by pixel overlap, including the last odd row.
  // RGB is display encoded, alpha is linear night-vision bloom energy.
  const reduce=pass({footprint:{value:new THREE.Vector2()}},`
    uniform vec2 footprint;
    vec3 decodeRGB(vec3 c){
      return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
    }
    vec3 encodeRGB(vec3 c){
      return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
    }
    void main(){
      vec2 start=(gl_FragCoord.xy-.5)*footprint;
      ivec2 base=ivec2(floor(start)), edge=textureSize(t,0)-1;
      vec2 lo=fract(start), hi=lo+footprint;
      vec4 sum=vec4(0.);
      for(int y=0;y<3;y++)for(int x=0;x<3;x++){
        vec2 at=vec2(x,y);
        vec2 overlap=min(at+1.,hi)-max(at,lo);
        if(min(overlap.x,overlap.y)<=0.)continue;
        vec4 c=texelFetch(t,min(base+ivec2(x,y),edge),0);
        sum+=vec4(decodeRGB(c.rgb),c.a)*overlap.x*overlap.y;
      }
      sum/=footprint.x*footprint.y;
      gl_FragColor=vec4(encodeRGB(sum.rgb),sum.a);
    }`,{blending:THREE.NoBlending});
  const ctx=gl.getContext();
  const maxSide=Math.min(gl.capabilities.maxTextureSize,ctx.getParameter(ctx.MAX_RENDERBUFFER_SIZE),
    ...ctx.getParameter(ctx.MAX_VIEWPORT_DIMS));
  function ratio(){
    return renderRatio(upscaling.ratio,gl.domElement.width,gl.domElement.height,maxSide);
  }
  const sharpen=pass({...lens,gain:{value:0},energy:{value:null},apart:{value:false}},`
    uniform sampler2D energy; uniform bool apart;
    ${display}
    ${rcas}
    void main(){
      vec4 colour=sharpen();
      // A gathered picture keeps count of its frames where the others keep the light behind the tubes.
      if(apart)colour.a=texture2D(energy,v).a;
      float l=dot(colour.rgb,vec3(.30,.59,.11));
      gl_FragColor=vec4(displayEffects(colour.rgb,l,colour.a*1.4),1.);
    }`,{blending:THREE.NoBlending});
  let graded=null, resampled=null;
  function prepare(){
    syncResolution();
    gl.getDrawingBufferSize(output);
    size.copy(output);
    if(!upscaling.smart)gathered?.drop();
    if(upscaling.mode==='off'){
      graded?.dispose();resampled?.dispose();
      graded=resampled=null;
      return;
    }
    const r=ratio();
    size.set(sourceSize(output.x,r),sourceSize(output.y,r));
    graded??=buffer();
    graded.setSize(size.x,size.y);
    if(size.equals(output)){
      resampled?.dispose();resampled=null;
    }else{
      resampled??=buffer();
      resampled.setSize(output.x,output.y);
    }
  }

  let gathered = null;
  const draw = (mat, from, to, w, h) => { mat.uniforms.t.value = from; mat.uniforms.px.value.set(1 / w, 1 / h); quad.material = mat; gl.setRenderTarget(to); gl.render(scene, flat); };

  // Three reports a shader link failure through its debug callback. Keep
  // the original final pass available if a driver rejects the optional GLSL.
  let failed, previous;
  function shaderError(ctx,program,...args){
    failed=true;
    console.warn('Selected resolution mode unavailable on this device',ctx.getProgramInfoLog(program));
    previous?.(ctx,program,...args);
  }
  function present(frame){
    failed=false; let full=null;
    previous=gl.debug.onShaderError;
    gl.debug.onShaderError=shaderError;
    try{
      if(frame){
        gathered??=makeGather(pass,draw);
        full=gathered.draw(graded,frame,output);
      }else if(resampled){
        const downsample=size.x>output.x || size.y>output.y;
        if(downsample)reduce.uniforms.footprint.value.copy(size).divide(output);
        draw(downsample?reduce:scale,graded.texture,resampled,size.x,size.y);
      }
      if(!failed){
        sharpen.uniforms.gain.value=upscaling.strength/100;
        sharpen.uniforms.apart.value=!!full;sharpen.uniforms.energy.value=graded.texture;
        draw(sharpen,(full||resampled||graded).texture,null,output.x,output.y);
      }
    }finally{
      gl.debug.onShaderError=previous;
    }
    if(failed){
      // Evict the failed program so a retry cannot silently reuse it.
      scale.dispose();
      reduce.dispose();
      sharpen.dispose();
      for(const m of gathered?.mats||[])m.dispose();gathered?.drop();
      setUpscaling('off',upscaling.strength);
      last.uniforms.reconstruct.value=false;
      draw(last,picture.texture,null,size.x,size.y);
    }
  }
  return {
    ratio, maxSide,
    /** Where the world should be drawn. */
    begin() {
      prepare();
      if (picture.width !== size.x || picture.height !== size.y) {
        const at = (k) => [Math.max(1, size.x >> k), Math.max(1, size.y >> k)];
        picture.setSize(size.x, size.y); shadeA.setSize(...at(1)); shadeB.setSize(...at(1));
        steps.forEach((s, k) => s.setSize(...at(k + 1))); back.forEach((s, k) => s.setSize(...at(k + 1)));
      }
      gl.setRenderTarget(picture);
    },
    /** Night vision in front of your eyes: [how far down it is, white or green, grain, how many tubes], or null. */
    tubes(t) { last.uniforms.tubes.value.set(...(t || [0, 0, 0, 0])); },
    /** `frame` is what temporalInputs.js says about this one, for the modes that gather. */
    finish(now, cam, frame = null) {
      const clear = gl.autoClear; gl.autoClear = false;
      uInv.value.copy(cam.projectionMatrixInverse); uLens.value.set(cam.projectionMatrix.elements[0] / 2, cam.projectionMatrix.elements[5] / 2);
      draw(occlude, picture.depthTexture, shadeA, size.x, size.y);
      even.uniforms.d.value.set(1 / shadeA.width, 0); draw(even, shadeA.texture, shadeB, 1, 1);
      even.uniforms.d.value.set(0, 1 / shadeA.height); draw(even, shadeB.texture, shadeA, 1, 1);
      draw(first, picture.texture, steps[0], size.x, size.y);
      for (let k = 1; k < LEVELS; k++) draw(down, steps[k - 1].texture, steps[k], steps[k - 1].width, steps[k - 1].height);
      let from = steps[LEVELS - 1];
      for (let k = LEVELS - 2; k >= 0; k--) { up.uniforms.base.value = steps[k].texture; draw(up, from.texture, back[k], from.width, from.height); from = back[k]; }
      last.uniforms.glow.value = from.texture; last.uniforms.shade.value = shadeA.texture; last.uniforms.time.value = now % 1000;
      try{
        last.uniforms.reconstruct.value=!!graded;
        draw(last,picture.texture,graded,size.x,size.y);
        if(graded)present(frame);
      }finally{
        gl.setRenderTarget(null);
        gl.autoClear=clear;
      }
    },
  };
}
