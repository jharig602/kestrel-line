import {scree,outcrop} from './scree.js';
import {leaves,lindens} from './linden.js';
/**
 * Everything that grew here, and the snow that has settled on it.
 *
 * A handful of plants are modelled once, branch by branch, and then stood all over the map at
 * different sizes and angles. They are drawn in patches, so the far side of the map costs nothing.
 *
 * Grass and dogwood are walk-through. Large shrubs use the same seasonal foliage
 * as the small plants, with a dense evergreen centre and uneven outer shoots.
 */

import { THREE, Builder, surface, matte, matrixAt } from './surface.js';
import {circleFits} from '../../shared/sim/grid.js';
import {BODY} from '../../shared/tuning.js';
import { DECK } from '../../shared/sim/deck.js';
import { MAT, isSolid } from '../../shared/sim/materials.js';
import { surfaceAt } from '../../shared/world/floors.js';
import { makeRng } from '../../shared/core/rng.js';
import { windReach } from './stormAir.js';
import { wildKind } from '../../shared/world/boughs.js';

const PATCH = 48;                                   // metres of plants that are drawn, or not, together
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const BARK = rgb('#4a3a2e'), BIRCH = rgb('#b9b6ae'), RED = rgb('#b0452f'), STRAW = rgb('#a08a58');
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const UP = new THREE.Vector3(0, 1, 0);

function vert(b, x, y, z, nx, ny, nz, c) {
  const l = Math.hypot(nx, ny, nz) || 1;
  b.p.push(x, y, z); b.n.push(nx / l, ny / l, nz / l); b.c.push(c[0], c[1], c[2]); b.uv.push(0.012, 0.5);                                   // on the stem of the sprig, where the picture is solid
  return b.p.length / 3 - 1;
}

/**
 * A branch of spruce, painted needle by needle, and beside it the snow that lies on one. A tree is a
 * few dozen of these bent downwards, which is most of a real tree's detail for very little work.
 */
let sprig = null;
function sprigTexture() {
  if (sprig) return sprig;
  const S = 256, c = document.createElement('canvas'); c.width = S * 2; c.height = S; const g = c.getContext('2d',{willReadFrequently:true}), rng = makeRng(91);
  const twigs = [];
  // Leave gaps between neighbouring fans wide enough to survive the mip
  // levels seen in play. Older needles are dull and new tips catch the sun.
  for(const side of [-1,1]){
    for(let x=rng.range(7,19);x<213;x+=rng.range(25,42)){
      const span=Math.min(239-x,109*Math.sin(1.04+x*.008)*rng.range(.63,1.08));
      const dx=span*rng.range(.41,.78),dy=side*span;
      const light=rng.range(.58,1.13);
      for(const sign of [-1,1]){
        const f=rng.range(.28,.62),u=x+dx*f,v=128+dy*f;
        const fork=rng.range(.21,.49)*span;
        twigs.push([u,v,u+fork*(.55+sign*.64),v+side*fork*(.76-sign*.41),light*.84]);
      }
      twigs.push([x,128,x+dx,128+dy,light]);
    }
  }
  twigs.push([0,128,243,128,.79]);
  g.lineCap='round';
  const line=(x,y,u,v,width,color)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  };
  for(const [x,y,u,v] of twigs)line(x,y,u,v,3,'#55432e');
  for(const [x,y,u,v,light] of twigs){
    const len=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
    for(let d=0;d<len;d+=rng.range(1.4,2.8)){
      const t=d/len,cx=x+(u-x)*t,cy=y+(v-y)*t;
      for(const side of [-1,1]){
        const q=a+side*rng.range(.29,1.13),l=rng.range(6,15)*(1-.34*t);
        const dx=Math.cos(q)*l,dy=Math.sin(q)*l;
        const shade=light*(.71+.47*t)*rng.range(.66,1.27);
        const ink=(r,g,b)=>`rgb(${r*shade|0},${g*shade|0},${b*shade|0})`;
        line(cx,cy,cx+dx,cy+dy,2.48,ink(67,99,82));
        line(cx+dx*.32,cy+dy*.32,cx+dx,cy+dy,1.51,ink(141+41*t,173+28*t,132));
      }
    }
  }
  // The trunk and sticks sample this solid texel, independent of needle coverage.
  g.fillStyle='#fbf6ec';g.fillRect(2,125,8,6);
  // Broken ridges of settled snow follow the same forks. Offset the
  // thinner, bright crest so each patch has a shaded lower lip.
  const caps=[];
  for(const [x,y,u,v] of twigs){
    const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len;
    for(let d=rng.range(3,8);d<len*.93;){
      const end=Math.min(d+rng.range(5,23),len*.94);
      const width=rng.range(7,15)*(1-.46*d/len);
      for(let j=d;j<end;j+=3){
        const offset=rng.range(-1.7,1.7);
        caps.push([S+x+dx*j-dy*offset,y+dy*j+dx*offset,width*rng.range(.36,.61)]);
      }
      d=end+rng.range(2,14);
    }
  }
  for(const [scale,ink] of [[1,'#afc4d8'],[.74,'#d7e1e9'],[.41,'#f7fafb']]){
    g.fillStyle=ink;
    for(const [x,y,r] of caps){
      g.beginPath();
      g.arc(x,y+(scale-1)*r*.64,r*scale,0,Math.PI*2);
      g.fill();
    }
  }
  // Colour runs out under the edges, or every needle would have a black outline at a distance.
  const img = g.getImageData(0, 0, S * 2, S), p = img.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 200) { const snow = (i / 4) % (S * 2) >= S; const k = p[i + 3] / 200; p[i] = p[i] * k + (snow ? 214 : 112) * (1 - k); p[i + 1] = p[i + 1] * k + (snow ? 224 : 142) * (1 - k); p[i + 2] = p[i + 2] * k + (snow ? 236 : 120) * (1 - k); }
  const t = new THREE.DataTexture(new Uint8Array(p.buffer), S * 2, S, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return (sprig = t);
}

