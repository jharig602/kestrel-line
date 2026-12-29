import { THREE as T, U } from './surface.js';

// A single instanced draw for the whole camera footprint. Droplets stretch
// along their velocity in view space. Flakes drift and tumble independently.
export function precipitation(scene,mobile){
  const limit=mobile?5700:9500, seeds=new Float32Array(limit*4);
  for(let i=0;i<seeds.length;i++)seeds[i]=Math.random();
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geometry.setIndex([0,1,2,0,2,3]);
  geometry.setAttribute('drop',new T.InstancedBufferAttribute(seeds,4));
  const lamp={value:null},offset={value:0},focus={value:new T.Vector3()};
  const material=new T.ShaderMaterial({
    depthWrite:false,transparent:true,
    uniforms:{lamp,offset,focus,uVis:U.uVis,uWindow:U.uWindow,uTime:U.uTime,uSky:U.uSky,uStorm:U.uStorm,uNight:U.uNight,
      uSize:U.uSize,uIn:U.uIn,uScale:U.uScale},
    vertexShader:`
      attribute vec4 drop;
      uniform sampler2D lamp,uVis;
      uniform vec4 uWindow;
      uniform float uTime,uNight,offset,uIn,uScale;
      uniform vec2 uSize;
      uniform vec4 uSky,uStorm;
      uniform vec3 focus;
      varying vec2 vLocal;
      varying vec4 vTint;
      void main(){
        bool ice=uSky.w>0.;
        float s=drop.w, t=uTime;
        float speed=ice?1.05+s*1.34:7.2+s*3.7;
        vec3 p=drop.xyz*vec3(52.,10.,44.);
        p.y=mod(p.y-speed*t,10.);
        p.xz+=vec2(1.,.25)*offset*(ice?.86:.53);
        if(ice)p.xz+=vec2(sin(.94*t+s*39.),cos(t*.67+s*48.))*(.18+.32*s);
        p.xz=mod(p.xz-focus.xz,vec2(52.,44.))-vec2(26.,22.)+focus.xz;
        vec4 light=texture2D(lamp,p.xz/uSize);
        // Reject both a sheltered landing and a flake projected through
        // the player's cutaway roof, even when it is high above the ground.
        vec2 foot=p.xz+(p.xz-cameraPosition.xz)*p.y/max(1.,cameraPosition.y-p.y);
        float cover=max(light.a,texture2D(lamp,foot/uSize).a);
        // Above a solid roof the depth buffer takes care of the eaves.
        // In a cutaway, reject the entire column.
        vec2 mid=mix(foot,p.xz,min(1.,1.6/max(p.y,.01)));
        float room=texture2D(lamp,mid/uSize).a;
        float cut=max(texture2D(uVis,(foot-uWindow.xy)/uWindow.zw).g,
                      texture2D(uVis,(mid-uWindow.xy)/uWindow.zw).g);
        cover=max(cover,room);
        float above=smoothstep(2.6,3.4,p.y)*(1.-uIn)*(1.-smoothstep(.06,.35,cut));
        float edge=1.-smoothstep(.10,.5,cover)*(1.-above);
        float fade=smoothstep(.02,.45,p.y)*(1.-smoothstep(6.,10.,p.y));
        vec4 view=modelViewMatrix*vec4(p,1.);
        vec3 velocity=vec3((ice?.86:.53)*uStorm.y,-speed,.13*uStorm.y);
        vec2 dir=normalize((modelViewMatrix*vec4(velocity,0.)).xy);
        float pixel=-view.z/max(uScale,1.);
        float radius=ice?(.027+.060*s*s):max(.016,pixel*.81);
        float len=ice?radius*(1.+.11*uStorm.y):.12+.19*s;
        view.xy+=dir*position.y*len+vec2(dir.y,-dir.x)*position.x*radius;
        gl_Position=projectionMatrix*view;
        float intensity=ice?uSky.w:uSky.z;
        float alpha=(ice?.28+.46*s:.085+.18*s)*edge*fade*(1.-.76*uIn);
        vec3 colour=mix(vec3(.58,.69,.78),vec3(.16,.26,.39),uNight);
        vTint=vec4(colour*(1.+uStorm.z)+min(light.rgb,vec3(.55))*uStorm.w,alpha*min(1.,intensity*4.));
        vLocal=position.xy;
      }`,
    fragmentShader:`
      varying vec2 vLocal;
      varying vec4 vTint;
      void main(){
        float a=(1.-smoothstep(.09,1.,dot(vLocal,vLocal)))*vTint.a;
        if(a<.005)discard;
        gl_FragColor=vec4(vTint.rgb,a);
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;mesh.renderOrder=8;mesh.visible=false;scene.add(mesh);
  return {
    reset(level){
      lamp.value=level.floors[0].lamp.value;
      mesh.visible=false;
    },
    update(dt,target){
      const {z:rain,w:snow}=U.uSky.value;
      const density=Math.max(rain,snow);
      mesh.visible=density>.005;
      if(!mesh.visible)return;
      // Integrate speed, so a gust bends a shower without teleporting it.
      offset.value+=Math.min(dt,.12)*U.uStorm.value.y;
      geometry.instanceCount=Math.ceil(limit*density*(snow>0?1:.72));
      focus.value.copy(target);
    }
  };
}
