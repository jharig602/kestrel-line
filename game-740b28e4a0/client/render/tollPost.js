import {THREE,surface,matte} from './surface.js';
import {heightAt} from '../../shared/world/maps/grades.js';
// The open lane stays walkable. The offset barricades and brazier make
// the toll recognizable without invisible collision or a map-wide marker.
export function tollPost(map,site){
  const root=new THREE.Group(),{x,y,dx,dy,side}=site;
  const ground=heightAt(map,x,y);
  root.position.set(x,ground,y);
  root.rotation.y=-Math.atan2(dy,dx);
  const flame=[];
  const material=(color,emissive=0)=>surface(matte({vertexColors:false,color,emissive,emissiveIntensity:emissive?0.8:0}),{lamp:{value:0},grime:true});
  const box=(w,h,d,u,v,s,c,emissive=0)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(c,emissive));
    mesh.position.set(u,v,s);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
  };
  const cyl=(r,h,u,v,s,c,emissive=0)=>{
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),material(c,emissive));
    mesh.position.set(u,v,s);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh;
  };
  for(const u of [-2.5,2.5]){
    const s=-side*2.8;
    for(const j of [-1,1]){
      box(.75,.28,.46,u+j*.65,.14,s,0x756e60);
      box(.13,.96,.13,u+j*.65,.63,s,0x464c4a);
    }
    for(let n=0;n<7;n++)box(.2,.22,.11,u-.6+n*.2,.83,s,n%2?0xb3533e:0xf0dfb5);
  }
  const s=-side*4.7;
  cyl(.40,.72,0,.36,s,0x373a35);
  cyl(.43,.065,0,.73,s,0x6d716a);
  for(let i=0;i<5;i++){
    const f=box(.12,.35,.12,Math.cos(i*2.4)*.21,.9, s+Math.sin(i*2.4)*.21,0xf4a12d,0xff6c09);
    f.rotation.z=(i-2)*.18;flame.push(f);
  }
  for(const u of [-1.2,1.2])box(.55,.45,.51,u,.225,s,0x5c5343);
  root.userData.flicker=now=>flame.forEach((m,i)=>{m.scale.y=.7+.45*(1+Math.sin(now*.012+i*1.7));});
  return root;
}
