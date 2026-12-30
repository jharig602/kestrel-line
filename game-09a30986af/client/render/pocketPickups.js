// Personal effects. The visible side of the object is +Z. Inks and enamel
// sit on flat, convex patches while metal rims have their own side walls.
import {equipmentTools} from './equipment.js';

const tau=2*Math.PI,sides=[-1,1];
const gilt=0xd29736,bright=0xffdc78,brass=0x955521;
const pearl=0xf8ebc9,steel=0x657987,silver=0xd1dada,ink=0x192932;
const ring=(n,point)=>Array.from({length:n},(_,i)=>point(tau*i/n,i));
const disc=(x,y,r,n=12)=>ring(n,t=>[x+r*Math.cos(t),y+r*Math.sin(t)]);
function studio(){
  const kit=equipmentTools(),{face,join}=kit;
  const paint=(p,z,c)=>face(p.map(([x,y])=>[x,y,z]),c);
  const rect=(x,y,w,h,z,c)=>paint([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+v*h/2]),z,c);
  function pen(x,y,a,b,w,z,c){
    const k=w*.5/Math.hypot(a-x,b-y),dx=(y-b)*k,dy=(a-x)*k;
    paint([[x-dx,y-dy],[a-dx,b-dy],[a+dx,b+dy],[x+dx,y+dy]],z,c);
  }
  function eye(x,y,z,r,bore,h,c,n=12){
    const path=[[r,-h],[r,h*.43],[r-.8,h],[bore+.8,h],[bore,h*.44],[bore,-h]];
    const sections=path.map(([radius,d])=>disc(x,y,radius,n).map(([a,b])=>[a,b,z+d]));
    for(let i=0;i<sections.length;i++)
      join(sections[i],sections[(i+1)%sections.length],c,'satin',i===1||i===3);
  }
  return {...kit,paint,rect,pen,eye};
}

function notes({box,rect,paint,pen},euro){
  // Fictional vignette prints: a stone bridge with stars, or mountain
  // pines under the moon. Offset paper blocks leave the cut edges visible.
  const deep=euro?0x492c63:0x224b3c, middle=euro?0x9677ae:0x6e9873;
  const paper=euro?0xe3ccdb:0xd4d8aa,band=euro?0xe89538:0xe8d8b4;
  const h=euro?53:46,x=euro?10:-5;
  for(let i=0;i<4;i++)box(i%2-1,i===2?1:-.4,i*4-6,98-i%2,h,4.1,i%2?paper:middle,1.2,'cloth');
  box(0,0,8.3,99,h,1.1,paper,1);
  rect(0,0,94,h-5,9.05,deep);
  rect(0,0,91,h-8,9.18,middle);
  for(const s of sides){
    rect(s*39,0,1.4,h-8,9.38,deep);
    for(const t of sides){
      const y=t*(h/2-8);
      paint(disc(s*42,y,3.25,8),9.36,deep);
      paint(disc(s*42,y,1.7,6),9.49,paper);
    }
  }
  if(euro){
    for(let i=0;i<10;i++){
      const a=tau*i/10;
      paint(disc(-20+15*Math.cos(a),16*Math.sin(a),1.6,4),9.42,pearl);
    }
    rect(-20,-3,24,11,9.45,paper);
    for(const u of [-26,-14]){
      paint(disc(u,-4,4.5,10),9.6,deep);
      rect(u,-7,9,5,9.71,deep);
    }
    rect(-20,3,26,2,9.55,deep);
    rect(27,0,9,h-7,9.65,0x94bbce);
    for(let i=-2;i<=2;i++)paint(disc(27,7*i,2.8,4),9.78,pearl);
  }else{
    paint(disc(22,4,12,18),9.43,paper);
    for(const [u,v] of [[15,10],[30,6],[23,15]]){
      paint([[u-7,-11],[u+7,-11],[u,v]],9.68-v*.008,deep);
      rect(u,-12,2,5,9.78,deep);
    }
    rect(23,-15,27,1,9.82,paper);
    paint(disc(-25,0,11,14),9.4,deep);
    pen(-25,-8,-25,8,1.6,9.51,paper);
    const bends=[[-21,5],[-29,5],[-29,0],[-21,0],[-21,-5],[-29,-5]];
    for(let i=1;i<bends.length;i++)pen(...bends[i-1],...bends[i],1.8,9.59+i*.03,paper);
  }
  box(x,0,.75,15,h+2,19.4,band,1,'cloth');
  for(const s of sides)rect(x+s*5.5,0,1,h,10.6,euro?brass:middle);
  for(let i=-2;i<=2;i++)rect(x,i*3,6+(i%2)*2,1.35,10.68,deep);
}

