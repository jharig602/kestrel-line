// Branching broadleaf crowns for Customs. The alpha texture is shared by every tree.
import {THREE,Builder,matrixAt} from './surface.js';
let tex;const lod=[];
export function leaves(){
 if(tex)return tex;
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,104,20,49);
 let seed=33891;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<19;j++){
   const a=j*2.399,range=17+82*Math.sqrt(R()),x=128+Math.cos(a)*range,y=128+Math.sin(a)*range;
   g.lineWidth=1.8;g.strokeStyle='#615631';g.beginPath();g.moveTo(128,128);g.lineTo(x,y);g.stroke();
   for(let i=0;i<29;i++){
     const v=.6+R()*.53,T=v>1.05?'#ffedb7':v>.93?'#fbf6da':v>.79?'#c2c79a':'#7f8a60';
     const X=Math.max(10,Math.min(246,x+(R()-.5)*55)),Y=Math.max(10,Math.min(246,y+(R()-.5)*55));
     // Tapered leaf, shaded underside and central vein, baked once.
     const length=4+R()*5,wide=2+R()*2.7,angle=a+R()*3;
     g.save();g.translate(X,Y);g.rotate(angle);g.scale(length,wide);
     g.fillStyle=T;g.beginPath();g.moveTo(-1,0);
     g.bezierCurveTo(-.67,-1.18,.07,-1.15,1.1,0);
     g.bezierCurveTo(.13,1.08,-.72,1.25,-1,0);g.fill();
     g.fillStyle='#23331d55';g.beginPath();g.moveTo(-1,0);
     g.bezierCurveTo(-.72,1.25,.13,1.08,1.1,0);g.fill();
     g.fillStyle='#fff6bb77';g.fillRect(-.92,-.057,1.71,.114);g.restore();
   }
 }
 tex=new THREE.CanvasTexture(c);tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
export function lindens(far=false){
 const idx=far?1:0;
 if(lod[idx])return lod[idx];
 lod[idx]=[0,1,2,3].map(k=>{
  const clusters=[],b=new Builder(),branch=new THREE.CylinderGeometry(.45,1,1,7);
  const rnd=i=>{const u=Math.sin(i*3673.37+17*k)*5207.31;return u-Math.floor(u)};
  const twig=(p,q,t)=>{
    const a=new THREE.Vector3(...p),v=new THREE.Vector3(...q).sub(a),l=v.length(),first=b.uv.length;
    b.add(branch,new THREE.Matrix4().compose(a.addScaledVector(v,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),new THREE.Vector3(t,l,t)),'#514235');
    for(let i=first;i<b.uv.length;i+=2){b.uv[i]=.02;b.uv[i+1]=.5}
  };
  twig([0,-.28,0],[.21,4,0],.24);
  if(!far)for(let j=0;j<5;j++){
    const a=j*1.256+k;
    twig([.46*Math.sin(a),-.04,.46*Math.cos(a)],[.04,.67+.19*rnd(j),0],.128);
  }
  for(let i=0;i<24;i+=far?4:1){
    const a=i*2.4+k,r=(i<16?1.49:.88)*(.67+.53*rnd(i)),x=r*Math.sin(a),z=r*Math.cos(a),y=3.07+i*.117+1.03*rnd(i+7);
    if(!far){
      const fork=[x*.62, y-.87, z*.51];
      twig([.11,1.55+i*.096,0],fork,.086);
      twig(fork,[x,y,z],.047);
      twig(fork,[x+.51*Math.cos(a),y-.09,z-.52*Math.sin(a)],.032);
    }
    const base=new THREE.Color(['#858349','#637052','#dd992e','#627044'][k]).multiplyScalar(.44+.76*rnd(i+4)+.64*i/24);
    for(let j=0;j<(far?3:4);j++){
      const angle=a+j*2.4,cos=Math.cos(angle),sin=Math.sin(angle),dip=j===0?.09:.52+rnd(j+31)*.8;
      const w=(far?1.32:.64)+.47*rnd(j+i*69);
      const tint=base.clone().multiplyScalar(.56+rnd(j+i*41)*.86);
      if(j===1&&i%4===0)tint.lerp(new THREE.Color(k===2?'#f7be58':'#c2ad69'),.37);
      const pt=(u,v)=>[x+w*(cos*u-Math.cos(dip)*sin*v),y+w*Math.sin(dip)*v,z+w*(sin*u+Math.cos(dip)*cos*v)];
      b.quad(pt(-1,1),pt(1,1),pt(1,-1),pt(-1,-1),[x*.31,.8,z*.31],[[.09,1],[1,1],[1,0],[.09,0]],tint.toArray(),tint.clone().multiplyScalar(.47).toArray());
      clusters.push({indices:b.i.splice(-6),rank:rnd(i*93+j*41)});
    }
  }
  const wood=b.i.length;
  for(const c of clusters.sort((a,b)=>a.rank-b.rank))b.i.push(...c.indices);
  const mesh=b.build();
  mesh.userData.wood=wood;
  return mesh;
 });
 return lod[idx];
}

// Keep the branches and progressively drop whole sprays. Shadow passes and
// the visible pass use the same indices, with no extra draw calls.
export function updateCrowns(c){
  const amount=c?Math.max(c.green,c.leaf,c.bloom):1;
  for(const meshes of lod)if(meshes)for(const geo of meshes){
    const wood=geo.userData.wood;
    geo.setDrawRange(0,wood+6*Math.round(amount*(geo.index.count-wood)/6));
  }
}
