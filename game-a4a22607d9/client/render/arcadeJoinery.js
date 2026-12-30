// Shop fittings are on the street side of solid bays. The site owns its
// door swings and breakable glass, including glass on the narrow returns.
import {THREE,matrixAt} from './surface.js';
import {wall,openings,envelope,box,sides,eaveIce} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
export const brass='#b28c4e',oak='#68412c',iron='#353d41',cream='#e4d6bb',teal='#1b5152',glass='#344d59';
const cylinder=new THREE.CylinderGeometry(.5,.5,1,16);
export function turned(b,x,h,z,d,t,c){
  b.add(cylinder,matrixAt(x,h+t/2,z,d,t,d),c);
}
export function snow(m,x,y,z,w,d,load=.16){
  depositGrid(m,Math.max(4,Math.ceil(4*w)),Math.max(4,Math.ceil(4*d)),false,(u,v)=>{
    const X=x+w*(u-.5),Z=z+d*(v-.5),edge=Math.min(1,u*12,(1-u)*12,v*15,(1-v)*15);
    return {base:[X,y-.023,Z],depth:load*(.79+.21*edge+.09*Math.cos(4*X+7*Z)+.043*Math.cos(6*X-Z))};
  });
}
export function arc(b,point,start,end,count,r,c){
  let p=point(start);
  for(let i=1;i<=count;i++){
    const q=point(start+(end-start)*i/count);b.limb(p,q,r,c);p=q;
  }
}
// From this width up a doorway is for vehicles, open to GATE_H metres.
export const GATE=5,GATE_H=4.62;
export function shop(map,q,h,paint,trim,stone,style){
  const scene=envelope(q),{model,x,z,w,d}=scene,{bits,facade,panes}=model;
  const block=style==='ashlar',brick=style==='brick',rib=style==='ribbed';
  const F=z+d/2;
  for(const turn of [false,true])for(const s of sides){
    const W=turn?d:w;
    const {trim:put,fill}=wall(model,turn,s,x+(turn?s*w/2:0),z+(turn?0:s*d/2));
    const bays=openings(map,q,turn,s);
    for(const [j,{u,width:L,door,glass:window}] of bays.entries()){
      // A door for a train has its own frame, and no lintel at head height.
      if(door&&L>=GATE)continue;
      if(door||window){
        const a=window?.732:0;
        for(const k of sides){
          if(bays[j+k]?.door||bays[j+k]?.glass)continue;
          put(u+k*(L/2+.059),a,.091,.105,1.97-a,.173,trim);
          put(u+k*(L/2+.117),a,.068,.039,1.983-a,.15,stone);
        }
        put(u,1.912,.104,L+.34,.17,.208,stone);
        put(u,2.084,.122,L+.42,.049,.215,trim);
        if(window){
          put(u,.634,.089,L,.101,.182,stone);
          put(u,.614,.176,L,.055,.114,trim);
          fill(facade,u,0,.046,L,.63,.111,paint);
        }
        continue;
      }
      fill(facade,u,.001,.024,L,1.94,.09,paint);
      put(u,.016,.068,L,.27,.145,stone);
      put(u,.283,.091,L,.054,.169,trim);
      if(brick||block){
        const rows=block?4:10,step=1.59/rows,unit=step*(block?2.29:2.52);
        for(let j=0;j<rows;j++){
          for(let i=-(j%2)*.5;i*unit<L;i++){
            const a=Math.max(0,i*unit),b=Math.min(L,(i+1)*unit);
            if(b-a<.065)continue;
            const tint=new THREE.Color(paint).multiplyScalar(1.11+.14*Math.sin(j*33+i*52+u));
            fill(facade,u+(a+b-L)/2,.344+j*step,.077,b-a-.016,step-.012,.052,tint);
          }
        }
      }else if(rib){
        for(let i=.11;i<L;i+=.239)put(u-L*.5+i,.34,.08,.053,1.61,.077,trim);
      }else{
        for(let i=0;i<L;i++){
          const a=u-L/2+i+.5;
          put(a,.417,.077,.871,1.397,.085,stone);
          put(a,.47,.122,.769,1.289,.032,paint);
        }
      }
    }
    if(q.id==='customs'||q.id==='warehouse'){
      // Upper windows can sit directly over downstairs doors.
      const upper=q.id==='warehouse'?{w:map.w,floors:[map.floors[1]]}:map;
      for(const {u,width:L,glass:window} of openings(upper,q,turn,s)){
        if(!window){fill(facade,u,1.91,0,L,h-1.91,.161,paint);continue;}
        fill(facade,u,1.91,0,L,.946,.161,paint);
        fill(facade,u,4.194,0,L,h-4.194,.161,paint);
        for(const k of sides)put(u+k*(L/2+.097),2.772,.143,.156,1.593,.175,stone);
        for(const y of [2.739,4.193])put(u,y,.15,L+.509,.159,.343,stone);
      }
    }else if(bays.some(b=>b.door&&b.width>=GATE)){
      for(const {u,width:L,door} of bays){
        const from=door&&L>=GATE?GATE_H:1.91;
        fill(facade,u,from,0,L+.02,h-from,.161,paint);
      }
    }else fill(facade,0,1.91,0,W+.02,h-1.91,.161,paint);
    for(const [dy,t,reach,c] of [[.433,.15,.132,stone],[.269,.081,.185,trim],[.156,.157,.239,stone]])
      put(0,h-dy,reach*.5,W+reach*2,t,reach,c);
    for(const k of sides){
      // Corner windows turn onto the adjoining wall.
      if(['police','trades','toll','watch'].includes(q.id)&&(turn?k===1:s===1))continue;
      put(k*(W/2-.117),.018,.087,.216,h-.364,.178,trim);
      for(const y of [.245,1.872,h-.52])put(k*(W/2-.117),y,.107,.238,.11,.212,stone);
    }
  }
  const put=(u,y,f,l,t,b,c)=>box(bits,x+u,y,F+f,l,t,b,c);
  const pane=(u,y,f,l,t,b,c=glass)=>box(panes,x+u,y,F+f,l,t,b,c);
  const sign=(title,y,f,l,t,c,u=0)=>{
    put(u,y-.082,f-.184,l+.222,t+.155,.334,trim);
    put(u,y-.045,f-.057,l+.109,t+.091,.09,stone);
    model.sign=[title,x+u,y,F+f,l,t,c];
  };
  eaveIce(bits,x,z,w/2+.14,d/2+.13,h-.051);
  return {...scene,put,pane,sign,F,h};
}
export function flat({model,x,z,w,d,h},material,cap){
  model.steel=true;
  box(model.skin,x,h-.052,z,w+.13,.124,d+.109,material);
  for(const k of sides){
    box(model.bits,x+k*w/2,h,z,.21,.31,d+.26,cap);
    box(model.bits,x,h,z+k*d/2,w,.31,.21,cap);
    box(model.bits,x+k*w/2,h+.31,z,.275,.056,d+.27,iron);
    box(model.bits,x,h+.31,z+k*d/2,w,.056,.275,iron);
  }
  for(let j=1;j<w;j++)box(model.bits,x+j-w/2,h+.067,z,.049,.038,d-.11,iron);
  snow(model,x,h+.075,z,w-.16,d-.16,.225);
}
