// Trail Garage. Enamelled sheet on a concrete kerb, roll-up door tracks,
// fume stacks and a ventilated glazing monitor down the length of the shop.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {roofing} from './blackpineRoofSteel.js';
import {depositGrid} from './roofDeposits.js';

const graphite='#373c40',clay='#963925',maroon='#723124',yellow='#ecab38';
const steel='#566471',aluminium='#c1c0b5',glass='#4e6572',ochre='#c08739';
const boards=['#987948','#977641','#a78146','#b18a4d','#a77f42'];
const pipe=new THREE.CylinderGeometry(.5,.5,1,18),flashing=new THREE.CylinderGeometry(.5,.72,1,18);

function bay(f,panes,u,width){
  const {trim,fill,turn}=f;
  // The track is set back from the side-door lantern bracket.
  for(const k of sides){
    const v=u+k*(width/2+.072);
    trim(v,.012,.082,.122,2.819,.158,iron);
    trim(v,.061,.169,.064,2.701,.05,aluminium);
    for(let i=0;i<4;i++)trim(v,.189+i*.226,.189,.115,.121,.029,yellow);
    trim(v,.039,.169,.148,.099,.109,graphite);
  }
  trim(u,1.917,.124,width+.187,.174,.146,graphite);
  fill(panes,u,2.124,.064,width,.607,.081,glass);
  for(const y of [2.069,2.707])trim(u,y,.136,width+.294,.095,.15,steel);
  for(let j=-1;j<=1;j++)trim(u+j*.513,2.127,.143,.054,.641,.109,steel);
  trim(u,2.807,.184,width+.529,.37,.392,clay);
  trim(u,3.142,.26,width+.632,.077,.527,aluminium);
  for(let j=0;j<3;j++)trim(u,2.873+j*.089,.387,width+.539,.029,.048,maroon);
  if(!turn){
    const v=u-(width-1)/2;
    trim(v,2.115,.322,1.347,.102,.538,graphite);
    trim(v,2.019,.49,1.131,.1,.139,'#ffdfab');
    for(const k of sides)trim(v+k*.598,1.998,.472,.084,.15,.206,iron);
  }
}

function siding(map,q,{model,x,z,w,d},h){
  const {facade,panes}=model;
  for(const turn of [false,true])for(const side of sides){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {fill,trim}=f,L=turn?d:w;
    for(const {u,width,door,glass:window} of openings(map,q,turn,side)){
      if(door){bay(f,panes,u,width);continue;}
      fill(facade,u,.005,.031,width,.532,.156,'#8d877c');
      trim(u,.519,.098,width,.067,.14,zinc);
      if(window){
        trim(u,.57,.066,width,.166,.127,steel);
        trim(u,.719,.109,width+.246,.069,.227,aluminium);
        trim(u,1.82,.084,width+.256,.112,.164,graphite);
        for(const k of sides)trim(u+k*.55,.73,.15,.098,1.135,.097,aluminium);
        trim(u,1.906,.182,width+.359,.083,.424,clay);
      }else{
        for(let i=0;i<width;i++){
          const a=u-width/2+.5+i;
          fill(facade,a,.567,.033,.999,1.352,.101,boards[(width+i)%5]);
          for(let j=-1;j<=1;j++)trim(a+j/3,.591,.093,.056,1.344,.044,ochre);
          trim(a,1.559,.122,.998,.148,.028,clay);
        }
      }
    }
    fill(facade,0,1.913,-.059,L,h-1.913,.17,steel);
    for(let i=0;i<L;i++){
      const u=i+.5-L/2;
      if(Math.abs(u-.5)<1)continue;
      fill(facade,u,2.056,.056,.983,h-2.059,.091,boards[(i+3)%5]);
      for(let j=-1;j<=1;j++)trim(u+j/3,2.07,.111,.056,h-2.1,.044,ochre);
    }
    trim(0,1.987,.069,L,.084,.134,iron);
    trim(0,h-.227,.154,L+.367,.218,.184,clay);
    for(const k of sides){
      trim(k*(L/2-.115),.012,.117,.244,h-.026,.131,steel);
      trim(k*(L/2-.066),.144,.19,.131,h-.177,.076,graphite);
      if(turn)continue;
      trim(k*(L/2-.307),.219,.226,.127,h-.123,.111,zinc);
      for(const y of [.373,1.581,3.061])trim(k*(L/2-.307),y,.251,.172,.113,.158,iron);
    }
    if(turn||side<0)continue;
    // Retain the clear approach to the work bay. Fix the shop name to
    // the wall above the office and a louvred intake to the opposite bay.
    for(const k of sides)trim(-4.614+k*2.161,2.224,.167,.104,.998,.25,iron);
    trim(4.048,2.263,.161,2.558,.881,.217,graphite);
    for(let k=0;k<6;k++)trim(4.048,2.351+k*.126,.291,2.404,.047,.141,tin(k));
    for(const k of sides)trim(4.048+k*1.263,2.234,.274,.097,.963,.152,steel);
  }
  model.sign=['TRAIL   GARAGE',x-4.614,2.314,z+d/2+.399,5.437,.789,'#83331f'];
}
const tin=i=>i%2?aluminium:zinc;

