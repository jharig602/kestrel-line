// Freight ISO boxes. A continuous folded sheet replaces a set of separate
// square battens. Only the exposed lid needs corrugation or handling marks.
import {THREE} from './surface.js';

const paints=['#903b20','#b14329','#2d6673','#d0842a','#325172','#963220','#977858'];
const iron='#374047',zinc='#aeb6b4',paper='#e8dfc3',yellow='#e9a433',pair=[-1,1];

export function freightUnits(b,f){
  const turn=f.h>f.w,L=Math.max(f.w,f.h),A=L*.5,X=f.x+f.w*.5,Z=f.y+f.h*.5;
  const rotate=(u,h,v)=>turn?[-v,h,u]:[u,h,v];
  const point=(u,h,v)=>[X+(turn?-v:u),h,Z+(turn?u:v)];
  const box=(u,h,v,w,t,d,c,finish=42)=>{
    const start=b.uv.length;
    b.box(...point(u,h,v),turn?d:w,t,turn?w:d,c);
    b.finish(start,finish);
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const quad=(points,n,c,finish=42)=>{
    const start=b.uv.length;
    b.quad(...points,n,uv,c);
    b.finish(start,finish);
  };

  for(let layer=0;layer<f.stack;layer++){
    const y=layer*2.62,top=layer===f.stack-1,code=f.x+3*f.y+4*layer;
    const paint=paints[code%paints.length],tint=new THREE.Color(paint);
    const face=tint.toArray(),ridge=tint.clone().multiplyScalar(1.14).toArray();
    const shadow=tint.clone().multiplyScalar(.76).toArray();
    box(0,y,0,L-.26,2.56,2.51,paint);
    // Creases run between full-width rails. Outward normals follow the
    // slopes on both sides, including stacks turned down the row.
    function sheet(side){
      const count=side?16:14,span=L-.42,pitch=span/count;
      const section=[[0,0],[.42,0],[.55,1],[.87,1],[1,0]];
      for(let i=0;i<count;i++)for(let j=0;j<4;j++){
        const [u,a]=section[j],[v,c]=section[j+1];
        const x=(i+u)*pitch-span*.5,q=(i+v)*pitch-span*.5;
        const rise=(c-a)*(side?.079:.106),len=Math.hypot(q-x,rise);
        const colour=j===2?ridge:j===0?shadow:face;
        if(side){
          const z=side*(1.256+.079*a),w=side*(1.256+.079*c);
          const points=[point(x,y+.114,z),point(q,y+.114,w),point(q,y+2.454,w),point(x,y+2.454,z)];
          quad(side>0?points:points.reverse(),rotate(-rise/len,0,side*(q-x)/len),colour);
        }else{
          const h=y+2.561+a*.106,t=y+2.561+c*.106;
          quad([point(x,h,-1.256),point(x,h,1.256),point(q,t,1.256),point(q,t,-1.256)],
            rotate(-rise/len,(q-x)/len,0),colour);
        }
      }
    }
    for(const s of pair){
      sheet(s);
      box(0,y,s*1.284,L-.04,.146,.124,iron,5);
      box(0,y+2.432,s*1.284,L-.04,.168,.124,paint);
      for(const t of pair){
        box(s*(A-.116),y,t*1.261,.197,2.615,.211,paint);
        if(top)box(s*(A-.116),y+2.582,t*1.261,.211,.093,.23,iron,5);
      }
      box(-1.8,y+1.641,s*1.35,1.367,.438,.038,paper,45);
      box(-2.234,y+1.642,s*1.376,.286,.435,.019,iron,44);
      box(-1.621,y+1.807,s*1.377,.717,.092,.02,iron,44);

      // Rubber door seals, vertical lock rods and offset latch handles.
      box(A-.118,y+.113,s*.602,.117,2.365,1.174,paint);
      for(const n of [.284,.901])box(A-.059,y+.133,s*n,.073,2.333,.058,zinc,5);
      box(A-.034,y+.744,s*.59,.042,.092,.701,iron,5);
      box(-A+.128,y+.068,s*.512,.084,2.48,.104,iron,5);
    }
    box(A-.047,y+1.654,.594,.041,.344,.388,yellow,45);
    if(top){
      sheet(0);
      for(const s of pair)box(s*(A-.124),y+2.533,0,.192,.106,2.511,paint);
      // Contrasting handling stencil on the exposed end of each stack.
      const a=A-1.034,centre=turn?0:-.593;
      box(a,y+2.659,centre,1.144,.015,.709,paper,45);
      const ink=new THREE.Color(iron).toArray();
      for(let i=0;i<6;i++){
        const u=a-.474+i*.166,w=((code>>i)&1)?.104:.061;
        quad([point(u,y+2.675,centre-.247),point(u,y+2.675,centre+.239),point(u+w,y+2.675,centre+.239),point(u+w,y+2.675,centre-.247)],
          [0,1,0],ink,44);
      }
    }
  }
}
