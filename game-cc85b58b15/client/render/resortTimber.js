// The north-facing ridges use the same slate laps as the other alpine
// roofs. Rotate their normals and texture axis with the run of the tiles.
import {THREE} from './surface.js';
import {box,sides,slate} from './blackpineJoinery.js';
import {sideIce} from './harborEaves.js';
import {wedge} from './millJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {iron,frost} from './depotFabric.js';

export function gable({x,z,w,d,model},h,pitch,paint,fascia,wall){
  const {skin,bits,facade}=model,R=w/2+.38,S=d/2+.41,H=h+R*pitch;
  // At an exact course boundary floating point round-off would add a
  // zero-width lip under the ridge. Shift only that course grid.
  const shift=Math.abs(x-.47*Math.round(x/.47))<.0001 ? .024 : 0;
  slate(skin,{x:z,z:-x+shift,span:S,run:R,eave:h,pitch,hip:false,tint:new THREE.Color(paint).toArray()});
  for(let i=0;i<skin.p.length;i+=3){
    for(const a of [skin.p,skin.n]){
      const u=a[i];
      a[i]=-a[i+2];
      a[i+2]=u;
    }
    skin.p[i]+=shift;
    skin.uv[2*i/3+1]=1;
  }
  for(const k of sides){
    for(const s of sides){
      wedge(facade,x+s*w/4,h-.113,z+k*d/2,w/2,.182,H-w*pitch/4-.034,-s*pitch,0,wall);
      bits.limb([x,H-.086,z+k*S],[x+s*R,h-.086,z+k*S],.193,fascia);
    }
    box(bits,x+k*(R-.1),h-.191,z,.251,.193,S*2+.121,fascia);
    box(bits,x+k*(R+.037),h-.163,z,.092,.138,S*2+.097,iron);
  }
  box(bits,x,H-.04,z,.218,.155,2*S+.194,fascia);
  // An even number of rows places the central vertices on the ridge.
  depositGrid(model,22,14,false,(u,v)=>{
    const X=R*(2*u-1),Z=S*(2*v-1);
    return {base:[x+X,H-pitch*Math.abs(X)-.016,z+Z],depth:.212+.034*Math.sin(X*1.8+Z)+.022*Math.cos(3*Z-X)};
  });
  sideIce(bits,x,z,R+.076,S,h-.139);
  return H;
}

// A flashed masonry flue with an open cap. The cap, snow and smoke
// outlet share the same building visibility as the pitched roof.
export function flue(model,x,y,z,rise,stone,cap){
  const b=model.bits,H=y+rise;
  box(b,x,y-.53,z,.854,rise+.48,.76,stone);
  box(b,x,H-.213,z,.984,.181,.917,cap);
  for(const k of sides)box(b,x+k*.321,H-.053,z,.139,.392,.689,iron);
  box(b,x,H+.289,z,1.093,.129,1.011,cap);
  frost(model,x,H+.423,z,1.081,1.003,.14);
  model.vents.push([x,H+.462,z]);
}