/** One bough: a card bent along its length and folded down either side of the stem, with its snow above it. */
function bough(b, rng, { a, y, len, drop, wide, dark, snow, from = 0.03, steps = 3 }) {
  const dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, roll = rng.range(-0.18, 0.18);
  // Mirror alternate fans including the matching snow. Shade the tucked
  // side of the fold and let the other side reach past its neighbour.
  const flip=hash(a,y)<.5?-1:1, bias=.22*Math.sin(a*7+y*3);
  const card = (lift, c, u0, size) => {
    const base = b.p.length / 3;
    for (let k = 0; k <= steps; k++) {
      const s = k / steps, x = from + len * s * size, h = y - drop * len * s ** 1.4 + len * 0.14 * s ** 4 + lift;
      // The tips turn up after a bowed middle. Keep the wood and
      // snow cards on the same bend, with a lighter leading edge.
      const curl=.11*Math.sin(a*3+y*5)*len*s*s;
      const rise=drop*1.4*s**.4-.56*s**3;
      for(const q of [-1,0,1]){
        const spread=wide*(1-.57*s*s)*size*(1+q*bias);
        const w=q*spread+curl;
        b.p.push(dx*x+sx*w,h+spread*(q*roll-.35*Math.abs(q)),dz*x+sz*w);
        const cross=q*.61-roll;
        const nx=dx*rise+sx*cross,nz=dz*rise+sz*cross,l=Math.hypot(nx,1,nz);
        b.n.push(nx/l,1/l,nz/l);
        const v=(.25+1.39*s)*(.92+.16*q*roll+.125*Math.cos(2*a+y+q)+q*bias);
        b.c.push(c[0]*v*(.82+.28*s),c[1]*v,c[2]*v*(1.19-.33*s));
        b.uv.push((u0+.004+s*.992)/2,.5+q*flip*.498);
      }
    }
    for (let k = 0; k < steps; k++) for (const q of [0, 1]) { const i = base + k * 3 + q; b.i.push(i, i + 1, i + 4, i, i + 4, i + 3); }
  };
  card(0, [0.50 * dark, 0.66 * dark, 0.61 * dark], 0, 1);
  if (rng.next() < snow) card(0.035, [0.86, 0.9, 0.95], 1, 0.96);
}

/** The terminal shoots taper to one vertex under the leaf spray. */
function stick(b, A, B, t0, t1, col) {
  const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
  const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize(), v = new THREE.Vector3().crossVectors(u, d);
  const ring = (P, t, c) => [0, 1, 2].map((k) => { const q = k * 2.094 + 0.52, n = u.clone().multiplyScalar(Math.cos(q)).addScaledVector(v, Math.sin(q)); return vert(b, P[0] + n.x * t, P[1] + n.y * t, P[2] + n.z * t, n.x, n.y + 0.2, n.z, c); });
  const p=ring(A,t0,col.map(c=>c*.6));
  if(!t1){
    const tip=vert(b,...B,d.x,d.y,d.z,col);
    for(let k=0;k<3;k++)b.i.push(p[k],tip,p[(k+1)%3]);
    return;
  }
  const q=ring(B,t1,col);
  for(let k=0;k<3;k++){
    const m=(k+1)%3;
    b.i.push(p[k],q[k],q[m],p[k],q[m],p[m]);
  }
}

// Thin broken bands of dark bark on the birch, a flared buttress
// and ridged heartwood on the fir. Reuse the stem texel on each ring.
function trunk(b,seed,tip,radius,bark,paper=false){
  const bands=paper?[0,.081,.19,.214,.39,.412,.57,.594,.71,.738,1]:[0,.077,.38,1];
  const sides=6;
  let last;
  for(const [j,t] of bands.entries()){
    const row=[];
    for(let k=0;k<sides;k++){
      const a=k*2*Math.PI/sides+seed,dx=Math.cos(a),dz=Math.sin(a);
      const ridge=.84+.16*hash(k,seed);
      const dark=paper&&j>1&&j%2===0&&hash(k+seed,j)>.43;
      const r=radius*ridge*(1-t*(paper?.38:.8))*(j===0?1.25:1);
      const h=tip[1]*t+(j===0?-.065:t===1?0:.031*Math.sin(a*2+j));
      const c=mix(bark,BARK,dark?.84:j===0?.65:.05);
      row.push(vert(b,tip[0]*t+dx*r,h,tip[2]*t+dz*r,dx,.115,dz,c.map(v=>v*ridge)));
    }
    if(last)for(let k=0;k<sides;k++){
      const m=(k+1)%sides;
      b.i.push(last[k],row[k],row[m],last[k],row[m],last[m]);
    }
    last=row;
  }
}