function stack(model,x,z,h,rise){
  const {bits}=model;
  slope(bits,x,h+.033,z,1.258,.086,1.326,rise,graphite);
  slope(bits,x,h+.072,z,.99,.06,1.086,rise,zinc);
  const tube=(geo,y,d,t,c)=>bits.add(geo,matrixAt(x,h+y,z,d,t,d),c);
  tube(flashing,.237,.682,.572,iron);
  tube(pipe,1.361,.439,2.132,zinc);
  for(const t of [.531,.78,1.714,2.396])tube(pipe,t,.492,.074,graphite);
  tube(pipe,2.529,.389,.212,iron);
  tube(flashing,2.721,.599,.188,aluminium);
  for(const k of sides)bits.limb([x+k*.862,h+.015,z],[x+k*.214,h+1.734,z],.042,iron);
  model.vents.push([x,h+2.837,z]);
}

function monitor(model,x,z,w,d,h){
  const {bits,panes,facade}=model,span=w/2+.416,run=d/2+.548;
  const r=2.112,head=h+1.453,base=head+1.184,peak=base+.602;
  const rise=(head-h)/(run-r);
  for(const k of sides){
    const a=k>0?r:-run,b=k>0?run:-r;
    const eave=k>0?head:h,top=k>0?h:head;
    roofing(model,x,span,z+a,z+b,eave,top,[2.246,.687,.357]);
    roofing(model,x,span+.097,z+Math.min(0,k*(r+.302)),z+Math.max(0,k*(r+.302)),
      k>0?peak:base,k>0?base:peak,[1.368,1.431,1.527]);
    box(bits,x,h-.199,z+k*(run-.236),span*2,.193,.662,maroon);
    box(bits,x,h-.174,z+k*(run+.039),span*2,.165,.132,zinc);
    box(bits,x,base-.182,z+k*(r+.141),2*span+.154,.178,.532,clay);
    box(bits,x,head-.104,z+k*r,span*2,.23,.29,graphite);
    box(panes,x,head+.014,z+k*r,w+.159,base-head,.143,glass);
    for(let j=-8;j<=8;j++)box(bits,x+j*1.054,head+.002,z+k*(r+.081),.097,base-head-.024,.128,aluminium);
    box(bits,x,head+.734,z+k*(r+.071),w+.252,.066,.167,iron);
    // Close the rake with an exact wedge under both pitches.
    for(const s of sides){
      const y=base+(peak-base)*.302/(r+.302);
      const edge=x+s*w/2;
      const rake=(lo,hi,v0,v1,from,to,cap)=>{
        const t=facade.p.length;
        box(facade,edge,lo,z+(v0+v1)/2,.188,hi-lo,v1-v0,boards[2]);
        for(let j=t;j<facade.p.length;j+=3)if(facade.p[j+1]>lo+.1){
          const v=(facade.p[j+2]-z-v0)/(v1-v0);
          facade.p[j+1]=from+(to-from)*v-.059;
        }
        slope(bits,edge+s*.178,(from+to)/2-.11,z+(v0+v1)/2,.539,.219,v1-v0+.038,(to-from)/(v1-v0),cap);
      };
      rake(h-.274,head,a,b,eave,top,maroon);
      rake(h-.278,peak,Math.min(0,k*r),Math.max(0,k*r),k>0?peak:y,k>0?y:peak,graphite);
    }
    const {trim,beam}=wall(model,true,k,x+k*w/2,z);
    for(const s of sides){
      beam([s*2.181,h+.113,.152],[s*5.582,h+.104,.152],.116,steel);
      beam([s*2.181,h+.951,.152],[s*5.338,h+.107,.152],.106,steel);
      trim(s*1.972,h+.031,.123,.149,base-h-.101,.19,graphite);
    }
    trim(0,head-.226,.127,2.244,1.221,.174,graphite);
    for(let j=0;j<7;j++)trim(0,head-.14+j*.152,.236,2.131,.064,.169,zinc);
    // Drifting at the foot of the glazing moves down the lower sheet.
    depositGrid(model,44,8,false,(u,v)=>{
      const a=(u*2-1)*(span-.162),s=(k>0?v:1-v)*1.582;
      return {base:[x+a,head-s*rise-.041,z+k*(r+s)],
        depth:(.372+.083*Math.sin(a*2+k)+.035*Math.cos(a*4-k))*(1-s/1.582)**2};
    });
  }
  box(bits,x,peak-.019,z,span*2+.224,.074,.196,zinc);
  for(const u of [3.388,5.968])stack(model,x+u,z+4.055,head-(4.055-r)*rise,-rise);
  eaveIce(bits,x,z,span,run+.076,h-.115);
}

export function blackpineShed(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,h=3.698;
  siding(map,q,scene,h);
  monitor(model,x,z,w,d,h);
  return model;
}
