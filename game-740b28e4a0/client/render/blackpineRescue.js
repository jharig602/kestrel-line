// Blackpine's helitack crew base. Cold-formed barrel panels and the smoke
// extractors share a weather pass. The striped fabric is separate hardware.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';

const red='#9c3020',enamel='#c44a31',cream='#e7e2cb',slate='#425158';
const amber='#eb9a3b',silver='#abafb1',sock='#ef5920';
const tube=new THREE.CylinderGeometry(.5,.5,1,16);
const hoop=new THREE.TorusGeometry(.374,.023,6,20);

function hatch({turn,side,trim,beam},u,width,shared){
  const front=!turn&&side>0;
  for(const k of sides){
    // Every entrance shares one jamb with a live, breakable window.
    if(shared(k)){
      const v=u+k*width/2;
      trim(v,.015,.126,.078,2.103,.229,slate);
      trim(v,.082,.244,.061,1.792,.03,cream);
      if(!front)beam([v,1.733,.161],[v,2.142,.796],.063,slate);
      continue;
    }
    const v=u+k*(width/2+.097);
    trim(v,.024,.103,.188,2.213,.216,slate);
    trim(v,.051,.203,.114,1.819,.082,cream);
    trim(v,.064,.244,.121,.382,.051,iron);
    trim(v,1.616,.261,.102,.206,.069,amber);
    if(!front)beam([v,1.677,.242],[v,2.135,.814],.08,slate);
  }
  trim(u,1.941,.149,width+.53,.18,.186,slate);
  if(!front){
    trim(u,2.117,.565,width+.871,.113,1.123,silver);
    trim(u,2.04,1.092,width+.897,.173,.09,red);
    for(let i=-3;i<=3;i++)trim(u+i*.423,2.211,.579,.042,.063,1.077,iron);
  }
}

function siding(map,q,{x,z,w,d,model},h){
  const {facade,panes}=model;
  for(const side of sides)for(const turn of [false,true]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=f,L=turn?d:w;
    const bays=openings(map,q,turn,side);
    for(const [j,{u,width,glass,door}] of bays.entries()){
      if(door)hatch(f,u,width,k=>bays[j+k]?.glass);
      else{
        fill(facade,u,.009,.047,width,.366,.18,'#8c8a7e');
        trim(u,.342,.112,width,.08,.157,zinc);
      }
      if(glass){
        trim(u,.402,.07,width,.307,.129,red);
        trim(u,.693,.13,width,.093,.233,silver);
        trim(u,1.923,.129,width+.346,.108,.222,cream);
        for(const k of sides)if(!bays[j+k]?.door)trim(u+k*(width/2+.065),.734,.132,.127,1.218,.184,cream);
      }
      if(!glass&&!door){
        trim(u,.398,.069,width,1.634,.127,red);
        for(let j=0;j<width*4;j++)trim(u-width/2+(j+.5)/4,.419,.145,.044,1.611,.049,enamel);
        trim(u,1.166,.163,width,.219,.043,cream);
        trim(u,1.444,.158,width,.059,.051,cream);
      }
      fill(facade,u,2.021,.026,width,h-2.021,.146,cream);
      for(let j=0;j<2*width;j++)trim(u-width/2+(j+.5)/2,2.031,.1,.043,h-2.055,.049,silver);
    }
    trim(0,2.009,.117,L+.163,.088,.199,iron);
    trim(0,h-.183,.149,L+.244,.186,.186,red);
    for(const k of sides){
      trim(k*(L/2-.115),.019,.126,.244,h-.064,.179,slate);
      trim(k*(L/2-.095),.209,.206,.121,h-.399,.115,silver);
    }
    if(turn)continue;
    for(const k of sides){
      if(side>0)trim(k*3.274,1.949,.236,.099,.986,.193,slate);
      // High daylight strip flanking the existing district sign.
      const a=k*6.922;
      fill(panes,a,2.168,.154,5.03,.691,.089,'#45616b');
      for(const y of [2.136,2.819])trim(a,y,.199,5.18,.103,.177,slate);
      for(let j=-3;j<=3;j++)trim(a+j*.841,2.177,.209,.062,.684,.109,slate);
    }
  }
}