function fir(seed, { H, R, rows, snow }) {
  const b = new Builder(), rng = makeRng(seed);
  trunk(b,seed,[0,H*.9,0],.15,BARK);
  // Drooping tiers on the tall spruce, spreading lower skirts on the short
  // trees. Share the same branch count and mirrored sprig between them.
  const slender=H/R>3.5;
  const arch=slender ? .085 : -.031;
  const taper=slender ? .93 : H/R<2.8 ? .58 : .74;
  // Short secondary sprays fill gaps while leaving the trunk visible.
  for(let j=0;j<rows*2;j++){
    const t=j/(rows*2),r=R*(.57-.4*t);
    bough(b,rng,{a:j*2.4+seed,y:.65+t*(H-.85),len:r,wide:r*.55,drop:.42-t*.6,dark:.5+t*.3,snow:snow*.45,steps:t>.39?1:2});
  }
  for (let k = 0; k < rows; k++) {
    const t = k / (rows - 1), y = .87 + (H - 1) * t ** .91, reach = R * (1 - t) ** taper * (.91+.15*Math.sin(seed+k*2.3)) + .105, n = Math.round(10 - t * 5), turn = rng.next() * 6.3;
    for (let i = 0; i < n; i++) bough(b, rng, {
      a: turn + .12*Math.sin(k*2.4+seed)+(i + rng.range(-0.33, 0.33)) * 6.283 / n, y: y + rng.range(-.13,.13)*(1-.73*t), len: reach * rng.range(.59,1.26),
      drop: .37 - t * .68 + .15*Math.cos(i+turn)+arch,
      wide: .061 + reach * (.30+.085*Math.sin(i+turn)), dark: .46 + t * 1.13 + .19*Math.sin(i+seed+k), snow, steps: t > .83 ? 1 : 2,
    });
  }
  bough(b, rng, { a: 1, y: H - 0.12, len: 0.12, drop: -2.4, wide: 0.09, dark: 1, snow: snow ? 1 : 0, steps: 2 });
  return b.build();
}

// Seasonal foliage colours, in linear space.
const LEAF = rgb('#657332'), HONEY = rgb('#d2a444'), BUD = rgb('#abb456');
// Wood keeps the original solid UV. Separate the leaf indices so the
// depth pass drops exactly the same leaves as the colour pass.
const seasonalMeshes=new Set();
function tagLeaf(b,first,rank,cutout=false){
  if(!cutout)for(let k=first;k<first+4;k++)b.uv[2*k]=.25+.75*rank;
  (b.blades??=[]).push({rank,indices:b.i.splice(-6)});
}
function deciduousMesh(b,shrub){
  const wood=b.i.length;
  for(const blade of b.blades.sort((a,b)=>a.rank-b.rank))b.i.push(...blade.indices);
  const geo=b.build();
  geo.userData={wood,shrub};
  seasonalMeshes.add(geo);
  return geo;
}
export function updateShoots(c){
  for(const geo of seasonalMeshes){
    const {wood,shrub}=geo.userData;
    const fraction=c?Math.max(c.green,c.bloom*(shrub?.78:.91),c.leaf*(shrub?.52:.82)):1;
    const count=wood+6*Math.round(fraction*(geo.index.count-wood)/6);
    if(geo.drawRange.count!==count)geo.setDrawRange(0,count);
  }
}

// Each tip carries three small sprays at different angles. Share the
// broadleaf cutout and keep all UVs clear of the atlas's solid bark strip.
function birchSprays(b,[x,y,z],angle,autumn){
  for(let i=0;i<3;i++){
    const a=angle+i*2.4, dx=Math.cos(a), dz=Math.sin(a);
    const rank=hash(x+i+z,y+angle);
    const span=.45+.19*hash(i+a,x-z);
    const slope=.58*Math.sin(a*3.3)-.12, roll=.49*Math.cos(a*2.);
    const tint=mix(BUD,HONEY,autumn),light=.66+.52*rank;
    const first=b.p.length/3;
    for(const u of [0,1])for(const v of [0,1]){
      const along=(u-.31)*span, across=(v-.5)*span*.81;
      const tone=mix(LEAF,tint,.23+.42*u+.14*v).map(c=>c*light);
      const n=vert(b,x+dx*along-dz*across,y+along*slope+across*roll,
        z+dz*along+dx*across,-dx*slope+dz*roll,1,-dz*slope-dx*roll,tone);
      b.uv[2*n]=.101+.89*u;
      b.uv[2*n+1]=v;
    }
    b.i.push(first,first+1,first+2,first+1,first+3,first+2);
    tagLeaf(b,first,rank,true);
  }
}

function birch(seed, H, bark) {
  const b = new Builder(), rng = makeRng(seed);
  const grow = (A, dir, len, t, depth) => {
    const B = [A[0] + dir[0] * len, A[1] + dir[1] * len, A[2] + dir[2] * len];
    if(depth===3)trunk(b,seed,B,t,bark,true);
    else stick(b,A,B,t,depth?t*.62:0,depth>1?bark:mix(bark,BARK,.7));
    if (!depth) {
      birchSprays(b,B,dir[0]*5+len,seed===5?.53:.18);
      return;
    }
    for (let k = 0; k < (depth === 3 ? 5 : 3); k++) {
      const q = rng.next() * 6.283, s = depth === 3 ? rng.range(0.45, 1) : rng.range(0.5, 1), out = rng.range(0.55, 0.95), up = rng.range(0.25, 0.7);
      const d = [dir[0] * 0.45 + Math.cos(q) * out, dir[1] * 0.35 + up, dir[2] * 0.45 + Math.sin(q) * out], l = Math.hypot(...d);
      grow([A[0] + dir[0] * len * s, A[1] + dir[1] * len * s, A[2] + dir[2] * len * s], d.map((c) => c / l), len * rng.range(0.36, 0.52), t * 0.5, depth - 1);
    }
  };
  grow([0, 0, 0], [0.12*Math.cos(seed), 0.99, 0.13*Math.sin(seed)], H * 0.62, 0.1, 3);
  return deciduousMesh(b,false);
}

