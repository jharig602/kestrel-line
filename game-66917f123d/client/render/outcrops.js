// Local metres. These models share the roadside batch, shadow pass and
// placement transform. Seed variations from the anchor, never the camera.
import {THREE as T,matrixAt} from './surface.js';
import {makeRng} from '../../shared/core/rng.js';
const chip=new T.IcosahedronGeometry(.5,0);
const rock=new T.IcosahedronGeometry(1,1);
const trunk=new T.CylinderGeometry(.79,1,1,13,5,true).rotateZ(-Math.PI/2);
const branch=new T.CylinderGeometry(.48,1,1,5);
const up=new T.Vector3(0,1,0);
const sides=[-1,1];

function add(b,mesh,mat,c,finish,shade=.22){
  const u=b.uv.length;
  b.add(mesh,mat,c,shade);
  b.finish(u,finish);
}

// A broken granite ledge. Flatten the bedding planes and shear the
// individual blocks in the same direction, keeping fracture gaps.
function outcrop(b,r){
  const tilt=r()*.36-.18,mirror=r()<.5?1:-1;
  const stone=(x,z,w,h,d,color,angle)=>{
    const mesh=rock.clone(),p=mesh.attributes.position;
    const phase=5*r(),jag=r()*.09+.06;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),v=p.getY(i),c=p.getZ(i);
      const rough=Math.sin(phase+4*a+2.8*v)*Math.sin(5*c-3.5*v)*jag;
      const u=Math.max(-.81,Math.min(.85,a))+.11*v+rough;
      const q=Math.max(-.82,Math.min(.84,c))-.13*v+rough;
      const y=Math.max(0,Math.min(.92,.27+v*.92)+tilt*u+.06*q+rough*.61);
      p.setXYZ(i,u,y,q);
    }
    mesh.computeVertexNormals();
    add(b,mesh,matrixAt(x*mirror,0,z,w,h,d,angle*mirror),color,55,.42);
    mesh.dispose();
  };
  stone(-.39,-.21,.92,.95+.22*r(),.78,'#8c867a',.14);
  stone(.72,-.1,.72,.68+.21*r(),.69,'#777673',-.19);
  stone(-.77,.43,.63,.54,.445,'#736961',-.12);
  stone(.13,.475,.59,.42+.21*r(),.45,'#978e7f',.14);
  stone(.95,.53,.39,.35,.28,'#726656',.3);
  for(let i=0;i<24;i++){
    const x=(r()-.5)*2.56,z=(.67+.16*r())*(i%4?1:-1);
    const a=.047+.31*r()**2;
    add(b,chip,matrixAt(x,a*.24,z,a,a*.63,a*.78,r()*6),i%3?'#827d71':'#bbb29e',55);
  }
}

// Use the actual splintered end ring of the trunk. A separate flat disk
// leaves daylight between the bark and the sawn face after deformation.
function cutEnd(b,start,side,radius){
  const offset=start+(side===1?0:5*14*3);
  const rim=Array.from({length:13},(_,i)=>new T.Vector3().fromArray(b.p,offset+i*3));
  const core=rim.reduce((c,v)=>c.add(v),new T.Vector3()).multiplyScalar(1/13);
  core.y+=.071*radius;
  const inner=rim.map((p,i)=>core.clone().lerp(p,.79+.05*Math.sin(3*i)));
  const sap=new T.Color('#e5bd80'),wood=new T.Color('#b77d46');
  const tri=(a,c,d,tint)=>{
    const base=b.p.length/3;
    for(const q of side===1?[a,c,d]:[a,d,c]){
      b.p.push(q.x,q.y,q.z);b.n.push(side,0,0);
      b.uv.push(57*4+.5+(q.z-core.z)/radius*.4,.5+(q.y-core.y)/radius*.4);
      b.c.push(tint.r,tint.g,tint.b);
    }
    b.i.push(base,base+1,base+2);
  };
  for(let j=0;j<13;j++){
    const k=(j+1)%13;
    tri(core,inner[j],inner[k],wood);
    tri(inner[j],rim[j],rim[k],sap);
    tri(inner[j],rim[k],inner[k],sap);
  }
}

