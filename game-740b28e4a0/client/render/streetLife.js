import {streetSites} from '../streetSites.js';
import {THREE,Builder,matrixAt,U} from './surface.js';
import {heightAt} from '../../shared/world/maps/grades.js';
import {unpowered} from '../../shared/world/controls.js';

const steel='#848784',tar='#272b2c',cream='#e7d8b6',oxide='#ad5039';
const wheel=new THREE.CylinderGeometry(.055,.055,.044,10).rotateX(Math.PI/2);
const puff=new THREE.IcosahedronGeometry(1,0);
function trolley(b){
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      b.add(wheel,matrixAt(j*.31,.059,s*.24),tar);
      b.box(j*.31,.1,s*.24,.037,.1,.037,steel);
      b.limb([j*.31,.19,s*.24],[j*.44,.89,s*.28],.032,steel);
    }
    b.box(0,.16,s*.24,.79,.036,.036,steel);
    for(let k=0;k<4;k++)b.box(0,.43+.145*k,s*.27,.89,.024,.027,steel);
    for(let k=-3;k<=3;k++)b.box(k*.108,.43,s*.27,.019,.45,.019,steel);
    b.limb([-.41,.86,s*.27],[-.55,1.02,s*.27],.032,steel);
    for(let j=0;j<4;j++)b.box(s*.406,.43+j*.145,0,.024,.024,.54,steel);
  }
  b.box(0,.407,0,.81,.027,.535,'#656963');
  b.box(-.55,1,0,.059,.05,.6,oxide);
  b.box(.08,.436,0,.31,.13,.24,'#b79869',.17);
}

