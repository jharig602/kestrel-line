// Seed Bank. An insulated archive below the germination lab, with a
// paired refrigeration plant on the high side of the shallow metal roof.
import {THREE,matrixAt} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';
import {sides,iron,zinc,box,envelope,wall,openings,eaveIce} from './blackpineJoinery.js';
import {roofing} from './blackpineRoofSteel.js';
import {depositGrid} from './roofDeposits.js';

const pine='#245645',mint='#578977',enamel='#d8d8c4',concrete='#a5a49a';
const bronze='#b38948',seal='#2d3841',tin='#9faeac',glass='#546e76';
const panel=['#c1c5b9','#c9c9be','#bfc4b9','#c4c9c1','#bcc2b7'];
const round=new THREE.CylinderGeometry(.5,.5,1,20);
const ring=new THREE.TorusGeometry(.5,.009,4,24);

function door({trim,side,turn},u,width){
  for(const k of sides){
    const a=u+k*(width/2+.09);
    trim(a,.018,.081,.167,1.955,.161,pine);
    trim(a,.139,.16,.075,1.692,.052,tin);
    trim(a,.023,.158,.186,.352,.084,seal);
  }
  trim(u,1.908,.109,width+.444,.146,.208,pine);
  // The district board begins at 2 m. Keep the recessed header lens just
  // under its lower lip and directly below the existing porch source.
  if(!turn){
    const a=u-(width-1)/2,h=side>0?1.917:2.026;
    trim(a,h+.051,.333,1.376,side>0?.027:.052,.486,iron);
    trim(a,h,.49,1.148,.052,.115,'#ffeabe');
    for(const k of sides)trim(a+k*.602,h-.012,.485,.064,.094,.156,zinc);
  }
}
function labWindow({trim,fill},panes,u){
  trim(u,2.837,.153,1.45,1.593,.12,seal);
  for(const k of sides){
    fill(panes,u+k*.292,2.929,.239,.535,1.387,.054,glass);
    trim(u+k*.636,2.889,.259,.081,1.506,.105,enamel);
  }
  trim(u,2.916,.259,.055,1.414,.109,tin);
  trim(u,3.895,.262,1.193,.064,.094,enamel);
  trim(u,2.817,.26,1.524,.107,.282,tin);
  trim(u,4.323,.229,1.502,.112,.199,pine);
  // Narrow rain louvre above each transom.
  trim(u,4.445,.391,1.637,.073,.562,mint);
  for(const k of sides)trim(u+k*.508,4.338,.392,.054,.114,.24,iron);
}

function walls(map,q,{x,z,w,d,model},h){
  const {facade,panes}=model;
  for(const side of sides)for(const turn of [false,true]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=f,L=turn?d:w;
    for(const {u,width,glass,door:open} of openings(map,q,turn,side)){
      if(open){door(f,u,width);continue;}
      fill(facade,u,.009,.047,width,.578,.176,concrete);
      trim(u,.566,.119,width,.085,.129,iron);
      if(glass){
        trim(u,.637,.072,width,.109,.131,pine);
        trim(u,.71,.104,width+.222,.102,.271,tin);
        trim(u,1.817,.12,width+.301,.134,.216,pine);
        for(const k of sides)trim(u+k*.549,.702,.094,.097,1.148,.154,pine);
      }else{
        fill(facade,u,.639,.015,width,1.27,.084,seal);
        for(let j=0;j<width;j++){
          const a=u-width/2+j+.5;
          trim(a,.656,.083,.984,1.235,.075,panel[(j+width)%5]);
          trim(a,1.223,.13,.99,.034,.03,tin);
        }
      }
    }
    fill(facade,0,1.904,-.036,L,h-1.904,.197,concrete);
    trim(0,2.011,.117,L+.216,.597,.161,pine);
    trim(0,2.559,.188,L+.306,.104,.152,mint);
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      const i=(turn?q.y0+j:side<0?q.y0:q.y1)*map.w+(turn?side<0?q.x0:q.x1:q.x0+j);
      if(map.floors[1].walls.cells[i]===MAT.GLASS)labWindow(f,panes,u);
      else{
        for(let k=0;k<2;k++)trim(u+k/2-.25,2.672,.084,.487,1.937,.079,panel[(j+2*k)%5]);
        trim(u-.485,2.672,.15,.055,1.937,.116,tin);
      }
    }
    trim(0,4.595,.129,L+.309,.194,.168,mint);
    trim(0,4.788,.133,L+.31,h-4.788,.174,pine);
    for(const k of sides){
      trim(k*(L/2-.126),.012,.12,.274,h-.014,.141,concrete);
      trim(k*(L/2-.123),.036,.193,.152,h-.097,.072,enamel);
      if(!turn){
        const v=k*(L/2-.409);
        trim(v,.224,.275,.15,h-.262,.134,tin);
        for(const y of [.463,2.372,4.399])trim(v,y,.253,.203,.084,.224,iron);
        trim(v,.105,.362,.174,.195,.306,zinc);
      }
    }
    if(turn||side<0)continue;
    for(const k of sides)trim(k*2.821,1.983,.211,.116,.921,.191,iron);
    // A brass seedling relief is cast into the two blank entrance bays.
    for(const a of [-5,7]){
      trim(a,.677,.154,1.39,1.18,.125,pine);
      f.beam([a, .8,.23],[a,1.416,.23],.042,bronze);
      for(const k of sides){
        const p=t=>[a+k*t*.437,1.034+(k+1)*.12+t*.39,.234];
        for(let i=0;i<5;i++)f.beam(p(i/5),p((i+1)/5),.042+.155*Math.sin((i+.5)*Math.PI/5),bronze);
      }
    }
  }
}

