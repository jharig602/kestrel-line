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
    // The drills map supplies its own deck and drifts. Keep the continuous
    // snow apron underneath the range instead of clipping through its floor.
    if(grounds && z<=-15.5 && x>=-12.5 && x<=(range?54:29))h=Math.min(h,-.12);
    position.setXYZ(n,x,-z,h);
    uv.setXY(n,.5+x/w,.5-z/d);
    n++;
  }
  g.setAttribute('color',new T.BufferAttribute(colours,3));
  g.computeVertexNormals();
  return g;
}

// Ground wear is anchored in world metres, with both fine and broad patches
// under the snow. Scuffs follow the two access paths and the target trolleys.
export function groundWear(material,range,cover){
  material.customProgramCacheKey=()=> 'camp-ground-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.bank={value:cover};
    shader.uniforms.farStop={value:range?53:28};
    shader.vertexShader='varying vec2 site;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsite=vec2(position.x,-position.y);');
    shader.fragmentShader=`varying vec2 site;
      uniform float bank,farStop;
      float grit(vec2 p){
        vec3 a=fract(p.xyx*.1031);
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float drift(vec2 p){
        vec2 a=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grit(a),grit(a+vec2(1.,0.)),f.x),
                   mix(grit(a+vec2(0.,1.)),grit(a+vec2(1.)),f.x),f.y);
      }
      float track(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
    `+shader.fragmentShader.replace('#include <map_fragment>',/* glsl */`
      #include <map_fragment>
      float x=site.x,z=site.y;
      float grain=drift(site*14.3),dirt=drift(site*2.17)*.55+grain*.45;
      float wash=drift(site*.29+vec2(dirt*.48));
      float route=track(x+2.88+.22*sin(z),1.21)*(1.-smoothstep(-8.,-5.8,z))*smoothstep(-29.,-26.,z);
      route=max(route,track(x+14.6+.18*sin(z),1.32)*smoothstep(-18.,-16.,z)*(1.-smoothstep(10.,12.,z)));
      route=max(route,track(z-10.46+.28*sin(x*.64),1.1)*smoothstep(-16.,-14.,x)*(1.-smoothstep(-.85,1.5,x)));
      route=max(route,track(z+16.5,1.1)*smoothstep(-16.,-14.,x)*(1.-smoothstep(-4.,-2.,x)));
      float range=smoothstep(-31.,-29.,z)*(1.-smoothstep(-14.,-12.,z))*smoothstep(.2,2.,x)*(1.-smoothstep(farStop-2.,farStop,x));
      float rail=max(track(x-9.,1.1),max(track(x-24.,1.04),track(x-49.,1.23)));
      float drag=track(abs(z+14.85+.16*sin(.21*x))-.61,.17);
      float wear=max(route,range*(.28*rail+.56*drag));
      float bare=clamp(1.-bank+(wash-.5)*.63+.37*wear,0.,1.);
      vec3 soil=mix(vec3(.088,.073,.056),vec3(.192,.201,.12),wash);
      soil*=.5+dirt;
      diffuseColor.rgb=mix(diffuseColor.rgb*(.83+.37*wash),soil,smoothstep(.08,.86,bare));
      diffuseColor.rgb*=1.-wear*(.38+.47*grain);
      diffuseColor.rgb+=vec3(.09,.105,.12)*max(0.,grain-.66);
    `);
  };
}
