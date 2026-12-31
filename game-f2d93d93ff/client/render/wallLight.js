// First diffuse return, baked into the existing lamp field. Each wall patch
// belongs to a single fixture, so a circuit update needs no persistent buffer.
import { MAT, isOpaque } from '../../shared/sim/materials.js';
import { castRay, lineOfSight } from '../../shared/sim/grid.js';

const albedo={
  [MAT.BRICK]:[.67,.39,.25], [MAT.PLYWOOD]:[.81,.57,.32],
  [MAT.CONCRETE]:[.78,.77,.72], [MAT.SHEET]:[.47,.57,.63],
};
const axes=[[1,0],[0,1],[-1,0],[0,-1]];
export function returnLight(g,l,power,acc,P,X,Y,W,H) {
  if(l.kind!=='interior' || !power)return;
  for (const [dx,dy] of axes) {
    const h=castRay(g,l.x,l.y,dx,dy,Math.min(4.2,l.r*.67),isOpaque);
    const rgb=albedo[h.mat];
    if(!rgb || h.tx<0 || h.ty<0 || h.tx>=g.w || h.ty>=g.h || h.dist<.01)continue;
    // Probe just inside the lit side. A close bracket casts much less
    // light behind itself than onto a second wall in front of the lamp.
    const sx=h.x+.025*h.nx,sy=h.y+.025*h.ny;
    const facing=l.bracket?Math.max(0,-dx*l.bracket[0]-dy*l.bracket[1]):.6;
    const energy=power*(.082+.138*facing)/(1+h.dist*h.dist*.23);
    const r=Math.min(4.6,l.r-h.dist),r2=r*r;
    if(r<.5)continue;
    const x0=Math.max(0,Math.floor((sx-r)*P)-X),x1=Math.min(W,Math.ceil((sx+r)*P)-X);
    const y0=Math.max(0,Math.floor((sy-r)*P)-Y),y1=Math.min(H,Math.ceil((sy+r)*P)-Y);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const wx=(X+x+.5)/P, wy=(Y+y+.5)/P;
      const u=wx-sx,v=wy-sy,depth=u*h.nx+v*h.ny,d2=u*u+v*v;
      if(depth<0 || d2>=r2 || (wx-l.x)**2+(wy-l.y)**2>=l.r*l.r)continue;
      if(isOpaque(g.cells[Math.floor(wy)*g.w+Math.floor(wx)]) || !lineOfSight(g,sx,sy,wx,wy))continue;
      const k=energy*(1-d2/r2)**2*(.65+depth)/(1+.47*d2);
      const i=3*(y*W+x);
      for(let c=0;c<3;c++)acc[i+c]+=k*l.colour[c]*rgb[c];
    }
  }
}

// Low-frequency diffuse colour for the hemisphere light. Blend nearby
// ground cells continuously, so a road verge cannot cause a lighting pop.
const ground=[[.175,.21,.107],[.125,.137,.141],[.295,.174,.081],[.25,.24,.218],[.16,.18,.196],[.223,.199,.169]];
export function groundReturn(f,x,y,snow,out) {
  let r=0,g=0,b=0,total=0;
  for(let j=Math.floor(y)-3;j<=Math.floor(y)+3;j++)for(let i=Math.floor(x)-3;i<=Math.floor(x)+3;i++){
    if(i<0||i>=f.w||j<0||j>=f.h)continue;
    const a=ground[f.surface?.[j*f.w+i]];
    if(!a)continue;
    const weight=Math.max(0,1-((i+.5-x)**2+(j+.5-y)**2)/12.25)**2;
    r+=weight*a[0];g+=weight*a[1];b+=weight*a[2];total+=weight;
  }
  if(!total)return false;
  const k=(1-snow)/total;
  out.setRGB(r*k+.62*snow,g*k+.71*snow,b*k+.78*snow);
  return true;
}
