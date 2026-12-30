// Branching broadleaf crowns for Customs. The alpha texture is shared by every tree.
import {THREE,Builder} from './surface.js';
let tex;const lod=[];
export function leaves(){
 if(tex)return tex;
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,104,20,49);
 let seed=33891;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<19;j++){
   const a=j*2.399,range=17+82*Math.sqrt(R()),x=128+Math.cos(a)*range,y=128+Math.sin(a)*range;
   const dx=Math.cos(a),dy=Math.sin(a);
   g.lineWidth=1.92;g.strokeStyle='#615631';g.beginPath();g.moveTo(128,128);
   g.quadraticCurveTo(128+dx*range*.62-dy*8,128+dy*range*.62+dx*8,x,y);g.stroke();
   for(const side of [-1,1]){
     g.lineWidth=1.05;g.beginPath();g.moveTo(x-dx*8,y-dy*8);
     g.lineTo(x+dx*9+dy*21*side,y+dy*9-dx*21*side);g.stroke();
   }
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
     g.fillStyle='#fff6bb77';g.fillRect(-.92,-.057,1.71,.114);
     g.strokeStyle='#fff7cc66';g.lineWidth=.073;g.beginPath();
     for(const s of [-1,1])for(const u of [-.55,-.19]){
       g.moveTo(u,0);g.lineTo(u+.46,s*.51);
     }
     g.stroke();g.restore();
   }
 }
 tex=new THREE.CanvasTexture(c);tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

// The close tree has a single fluted bole. Its root ridges sink into the
// ground and narrow to the old trunk footprint below knee height.
function bole(b,k,rnd){
  const axis=h=>[.046*h+.012*Math.sin(h*2),h,.023*Math.sin(h*1.45+k)];
  const sides=16, bark=new THREE.Color('#685444'),lichen=new THREE.Color('#59603e');
  let previous;
  for(const [h,r,flare] of [
    [-.25,.28,.24],[.03,.26,.16],[.34,.22,.025],[.89,.205,.01],
    [1.65,.19,0],[2.38,.158,0],[3.24,.123,0],[4.06,.085,0],[4.87,.035,0]
  ]){
    const [x,,z]=axis(h),start=b.p.length/3;
    for(let j=0;j<sides;j++){
      const a=k+j*Math.PI*2/sides+.11*Math.sin(2*h+k);
      const rib=j%2===0;
      const radius=r*(rib?1.04:.91)+flare*(j%4===0?1:.1);
      const tint=bark.clone().lerp(lichen,Math.max(0,1-h)*rnd(200+j)*.72)
        .multiplyScalar((rib?1:.58)*(.78+.4*rnd(100+j))*(h<.1?.66:1));
      b.p.push(x+Math.sin(a)*radius,h,z+Math.cos(a)*radius);
      b.n.push(...new THREE.Vector3(Math.sin(a),flare*2+.04,Math.cos(a)).normalize().toArray());
      b.uv.push(.02,.5);
      b.c.push(...tint.toArray());
      if(previous!==undefined){
        const next=(j+1)%sides;
        b.i.push(previous+j,previous+next,start+j,start+j,previous+next,start+next);
      }
    }
    previous=start;
  }
  return axis;
}

export function lindens(far=false){
 const idx=far?1:0;
 if(lod[idx])return lod[idx];
 lod[idx]=[0,1,2,3].map(k=>{
  const clusters=[],b=new Builder();
  const trunk=far?new THREE.CylinderGeometry(.45,1,1,7):null;
  const limb=new THREE.CylinderGeometry(.44,1,1,far?3:5,1,true);
  const spur=far?null:new THREE.ConeGeometry(1,1,3,1,true);
  const rnd=i=>{const u=Math.sin(i*3673.37+17*k)*5207.31;return u-Math.floor(u)};
  const twig=(p,q,t,shape=limb,tint='#514235')=>{
    const a=new THREE.Vector3(...p),v=new THREE.Vector3(...q).sub(a),l=v.length(),first=b.uv.length;
    b.add(shape,new THREE.Matrix4().compose(a.addScaledVector(v,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),new THREE.Vector3(t,l,t)),tint);
    for(let i=first;i<b.uv.length;i+=2){b.uv[i]=.02;b.uv[i+1]=.5}
  };
  const axis=far?null:bole(b,k,rnd);
  if(far)twig([0,-.28,0],[.21,4,0],.24,trunk);
  else twig(axis(4.84),[.31,5.91,.12],.04,spur);
  for(let i=0;i<24;i+=far?4:1){
    const a=i*2.4+k,r=(i<16?1.49:.88)*(.67+.53*rnd(i)),x=r*Math.sin(a),z=r*Math.cos(a),y=3.07+i*.117+1.03*rnd(i+7);
    let side,inner;
    if(far)twig([.11,1.47+i*.101,0],[x,y,z],.077);
    else{
      // Low boughs spread before turning up. Higher limbs rise into a
      // narrower leader. Each fork carries three sprays at different depths.
      const h=1.7+i*.12,span=.45+.27*rnd(40+i),bend=(i%2?1:-1)*(.31+.18*rnd(60+i));
      const fork=[x*span,h+(y-h)*(.36+.22*rnd(80+i)),z*span];
      side=[x*.94+bend*Math.cos(a),y-.1-.23*rnd(90+i),z*.94-bend*Math.sin(a)];
      inner=[x*.72-bend*Math.cos(a),y-.24,z*.72+bend*Math.sin(a)];
      twig(axis(h),fork,.094-i*.0019);
      twig(fork,[x,y,z],.05-i*.0009,spur,'#634e3e');
      twig(fork,side,.036-i*.0006,spur);
      twig(fork,inner,.023,spur);
    }
    const base=new THREE.Color(['#858349','#637052','#dd992e','#627044'][k]).multiplyScalar(.44+.76*rnd(i+4)+.64*i/24);
    for(let j=0;j<(far?3:4);j++){
      const angle=a+j*2.4+rnd(i*73+j)*.24,cos=Math.cos(angle),sin=Math.sin(angle);
      const dip=j===0?.13:.47+rnd(j+31+i*11)*.84;
      const w=(far?1.32:.64)+.47*rnd(j+i*69);
      const tint=base.clone().multiplyScalar(.56+rnd(j+i*41)*.86);
      if(j===1&&i%4===0)tint.lerp(new THREE.Color(k===2?'#f7be58':'#c2ad69'),.37);
      const [cx,cy,cz]=!far&&j>=2?(j===2?side:inner):[x,y,z];
      const pt=(u,v)=>[cx+w*(cos*u-Math.cos(dip)*sin*v),cy+w*Math.sin(dip)*v,cz+w*(sin*u+Math.cos(dip)*cos*v)];
      const normal=new THREE.Vector3(cx*.28+sin*Math.sin(dip),.45+Math.cos(dip),cz*.28-cos*Math.sin(dip)).normalize();
      b.quad(pt(-1,1),pt(1,1),pt(1,-1),pt(-1,-1),normal.toArray(),[[.09,1],[1,1],[1,0],[.09,0]],tint.toArray(),tint.clone().multiplyScalar(.47).toArray());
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
