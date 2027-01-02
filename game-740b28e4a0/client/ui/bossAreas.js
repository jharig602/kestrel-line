import { threat } from '../../shared/data/threat.js';

// Only public starting areas. Never read the raid's spawn roll, chosen hide,
// actor positions or deaths. Blackpine's second boss can start 8 tiles either
// side of a hide on each axis (see forestPosts).
export function bossAreas(map,now=Date.now()){
  if(!map.posts?.length||map.id==='practice')return [];
  const {chance,posts}=threat(map,now);
  const crew=posts.filter(p=>p.role==='boss');
  if(!chance||!crew.length)return [];
  // Either building, and all of it: which one is rolled when the raid starts.
  if(map.haunts?.length)return map.haunts.map(q=>({x:(q.x0+q.x1+1)/2,y:(q.y0+q.y1+1)/2,z:0,floors:q.floors,
    radius:Math.hypot(q.x1-q.x0+1,q.y1-q.y0+1)/2,box:[q.x0,q.y0,q.x1+1,q.y1+1]}));
  const forest=map.land?.hides?.length;
  const radius=forest&&crew.length>1?Math.hypot(8,8):7;
  return (forest?map.land.hides:crew).map(({x,y,z=0})=>({x,y,z,radius}));
}

export function highlights(g,areas,cam,z,overview,sector,w,h){
  const groups=[];
  g.save();
  for(const q of areas){
    if(!(q.floors||[q.z]).includes(z)&&!overview||sector&&q[sector.axis]>=sector.edge)continue;
    const {x,y}=cam.screen(q),r=Math.max(15,q.radius*cam.k);
    if(x < -r||y < -r||x>w+r||y>h+r)continue;
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'#ff4b2b88');glow.addColorStop(1,'#e7432b24');
    g.beginPath();
    if(q.box){
      const a=cam.screen({x:q.box[0],y:q.box[1]}),b=cam.screen({x:q.box[2],y:q.box[3]});
      g.rect(Math.min(a.x,b.x)-3,Math.min(a.y,b.y)-3,Math.abs(b.x-a.x)+6,Math.abs(b.y-a.y)+6);
    }else g.arc(x,y,r,0,2*Math.PI);
    g.fillStyle=glow;g.fill();g.lineWidth=1.5;
    g.strokeStyle='#ff9773';g.setLineDash([5,3]);g.stroke();
    // Merge only the screen-space badges. Both possible areas remain visible.
    if(!groups.some(p=>Math.hypot(x-p.x,y-p.y)<26))groups.push({x,y,floor:q.z});
  }
  g.restore();
  return groups;
}

export function skulls(g,groups,busy,labels,names,w,h,cam,map){
  g.save();
  let labelled=false;
  for(const p of groups){
    // Keep mission symbols, stairs, friendly markers and exit taps clear.
    let x,y,found=false;
    for(const radius of [0,26,40,54]){
      for(let i=0;i<(radius?12:1);i++){
        const a=i*Math.PI/6;
        x=p.x+radius*Math.cos(a);y=p.y+radius*Math.sin(a);
        if(x<12||y<12||x>w-12||y>h-12)continue;
        const world=cam.world({x,y});
        if(world.x<0||world.y<0||world.x>=map.w||world.y>=map.h)continue;
        if(!busy.some(([l,t,r,b])=>l<x+12&&r>x-12&&t<y+12&&b>y-12)){found=true;break;}
      }
      if(found)break;
    }
    if(!found)continue;
    busy.push([x-12,y-12,x+12,y+12]);
    if(names&&!labelled){
      labels.push({p:{x,y},priority:2,c:'#ffb69d',name:'Possible boss'+(p.floor?' · Floor '+(p.floor+1):''),offset:23});
      labelled=true;
    }
    g.save();g.translate(x,y);
    if(x!==p.x||y!==p.y){
      // Tuck the leader underneath nearby symbols.
      g.globalCompositeOperation='destination-over';
      g.beginPath();g.moveTo(0,0);g.lineTo(p.x-x,p.y-y);
      g.strokeStyle='#ffd3ae';g.lineWidth=2;g.stroke();
      g.globalCompositeOperation='source-over';
    }
    g.beginPath();g.arc(0,0,10.5,0,2*Math.PI);
    g.fillStyle='#561e18';g.fill();g.lineWidth=1.6;g.strokeStyle='#ff956a';g.stroke();
    g.fillStyle='#fff1ce';g.beginPath();g.arc(0,-1,6.4,0,Math.PI*2);
    g.roundRect(-3.9,2,7.8,5.2,1.3);g.fill();
    g.fillStyle='#431915';
    for(const d of [-1,1]){
      g.beginPath();g.ellipse(2.8*d,-.7,2.1,1.85,-.3*d,0,Math.PI*2);g.fill();
      g.fillRect(1.25*d-.5,4.9,1,2.5);
    }
    g.beginPath();g.moveTo(0,1);g.lineTo(1.25,3.4);g.lineTo(-1.25,3.4);g.fill();
    g.restore();
  }
  g.restore();
}
