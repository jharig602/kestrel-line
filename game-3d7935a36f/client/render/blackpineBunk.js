// Planting Crew, Blackpine. Only the outer envelope belongs to this batch.
// Gameplay owns the doors, low windows, interior walls and roof aperture.
import {THREE,Builder,FLOOR_H,WALL_H,matrixAt} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';

const ends=[-1,1], unit=new THREE.BoxGeometry(), pipe=new THREE.CylinderGeometry(.5,.5,1,12);
const cedar=['#ac6d45','#b8774c','#a86a41','#b16e44','#ad724e','#9e603c','#bd7b4e'];
const post='#77482f', bark='#533228', sill='#ebd5a8', fir='#2f504c', zinc='#87969b', iron='#414647';
const lamp=new THREE.Color().setRGB(2.5,1,.38);
const box=(b,x,h,z,w,t,d,c)=>b.box(x,h,z,w,t,d,c,0,0);
function slope(b,x,y,z,w,h,d,rise,c){
  const m=new THREE.Matrix4().makeRotationX(-Math.atan(rise));
  m.scale(new THREE.Vector3(w,h,d*Math.hypot(1,rise))).setPosition(x,y,z);
  b.add(unit,m,c);
}

// Local coordinates are distance along the wall, height, then depth outwards.
function face(bits,turn,side,X,Z){
  const point=(u,h,f)=>turn?[X+side*f,h,Z+u]:[X+u,h,Z+side*f];
  const fill=(target,u,h,f,w,t,d,c)=>box(target,...point(u,h,f),turn?d:w,t,turn?w:d,c);
  const trim=(...a)=>fill(bits,...a);
  return {point,fill,trim};
}
function sash({trim,fill},panes,u,h,w,t,colour,atJamb=false){
  // Ground level glazing stays entirely with the breakable game window.
  if(colour){
    fill(panes,u,h,.115,w,t,.04,colour);
    trim(u,h,.164,.044,t,.057,sill);
    trim(u,h+t*.58,.162,w,.043,.055,sill);
  }
  for(const k of ends){
    if(atJamb&&k<0)continue;
    trim(u+k*(w/2+.065),h-.06,.105,.13,t+.13,.17,fir);
    trim(u+k*(w/2+.025),h,.184,.05,t,.058,sill);
  }
  const c=atJamb?u+.09:u,span=atJamb?w-.20:w;
  trim(c,h+t,.113,span+.31,.11,.21,sill);
  trim(c,h-.092,.129,span+.36,.093,.32,sill);
  trim(c,h-.008,.168,span+.38,.021,.35,zinc);
}
function doorway(bits,{trim,point},u,w){
  for(const k of ends){
    const a=u+k*(w/2+.10);
    trim(a,.01,.137,.18,WALL_H,.173,post);
    trim(a,.07,.14,.208,.26,.21,iron);
    trim(a,1.89,.49,.155,.14,.97,post);
    bits.limb(point(a,1.35,.18),point(a,1.93,.88),.11,post);
    for(const h of [.25,1.43,1.82])trim(a,h,.223,.054,.055,.035,zinc);
  }
  trim(u,1.91,.129,w+.52,.27,.26,post);
  trim(u,2.04,.51,w+.86,.084,1.09,fir);
  trim(u,1.976,1.05,w+.91,.153,.09,fir);
  for(let i=-3;i<=3;i++)trim(u+i*.44,2.12,.51,.034,.038,1.08,zinc);
}

