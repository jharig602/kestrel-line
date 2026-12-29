// Canoe Hire. The shoreline door, corner glass and district sign remain
// map-owned. The upper storage rack travels with the roof cutaway.
import {THREE} from './surface.js';
import {sides,zinc,iron,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {foldedSlate} from './blackpineRoofProfiles.js';

const fir='#225745',board=['#396350','#3c6754','#315e53','#396553','#3e6554'];
const ochre='#d2a05b',cream='#eddbb0',oak='#975c37',cap='#394d4e';
const rim='#4a3422',webbing='#333331';
const paddleOutline=new THREE.Shape();
paddleOutline.moveTo(-.031,0);
paddleOutline.bezierCurveTo(-.037,-.083,-.159,-.128,-.154,-.386);
paddleOutline.lineTo(-.135,-.616);
paddleOutline.quadraticCurveTo(0,-.708,.135,-.616);
paddleOutline.lineTo(.154,-.386);
paddleOutline.bezierCurveTo(.159,-.128,.037,-.083,.031,0);
paddleOutline.closePath();
const blade=new THREE.ExtrudeGeometry(paddleOutline,{
  depth:.031,curveSegments:6,bevelThickness:.006,bevelSize:.006,bevelSegments:1,
});
blade.translate(0,0,-.0155);

// An inverted 17-foot hull. The beam pinches in at the stems while the
// sheer curves down toward the roof. Webbing follows the same moulds.
function canoe(model,x,y,z,length,tint){
  const {bits}=model;
  const p=(s,a,f=0)=>{
    const t=Math.abs(s);
    const beam=.451*Math.pow(1-t**2.18,.765)+.012;
    return [x+s*length/2,y-.223*t**3+(.372+.077*t*t+f)*Math.cos(a),z+(beam+f)*Math.sin(a)];
  };
  // The canvas straps trap small ridges on either side of the keel.
  // Stop below the gunwales and short of each sharply tapered stem.
  depositGrid(model,32,14,false,(u,v)=>{
    const s=2*u-1,a=(2*v-1)*1.22;
    const [X,Y,Z]=p(s,a);
    const strap=Math.exp(-(((Math.abs(X-x)-1.155)/.18)**2));
    const crest=Math.max(0,1-(a/1.22)**2)*Math.min(1,6*(1-s*s));
    const depth=crest*(.168+.024*strap+.018*Math.sin(4*X+3*Z)+.023*Math.sin(6*Z));
    return {base:[X,Y-.028-.032*a*a,Z],depth};
  });
  // One continuous clear-coated surface, including the highlights along
  // the chines. A UV reset at each mould would draw seams across the hull.
  const axis=(s,a,f)=>{
    const edge=(u,v)=>new THREE.Vector3(...p(Math.max(-1,Math.min(1,u)),v,f));
    const across=edge(s,a+.001).sub(edge(s,a-.001));
    const along=edge(s+.001,a).sub(edge(s-.001,a));
    return across.cross(along).normalize().toArray();
  };
  const skin=(l,r,offset,paint)=>{
    const uv=(s,a)=>[(s+1)/2,a/Math.PI+.5];
    for(let j=-6;j<6;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      const colour=offset?paint:j===-6||j===5?rim:paint;
      const v=bits.n.length,u=bits.uv.length;
      bits.quad(p(l,a,offset),p(l,b,offset),p(r,b,offset),p(r,a,offset),
        axis(l,a,offset),[uv(l,a),uv(l,b),uv(r,b),uv(r,a)],new THREE.Color(colour).toArray());
      for(const [i,n] of [axis(l,b,offset),axis(r,b,offset),axis(r,a,offset)].entries())
        for(let k=0;k<3;k++)bits.n[v+(i+1)*3+k]=n[k];
      if(!offset&&colour!==rim)bits.finish(u,2);
    }
  };
  for(let i=-12;i<12;i++){
    const a=i/12,b=(i+1)/12;
    skin(a,b,0,tint);
    bits.limb(p(a,0),p(b,0),.039,rim);
    for(const k of sides){
      bits.limb(p(a,k*1.332,.003),p(b,k*1.332,.003),.024,cream);
      bits.limb(p(a,k*1.57),p(b,k*1.57),.046,oak);
    }
  }
  for(const k of sides){
    bits.limb(p(k,0),p(k,Math.PI/2),.038,rim);
    const s=k*2.31/length;
    skin(s-.014,s+.014,.025,webbing);
    for(const t of sides){
      const q=p(s,t*1.57,.024);
      box(bits,q[0],q[1]-.092,q[2],.084,.159,.046,webbing);
      box(bits,q[0],q[1]-.033,q[2],.102,.056,.062,zinc);
    }
  }
}
function rack(model,x,z,y,at,run){
  const {bits}=model;
  const v=z+2.071;
  for(const k of sides){
    const a=x+k*1.155;
    for(const u of [.723,3.42]){
      const h=at(run-u);
      slope(bits,a,h+.057,z+u,.389,.061,.416,-.279,zinc);
      box(bits,a,h+.064,z+u,.112,y-h-.142,.118,iron);
    }
    box(bits,a,y-.141,v,.167,.127,3.002,oak);
    // Only the ends and centre gap are open to the sky.
    for(const t of [-1.35,0,1.35])depositGrid(model,6,4,false,(u,vv)=>{
      const r=2*u-1,w=2*vv-1;
      return {base:[a+.083*r,y-.035,v+t+.146*w],depth:.108*(1-r**4)*(1-w**4)};
    });
    for(const u of [-1.4,0,1.4])box(bits,a,y-.119,v+u,.189,.129,.116,zinc);
  }
  canoe(model,x-.14,y,v-.656,5.222,'#a94326');
  canoe(model,x+.14,y,v+.656,5.294,'#d09237');
}
function door({trim,beam,turn,side},u,w){
  const sign=!turn&&side>0;
  for(const k of sides){
    const a=u+k*(w/2+.092);
    trim(a,.026,.135,.157,2.037,.199,cream);
    trim(a,.037,.146,.181,.346,.202,iron);
    if(!sign)beam([a,1.527,.212],[a,2.099,.819],.094,oak);
  }
  trim(u,1.92,.104,w+.411,.212,.247,oak);
  if(!sign){
    trim(u,2.062,.472,w+.889,.148,.927,fir);
    trim(u,2.001,.927,w+.964,.155,.089,cream);
    for(let j=-3;j<=3;j++)trim(u+j*.41,2.197,.482,.034,.038,.92,zinc);
  }
}
function boathouseWalls(map,q,{model,x,z,w,d},h){
  const {facade,bits}=model;
  for(const side of sides)for(const turn of [true,false]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {fill,trim}=f,L=turn?d:w;
    for(const part of openings(map,q,turn,side)){
      const {u,width,glass}=part;
      if(part.door)door(f,u,width);
      else{
        fill(facade,u,.01,.025,width,.306,.184,'#837864');
        trim(u,.296,.085,width,.062,.166,oak);
      }
      if(glass){
        trim(u,.336,.024,width,.439,.154,fir);
        trim(u,.702,.147,width+.176,.097,.284,cream);
        trim(u,1.923,.132,width+.177,.117,.192,cream);
        // Two south corner windows wrap onto the short walls.
        for(const k of sides)if(Math.abs(u+k*width/2)<L/2)
          trim(u+k*(width/2+.052),.767,.119,.097,1.182,.126,cream);
      }
      const base=glass||part.door?1.925:.348;
      fill(facade,u,base,.019,width,h-base,.132,board[width%5]);
      for(let j=0;j<width*3;j++)trim(u-width/2+j/3+.053,base,.097,.043,h-base,.063,fir);
    }
    trim(0,h-.219,.099,L+.25,.228,.187,cream);
    trim(0,h-.188,.189,L+.25,.091,.074,fir);
    for(const k of sides){
      // The post at each wrapped corner sits outside both glazing planes.
      const a=k*(L/2-.092);
      trim(a,.012,.106,.221,.689,.202,oak);
      trim(a,1.933,.119,.208,h-1.933,.182,oak);
      if(turn? k<0:side<0)trim(a,.688,.109,.205,1.25,.183,oak);
    }
  }
  for(const k of sides)
    box(bits,x+k*(w/2+.054),.012,z+d/2+.054,.161,h-.021,.161,oak);
  // Supports stop behind the original CANOE HIRE lettering and bracket.
  for(const k of sides)box(bits,x+k*2.82,1.933,z+d/2+.178,.123,.774,.199,oak);
}

function loft(model,x,z,side,run,bend,at){
  const {fill,beam,trim,point}=wall(model,true,side,x,z);
  const h=at(0),peak=at(run);
  for(let i=-20;i<20;i++){
    const a=i*.267,b=a+.267;
    const height=at(run-Math.max(Math.abs(a),Math.abs(b)))-h;
    fill(model.facade,(a+b)/2,h-.112,.022,.268,height+.111,.144,board[(i+20)%5]);
  }
  for(const k of sides){
    const a=[0,peak-.161,.458],b=[k*(run-bend),at(bend)-.161,.458],c=[k*run,h-.161,.458];
    beam(a,b,.183,cream);beam(b,c,.183,cream);
    for(const [start,end] of [[a,b],[b,c]])beam(
      [start[0],start[1]+.202,.55],[end[0],end[1]+.202,.55],.066,cap);
    beam([k*3.522,h-.085,.183],[k*4.147,h+1.228,.183],.137,oak);
    const u=k*2.603;
    fill(model.panes,u,h+.082,.129,1.433,1.142,.054,'#456475');
    for(const sign of [-1,0,1])trim(u+sign*.736,h+.029,.197,.075,1.254,.081,cream);
    for(const y of [.03,.683,1.21])trim(u,h+y,.197,1.559,.077,.079,cream);
  }
  trim(0,h-.118,.179,run*2-.284,.183,.147,oak);
  trim(0,h+.061,.137,2.858,1.739,.145,fir);
  // Two crossed ash paddles mounted to the loft bulkhead.
  for(const k of sides){
    const depth=k>0?.361:.258;
    const along=(t)=>[k*t,h+.911+t*.513,depth];
    beam(along(-.813),along(1.24),.071,ochre);
    beam(along(1.183),along(1.236),.152,oak);
    const angle=Math.atan(.513),c=Math.cos(angle),s=Math.sin(angle);
    const m=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,c,-k*s),
      new THREE.Vector3(0,s,k*c),new THREE.Vector3(k,0,0));
    model.bits.add(blade,m.setPosition(...point(...along(-.756))),ochre);
  }
  for(let j=0;j<4;j++)trim(0,h+1.916+j*.115,.137,1.677-j*.233,.068,.161,oak);
}

