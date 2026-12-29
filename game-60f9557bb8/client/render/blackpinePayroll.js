// Mill Payroll. A single-storey cash office with dressed masonry, a folded
// slate roof, copper eyebrow dormers and a leaded lantern above the counter.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,box,envelope,wall,openings,eaveIce} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {foldedSlate} from './blackpineRoofProfiles.js';

const bronze='#866344',metal='#434b4d',green='#356259',stone='#b39c80',cream='#d3c1a5';
const blocks=['#ac9474','#b0977b','#a38a71','#bba485','#af9575','#a98e72'];
const stoneBlock=new THREE.BoxGeometry(),round=new THREE.CylinderGeometry(.5,.5,1,20);
const brow=new THREE.CylinderGeometry(.5,.5,1,16,1,false,Math.PI/2,Math.PI);
const dome=new THREE.SphereGeometry(.5,24,6,0,Math.PI*2,0,Math.PI/2);

function vestibule(bits,{trim,point,turn},u,w){
  for(const k of sides){
    const a=u+k*(w/2+.202);
    trim(a,.008,.213,.365,2.116,.312,stone);
    trim(a,.014,.211,.401,.416,.403,metal);
    trim(a,.377,.224,.442,.116,.396,cream);
    trim(a,1.931,.207,.463,.209,.413,cream);
    for(const v of [-1,0,1])trim(a+v*.109,.507,.381,.036,1.41,.061,cream);
  }
  trim(u,1.931,.154,w+.776,.197,.308,metal);
  trim(u,2.096,.184,w+1.174,.096,.485,cream);
  trim(u,2.184,.127,w+1.065,.646,.232,green);
  trim(u,2.823,.224,w+1.335,.126,.562,cream);
  trim(u,2.943,.212,w+1.41,.046,.654,bronze);
  for(let i=-8;i<=8;i++){
    const a=i*Math.PI/17;
    const m=turn?new THREE.Matrix4().makeRotationX(a*.293):new THREE.Matrix4().makeRotationZ(-a*.293);
    const p=point(u+1.43*Math.sin(a),2.954+.397*Math.cos(a),.163);
    const width=.064+.221*Math.cos(a);
    bits.add(stoneBlock,m.scale(new THREE.Vector3(turn?.262:width,i===0?.27:.164,turn?width:.262)).setPosition(...p),
      i===0?bronze:cream);
  }
}
function walls(map,q,{model,x,z,w,d},h){
  const {facade,bits,panes}=model;
  for(const turn of [false,true])for(const side of sides){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=f,L=turn?d:w;
    for(const {u,width,glass,door} of openings(map,q,turn,side)){
      if(door)vestibule(bits,f,u,width);
      else{
        trim(u,.009,.066,width,.375,.214,'#7b7264');
        trim(u,.359,.11,width,.119,.218,stone);
      }
      if(glass){
        trim(u,.452,.068,width,.246,.129,stone);
        trim(u,.661,.152,width+.441,.135,.374,cream);
        trim(u,1.91,.128,width+.209,.085,.253,metal);
        fill(panes,u,1.993,.111,width,.668,.093,'#475761');
        for(const k of sides){
          trim(u+k*(width/2+.069),.753,.152,.129,1.952,.152,cream);
          trim(u+k*.156,1.984,.185,.046,.739,.072,metal);
        }
        trim(u,2.634,.138,width+.432,.177,.277,cream);
        trim(u,2.781,.211,width+.55,.079,.301,bronze);
        trim(u,2.631,.202,.189,.292,.205,stone);
      }
      // Offset the stone joints on alternate courses, but stop each course
      // at its real jamb and keep the low windows clear for the game.
      const y=door?1.93:glass?2.637:.466;
      fill(facade,u,y,-.016,width,h-y,.147,'#887862');
      const rows=Math.ceil((h-y)/.381),pitch=(h-y)/rows;
      for(let row=0;row<rows;row++){
        let a=0;
        for(let j=0;a<width;j++){
          const size=Math.min(width-a,row%2&&!j?.468:.936);
          if(size>.017)trim(u-width/2+a+size/2,y+row*pitch,.072,size-.013,pitch-.012,.09,blocks[(row*5+j)%6]);
          a+=size;
        }
      }
    }
    trim(0,h-.319,.092,L+.162,.211,.194,stone);
    trim(0,h-.123,.145,L+.313,.149,.324,cream);
    for(let j=0;j<L*2;j++)trim(j*.5+.25-L/2,h-.267,.193,.182,.151,.149,cream);
    for(const k of sides){
      for(let row=0;row<8;row++)trim(k*(L/2-.176),.402+row*.342,.113,
        (row+Number(turn))%2?.712:.447,.327,.177,cream);
      const a=k*(L/2-.783);
      trim(a,.122,.194,.102,h-.235,.116,green);
      for(const y of [.41,1.603,2.78])trim(a,y,.191,.143,.076,.163,bronze);
    }
  }
  model.sign=['MILL   PAYROLL',x+.5,2.204,z+d/2+.414,3.017,.557,'#22483f'];
}

