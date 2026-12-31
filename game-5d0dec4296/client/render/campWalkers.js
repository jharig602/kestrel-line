import { THREE as T } from './surface.js';
import { activityKit,poseActivity } from './campPoses.js';
import { makePerson } from './people.js';
import { STANCE } from '../../shared/sim/actor.js';
import { SQUAD } from '../../shared/tuning.js';

// The lodge is expensive to light, so it stays baked. Render just the
// operators on one narrow transparent strip in the raid's WebGL context.
// Each tile has the exact orientation and metre scale of the lodge camera.
export function campWalkers(gl,{rotation}){
  const scene=new T.Scene(), tile=144, width=tile*SQUAD.MOST, span=3.4;
  const camera=new T.OrthographicCamera(-span*SQUAD.MOST/2,span*SQUAD.MOST/2,span/2,-span/2,.1,30);
  camera.quaternion.copy(rotation);
  camera.position.set(0,0,12).applyQuaternion(rotation);camera.position.y+=.92;
  const right=new T.Vector3(1,0,0).applyQuaternion(rotation);
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide});
  const light=new T.DirectionalLight(0xffd79f,2.58),rim=new T.DirectionalLight(0x9ac9ff,1.47);
  light.position.set(-4,7,3);rim.position.set(4,4,-5);
  scene.add(new T.HemisphereLight(0xc6def7,0x947663,1.65),light,rim);
  const target=new T.WebGLRenderTarget(width,tile,{colorSpace:T.SRGBColorSpace});
  const pixels=new Uint8Array(width*tile*4);
  const sheet=document.createElement('canvas');sheet.width=width;sheet.height=tile;
  const ctx=sheet.getContext('2d'),data=new ImageData(new Uint8ClampedArray(pixels.buffer),width,tile);
  const cast=new Map(),kit=activityKit();
  let busy=false,closed=false;
  function remove(person){person.mesh.geometry.dispose();person.remove();}
  async function draw(players,dt){
    if(busy||closed)return;
    busy=true;
    try {
      for(const [id,person] of cast)if(!players.some(p=>p.seat===id)){
        remove(person);cast.delete(id);
      }
      players.forEach((p,i)=>{
        let person=cast.get(p.seat);
        const pose=p.pose;
        // Leave the equipped weapon, pack, helmet and plates at the station.
        // No inventory edits and no mesh rebuilds between reps.
        if(pose&&p.campOutfit?.source!==p.look){
          const look=p.look.slice();
          look[2]=look[3]=look[4]=look[5]=look[11]=null;
          look[8]=[];
          p.campOutfit={source:p.look,look};
        }
        const look=pose?p.campOutfit.look:p.look;
        if(!person){
          person=makePerson(scene,look,{studio:material,me:true});
          cast.set(p.seat,person);
        }
        if(person.look!==look){
          person.mesh.geometry.dispose();person.dress(look);person.campArms=null;
        }
        if(p.kick){person.fire(look[2],!!p.lastRound,1.65);p.kick=false;}
        person.update({...p,x:0,y:0,z:0,stance:STANCE.STAND,alive:true},dt,{ads:p.shooting});
        if(person.activityId!==pose?.id){
          person.accessory?.removeFromParent();
          person.activityId=pose?.id;
          person.accessory=pose?kit.equip(person,pose.id):null;
        }
        if(pose){
          poseActivity(person,pose);
          const prop=person.accessory;
          if(pose.id==='tub'){
            prop.visible=pose.water!=null;
            prop.position.y=(pose.water||0)/person.root.scale.y;
          }else prop.position.set(pose.hands[0][0],pose.hands[0][1],0);
        }
        person.root.position.set(0,0,0);
        if(p.shooting){
          p.tip=person.muzzle();
          p.casePort=person.port(look[2]);
        }
        person.root.position.copy(right).multiplyScalar((i+.5-SQUAD.MOST/2)*span);
      });
      const old=gl.getRenderTarget(),face=gl.getActiveCubeFace(),mip=gl.getActiveMipmapLevel();
      const clear=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha();
      let read;
      try {
        gl.setRenderTarget(target);gl.setClearColor(0,0);gl.clear();gl.render(scene,camera);
        read=gl.readRenderTargetPixelsAsync(target,0,0,width,tile,pixels);
      } finally {
        gl.setRenderTarget(old,face,mip);gl.setClearColor(clear,alpha);
      }
      await read;
      if(closed)return;
      ctx.putImageData(data,0,0);
      players.forEach((p,i)=>{
        const g=p.canvas.getContext('2d');
        g.setTransform(1,0,0,-1,0,tile);g.clearRect(0,0,tile,tile);
        g.drawImage(sheet,i*tile,0,tile,tile,0,0,tile,tile);
      });
    } finally {
      busy=false;if(closed)target.dispose();
    }
  }
  return {draw,tile,span,dispose(){
    closed=true;
    for(const person of cast.values())remove(person);
    cast.clear();kit.dispose();material.dispose();if(!busy)target.dispose();
  }};
}