/** Creeping juniper: a low spread of boughs lying on the snow. */
function juniper(seed, R, snow=.55) {
  const b = new Builder(), rng = makeRng(seed);
  for (let k = 0; k < 3; k++) {
    const n = [9, 7, 4][k], turn = rng.next() * 6;
    for(let i=0;i<n;i++){
      const a=turn+(i+rng.range(-.3,.3))*6.283/n;
      const len=R*[1.08,.67,.46][k]*rng.range(.75,1.15);
      const lobe=Math.sin(seed+2*a);
      const height=.148+k*.103+.042*lobe+.024*Math.sin(7*a);
      bough(b,rng,{a,y:height,len,drop:.086-.089*k+.146*lobe,wide:.245+.052*Math.cos(a+seed),
        dark:.78+k*.21+.11*Math.cos(a*3),snow,steps:k===2?1:2});
      if(k===0&&!(i%3))stick(b,[0,-.048,0],[Math.cos(a)*len*.47,height-.022,Math.sin(a)*len*.47],.034,.013,BARK);
    }
  }
  return b.build();
}

// One small spray per fork. The left strip is opaque for bare winter wood.
let spray;
function dogwoodTexture(){
  if(spray)return spray;
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,50,7,28);
  g.strokeStyle='#997451';g.lineWidth=3;
  g.beginPath();g.moveTo(15,64);g.quadraticCurveTo(60,58,105,64);g.stroke();
  const rng=makeRng(214);
  for(let i=0;i<7;i++){
    const side=i%2?1:-1;
    g.save();g.translate(21+11*i,62);
    g.rotate(i===6?.1:side*rng.range(.78,1.24));
    g.scale(i===6?36:46-i*1.6,12+rng.next()*5);
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(.24,-1.29,.65,-1.24,1,0);
    g.bezierCurveTo(.57,.89,.28,1.47,0,0);
    g.fillStyle=['#99a47f','#bcc398','#d5d5b0','#b7c397','#ece2b0','#c3ce9f','#fff1bf'][i];g.fill();
    g.fillStyle='#1b382875';g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(.28,1.47,.57,.89,1,0);g.fill();
    g.fillStyle='#fff5c788';g.fillRect(0,-.043,.91,.086);g.restore();
  }
  spray=new THREE.CanvasTexture(c);spray.colorSpace=THREE.SRGBColorSpace;
  spray.anisotropy=4;return spray;
}

function thicket(seed,H,n) {
  const b=new Builder(),rng=makeRng(seed),leaves=makeRng(seed+412);
  function shoot(start,end,angle,count){
    for(let j=0;j<count;j++){
      const t=(j+.74)/count,side=j%2?1:-1;
      const [x,y,z]=start.map((v,i)=>v+(end[i]-v)*t);
      const a=angle+side*leaves.range(.46,1.57);
      const dx=Math.cos(a),dz=Math.sin(a);
      const len=leaves.range(.21,.31)*(.8+.25*H),width=len*leaves.range(.72,1);
      const slope=leaves.range(-.42,.53),roll=leaves.range(-.61,.61);
      const first=b.p.length/3;
      for(const u of [0,1])for(const v of [0,1]){
        const s=(u-.09)*len,r=(v-.5)*width;
        const tone=mix(LEAF,BUD,.09+.28*u+.12*t).map(k=>k*(.52+.56*y/H+.29*u));
        const index=vert(b,x+dx*s-dz*r,y+s*slope+r*roll,z+dz*s+dx*r,
          -dx*slope+dz*roll,1,-dz*slope-dx*roll,tone);
        b.uv[2*index]=.11+.89*u;b.uv[2*index+1]=v;
      }
      b.i.push(first,first+1,first+2,first+1,first+3,first+2);
      tagLeaf(b,first,leaves.next(),true);
    }
  }
  // Uneven groups of arching stems. Short outside shoots fill the skirt.
  for(let i=0;i<n;i++){
    const q=seed+i*2.4+rng.range(-.36,.36);
    const spread=rng.range(.17,.69),span=spread*H*(1+.15*Math.sin(seed+q*2));
    const dx=Math.cos(q),dz=Math.sin(q),h=H*(rng.range(.85,1)-spread*.59);
    const wood=mix(RED,BARK,rng.range(.51,.89));
    const a=[dx*.073,-.061,dz*.073],joint=[dx*span*.39,h*.65,dz*span*.39];
    const bend=.077*Math.sin(seed+q*3);
    const end=[dx*span+dz*bend,h,dz*span-dx*bend],fork=q+rng.range(.63,1.6)*(i%2?1:-1);
    const tip=[joint[0]+Math.cos(fork)*.19,h*rng.range(.66,1.06),joint[2]+Math.sin(fork)*.19];
    stick(b,a,joint,.015,.008,wood);
    stick(b,joint,end,.008,0,wood);
    stick(b,joint,tip,.006,0,wood);
    shoot(a,joint,q-.64,2);
    shoot(joint,end,q,4);
    shoot(joint,tip,fork,3);
  }
  return deciduousMesh(b,true);
}