function dormer(model,x,z,side,base){
  const {trim,fill}=wall(model,false,side,x,z),{bits,panes}=model;
  const jamb=base+.174,top=base+1.135;
  for(const k of sides){
    trim(k*.812,base,-.447,.176,1.174,1.228,green);
    trim(k*.749,base+.042,.167,.114,1.093,.102,cream);
    fill(panes,k*.351,jamb,.022,.685,.937,.104,'#496275');
    trim(k*.359,jamb,.135,.038,.981,.086,cream);
  }
  trim(0,jamb,.149,.074,.971,.083,metal);
  trim(0,jamb+.529,.142,1.451,.05,.084,cream);
  trim(0,base+.056,.097,1.818,.144,.402,green);
  trim(0,base+.161,.157,1.845,.055,.374,cream);
  trim(0,top-.066,.109,1.638,.113,.224,cream);
  const canopy=(h,offset,w,t,d,c)=>{
    const m=new THREE.Matrix4().makeRotationX(Math.PI/2);
    bits.add(brow,m.scale(new THREE.Vector3(w,d,t)).setPosition(x,h,z+side*offset),c);
  };
  canopy(top,-.496,1.978,.623,1.613,green);
  canopy(top,.321,2.001,.664,.049,bronze);
  canopy(top,.35,1.668,.471,.036,cream);
  for(let i=0;i<3;i++)trim(0,top+.024+i*.057,.367,.951-i*.155,.027,.042,iron);
}

function lantern(model,x,z,h){
  const {bits,panes}=model;
  // The glass is warmer than the slate. Leave a melt ring at the metal
  // finial and allow the lower panes to shed their snow first.
  depositGrid(model,14,48,true,(u,v)=>{
    const r=.109+.876*u,a=2*Math.PI*v,cs=Math.cos(a),sn=Math.sin(a);
    const rib=Math.cos(12*a);
    const Y=h+.421+.849*Math.sqrt(1-r*r);
    const shoulder=Math.max(0,1-u**3);
    const depth=(.183+.019*sn+.012*Math.sin(5*a+3*r)+.011*rib)*shoulder*Math.min(1,9*u);
    return {base:[x+1.6875*r*cs,Y-.042-.065*u*u,z+1.6875*r*sn],depth};
  });
  const ring=(y,d,t,c)=>bits.add(round,matrixAt(x,h+y,z,d,t,d),c);
  ring(.052,3.76,.187,zinc);
  ring(.247,3.433,.344,green);
  ring(.401,3.605,.113,bronze);
  panes.add(dome,matrixAt(x,h+.421,z,3.375,1.698,3.375),'#3d5364');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const point=t=>[x+1.704*Math.cos(a)*Math.cos(t),h+.445+.854*Math.sin(t),z+1.704*Math.sin(a)*Math.cos(t)];
    for(let j=0;j<6;j++)bits.limb(point(j*Math.PI/12),point((j+1)*Math.PI/12),.057,green);
  }
  ring(1.298,.578,.126,bronze);
  ring(1.406,.197,.177,green);
}
function chimney(bits,x,z,h){
  const brick=['#94583f','#96533b','#ac6649','#935540','#794836'];
  box(bits,x,h+.038,z,1.363,.142,1.024,green);
  box(bits,x,h+.138,z,.947,1.458,.652,'#a6937d');
  for(let i=0;i<10;i++)for(const side of sides){
    const y=h+.149+i*.144;
    const t=(i%2?.364:.621);
    box(bits,x-.498+t/2,y,z+side*.345,t-.012,.131,.069,brick[(i+side+1)%5]);
    box(bits,x+t/2,y,z+side*.345,.983-t,.131,.069,brick[(i+side+3)%5]);
    box(bits,x+side*.469,y,z,.111,.131,.644,brick[(i+4)%5]);
  }
  box(bits,x,h+1.541,z,1.176,.192,.87,cream);
  bits.add(round,matrixAt(x,h+1.938,z,.536,.467,.536),bronze);
  bits.add(round,matrixAt(x,h+2.175,z,.653,.079,.653),metal);
}

export function blackpinePayroll(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,{bits}=model;
  const span=w/2+.468,run=d/2+.468,eave=3.579,bend=1.976;
  const at=v=>eave+1.076*Math.min(v,bend)+.026*Math.max(0,v-bend);
  walls(map,q,scene,eave);
  foldedSlate(model.skin,{x,z,span,run,bend,at,tint:[.796,.849,.898],hip:true});
  for(const k of sides){
    box(bits,x,eave-.133,z+k*(run-.224),2*span,.131,.482,metal);
    box(bits,x+k*(span-.224),eave-.133,z,.482,.131,2*run-.936,metal);
    box(bits,x,eave-.067,z+k*run,2*span,.137,.156,green);
    box(bits,x+k*span,eave-.067,z,.156,.137,2*run+.091,green);
    box(bits,x,at(bend)-.046,z+k*(run-bend),2*(span-bend)+.233,.172,.201,green);
    box(bits,x+k*(span-bend),at(bend)-.046,z,.205,.172,2*(run-bend),green);
    for(const j of sides){
      const p=t=>[x+k*(span-t),at(t)+.033,z+j*(run-t)];
      bits.limb(p(0),p(bend),.161,green);
      bits.limb(p(bend),p(run),.102,metal);
      dormer(model,x+k*4.739,z+j*(run-.353),j,at(.35));
    }
    chimney(bits,x+k*6.145,z-2.62,at(span-6.145));
  }
  box(bits,x,at(run)+.022,z,2*(span-run),.098,.157,metal);
  lantern(model,x,z,at(run));
  eaveIce(bits,x,z,span,run+.038,eave-.059);
  return model;
}
