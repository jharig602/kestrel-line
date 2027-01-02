// Exterior scenery only. Distances are measured outwards from a map side.
// Curves begin tangent to the last stretch of paving on the playable deck.
import {bandAt} from '../../shared/world/border.js';
import {roadZ} from './valley.js';
import {roll} from './wild.js';

const roads={
 garrison:[['N',100.5,9,-1],['S',100.5,9,1],['E',68.5,9,-1],['W',68.5,9,1]],
 checkpoint:[['N',130.5,7,1],['S',127.5,7,-1]],
 freight:[['S',67.5,7,1],['E',143.5,3,-1],['W',145.5,7,1]],
 mill:[['N',34.5,7,-1],['N',138.5,7,1],['E',72.5,7,1],['S',42.5,7,1],['S',114.5,7,-1],['W',79.5,9,-1]],
 resort:[['S',98.5,9,1]],relay:[['W',85.5,7,-1]]
};
const bend=d=>.012*d*d/(1+.026*d);
const smooth=x=>Math.min(1,Math.max(0,x))**2*(3-2*Math.min(1,Math.max(0,x)));
export function approach(map,x,y,profile,reach=1){
 let best=20;
 if(map.id==='checkpoint'&&(x<=reach||x>=map.w-reach)){
   const offset=y-roadZ(x);
   best=Math.min(best,Math.abs(offset)-4.6);
   if(profile){profile.offset=offset;profile.width=9.2;}
 }
 for(const [side,centre,width,sign] of roads[map.id]||[]){
   const d=side==='N'?-y:side==='S'?y-map.h:side==='E'?x-map.w:-x;
   if(d< -reach)continue;
   const a=side==='N'||side==='S'?x:y;
   const offset=a-centre-sign*bend(Math.max(0,d)),edge=Math.abs(offset)-width*.5;
   if(edge<best){
     best=edge;
     if(profile){profile.offset=offset;profile.width=width;}
   }
 }
 return best;
}
// The first road knot may be several metres inside the boundary. Fill
// that short gap visually, without touching the host's surface cells.
export function atEntrance(map,x,y){
 return Math.min(x,y,map.w-x,map.h-y)<4.5 && approach(map,x,y,null,4.5)<0;
}
export function yard(map,x,y){
 return map.id==='freight'&&(y>11&&y<103&&(x<=1||x>=map.w-1)||y>=map.h-1&&x>182&&x<246);
}

// Preserve the height and surface of the hazard strips and water. Fade
// up into uneven shoulders instead of ending every hillside at one height.
export function backdrop(map,x,y,h,wet,lane){
 const d=Math.max(-x,-y,x-map.w,y-map.h);
 if(d<0||wet||map.id==='checkpoint'||bandAt(map.grid,x,y))return h;
 const large=roll(x*.084,y*.093),small=roll(x*.42,y*.51);
 if(map.id==='tunnels')return h+smooth(d/9)*(.48+.71*large+.23*small);
 if(yard(map,x,y))return h;
 const alpine=map.id==='relay'||map.id==='resort';
 const crest=map.id==='quarry'?Math.floor((d+3*small+2*large)/6)*1.22:
   (alpine?12:map.id==='blackpine'?8:4.5)*(1+.6*large+.21*small)*smooth((d-5)/34);
 const rise=(crest+small*.56*smooth(d/9))*(y>=map.h?.29:1);
 const road=Math.min(d*.042,1.2)-.035;
 return road+(h+rise-road)*smooth((lane+.8)/5.4);
}

