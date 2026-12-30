// Street fittings and roof equipment for the freight basin. All dimensions
// are in metres and all geometry stays in the parent shelter’s shadow pass.
import {THREE} from './surface.js';
import {sides,box,slate} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {gutters,iron,tin} from './depotFabric.js';

export function board({x,z,d,model},name,y,f,w,h,col,u=0){
  const F=z+d/2;
  box(model.bits,x+u,y-.096,F+f-.247,w+.257,h+.193,.352,iron);
  box(model.bits,x+u,y-.039,F+f-.094,w+.093,h+.078,.142,tin);
  model.sign=[name,x+u,y,F+f,w,h,col];
}

// High industrial windows sit above the live apertures. Narrow return
// jambs and central bars let the glazing vary by framing rhythm.
export function light(model,face,u,y,w,h,cols,rows,frame,glass){
  const {trim,fill}=face;
  fill(model.panes,u,y,.126,w,h,.09,glass);
  for(let j=0;j<=cols;j++)trim(u+w*(j/cols-.5),y,.181,j&&j<cols?.055:.116,h,.089,frame);
  for(let k=0;k<=rows;k++)trim(u,y+k*h/rows-.038,.199,w+.105,.081,.082,frame);
  trim(u,y-.118,.167,w+.206,.111,.302,tin);
}

export function hip(scene,eave,pitch,colour,trim,snowGrid){
  const {x,z,w,d,model}=scene,span=w/2+.37,run=d/2+.37;
  const ridge=eave+run*pitch;
  slate(model.skin,{x,z,span,run,eave,pitch,hip:true,tint:new THREE.Color(colour).toArray()});
  const [rows,columns]=snowGrid??[Math.ceil(span*6),Math.ceil(run*6)];
  depositGrid(model,rows,columns,false,(u,v)=>{
    const a=span*(2*u-1),b=run*(2*v-1);
    return {base:[x+a,eave+pitch*Math.min(span-Math.abs(a),run-Math.abs(b))-.012,z+b],
      depth:.23+.035*Math.cos(2*a+3*b)+.021*Math.sin(b)};
  });
  for(const s of sides){
    box(model.bits,x+s*(span-.086),eave-.167,z,.233,.207,run*2,trim);
    for(const k of sides)model.bits.limb([x+s*span,eave+.031,z+k*run],[x+s*(span-run),ridge+.031,z],.135,trim);
  }
  box(model.bits,x,ridge-.028,z,2*(span-run)+.15,.143,.184,trim);
  gutters(scene,span,run,eave,trim);
  return ridge;
}
