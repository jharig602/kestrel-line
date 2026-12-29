// Cordon Café on Bakery Row. The two pastry cases fill solid wall bays.
// The glazing on either return is still owned by the live street grid.
import {THREE,matrixAt} from './surface.js';
import {sides,iron,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';

const cherry='#8d241b',oak='#6f3d20',cream='#f4deb4',gold='#c79951',brass='#996431';
const enamel='#286561',pine='#144a4a',porcelain='#b4ccc2',glass='#293f49';
const sand='#c09b78',slate='#424b5e',zinc='#889297',umber='#713329';
const drum=new THREE.CylinderGeometry(.5,.5,1,14);
const berry=new THREE.SphereGeometry(.5,7,5);
const rgb=c=>new THREE.Color(c).toArray();

// Each cake has its own pedestal, turned band, icing and fruit.
function pastry(bits,x,y,z,size,dark){
  const ring=(h,d,t,c)=>bits.add(drum,matrixAt(x,y+h*size,z,d*size,t*size,d*size),c);
  ring(.013,1.142,.032,cream);
  ring(.084,.217,.131,gold);
  ring(.154,1.066,.051,porcelain);
  ring(.367,.838,.392,dark?'#793923':'#da9a55');
  ring(.389,.846,.055,cream);
  ring(.551,.888,.078,dark?'#492a1a':'#fceaca');
  for(let i=0;i<6;i++){
    const a=Math.PI*i/3;
    bits.add(berry,matrixAt(x+.304*size*Math.cos(a),y+.625*size,z+.304*size*Math.sin(a),
      .129*size,.15*size,.129*size),i%2?'#ca3025':cream);
  }
}

function casework({bits,panes},x,z,right){
  const put=(u,y,f,w,t,d,c)=>box(bits,x+u,y,z+f,w,t,d,c);
  put(0,.038,.117,1.976,1.977,.198,pine);
  for(const k of sides){
    put(k*.413,.119,.218,.774,.498,.066,gold);
    put(k*.413,.137,.259,.72,.446,.033,enamel);
    put(k*.86,.169,.262,.122,1.694,.137,gold);
    put(k*.849,.374,.296,.073,1.357,.153,oak);
    for(const h of [.281,1.746])put(k*.857,h,.272,.174,.121,.19,cream);
  }
  box(panes,x,.678,z+.237,1.657,1.329,.074,glass);
  put(0,.623,.383,1.954,.091,.617,cream);
  put(0,.696,.656,1.982,.042,.085,brass);
  put(0,1.289,.381,1.807,.061,.511,oak);
  put(0,1.321,.615,1.782,.052,.089,gold);
  put(0,1.81,.366,1.944,.118,.359,pine);
  put(0,1.918,.399,1.978,.046,.361,gold);
  for(const k of sides){
    pastry(bits,x+k*.381,.715,z+.46,right?.434:.542,k>0);
    // Stagger two shelves of eclairs and brioche.
    for(const i of [-1,0,1]){
      const u=x+k*.378+i*.218;
      bits.add(berry,matrixAt(u,1.464,z+.426,.199,.174,.323),right?'#b6763a':'#d58b3a');
      bits.add(berry,matrixAt(u,1.503,z+.434,.183,.105,.281),right?'#784325':'#f1b561');
    }
  }
}

function canopy(model,x,z){
  const {bits,panes}=model;
  const arc=t=>[2.743-.541*t*t,z+.28+1.159*t];
  for(let j=0;j<8;j++){
    const [a,b]=arc(j/8),[c,d]=arc((j+1)/8);
    const rise=(c-a)/(d-b),y=(a+c)/2,v=(b+d)/2;
    for(let k=-3;k<3;k++)slope(panes,x+(k+.5)*.596,y,v,.593,.046,d-b+.006,rise,glass);
    for(let k=-3;k<=3;k++)slope(bits,x+k*.596,y+.023,v,.059,.097,d-b+.011,rise,brass);
  }
  box(bits,x,2.099,z+1.437,3.736,.134,.127,enamel);
  box(bits,x,2.108,z+1.491,3.744,.041,.036,gold);
  for(const k of sides){
    const u=x+1.662*k;
    bits.limb([u,2.076,z+.137],[u,2.146,z+1.393],.066,iron);
    bits.limb([u,2.739,z+.147],[u,2.136,z+1.319],.038,brass);
    for(let i=0;i<9;i++){
      const p=t=>[u,2.388-.222*Math.sin(t*Math.PI),z+.463+.593*t];
      bits.limb(p(i/9),p((i+1)/9),.036,gold);
    }
  }
  depositGrid(model,21,12,false,(u,v)=>{
    const [y,b]=arc(v);
    return {base:[x+3.589*(u-.5),y-.044,b],depth:(.176+.031*Math.sin(u*37.7))*(1-v**3)};
  });
}

function masonry(map,q,{model,x,z,w,d},h){
  const {facade,bits}=model;
  for(const turn of [false,true])for(const side of sides){
    const {trim,fill}=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const L=turn?d:w,front=side>0&&!turn,bays=openings(map,q,turn,side);
    for(const [i,{u,width,glass,door}] of bays.entries()){
      if(door){
        for(const k of sides){
          const a=u+k*(width/2+.063);
          trim(a,.012,.094,.117,2.043,.177,pine);
          trim(a,.208,.174,.081,1.674,.077,gold);
          trim(a,.025,.166,.133,.213,.117,oak);
        }
        trim(u,1.926,.136,width+.363,.163,.246,enamel);
        continue;
      }
      if(glass){
        fill(facade,u,.012,.021,width,.685,.127,pine);
        trim(u,.058,.108,width,.541,.113,enamel);
        trim(u,.086,.156,width-.221,.492,.059,gold);
        trim(u,.132,.185,width-.311,.405,.037,pine);
        trim(u,.652,.14,width,.105,.305,cream);
        trim(u,1.804,.122,width,.132,.156,pine);
        for(const k of sides)trim(u+k*(width/2+.01),.726,.126,.076,1.166,.189,brass);
      }else if(front&&width===2)casework(model,x+u,z+d/2,u>0);
      else{
        fill(facade,u,.013,.028,width,1.921,.11,sand);
        trim(u,.019,.097,width,.283,.127,pine);
        trim(u,.293,.131,width,.083,.113,porcelain);
        for(let j=0;j<7;j++)trim(u,.39+j*.218,.103,width,.201,.063,cream);
      }
    }
    fill(facade,0,1.918,-.047,L,h-1.918,.157,sand);
    trim(0,1.947,.079,L+.164,.186,.212,enamel);
    trim(0,2.116,.119,L+.217,.072,.199,gold);
    trim(0,h-.396,.148,L+.362,.183,.212,pine);
    trim(0,h-.233,.167,L+.463,.084,.281,cream);
    trim(0,h-.134,.239,L+.638,.122,.278,enamel);
    for(let j=-8;j<=8;j++)trim(j*.572,h-.54,.106,.122,.165,.225,oak);
    for(const k of sides){
      trim(k*(L/2-.144),1.92,.103,.261,h-2.121,.199,pine);
      trim(k*(L/2-.143),2.052,.228,.082,h-2.493,.103,gold);
    }
    if(!front)continue;
    // Enamel menu plaque between the west casement and the entry.
    trim(-.55,.586,.174,.686,1.188,.121,oak);
    trim(-.55,.64,.238,.607,1.079,.054,'#253737');
    for(let i=0;i<7;i++)trim(-.542,.832+i*.116,.271,i===6?.359:.453,.016,.014,cream);
    trim(0,2.784,.223,7.566,.937,.327,gold);
    for(const k of sides){
      trim(k*4.046,2.434,.177,.331,1.356,.194,enamel);
      trim(k*4.046,2.561,.272,.146,1.066,.082,cream);
    }
  }
  model.sign=['BAKERY',x,2.872,z+d/2+.435,.73*w,.75,'#9a261c'];
  canopy(model,x+1,z+d/2);
}

// Raised roof over the street. A zinc skin wraps the upper break and a
// separate flashing runs around the arched dormer cheeks.
function mansard({model,x,z,w,d},h){
  const {bits,skin}=model,span=w/2+.419,run=d/2+.458,bend=1.672;
  model.steel=true;
  const at=v=>h+Math.min(bend,v)*1.419+Math.max(0,v-bend)*.174;
  for(const turn of [false,true])for(const k of sides){
    const origin=(turn?x:z)+k*(turn?span:run),sign=turn?-k:k;
    const length=turn?run:span,end=turn?span:run;
    const p=(u,v,y=0)=>turn?[origin-k*v,at(v)+y,z+u]:[x+u,at(v)+y,origin-k*v];
    // Two independent square hips would cross on a rectangular footprint.
    // Use the same horizontal run for every plane.
    const depth=Math.min(span,run);
    for(const [a,b] of [[0,bend],[bend,depth]]){
      const pitch=(at(b)-at(a))/(b-a),s=Math.hypot(1,pitch);
      for(let i=0;i<16;i++){
        const l=(i/8-1)*sign,r=((i+1)/8-1)*sign;
        const pt=(u,v)=>p(u*(length-v),v);
        const uv=(u,v)=>[Math.min(2.762,v,(length-v)*(1-Math.abs(u))),turn?1:0];
        const tint=rgb(a?i%3?'#5b6877':'#687789':i%3?'#43536c':'#465e74');
        skin.quad(pt(l,a),pt(r,a),pt(r,b),pt(l,b),
          [turn?k*pitch/s:0,1/s,turn?0:k*pitch/s],[uv(l,a),uv(r,a),uv(r,b),uv(l,b)],tint);
        if(length===b)skin.i.length-=3;
      }
      for(let j=-7;j<=7;j++){
        const half=j*.674;
        const endRun=Math.min(b,length-Math.abs(half));
        if(endRun>a+.041)bits.limb(p(half,a,.018),p(half,endRun,.018),.051,zinc);
      }
    }
    bits.limb(p(bend-length,bend),p(length-bend,bend),.136,brass);
    const {trim}=wall(model,turn,k,x+(turn?k*w/2:0),z+(turn?0:k*d/2));
    trim(0,h-.171,.231,2*length,.161,.563,slate);
    trim(0,h-.128,end-(turn?w:d)/2,2*length+.112,.124,.141,zinc);
    for(const [a,b] of [[0,bend],[bend,depth-.014]])depositGrid(model,23,10,false,(u,t)=>{
      const v=a+(b-a)*t;
      const c=(1-2*u)*sign*(length-v);
      const snow=(a?.235:.106)+.03*Math.cos(7*c+v)+.014*Math.sin(4*c-v);
      return {base:p(c,v,-.043),depth:snow*(a?1:.34+.66*t)};
    });
  }
  for(const k of sides)for(const t of sides){
    const p=v=>[x+k*(span-v),at(v)+.035,z+t*(run-v)];
    bits.limb(p(0),p(bend),.112,slate);
    bits.limb(p(bend),p(Math.min(span,run)),.089,zinc);
  }
  eaveIce(bits,x,z,span,run+.031,h-.121);
  return at;
}

function dormer(model,x,z,y){
  const {bits,panes}=model;
  box(bits,x,y,z-.504,1.568,1.24,1.221,cream);
  box(panes,x,y+.118,z+.131,1.281,1.082,.098,glass);
  box(bits,x,y+.024,z+.061,1.832,.097,.515,zinc);
  for(const i of [-1,0,1])box(bits,x+i*.652,y+.104,z+.206,.082,1.103,.098,enamel);
  box(bits,x,y+.822,z+.212,1.321,.056,.094,enamel);
  const p=t=>[x+.803*Math.cos(t),y+1.197+.474*Math.sin(t),z+.176];
  const edge=(t,r)=>[x+.853*Math.cos(t),y+1.187+.52*Math.sin(t),z+r];
  for(let i=0;i<15;i++){
    const a=i*Math.PI/15,b=(i+1)*Math.PI/15;
    bits.limb(p(a),p(b),.102,cream);
    const wedge=[x,y+1.177,z+.133];
    bits.quad(p(a),p(b),wedge,wedge,[0,0,1],[[0,0],[1,0],[1,1],[0,1]],rgb(pine));
    bits.i.length-=3;
    const n=new THREE.Vector3(.52*Math.cos((a+b)/2),.853*Math.sin((a+b)/2),0).normalize();
    bits.quad(edge(a,.264),edge(a,-1.359),edge(b,-1.359),edge(b,.264),n.toArray(),
      [[0,0],[1,0],[1,1],[0,1]],rgb(enamel));
    bits.limb(edge(a,.264),edge(b,.264),.051,brass);
  }
  depositGrid(model,14,8,false,(u,v)=>{
    const a=Math.PI*(1-u);
    return {base:edge(a,v*1.618-1.36).map((n,i)=>i===1?n-.033:n),depth:.181*Math.sin(a)**2};
  });
}

function stack(model,x,z,h){
  const {bits}=model;
  box(bits,x,h-.17,z,1.81,.304,1.231,slate);
  box(bits,x,h-.11,z,1.458,1.373,.853,stone);
  for(const k of sides)for(let j=0;j<8;j++){
    for(let i=0;i<3;i++)box(bits,x+(i-1)*.483,h+.046+j*.146,z+k*.43,.466,.133,.063,j%3?umber:'#8e4634');
    box(bits,x+k*.734,h+.046+j*.146,z,.073,.133,.857,j%3?'#984e31':umber);
  }
  box(bits,x,h+1.201,z,1.703,.151,1.042,sand);
  for(const k of sides){
    const u=x+k*.361;
    for(const [y,w,t,c] of [[1.622,.446,.627,cherry],[1.427,.53,.106,umber],[1.921,.519,.099,umber],[1.977,.361,.019,iron]])
      bits.add(drum,matrixAt(u,h+y,z,w,t,w),c);
    model.vents.push([u,h+2.017,z]);
  }
}
const stone='#b6957a';

export function valleyBakery(map,{q}){
  const scene=envelope(q),{x,z,d,model}=scene,h=4.215;
  masonry(map,q,scene,h);
  const at=mansard(scene,h);
  for(const u of [-2.598,0,2.598])dormer(model,x+u,z+d/2+.269,h+.232);
  stack(model,x+1.853,z-1.959,at(5.419-2.018));
  return model;
}
