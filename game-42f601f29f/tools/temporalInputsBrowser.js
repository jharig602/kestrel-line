// On an isolated blank page served at the game root:
// await (await import('./tools/temporalInputsBrowser.js')).testTemporalInputs()
import * as T from '../node_modules/three/build/three.module.js';
import {makeTemporalInputs} from '../client/render/temporalInputs.js';

export function testTemporalInputs(){
  const gl=new T.WebGLRenderer();
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(90,2,1,50);
  const view={cam,scene,level:{},standing:0,people:new Map(),corpses:new Map()};
  const frame=new T.WebGLRenderTarget(128,64,{samples:4,type:T.HalfFloatType});
  frame.depthTexture=new T.DepthTexture(128,64,T.UnsignedIntType);
  const back=new T.Mesh(new T.PlaneGeometry(48,24),new T.MeshBasicMaterial());
  back.position.z=-8;scene.add(back);
  const geometry=new T.PlaneGeometry(2,2),bone=new T.Bone();
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(16),4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],4));
  const mesh=new T.SkinnedMesh(geometry,new T.MeshBasicMaterial());
  mesh.add(bone);mesh.bind(new T.Skeleton([bone]));mesh.position.z=-4;scene.add(mesh);
  view.me={root:mesh,mesh};
  const probe=new T.WebGLRenderTarget(128,64,{type:T.FloatType,depthBuffer:false});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{motion:{value:null},z:{value:null},color:{value:null}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D motion,z,color;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy);
        gl_FragColor=vec4(texelFetch(motion,p,0).rg,texelFetch(z,p,0).r,texelFetch(color,p,0).g);
      }`
  }));
  quad.frustumCulled=false;
  const projection=cam.projectionMatrix.clone();
  const results=[];
  let expected,cut=0,now=100,fail=false;
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const capture=makeTemporalInputs(gl,f=>{
    if(fail)throw Error('expected test exception');
    const u=quad.material.uniforms;
    u.motion.value=f.motion;u.z.value=f.depth;u.color.value=f.color;
    probe.setSize(f.width,f.height);gl.setRenderTarget(probe);
    gl.render(quad,new T.Camera());
    const sample=x=>{
      const pixel=new Float32Array(4);
      gl.readRenderTargetPixels(probe,x,32,1,1,pixel);
      check(pixel[2]>0&&pixel[2]<1&&pixel[3]>.9,'missing depth or color');
      return pixel.slice(0,2);
    };
    const data=[f.reset,...sample(16),...sample(64)];
    results.push(data);
    check(data.every((v,i)=>i===0?v===expected[i]:Math.abs(v-expected[i])<.025),JSON.stringify({data,expected}));
  });
  function draw(reset,x=0,y=0,bodyX=x,bodyY=y){
    expected=[reset,x,y,bodyX,bodyY];
    gl.setRenderTarget(frame);capture.draw(view,now+=16,cut);
    check(cam.projectionMatrix.equals(projection)&&gl.getRenderTarget()===null&&gl.autoClear,'state leak');
    check(gl.getContext().getError()===0,'WebGL error');
  }
  try{
    draw(true);
    capture.jitter.set(.25,-.25);draw(false); // no motion from sampling offsets
    cam.position.set(.25,.25,0);draw(false,1,-1,2,-2);
    bone.position.x=.5;draw(false,0,0,-4,0);
    mesh.position.y=.5;draw(false,0,0,0,4);
    // A nearer wall must win even when the actor behind it is moving.
    const wall=new T.Mesh(back.geometry,back.material);
    wall.position.z=-2;scene.add(wall);
    bone.position.x=0;draw(false);
    scene.remove(wall);
    cut++;draw(true);
    now+=500;draw(true);
    frame.setSize(127,65);draw(true);
    view.level={};draw(true);
    fail=true;
    try{draw(false);throw Error('missing exception');}catch(e){check(e.message==='expected test exception',e.message);}
    check(cam.projectionMatrix.equals(projection)&&gl.getRenderTarget()===null&&gl.autoClear,'exception state');
    fail=false;draw(true);
    return results;
  }finally{
    capture.dispose();probe.dispose();frame.dispose();mesh.skeleton.dispose();
    for(const o of [quad,back,mesh]){o.geometry.dispose();o.material.dispose();}
    gl.dispose();gl.forceContextLoss();
  }
}