export function blackpineOutfit(map,{q}){
  const scene=envelope(q),{x,z,w,d,model}=scene,{skin,bits}=model;
  const span=w/2+.538,run=d/2+.491,bend=1.296,eave=3.074;
  const at=v=>eave+Math.min(v,bend)*1.11+Math.max(0,v-bend)*.279;
  boathouseWalls(map,q,scene,eave);
  foldedSlate(skin,{x,z,span,run,bend,at,tint:[1.313,.983,.829]});
  for(const side of sides){
    loft(model,x+side*w/2,z,side,run,bend,at);
    box(bits,x,eave-.122,z+side*(run-.266),span*2,.121,.554,oak);
    box(bits,x,eave-.144,z+side*(run+.02),span*2,.153,.141,cap);
    box(bits,x,at(bend)-.036,z+side*(run-bend),span*2,.105,.117,zinc);
    slope(bits,x,at(run)+.028,z+side*.122,span*2,.076,.271,-side*.279,cap);
    for(let i=-8;i<=8;i++)box(bits,x+i*1.099,eave-.181,z+side*(run+.063),.073,.184,.144,zinc);
  }
  rack(model,x-.63,z,at(run-.723)+.296,at,run);
  eaveIce(bits,x,z,span,run+.074,eave-.136);
  return model;
}
