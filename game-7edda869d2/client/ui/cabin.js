import { guestEquipment } from '../render/shelterOutdoor.js';
import { games, visiblePrize } from '../../shared/data/diversions.js';
import { makeRng } from '../../shared/core/rng.js';
import { rooms } from '../render/shelterRooms.js';
import { stations as furnish } from '../render/shelterKit.js';
import { joinery } from '../render/shelterJoinery.js';
import { prizes } from '../render/shelterPrizes.js';

// Immediate illustration for first load and devices without WebGL. It uses
// the same station builders, camera direction and door openings as the mesh.
const az=Math.atan2(1.94,21), el=Math.atan2(22,Math.hypot(1.94,21));
const A=Math.cos(az),B=Math.sin(az),C=Math.cos(el),D=Math.sin(el);
export function cabin(canvas,stations,preview,profile={},guest=null){
  const wide=!!stations.grounds;
  const scale=guest?64:wide?24:1100/29.5;
  const width=guest?224:wide?2160:1100,height=guest?224:wide?1344:760;
  const project=(x,y,z)=>{
    if(!guest){x-=wide?17:0;z+=wide?15:2.85;}
    return [width/2+scale*(x*A-z*B),height/2+scale*((x*B+z*A)*D-(y-.1)*C)];
  };
  const g=canvas.getContext('2d'),rng=makeRng(308);
  if(wide||guest){canvas.width=width;canvas.height=height;}
  else {canvas.width=1320;canvas.height=912;g.scale(1.2,1.2);}
  const list=[],lights=[];
  function path(points,c,alpha=1){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fillStyle=c;g.globalAlpha=alpha;g.fill();g.globalAlpha=1;
  }
  function quad(x,y,z,w,d,c,a=0){
    const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2;
    const ex=Math.sin(a)*d/2,ez=Math.cos(a)*d/2;
    const pts=[[x-dx-ex,z-dz-ez],[x+dx-ex,z+dz-ez],[x+dx+ex,z+dz+ez],[x-dx+ex,z-dz+ez]];
    return pts.map(([u,v])=>project(u,y,v));
  }
  function item(x,y,z,draw){list.push([(x*B+z*A)*C+y*D,draw]);}
  function box(x,y,z,w,h,d,c,a=0){
    if(Math.max(w,h,d)<.044)return;
    const top=quad(x,y+h,z,w,d,c,a);
    const face=([u,v],[p,q],shade)=>{
      const l=h*C*scale,points=[[u,v],[p,q],[p,q+l],[u,v+l]];
      path(points,c);path(points,'#0c1420',shade);
    };
    item(x,y+h*.64,z+d*.34,()=>{
      if(h>.025){
        face(top[1],top[2],.42);face(top[2],top[3],.23);
      }
      path(top,c);
    });
  }
  function round(x,y,z,w,h,d,c,a=0,tilt=0){
    if(Math.max(w,h,d)<.031)return;
    item(x,y,z,()=>{
      g.beginPath();g.ellipse(...project(x,y,z),w*scale,(tilt?h:h*C+d*D)*scale,a,0,Math.PI*2);
      g.fillStyle=c;g.fill();
    });
  }
  function tube(x,y,z,r,h,c){
    if(r<.023&&h<.12)return;
    item(x,y+h*.66,z,()=>{
      const [a,b]=project(x,y+h,z);
      g.fillStyle=c;g.fillRect(a-r*scale,b,2*r*scale,h*C*scale);
      g.beginPath();g.ellipse(a,b,r*scale,r*scale*D,0,0,2*Math.PI);g.fill();
    });
  }
  function bar(a,b,w,c){
    if(w<.025)return;
    item(...a.map((v,i)=>(v+b[i])*.5),()=>{
      g.lineWidth=w*scale;g.strokeStyle=c;g.beginPath();g.moveTo(...project(...a));g.lineTo(...project(...b));g.stroke();
    });
  }
  const tools={box,round,tube,bar,neon:bar,flag:(a,b,c,color)=>item(...a,()=>path([a,b,c].map(p=>project(...p)),color)),
    shine:(x,y,z,r,colour='255,160,76')=>lights.push([x,y,z,r,colour]),light:()=>{},
    lit:(x,y,z,w,h,d,c='#fff0bb')=>box(x,y,z,w,h,d,c)};
  if(guest){
    guestEquipment(tools,guest);
    list.sort((a,b)=>a[0]-b[0]);
    for(const [,paint] of list)paint();
    return;
  }
  g.fillStyle='#485f7b';g.fillRect(0,0,width,height);
  if(wide){
    for(const [x,z,w,d] of [[-14.6,-3,3.3,30],[-7.3,10.6,16,3],[-7.4,-16.4,16,3],[-2.9,-16,5,21]]){
      path(quad(x,-.46,z,w,d),'#a4b1b9',.54);
    }
    path(quad(23.75,-.46,-30.5,54,20),'#778d9e');
    for(let i=0;i<145;i++){
      const x=rng.range(-29,62),z=rng.range(-42,22);
      if(x> -18&&x<55&&z> -47&&z<14&&(x<14||z< -10))continue;
      const [u,v]=project(x,0,z);
      for(let k=0;k<6;k++){
        const r=40-5*k;
        path([[u-r,v-10*k],[u,v-10*k-55],[u+r,v-10*k]],k%2?'#162d35':'#1f3e42');
      }
    }
  }
  for(let j=0;j<2400;j++){
    g.fillStyle=j%2?'#bfcfea28':'#1926402a';g.fillRect(rng.next()*width,rng.next()*height,rng.range(1,5),1.3);
  }
  for(let j=0;j<49;j++)path(quad(0,0,-4.47+j*.253,24,.25),'rgb('+rng.range(94,114)+' 68 53)');
  for(const [x,w] of [[-9.814,4.58],[2.931,18.34]])path([project(x-w/2,0,-4.6),project(x+w/2,0,-4.6),project(x+w/2,2.46,-4.6),project(x-w/2,2.46,-4.6)],'#533325');
  for(const x of [-9.09,-4.18,1.35,10.36])box(x,1.04,-4.43,2.14,1.18,.075,'#8aabbd');
  for(const x of [-12,12])for(let i=0;i<32;i++)box(x,0,-4.465+i*.391,.232,2.46,.394,'#6a4934');
  for(const x of [-6.53,6.53])box(x,0,7.78,11.16,.38,.26,'#55382a');
  for(let j=0;j<3;j++)box(0,-.47,8.02+j*.38,2.25,.38-j*.12,.39,'#83593a');
  box(-4.31,0,4.956,1.21,2.08,.96,'#1f4350');
  box(-4.31,1.15,5.45,.93,.672,.016,'#55b6ca');
  rooms(tools,stations,rng);joinery(tools);furnish(tools,stations);
  prizes(tools,games.filter(p=>visiblePrize(profile,p.id)).map(p=>p.id));
  list.sort((a,b)=>a[0]-b[0]);for(const [,paint] of list)paint();
  g.globalCompositeOperation='screen';
  for(const [x,y,z,r,c] of lights){
    const [a,b]=project(x,y,z),w=r*scale;
    const glow=g.createRadialGradient(a,b,0,a,b,w);
    glow.addColorStop(0,'rgba('+c+',.65)');glow.addColorStop(1,'rgba('+c+',0)');
    g.fillStyle=glow;g.fillRect(a-w,b-w,w*2,w*2);
  }
  g.globalCompositeOperation='source-over';
  if(wide){
    const origin=project(0,0,0), axis=(...p)=>project(...p).map((v,i)=>v-origin[i]);
    return {origin,east:axis(1,0,0),south:axis(0,0,1),up:axis(0,1,0),frame:90,grounds:canvas};
  }
}
