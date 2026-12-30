// The north, east and west chalets share joinery. The loft room has a
// low drawer berth with an open access gap at the foot, not a second
// mattress over the standing player.
import {THREE as T} from './surface.js';
const cedar='#965d37',pine='#bf8957',walnut='#67402c',ink='#352c28',brass='#c69b5d';
const white='#efe4ce',cream='#ded0b1',navy='#294653',rust='#8b3e32',pair=[-1,1];
const post=new T.CylinderGeometry(.5,.5,1,8);
const knob=new T.SphereGeometry(.5,8,6);
const bolster=new T.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2);

// Give the pillow a plump central panel, tucked corners and a compressed
// edge at the seam. Shared meshes keep all six fabric colours inexpensive.
export const pillow=new T.SphereGeometry(.5,14,8);
{
  const v=pillow.attributes.position;
  const soften=a=>Math.sign(a)*Math.abs(a*2)**.53*.5;
  for(let i=0;i<v.count;i++){
    const x=soften(v.getX(i)),y=soften(v.getY(i)),z=soften(v.getZ(i));
    v.setXYZ(i,x,y*(1-1.35*(x*z)**2)-.044*Math.sin(8*x)*Math.cos(7*z),z);
  }
  pillow.computeVertexNormals();
  // SphereGeometry keeps two unused UV seam vertices at the poles.
  const n=pillow.attributes.normal;
  for(let i=0;i<n.count;i++)if(!n.getX(i)&&!n.getY(i)&&!n.getZ(i))n.setXYZ(i,0,Math.sign(v.getY(i)),0);
}

// Each coloured band ends on the exact same row as the next one. Roll
// both long edges down, with shorter folds toward the footboard.
const cut=[0,.056,.067,.092,.118,.719,.749,.813,.834,.928,1];
function quilt(k){
  const shift=k*Math.PI*.31;
  return cut.slice(1).map((end,i)=>{
    const start=cut[i],cols=Math.ceil((end-start)*24);
    const mesh=new T.PlaneGeometry(1,1,cols,14).rotateX(-Math.PI/2);
    const v=mesh.attributes.position;
    for(let j=0;j<v.count;j++){
      const u=start+(v.getX(j)+.5)*(end-start),z=v.getZ(j)*2;
      const tuck=.016*Math.sin(u*19+z+shift);
      const fall=Math.max(0,(Math.abs(z)-.71)/.29);
      const edge=Math.sign(z)*(.492*Math.min(.857,Math.abs(z))+.013*fall);
      const wave=.015*Math.cos(3*z+shift+u*22)+.008*Math.sin(6*z+u*31);
      const turn=.044*Math.exp(-((u-.038)**2)*300);
      const y=.045+wave+turn-(.134+tuck)*fall*fall;
      const x=-.481+u*1.318+.045*Math.sin(z*3+shift)*(1-u);
      v.setXYZ(j,x,y,edge+.46*tuck);
    }
    mesh.computeVertexNormals();
    return mesh;
  });
}
export const quilts=[0,1,2].map(quilt);

function linen({box,add,k},high){
  const base=high?.436:.328;
  const body=high?[navy,'#42596c','#47736a'][k%3]:[rust,'#8d5232','#526649'][k%3];
  const trim=high?'#c88c53':'#efbe71';
  box(0,base,0,1.769,.182,.834,cream,41);
  box(0,base+.071,0,1.776,.019,.844,white,31);
  const y=base+.182;
  for(const s of pair){
    add(pillow,-.666,y+.077,s*.191,.383,.167,.376,s<0?white:cream,41);
  }
  const panels=[white,trim,body,trim,body,white,trim,body,white,body];
  quilts[k%3].forEach((mesh,i)=>add(mesh,0,y,0,1,1,1,panels[i],i===0?41:53));
  if(high){
    // Rolled coverlet and two buckled retaining straps.
    add(bolster,.685,y+.139,0,.209,.209,.756,rust,41);
    for(const s of pair){
      add(bolster,.685,y+.139,s*.255,.223,.223,.043,ink,24);
      box(.685,y+.246,s*.255,.063,.016,.057,brass,5);
    }
  }else{
    add(pillow,.608,y+.075,0,.459,.109,.724,body,53);
    add(pillow,.607,y+.122,0,.441,.079,.733,cream,41);
    for(const s of pair)box(.604,y+.149,s*.234,.38,.008,.029,body,41);
    for(let j=-4;j<=4;j++)box(.812,y+.107,.062*j,.057,.017,.023,cream,41);
  }
}

export function chaletBed(t){
  const {box,add,rod}=t;
  for(const s of pair){
    const x=s*.927,h=s<0?.825:.553;
    for(const e of pair){
      const z=e*.412;
      box(x,0,z,.094,h,.093,cedar,51);
      box(x,.028,z,.109,.068,.109,walnut,51);
      add(post,x,h+.018,z,.105,.037,.105,pine,51);
      add(knob,x,h+.067,z,.114,.112,.114,cedar,51);
      add(knob,x+s*.049,.263,z,.027,.038,.038,brass,5);
    }
    box(x,.196,0,.071,.146,.818,cedar,51);
    box(x,h-.115,0,.089,.094,.862,pine,51);
    box(x,h-.047,0,.105,.034,.866,walnut,51);
    box(0,.195,s*.389,1.843,.138,.074,walnut,51);
    box(0,.292,s*.427,1.787,.026,.017,pine,51);
    for(let i=-3;i<=3;i++)box(x,.337,i*.105,.048,h-.433,.097,i%2?cedar:walnut,51);
  }
  // A paired mountain motif on both faces of the carved headboard.
  for(const s of pair){
    const x=-.926+s*.031;
    for(const j of pair){
      rod([x,.542,.338*j],[x,.705,.132*j],.034,pine);
      rod([x,.705,.132*j],[x,.616,0],.034,pine);
    }
  }
  for(let j=-3;j<=3;j++)box(.249*j,.273,0,.167,.055,.762,pine,51);
  linen(t,false);
}

export function chaletLoft(t){
  const {box,add}=t;
  // Recessed plinth, panelled storage and small cast drawer pulls.
  box(0,0,0,1.747,.092,.76,walnut,51);
  box(0,.088,0,1.809,.321,.811,ink,51);
  box(0,.387,0,1.908,.053,.894,pine,51);
  for(const s of pair){
    for(const e of pair){
      const x=.438*e,z=.414*s;
      box(x,.111,z,.837,.255,.049,cedar,51);
      box(x,.151,.442*s,.748,.167,.021,walnut,51);
      box(x,.19,.461*s,.167,.086,.024,brass,5);
      box(x,.217,.477*s,.116,.021,.019,ink,44);
    }
  }
  for(const s of pair){
    const x=.927*s;
    box(x,.073,0,.083,s<0?.782:.506,.829,cedar,51);
    box(x,s<0?.803:.554,0,.106,.062,.899,walnut,51);
    if(s<0)for(let j=-2;j<=2;j++)box(x-.042,.521,.142*j,.018,.234,.103,pine,51);
    // Low safety bars leave the front quarter accessible.
    for(const u of [-.824,-.261,.302]){
      box(u,.397,.462*s,.047,.508,.047,walnut,51);
      add(knob,u,.49,.483*s,.023,.023,.022,brass,5);
    }
    box(-.261,.84,.461*s,1.211,.071,.067,cedar,51);
    box(-.261,.897,.461*s,1.189,.024,.053,pine,51);
    box(-.261,.715,.461*s,1.163,.031,.039,walnut,51);
  }
  linen(t,true);
}
