// The long eaves run north and south. Turn only the icicles added by
// eaveIce, keeping their normals, winding and thaw order intact.
import {eaveIce} from './blackpineJoinery.js';
export function sideIce(bits,x,z,span,run,height){
  const start=bits.p.length;
  eaveIce(bits,0,0,run,span,height);
  const {p,n}=bits;
  for(let i=start;i<p.length;i+=3){
    const X=p[i],nx=n[i];
    p[i]=x+p[i+2];p[i+2]=z-X;
    n[i]=n[i+2];n[i+2]=-nx;
  }
}
