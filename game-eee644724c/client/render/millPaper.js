// Paper Machine Hall. The brick piers follow actual openings up through
// the roller gallery, finishing room and records store. The vent stack
// keeps the former hall's plan position beside the northwest process line.
import {THREE,matrixAt} from './surface.js';
import {box,sides,slope,envelope} from './blackpineJoinery.js';
import {faces,can,disk,cream,iron,tin,frost,gutters} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';

const oxide='#713321',brick='#aa5738',steel='#405864',sand='#ae9477',zinc='#7e8c8c',ochre='#c28730';
function stack(model,x,y,z){
  const {bits}=model,height=10.872;
  box(bits,x,y-.49,z,3.379,.983,3.193,iron);
  const bottom=y+.437;
  for(let i=0;i<24;i++){
    const r=1.543-.026*i,h=bottom+i*height/24;
    const col=i===13||i===14||i===19||i===20?cream:i%2?brick:'#98462e';
    bits.add(new THREE.CylinderGeometry(r-.026,r,height/24+.001,24,1,true),matrixAt(x,h+height/48,z,1,1,1),col);
    can(bits,x,h+.014,z,2*r+.041,.047,i%4===2?iron:sand);
    if(i%4===2)can(bits,x,h+.012,z,2*r+.153,.132,iron);
    const Z=z+r+.221;
    for(const s of sides)box(bits,x+.307*s,h,Z,.064,.479,.067,steel);
    for(const j of [0,1])box(bits,x,h+.047+j*.223,Z,.639,.049,.057,tin);
    if(i%3===1)box(bits,x,h+.147,z+r+.056,.71,.089,.347,iron);
  }
  const top=bottom+height;
  can(bits,x,top,z,2.296,.323,oxide);
  can(bits,x,top+.183,z,2.466,.141,cream);
  can(bits,x,top+.269,z,1.771,.061,iron);
  model.vents.push([x,top+.384,z]);
  depositGrid(model,6,32,true,(u,v)=>{
    const a=Math.PI*2*v,r=.896+.311*u;
    return {base:[x+Math.cos(a)*r,top+.234,z+Math.sin(a)*r],depth:.077+.067*u};
  });
}
function ridge(model,x,y,z){
  const {bits,panes}=model;
  box(bits,x,y-.731,z,27.891,1.184,5.511,steel);
  box(panes,x,y+.361,z,27.53,1.896,5.273,'#425f68');
  for(const s of sides){
    for(let j=-12;j<=12;j++)box(bits,x+j*1.151,y+.333,z+2.671*s,.147,1.941,.142,cream);
    box(bits,x,y+1.275,z+s*2.674,27.858,.096,.148,tin);
    box(bits,x+s*13.753,y+.271,z,.318,2.037,5.354,steel);
    for(let k=0;k<7;k++)box(bits,x+s*13.979,y+.558+k*.213,z,.214,.102,4.432,zinc);
    slope(bits,x,y+2.644,z+s*1.536,28.438,.186,3.082,-s*.253,steel);
    frost(model,x,y+2.735,z+s*1.536,28.432,3.078,.206,-s*.253);
    for(let i=-12;i<=12;i++)slope(bits,x+i*1.143,y+2.761,z+s*1.536,.061,.072,3.084,-s*.253,tin);
  }
  box(bits,x,y+2.955,z,28.53,.19,.32,iron);
}
function process(model,x,h,z){
  const {bits}=model;
  box(bits,x,h-.598,z,3.016,1.121,4.272,iron);
  box(bits,x,h+.481,z,3.212,.236,4.516,zinc);
  frost(model,x,h+.716,z,3.205,4.512,.192);
  for(const s of sides){
    const Z=z+s*1.138;
    can(bits,x,h+1.283,Z,1.846,1.241,steel);
    for(let j=0;j<4;j++)can(bits,x,h+1.173+j*.168,Z,2.029,.073,tin);
    can(bits,x,h+1.967,Z,2.117,.216,ochre);
    can(bits,x,h+2.082,Z,1.774,.097,iron);
    model.vents.push([x,h+2.17,Z]);
  }
}
function roof(a,h){
  const {x,z,w,d,model}=a,{bits}=model,span=w/2+.361,run=d/2+.337;
  const H=h+2.889,rise=(H-h)/run;
  valleySheet(model,x,span,z-run,z,h,H,h,'#657373',brick,steel);
  valleySheet(model,x,span,z,z+run,H,h,h,'#7b8886',brick,steel);
  gutters(a,span,run,h,iron);
  ridge(model,x,H,z);
  stack(model,x-w*.34,H-.29*d*rise,z-d*.29);
  // The drying deck to the south. Railings are set inside the roof edge.
  const v=z+8.11,y=H-rise*8.11;
  box(bits,x,y+.124,v,25.893,.621,1.173,iron);
  frost(model,x,y+.745,v,25.889,1.167,.165);
  for(let j=-9;j<=9;j++){
    const X=x+j*1.347;
    box(bits,X,y-.075,v,.132,1.052,1.219,zinc);
    box(bits,X,y+.86,v+.581,.084,1.012,.092,ochre);
  }
  for(const t of [1.349,1.794])box(bits,x,y+t,v+.58,24.44,.08,.091,ochre);
  for(const s of sides){
    process(model,x+s*13.506,y,v);
    for(let j=-2;j<=2;j++){
      const X=x+s*5.856+j*1.971,Z=z+11.583,Y=H-rise*11.583;
      slope(bits,X,Y+.063,Z,1.946,.169,3.31,-rise,steel);
      slope(model.panes,X,Y+.197,Z,1.786,.082,3.172,-rise,'#466875');
      slope(bits,X,Y+.25,Z,.111,.126,3.263,-rise,cream);
      frost(model,X,Y+.247,Z,1.938,3.257,.19,-rise);
    }
  }
  for(let i=-2;i<=2;i++){
    const X=x+3.961+i*4.422,Z=z-8.295,Y=H-8.295*rise;
    slope(bits,X,Y+.053,Z,4.029,.163,7.427,rise,steel);
    for(let k=-1;k<=1;k++)slope(model.panes,X+k*1.291,Y+.18,Z,1.21,.081,7.183,rise,'#57727a');
    for(let k=-2;k<=2;k++)box(bits,X,Y+.196+1.622*k*rise,Z+1.622*k,3.961,.109,.111,cream);
    frost(model,X,Y+.221,Z,3.893,7.314,.192,rise);
  }
}
export function millPaper(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=11.083,F=z+d/2;
  faces(map,p,a,h,brick,steel,sand,f=>{
    const {trim,level,y,front,L,bays,turn}=f;
    lintel(f);
    trim(0,y+1.972,.128,L,.132,.171,oxide);
    trim(0,y+2.119,.152,L+.115,.107,.181,sand);
    for(const {u,width,door,glass} of bays){
      if(door)continue;
      if(glass){
        for(let i=-2;i<=2;i++)trim(u+i*.217,y+1.861,.151,.206,i===0?.194:.126,.186,cream);
        continue;
      }
      if(width<2)continue;
      for(const s of sides){
        const U=u+s*(width/2-.313);
        trim(U,y+.061,.119,.465,1.918,.218,oxide);
        trim(U,y+.178,.198,.323,1.632,.167,brick);
      }
      if(width>=4){
        trim(u,y+.238,.108,width-1.493,1.561,.143,'#773522');
        trim(u,y+.323,.164,width-1.696,1.404,.118,'#99442b');
        if(front&&!level){
          const X=x+u;
          disk(bits,X,1.082,F+.217,1.123,.164,iron);
          for(let j=-2;j<=2;j++)trim(u,.999+j*.168,.311,Math.abs(j)===2?.789:1.077,.077,.114,tin);
        }
      }
    }
    if(level<3)return;
    const n=turn?7:9;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(front&&Math.abs(U)<9)continue;
      light(model,f,U,9.249,L/n-.485,1.391,4,3,steel,'#60757a');
    }
    trim(0,10.791,.167,L+.252,.203,.323,sand);
  });
  board(a,'MILLRACE   •   PAPER',9.283,.453,15.363,1.235,'#812f20');
  box(bits,x+1,2.421,F+.785,4.171,.232,1.842,steel);
  box(bits,x+1,2.547,F+1.695,4.295,.171,.126,ochre);
  frost(model,x+1,2.653,F+.785,4.164,1.84,.158);
  roof(a,h);
  return model;
}
