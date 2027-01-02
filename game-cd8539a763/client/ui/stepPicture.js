// Draw the same triangles as the raid without allocating another WebGL context.
import {Builder} from '../render/surface.js';
import {container} from '../render/containers.js';
import {switchLever,switchPanel} from '../render/controls.js';

export function paintExample(canvas,kind){
  const b=new Builder();
  if(kind==='breaker'){
    switchPanel((...a)=>b.box(...a),1);
    switchLever(b,true);
  }else container(b,{x:0,y:0,kind},0);
  const ctx=canvas.getContext('2d'), points=[],faces=[];
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(let i=0;i<b.p.length;i+=3){
    const [x,y,z]=b.p.slice(i,i+3),u=.88*x-.47*z,v=-.84*y+.54*(.47*x+.88*z);
    points.push([u,v,.54*y+.84*(.47*x+.88*z)]);
    left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v);
  }
  const k=Math.min(190/(right-left),140/(bottom-top));
  ctx.translate(100-k*(left+right)/2,75-k*(top+bottom)/2);
  for(let i=0;i<b.i.length;i+=3){
    const j=b.i[i]*3,p=b.i.slice(i,i+3).map(i=>points[i]);
    const light=.8+.25*b.n[j+1]+.1*b.n[j+2]-.15*b.n[j];
    const rgb=b.c.slice(j,j+3).map(x=>Math.round(255*light*x**(1/2.2)));
    faces.push({p,z:p[0][2]+p[1][2]+p[2][2],colour:'rgb('+rgb.join(',')+')'});
  }
  ctx.lineWidth=.65;
  for(const {p,colour} of faces.sort((a,b)=>a.z-b.z)){
    ctx.fillStyle=ctx.strokeStyle=colour;
    ctx.beginPath();
    for(const [x,y] of p)ctx.lineTo(x*k,y*k);
    ctx.closePath();ctx.fill();ctx.stroke();
  }
}
