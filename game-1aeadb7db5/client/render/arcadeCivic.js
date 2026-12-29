import {THREE,matrixAt} from './surface.js';
import {box,sides,slope} from './blackpineJoinery.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
import {shop,flat,snow,turned,arc,brass,iron,cream,teal,glass} from './arcadeJoinery.js';
const red='#83251c',maroon='#501c19',gold='#dcac56',patina='#557e73',stone='#a38369';
const lens=new THREE.SphereGeometry(.5,8,5);
const dial=new THREE.CylinderGeometry(.5,.5,1,36).rotateX(Math.PI/2);
function face(b,x,y,z,d,t,c){b.add(dial,matrixAt(x,y,z,d,d,t),c);}

// Ticket booth, paired film panels and a stepped, ribbed picture palace.
export function arcadeCinema(map,{q}){
  const a=shop(map,q,5.372,'#ecd5ab',maroon,brass,'panel');
  const {model,x,z,w,h,put,pane,F,sign}=a,{bits}=model;
  flat(a,'#575c60','#b48e65');
  for(const s of sides){
    // Edge pilasters sit on solid corners, leaving both exits open.
    for(let i=0;i<3;i++){
      const u=s*(7.41+.422*i),ht=5.879-i*.35;
      put(u,0,.137,.398,ht,.361,red);
      put(u,.303,.326,.144,ht-.342,.143,gold);
      put(u,ht,.171,.43,.123,.429,cream);
    }
    // Wall recess with a pair of framed, geometric film posters.
    for(let i=0;i<2;i++){
      const u=s*(2.43+1.391*i);
      put(u,.293,.161,1.295,1.751,.232,maroon);
      put(u,.338,.283,1.165,1.639,.049,brass);
      put(u,.412,.318,1.033,1.486,.063,i?'#2e5968':'#9d472c');
      face(bits,x+u+.139*s,1.45,F+.354,.495,.028,i?'#ddc190':'#f4a649');
      for(let j=0;j<9;j++){
        const ht=.19+Math.abs(Math.sin(j*.53+i))*.54;
        put(u+.108*(j-4),.541,.369,.114,ht,.033,i?'#2b3945':'#49262a');
      }
      put(u,.456,.373,.913,.086,.042,cream);
    }
    for(const u of [1.565,4.847,7.037]){
      bits.limb([x+s*u,4.37,F+.142],[x+s*u,3.139,F+1.935],.052,brass);
    }
  }
  put(0,0,.456,2.789,.739,.873,red);
  put(0,.718,.483,2.969,.121,.951,brass);
  pane(0,.841,.71,2.428,1.284,.048);
  for(const u of [-1.324,-.537,.537,1.324])put(u,.84,.786,.084,1.361,.093,brass);
  put(0,2.125,.426,2.793,.136,.844,red);
  face(bits,x,1.239,F+.758,.256,.046,brass);
  for(let j=-2;j<3;j++)put(.034*j,1.167,.787,.017,.131,.027,iron);
  // Marquee: three separate rolled edges and a string of enamel lamp bulbs.
  for(const [y,t,f,l,c] of [[2.314,.123,2.218,15.1,brass],[2.437,.447,2.16,14.96,red],[2.884,.117,2.224,15.11,cream],[3.001,.128,2.08,14.875,maroon]])
    put(0,y,f*.5,l,t,f,c);
  for(let j=-25;j<=25;j++)bits.add(lens,matrixAt(x+j*.285,2.674,F+2.181,.127,.129,.121),'#f1e1b0');
  snow(model,x,3.13,F+1.079,14.83,1.992,.166);
  // Deep-set inscription and the fan of stepped flutes above it.
  for(let j=-8;j<=8;j++){
    const u=.544*j,y=6.97-.219*Math.abs(j);
    put(u,3.901,.141,.547,y-3.9,.492,cream);
    put(u,4.129,.397,.108,y-4.093,.069,brass);
    put(u,y,.149,.551,.108,.589,red);
  }
  sign('AURORA CINEMA',3.41,.806,8.974,1.228,red);
  for(const s of sides)for(let j=0;j<3;j++)
    put(s*5.61,3.589+j*.317,.35,3.188-j*.282,.157,.241,brass);
  // A ribbed zinc barrel covers the auditorium behind the flat screen wall.
  const span=5.418,len=10.937,center=z-.728;
  const height=u=>h+.246+1.815*Math.sqrt(1-(u/(span*1.04))**2);
  for(let i=0;i<24;i++){
    const u=span*(i/12-1),v=u+span/12,lo=height(u),hi=height(v);
    const mat=new THREE.Matrix4().makeRotationZ(Math.atan2(hi-lo,v-u));
    mat.scale(new THREE.Vector3(Math.hypot(v-u,hi-lo)+.006,.092,len)).setPosition(x+(u+v)*.5,(lo+hi)*.5,center);
    bits.add(new THREE.BoxGeometry(),mat,i%3?'#687980':'#71858b');
    for(const s of sides){
      const Z=center+s*len*.5;
      box(bits,x+(u+v)*.5,h+.044,Z,v-u+.004,(lo+hi)*.5-h-.05,.156,maroon);
    }
    for(let j=-3;j<=3;j++){
      const Z=center+j*len/6;
      bits.limb([x+u,lo+.059,Z],[x+v,hi+.059,Z],.093,iron);
    }
  }
  for(const s of sides){
    box(bits,x+s*span,h+.054,center,.125,height(span)-h,len,iron);
    const X=x+s*7.069;
    for(const dz of [-3,0,3]){
      const Z=z+dz;
      turned(bits,X,h+.053,Z,1.038,.53,iron);
      turned(bits,X,h+.567,Z,1.231,.154,brass);
      turned(bits,X,h+.716,Z,1.149,.105,iron);
      model.vents.push([X,h+.829,Z]);
    }
  }
  depositGrid(model,50,40,false,(u,v)=>{
    const U=(u-.5)*span*2;
    return {base:[x+U,height(U)+.015,center+(v-.5)*len],depth:.226*(1-.68*(u*2-1)**2)};
  });
  return model;
}
function clock(bits,x,y,z,s){
  const disc=(r,f,t,c)=>face(bits,x,y,z+f*s,r,t,c);
  disc(2.579,.096,.248,patina);disc(2.345,.229,.118,brass);
  disc(2.207,.299,.107,cream);
  const p=(a,r,f)=>[x+s*r*Math.sin(a),y+r*Math.cos(a),z+f*s];
  for(let j=0;j<60;j++){
    const a=j*Math.PI/30;
    bits.limb(p(a,j%5?.951:.801,.371),p(a,1.034,.371),j%5?.024:.078,iron);
  }
  // The clock stopped at 10:08. Both external dials agree.
  for(const [a,r,f] of [[-14*Math.PI/45,.598,.414],[4*Math.PI/15,.873,.459]])
    bits.limb(p(a,-.16,f),p(a,r,f),.079,iron);
  disc(.217,.486,.091,brass);
}
export function arcadeClock(map,{q}){
  const a=shop(map,q,4.322,'#b9a88c','#614234','#d5c6a7','ashlar');
  const {model,x,z,h,w,d,F,put,pane}=a,{bits}=model;
  model.steel=true;
  for(const s of sides){
    valleySheet(model,x,w/2+.317,s<0?z-d/2-.344:z,s<0?z:z+d/2+.344,
      h+(s<0?0:2.752),h+(s>0?0:2.752),h-.092,'#455461',stone,iron);
    for(const j of [0,1]){
      const u=s*(2.776+1.636*j);
      put(u,0,.112,.419,3.995,.39,stone);
      for(const y of [.371,1.953,3.78])put(u,y,.171,.518,.14,.435,cream);
    }
  }
  // A fanlight springs from the two existing doorway jambs.
  for(let j=0;j<13;j++){
    const u=(j-6)*.149;
    pane(1+u,2.146,.116,.151,Math.sqrt(1.026-u*u),.058);
  }
  const arch=t=>[x+1+1.094*Math.cos(t),2.154+1.094*Math.sin(t),F+.223];
  arc(bits,arch,0,Math.PI,21,.159,cream);
  for(let i=1;i<8;i++)bits.limb([x+1,2.157,F+.223],arch(i*Math.PI/8),.044,brass);
  // The original landmark rises from the front half of the roof.
  const Z=z+3;
  box(bits,x,h+.165,Z,4.183,7.752,4.183,'#ab6b48');
  for(const y of [h+2.74,h+4.43,h+7.742]){
    box(bits,x,y,Z,4.476,.179,4.476,cream);
    box(bits,x,y+.188,Z,4.626,.098,4.626,patina);
    snow(model,x,y+.286,Z,4.59,4.59,.132);
  }
  for(const s of sides){
    clock(bits,x,h+6.15,Z+s*2.091,s);
    for(const k of sides)box(bits,x+s*1.93,h+2.09,Z+k*1.935,.49,5.694,.483,stone);
    for(let j=0;j<8;j++){
      box(bits,x+s*2.131,h+5.073+j*.255,Z,.191,.118,2.18,iron);
      box(bits,x+s*2.115,h+5.138+j*.255,Z,.116,.073,2.251,brass);
    }
  }
  const base=h+8.078;
  for(const [y,lo,hi,len,c] of [[0,3.356,1.671,1.945,patina],[1.945,1.671,1.382,2.334,'#504237'],[4.279,1.919,.083,4.591,patina]]){
    const g=new THREE.CylinderGeometry(hi,lo,len,8).rotateY(Math.PI/8);
    bits.add(g,new THREE.Matrix4().makeTranslation(x,base+y+len/2,Z),c);
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/4;
      const p=(r,h)=>[x+Math.sin(a)*r,h+base,Z+Math.cos(a)*r];
      bits.limb(p(lo,y),p(hi,y+len),.069,brass);
    }
  }
  turned(bits,x,base+8.87,Z,.108,.91,brass);
  bits.add(lens,matrixAt(x,base+9.198,Z,.355,.355,.355),gold);
  return model;
}