// Three irregular, tapered stems. The bark strips, pale sapwood at
// broken limbs and end grain are oriented to each stem before rotation.
function fallen(b,r,vary){
  // A felled trunk can roll clear of the other two. Keep its bearing
  // on the lower pair while varying the exposed end and cross angle.
  const split=vary?r():0,direction=vary&&r()<.5?-1:1;
  const limb=(a,q,t,c,k)=>{
    const A=new T.Vector3(...a),d=new T.Vector3(...q).sub(A),l=d.length();
    const axis=new T.Quaternion().setFromUnitVectors(up,d.clone().normalize());
    add(b,branch,new T.Matrix4().compose(A.addScaledVector(d,.5),axis,new T.Vector3(t,l,t)),c,k);
  };
  for(let j=0;j<3;j++){
    const start=b.p.length;
    const rad=[.357,.315,.232][j]*(.95+.09*r()),len=[4.63,4.21,3.66][j]-.28*r();
    const phase=6*r(),raw=trunk.clone(),p=raw.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,z);
      const bulge=1+.061*Math.sin(5*a+phase+u)+.036*Math.cos(8*a-u*4);
      const splinter=Math.abs(u)>.49?.019*Math.sin(7*a+phase):0;
      p.setXYZ(i,u+splinter,bulge*y+.074*Math.sin((u+.5)*Math.PI),bulge*z);
    }
    raw.computeVertexNormals();
    add(b,raw,matrixAt(0,0,0,len,rad,rad),['#644528','#493429','#806144'][j],56,.37);
    // Longitudinal bark ridges and patches of exposed cambium.
    for(let i=0;i<p.count;i++){
      const rib=i%14%13,shade=.83+.19*Math.cos(5*rib+phase)+.14*Math.sin(i*.32);
      const at=start+3*i;
      b.c[at]*=shade;b.c[at+1]*=shade;b.c[at+2]*=shade;
    }
    raw.dispose();
    for(const s of sides){
      const t=rad*(s===1?.79:1);
      cutEnd(b,start,s,t);
      for(let i=0;i<4;i++){
        const a=phase+i*1.61,y=t*Math.sin(a),z=t*Math.cos(a);
        limb([s*(len*.5-.135),y*.88,z*.88],[s*(len*.5+.16*r()),y,z],.043,'#986d42',56);
      }
    }
    for(let i=0;i<6;i++){
      const x=(i-2.55)*len*.146+.152*Math.sin(i*4+phase),a=(i%2?1:-1)*(.6+r()*.67),y=Math.cos(a),z=Math.sin(a);
      const reach=rad+.12+r()*.21;
      const joint=[x+.145,reach*y,reach*z],tip=[x+.198,(reach+.053)*y,(reach+.053)*z];
      limb([x,0,0],joint,.082,'#523723',56);
      limb(joint,tip,.043,'#dbaa6b',36);
      if(i%3===0)limb(joint,[x+.51,y*reach+.175,z*reach+.073],.032,'#694634',56);
    }
    const angle=vary?direction*[.018+.026*split,-.055-.058*split,.075+.228*split][j]:[.032,-.106,.19][j],c=Math.cos(angle),s=Math.sin(angle);
    const offX=vary?[-.055,.071+.15*split,.51*(split-.5)][j]:[-.055,.123,-.176][j],offZ=vary?direction*[-.39,.34,.091*(1-split)][j]:[-.39,.34,.058][j];
    let floor=0;
    for(let i=start+1;i<b.p.length;i+=3)floor=Math.min(floor,b.p[i]);
    for(let i=start;i<b.p.length;i+=3){
      for(const v of [b.p,b.n]){
        const x=v[i],z=v[i+2];
        v[i]=x*c-z*s;v[i+2]=z*c+x*s;
      }
      b.p[i]+=offX;b.p[i+1]+=j===2?.687:-floor;b.p[i+2]+=offZ;
    }
  }
  for(let i=0;i<16;i++){
    const x=r()*4.26-2.13,z=(i%2?1:-1)*(.67+r()*.224);
    add(b,chip,matrixAt(x,.021,z,.055+r()*.2,.056,.063,r()),i%3?'#7b4f29':'#d7b383',36);
  }
}