// Tufts have young blades in the middle and pale folded seed heads.
// Spend the extra tip faces on the tall blades by tapering short ones.
function grass(seed,n){
  const b=new Builder(),rng=makeRng(seed);
  for(let i=0;i<n;i++){
    const q=seed+i*2.4+rng.range(-.31,.31),r=rng.range(.014,.161);
    const dx=Math.cos(q),dz=Math.sin(q),x=dx*r,z=dz*r;
    const awn=i%8===0,h=awn?rng.range(.31,.369):rng.range(.147,.367)-r*.315;
    const reach=awn?.108:rng.range(.089,.231)+r*.63;
    const w=rng.range(.011,.021),c=mix(STRAW,LEAF,awn?.11:rng.range(.26,.94));
    const blade=(s,t,side,v)=>{
      const u=side*w+(s*s)*Math.sin(q*3)*.051;
      return vert(b,x+dx*reach*s-dz*u,t*h-.012,z+dz*reach*s+dx*u,
        -dx*(1-s)-dz*side*.39,.41+s,-dz*(1-s)+dx*side*.39,c.map(val=>val*v));
    };
    const a=blade(0,0,-1,.36),d=blade(0,0,1,.52);
    if(i%2){
      const mid=blade(.45,.78,.69,.94),tip=blade(1,1,0,1.12);
      b.i.push(a,d,mid,a,mid,tip);
    }else{
      const left=blade(.34,.71,-.74,.76),right=blade(.34,.71,.67,.92);
      const tip=blade(1,1,0,1.31);
      b.i.push(a,d,right,a,right,left,left,right,tip);
      if(awn){
        const l=blade(.8,.89,-.91,1.36),r=blade(.8,.89,.91,1.03);
        b.i.push(left,l,tip,right,tip,r);
      }
    }
  }
  return b.build();
}

const OUTCROP = [outcrop(5),outcrop(14),outcrop(17)];
let nursery = null;
const plants = () => (nursery ||= {
  fir: [fir(3, { H: 3.9, R: 1.3, rows: 11, snow: 0.86 }), fir(8, { H: 4.5, R: 1.2, rows: 12, snow: 0.7 }), fir(21, { H: 3.3, R: 1.25, rows: 9, snow: 0.95 }), fir(40, { H: 4.1, R: 1.05, rows: 11, snow: 0.8 })],
  birch: [birch(5, 4.2, BIRCH), birch(9, 3.7, BIRCH), birch(14, 3.4, BARK)],
  juniper: [juniper(2, 0.62), juniper(6, 0.78), juniper(11, 0.52)],
  thicket: [thicket(4, 0.72, 13), thicket(7, 0.58, 10), thicket(12, 0.85, 16)],
  grass: [grass(1, 26), grass(2, 32), grass(3, 21)],
  stone: [scree(1), scree(2), scree(3)],
});

let green;
const greenPlants = () => (green ||= {
  grass: plants().grass,
  birch: [birch(5,4.2,BIRCH),birch(9,3.7,BIRCH)],
  thicket: [thicket(4,.72,13),thicket(7,.58,10)],
  stone: [scree(1,true),scree(2,true),scree(3,true)],
  fir: [fir(3,{H:3.9,R:1.3,rows:11,snow:0}),fir(8,{H:4.5,R:1.2,rows:12,snow:0}),fir(21,{H:3.3,R:1.25,rows:9,snow:0})],
  juniper: [juniper(2,.62,0),juniper(6,.78,0),juniper(11,.52,0)]
});

// Repeated unions of instance spheres can drift towards the first
// tree planted. Test the centre of the closed patch as well, once,
// after the final elevation and instance transforms have been uploaded.
export function fitPatch(mesh,wind=true){
  mesh.computeBoundingSphere();
  const shell=mesh.geometry.boundingSphere, patch=mesh.boundingSphere;
  const local=new THREE.Matrix4(), item=new THREE.Sphere();
  const bounds=new THREE.Box3(), centre=new THREE.Vector3();
  let scale=0;
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,local);
    item.copy(shell).applyMatrix4(local);
    bounds.expandByPoint(item.center);
    scale=Math.max(scale,local.getMaxScaleOnAxis());
  }
  bounds.getCenter(centre);
  let radius=0;
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,local);
    item.copy(shell).applyMatrix4(local);
    radius=Math.max(radius,centre.distanceTo(item.center)+item.radius);
  }
  if(radius<patch.radius)patch.set(centre,radius);
  // Storm-air displacement is in local space, before the instance scale.
  const h=Math.max(0,shell.center.y+shell.radius);
  if(wind)patch.radius+=scale*windReach(h,mesh.material?.defines);
}

/** Collects where things stand, then builds them all at once. */
export class Wild {
  constructor(bare=false) { this.bare=bare; this.beds = new Map(); }

  add(kind, x, y, up, { size = 1, tall = size, r = hash(x * 3.1, y * 1.7) } = {}) {
    const all = kind==='grove'?lindens(true):kind==='linden'?lindens():(this.bare ? greenPlants() : plants())[kind], which = Math.floor(r * 997) % all.length, key = `${kind},${which},${Math.floor(x / PATCH)},${Math.floor(y / PATCH)}`;
    if (!this.beds.has(key)) this.beds.set(key, { geo: all[which], kind, at: [] });
    this.beds.get(key).at.push([matrixAt(x, up, y, size, tall, size, r * 6.283), 0.84 + hash(y, x) * 0.3, hash(x + 4, y)]);
    return this;
  }