function chain({face}){
  // Adjacent hollow links lean in opposite directions. Bend the centre
  // line of each oval around the necklace so its ends pass through its
  // neighbours instead of flattening the links onto a single plane.
  const count=12, radius=35, length=13.6, width=8.9, gauge=3;
  for(let h=0;h<count;h++){
    const tilt=h%2?.74:-.83, ct=Math.cos(tilt),st=Math.sin(tilt);
    const sections=ring(10,t=>{
      const a=h*tau/count+length*Math.cos(t)/radius;
      const x=Math.cos(a),y=Math.sin(a),offset=width*Math.sin(t);
      const u=width*Math.cos(t),v=length*Math.sin(t),scale=gauge/Math.hypot(u,v);
      return ring(5,q=>{
        const normal=scale*Math.cos(q),across=offset+v*normal;
        const out=radius-across*ct-gauge*Math.sin(q)*st;
        return [x*out-y*u*normal,y*out+x*u*normal,across*st-gauge*Math.sin(q)*ct];
      });
    });
    for(const [i,current] of sections.entries()){
      const next=sections[(i+1)%sections.length];
      for(let j=0;j<5;j++){
        const k=(j+1)%5;
        face([current[j],current[k],next[k],next[j]],j===3?bright:j===1?brass:gilt,'satin',j===4);
      }
    }
  }
}

function whistle({box,panel,eye,rect,pen,paint}){
  // A polished railway whistle with a rolled circular chamber, suspension
  // eye and a twenty-winter service stamp on the cheek.
  eye(-41,-2,0,9,5,2,steel);
  box(12,11,0,73,23,23,steel,4,'satin');
  box(43,11,0,15,21,24,silver,3,'satin');
  box(28,11,11.6,16,14,1.4,ink,1);
  rect(34,11,1.5,13,12.5,pearl);
  rect(45,11,2,15,12.2,steel);
  panel(disc(-13,-3,25,20),0,27,silver,2.7,'satin');
  panel(disc(-13,-3,20,20),13,2,steel,.8,'satin');
  panel(disc(-13,-3,16.5,16),14,2,0x93a5ad,.8,'satin');
  for(const x of [-19,-7]){
    pen(x-4,-9,x+4,3,2.8,15.2,ink);
    pen(x-4,3,x+4,-9,2.8,15.3,ink);
  }
  paint(disc(-13,8,2,6),15.35,bright);
  rect(-13,-13,14,1.4,15.25,pearl);
}

