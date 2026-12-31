import {MAT,isOpaque} from '../../shared/sim/materials.js';
import {DECK} from '../../shared/sim/deck.js';
import {indoors} from '../../shared/world/floors.js';
import {fixtures} from '../../shared/world/controls.js';

// The room's use determines the finish. Keep modelled hotel carpets,
// public stair landings and shared footstep surfaces intact.
const trades={machine:1,rack:2,desk:3,screen:4,ward:4,pool:4,bunk:5,meal:5,pew:5,ski:2,plant:2};
const axes=[[1,0],[0,1],[-1,0],[0,-1]];

// R is still the original material. G and B hold the nearest two clear
// paths to exterior openings, A a local finish. One texture read as before.
export function roomData(map,z,base) {
  const m=map.baseMap||map, f=m.floors[z], {w,h,walls:{cells}}=f;
  const data=new Uint8Array(base.length*4);
  for(let i=0;i<base.length;i++)data[i*4]=base[i];
  const rooms=m.zones.filter(q=>(q.z||0)===z&&q.surface&&!q.openAir);
  const daylight=m.light!=='dark'&&!f.basement;
  const shutters=new Map(), doors=[];
  if(daylight)for(const d of fixtures(m).doors)if(d.z===z){
    const shutter={...d,closed:!!map.changed?.has(d.id)};
    doors.push(shutter);
    for(const i of d.gap)shutters.set(i,shutter);
  }
  const openings=[];
  for(const q of rooms){
    const style=trades[q.furnish]||0;
    const batch=(q.x0*3+q.y0*7+z)%4;
    if(style)for(let y=q.y0;y<=q.y1;y++)for(let x=q.x0;x<=q.x1;x++){
      const i=y*w+x;
      if(indoors(f,x,y,w)&&base[i]<12)data[4*i+3]=style+8*batch;
    }
    if(!daylight)continue;
    for(const [side,[dx,dy]] of axes.entries()){
      const edge=dx?dx>0?q.x0:q.x1:dy>0?q.y0:q.y1;
      for(let t=(dx?q.y0:q.x0)+1;t<(dx?q.y1:q.x1);t++){
        const x=dx?edge:t,y=dx?t:edge,i=y*w+x;
        const door=cells[i]===MAT.OPEN;
        if(!door&&cells[i]!==MAT.GLASS)continue;
        if(indoors(f,x-dx,y-dy,w)||isOpaque(cells[i-dx-dy*w]))continue;
        openings.push({x,y,dx,dy,side,door,shutter:shutters.get(i)});
      }
    }
  }
  // A byte stores door/window, inward normal, depth (1..6) and lateral
  // offset (-2..2). Trace once at load, not in the fragment shader.
  const rank=code=>{
    if(!code)return Infinity;
    const a=(code-1)%30;
    return (1+Math.floor(a/5))**2+(a%5-2)**2;
  };
  const oldCodes=new Uint16Array(17*17);
  function trace(x0,y0,x1,y1,refresh=false){
    let n=0;
    if(refresh)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const p=(y*w+x)*4;
      oldCodes[n++]=data[p+1]*256+data[p+2];
      data[p+1]=data[p+2]=0;
    }
    for(const {x,y,dx,dy,side,door,shutter} of openings){
      if(shutter?.closed||x<x0-6||x>x1+6||y<y0-6||y>y1+6)continue;
      for(let d=1;d<=6;d++)for(let s=-2;s<=2;s++){
        const u=x+dx*d-dy*s,v=y+dy*d+dx*s,i=v*w+u;
        if(u<x0||u>x1||v<y0||v>y1||f.deck[i]!==DECK.SOLID||!indoors(f,u,v,w))continue;
        let clear=true;
        for(let j=1;j<=d;j++){
          const a=Math.round(s*j/d),k=(y+dy*j+dx*a)*w+x+dx*j-dy*a;
          if(isOpaque(cells[k])||cells[k]===MAT.GLASS||shutters.get(k)?.closed){clear=false;break;}
        }
        if(!clear)continue;
        const p=i*4+1,code=1+(door?120:0)+side*30+(d-1)*5+s+2;
        if(code===data[p]||code===data[p+1])continue;
        if(rank(code)<rank(data[p])){data[p+1]=data[p];data[p]=code;}
        else if(rank(code)<rank(data[p+1]))data[p+1]=code;
      }
    }
    n=0;
    if(refresh)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const p=(y*w+x)*4;
      if(oldCodes[n++]!==data[p+1]*256+data[p+2])return true;
    }
    return false;
  }
  // The initial atlas is empty. On a shutter change retrace only the
  // reached rectangle, including overlapping light from other openings.
  if(openings.length)trace(0,0,w-1,h-1);
  function update(changed){
    let dirty=false;
    for(const d of doors)if(d.closed!==!!changed?.has(d.id)){
      d.closed=!d.closed;
      const x=Math.floor(d.x),y=Math.floor(d.y);
      if(trace(Math.max(0,x-8),Math.max(0,y-8),Math.min(w-1,x+8),Math.min(h-1,y+8),true))
        dirty=true;
    }
    return dirty;
  }
  return {data,update};
}

