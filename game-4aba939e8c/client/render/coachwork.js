// Longitudinal sections in metres. All bodywork stays inside the original
// parking space. Paint and glass normals are continuous over each panel.
import {THREE,matrixAt} from './surface.js';
const tyre=new THREE.CylinderGeometry(.5,.5,1,18).rotateX(Math.PI/2);
const sides=[-1,1],rubber='#151b20',chrome='#acb2b2',black='#1b2229';
const paints=['#cfc7b1','#174063','#a52a1d','#bec6c8','#20433d','#1c3854','#b28a54','#7b291c'];
export function coachwork(b,f){
  const truck=f.kind==='pickup',wreck=f.kind==='wreck',L=truck?2.39:1.93;
  const col=wreck?'#774c3c':paints[Math.abs(Math.floor(f.x*.61+f.y*1.277))%paints.length];
  const begin=b.p.length;
  function box(x,y,z,l,h,w,c,finish=0){
    const u=b.uv.length;
    b.box(x,y,z,l,h,w,c,0,.22);
    if(finish)b.finish(u,finish);
  }
  // Follow the contour from the left gutter to the right. Interpolate
  // vertex normals to keep highlights moving smoothly round the crown.
  function skin(rows,colour,kind,bulge){
    const rgb=new THREE.Color(colour), across=[-1,-.94,-.73,0,.73,.94,1];
    const start=b.p.length/3;
    for(let i=0;i<rows.length;i++){
      const [x,y,w]=rows[i],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+1)];
      const slope=(q[1]-p[1])/(q[0]-p[0]);
      for(let j=0;j<across.length;j++){
        const u=across[j],s=1-.23*u**4,dx=-slope,dz=4*bulge*u**3/w;
        const n=1/Math.hypot(dx,1,dz);
        b.p.push(x,y-bulge*u**4,w*u);
        b.n.push(dx*n,n,dz*n);
        b.c.push(rgb.r*s,rgb.g*s,rgb.b*s);
        b.uv.push(4*kind+i/(rows.length-1),.5+.5*u);
        if(i&&j){
          const k=start+i*across.length+j,a=k-across.length;
          b.i.push(a-1,a,k,k,k-1,a-1);
        }
      }
    }
  }
  const up=truck?.19:0, belt=.86+up,roof=1.43+up,front=truck?1.15:.75,rear=truck?-.38:-.99;
  box(0,.23,0,L*1.94,.22,1.58,rubber,7);
  box(0,.34,0,2*L,belt-.36,1.72,col,2);
  box((front+rear)/2,belt-.03,0,front-rear+.16,.49,1.43,black,1);
  const cabBack=rear-(truck?.13:.52),cabFront=front+.62;
  skin([[rear,roof-.035,.68],[rear+.13,roof,.704],[(front+rear)/2,roof+.036,.729],[front-.12,roof,.692],[front,roof-.03,.67]],col,2,.061);
  skin([[front,roof-.033,.67],[front+.25,roof-.204,.74],[cabFront,belt+.036,.81]],'#284456',1,.051);
  skin([[cabBack,belt+.033,.82],[rear-.08,roof-.097,.704],[rear,roof-.038,.68]],'#203242',1,.051);
  skin([[cabFront,belt+.041,.814],[cabFront+.12,belt+.047,.853],[L-.1,belt-.012,.849],[L,belt-.081,.81]],col,2,.051);
  if(!truck)skin([[-L,belt-.036,.81],[-L+.088,belt+.019,.84],[cabBack,belt+.036,.82]],col,2,.045);
  if(truck){
    box(-1.42,belt-.01,0,1.78,.034,1.64,rubber,7);
    for(let i=-4;i<=4;i++)box(-1.45,belt+.025,i*.156,1.61,.021,.047,'#373d3d');
    box(-L+.045,belt-.02,0,.09,.28,1.69,col,2);
    box(-1.17,belt+.052,.23,.82,.29,.71,'#5e5846',4);
    for(const t of sides)box(-1.17+.27*t,belt+.042,.23,.047,.32,.74,'#b99056');
  }
  // Pressed rain channels, rubber window surrounds and a radio whip.
  for(const side of sides){
    b.limb([rear+.03,roof-.056,side*.659],[front-.03,roof-.054,side*.647],.029,rubber);
    b.limb([rear+.04,roof-.027,side*.586],[(front+rear)*.5,roof+.011,side*.609],.022,col);
    b.limb([(front+rear)*.5,roof+.011,side*.609],[front-.04,roof-.027,side*.586],.022,col);
    b.limb([cabFront+.09,belt+.038,.493*side],[L-.11,belt-.014,.537*side],.023,col);
  }
  box(rear+.32,roof+.029,0,.104,.035,.068,rubber,7);
  b.limb([rear+.32,roof+.043,0],[rear+.076,roof+.339,0],.013,rubber);
  if(!truck&&Math.floor(f.x+f.y)%3===1){
    for(const x of [rear+.29,front-.31]){
      for(const s of sides)box(x,roof-.046,s*.616,.112,.134,.094,rubber,7);
      box(x,roof+.088,0,.077,.052,1.61,chrome,5);
    }
  }
  // Rear demister, curved roof surround, recessed sunroof and hood washer jets.
  const variant=Math.floor(f.x*.37+f.y*.59)%4;
  if(!truck&&!wreck){
    for(let j=1;j<7;j++){
      const t=j/7,edge=.763-.085*t;
      const x=cabBack+.44*t,h=belt+.041+(roof-.13-belt)*t;
      b.limb([x,h-.024,-edge],[x,h+.004,0],.012,'#836f51');
      b.limb([x,h+.004,0],[x,h-.024,edge],.012,'#836f51');
    }
    if(variant===0||variant===2){
      box(.067,roof+.034,0,.916,.029,1.08,rubber,7);
      box(.067,roof+.064,0,.853,.016,1.017,'#172e37',1);
      box(-.32,roof+.081,0,.03,.008,.99,chrome,5);
    }else if(variant===1){
      for(const u of [-.66,.44])box(u,roof+.127,0,.071,.051,1.38,black,7);
      box(-.11,roof+.177,0,1.47,.218,.96,'#605644',4);
      for(const t of sides)box(-.11+t*.46,roof+.187,0,.067,.229,.99,'#392e21',7);
    }
  }
  for(const s of sides){
    box(cabFront+.17,belt+.082,s*.42,.075,.023,.042,rubber,7);
    box(-L+.042,belt-.09,s*.636,.096,.079,.302,'#b51d11',2);
    box(-L+.046,belt-.134,s*.53,.107,.043,.12,'#f49722');
    box(.02,.52,s*.871,L*1.87,.048,.026,black,7);
    box(.02,.57,s*.874,L*1.85,.016,.019,chrome,5);
  }
  const lower=.85+up;
  for(const s of sides){
    const rail=(x,y,z,X,Y,Z,r,c)=>b.limb([x,y,z*s],[X,Y,Z*s],r,c);
    // Raked pillars and framed side windows.
    const A=[cabBack,lower,.807*s],B=[rear,roof-.088,.69*s],C=[front,roof-.087,.677*s],D=[cabFront,lower,.81*s];
    const corners=s>0?[A,D,C,B]:[D,A,B,C];
    b.quad(...corners,[0,.21,.978*s],[[4,0],[5,0],[5,1],[4,1]],[.014,.033,.049]);
    b.limb(A,B,truck?.107:.145,col);b.limb(B,C,.064,col);b.limb(C,D,.061,col);
    rail(cabBack,lower,.824,cabFront,lower,.83,.038,chrome);
    rail(rear+.56,lower,.817,rear+.58,roof-.089,.703,.085,rubber);
    rail(cabFront-.23,lower+.064,.793,cabFront-.27,lower+.107,.927,.055,rubber);
    box(cabFront-.3,lower+.096,.915*s,.15,.091,.121,col,2);
    box(cabFront-.381,lower+.113,.915*s,.014,.049,.088,chrome,5);
    for(const x of [rear+.51,cabFront-.22,...(truck?[]:[rear-.28])]){
      box(x,.36,s*.865,.018,belt-.37,.015,black);
      if(x!==cabFront-.22)box(x+.14,belt-.109,.87*s,.166,.034,.023,chrome,5);
    }
    box(0,.315,s*.858,2*L-.26,.063,.039,rubber,7);
    if(truck)box(-1.45,belt-.02,s*.809,1.87,.29,.104,col,2);
    for(const x of [-L+.63,L-.63]){
      const r=truck?.386:.322;
      for(let j=0;j<8;j++){
        const at=i=>[x+(r+.045)*Math.cos(i*Math.PI/8),r+(r+.045)*Math.sin(i*Math.PI/8),s*.88];
        b.limb(at(j),at(j+1),.05,rubber);
      }
      const wheel=(z,d,w,c)=>b.add(tyre,matrixAt(x,r,z*s,d,d,w),c,.19);
      wheel(.809,2*r,.233,'#181b1e');wheel(.926,1.19*r,.036,chrome);wheel(.947,.9*r,.02,'#313840');wheel(.961,.37*r,.012,chrome);
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4;rail(x,r,.961,x+Math.cos(a)*r*.46,r+Math.sin(a)*r*.46,.96,.035,chrome);
      }
    }
    box(L-.038,belt-.199,s*.614,.123,.121,.34,'#dfe4d9',5);
    box(-L+.038,belt-.196,s*.634,.122,.123,.338,'#af2f1a',2);
    box(L-.033,belt-.199,s*.801,.136,.097,.06,'#d88b25',2);
    box(s*L,.35,0,.116,.126,1.68,black,7);
    box(s*(L+.062),.401,0,.012,.067,.421,'#dfd6b8');
    rail(cabFront-.042,belt+.108,.34+s*.36,cabFront-.126,belt+.179,-.16+s*.36,.022,black);
  }
  box(L,belt-.24,0,.046,.172,.82,rubber,7);
  for(let j=0;j<3;j++)box(L+.026,belt-.215+j*.054,0,.026,.012,.784,chrome,5);
  if(wreck){
    box(0,1.47,.18,.9,.036,.92,'#58382a');
    b.add(tyre,new THREE.Matrix4().makeRotationX(Math.PI/2).scale(new THREE.Vector3(.6,.6,.22)).setPosition(.13,1.616,.09),rubber);
  }
  const angle=(f.h>f.w?Math.PI/2:0)+(f.rev?Math.PI:0),c=Math.cos(angle),s=Math.sin(angle);
  for(let i=begin;i<b.p.length;i+=3){
    const x=b.p[i],z=b.p[i+2],nx=b.n[i],nz=b.n[i+2];
    b.p[i]=f.x+f.w/2+c*x+s*z;b.p[i+2]=f.y+f.h/2-s*x+c*z;
    b.n[i]=c*nx+s*nz;b.n[i+2]=-s*nx+c*nz;
  }
}
