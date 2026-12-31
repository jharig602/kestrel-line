// What gathering frames needs to know (temporal.js): how far everything on screen has moved since the last one.
// These targets belong to this WebGL context. They are NOT shared Direct3D texture handles.
import {THREE as T} from './surface.js';

const MAX_BONES=24; // Kestrel bodies use 15, plus an optional visor.
/** What is thin and quick has this layer as well: rain, snow, sparks, the trail of a bullet, a laser. An average of many frames loses it, so where any of it is, the frame of now counts. */
export const QUICK=3;
export const quick=(m)=>{m.layers.enable(QUICK);return m;};
const common=`
  uniform vec2 size, jitter;
  uniform sampler2D sceneZ;
  uniform bool reset;
  // Previous minus current, in render pixels. Origin top left, +Y down.
  vec2 velocity(vec4 oldClip){
    if(reset || oldClip.w<=0.)return vec2(0.);
    vec2 oldPixel=(oldClip.xy/oldClip.w*.5+.5)*size;
    return clamp((oldPixel-gl_FragCoord.xy)*vec2(1.,-1.)+jitter,-size,size);
  }
`;
const background=`
  ${common}
  uniform mat4 toPrevious;
  void main(){
    float z=texelFetch(sceneZ,ivec2(gl_FragCoord.xy),0).r;
    vec4 clip=vec4(gl_FragCoord.xy/size*2.-1.,z*2.-1.,1.);
    gl_FragColor=vec4(z>=1.?vec2(0.):velocity(toPrevious*clip),0.,1.);
  }
`;
const bodyVertex=`
  attribute vec4 skinIndex, skinWeight;
  uniform mat4 currentPose[${MAX_BONES}], previousPose[${MAX_BONES}];
  uniform mat4 previousVP;
  varying vec4 oldPosition;
  void main(){
    vec4 curr=vec4(0.),prev=vec4(0.);
    for(int i=0;i<4;i++){
      int b=int(skinIndex[i]);
      vec4 p=vec4(position,1.)*skinWeight[i];
      curr+=currentPose[b]*p;
      prev+=previousPose[b]*p;
    }
    oldPosition=previousVP*prev;
    gl_Position=projectionMatrix*viewMatrix*curr;
  }
`;
const bodyFragment=`
  ${common}
  varying vec4 oldPosition;
  void main(){
    float z=texelFetch(sceneZ,ivec2(gl_FragCoord.xy),0).r;
    // Reject hidden actors, including when a nearer wall crosses the body.
    if(abs(gl_FragCoord.z-z)>max(2.e-6,min(.0002,fwidth(gl_FragCoord.z))))discard;
    gl_FragColor=vec4(velocity(oldPosition),0.,1.);
  }
`;
const matrices=()=>Array.from({length:MAX_BONES},()=>new T.Matrix4());

