// Additional geometry only for close inspections. The roots use the
// same skull surface as the face and follow the same head joint.
import { makeRng } from '../../shared/core/rng.js';
import { THREE as T } from './surface.js';

const tau=Math.PI*2;
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const tint=(dye,v)=>new T.Color(dye).multiplyScalar(v);

export function crop(fabric,scalp,hair,face){
  const rng=makeRng(face^0xa7c9),{range}=rng;
  const part=(face&1)?1:-1;
  const phase=range(0,tau),style=(face>>>3)%3;
  const volume=[.016,.009,.020][style],sweep=[1.03,.32,1.38][style];
  // Start above the forehead, curve back around the temple and
  // feather the nape. Lift the front and sweep back towards the crown.
  function shell(angle,t,offset){
    const front=Math.cos(angle),s=Math.sin(angle);
    const peak=smooth(.24,.94,front),side=smooth(-.88,.12,front);
    const temple=Math.exp(-(((front-.69)/.17)**2));
    const hairline=1.512+.075*side+.041*peak+.010*temple
      +.0035*Math.sin(5*angle+phase)+.0018*Math.sin(angle*13);
    const arc=Math.sin(1.564*t),a=angle+part*sweep*t*(.64+.36*peak)+.07*Math.sin(t*5)*s;
    const y=hairline+(1.6839-hairline)*arc;
    const [x,h,z]=scalp(y,a);
    const lift=smooth(0,.35,t);
    const crown=.6+.4*Math.sin(3*angle+phase+4*t);
    const depth=offset+(.002+.002*side+volume*(.56*peak+.29*crown+.15)*Math.sin(2.7*t))*lift;
    const rise=volume*lift*((.52+.33*peak)*Math.sin(2.15*t)+.24*crown);
    const radial=Math.cos(t*1.55);
    // Blend to a common crown before the angular samples converge.
    const blend=smooth(.54,.99,t);
    const summit=1.689+volume*.96;
    const rounded=summit-.098*(1-t)**2;
    const full=h+depth*arc+rise;
    return [x+depth*Math.cos(a)*radial-.005*arc,
      full*(1-blend)+rounded*blend,
      z+depth*Math.sin(a)*radial+part*.008*arc];
  }
  const base=span(18,t=>span(84,u=>shell(u*tau,t,-.0013)));
  const crown=base.at(-1);
  const highest=Math.max(...crown.map(p=>p[1]));
  base.push(crown.map(([x,,z])=>[x*.02-.004,highest-.0002,z*.02+part*.0077]));
  fabric(base,tint(hair,.39),2.4);
  // Each tapered lock follows one guide curve. The finer outer strands
  // break the silhouette and carry highlights across adjoining locks.
  for(let i=0;i<148;i++){
    const a=tau*(i+rng.next())/148,drift=range(-.14,.14);
    const start=range(-.03,.071),length=range(.63,.963);
    const raised=range(.0013,.0058),width=range(.026,.061);
    const shift=range(0,tau),shade=range(.46,1.04);
    const guide=(t,u,level)=>{
      const v=Math.max(0,Math.min(.998,start+t*length));
      const bend=.5-.5*Math.cos(t*6.28);
      const wave=(style===1 ? .045 : .038)*Math.sin(t*(style===1 ? 21 : 8)+shift)*bend;
      const theta=a+u+drift*bend+wave;
      const [x,y,z]=shell(theta,v,level-.004*(1-smooth(0,.12,t))-.004*smooth(.75,1,t));
      // Stray tips along the part lift only a few millimetres.
      const fly=Math.sin(t*Math.PI)*level;
      return [x+fly*Math.cos(a),y+fly*(.76+.46*Math.sin(t*9+shift)),z+fly*Math.sin(a)];
    };
    const lock=span(8,t=>span(3,u=>{
      const w=width*(.24+.76*Math.sin(Math.PI*t)**.55);
      return guide(t,(u*2-1)*w,raised*Math.sin(Math.PI*u)-.0012);
    }));
    fabric(lock,tint(hair,shade),2.4,false);
    for(let j=0;j<3;j++){
      const bias=range(-.52,.52),w=range(.0023,.0051),end=range(.42,.98);
      const wind=range(-.045,.045),height=range(.0001,.0026);
      const strand=span(6,t=>[0,1].map(edge=>{
        const v=t*end, taper=.12+.88*Math.sin(Math.PI*t)**.7;
        const u=width*bias+wind*v*v+w*(edge-.5)*taper;
        return guide(v,u,(raised+height)*taper-.0007);
      }));
      fabric(strand,tint(hair,shade*range(.68,1.63)),2.4,false);
    }
  }
}

// A feathered boundary blends the underlying skin into the shorter
// hairs. Sample it both for vertex colour and individual whisker roots.
export function beardDensity(y,z,seed){
  const d=Math.abs(z);
  const edge=1.519-.026*Math.sin(40*d)+.017*smooth(.055,.078,d)
    +.003*Math.sin(z*209+seed%11)+.002*Math.sin(461*z);
  const jaw=1-smooth(edge-.013,edge+.006,y);
  const lips=1-(1-smooth(.02,.033,d))*(1-smooth(.007,.014,Math.abs(y-1.492)));
  const moustache=smooth(1.494,1.502,y)*(1-smooth(1.506,1.519,y))*(1-smooth(.016,.033,d));
  return Math.max(jaw*lips,moustache*(.68+.32*smooth(.001,.007,d)));
}

export function beardStrands(fabric,scalp,hair,seed,density){
  if(density<.2)return;
  const rng=makeRng(seed^0x638c9d),{range}=rng;
  for(let i=0;i<Math.round(1490*density);i++){
    const lip=i%5===0;
    const y=lip ? range(1.502,1.514) : range(1.441,1.547);
    const theta=(lip ? .37 : 1.53)*range(-1,1);
    const [x,,z]=scalp(y,theta);
    if(x<.008||!rng.chance(beardDensity(y,z,seed)))continue;
    const droop=lip ? Math.min(.006,y-1.499) : .003+.008*density;
    const len=range(.46,.99)*droop;
    const width=range(.0016,.0054);
    const turn=range(-.042,.042)+(lip ? .073 : .038)*Math.sign(theta);
    const lift=range(.0007,.0037)*density;
    const strand=span(2,t=>[1,-1].map(side=>{
      const a=theta+turn*t+width*side*(1-.89*t);
      const h=y-t*len;
      const [x,,z]=scalp(h,a);
      const depth=t===0 ? -.0004 : .00053+lift*(1.25-t);
      return [x+Math.cos(a)*depth,h,z+Math.sin(a)*depth];
    }));
    fabric(strand,tint(hair,range(.42,1.44)),2.4,false);
  }
}
