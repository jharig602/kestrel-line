// The open car is always the reference point. Its floor has the same datum
// as the surrounding platform so a player can board from either side.
import { THREE, Builder, matrixAt } from './surface.js';
import { heightAt } from '../../shared/world/maps/grades.js';
import { trainAt } from '../../shared/world/rail.js';
import { signage } from './crossingKit.js';

const iron='#292d30',rust='#664637',brass='#bd9352',ivory='#d5c8a6',red='#913933',blue='#245054';
const axle=new THREE.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2);
function chassis(b,w,tint){
  b.box(0,.08,0,w,.21,2.84,iron);
  b.box(0,.29,0,w,.12,2.94,tint);
  for(const d of [-1,1]){
    const x=d*(w/2-2.6);
    for(const s of [-1,1]){
      for(const k of [-1,1])b.add(axle,matrixAt(x+k*.93,.32,s*1.35,.68,.68,.24),iron);
      b.box(x,.27,s*1.48,3,.21,.15,'#443f38');
      for(const k of [-1,1])b.box(x+k*.93,.25,s*1.56,.33,.22,.1,rust);
    }
    b.box(d*(w/2+.2),.41,0,.54,.24,.23,iron);
  }
}
function closed(engine){
  const b=new Builder(),light=new Builder(),w=engine?16:18,c=engine?red:blue;
  chassis(b,w,c);
  b.box(0,.43,0,w,2.23,2.91,c);
  for(const k of [-1,1]){
    const z=k*1.47;
    b.box(0,1.26,z,w,.17,.07,ivory);
    b.box(0,.56,z,w,.045,.06,brass);
    b.box(0,2.46,z,w,.068,.06,brass);
    for(let j=0;j<10;j++){
      const x=(j-4.5)*(w-2)/10;
      if(engine&&j<8){
        for(let t=0;t<6;t++)b.box(x,1.6+t*.13,z,1.12,.083,.11,iron);
      }else{
        b.box(x,1.54,z,1.17,.86,.085,iron);
        const glow=(j%5===0||j===4||engine);
        (glow?light:b).box(x,1.62,k*1.522,1,.69,.035,glow?'#ffd797':'#617576');
        b.box(x,1.97,k*1.54,1,.055,.046,iron);
      }
    }
    b.box(0,2.67,k*1.25,w,.18,.54,'#484c4d');
    if(engine){
      b.box(8,1.62,k*.66,.09,.83,1.13,iron);
      light.box(8.08,.89,k*.98,.07,.26,.3,'#ffeabd');
      b.box(8,1.21,k*.66,.12,.13,1.54,ivory);
    }
  }
  b.box(0,2.65,0,w,.33,2.25,'#555b5a');
  for(let j=-7;j<=7;j+=1.5)b.box(j,2.96,0,.046,.043,2.25,'#827d6e');
  for(let x=-5;x<=5;x+=5){
    b.box(x,2.99,0,1.93,.12,1.4,iron);
    for(let j=-3;j<=3;j++)b.box(x+j*.24,3.1,0,.088,.034,1.36,'#737674');
  }
  if(engine)b.box(-4.7,3.1,0,.7,.35,.64,iron);
  return [b,light];
}
function openCar(tram){
  const b=new Builder(),light=new Builder(),w=tram?20:18,c=tram?red:blue;
  chassis(b,w,c);
  for(let j=-6;j<=6;j++)b.box(0,.41,j*.215,w-.05,.04,.21,j%3?'#8d6747':'#85694b');
  for(const k of [-1,1]){
    for(const d of [-1,1]){
      const l=w/2-3.25,x=d*(w/2-l/2),z=k*1.45;
      b.box(x,.44,z,l,.35,.12,c);
      b.box(x,.78,z,l,.093,.13,ivory);
      for(let j=0;j<4;j++)b.box(d*(3.27+j*(l-.08)/3),.88,z,.075,1.02,.09,ivory);
      b.box(x,1.89,z,l,.09,.1,c);
      b.box(d*(w/2-1),.46,k*.8,1.36,.36,.61,'#744137');
      b.box(d*(w/2-1),.76,k*.8,1.36,.17,.61,'#ad7043');
      light.box(d*3.22,.43,z,.12,.12,.1,'#8cf6bc');
    }
    b.box(0,.11,k*1.53,6.45,.23,.52,'#765a33');
    b.box(0,.34,k*1.74,6.45,.04,.12,'#f3c14c');
    b.box(k*(w/2-.08),.45,0,.17,1.03,2.96,c);
    b.box(k*(w/2-.08),1.47,0,.19,.075,2.96,ivory);
    if(!tram){
      b.box(k*5,.46,0,1.28,.56,.89,k===1?'#636844':'#7d542d');
      b.box(k*5,1,0,1.31,.13,.92,'#947f55');
      for(const j of [-1,1])b.box(k*5+j*.42,.47,0,.085,.68,.94,iron);
      b.box(k*5,1.14,0,.34,.022,.21,ivory);
    }
  }
  return [b,light];
}
export function snowBed(weather,climate){
  const exposed=Math.max(0,Math.min(1,((weather?.wind||0)-4)/8));
  const filling=Math.min(1,(climate?.snow||0)+.42*(weather?.snow||0));
  return filling*(1-exposed*.93);
}

