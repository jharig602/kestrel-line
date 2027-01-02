import { obscured } from '../../shared/sim/throws.js';
import { THREE } from './surface.js';
import { bodyVisible } from '../../shared/sim/vision.js';
import { wallsOf } from '../../shared/world/floors.js';
import { BODY } from '../../shared/tuning.js';

// The dot sits on the same chest-height plane as view.aimPoint. Match the
// radius used by firstActorHit rather than giving the range larger hitboxes.
export function mountTargets(level,sim,markings=true) {
  const root=new THREE.Group(), resources=[];
  level.root.add(root);
  function keep(x) { resources.push(x); return x; }
  const unit=keep(new THREE.BoxGeometry());
  const colours=new Map();
  function box(parent,colour,x,y,z,w,h,d) {
    if(!colours.has(colour)) colours.set(colour,keep(new THREE.MeshStandardMaterial({color:colour})));
    const m=new THREE.Mesh(unit,colours.get(colour));
    m.position.set(x,y,z); m.scale.set(w,h,d);
    m.castShadow=m.receiveShadow=true; parent.add(m);
  }
  const plate=keep(new THREE.CircleGeometry(BODY.RADIUS,32));
  const c=document.createElement('canvas'); c.width=c.height=128;
  const g=c.getContext('2d');
  for(const [i,colour] of ['#272b30',sim.steel?'#87c0d4':'#fff4cb','#1e2832','#fff0cc','#ef5522'].entries()) {
    g.fillStyle=colour; g.beginPath(); g.arc(64,64,[64,59,44,29,21][i],0,Math.PI*2); g.fill();
  }
  const texture=keep(new THREE.CanvasTexture(c)); texture.colorSpace=THREE.SRGBColorSpace;
  const normal=keep(new THREE.MeshStandardMaterial({map:texture,side:THREE.DoubleSide}));
  const struck=keep(new THREE.MeshBasicMaterial({color:'#ffb52b'}));
  const lit=keep(new THREE.MeshBasicMaterial({color:'#55ffbd'}));
  const dark=keep(new THREE.MeshBasicMaterial({color:'#445463'}));
  const grid=wallsOf(sim.world.map,0);
  const stands=sim.targets.map(t=>{
    const stand=new THREE.Group();
    root.add(stand);
    box(stand,'#3e464e',0,.07,0,.62,.14,.4);
    box(stand,sim.steel?'#475762':'#945633',0,.58,0,.11,1.1,.11);
    box(stand,'#f4aa34',0,.59,0,.14,.2,.14);
    const face=new THREE.Mesh(plate,normal);
    face.position.y=1.25; face.rotation.x=-1.03;
    face.castShadow=face.receiveShadow=true;
    stand.add(face);
    return {t,stand,face};
  });
  // Firing line and segmented edges of the open course.
  if(markings)for(let z=8;z<=21;z++) box(root,'#f4ac3c',9.7,.034,z,.13,.03,.76);
  if(markings)for(const z of [5,24]) for(let x=5;x<grid.w-3;x+=3) box(root,'#bc6624',x,.035,z,1.55,.045,.13);
  return {
    update(me) {
      for(const {t,stand,face} of stands) {
        stand.position.set(t.a.x,0,t.a.y);
        stand.visible=!me.dazzled && !obscured(me,t.a,me.clouds) && bodyVisible(grid,me.x,me.y,t.a.x,t.a.y);
        face.material=t.flash>sim.world.tick ? struck : t.lit===true ? lit : t.lit===false ? dark : normal;
      }
    },
    dispose() { root.removeFromParent(); for(const r of resources) r.dispose(); },
  };
}
