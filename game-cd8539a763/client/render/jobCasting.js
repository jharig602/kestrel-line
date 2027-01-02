// Front-view millimetres, Y down. Keep the same silhouettes, fasteners and
// printed marks for the studio view and the sunlit ground model.
import {equipmentTools} from './equipment.js';
export const ink=0x293540,ox=0x9c352a,gilt=0xc49046,bone=0xf1e3c3,teal=0x29646c,steel=0x9aa6ac;
const css=c=>'#'+c.toString(16).padStart(6,'0');
export function casting(builders) {
 const cache=new Map();
 function make(id){
   if(!Object.hasOwn(builders,id))return null;
   if(cache.has(id))return cache.get(id);
   const t=equipmentTools(),marks=[];
   const poly=(p,z,d,c,b=0,m='polymer')=>{
     const q=p.map(([x,y])=>[x,-y]);
     const area=q.reduce((s,[x,y],i)=>s+x*q[(i+1)%q.length][1]-y*q[(i+1)%q.length][0],0);
     t.panel(area<0?q.reverse():q,z,d,c,b,m);
   };
   const box=(x,y,z,w,h,d,c,r=0,m)=>t.box(x,-y,z,w,h,d,c,r,m);
   const seg=(x,y,u,v,z,w,d,c,m)=>t.tape(x,-y,u,-v,z,w,d,c,m);
   const disk=(x,y,z,r,d,c,n=16,m='satin')=>poly(Array.from({length:n},(_,i)=>{
     const a=i*Math.PI*2/n;return [x+r*Math.cos(a),y+r*Math.sin(a)];
   }),z,d,c,Math.min(r*.11,d*.26),m);
   const ring=(x,y,z,r,w,h,c,n=20,m='satin',start=0,end=2*Math.PI)=>{
     const pt=(i,R)=>[x+R*Math.cos(start+(end-start)*i/n),y+R*Math.sin(start+(end-start)*i/n)];
     for(let i=0;i<n;i++)poly([pt(i,r),pt(i+1,r),pt(i+1,r-w),pt(i,r-w)],z,h,c,0,m);
   };
   const label=(s,x,y,size,c,max,angle=0)=>marks.push({s,x,y,size,c,max,angle});
   const stamp=(value,x,y,z,h,color)=>{
     const digits=['abcdef','bc','abged','abgcd','fgbc','afgcd','afegcd','abc','abcdefg','abfgcd'];
     const strings=String(value),pitch=h*.68,stroke=h*.115;
     for(let i=0;i<strings.length;i++){
       const glyph=digits[+strings[i]],X=x+(i-(strings.length-1)/2)*pitch;
       if(!glyph)continue;
       for(const ch of glyph){
         const row='agd'.indexOf(ch),upper=ch==='b'||ch==='f';
         const cx=row>=0?X:X+('bc'.includes(ch)?1:-1)*h*.224;
         const cy=row>=0?y+(row-1)*h*.45:y+(upper?-1:1)*h*.225;
         const w=row>=0?h*.39:stroke,H=row>=0?stroke:h*.35;
         t.face([[cx-w/2,-cy-H/2,z],[cx+w/2,-cy-H/2,z],[cx+w/2,-cy+H/2,z],[cx-w/2,-cy+H/2,z]],color,'cloth');t.faces[t.faces.length-1].modelOnly=true;
       }
     }
   };
   const face=(pts,color,material,edge,modelOnly=false)=>t.faces.push({pts,color,material,edge,modelOnly});
   const tilt=builders[id]({box,poly,seg,disk,ring,label,face,stamp});
   const model={faces:t.faces,marks,tilt:tilt||0};
   cache.set(id,model);
   return model;
 }
 function art(g,d,w,h){
   const a=make(d.id);
   if(!a)return false;
   const c=Math.cos(a.tilt),s=Math.sin(a.tilt);
   const project=([x,y,z])=>[x*c+y*s+.12*z,x*s-y*c-.24*z];
   const surfaces=[];
   let l=Infinity,r=-Infinity,u=Infinity,b=-Infinity;
   for(const {pts,color,material,edge,modelOnly} of a.faces){
     if(modelOnly)continue;
     const points=pts.map(project);
     let area=0;
     for(let i=0;i<points.length;i++){
       const [x,y]=points[i],p=points[(i+1)%points.length];
       l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y);
       area+=x*p[1]-y*p[0];
     }
     if(area>=0)continue;
     surfaces.push({points,color,material,edge,z:pts.reduce((n,p)=>n+p[2],0)/pts.length});
   }
   g.save();
   try{
     const scale=.915*Math.min(w/(r-l),h/(b-u));
     g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-(l+r)/2,-(u+b)/2);
     g.lineJoin='round';
     for(const part of surfaces.sort((a,b)=>a.z-b.z)){
       const {points,color,material,edge}=part;
       g.beginPath();g.moveTo(...points[0]);
       for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
       g.closePath();g.fillStyle=css(color);g.fill();
       if(material==='satin'||edge){
         const glint=g.createLinearGradient(l,u,r,b);
         glint.addColorStop(0,'rgba(255,243,217,.09)');
         glint.addColorStop(.34,'rgba(255,253,229,.49)');
         glint.addColorStop(.49,'rgba(255,243,217,.02)');
         glint.addColorStop(.82,'rgba(255,248,219,.25)');
         glint.addColorStop(1,'rgba(255,255,255,0)');
         g.fillStyle=glint;g.fill();
       }
       g.strokeStyle=css(color);g.lineWidth=.18/scale;g.stroke();
     }
     g.save();
     g.globalCompositeOperation='source-atop';
     let seed=781;
     const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     const strength=d.id==='proof-wages'?.14:.085;
     for(let i=0;i<(w<70?102:540);i++){
       g.fillStyle=i%2?'#f7e7b2':'#382c21';
       g.globalAlpha=strength*(.27+.73*rng());
       g.fillRect(l+(r-l)*rng(),u+(b-u)*rng(),(r-l)*(.002+.041*rng()),(b-u)*(.002+.007*rng()));
     }
     g.restore();
     for(const {s:txt,x,y,size,c:col,max,angle} of a.marks){
       g.save();g.translate(...project([x,-y,0]));g.rotate(a.tilt+angle);
       g.fillStyle=css(col);g.font='bold '+size+'px monospace';
       g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,0,max);g.restore();
     }
   } finally{g.restore()}
   return true;
 }
 return {model:id=>make(id)?.faces||null,art};
}
