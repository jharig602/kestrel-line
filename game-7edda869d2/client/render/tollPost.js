import {THREE,Builder,matrixAt,surface,matte} from './surface.js';
import {heightAt} from '../../shared/world/maps/grades.js';

// Static hardware shares a draw call. Local X follows the road, local Z
// points across it. Sample the verge at each foot, even on sloping roads.
export function tollPost(map,site,lamp={value:null}){
  const root=new THREE.Group(),{x,y,dx,dy,side}=site,ground=heightAt(map,x,y);
  root.position.set(x,ground,y);root.rotation.y=-Math.atan2(dy,dx);
  const grade=(u,s)=>heightAt(map,x+dx*u-dy*s,y+dy*u+dx*s)-ground;
  const kit=new Builder(),iron=0x444847,oxide=0x9f3c26,bone=0xe3d8b6;
  const rail=-side*2.8,fire=-side*4.7,base=grade(0,fire);
  for(const u of [-2.5,2.5]){
    const top=grade(u,rail)+.94;
    for(const j of [-1,1]){
      const a=u+j*.65,b=grade(a,rail);
      kit.box(a,b-.04,rail,.46,.18,.82,0x776e60);
      kit.box(a,b+.13,rail,.105,top-b-.05,.105,iron);
      for(const v of [-1,1]){
        kit.limb([a,b+.15,rail+v*.32],[a,top-.27,rail],.045,0x646b69);
        kit.box(a,top-.14,rail+v*.071,.06,.06,.025,0xc5b289);
      }
      kit.box(a,top+.075,rail,.115,.082,.115,0xe49b38);
    }
    kit.box(u,top-.25,rail,1.75,.29,.09,0x604432);
    for(let n=0;n<9;n++)kit.box(u+(n-4)*.19,top-.225,rail,.19,.24,.113,n%2?oxide:bone);
    kit.box(u,top-.53,rail,1.5,.095,.065,0x907458);
  }
  const drum=new THREE.CylinderGeometry(.5,.5,1,16);
  const band=(d,h,t,c)=>kit.add(drum,matrixAt(0,base+h,fire,d,t,d),c,.23);
  band(.75,.345,.74,0x4b3c35);
  for(const h of [.02,.23,.5,.725])band(.79,h,.038,iron);
  band(.73,.746,.013,0x211e19);
  drum.dispose();
  for(const j of [-1,1]){
    const u=j*1.2,b=grade(u,fire);
    kit.box(u,b-.025,fire,.67,.44,.49,0x62523b);
    for(let i=-1;i<=1;i++)kit.box(u+i*.211,b+.415,fire,.201,.04,.5,0x927351);
    for(const v of [-1,1])kit.box(u+v*.23,b,fire,.046,.47,.525,iron);
  }
  const hardware=new THREE.Mesh(kit.build(),surface(matte(),{lamp,grime:true}));
  hardware.castShadow=hardware.receiveShadow=true;root.add(hardware);
  // Two offset clusters of tapered tongues. Scale from the coals so the
  // flame stays rooted and drifts with the same motion at any frame rate.
  const tongues=[];
  for(let j=0;j<2;j++){
    const batch=new Builder(),tip=new THREE.ConeGeometry(.102,.44,6);
    for(let i=0;i<5;i++){
      const a=i*2.513+j*.63,h=.62+.47*Math.cos(a*3)**2,r=j?.115:.227;
      batch.add(tip,new THREE.Matrix4().makeRotationZ(.23*Math.sin(a))
        .scale(new THREE.Vector3(1,h,1)).setPosition(r*Math.cos(a),h*.21,r*Math.sin(a)),j?0xffdf87:0xfa7b27);
    }
    tip.dispose();
    const mesh=new THREE.Mesh(batch.build(),surface(matte({emissive:j?0xffad39:0xfe4b09}),{lamp}));
    mesh.position.set(0,base+.744,fire);root.add(mesh);tongues.push(mesh);
  }
  root.userData.flicker=now=>{
    for(let i=0;i<2;i++){
      const m=tongues[i],t=now*.009+i*2.6;
      m.scale.y=.91+.23*Math.sin(t)+.14*Math.sin(t*2.17)+i*.23;
      m.rotation.z=.14*Math.sin(t*.63)+.07*Math.sin(t*1.7);
      m.material.emissiveIntensity=.65+.28*m.scale.y;
    }
  };
  return root;
}
