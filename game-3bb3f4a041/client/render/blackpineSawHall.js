// Saw Hall. Three north-light bays carry the extraction plant. The building
// is a single open machine hall. Its clerestories do not add a playable floor.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,box,wall,openings,slope,envelope,eaveIce} from './blackpineJoinery.js';

const red=['#974632','#92412f','#873b28','#9d4837','#873722'];
const safety='#d8a343',oxide='#7a4532',cream='#dbc8a7',paint='#464f4f',bare='#a2a49c';
const tube=new THREE.CylinderGeometry(.5,.5,1,12),funnel=new THREE.CylinderGeometry(.5,.128,1,16);
const elbow=new THREE.TorusGeometry(.682,.271,10,15,Math.PI*.5);

function portal({trim,beam,turn,side},u,w){
  // The south threshold already carries Blackpine's eight-metre hall sign.
  const south=!turn&&side>0,up=south?.842:0;
  for(const k of sides){
    const a=u+k*(w/2+.146);
    trim(a,.034,.131,.251,2.192+up,.187,paint);
    trim(a,.042,.225,.182,1.122,.053,safety);
    for(const y of [.17,.521,.865])trim(a,y,.257,.189,.113,.026,iron);
    if(!south)beam([a,1.644,.212],[a,2.084,.857],.098,paint);
    trim(a,2.019+up,.554,.126,.111,1.015,paint);
  }
  trim(u,1.944,.101,w+.538,.194,.213,iron);
  trim(u,2.117+up,.573,w+1.012,.104,1.16,zinc);
  for(let j=-4;j<=4;j++)trim(u+j*.35,2.199+up,.565,.026,.063,1.161,bare);
  trim(u,2.035+up,1.133,w+1.087,.157,.081,safety);
}
function timberWalls(map,q,{model,x,z,w,d},eave){
  const {bits,facade,panes}=model;
  for(const side of sides)for(const turn of [true,false]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=f,L=turn?d:w;
    for(const {u,width,door,glass} of openings(map,q,turn,side)){
      if(door)portal(f,u,width);
      else{
        fill(facade,u,.01,.034,width,.561,.149,'#8c8174');
        trim(u,.534,.092,width,.063,.091,zinc);
      }
      if(glass){
        trim(u,.556,.046,width,.209,.142,red[1]);
        trim(u,.714,.116,width+.316,.081,.317,cream);
        trim(u,1.923,.107,width+.361,.138,.261,cream);
        for(const k of sides)trim(u+k*(width/2+.079),.763,.116,.134,1.187,.149,paint);
      }
      if(glass&&(turn||side<0||Math.abs(u)>4.7)){
        fill(panes,u,2.214,.173,width+.092,.802,.049,'#566877');
        for(const k of sides){
          trim(u+k*.588,2.191,.207,.098,.883,.064,paint);
          trim(u+k*.186,2.214,.213,.045,.801,.051,bare);
        }
        for(const y of [2.138,3.014])trim(u,y,.214,1.315,.09,.145,cream);
      }
      const lo=door||glass?1.923:.592;
      fill(facade,u,lo,.024,width,eave-lo,.131,red[(width+(turn?1:2))%5]);
      for(let j=0;j<width*3;j++){
        const a=u-width/2+(j+.5)/3;
        trim(a,lo,.087,.048,eave-lo,.082,red[j%5]);
      }
    }
    trim(0,eave-.239,.115,L+.231,.224,.191,paint);
    trim(0,eave-.173,.202,L+.278,.041,.082,safety);
    for(const k of sides){
      trim(k*(L/2-.084),.016,.086,.226,eave,.214,paint);
      trim(k*(L/2-.084),.025,.181,.237,.59,.114,iron);
      trim(k*(L/2-.351),.109,.203,.137,eave-.184,.149,zinc);
      for(const y of [.319,1.774,eave-.319])trim(k*(L/2-.351),y,.162,.198,.065,.259,paint);
    }
  }
  for(const k of sides)box(bits,x+k*3.82,1.956,z+d/2+.18,.185,.833,.277,paint);
}