function walls(map,q,model,x,z,w,d,eave,rise){
  const {bits,facade,panes}=model;
  for(const side of ends)for(const turn of [false,true]){
    const length=turn?d:w;
    const wall=face(bits,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=wall;
    const cell=(j,tier)=>map.floors[tier].walls.cells[
      (turn?q.y0+j:side<0?q.y0:q.y1)*map.w+(turn?side<0?q.x0:q.x1:q.x0+j)];
    // Lap courses stop at actual window and door reveals on each floor.
    for(let tier=0;tier<2;tier++){
      const bottom=tier*FLOOR_H;
      for(let j=0;j<length;){
        let end=j+1;
        const kind=cell(j,tier);
        while(end<length&&cell(end,tier)===kind)end++;
        const width=end-j,u=(j+end-length)/2;
        const open=kind===MAT.OPEN, glass=kind===MAT.GLASS;
        if(open)doorway(bits,wall,u,width);
        if(glass)sash(wall,panes,u,bottom+(tier?.5:.79),width,tier?1.25:1.1,
          tier?(j===3&&side>0?lamp:'#486278'):null,j>0&&cell(j-1,tier)===MAT.OPEN);
        if(!tier&&!open)trim(u,0,.04,width,.248,.20,'#797466');
        // Two thin reveals keep the upper wall continuous above the cut cap.
        if(!tier)fill(facade,u,WALL_H,-.212,width,FLOOR_H-WALL_H,.45,bark);
        for(let r=0;r<9;r++){
          if(open&&r<8||glass&&r>=(tier?2:3)&&r<(tier?7:8)||!tier&&!r)continue;
          const y=bottom+r*.25,colour=cedar[(j+3*r+tier+length)%cedar.length];
          fill(facade,u,y,.029,width,.251,.13,colour);
          trim(u,y,.096,width,.033,.035,colour);
        }
        j=end;
      }
    }
    for(const k of ends){
      trim(k*(length/2-.029),0,.061,.218,eave,.24,bark);
      trim(k*(length/2-.103),.16,.178,.051,eave-.16,.041,post);
    }
    trim(0,FLOOR_H-.092,.109,length+.21,.14,.123,post);
    trim(0,eave-.193,.081,length+.29,.21,.188,bark);
    if(turn){
      // Both gable ends terminate against the underside of the same pitch.
      for(let i=-30;i<=30;i++){
        const h=rise*(d/2+.302-Math.abs(i)*.25);
        fill(facade,i*.25,eave,-.03,.251,h,.16,cedar[(i+33)%7]);
      }
      trim(0,eave+.46,.078,1.46,.96,.12,fir);
      for(let i=0;i<8;i++)trim(0,eave+.52+i*.109,.167,1.27,.056,.094,sill);
    }
  }
  // Keep the crew plaque on the upper timber bay above the door cutaway.
  model.sign=['PLANTING CREW',x+3.45,FLOOR_H+.684,z+d/2+.316,3.82,.602,'#28534c'];
}

// Slate courses follow the world-space tile grid used by the weather shader.
// A short return on each course provides a physical lip and a lit edge.
function slates(skin,x,z,span,run,eave,pitch){
  const ridge=eave+run*pitch;
  for(const side of ends){
    const norm=Math.hypot(1,pitch), normal=[0,1/norm,side*pitch/norm];
    const edge=(u,v)=>[Math.min(4,span-Math.abs(u),run-v),0];
    const row=(u,v,extra=0)=>[x+u,ridge-v*pitch+extra,z+side*v];
    for(let a=0;a<run;){
      const j=Math.floor((z+side*(a+.0001))/.47);
      const b=Math.min(run,side*((side>0?j+1:j)*.47-z));
      for(let l=-span;l<span;){
        const k=Math.floor((x+l+.0001)/.72+(j%2)*.5);
        const r=Math.min(span,(k+1-(j%2)*.5)*.72-x);
        const variation=Math.sin(k*8.3+j*9.71), value=.90+.11*variation;
        const colour=[1.18*value,.94*value,.92*value];
        const left=side>0?l:r,right=side>0?r:l;
        // Keep adjacent tile edges welded even at oblique viewing angles.
        const lip=.026+.006*Math.sin(j*8.75);
        skin.quad(row(left,b,lip),row(right,b,lip),row(right,a),row(left,a),normal,
          [edge(left,b),edge(right,b),edge(right,a),edge(left,a)],colour);
        skin.quad(row(left,b),row(right,b),row(right,b,lip),row(left,b,lip),[0,0,side],
          [edge(left,b),edge(right,b),edge(right,b),edge(left,b)],colour);
        l=r;
      }
      a=b;
    }
  }
}

function dormer({bits,facade,panes},x,z,side,y,pitch,lit){
  const wall=face(bits,false,side,x,z), {trim,fill}=wall;
  const height=1.61,fall=.056,depth=height/(pitch-fall);
  fill(facade,0,y-.05,-.095,3.64,height+.05,.19,post);
  for(let i=-8;i<=8;i++)trim(i*.21,y,.021,.206,height,.078,cedar[(i+10)%7]);
  for(const k of ends){
    sash(wall,panes,k*.8,y+.28,1.29,1.055,lit&&k<0?lamp:'#42505e');
    trim(k*1.775,y,.075,.136,height,.13,sill);
    for(let i=0;i<24;i++){
      const v=i*depth/24;
      fill(facade,k*1.76,y+v*pitch-.08,-v-depth/48,.155,height-(pitch-fall)*v+.09,depth/24+.004,cedar[(i+2)%7]);
    }
    slope(bits,x+k*1.89,y+pitch*depth/2+.067,z-side*depth/2,.265,.045,depth,-side*pitch,zinc);
  }
  slope(bits,x,y+.039,z+.115*side,3.84,.044,.38,-side*pitch,zinc);
  const d=depth+.29,mid=(depth-.29)/2;
  slope(bits,x,y+height+fall*mid,z-side*mid,3.99,.11,d,-side*fall,'#506867');
  for(let j=-4;j<=4;j++)slope(bits,x+j*.49,y+height+fall*mid+.083,z-side*mid,.044,.066,d,-side*fall,zinc);
  trim(0,y+height-.184,.275,4.03,.178,.105,sill);
  trim(0,y+height-.05,.291,4.09,.075,.122,zinc);
}
function stack(bits,x,y,z,pitch){
  slope(bits,x,y+.078,z,1.57,.077,1.14,-pitch,zinc);
  box(bits,x,y-.21,z,1.13,2.28,.72,'#9d8975');
  const bricks=['#974e39','#ab6b4a','#8c4935','#ae6957','#b76847'];
  for(let i=0;i<15;i++){
    const h=y-.144+i*.145;
    for(const k of ends){
      // Stretcher bond, with two half bricks at the ends of alternate courses.
      const n=i%2?4:3;
      let start=-.576;
      for(let j=0;j<n;j++){
        const size=n===4&&(j===0||j===3)?.192:.384;
        box(bits,x+start+size/2,h,z+.349*k,size-.009,.132,.084,bricks[(i+j*3+(k+1))%5]);
        start+=size;
      }
      for(let j=0;j<3;j++)box(bits,x+.55*k,h,z+(j-1)*.23,.071,.132,.219,bricks[(i+3*j+k+3)%5]);
    }
  }
  box(bits,x,y+1.99,z,1.42,.18,.975,'#aaa391');
  box(bits,x,y+2.16,z,1.29,.08,.87,iron);
  for(const k of ends){
    const v=x+k*.304;
    bits.add(pipe,matrixAt(v,y+2.434,z,.385,.44,.385),'#a46043');
    bits.add(pipe,matrixAt(v,y+2.61,z,.452,.113,.452),'#bf7858');
    bits.add(pipe,matrixAt(v,y+2.687,z,.32,.084,.32),iron);
    bits.add(pipe,matrixAt(v,y+2.762,z,.53,.068,.53),zinc);
  }
}

export function blackpineBunk(map,{q,count}){
  const model={facade:new Builder(),bits:new Builder(),panes:new Builder(),skin:new Builder(),steel:false,vents:[]};
  const w=q.x1-q.x0+1,d=q.y1-q.y0+1,x=q.x0+w/2,z=q.y0+d/2;
  const eave=count*FLOOR_H,span=w/2+.44,run=d/2+.43,pitch=.39;
  const {bits,skin}=model;
  walls(map,q,model,x,z,w,d,eave,pitch);
  slates(skin,x,z,span,run,eave,pitch);
  for(const side of ends){
    const edge=z+side*run;
    box(bits,x,eave-.206,edge-side*.19,span*2,.208,.42,bark);
    slope(bits,x,eave+.03,edge-side*.263,span*2,.137,.501,-side*pitch,post);
    box(bits,x,eave-.124,edge+side*.069,span*2+.08,.079,.154,zinc);
    box(bits,x,eave-.082,edge+side*.147,span*2+.08,.127,.045,iron);
    for(let i=-9;i<=9;i++)box(bits,x+i,eave-.139,edge+side*.124,.055,.174,.131,zinc);
    for(const k of ends){
      const gutter=x+k*(w/2-.416);
      bits.add(pipe,matrixAt(gutter,(eave-.30)/2+.083,edge-side*.215,.136,eave-.3,.136),zinc);
      bits.limb([gutter,eave-.43,edge-side*.215],[gutter,eave-.071,edge+side*.074],.135,zinc);
      for(const h of [.36,2.14,3.875])box(bits,gutter,h,edge-side*.25,.167,.051,.252,iron);
      slope(bits,x+k*span,eave+pitch*run/2-.074,z+side*run/2,.111,.224,run,-side*pitch,post);
      slope(bits,x+k*span,eave+pitch*run/2+.041,z+side*run/2,.195,.052,run,-side*pitch,zinc);
      dormer(model,x+k*4.86,z+side*(run-.70),side,eave+pitch*.7,pitch,k<0&&side>0);
    }
    for(let j=-12;j<=12;j++){
      slope(bits,x+j*.755,eave+run*pitch+.036,z+side*.103,.753,.073,.224,-side*pitch,iron);
    }
  }
  stack(bits,x+.4,eave+pitch*(run-2.18),z+run-2.18,pitch);
  return model;
}
