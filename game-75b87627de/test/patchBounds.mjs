import assert from 'node:assert/strict';
import {THREE,Builder,sectorMeshes} from '../client/render/surface.js';
import {fitPatch} from '../client/render/wild.js';
const b=new Builder();
for(let i=0;i<850;i++)b.box((i%96)+.5,0,48-i%46,.32,.81,.54,'#446062');
let smaller=0;
for(const g of sectorMeshes(b,32)){
 const box=g.boundingBox.getBoundingSphere(new THREE.Sphere());
 assert(g.boundingSphere.radius<=box.radius+.00011);
 if(g.boundingSphere.radius<box.radius-.1)smaller++;
 const v=new THREE.Vector3();
 for(const k of g.index.array)assert(g.boundingSphere.containsPoint(v.fromBufferAttribute(g.attributes.position,k)));
}
assert(smaller);
const geo=new THREE.BoxGeometry(1,4,1).translate(0,2,0);
const mesh=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial(),117);
const local=new THREE.Matrix4(),p=new THREE.Vector3();
for(let i=0;i<mesh.count;i++){
 local.makeRotationY(i*.31).scale(p.set(1+(i%6)*.13,1+(i%7)*.19,1.2));
 local.setPosition(i%12*3,Math.sin(i)*4,i%9*4);
 mesh.setMatrixAt(i,local);
}
mesh.computeBoundingSphere();
const before=mesh.boundingSphere.radius;
fitPatch(mesh);
for(let i=0;i<mesh.count;i++){
 mesh.getMatrixAt(i,local);
 for(let k=0;k<geo.attributes.position.count;k++)for(const d of [-1,0,1]){
  p.fromBufferAttribute(geo.attributes.position,k);
  p.x+=d*(.0095*p.y*p.y+.032*Math.min(p.y,1.2));
  assert(mesh.boundingSphere.containsPoint(p.applyMatrix4(local)));
 }
}
console.log(smaller,'tighter static sectors,',mesh.count,'instances enclosed at rest and peak sway',before,mesh.boundingSphere.radius);