const dark='#262e33',metal='#525f61',light='#d6d4bf',amber='#df9833',red='#98442e',wood='#735237';
export function outskirts(map,b,hash,sample){
 const {id,w,h}=map;
 const box=(...a)=>b.box(...a);
 const rod=(...a)=>b.limb(...a);
 const sides=[-1,1];
 // Mark long-distance routes with paired reflectors and sagging feeder
 // wires. Never put uprights in a traversable warning band.
 for(const [side,centre,width,sign] of roads[id]||[]){
  const pos=(d,s)=>{
    const u=centre+sign*bend(d)+s*(width*.5+1.15);
    return side==='W'?[-d,u]:side==='E'?[w+d,u]:[u,side==='N'?-d:h+d];
  };
  let last;
  for(let d=4;d<38;d+=6)for(const s of sides){
    const [x,y]=pos(d,s),p=sample(x,y);
    if(p.wet>.04||bandAt(map.grid,x,y))continue;
    if(s===sign&&d%12===4){
      const a=p.h+4.33;
      box(x,p.h-.27,y,.17,4.72,.17,wood);
      const along=side==='N'||side==='S';
      box(x,a-.24,y,along?1.42:.16,.12,along?.16:1.42,metal);
      for(const end of sides){
        const dx=along?end*.57:0,dy=along?0:end*.57;
        rod([x,a-.79,y],[x+dx,a-.22,y+dy],.054,metal);
        box(x+dx,a-.12,y+dy,.099,.225,.099,'#96a9a0');
      }
      box(x,a-.27,y,.21,.063,.21,dark);
      if(last){
        const [X,A,Y]=last;
        for(const end of sides){
          const dx=along?end*.57:0,dy=along?0:end*.57;
          const at=t=>[X+(x-X)*t+dx,A+(a-A)*t+.084-2.1*t*(1-t),Y+(y-Y)*t+dy];
          for(let i=0;i<6;i++)rod(at(i/6),at((i+1)/6),.026,dark);
        }
      }
      last=[x,a,y];
    }else{
      box(x,p.h-.16,y,.118,1,.118,light);
      box(x,p.h+.57,y,.13,.18,.13,dark);
      box(x,p.h+.61,y,.14,.089,.14,s===1?amber:'#eee5cf');
    }
  }
 }
 if(id==='freight'){
   // Navigation dolphins and anchored channel floats, clear of the
   // working cranes and the freighter's footprint.
   for(const [x,y] of [[11,-3],[44,-7],[77,-4],[107,-12],[152,-6],[179,-12],[225,-5],[248,-9]]){
    const colour=x<128?red:'#397b68';
    box(x,-.41,y,.96,.46,.96,dark,.3);
    box(x,-.14,y,.83,.42,.83,colour,.3);
    box(x,.28,y,.58,.12,.58,light,.3);
    for(const s of sides)rod([x+s*.28,.4,y],[x+s*.12,1.22,y],.078,colour);
    box(x,1.2,y,.32,.17,.32,colour);box(x,1.37,y,.2,.17,.2,'#ffca77');
   }
   // Corrugated freight stacks, corner castings and locking rods.
   const container=(x,y,a,c)=>{
    box(x,a,y,6,2.48,2.36,c);
    box(x,a+2.48,y,6.06,.082,2.41,metal);
    for(let i=-8;i<=8;i+=x>=w+17||x<=-25?4:2){
     box(x+i*.33,a+2.55,y,.085,.042,2.14,c);
     box(x+i*.33,a+.15,y+1.176,.067,2.22,.059,metal);
    }
    for(const s of sides){
     box(x+2.94*s,a,y+1.18,.13,2.6,.13,dark);
     for(const j of [-.86,-.27,.27,.86])box(x+s*3,a+.14,y+j,.061,2.25,.068,light);
    }
    box(x+2.15,a+1.56,y+1.21,.62,.4,.041,light);
   };
   const colours=[red,'#3a5c68','#887b52','#54675b','#914b39','#a59c80'];
   for(const x of [-19,-27,w+8,w+17,w+25])for(let y=16;y<98;y+=4){
    const r=hash(x,y);
    if(r<.33||y>39&&y<49||y>64&&y<73)continue;
    for(let i=0;i<1+Math.floor(2.48*r);i++)container(x,y,-.09+2.59*i,colours[Math.floor(6*hash(x+8*i,y))]);
   }
   for(let x=188;x<243;x+=8)for(const y of [h+6,h+11])if(hash(x,y)>.18)
    container(x,y,-.1,colours[Math.floor(hash(y,x)*6)]);
   for(const x of [-23,w+13])for(const y of [42,69,99]){
    box(x,-.1,y,.24,7.75,.24,metal);
    box(x,7.55,y,3.22,.19,.29,dark);
    for(const s of sides){
     rod([x,6.38,y],[x+s*1.37,7.6,y],.098,metal);
     box(x+s*1.34,7.27,y,.69,.29,.55,light);
    }
   }
 }
 // Unoccupied alpine lodges, mill sheds and repeater huts. Seat their
 // foundations on the high side of the sampled grade, with a stone skirt.
 const buildings=sites(map);
 for(const [x,y] of buildings[id]||[]){
   const house=id==='resort',L=house?8:10,D=house?5:6;
   const corners=sides.flatMap(s=>sides.map(t=>sample(x+s*L/2,y+t*D/2)));
   if(corners.some(p=>p.wet>.01))continue;
   const a=Math.max(...corners.map(p=>p.h)),lo=Math.min(...corners.map(p=>p.h))-.44;
   box(x,lo,y,L,a-lo+.12,D,metal);
   box(x,a,y,L,3.18,D,house?wood:'#737a76');
   for(const s of sides)for(const i of [-1,1]){
    box(x+i*2.49,a+1.11,y+s*D*.5,1.67,1.4,.12,light);
    box(x+i*2.49,a+1.19,y+s*(D*.5+.045),1.48,1.24,.12,'#23333a');
    box(x+i*2.49,a+1.17,y+s*(D*.5+.12),.085,1.3,.06,metal);
   }
   box(x,a,y+D*.5,1.21,2.42,.18,dark);
   const rise=house?2.24:.73;
   for(const s of sides){
    const p=[x,a+3,y+s*(D/2+.44)],q=[x,a+3+rise,y];
    const tint=house?'#704035':'#4e626e';
    for(let i=-5;i<=5;i++){
     const dx=i*L/10;
     rod([x+dx,p[1],p[2]],[x+dx,q[1],q[2]],.092,metal);
    }
    const half=L*.5+.47;
    const A=[x-half,p[1],p[2]],B=[x+half,p[1],p[2]],C=[x+half,q[1],y],E=[x-half,q[1],y];
    const len=Math.hypot(rise,D/2+.44);
    b.quad(...(s>0?[A,B,C,E]:[E,C,B,A]),[0,(D/2+.44)/len,s*rise/len],[[0,0],[1,0],[1,1],[0,1]],house?[.19,.067,.034]:[.074,.11,.134]);
    // Fill each gable with timber or corrugated sheeting.
    if(s===1)for(let i=0;i<9;i++)box(x,a+3+i*rise/9,y,L,rise/9+.01,D*(1-i/9),tint);
   }
   box(x-2.6,a+3.18,y,.72,rise+.66,.75,dark);
   box(x-2.6,a+3.77+rise,y,.91,.15,.91,metal);
 }
}

