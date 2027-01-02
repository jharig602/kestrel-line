import {customsWall} from './hawksgate.js';
import {millLandings,millSeat} from './millLandings.js';
import {galleryRail} from './galleryRail.js';
import {millWheel} from './districtLandmarks.js';
import {refit,monument} from './specimen.js';
import {landmarkDetail} from './landmarksDetail.js';
import {localWorks} from './districtDetails.js';
import {dockWorks} from './dockNine.js';
import {railPort} from './railPort.js';
import {port,riverBridge} from './crossingKit.js';
// District landmarks above the existing collision footprints. Exposed
// structural beams use the cutaway shader so the player stays visible.
import {THREE, Builder, FLOOR_H} from './surface.js';



const red='#a84228',black='#252d31',rust='#813822',steel='#929791',orange='#e47e1f',yellow='#f6b541',teal='#286166',snow='#e3efff';
const white=new THREE.Color().setRGB(6,4,2),hot=new THREE.Color().setRGB(8,.23,.04);
const pair=[-1,1],pi=Math.PI;

function waterwheel(b,x,z){millWheel(b,x,z)}

function tower(b,x,z){
  for(const i of pair)for(const j of pair){
    const a=x+i*2.45,v=z+j*2.85;
    b.box(a,FLOOR_H,v,.18,2.64,.18,'#6b4128');
    b.box(a,.1,v,.19,FLOOR_H-.1,.19,'#70452a');
    b.limb([a,.17,v],[a,FLOOR_H,z-j*2.85],.14,'#996e49');
    b.box(x,FLOOR_H+2.46,v,5.36,.26,.22,'#5c3728');
    b.box(a,FLOOR_H+2.46,z,.22,.25,6.07,'#5c3728');
  }
  for(let i=0;i<14;i++)b.box(x,FLOOR_H+2.72+i*.085,z,6.74-i*.46,.1,7.34-i*.46,i%3===0?'#724022':'#93452a');
  b.box(x+2,5.31,z, .084,3.12,.084,black);b.box(x+2,8.38,z,.16,.19,.16,hot);
}

function conveyor(b){
  for(const z of [79.5,85.5]){
    for(let i=0;i<20;i++){
      const u=62+i*4;
      b.box(u+2,3.67,z,4.04,.34,.43,rust);
      b.box(u+2,.17,z,4.04,.37,.34,red);
      b.box(u,.23,z,.18,3.62,.29,red);
      b.limb([u,.45,z],[u+4,3.76,z],.23,rust);
      if(i%2===0)b.limb([u,3.76,z],[u+4,.45,z],.16,red);
      b.box(u+2,1.24,z,4,.083,.085,yellow);
      if(i%4===1)b.box(u,3.46,z,1.23,.14,.49,white);
    }
  }
  for(let i=0;i<=20;i++){
    const u=62+i*4;
    b.box(u,3.75,82.5,.26,.28,6.6,rust);
    if(i<20)b.limb([u,3.96,79.5],[u+4,3.96,85.5],.135,red);
  }
  for(const u of [70,90,114,134])for(const z of [79.5,85.5])
    b.box(u,-14,z,1.8,14.53,1.48,'#746e62');
}

