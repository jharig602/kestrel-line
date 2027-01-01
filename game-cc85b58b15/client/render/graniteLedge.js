// Fractured roadside cover. Each block has a flat foot and an irregular
// shoulder. Pale inclusions follow the dip of the bed across adjacent blocks.
import {THREE} from './surface.js';
import {makeRng} from '../../shared/core/rng.js';

const tones=[
  ['#8b8579','#756b62','#918576','#c4b495'],
  ['#747577','#67686b','#8c8a81','#c2bfae'],
  ['#83766b','#705e51','#8f7d6c','#d0ae85']
].map(row=>row.map(c=>new THREE.Color(c).toArray()));

export function graniteLedge(b,f){
  const {range,pick}=makeRng(17+f.x*12347+f.y*787);
  const start=b.uv.length,stone=pick(tones),dip=range(-.16,.16),strike=range(-.12,.12);
  const highSide=pick([-1,1]);
  const normal=new THREE.Vector3(),edge=new THREE.Vector3();

  function facet(a,c,d,colour,tone){
    normal.subVectors(c,a).cross(edge.subVectors(d,a)).normalize();
    const base=b.p.length/3;
    for(const p of [a,c,d]){
      b.p.push(p.x,p.y,p.z);
      b.n.push(normal.x,normal.y,normal.z);
      b.uv.push(.5+.32*p.x,.5+.45*p.z);
      const value=tone*(.78+.22*Math.min(1,p.y*4));
      b.c.push(colour[0]*value,colour[1]*value,colour[2]*value);
    }
    b.i.push(base,base+1,base+2);
  }

  function block(x,z,w,d,height,colour,chip=false){
    const n=chip?5:8,phase=chip?range(-3,3):range(.22,.51);
    const rings=Array.from({length:chip?2:6},()=>[]);
    const vein=range(.29,.42),lean=range(-.11,.11),slip=range(-.08,.08);
    for(let j=0;j<n;j++){
      const a=phase+(j+range(-.12,.12))*Math.PI*2/n;
      const u=Math.cos(a),v=Math.sin(a);
      // The big blocks have planar flanks and spalled corners. Chips on
      // the apron are thinner, with a more strongly tilted upper face.
      const r=range(.83,1)/Math.max(Math.abs(u),Math.abs(v));
      const px=u*r,pz=v*r;
      const point=(level,y,radius)=>rings[level].push(new THREE.Vector3(
        x+w*(px*radius+lean*y),height*y,z+d*(pz*radius+slip*y)));
      const slope=dip*px+strike*pz;
      point(0,0,1);
      if(chip){
        point(1,.66+.24*px+range(-.13,.09),range(.44,.94));
      }else{
        const seam=vein+slope*.66+range(-.041,.041);
        point(1,seam,.91);
        point(2,seam+range(.019,.056),.92);
        point(3,.67+slope*.65+range(-.05,.048),range(.81,.96));
        point(4,.84+slope*.74+range(-.042,.042),range(.69,.84));
        point(5,.91+slope*.74+range(-.018,.025),range(.44,.66));
      }
    }
    const heel=new THREE.Vector3(x,0,z);
    const peak=new THREE.Vector3(x+lean*w,height,z+slip*d);
    const top=rings.at(-1);
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      const shade=range(.81,1.12);
      for(let layer=1;layer<rings.length;layer++){
        const low=rings[layer-1],high=rings[layer];
        const tint=layer===2?stone[3]:colour;
        facet(low[j],high[j],high[k],tint,shade);
        facet(low[j],high[k],low[k],tint,shade*range(.92,1.03));
      }
      facet(peak,top[k],top[j],colour,range(1.01,1.2));
      facet(heel,rings[0][j],rings[0][k],colour,.65);
    }
  }

  // Fill the six reserved low-cover cells with two overlapping ledges and
  // a stepped apron. All distances are in local metres before slot rotation.
  const split=range(.01,.22);
  block(highSide*(.69-split),-.29,.78+split,.68,range(.92,1.08),stone[0]);
  block(-highSide*(.69+split),-.29,.78-split,.68,range(.69,.87),stone[1]);
  for(let i=-1;i<=1;i++){
    block(i*.92,.48,.55,.48,range(.49,.62)-i*highSide*.12,stone[i+1]);
  }
  for(let i=0;i<14;i++){
    const s=range(.055,.17);
    block((i%7-3)*.422+range(-.035,.035),(i<7?-1:1)*range(.818,.881),
      s,s*.58,s*range(.48,.89),pick(stone),true);
  }
  b.finish(start,55);
}
