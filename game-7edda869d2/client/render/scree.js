// A tilted bedding plane, fractured lip and dark heel. The broken faces
// have hard normals so snow settles on shelves rather than vertical seams.
import {Builder,THREE} from './surface.js';
import {makeRng} from '../../shared/core/rng.js';

const ink=c=>new THREE.Color(c).toArray();
const tones=[['#6d6960','#a29c89'],['#525760','#939899'],['#62584d','#928575']];
function fracture(b,seed,x,z,s,yaw,palette){
  const rng=makeRng(seed),n=seed%2?7:6;
  const layers=[[],[],[],[]],A=Math.cos(yaw),B=Math.sin(yaw);
  const point=(u,h,v)=>[x+s*(A*u-B*v),s*h,z+s*(A*v+B*u)];
  const facet=(a,c,d,shade,vein=false)=>{
    const u=new THREE.Vector3().subVectors(c,a),v=new THREE.Vector3().subVectors(d,a);
    const normal=u.cross(v).normalize();
    const first=b.p.length/3;
    for(const P of [a,c,d]){
      b.p.push(...P.toArray()); b.n.push(...normal.toArray()); b.uv.push(P.x,P.z);
      const value=shade*(.65+.35*Math.max(0,Math.min(1,P.y/s+.25)));
      for(const channel of palette[vein?1:0])b.c.push(value*channel);
    }
    b.i.push(first,first+1,first+2);
  };
  const tilt=rng.range(-.19,.22);
  for(let j=0;j<n;j++){
    const theta=(j+rng.range(-.14,.14))*2*Math.PI/n;
    const u=Math.cos(theta)*rng.range(.94,1.16),v=Math.sin(theta)*rng.range(.57,.86);
    const band=.26+tilt*u+.077*v,chip=rng.range(.55,.96);
    for(const [i,p] of [
      point(u*.92,-.59,v*.92),point(u,band,v),
      point(u*.97,band+.074,v*.97),point(u*chip+.07,.79+tilt*u+rng.range(-.138,.068),v*chip)
    ].entries())layers[i].push(new THREE.Vector3(...p));
  }
  const peak=new THREE.Vector3(...point(.05,.976,-.086));
  const heel=new THREE.Vector3(...point(0,-.61,0));
  for(let j=0;j<n;j++){
    const k=(j+1)%n;
    for(let r=0;r<3;r++){
      const a=layers[r],c=layers[r+1],tone=rng.range(.74,1.15);
      facet(a[j],c[j],c[k],tone,r===1);
      facet(a[j],c[k],a[k],tone*.92,r===1);
    }
    facet(peak,layers[3][k],layers[3][j],rng.range(.93,1.28));
    facet(heel,layers[0][j],layers[0][k],.6);
  }
}
export function scree(seed,bare){
  const b=new Builder(),palette=tones[(seed-1)%3].map(ink);
  // The slate stays exposed during a thaw. The STONE shader adds snow
  // in the same weather pass as the surrounding bank.
  if(!bare)palette[0]=palette[0].map((v,i)=>v+[.009,.018,.026][i]);
  const s=[.21,.245,.196][seed-1];
  fracture(b,seed,.05,-.027,s,seed*2.11,palette);
  fracture(b,seed+11,-.154,.149,s*.61,seed+.43,palette);
  fracture(b,seed+21,.134,.178,s*.4,seed-.18,palette);
  return b.build();
}
export function outcrop(seed){
  const b=new Builder();
  fracture(b,seed,0,0,1,0,[[1,1,1],[1,1,1]]);
  return b.build();
}