const lots=new WeakMap();
function sites(map){
 if(lots.has(map))return lots.get(map);
 const {w,h}=map,buildings={
   resort:[[27,-17],[64,-24],[w+16,88],[-19,55],[132,h+13]],
   relay:[[34,-17],[w+18,61],[77,h+19]],
   mill:[[-16,28],[61,-15],[w+16,104],[155,h+14]]
 };
 lots.set(map,buildings);
 return buildings;
}
export function exteriorPlant(map,wild,hash,X,Y,up,wet,d,lane){
 const {id,w,h}=map;
 const k=hash(X+1,Y+7),r=hash(Y,X+3),s=hash(X-8,Y+4);
 const belt=bandAt(map.grid,X,Y),front=Y>h&&Y<h+8;
 if(d<.5||lane<.9||wet>.84)return;
 if(id==='tunnels'){
   if(k<.104&&d<12)wild.add('stone',X,Y,up-.12,{size:1.29+r*2.2,tall:.43+.95*s});
   return;
 }
 if(yard(map,X,Y))return;
 if(id==='freight'&&Y<13)return;
 if(wet>.035){
   if(k<.38)wild.add('stone',X,Y,up-.08,{size:.66+1.29*r,tall:.31+.7*s});
   return;
 }
 // Keep slopes facing the camera low. The hazard band only receives
 // thin grass, leaving the silhouettes of warning signs unobstructed.
 const patch=roll(X*.32,Y*.23)+.36*roll(Y*.69,X*.48);
 if(belt||lane<1.9||d<2.7){
   const swale=roll(X*1.54+19,Y*1.31-67);
   if(k<.48+patch*.32+swale*.25){
     const size=.66+r*.64+.31*swale;
     wild.add('grass',X,Y,up-.024,{size,tall:size*(.42+s*.34)});
   }
   return;
 }
 if((sites(map)[id]||[]).some(([x,y])=>Math.abs(x-X)<7&&Math.abs(y-Y)<5))return;
 const stone=id==='quarry'||id==='relay'&&patch<-.1;
 if(stone&&k<(d>13?.11:.22)+patch*.09){
   wild.add('stone',X,Y,up-.12,{size:1.38+r*2.45,tall:(front?.7:1.72)*(.47+s)});return;
 }
 const grove=id==='blackpine'||id==='resort';
 if(!front&&d>3.8&&patch>-.32&&k<(grove?.15:.102)+patch*.08){
   // Use the full branch and leaf meshes where the raid camera can
   // approach a crown. Keep the lighter groves for the distant hills.
   wild.tree(X,Y,up-.16,d>9+r*4);
   if(d<13&&s<.63)wild.add('juniper',X,Y,up-.043,{size:.8+r*.62,tall:.64+r*.37});
 }else if(k<(d>17?.15:.43)+patch*.14){
   const kind=s<.25?'stone':s<.54?'grass':s<.8?'juniper':'thicket';
   const size=.71+1.29*r;
   wild.add(kind,X,Y,up-.061,{size,tall:size*(front?.57:.94)});
 }
}