  /** A tree, mostly fir. `far` ones are outside the fence and may be as tall as they like. */
  tree(x, y, up, far = false) {
    if(this.garrison&&hash(x,y)<.77){
      const size=(.73+.42*hash(y,x))*(far?1.31:1);
      return this.add(far?'grove':'linden',x,y,up,{size,tall:size*.96});
    }
    if(this.valley){
      const span=x>85&&x<115&&[23,72,110].some(z=>Math.abs(y-z)<8);
      const v=(.72+.48*hash(y+3,x))*(x>=120&&x<129&&y>=49&&y<53?.81:1)*(span?.53:x>52&&x<79&&y>42&&y<52?.53:1);
      return this.add(far?'grove':'linden',x,y,up,{size:v*(far?1.42:1),tall:v*(far?1.28:1),r:x>=124&&x<125&&y>=52&&y<53?.5:hash(x*3.1,y*1.7)});
    }
    const r = hash(x, y), q = hash(y + 9, x + 3), s = far ? 1.05 + q * 0.55 : 0.86 + q * 0.28;
    return this.add(wildKind(x, y), x, y, up, { size: s, tall: s * (0.92 + r * 0.22), r });
  }

  build(group, opts, disposables, skin = surface) {
    const mats = {}, tint = new THREE.Color();
    for (const { geo, kind, at } of this.beds.values()) {
      const big = kind==='linden'||kind === 'fir' || kind === 'birch';
      const broadleaf=kind==='grove'||kind==='linden'||kind==='birch';
      const leafy = kind==='thicket'||broadleaf||kind === 'fir' || kind === 'juniper';
      mats[kind] ||= skin(matte({ side: kind === 'stone' ? THREE.FrontSide : THREE.DoubleSide, ...(leafy ? { map: kind==='thicket'?dogwoodTexture():broadleaf?leaves():sprigTexture(), alphaTest: 0.32, alphaToCoverage: true } : {}) }), { ...opts, veil: big, sway: kind !== 'stone', glint: !this.bare });
      const flags=mats[kind].defines;
      if(kind==='linden'||kind==='grove')flags.LINDEN=1;
      if(flags.LINDEN||kind==='birch'||kind==='thicket')flags.DECIDUOUS=1;
      if(kind==='thicket')flags.DOGWOOD=1;
      if(kind==='fir'||kind==='juniper')flags.PINE=1;
      if(kind==='stone')flags.STONE=1;
      if(kind==='thicket'||kind==='grass'||kind==='juniper')flags.UNDERSTORY=1;
      if(kind==='grass')flags.BLADE=1;
      const m = new THREE.InstancedMesh(geo, mats[kind], at.length);
      at.forEach(([where,v,warm],i)=>{
        m.setMatrixAt(i,where);
        // Each tree keeps its own waxy blue or olive cast throughout a raid.
        if(flags.PINE){
          const hue=warm+(kind==='juniper' ? .24 : 0);
          tint.setRGB(v*(.72+.78*hue),v*(.83+.33*warm),v*(1.27-.57*hue));
        }else tint.setRGB(v*(.81+warm*.43),v,v*(1.13-warm*.46));
        m.setColorAt(i,tint);
      });
      fitPatch(m,kind!=='stone');
      m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false;
      group.add(m); disposables.push({ dispose: () => m.dispose() });
    }
    disposables.push(...Object.values(mats));
  }
}

/**
 * What grows on the open ground: the same plants in the same places every raid. Thick against
 * walls, trees and fences where nobody walks, thin in the open, never on a road or a way in or out.
 */