function barrel(model,x,z,w,d,h,rise){
  const {skin,bits,facade,panes}=model,run=d/2+.465,span=w/2+.318;
  const height=v=>h+rise*(1-(v/run)**2);
  const p=(u,v,t=0)=>[x+u,height(v)+t,z+v];
  const uv=(u,v)=>[Math.max(0,Math.min(3,span-Math.abs(u),run-Math.abs(v))),0];
  // The rolled seams land on the world-space 79 cm pitch of the steel.
  const seam=[-span];
  for(let u=Math.ceil((x-span)/.79)*.79-x;u<span;u+=.79)seam.push(u);
  seam.push(span);
  const rib=i=>i<4||i>=seam.length-5;
  const panel=i=>{
    const base=rib(i)?i===2||i===seam.length-4?[1.82,1.73,1.51]:[2.041,.321,.176]:
      [.867,.986,1.063];
    return base.map(c=>c*(.962+.072*Math.sin(i*11.19)));
  };
  const n=24;
  for(let j=0;j<n;j++){
    const a=(2*j/n-1)*run,b=(2*(j+1)/n-1)*run;
    const pitch=(height(b)-height(a))/(b-a),norm=Math.hypot(1,pitch);
    const normal=[0,1/norm,-pitch/norm];
    for(let i=0;i<seam.length-1;i++){
      const u=seam[i],v=seam[i+1];
      skin.quad(p(u,b),p(v,b),p(v,a),p(u,a),normal,[uv(u,b),uv(v,b),uv(v,a),uv(u,a)],panel(i));
      // Fold each raised seam into the roof material so it accumulates
      // powder with the adjoining panels, including the outer bands.
      if(i>0)for(const k of sides){
        const l=u+(k<0?-.027:0),r=u+(k>0?.027:0);
        const n=Math.hypot(1.8,norm),left=k<0?0:.0486,right=k>0?0:.0486;
        skin.quad(p(l,b,left),p(r,b,right),p(r,a,right),p(l,a,left),
          [k*1.8/n,1/n,-pitch/n],[uv(l,b),uv(r,b),uv(r,a),uv(l,a)],[1.33,1.31,1.26]);
      }
    }
    for(const side of sides){
      const edge=x+side*w/2;
      const y=(height(a)+height(b))/2;
      // End boards terminate below the rolled flashing at *both*
      // corners of each facet, even on the steep final course.
      const first=facade.p.length;
      box(facade,edge,h-.207,z+(a+b)/2,.171,y-h+.201,b-a,cream);
      for(let j=first;j<facade.p.length;j+=3){
        if(facade.p[j+1]>h-.182)facade.p[j+1]=height(facade.p[j+2]-z)-.092;
      }
      slope(bits,edge+side*.093,y-.112,z+(a+b)/2,.498,.249,b-a+.017,pitch,red);
      slope(bits,edge+side*.342,y-.015,z+(a+b)/2,.078,.105,b-a+.01,pitch,cream);
    }
  }
  for(const side of sides){
    const {trim,fill}=wall(model,true,side,x+side*w/2,z);
    for(let j=-4;j<=4;j++){
      const u=j*.918;
      fill(panes,u,h+.186,.102,.883,.923,.119,'#475e69');
      trim(u,h+.184,.176,.041,.932,.061,silver);
      for(const k of sides)trim(u+k*.44,h+.114,.151,.061,1.046,.156,red);
    }
    for(const v of [.121,1.109])trim(0,h+v,.139,8.446,.097,.201,slate);
    box(bits,x,h-.129,z+side*(run-.231),span*2,.14,.523,red);
    box(bits,x,h-.114,z+side*(run+.024),span*2,.12,.111,silver);
  }
  model.steel=true;
  eaveIce(bits,x,z,span,run+.042,h-.091);
}

// Two ridge exhausts with individual louvres and folded metal caps.
function extractor({bits,skin},x,z,h){
  box(bits,x,h-.139,z,2.182,.262,1.697,iron);
  box(bits,x,h+.096,z,1.931,.651,1.344,slate);
  for(const k of sides){
    for(let j=0;j<4;j++){
      box(bits,x,h+.179+j*.127,z+k*.719,1.939,.052,.148,silver);
      box(bits,x+k*.994,h+.179+j*.127,z,.131,.052,1.415,silver);
    }
    for(const t of sides)box(bits,x+k*.982,h+.11,z+t*.706,.127,.652,.14,iron);
    const p=u=>[x+u,h+.896,z],q=u=>[x+u,h+.768,z+k*.901];
    const a=-k*1.164,b=-a;
    skin.quad(q(a),q(b),p(b),p(a),[0,.9901,k*.1407],
      [[.41,0],[.41,0],[1,0],[1,0]],[1.521,1.493,1.267]);
    slope(bits,x,h+.772,z+k*.444,2.311,.078,.905,-k*.142,slate);
  }
}

function windsock({bits},x,z,h){
  const metal=(y,w,t,c)=>bits.add(tube,matrixAt(x,h+y,z,w,t,w),c);
  metal(.024,.71,.132,slate);
  metal(.292,.32,.438,zinc);
  metal(1.861,.103,3.36,cream);
  for(const y of [.636,1.399,2.161,2.924])metal(y,.114,.383,red);
  metal(3.473,.174,.242,iron);
  const at=h+3.337;
  bits.add(hoop,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(x+.574,at,z),silver);
  // Use a curved textile shell with an open throat, narrowing toward the tail.
  const point=(t,a)=>{
    const r=.377-.204*t+.012*t*Math.sin(4*a+t*17);
    return [x+.574+2.964*t,at-.713*t*t+r*Math.cos(a),z+.46*t*t+r*Math.sin(a)];
  };
  for(let i=0;i<4;i++)bits.limb([x,at,z],point(0,i*Math.PI/2),.024,iron);
  for(let i=0;i<15;i++){
    const l=i/15,r=(i+1)/15,colour=new THREE.Color(Math.floor(i/3)%2?cream:sock).toArray();
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,b=(j+1)*Math.PI/8;
      const pts=[point(l,a),point(l,b),point(r,b),point(r,a)];
      const n=pts.slice(0,3).map(p=>new THREE.Vector3(...p));
      const normal=n[1].sub(n[0]).cross(n[2].sub(n[0])).normalize();
      const uv=[[l,j/16],[l,(j+1)/16],[r,(j+1)/16],[r,j/16]];
      bits.quad(...pts,normal.toArray(),uv,colour);
      bits.quad(...pts.reverse(),normal.negate().toArray(),uv.reverse(),colour);
    }
  }
}

export function blackpineRescue(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,h=3.317,rise=2.216;
  siding(map,q,scene,h);
  barrel(model,x,z,w,d,h,rise);
  for(const u of [-.521,4.647])extractor(model,x+u,z,h+rise);
  windsock(model,x-6.039,z,h+rise);
  return model;
}