// South-facing slate with a real lap along each course. Exposed edges and
// the same continuous distance mask govern the existing weather shader.
function plane(skin,x,z,span,depth,lo,rise){
  const pitch=rise/depth,norm=Math.hypot(1,pitch),p=(u,v,lip=0)=>[x+u,lo+rise-pitch*v+lip,z+v];
  const uv=(u,v)=>[Math.max(0,Math.min(3,span-Math.abs(u),depth-v)),0];
  for(let a=0;a<depth;){
    const row=Math.floor((z+a+.00001)/.47);
    const b=Math.min(depth,(row+1)*.47-z),lip=.024+.007*Math.sin(row);
    for(let i=0;i<12;i++){
      const l=(i/6-1)*span,r=((i+1)/6-1)*span;
      const f=.97+.062*Math.sin(row*9.41+i*7.19),colour=[1.134*f,.98*f,.936*f];
      skin.quad(p(l,b,lip),p(r,b,lip),p(r,a),p(l,a),[0,1/norm,pitch/norm],
        [uv(l,b),uv(r,b),uv(r,a),uv(l,a)],colour);
      skin.quad(p(l,b),p(r,b),p(r,b,lip),p(l,b,lip),[0,0,1],
        [uv(l,b),uv(r,b),uv(r,b),uv(l,b)],colour);
    }
    a=b;
  }
}
function northLight(model,x,z,span,d,h,rise){
  const {skin,bits,facade,panes}=model;
  plane(skin,x,z,span,d,h,rise);
  const width=(span*2-.382)/24;
  for(let i=0;i<24;i++){
    const a=x+(i-11.5)*width;
    box(panes,a,h+.156,z+.053,width,.761*rise,.064,'#475560');
    box(bits,a-width/2,h+.084,z+.011,.083,rise-.129,.123,paint);
    box(bits,a,h+.124,z+.014,.036,rise-.339,.081,zinc);
  }
  box(bits,x,h+rise*.55,z+.019,span*2,.051,.099,zinc);
  box(bits,x,h-.06,z+.119,span*2,.259,.288,paint);
  box(bits,x,h+rise-.276,z+.075,span*2,.284,.178,paint);
  box(bits,x,h+rise-.014,z+.035,span*2+.19,.081,.302,zinc);
  box(bits,x,h-.084,z+d-.091,span*2,.119,.272,iron);
  for(const side of sides){
    const edge=x+side*(span-.18);
    box(bits,edge,h-.023,z+.061,.235,rise,.184,paint);
    for(let i=0;i<24;i++){
      const y=h+rise*(1-(i+.5)/24);
      box(facade,edge,h-.152,z+(i+.5)*d/24,.154,y-h+.136,d/24+.003,red[i%5]);
    }
    slope(bits,edge,h+rise/2-.054,z+d/2,.417,.166,d+.029,-rise/d,paint);
    slope(bits,edge,h+rise/2+.039,z+d/2,.464,.053,d+.054,-rise/d,zinc);
  }
}

const horizontal=(b,x,h,z,length,r,c)=>{
  const m=new THREE.Matrix4().makeRotationZ(-Math.PI/2).scale(new THREE.Vector3(r,length,r));
  b.add(tube,m.setPosition(x,h,z),c);
};
function extractor(bits,x,h,z,pitch){
  const ring=(a,y,w,t,c)=>bits.add(tube,matrixAt(a,y,z,w,t,w),c);
  slope(bits,x,h+.085,z,2.232,.089,1.94,-pitch,zinc);
  const mid=h+2.213;
  for(const k of sides)for(const j of sides){
    const a=x+k*.76,v=z+j*.648;
    box(bits,a,h-.241,v,.113,2.128,.113,paint);
    bits.limb([a,h+.318,v],[x-k*.76,h+1.588,v],.074,paint);
  }
  ring(x,h+.403,.397,.912,oxide);
  bits.add(funnel,matrixAt(x,h+1.057,z,1.45,1.474,1.45),bare);
  ring(x,mid,1.45,1.097,zinc);
  for(const y of [1.701,2.648])ring(x,h+y,1.553,.104,paint);
  ring(x,h+2.807,.542,.439,iron);
  ring(x,h+3.062,.833,.082,zinc);
  // The dust trunk bends down into each adjoining line. Pipe clips land
  // on their own flashed penetrations, never on the clerestory glazing.
  for(const k of sides){
    const length=k<0?7.6:5.12;
    horizontal(bits,x+k*(length+.486)/2,mid,z,length-.486,.542,bare);
    for(let s=.92;s<length;s+=1.321)horizontal(bits,x+k*s,mid,z,.07,.606,iron);
    const a=x+k*length;
    bits.add(elbow,matrixAt(a,mid-.682,z,1,1,1,k>0?0:Math.PI),zinc);
    const foot=a+k*.682;
    ring(foot,h+.725,.542,1.613,bare);
    ring(foot,h+1.36,.601,.091,paint);
    ring(foot,h+.225,.862,.283,paint);
    slope(bits,foot,h+.092,z,1.239,.081,1.139,-pitch,zinc);
    const prop=x+k*length*.605;
    box(bits,prop,h-.052,z,.121,2.049,.173,paint);
    box(bits,prop,h+1.887,z,.384,.137,.599,iron);
    slope(bits,prop,h+.087,z,.576,.112,.65,-pitch,zinc);
  }
}

export function blackpineSawHall(map,{q}){
  const scene=envelope(q),{x,z,w,d,model}=scene,{bits}=model;
  const span=w/2+.338,run=d/2+.407,h=3.593,rise=1.613,depth=run*2/3;
  timberWalls(map,q,scene,h);
  for(let i=0;i<3;i++)northLight(model,x,z-run+i*depth,span,depth,h,rise);
  for(const k of sides){
    box(bits,x,h-.156,z+k*(run-.189),2*span,.162,.456,paint);
    box(bits,x,h-.121,z+k*(run+.049),2*span,.132,.166,zinc);
    box(bits,x+k*(span-.184),h-.114,z,.411,.121,run*2,paint);
  }
  extractor(bits,x+1.433,h+rise*.472,z+run-depth*.472,rise/depth);
  eaveIce(bits,x,z,span,run+.093,h-.105);
  return model;
}