export function undergrowth(map, wild) {
  const f = map.floors[0], at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  // A player must fit at each shrub root. Decorative offsets near walls
  // and hotel beds can cross into the next cell even on open turf.
  const plant=(kind,x,y,up,options)=>{
    if(f.deck[Math.floor(y)*f.w+Math.floor(x)]===DECK.SOLID&&circleFits(f.walls,x,y,BODY.RADIUS))
      wild.add(kind,x,y,up,options);
  };
  for(const {x,y,r} of map.land?.brush||[]){
    const a=r*6.283,dx=Math.cos(a),dy=Math.sin(a);
    plant('juniper',x,y,0,{size:1.42+.24*r,tall:2.44+.33*r,r});
    plant('thicket',x+.19*dy,y-.19*dx,0,{size:1.71,tall:2.22+.56*r});
    for(const sign of [-1,1]){
      const u=x+sign*.64*dx,v=y+sign*.64*dy;
      plant(sign===1?'juniper':'thicket',u,v,0,{size:1.12,tall:1.62+.31*hash(u,v)});
      wild.add('grass',u+.19*dy,v-.19*dx,0,{size:1.4});
    }
  }
  const clear = [...map.spawns, ...map.extracts, ...map.containers].filter((q) => !q.z);
  const reserved=new Uint8Array(f.w*f.h);
  for(const q of clear){
    for(let j=Math.max(0,Math.floor(q.y)-2);j<=Math.min(f.h-1,Math.floor(q.y)+2);j++)
      for(let i=Math.max(0,Math.floor(q.x)-2);i<=Math.min(f.w-1,Math.floor(q.x)+2);i++)
        if(Math.hypot(q.x-i-.5,q.y-j-.5)<1.8)reserved[j*f.w+i]=1;
  }
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (isSolid(at(x, y)) || surfaceAt(map, x + 0.5, y + 0.5, 0) !== 'snow') continue;
    if (reserved[y*f.w+x]) continue;
    if(map.id==='resort'&&y>=14&&y<=17&&x>62&&x<135){
      // Short dogwood stems and snow-loaded evergreen sprays under the
      // hotel windows. Leave breaks in the planting along the snow line.
      const roll=hash(x+83,y),u=x+.34+.31*hash(y,x),v=y+.42;
      const band=.47+.32*Math.sin(x*1.67)+.21*Math.cos(x*.48-y*.37);
      if(roll<band*(y===17?1.04:y===16?.63:.21)){
        plant('thicket',u,v,0,{size:1.88,tall:.88});
        plant('juniper',u-.26,v+.13,0,{size:1.54,tall:.98});
        if(roll<.32)plant('thicket',u+.35,v-.41,0,{size:1.41,tall:1.21});
        continue;
      }
    }
    const by = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => isSolid(at(x + a, y + b))), tree = by.some(([a, b]) => at(x + a, y + b) === MAT.TREE);
    const thick = Math.sin(x * 0.31 + 2) * Math.cos(y * 0.27 + x * 0.09) * 0.5 + 0.5;       // it grows in patches
    // Group grasses in sheltered hollows and leave scoured patches
    // between them. Alpine slopes are more exposed than the woods.
    const shelter=.5+.5*roll(x*.63+41,y*.71);
    const alpine=map.id==='relay'||map.id==='resort';
    const swale=.5+.5*roll(x*1.54+19,y*1.31-67);
    const cluster=Math.max(.12,Math.min(1.72,3.4*swale-.79));
    const p = by.length ? .42+thick*(tree?.45:.32)
      : (.055+.5*thick)*Math.min(1.55,shelter*(alpine?1.36:1.91))*(alpine?1:cluster);
    const r = hash(x + 211, y + 97);
    if (r > p) continue;
    const [ox, oy] = by[0] || [0, 0], px = x + 0.5 + ox * 0.26 + (hash(x, y + 5) - 0.5) * 0.4, py = y + 0.5 + oy * 0.26 + (hash(x + 5, y) - 0.5) * 0.4, k = hash(x + 61, y + 43);
    const vigour=hash(x+8,y+71);
    const s=alpine?.8+.45*vigour:.52+.54*vigour+.39*swale;
    const height=alpine?s:Math.min(1.28,s*(.68+.56*hash(y+17,x)));
    if(!by.length&&k<.47&&shelter>.61){
      // Fine fans in irregular groups, all below the knee.
      const angle=6.283*hash(y+37,x),u=Math.cos(angle),v=Math.sin(angle);
      wild.add('grass',px,py,0,{size:s,tall:height*.84});
      wild.add('grass',px+u*.32,py+v*.32,0,{size:s*.69,tall:height*.54});
      if(!alpine)wild.add('grass',px-v*.24,py+u*.24,0,{size:s*.55});
    }
    else if (by.length && k < 0.42) plant('juniper', px, py, 0, { size: s, tall: height * 0.85 });
    else if (k < (by.length ? 0.66 : 0.3)) plant('thicket', px, py, 0, { size: s, tall: by.length ? height : height * 0.75 });
    else if (k < 0.92) {
      wild.add('grass', px, py, 0, { size: s, tall:height });
      if (k < 0.8) {
        const angle=hash(y+21,x)*6.283;
        const x2=px+.31*Math.cos(angle),y2=py+.31*Math.sin(angle);
        if(Math.floor(x2)===x&&Math.floor(y2)===y)wild.add('grass',x2,y2,0,{size:s*.79,tall:height*.67});
      }
    } else wild.add('stone', px, py, 0, { size: s * 0.9 });
  }
}

// ---------------------------------------------------------------------------
// Snow with a shape to it
// ---------------------------------------------------------------------------

/** Rolling noise with no corners in it. */
export function roll(x, y) {
  return Math.sin(x * 0.61 + Math.sin(y * 0.37) * 1.7) * 0.5 + Math.sin(y * 0.83 + x * 0.29) * 0.32 + Math.sin(x * 1.9 + y * 1.3) * 0.18;
}

/**
 * Drifts, over every SNOWBANK tile: one continuous mound, however the tiles are laid out. Its
 * skirt runs a little way out over the ground around it, below the ankle, so it has no hem.
 */
