import {THREE as T} from './surface.js';

// Use one unbroken snow surface. Concentrate vertices under the boots and
// at the cabin walls. Packed areas under equipment stay at foundation level.
export function approach(w,d,grounds=false,range=0){
  const axis=(edge,spans)=>{
    const points=[-edge];
    for(const [end,n] of spans){
      const a=points.at(-1);
      for(let i=1;i<=n;i++)points.push(a+(end-a)*i/n);
    }
    return points;
  };
  const xs=axis(w/2,[[-15,grounds?100:5],[-11,23],[-3.6,15],[.66,110],[11,23],[15,23],[w/2,grounds?155:5]]);
  const zs=axis(d/2,[[-15,grounds?103:6],[-7,26],[8.76,40],[14.12,133],[d/2,grounds?65:6]]);
  const g=new T.PlaneGeometry(w,d,xs.length-1,zs.length-1);
  const {position,uv}=g.attributes;
  const colours=new Float32Array(3*position.count);
  const bell=x=>Math.exp(-x*x), ease=x=>T.MathUtils.smoothstep(x,0,1);
  let n=0;
  for(const z of zs)for(const x of xs){
    const ridge=Math.abs(x)-12.37+.25*Math.sin(z*1.13+x*.4);
    const ripples=.021*Math.sin(x*5+z*2)+.018*Math.cos(4*z-3*x)+.009*Math.cos(7*x+9*z);
    const side=bell(ridge/1.19)*(.41+.13*Math.sin(z*1.74+x)+.081*Math.cos(2*z+x*1.14));
    const back=bell((z+15.73-.21*Math.sin(2*x))/.97)*(.29+.103*Math.cos(x*2.12));
    const edge=ease((Math.abs(x)-11.68)*1.9)+ease((-z-15.13)*2);
    const course=grounds && x> -8 && z< -5.2 && z> -32.2;
    const trail=grounds && (x< -12.3 && x> -17 && z> -19 && z<13 || z>9 && z<13 && x>=-16 && x<2 || z< -14.6 && z> -18.4 && x< -4 && x> -16);
    const drift=course||trail ? ripples*.23 : side+back+edge*ripples;
    const powder=ease((z-9.32)*1.3);
    let h=drift+powder*(.065+.033*Math.cos(x*1.32+z)+ripples);
    let pack=0;
    if(z>8.7 && x<.65 && x>-3.55){
      const t=z-9.13, path=-.17-.43*t+.16*Math.sin(t*1.6);
      const wear=bell((x-path)/.42);
      h=h*(1-.9*wear)-.016*wear;
      pack=.105*wear;
      const j=Math.round(t/.401),s=j%2?1:-1;
      const p=x-path-.109*s, q=t-j*.401;
      const a=(p*.94+q*.09*s),b=q-.36*p;
      const toe=Math.hypot(a/.067,(b+.058)/.106);
      const heel=Math.hypot(a/.056,(b-.097)/.059);
      const dist=Math.min(toe,heel);
      const print=1-ease((dist-.7)/.54);
      h+=.014*bell((dist-1.32)/.31)-.048*print;
      pack+=print*(.32+.16*Math.cos(131*b));
    }
    // A worn apron between the snowbanks picks up grit and slush.
    const strip=ease((x+4.24)*2)*ease((11.53-x)*2)*ease((z+14.62)*3)*ease((-7.77-z)*3);
    // The maintenance sled follows the side fence. Stamp compacted tracks
    // and paths into the snow mesh so they stay put as the camera pans.
    if(grounds){
      const end=range?53:28;
      const lane=ease((x-.5)/2)*ease((end-x)/2);
      // Snow thrown up along both outside banks by the range plough.
      const north=bell((z+33+.35*Math.sin(.68*x))/1.48)*ease(x+8);
      const south=bell((z+10.14+.31*Math.cos(.73*x))/1.17)*ease((x-8)/5);
      h+=(north+south)*ease(end+3-x)*(.86+.17*Math.cos(1.57*x)+ripples*3.8);
      const apron=bell((x+3.2)/2.7)*ease(z+28)*ease(-z-13);
      const trailWear=bell((x+14.7+.3*Math.sin(z*.56))/1.1)*ease(11.4-z)*ease(z+17);
      pack+=.18*apron+.27*trailWear;
      h-=.022*(apron+trailWear);

      const runner=Math.abs(z+14.7+.16*Math.sin(x*.24));
      const tread=bell((runner-.66)/.13)*lane;
      const aisle=bell((x+3+.18*Math.cos(z*.72))/1.08)*ease(-z-6)*ease(z+29);
      pack+=.22*tread+.14*aisle;
      h-=.031*tread+.016*aisle;
    }
    const c=1-(trail?.22:course?.13:0)+drift*.39-pack-strip*(.24+.088*Math.cos(z*4+x*.34)+ripples*2.6);
    const cut=grounds?Math.max(0,pack*.64):0;
    colours.set([c+cut*.19,c-cut*.08,c-cut*.35],3*n);
    position.setXYZ(n,x,-z,h);
    uv.setXY(n,.5+x/w,.5-z/d);
    n++;
  }
  g.setAttribute('color',new T.BufferAttribute(colours,3));
  g.computeVertexNormals();
  return g;
}