// Broad windward slope, sharper lee face, and a second ridge partly
// buried in the first. Keep the apron inside its four by two metre slot.
function bank(b,r){
  const phase=r()*6.28,shift=r()*.6-.3,peak=.68+.24*r();
  const gauss=x=>Math.exp(-x*x);
  const smooth=x=>{const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)};
  const mesh=new T.PlaneGeometry(4,2,40,22).rotateX(-Math.PI/2);
  const p=mesh.attributes.position,shade=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    const line=.13+.14*Math.sin(2.09*x+phase)+.062*Math.sin(5.4*x-phase);
    const q=z-line,t=x-shift;
    const crown=.67*gauss(t*.88)+.41*gauss((t+.98)*1.74)+.26*gauss((t-1.21)*2.22);
    const ridge=crown*gauss(q*(q>0?4.2:1.8));
    const apron=(.19+.09*Math.sin(3.5*x+phase))*gauss((q-.29-.13*Math.sin(3*x))*4);
    const lip=gauss((q+.15+.047*Math.sin(4*x+phase))*14);
    const curl=.022*Math.cos(28*q+2.8*x+1.7*Math.sin(5*x))+.012*Math.sin(51*q+5*x);
    const toe=.88+.086*Math.cos(4.2*x+phase)-.38*(x*.5)**4;
    const edge=smooth((1-Math.abs(z)/toe)*2.4)*smooth((1.96-Math.abs(x)-.66*z*z-.07*Math.cos(6*z+phase))*1.92);
    // A scalloped cornice on the lee side, with a darker hollow below
    // the lip. Let the spurs die in the skirt so no seam meets the deck.
    const scallop=q-.19-.084*Math.sin(3.8*x+phase)-.039*Math.sin(8*x);
    const crest=gauss(scallop*9)*crown;
    const hollow=gauss((scallop-.18)*8)*crown;
    const ripples=Math.cos(18*q+4*x+phase)*gauss((q+.54)*3.5);
    const h=peak*edge*(ridge+apron+.075*lip*crown+.083+curl+.146*crest-.101*hollow+.029*ripples);
    shade[i]=edge*(.38*hollow+.077*(1-ripples)-.061*crest);
    mesh.attributes.uv.setY(i,Math.max(0,h));
    p.setXYZ(i,x+.024*Math.sin(11*z+phase)*(1-x*x*.25),Math.max(0,h),
      z+.025*Math.sin(8*x-phase)*(1-z*z));
  }
  mesh.computeVertexNormals();
  const a=mesh.index.array,faces=[];
  for(let i=0;i<a.length;i+=3){
    if(p.getY(a[i])+p.getY(a[i+1])+p.getY(a[i+2])>.001)faces.push(a[i],a[i+1],a[i+2]);
  }
  mesh.setIndex(faces);
  const start=b.c.length;
  add(b,mesh,matrixAt(0,0,0,.996,1,.996),'#eef4f9',58,0);
  for(let i=0;i<p.count;i++){
    const a=start+i*3;
    b.c[a]*=1-shade[i];b.c[a+1]*=1-.66*shade[i];b.c[a+2]*=1-.32*shade[i];
  }
  mesh.dispose();
}

export function terrainProp(b,f,id){
  const start=b.p.length;
  const r=makeRng(17+f.x*12347+f.y*787).next;
  if(f.kind==='stone')outcrop(b,r);
  else if(f.kind==='deadfall')fallen(b,r,id==='blackpine');
  else bank(b,r);
  for(let j=start+1;j<b.p.length;j+=3)b.p[j]=Math.max(0,b.p[j]);
}