function turbine(b,x,z){
  const p=(j,r,h)=>[x+r*Math.cos(j*pi/36),h,z+r*Math.sin(j*pi/36)];
  // The upper service gallery follows the two circular concrete walls.
  // Supports stop on the existing solid piers, leaving eight radial passages.
  for(const r of [25.2]){
    for(let j=0;j<72;j++){
      const h=r===10.9?2.31:r>24?3.9:2.2;
      b.limb(p(j,r,h-.17),p(j+1,r,h-.17),.34,'#456165',.62);
      if(j%9===4){
        b.limb(p(j,r,r>24?0:1.79),p(j,r,h),.37,steel);
        if(r>24)b.limb(p(j,r,2),p(j+2,r,h),.16,steel);
      }
      b.limb(p(j,r,h),p(j+1,r,h),.21,teal,.27);
      b.limb(p(j,r,h+.87),p(j+1,r,h+.87),.086,yellow);
      b.limb(p(j,r,h+.44),p(j+1,r,h+.44),.047,yellow);
      b.limb(p(j,r,h),p(j,r,h+.9),.065,orange);
      if(j%6===1)b.limb(p(j,r,h-.09),p(j+1,r,h-.09),.09,white);
    }
  }
  for(const t of pair){
    // Crane legs land on the east and west retaining walls.
    b.box(x+t*20.5,1.84,z-8,.63,6.42,.64,teal);
    b.box(x+t*20.5,7.04,z-8,1.32,1.14,3.52,black);
    b.limb([x+t*20.5,4.91,z-8],[x+t*17,7.83,z-8],.26,orange);
    b.box(x,7.05,z-8+t,41,1.05,.4,orange);
    b.box(x,8.17,z-8+t,41,.12,.51,yellow);
    for(let j=-18;j<=18;j+=2)b.box(x+j,8.22,z-8+t,.063,.8,.063,yellow);
    b.box(x,9,z-8+t,36,.073,.07,yellow);
    b.box(x+5+t*.35,4.16,z-8,.075,4.1,.09,black);
  }
  b.box(x+5,8.23,z-8,3.06,1.31,3.44,orange);
  b.box(x+5,3.9,z-8,1.18,.62,.56,yellow);
  for(let j=0;j<8;j++){

    b.limb(p(9*j,2.4,.04),p(9*j,5.2,.04),.06,teal,.36);
    b.limb(p(9*j,5.2,.04),p(9*j,6,.04),.055,yellow,.24);
  }
}

function observatory(b,x,z){
  const from=b.p.length;
  for(let j=0;j<30;j++){
    if(j===7||j===8)continue;
    const p=(i,t)=>[x+6.5*Math.sin(t)*Math.cos(i*pi/15),2.3+6.5*Math.cos(t),z+6.5*Math.sin(t)*Math.sin(i*pi/15)];
    for(let k=0;k<9;k++){
      const a=k*pi/18,h=a+pi/18;
      b.limb(p(j,a),p(j,h),.092,steel);
      b.limb(p(j+.5,a),p(j+.5,h),.112,snow,1.34*Math.sin(h));
    }
    b.limb(p(j,pi/2),p(j+1,pi/2),.32,'#4c5756');
    b.limb(p(j,pi/2),[p(j,pi/2)[0],0,p(j,pi/2)[2]],.15,steel);
  }
}

function span(b,survey,belt,spans){
  const [lo,hi,v,r]=survey;
  const z=v+.5,d=2*r+1,L=hi-lo,c=(hi+lo)/2;
  b.box(c,-.24,z,L,.25,d,belt?'#635f54':'#646e71');
  // Keep the same cuts and footprint. Vary aggregate by pour rather
  // than giving every half-integer slab the same steel finish.
  const start=b.uv.length;
  const pours=['#858783','#808384','#8a8982','#828483','#80817d'];
  for(let i=lo;i<hi;i++){
    const batch=Math.floor((i+v)*.31+Math.sin(.47*i+.18*v));
    b.box(i+.5,.011,z,.965,.008,d-.31,pours[batch%pours.length]);
  }
  b.finish(start,60);
  if(belt)return;
  const H=r>2?7.6:4.72;
  for(const t of pair){
    const p=z+t*(r+.36);
    const gap=spans&&lo===74&&v===18&&t<0?3.18:0;
    b.box(c+gap/2,-.2,p,L-gap,.51,.31,teal);
    for(const h of [.6,1.09])b.box(c+gap/2,h,p,L-gap,.075,.087,steel);
    for(let j=gap;j<=L;j+=1.55)b.box(lo+j,.21,p,.073,.93,.085,teal);
    for(const side of pair){
      const {x,shared,duplicate}=spans?millSeat(spans,survey,side):{x:c+side*(L*.5-1.42)};
      b.box(c+side*L*.25,.023,z+(.5-r)*t,L*.47,.017,.128,'#ebe1ca');
      for(const s of pair)b.limb([x+.31*s,H-.31,p],[c+side*(1+s*.13),.35,p],.075,black);
      if(duplicate)continue;
      b.box(x,-.72,p,shared?2.4:1.27,1.12,1.04,'#554e42');
      for(const s of pair){
        b.limb([x+s*.83,.1,p],[x+s*.36,H,p],.32,teal);
        if(!shared)b.limb([x+.31*s,H-.31,p],[x+side*1.63,H-2.21,p],.072,black);
      }
      if(!shared)b.box(x+side*1.63,H-3.23,p,.84,1.22,.9,rust);
      for(let j=0;j<H-1;j++)b.limb([x+.49*(j%2?1:-1),j,p],[x+.49*(j%2?-1:1),j+1,p],.11,steel);
      b.box(x,H-.41,p,1.46,.45,.69,yellow);
      b.box(x,H+.05,p,.23,.21,.22,hot);
      b.add(new THREE.CylinderGeometry(.44,.44,.59,16),new THREE.Matrix4().makeRotationX(1.571).setPosition(x,.41,p),orange);
      if(t>0)b.box(x,H-.54,z,.68,.45,d,teal);
    }
  }
  b.box(c,.023,z,.145,.019,d,black);
  if(r>2)for(let i=-1;i<=1;i++)for(let j=lo+1;j<hi;j+=3)b.box(j,.023,z+i*3.2,1.47,.015,.09,'#efefdf');
}
export function structures(m){
  const b=new Builder(),mark=k=>m.marks.find(p=>p.kind===k);
  const at=(k,fn)=>{const a=mark(k);if(a){const start=b.p.length;b.profile=monument[k];fn(b,a.x+a.w/2,a.y+a.h/2);refit(b,start,b.profile);b.profile=null;}};
  for(const s of m.land?.spans||[])if(m.id==='checkpoint')riverBridge(b,s);else span(b,s,m.id==='quarry',m.id==='mill'?m.land.spans:null);
  switch(m.id){
    case 'garrison':customsWall(b);break;
    case 'checkpoint':port(b);break;
    case 'freight':dockWorks(b);railPort(b,m);break;
    case 'mill':at('paddle',waterwheel);millLandings(b,m);break;
    case 'blackpine':at('tower',tower);break;
    case 'quarry':conveyor(b);break;
    case 'relay':at('scope',observatory);at('dish',transmitter);break;
    case 'tunnels':at('rotor',turbine);galleryRail(b,m);break;
  }
  localWorks(b,m);
  landmarkDetail(b,m);
  return b;
}

