import {THREE,FLOOR_H,matrixAt} from './surface.js';
import {box,sides,envelope,openings,wall,eaveIce} from './blackpineJoinery.js';
import {turned,snow,iron} from './arcadeJoinery.js';
const coat='#d6d6c8',red='#a83d29',top='#485357',deck='#657b72',zinc='#7c8586',ochre='#d89836';
const ring=new THREE.TorusGeometry(.346,.084,8,32);

// Three deck levels. On the lower two the paired south hatches remain
// open. The chart room has a different breakable pane layout above them.
export function wheelhouse(map,{q,count}){
  const {model,x,z,w,d}=envelope(q),{skin,bits,facade,panes}=model;
  const h=FLOOR_H*count+.223;
  model.steel=true;
  for(const side of sides)for(const turn of [true,false]){
    const span=turn?d:w;
    const {trim,fill,point}=wall(model,turn,side,x+(turn?side*w*.5:0),z+(turn?0:side*d*.5));
    for(let floor=0;floor<count;floor++){
      const y=floor*FLOOR_H;
      const parts=openings({w:map.w,floors:[map.floors[floor]]},q,turn,side);
      for(const {u,width:L,glass,door} of parts){
        if(door||glass){
          if(glass){
            fill(facade,u,y,.034,L,.681,.131,coat);
            trim(u,y+.662,.104,L+.18,.08,.192,top);
          }
          for(const s of sides)trim(u+s*(L/2+.051),y+(glass?.657:.011),.083,.094,glass?1.277:1.926,.154,zinc);
          trim(u,y+1.916,.118,L+.243,.097,.275,door?ochre:top);
          continue;
        }
        fill(facade,u,y,.018,L,1.944,.142,coat);
        if(floor===2){
          const n=Math.max(1,Math.round(L/1.33));
          for(let j=0;j<n;j++){
            const c=u-L/2+(j+.5)*L/n;
            trim(c,y+.674,.118,L/n-.07,1.236,.091,top);
            fill(panes,c,y+.781,.178,L/n-.215,1.029,.054,'#304957');
            trim(c,y+1.816,.258,L/n-.041,.065,.263,zinc);
          }
        }else{
          trim(u,y+.046,.071,L,.171,.084,floor?deck:red);
          for(let j=1;j<L;j+=2){
            const v=u+j-L/2;
            trim(v,y+.349,.09,.037,1.427,.059,zinc);
          }
        }
      }
      fill(facade,0,y+1.913,.017,span+.186,.338,.172,coat);
      trim(0,y+2.007,.153,span+.699,.132,.47,floor===2?red:top);
      trim(0,y+2.14,.163,span+.722,.084,.496,coat);
    }
    trim(0,h-.162,.238,span+.934,.17,.602,coat);
    const n=Math.round(span/1.61);
    for(let i=0;i<=n;i++)trim(span*(i/n-.5),h,.334,.057,.948,.056,zinc);
    for(const y of [.47,.927])trim(0,h+y,.337,span+.716,.047,.05,coat);
    if(!turn)for(const s of sides){
      const u=6.537*s;
      bits.add(ring,matrixAt(...point(u,1.117,.236),1,1,1),red);
      for(const t of sides){
        trim(u+t*.342,1.049,.248,.184,.137,.17,coat);
        trim(u-.062,1.117+t*.341-.084,.249,.132,.165,.17,coat);
      }
    }
  }
  box(skin,x,h-.175,z,w+.967,.295,d+.965,deck);
  box(bits,x,h-.056,z,4.267,.517,3.647,coat);
  snow(model,x,h+.461,z,4.233,3.62);
  snow(model,x,h-.027,z,w+.876,d+.889,.187);
  for(const s of sides){
    const X=x+s*5.209,Z=z-2.46;
    const bands=[[-.03,.60,2.474,top],[.57,1.791,2.224,red],[2.361,.62,2.218,coat],[2.981,.573,2.228,red],[3.554,.738,2.251,iron],[4.292,.127,2.421,zinc],[4.419,.023,2.048,'#1e2527']];
    for(const [y,t,r,c] of bands)turned(bits,X,h+y,Z,r,t,c);
    for(let j=0;j<4;j++){
      turned(bits,X+.53*Math.cos(j*1.571),h+4.412,Z+.53*Math.sin(j*1.571),.48,.276,iron);
    }
    model.vents.push([X,h+4.694,Z]);
    bits.limb([X,h+.166,z+3.642],[x,h+6.736,z],.054,top);
    // Radar console and wing compasses.
    turned(bits,X,h-.03,z+3.642,.661,.793,top);
    turned(bits,X,h+.793,z+3.642,.894,.353,coat);
    turned(bits,x+s*1.681,h+.455,z-.262,.119,3.868,zinc);
  }
  for(let j=0;j<3;j++){
    const y=h+.456+2.443*j;
    turned(bits,x,y,z,.409-j*.108,2.448,coat);
    box(bits,x,y+2.044,z,6-j*1.741,.128,.313,coat);
    for(const s of sides){
      bits.limb([x,y+1.197,z],[x+s*(2.215-.656*j),y+2.051,z],.066,zinc);
      turned(bits,x+s*(2.888-j*.871),y+2.172,z,.133,.218,s===1?red:deck);
    }
  }
  turned(bits,x,h+7.788,z,.349,.203,ochre);
  box(bits,x,h+7.991,z,2.693,.281,.316,coat);
  eaveIce(bits,x,z,w/2+.413,d/2+.417,h-.121);
  return model;
}