function icon({box,panel,paint,pen,rect}){
  const burgundy=0x802f30,dark=0x442027,skin=0xd89b62,blue=0x274969;
  box(0,0,-1,80,99,12,0x784128,4,'wood');
  box(0,0,4,75,94,4,brass,3,'satin');
  box(0,0,6,66,84,2,dark,3);
  box(0,0,7,62,80,1,gilt,3);
  // Beaten frame, corner bosses and paired decorative beads.
  for(const s of sides){
    box(35*s,0,7,7,91,6,gilt,2,'satin');
    box(0,s*45,7,73,7,6,gilt,2,'satin');
    for(let i=-3;i<=3;i++)paint(disc(35*s,i*9,1.5,6),10.15,bright);
    for(const t of sides){
      panel(disc(s*34,t*44,5,8),9,4,bright,.9,'satin');
      paint(disc(s*34,t*44,2,6),11.2,burgundy);
    }
  }
  // A miniature painted portrait. All highlights and shadows stay on the
  // panel, allowing the raised frame to catch the actual room lighting.
  paint(disc(-1,13,23,24),7.62,brass);
  paint(disc(-1,13,21,24),7.72,bright);
  paint([[-29,-38],[29,-38],[22,-20],[-4,5],[-24,-19]],7.8,blue);
  paint([[-29,-38],[-13,-38],[7,3],[-11,19],[-26,-18]],7.9,burgundy);
  paint(disc(-3,11,15,16),8,burgundy);
  paint([[-13,8],[-8,-3],[4,-10],[14,2],[13,17],[3,21],[-11,17]],8.1,dark);
  paint([[-9,12],[-6,2],[5,-5],[12,4],[11,15],[3,17]],8.2,skin);
  paint([[-8,12],[-6,2],[2,-2],[0,9]],8.3,0xb76a42);
  pen(-6,8,-1,10,1.4,8.4,dark);pen(5,10,10,9,1.4,8.4,dark);
  pen(3,9,5,4,1,8.5,bright);rect(5,1,4,1.1,8.6,burgundy);
  pen(-21,-37,-9,3,1.8,8.8,bright);pen(-8,-37,10,-9,2,8.9,brass);
  pen(12,-12,23,-36,3,8.95,0x508294);
  paint(disc(-23,20,3.2,4),8.7,pearl);paint(disc(23,-4,3.2,4),8.7,pearl);
}

function keyring({eye,box,faces}){
  // Split ring carrying three differently cut keys. Rotate the complete
  // blanks around their bows, keeping the grooves aligned with the teeth.
  eye(0,26,0,23.5,19.5,2.2,silver,20);
  box(0,47.5,2,1.3,4,.8,steel);
  for(const [x,y,z,angle,c,cuts] of [
    [-17,1,-3.75,-.54,brass,[5,3,7]],[17,1,-.15,.62,steel,[6,4,5,7]],
    [0,-6,4,.04,gilt,[4,7,4]]
  ]){
    const start=faces.length;
    eye(0,0,0,11,4.5,1.85,c);
    box(0,8,-z/2,3.8,7,Math.abs(z)+5,silver,1);
    box(0,-24,0,8,36,3.6,c,1.5,'satin');
    box(0,-10,0,13,5,4,c,1,'satin');
    box(-1.5,-25,1.8,1.7,22,.5,c===steel?silver:bright);
    for(const [i,w] of cuts.entries())box(3+w/2,-40+i*4.5,0,w,3.2,3,c);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    for(const p of new Set(faces.slice(start).flatMap(f=>f.pts))){
      const [u,v,h]=p;
      p[0]=x+u*cos-v*sin;p[1]=y+u*sin+v*cos;p[2]=z+h;
    }
  }
}

export function pocketPickup(id){
  const kit=studio();
  switch(id){
    case 'usd':case 'eur':notes(kit,id==='eur');break;
    case 'l-chain':chain(kit);break;
    case 'l-whistle':whistle(kit);break;
    case 'l-icon':icon(kit);break;
    case 'keyring':keyring(kit);break;
    default:return null;
  }
  const points=[...new Set(kit.faces.flatMap(f=>f.pts))];
  let span=0;
  for(let axis=0;axis<3;axis++){
    const coords=points.map(p=>p[axis]);
    const low=Math.min(...coords),high=Math.max(...coords);
    if(axis<2)span=Math.max(span,high-low);
    for(const p of points)p[axis]-=(high+low)*.5;
  }
  for(const point of points)for(let i=0;i<3;i++)point[i]*=100/span;
  return kit.faces;
}