const taper=new THREE.CylinderGeometry(.43,1,1,9);
function snag(b,a,c,r,col){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...c),d=B.clone().sub(A),len=d.length();
  b.add(taper,new THREE.Matrix4().compose(A.lerp(B,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(r,len,r)),col);
}
export function scarTree(b,x,z,r){
  const h=2.4+5.7*r,dx=Math.cos(55*r)*.59,dz=Math.sin(31*r)*.46;
  const trunk=t=>[x+t*dx,h*t,z+t*dz];
  snag(b,trunk(-.05),trunk(.72),.21+.11*r,'#251d1a');
  snag(b,trunk(.66),trunk(1),.14,'#332521');
  for(let j=0;j<10;j++){
    const t=.26+j*.078,a=j*2.4+12*r,l=(.42+1.03*Math.sin(a)**2)*(1.3-t);
    const [X,y,Z]=trunk(t),p=u=>[X+u*l*Math.cos(a),y+u*.26+u*u*.29,Z+u*l*Math.sin(a)];
    snag(b,trunk(t),p(.7),.086,'#261e1d');
    if(j%3)snag(b,p(.68),p(1.25),.045,'#372721');
    if(j<5)snag(b,trunk(.08),[x+.81*Math.sin(a),-.06,z+.81*Math.cos(a)],.16,'#241e1b');
  }
  for(let j=0;j<3;j++)snag(b,trunk(.97),[x+dx+.12*Math.sin(j*2),h+.18*j,z+dz+.07*Math.cos(j)],.064,j?'#42302a':'#bd7944');
}
function transmitter(b,x,z){
  const point=(u,v,j)=>[x+u*(2.22-j*.174),2.07*j,z+v*(2.22-j*.174)];
  for(let j=0;j<11;j++){
    const col=j%4<2?'#bd3327':'#f2efe6';
    for(const a of pair)for(const c of pair){
      const p=point(a,c,j),q=point(a,c,j+1);
      if(!j){
        const [X,,Z]=p;
        b.box(X,-.22,Z,1.01,.76,1.01,'#969897');
        b.box(X,.54,Z,.81,.076,.81,black);
        for(const s of pair) for(const t of pair){
          b.box(X+s*.32,.618,Z+t*.32,.082,.125,.082,steel);
          b.box(X+s*.32,.741,Z+t*.32,.105,.039,.105,rust);
        }
        for(const s of pair){
          b.limb([X+s*.28,.62,Z],[X,.94,Z],.074,rust);
          b.limb([X,.62,Z+s*.28],[X,.94,Z],.074,rust);
        }
        for(let k=0;k<3;k++)b.box(X,.94+k*.137,Z,.31,.138,.31,k===1?yellow:black);
      }
      if(j<5){
        b.box(p[0]-.06*a,p[1]+.15,p[2],.36,.43,.12,steel);
        for(const s of pair)b.box(p[0]+.09*s,p[1]+.25,p[2]+.072*c,.063,.081,.071,black);
      }
      b.limb(p,q,.224,col);
      b.limb(p,point(-a,c,j+1),.107,col);b.limb(p,point(a,-c,j+1),.107,col);
      if(a===1)b.limb(p,point(-a,c,j),.136,col);
      if(c===1)b.limb(p,point(a,-c,j),.136,col);
    }
    if(j===5||j===9){
      const d=j===5?4.2:3,h=2.07*j;
      b.box(x,h,z,d,.17,d,black);
      for(const a of pair){
        b.box(x,h+1,z+a*d/2,d,.072,.08,col);b.box(x+a*d/2,h+1,z,.08,.072,d,col);
        for(const t of pair)b.box(x+a*d/2,h,z+t*d/2,.08,1,.08,col);
        b.box(x+a*(d/2+.19),h+.42,z,.35,2.42,.63,snow);
      }
    }
  }
  // Two sheathed feeder cables, clamps and the external safety cage.
  for(const a of pair){
    b.limb([x+a*.47,.05,z+.29],[x+a*.47,18,z+.29],.096,black);
    for(let j=0;j<17;j++)b.box(x+a*.47,j+.5,z+.29,.19,.094,.17,'#c59853');
  }
  for(let j=0;j<9;j++)for(let k=0;k<8;k++){
    const arc=i=>[x+.53*Math.cos(i*pi/8),2.7+j*.88,z+.57*Math.sin(i*pi/8)];
    b.limb(arc(k),arc(k+1),.046,yellow);
  }
  for(let j=0;j<68;j++)b.box(x,j*.33,z,.65,.062,.079,steel);
  for(const a of pair)b.box(x+.31*a,0,z,.068,22.55,.08,steel);
  for(const [u,v,h] of [[-1,0,12],[0,1,15],[1,0,8]]){
    const m=new THREE.Matrix4().makeRotationZ(-u*pi/2).multiply(new THREE.Matrix4().makeRotationX(v*pi/2));
    m.setPosition(x+u*1.94,h,z+v*1.94);
    b.add(new THREE.CylinderGeometry(1.2,.56,.86,24),m,'#c7d0d6');
    // Three struts meet the feed horn in front of the radome. Local Y
    // points out of the dish, regardless of which mast face carries it.
    const front=m.clone().setPosition(x+u*2.4,h,z+v*2.4);
    b.add(new THREE.CylinderGeometry(1.16,1.17,.085,24),front,snow);
    b.add(new THREE.CylinderGeometry(.246,.124,.421,10),
      m.clone().setPosition(x+u*3.145,h,z+v*3.145),black);
    for(let i=0;i<3;i++){
      const a=2*pi*i/3;
      const rim=new THREE.Vector3(1.06*Math.cos(a),.44,1.06*Math.sin(a)).applyMatrix4(m);
      b.limb(rim.toArray(),[x+u*3.12,h,z+v*3.12],.058,steel);
    }
    b.limb([x,h,z],[x+u*3.1,h,z+v*3.1],.13,steel);
    b.limb([x,h-.819,z],[x+u*1.71,h,z+v*1.71],.138,black);
  }
  // Terminate feeder runs at weatherproof junction boxes on the stanchions.
  for(const a of pair){
    const X=x+2.137*a,Z=z+2.178;
    b.box(X,1.31,Z,.807,1.157,.747,teal);
    b.box(X,2.451,Z,.937,.109,.851,steel);
    b.box(X,1.407,Z+.391,.643,.938,.067,black);
    b.box(X,1.811,Z+.434,.533,.419,.039,steel);
    b.box(X,1.932,Z+.464,.239,.155,.037,yellow);
    for(let j=0;j<3;j++)b.box(X,1.485+.096*j,Z+.432,.511,.039,.048,steel);
    b.limb([X,2.543,Z],point(a,1,2),.099,black);
  }
  b.box(x,22.4,z,.18,3.44,.18,red);b.box(x,25.84,z,.36,.36,.36,hot);
}
