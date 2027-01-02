import { THREE, FLOOR_H, U } from './surface.js';
import { heightAt } from '../../shared/world/maps/grades.js';
import { printTexture, splatTexture } from './paint.js';

// One batch per stamp type. Host sight checks decide which marks exist for this
// client. Clip each pixel again against the current visibility mask as we move.
export function trail(scene) {
  const stamp = (texture,blood) => {
    const material = new THREE.ShaderMaterial({
      uniforms:{stamp:{value:texture},uWindow:U.uWindow,uVis:U.uVis,uSurvey:U.uSurvey},
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
      blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,
      vertexShader:`varying vec2 st,at; varying vec3 tint;
        void main(){
          vec4 p=instanceMatrix*vec4(position,1.);
          st=uv; at=p.xz; tint=instanceColor;
          gl_Position=projectionMatrix*modelViewMatrix*p;
        }`,
      fragmentShader:`uniform sampler2D stamp,uVis;uniform vec4 uWindow;uniform float uSurvey;
        varying vec2 st,at; varying vec3 tint;
        void main(){
          vec2 v=(at-uWindow.xy)/uWindow.zw;
          if(any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.)))) discard;
          vec4 s=texture2D(stamp,st);
          float ink=${blood?'s.a':'1.-s.r'}*texture2D(uVis,v).g*(1.-uSurvey);
          gl_FragColor=vec4(vec3(1.)-tint*ink,1.);
        }`
    });
    const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry().rotateX(-Math.PI/2),material,400);
    mesh.setColorAt(0,new THREE.Color());mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
    return mesh;
  };
  const steps=stamp(printTexture(),false),drops=stamp(splatTexture(),true);
  const m=new THREE.Matrix4(),color=new THREE.Color();
  return (map,tracks,z) => {
    steps.count=drops.count=0;
    if(!map||!tracks?.length)return;
    for(const d of tracks) {
      if(d.z!==z||d.fade>=1)continue;
      const blood=d.kind==='blood',batch=blood?drops:steps;
      if(batch.count>=400)continue;
      const {x,y,deep,dir}=d,c=Math.cos(dir),s=Math.sin(dir);
      const w=blood?.22+.29*deep:.47,l=blood?w:.245;
      const rise=(a,b)=>heightAt(map,x+a/2,y+b/2)-heightAt(map,x-a/2,y-b/2);
      m.set(w*c,0,-l*s,x, rise(w*c,w*s),1,rise(-l*s,l*c),heightAt(map,x,y)+z*FLOOR_H+.014,
            w*s,0,l*c,y,0,0,0,1);
      const i=batch.count++;
      batch.setMatrixAt(i,m);
      batch.setColorAt(i,(blood?color.setRGB(.39,.99,.98):color.setRGB(.86,.72,.55)).multiplyScalar((.48+.52*deep)*(1-d.fade)));
    }
    for(const batch of [steps,drops])if(batch.count)batch.instanceMatrix.needsUpdate=batch.instanceColor.needsUpdate=true;
  };
}