// Only raise dark paint on static equipment. Top rails catch more than
// recessed undersides. The material still needs a real light source.
export function equipmentPaint(props,begin){
  for(let j=begin;j<props.c.length;j+=3){
    const l=.21*props.c[j]+.72*props.c[j+1]+.07*props.c[j+2];
    const fade=Math.max(0,1-l/.21);
    const lift=fade*fade*(.025+.023*props.n[j+1]);
    props.c[j]+=lift*.89;props.c[j+1]+=lift;props.c[j+2]+=lift*1.06;
  }
}

export const roomProjection=/* glsl */`
vec3 roomCode=vec3(0.);
vec2 aperture(float code,vec3 sun){
  if(code<.5)return vec2(0.);
  float door=step(120.5,code);
  float id=code-1.-120.*door;
  float side=floor(id/30.);
  vec2 inward=side<.5?vec2(1.,0.):side<1.5?vec2(0.,1.):side<2.5?vec2(-1.,0.):vec2(0.,-1.);
  vec2 across=vec2(-inward.y,inward.x);
  vec2 cell=fract(vW.xz)-.5;
  float depth=1.+floor(mod(id,30.)/5.)+dot(cell,inward);
  float offset=mod(id,5.)-2.+dot(cell,across);
  float reach=(1.-smoothstep(3.,6.5,depth))*(1.-smoothstep(1.55,2.5,abs(offset)));
  float bounce=reach/(1.+.19*depth*depth+.64*offset*offset);
  // Intersect the reverse solar ray with the opening. Project the sill,
  // header and a horizontal sash, softening their edges with distance.
  float face=dot(-sun.xz,inward);
  float t=depth/max(.08,face), h=t*sun.y;
  float pen=.06+.038*depth;
  float x=abs(offset+t*dot(sun.xz,across));
  float beam=smoothstep(.05,.32,face)*(1.-smoothstep(.48-pen,.48+pen,x));
  beam*=1.-smoothstep(1.8-pen,1.8+pen,h);
  beam*=mix(smoothstep(.8-pen,.8+pen,h)*(.42+.58*smoothstep(.0,pen,abs(h-1.34))),1.,door);
  return vec2(bounce*(.76+.24*door),beam*reach);
}
`;

export const roomSun=/* glsl */`
#if defined(GROUND) && COUNTRY == 0 && NUM_DIR_LIGHTS > 0
  if(roomCode.x>.5 && uNight<1. && seen.g>0.){
    vec3 sunRay=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
    vec2 inlet=aperture(roomCode.x,sunRay)+aperture(roomCode.y,sunRay);
    float day=(1.-uNight)*lamp.a*seen.g*sky;
    float pack=max(uYear.z,uSettled.y);
    vec3 bounce=mix(vec3(.32,.41,.53),vec3(.56,.71,.91),pack);
    vec3 shaft=mix(vec3(1.46,.78,.39),vec3(1.48,1.35,1.1),smoothstep(.12,.64,sunRay.y));
    outgoingLight+=diffuseColor.rgb*day*(bounce*min(1.25,inlet.x)*(.76+.24*uSky.x)
      +shaft*min(1.,inlet.y)*(1.-smoothstep(.08,.94,uSky.x)));
  }
#endif
`;

export const roomFloor=/* glsl */`
#if defined(GROUND) && COUNTRY == 0
  if(roomCode.z>0. && roomCode.z<32. && base>=2. && base<=4.){
    float style=mod(roomCode.z,8.), batch=floor(roomCode.z/8.);
    float plain=1.-marks.a;
    if(base==4.){
      // Broad plates in the workshops, narrower painted service runs
      // elsewhere. Suppress the repeated white glint on the stamp.
      vec2 p=(batch<2.?vW.xz:vW.zx)+batch*1.37;
      vec2 joint=abs(fract(p/(style==1.?vec2(3.,1.5):vec2(2.,1.)))-.5);
      float seam=smoothstep(.474,.5,max(joint.x,joint.y));
      vec3 enamel=style==1.?mix(vec3(.117,.132,.131),vec3(.161,.129,.103),batch/3.)
        :style==4.?vec3(.122,.166,.169):vec3(.141,.151,.152);
      vec3 plate=enamel*(.68+.41*big+.23*mid+.18*scuff)*(1.-.31*seam);
      a.rgb=mix(a.rgb,plate,.69*plain);
      kRough=mix(kRough,.78-.19*polish,.78*plain);
      kSlope*=1.-.63*plain;
      kPool*=.27;
    }else{
      vec3 stain=style==5.?vec3(1.13,.98,.86):style==4.?vec3(.78,1.04,1.15):
        style==3.?vec3(1.07,1.05,.98):vec3(.84,.93,1.04);
      a.rgb*=mix(vec3(1.),stain*(.91+.06*batch),plain);
      kRough=mix(kRough,style==2.?.83:style==4.?.43:.61,.46*plain);
    }
  }
#endif
`;