function impeller(bits,x,y,z){
  const disc=(h,w,t,c)=>bits.add(round,matrixAt(x,y+h,z,w,t,w),c);
  disc(.019,1.847,.112,seal);
  disc(.086,.39,.123,zinc);
  // Pitched aluminium blades behind the radial guard.
  for(let i=0;i<7;i++){
    const a=2*Math.PI*i/7,cs=Math.cos(a),sn=Math.sin(a);
    const p=(u,v,t)=>[x+u*cs-v*sn,y+t,z+u*sn+v*cs];
    bits.quad(p(.145,.028,.098),p(.746,.306,.083),p(.824,-.012,.123),p(.138,-.059,.136),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],new THREE.Color('#738185').toArray());
  }
  for(const d of [.655,1.022,1.376,1.707,1.868]){
    bits.add(ring,new THREE.Matrix4().makeRotationX(Math.PI/2)
      .scale(new THREE.Vector3(d,d,1)).setPosition(x,y+.154,z),iron);
  }
  for(let j=0;j<4;j++){
    const a=j*Math.PI/4,u=.927*Math.cos(a),v=.927*Math.sin(a);
    bits.limb([x-u,y+.163,z-v],[x+u,y+.163,z+v],.029,tin);
  }
}

function chiller(model,x,y,z){
  const {bits}=model;
  for(const k of sides)box(bits,x+k*1.613,y-.292,z,.252,.595,2.68,iron);
  box(bits,x,y+.214,z,4.921,1.243,2.389,seal);
  for(const h of [.243,1.426])box(bits,x,y+h,z,5.096,.163,2.581,enamel);
  for(const k of sides){
    for(let j=0;j<8;j++){
      box(bits,x,y+.447+j*.126,z+k*1.204,4.854,.049,.139,tin);
      box(bits,x+k*2.458,y+.447+j*.126,z,.143,.049,2.361,tin);
    }
    for(let j=-2;j<=2;j++)box(bits,x+j*1.237,y+.324,z+k*1.244,.141,1.202,.134,enamel);
    impeller(bits,x+k*1.173,y+1.589,z);
  }
  // The heated fan outlets leave two holes in the drifting snow.
  depositGrid(model,34,16,false,(u,v)=>{
    const a=(2*u-1)*2.548,b=(2*v-1)*1.29;
    const toFan=Math.hypot(Math.abs(a)-1.173,b);
    const s=Math.max(0,Math.min(1,(toFan-.928)*5));
    return {base:[x+a,y+1.559,z+b],depth:s*(.13+.023*Math.sin(a*5-b*3))};
  });
}

function roofPlant(model,x,z,w,d,h){
  const {bits}=model,span=w/2,run=d/2;
  const at=v=>h-.095-.026*Math.abs(v);
  for(const k of sides){
    roofing(model,x,span,z+Math.min(0,k*run),z+Math.max(0,k*run),at(Math.min(0,k*run)),at(Math.max(0,k*run)),[1.365,1.547,1.394]);
    box(bits,x,h-.41,z+k*run,w+.32,.481,.278,concrete);
    box(bits,x+k*span,h-.412,z,.265,.482,d,concrete);
    box(bits,x,h+.064,z+k*run,w+.485,.109,.444,pine);
    box(bits,x+k*span,h+.066,z,.448,.108,d+.411,pine);
    // Let powder build along the sheltered inside of the parapet.
    depositGrid(model,60,7,false,(u,v)=>{
      const a=(2*u-1)*(span-.221),b=k*run-(k>0?1-v:v)*k*1.279;
      const edge=run-Math.abs(b);
      return {base:[x+a,at(b)-.035,z+b],depth:(.297+.074*Math.sin(a*2+k)+.046*Math.cos(a*5))*(1-edge/1.279)**2};
    });
    chiller(model,x+5.474*k,at(.926),z-.926);
    const a=x+k*5.474;
    // Insulated return pipe, adjacent narrow liquid line and weather boot.
    for(const j of [0,1]){
      const u=a+k*(.336+j*.476),D=j?.164:.252,y=at(.926)+.782;
      bits.add(round,new THREE.Matrix4().makeRotationX(Math.PI/2)
        .scale(new THREE.Vector3(D,3.643,D)).setPosition(u,y,z+2.112),j?bronze:tin);
      bits.add(round,matrixAt(u,y-.518,z+3.914,D,1.128,D),j?bronze:tin);
      for(const v of [.599,1.57,2.973,3.775])box(bits,u,y-D*.61,z+v,D*1.229,D*1.22,.067,iron);
      box(bits,u,at(3.914)-.064,z+3.914,.433,.236,.579,zinc);
    }
  }
  box(bits,x,at(0)-.041,z,w-.179,.124,.154,tin);
}

export function blackpineSeed(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,h=5.427;
  walls(map,q,scene,h);
  roofPlant(model,x,z,w,d,h);
  eaveIce(model.bits,x,z,w/2,d/2+.221,h+.078);
  return model;
}
