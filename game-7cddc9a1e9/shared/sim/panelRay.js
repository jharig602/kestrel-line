import { MAT } from './materials.js';

// Split one DDA step into actual material intervals. Visit open margins too:
// ballistics and hearing integrate distance between consecutive callbacks.
export function visitPanels(parts,x,y,mat,ox,oy,dx,dy,start,end,nx,ny,visit) {
  let spans;
  for (const p of parts) {
    let enter=start, exit=end, ax=nx, ay=ny;
    if (dx===0) {
      if (ox<p.x0 || ox>p.x1) continue;
    } else {
      const tx=((dx>0?p.x0:p.x1)-ox)/dx;
      if (tx>enter) { enter=tx; ax=dx>0?-1:1; ay=0; }
      exit=Math.min(exit,((dx>0?p.x1:p.x0)-ox)/dx);
    }
    if (dy===0) {
      if (oy<p.y0 || oy>p.y1) continue;
    } else {
      const ty=((dy>0?p.y0:p.y1)-oy)/dy;
      if (ty>enter) { enter=ty; ax=0; ay=dy>0?-1:1; }
      exit=Math.min(exit,((dy>0?p.y1:p.y0)-oy)/dy);
    }
    if (exit<enter || enter>end) continue;
    if (parts.length===1) {
      if (enter>start && visit(x,y,MAT.OPEN,start,nx,ny)===false) return false;
      if (visit(x,y,mat,enter,ax,ay)===false) return false;
      return exit>=end || visit(x,y,MAT.OPEN,exit,0,0)!==false;
    }
    (spans??=[]).push({enter,exit,ax,ay});
  }
  if (!spans) return visit(x,y,MAT.OPEN,start,nx,ny);
  spans.sort((a,b)=>a.enter-b.enter);
  let t=start;
  for (const s of spans) {
    if (s.enter>t && visit(x,y,MAT.OPEN,t,0,0)===false) return false;
    if (s.enter>=t && visit(x,y,mat,s.enter,s.ax,s.ay)===false) return false;
    t=Math.max(t,s.exit);
  }
  return t>=end || visit(x,y,MAT.OPEN,t,0,0)!==false;
}