export function express(map,b,mesh,skin,group,dispose){
  const rail=map.land?.railway,tram=map.land?.tramway;
  if(!rail&&!tram)return null;
  const snow=new Builder(),signs=[],cars=[];
  function stock(builders,dx,stationary=false){
    const node=new THREE.Group();
    for(const [i,model] of builders.entries()){
      const mat=skin(i?{emissive:'#d79945',emissiveIntensity:.87}:{},{grime:!i});
      // Only expose a moving coach between the mouths of the cutting. The
      // distant stock must never pass through scenery beyond this platform.
      if(!stationary){
        const prepare=mat.onBeforeCompile,key=mat.customProgramCacheKey();
        mat.customProgramCacheKey=()=>key+'-express';
        mat.onBeforeCompile=s=>{
          prepare(s);
          s.uniforms.railLimits={value:new THREE.Vector2(rail.from.x<=1?-80:rail.from.x,rail.to.x>=map.w?map.w+80:rail.to.x)};
          s.fragmentShader='uniform vec2 railLimits;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',
            '#include <alphatest_fragment>\nif(vW.x<railLimits.x||vW.x>railLimits.y) discard;');
        };
      }
      const m=new THREE.Mesh(model.build(),mat);
      m.castShadow=!i;m.receiveShadow=true;
      node.add(m);dispose.push(m.geometry,mat);
    }
    node.visible=stationary;
    group.add(node);
    if(stationary)node.position.set(tram.stop.x,heightAt(map,tram.stop.x,tram.stop.y),tram.stop.y);
    else {node.position.x=-80;cars.push({node,dx:dx*rail.direction});}
  }
  function lay(q,local){
    const {x,y}=q.stop,s=q.side;
    const onExisting=!local&&map.id==='mall';
    for(let i=q.from.x;i<q.to.x;i++){
      if(!onExisting){
        b.box(i+.5,.005,y,1,.025,2.91,'#534e48');
        b.box(i+.5,.03,y,.21,.067,2.65,i%3?'#42332a':'#604b37');
        for(const k of [-1,1]){
          b.box(i+.5,.093,y+k*.74,1,.063,.1,rust);
          b.box(i+.5,.156,y+k*.74,1,.018,.118,'#a69984');
        }
      }
      if(map.light!=='dark'){
        snow.box(i+.5,.003,y,1,.19,2.79,i%3?'#dae0e2':'#ccd6de');
      }
    }
    if(map.id!=='mall'||local){
      for(let i=-9;i<9;i++){
        b.box(x+i+.5,.008,y+s*3,.991,.125,2.53,i%4?'#756e60':'#685f50');
        b.box(x+i+.5,.134,y+s*1.94,.981,.012,.13,'#deb95f');
      }
    }
    const z=q.platform.y+q.platform.h/2+s*1.04;
    for(const k of [-1,1]){
      b.box(x+k*1.38,0,z,.09,2.34,.09,iron);
      b.box(x+k*8,.01,z,.12,2.4,.12,iron);
      b.box(x+k*8,1.79,z,.39,.79,.32,iron);
      b.box(x+k*8,2.24,z+.168,.22,.21,.03,'#ea7740');
      b.box(x+k*8,1.91,z+.168,.22,.21,.03,'#4c8573');
    }
    signs.push([local?'TRAM  17':'217   ·   '+q.name.toUpperCase(),x,1.81,z+.15,3.45,.59,local?'#732b24':'#21463f']);
  }
  if(rail){
    lay(rail,false);
    stock(closed(true),17.5);
    stock(openCar(false),0);
    stock(closed(false),-19);
    stock(closed(false),-38);
  }
  if(tram&&map.id!=='tram'){
    lay(tram,true);
    if(map.id==='mall'){
      // Return track bows out around the island, tangent to the platform.
      for(const n of [-.74,.74]){
        let prev;
        for(let j=0;j<=48;j++){
          const t=Math.PI*j/48,p=[110+26*Math.cos(t),.12,137.5+n+6*Math.sin(t)];
          if(prev)b.limb(prev,p,.106,'#776656');
          prev=p;
        }
      }
    }
    stock(openCar(true),0,true);
  }
  if(signs.length)signage(b,mesh,skin,dispose,signs,false);
  const drift=snow.empty?null:mesh(snow,skin({transparent:true,opacity:.9,depthWrite:false}),{cast:false});
  if(drift)drift.visible=false;
  // One shared batch for steam, brake filings and snow thrown by the pilot.
  const pos=new Float32Array(48*3),col=new Float32Array(pos.length);
  const geo=new THREE.BufferGeometry(),paint=new THREE.PointsMaterial({size:.13,vertexColors:true,transparent:true,opacity:.68,depthWrite:false});
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const spray=new THREE.Points(geo,paint);
  spray.visible=false;spray.frustumCulled=false;group.add(spray);dispose.push(geo,paint);
  return (services,t,weather,climate)=>{
    const depth=snowBed(weather,climate);
    if(drift){drift.visible=depth>.03;drift.material.opacity=depth*.97;}
    const train=services?.train;
    const d=train?trainAt(t-train.start):null;
    spray.visible=d!==null;
    if(d===null){for(const c of cars)c.node.visible=false;return;}
    const {x,y}=rail.stop,dir=rail.direction;
    const X=x+d*dir*(d<=0?(dir===1?x-rail.from.x:rail.to.x-x)+29:(dir===1?rail.to.x-x:x-rail.from.x)+51);
    for(const {node,dx} of cars){
      const u=X+dx;
      node.visible=u+9>rail.from.x&&u-9<rail.to.x;
      for(const m of node.children)m.castShadow=node.visible&&u-9>=rail.from.x&&u+9<=rail.to.x;
      node.position.set(u,heightAt(map,u,y),y);
      node.rotation.set(0,dir<0?Math.PI:0,dir*Math.atan((heightAt(map,u+8,y)-heightAt(map,u-8,y))/16));
    }
    const engine=cars[0].node;
    spray.visible=engine.position.x>rail.from.x&&engine.position.x<rail.to.x;
    spray.position.copy(engine.position);
    spray.rotation.copy(engine.rotation);
    for(let j=0;j<48;j++){
      const i=j*3,k=j%2?1:-1,f=(j*.713+t*(j<15?.65:2.1))%1;
      if(j<15){
        pos[i]=-4.7-f*(1.4+Math.abs(d)*7);pos[i+1]=3.4+f*2.4;pos[i+2]=Math.sin(j+t)*f*.8;
        col.set([.62,.61,.6],i);
      }else{
        const spark=j<23&&d<0&&d>-.12,flake=j>=23&&d!==0&&depth>.1;
        pos[i]=spark?5-f*3:7-f*5;pos[i+1]=spark||flake?.2+Math.sin(f*Math.PI)*(spark?.33:1.1):-8;pos[i+2]=k*(1.25+f*1.8);
        col.set(spark?[1,.3,.04]:[.83,.9,1],i);
      }
    }
    geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
  };
}