// consume is synchronous. Copy the frame before returning if it must outlive
// this draw. The caller supplies the native provider's jitter in render pixels.
export function makeTemporalInputs(gl,consume){
  if(typeof consume!=='function')throw new TypeError('Missing frame consumer');
  if(!gl.extensions.has('EXT_color_buffer_float'))throw Error('Float motion target unavailable');
  const motion=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,format:T.RGFormat,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true});
  const brief=new T.WebGLRenderTarget(1,1,{samples:4,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}), paper=new T.Color();
  const size=new T.Vector2(), jitter=new T.Vector2();
  const previousVP=new T.Matrix4(), currentVP=new T.Matrix4(), toPrevious=new T.Matrix4();
  const projection=new T.Matrix4(), inverse=new T.Matrix4(), worldBind=new T.Matrix4();
  const uniforms={size:{value:size},jitter:{value:jitter},sceneZ:{value:null},
    reset:{value:true},previousVP:{value:previousVP},toPrevious:{value:toPrevious}};
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:background,depthTest:false,depthWrite:false,blending:T.NoBlending
  }));
  plane.frustumCulled=false;
  const overlay=new T.Scene();
  overlay.add(plane);
  plane.renderOrder=-1;
  const records=new Map();
  let count=0, lastTime, lastLevel, lastCut, lastFloor, invalid=true;
  function track(p){
    const m=p?.mesh;
    if(!m?.isSkinnedMesh || !p.root.visible || !m.visible || !m.material.visible || !m.material.depthWrite)return;
    const n=m.skeleton.bones.length;
    if(n>MAX_BONES)throw Error('Unsupported bone count '+n);
    let r=records.get(m);
    if(!r){
      const pose=matrices(), old=matrices();
      const proxy=new T.Mesh(m.geometry,new T.ShaderMaterial({
        uniforms:{...uniforms,currentPose:{value:pose},previousPose:{value:old}},
        vertexShader:bodyVertex,fragmentShader:bodyFragment,blending:T.NoBlending,side:m.material.side
      }));
      proxy.frustumCulled=false;
      overlay.add(proxy);
      r={proxy,pose,old};records.set(m,r);
    }
    r.seen=count;
    worldBind.multiplyMatrices(m.matrixWorld,m.bindMatrixInverse);
    for(let i=0;i<n;i++){
      r.old[i].copy(r.pose[i]);
      r.pose[i].multiplyMatrices(worldBind,m.skeleton.bones[i].matrixWorld)
        .multiply(m.skeleton.boneInverses[i]).multiply(m.bindMatrix);
      if(!r.ready||uniforms.reset.value)r.old[i].copy(r.pose[i]);
    }
    r.ready=true;
  }
  function drop(m,r){
    overlay.remove(r.proxy);r.proxy.material.dispose();
    records.delete(m); // geometry and skeleton are owned by the game
  }
  return {
    jitter,
    reset(){invalid=true;},
    dispose(){
      for(const [m,r] of records)drop(m,r);
      motion.dispose();brief.dispose();plane.material.dispose();plane.geometry.dispose();
      uniforms.sceneZ.value=null;lastLevel=null;invalid=true;
    },
    draw(view,now,cut){
      const {scene,cam,level,standing}=view;
      const frame=gl.getRenderTarget();
      if(!frame?.depthTexture || !cam.isPerspectiveCamera)throw Error('Expected the game scene target and camera');
      const {width,height}=frame;
      const reset=invalid||level!==lastLevel||standing!==lastFloor||cut!==lastCut||
        width!==size.x||height!==size.y||now<=lastTime||now-lastTime>250;
      invalid=true;
      size.set(width,height);
      motion.setSize(width,height);brief.setSize(width,height);
      uniforms.sceneZ.value=frame.depthTexture;
      uniforms.reset.value=reset;
      const clear=gl.autoClear, seen=cam.layers.mask, moves=scene.matrixWorldAutoUpdate, shade=gl.shadowMap.autoUpdate, alpha=gl.getClearAlpha(), back=scene.background;gl.getClearColor(paper);
      projection.copy(cam.projectionMatrix);
      inverse.copy(cam.projectionMatrixInverse);
      try{
        cam.projectionMatrix.elements[8]-=2*jitter.x/width;
        cam.projectionMatrix.elements[9]+=2*jitter.y/height;
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        gl.render(scene,cam);
        currentVP.multiplyMatrices(projection,cam.matrixWorldInverse);
        if(reset)previousVP.copy(currentVP);
        toPrevious.multiplyMatrices(previousVP,cam.matrixWorld).multiply(cam.projectionMatrixInverse);
        track(view.me);
        for(const p of view.people.values())track(p);
        for(const p of view.corpses.values())track(p);
        for(const [m,r] of records)if(r.seen!==count)drop(m,r);
        gl.setRenderTarget(motion); // resolve the MSAA colour and depth first
        gl.autoClear=false;gl.clearDepth();
        gl.render(overlay,cam);
        // Only the quick things, on black. Everybody stands where the last picture had them, and the shadows are drawn already.
        cam.layers.set(QUICK);scene.background=null;scene.matrixWorldAutoUpdate=false;gl.shadowMap.autoUpdate=false;
        gl.setRenderTarget(brief);gl.setClearColor(0,0);gl.clear();gl.render(scene,cam);
        gl.setRenderTarget(null);
        consume({now,index:count,width,height,reset,deltaMs:reset?0:now-lastTime,
          jitterX:jitter.x,jitterY:jitter.y,near:cam.near,far:cam.far,
          color:frame.texture,depth:frame.depthTexture,motion:motion.texture,quick:brief.texture,
          currentVP,previousVP,projection,actors:records.size});
        previousVP.copy(currentVP);
        lastTime=now;lastLevel=level;lastCut=cut;lastFloor=standing;
        count++;invalid=false;
      }finally{
        cam.projectionMatrix.copy(projection);
        cam.projectionMatrixInverse.copy(inverse);
        gl.autoClear=clear;cam.layers.mask=seen;scene.background=back;scene.matrixWorldAutoUpdate=moves;gl.shadowMap.autoUpdate=shade;gl.setClearColor(paper,alpha);
        gl.setRenderTarget(null);
      }
    }
  };
}