export function drifts(map, z, b, colour, wild) {
  const f = map.floors[z], N = 7, REACH = 0.62, tile = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  const bank = (x, y) => tile(x, y) === MAT.SNOWBANK, stops = (x, y) => { const m = tile(x, y); return isSolid(m) && m !== MAT.FENCE && m !== MAT.TREE && m !== MAT.SNOWBANK; };
  const out = (x, y, i, j) => Math.hypot(Math.max(i - x, 0, x - i - 1), Math.max(j - y, 0, y - j - 1));
  /** Metres into the bank, or out of it if negative. A wall it leans on does not count as an edge. */
  const depth = (x, y) => {
    const cx = Math.floor(x), cy = Math.floor(y), inside = bank(cx, cy); let d = inside ? 0.8 : REACH;
    for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) if (inside ? !bank(i, j) && !stops(i, j) : bank(i, j)) d = Math.min(d, out(x, y, i, j));
    return inside ? d : -d;
  };
  const high = (x, y) => {
    const t = Math.min(1, Math.max(0, (depth(x, y) + REACH * (0.64 + roll(x * 2.1, y * 2.1) * 0.34 + .19*roll(x*5.2,y*4.8))) / 1.12));
    const lift=t*t*(3-2*t);
    if(wild?.bare)return lift*(1.01+roll(x*1.4+3,y*1.4)*.32+.13*roll(x*3.7,y*3.9));
    const wind=y+.34*x+.16*roll(x*1.64,y*.93);
    const fold=.066*Math.sin(6.3*wind)+.029*Math.sin(13.2*wind+.78*x);
    return lift*(.86+.23*roll(x*1.16+3,y*.9)+fold+.064*roll(x*3.6,y*4.7));
  };
  const c = rgb(colour);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (stops(x, y)) continue;
    let near = bank(x, y); for (let j = -1; j <= 1 && !near; j++) for (let i = -1; i <= 1; i++) near ||= bank(x + i, y + j);
    if (!near) continue;
    // The old drifts become irregular scree banks down in the foothills.
    // Roots and outcrops use the same height function as the continuous skin.
    if(bank(x,y) && wild?.bare) {
      const quarry=map.id==='quarry'||map.id==='freight';
      for(let n=0;n<10;n++) {
        const q=hash(x*11+n,y), t=hash(y*17+n,x+11);
        const u=x+q*1.47-.235, v=y+t*1.6-.3, h=high(u,v);
        if(n<3 || (quarry && n<6)){
          const a=.13+.27*hash(x+3*n,y+3);
          b.add(OUTCROP[n%3],matrixAt(u,h-.09,v,a*1.25,a*.78,a,q*6.28),
            quarry?['#a86d4a','#684837','#854f34'][n%3]:['#71644b','#6b6d56','#63594b'][n],.47);
        } else if(!quarry || n===9) wild.add('grass',u,v,h-.056,{size:.79+q*.47,tall:.7+t*.38});
      }
    }
    const base = b.p.length / 3, hs = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const px = x + i / N, py = y + j / N, h = high(px, py), e = .14;
      // Dark grit collects at the foot and broken crust catches the light.
      // Sample in world space so adjacent tiles agree at their shared edge.
      const crust = roll(px*3.1 + py*.57, py*4.2);
      const v = (.54+.56*Math.min(1,h)) * (.73+.54*crust);
      hs.push(h);
      vert(b, px, h > 0.004 ? h : -0.02, py, high(px - e, py) - high(px + e, py), e * 2, high(px, py - e) - high(px, py + e), [c[0] * v, c[1] * v, c[2] * (v * 0.9 + 0.1)]);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const q = j * (N + 1) + i; if (hs[q] + hs[q + 1] + hs[q + N + 1] + hs[q + N + 2] < 0.012) continue;
      b.i.push(base + q, base + q + N + 1, base + q + N + 2, base + q, base + q + N + 2, base + q + 1);
    }
  }
}

/** Snow blown up against the foot of a wall. Shallow enough to stand on. */
export function banked(map, b) {
  const f = map.floors[0], c = rgb('#c3d0de');
  const wall = (x, y) => { const m = x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]; return m === MAT.CONCRETE || m === MAT.BRICK || m === MAT.ROCK || m === MAT.SHEET || m === MAT.PLYWOOD; };
  const lies = (x, y) => f.deck[y*f.w+x]!==DECK.NONE && !wall(x, y) && x >= 0 && y >= 0 && x < f.w && y < f.h && surfaceAt(map, x + 0.5, y + 0.5, 0) === 'snow';
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (!lies(x, y)) continue;
    for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
      if (!wall(x + dx, y + dy)) continue;
      const tx = dy ? 1 : 0, ty = dy ? 0 : 1, K = 4, more = (s) => lies(x + tx * s, y + ty * s) && wall(x + dx + tx * s, y + dy + ty * s), base = b.p.length / 3;
      const x0 = dy ? x : dx > 0 ? x + 1 : x, y0 = dx ? y : dy > 0 ? y + 1 : y;
      for (let k = 0; k <= K; k++) {
        const s = k / K, end = Math.min(1, more(-1) || wall(x - tx, y - ty) ? 1 : s * 1.6, more(1) || wall(x + tx, y + ty) ? 1 : (1 - s) * 1.6), wx = x0 + tx * s, wy = y0 + ty * s;
        const h = (0.17 + roll(wx * 1.3, wy * 1.3) * 0.13) * end, w = (0.42 + roll(wy * 1.1 + 7, wx * 0.9) * 0.22) * (0.3 + end * 0.7);
        for (const [q, u, v] of [[0, h, 1], [0.42, h * 0.36, 0.97], [1, -.01, 0.9]]) vert(b, wx - dx * w * q, u, wy - dy * w * q, -dx * (1-q)*.78, 1, -dy * (1-q)*.78, [c[0] * v, c[1] * v, c[2] * v]);
      }
      const flip = dx + dy < 0 ? dy !== 0 : dx !== 0;
      for (let k = 0; k < K; k++) for (let q = 0; q < 2; q++) { const i = base + k * 3 + q, t = [i, i + 1, i + 4, i, i + 4, i + 3]; if (!flip) t.reverse(); b.i.push(...t); }
    }
  }
}