// Each moving part has one pivot. Static supports stay in the level batch.
export function streetLife(map,props,group,skin,hardware,disposables,mobile){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const updates=[],material=skin({},{grime:true,opens:true});
  disposables.push(material);
  for(const site of streetSites(map)){
    const {kind,x,y,door}=site,h=heightAt(map,x,y),phase=x*.8+y*.31;
    const add=(b,up,mat=material)=>{
      const m=new THREE.Mesh(b.build(),mat);m.position.set(x,h+up,y);
      m.userData.kind=kind;m.receiveShadow=true;group.add(m);disposables.push(m.geometry);
      return m;
    };
    const b=new Builder();
    if(kind==='door'){
      const shutter=hardware.find(a=>a.d.id===door.id)?.mesh;
      if(!shutter)continue;
      const angle=shutter.rotation.y;
      updates.push((t,w)=>{shutter.rotation.y=angle+.006*w*Math.sin(22*t+phase)*Math.max(0,Math.sin(1.65*t+phase));});
    }else if(kind==='sign'){
      const span=door.width+.65,along=door.horizontal;
      props.box(x,2.24,y,along?span:.06,.06,along?.06:span,tar);
      for(const s of [-1,1])props.box(x+(along?s*span/2:0),1.75,y+(along?0:s*span/2),.065,.55,.065,tar);
      for(const s of [-1,1]){
        b.box(s*.264,-.21,0,.016,.21,.016,steel);
        b.box(0,-.45,s*.035,.71,.24,.021,cream);
        b.box(0,-.42,s*.049,.64,.18,.015,map.id==='mall'?'#27615a':oxide);
        for(let i=-1;i<=1;i++)b.box(i*.146,-.386,s*.06,.077,.11,.016,cream,.12*i);
      }
      b.box(0,-.47,0,.76,.285,.06,tar);
      const m=add(b,2.26);m.rotation.y=door.horizontal?0:-Math.PI/2;
      const light=skin({emissive:0xe9a452,emissiveIntensity:0});
      disposables.push(light);
      const strip=add(new Builder().box(0,0,0,.68,.052,.095,cream),2.065,light);
      strip.rotation.y=m.rotation.y;
      updates.push((t,w)=>{
        const cut=unpowered(map,site);
        const swing=.16*w*Math.sin(t*2.6+phase)*(.7+.3*Math.sin(t*.81));
        m.rotation.order='YXZ';m.rotation.x=swing;
        strip.position.x=x-.195*Math.sin(m.rotation.y)*Math.sin(swing);
        strip.position.z=y-.195*Math.cos(m.rotation.y)*Math.sin(swing);
        const dip=Math.max(0,Math.cos(t*1.54+phase))**12;
        light.emissiveIntensity=cut?.42-.26*dip:map.id==='mall'?.78-.34*dip:.14;
        light.emissive.setHex(cut?0xf45323:0xffcb75);
      });
    }else if(kind==='flag'){
      props.box(x,1.65,y,.054,1.74,.054,steel);
      for(let i=0;i<9;i++){
        const u=.065+i*.117,v=.066*Math.sin(i*.8);
        b.box(u,-.47,v,.13,.47,.026,i===1?cream:map.id==='garrison'?'#335849':oxide,-.41*Math.cos(i*.8));
        b.box(u,-.17,v,.131,.055,.03,cream,-.41*Math.cos(i*.8));
      }
      const m=add(b,3.32);
      updates.push((t,w)=>{m.rotation.z=-.73+.57*w+.12*w*Math.sin(5*t+phase);m.rotation.y=.21+.27*w*Math.sin(3*t+phase);});
    }else if(kind==='wire'){
      const dx=site.end.x-x,dy=site.end.y-y,d=Math.hypot(dx,dy),rise=heightAt(map,site.end.x,site.end.y)-h;
      for(const a of [site,site.end])props.box(a.x,1.55,a.y,.074,1.29,.074,tar);
      for(const offset of [0,.13]){
        const pt=u=>[u*d,u*rise-.54*4*u*(1-u)-offset,0];
        for(let i=0;i<12;i++)b.limb(pt(i/12),pt((i+1)/12),.026,tar);
      }
      const m=add(b,2.8);
      m.rotation.order='YXZ';m.rotation.y=-Math.atan2(dy,dx);
      updates.push((t,w)=>{m.rotation.x=.21*w*Math.sin(1.36*t+phase);});
    }else if(kind==='cart'){
      trolley(b);
      const m=add(b,0);m.rotation.y=-Math.atan2(site.dy,site.dx);
      let elapsed=0;
      updates.push((t,w,dt,r)=>{
        if(!elapsed&&(r>=12||reduced||site.drop<.03&&U.uStorm.value.y<=2.5))return;
        elapsed=Math.min(1,elapsed+dt*(.14+site.drop*.22));
        const d=4*elapsed*elapsed*(3-2*elapsed);
        const u=x+d*site.dx,v=y+d*site.dy;
        m.position.set(u,heightAt(map,u,v),v);
        m.rotation.z=Math.atan2(heightAt(map,u+.31*site.dx,v+.31*site.dy)-heightAt(map,u-.31*site.dx,v-.31*site.dy),.62);
      });
    }else{
      const ash=kind==='ember';
      if(ash){
        for(let i=0;i<9;i++)props.add(puff,matrixAt(x+.34*Math.cos(i*.7),.045,y+.34*Math.sin(i*.7),.16,.083,.12,i%2?steel:'#62584d'));
        for(let i=0;i<3;i++)props.box(x,.015+i*.036,y,.57,.058,.085,tar,1.38*i);
      }
      const mat=skin({transparent:true,depthWrite:false,opacity:.19});
      disposables.push(mat);
      for(let i=0;i<(mobile?2:4);i++)b.add(puff,matrixAt(i*.055,i*.135,Math.sin(i)*.046,.085+i*.027,.095,.086+i*.023),'#babdbb');
      const m=add(b,.15,mat);
      updates.push((t,w)=>{
        const u=(t*(ash?.38:.83)+phase)%1;
        m.position.set(x+u*(.13+.88*w),h+(ash?.08:.24)+u*.68,y+u*.13);
        m.scale.setScalar(.62+u*.75);
        mat.opacity=(ash?.19:.13)*Math.sin(Math.PI*u);
      });
    }
    const tick=updates.pop();
    updates.push((t,w,dt,me)=>{
      const r=Math.hypot(me.x-x,me.y-y);
      if(r<(mobile?27:42))tick(t,w,dt,r);
    });
  }
  let seconds=0;
  return (dt,me)=>{
    if(!me||me.z||!Number.isFinite(dt))return;
    const delta=Math.min(.1,Math.max(0,dt));
    if(!reduced)seconds+=delta;
    const wind=reduced||map.light==='dark'?0:Math.min(1,U.uStorm.value.y*.068+.25*U.uFront.value.x);
    for(const tick of updates)tick(seconds,wind,delta,me);
  };
}
