import {approaches} from './approaches.js';
// Shared by the survey and the ground texture. Keep bend radii inside the
// cleared corridor. Lay all the edges before filling the intersecting lanes.
function curve(points,r){
 const path=new Path2D();
 path.moveTo(...points[0]);
 for(let j=1;j<points.length-1;j++){
  const [x,y]=points[j],near=([u,v])=>{
   const t=Math.min(.4,r/Math.max(.01,Math.hypot(u-x,v-y)));
   return [x+(u-x)*t,y+(v-y)*t];
  };
  path.lineTo(...near(points[j-1]));
  path.quadraticCurveTo(x,y,...near(points[j+1]));
 }
 path.lineTo(...points.at(-1));
 return path;
}
export function roadPaint(g,map,P,chart=false){
 approaches(g,map,P,chart);
 g.save();g.scale(P,P);g.translate(.5,.5);g.lineJoin='round';
 const ice=['relay','resort'].includes(map.id),lanes=[],rails=[],drives=[];
 const stroke=(path,w,color,dash=[],cap='round')=>{
  g.lineWidth=w;g.lineCap=cap;g.strokeStyle=color;g.setLineDash(dash);g.stroke(path);
 };
 for(const {points,r,kind,approach} of map.land.lines){
  if(kind==='water'||kind==='alcove')continue;
  const path=curve(points,kind==='gallery'?1.5:kind==='trail'?3:6);
  const entry={path,points,r,kind,approach};
  if(kind==='rail')rails.push(entry);
  else if(kind==='trail'||kind==='drive')drives.push(entry);
  else lanes.push(entry);
 }
 // Keep gravel below the asphalt at T junctions. Cut the same lane
 // envelopes from the service paths, on both ground and survey.
 const roads=lanes.filter(l=>l.kind!=='gallery');
 function exclude(l){
   for(const other of roads){
     if(l===other)continue;
     for(let j=1;j<other.points.length;j++){
       const [a,b]=other.points[j-1],[x,y]=other.points[j];
       const cut=new Path2D();cut.rect(-2,-2,map.w+4,map.h+4);
       const edge=Math.atan2(y-b,x-a),R=other.r-.3;
       cut.moveTo(a+R*Math.cos(edge+Math.PI/2),b+R*Math.sin(edge+Math.PI/2));
       cut.arc(a,b,R,edge+Math.PI/2,edge+Math.PI*1.5);
       cut.arc(x,y,R,edge-Math.PI/2,edge+Math.PI/2);cut.closePath();
       g.clip(cut,'evenodd');
     }
   }
 }
 g.save();exclude(null);
 for(const {path} of drives)stroke(path,5.7,ice?'#4d647733':'#44321e3a');
 for(const {path} of drives)stroke(path,4.8,ice?'#78868e68':'#59463565');
 for(const {path} of drives){
  stroke(path,3.95,ice?'#ccd3d598':'#aa916c8c');
  stroke(path,2.55,'#41312857');stroke(path,1.4,ice?'#d6dcdd75':'#b6a37c7b');
 }
 g.restore();
 if(!chart)for(const {path,r} of roads){
  stroke(path,r*2+2.1,ice?'#5164772d':'#49372142');
  stroke(path,r*2+1.18,'#281e1b38');
 }
 for(const {path,r,approach} of roads)stroke(path,r*2+.55,ice?'#dae5eaa2':'#84766278',[],approach?'butt':'round');
 for(const {path,r,approach} of roads)stroke(path,r*2-.14,ice?'#aebbc196':'#b3a7945c',[],approach?'butt':'round');
 for(const {path,r,points,approach} of roads){
  stroke(path,r*2-.86,chart?'#60635f':'#42474873',[],approach?'butt':'round');
  if(!chart){
   // Pairs of worn wheel paths with a little binder left between them.
   stroke(path,r*1.41,'#1c1e221e');
   stroke(path,r*1.19,'#79746723');
   stroke(path,r*.65,'#13171924');
   stroke(path,r*.44,'#73757636');
  }
  if(approach){
   const [x,y]=points[0],[a,b]=points[1],angle=Math.atan2(b-y,a-x);
   g.save();g.translate(x,y);g.rotate(angle);
   // Carry the original asphalt through the mouth, with a stop bar on the inbound lane.
   g.fillStyle=chart?'#5e605b':'#565a57ac';g.fillRect(-2,1-r,4,r*2-2);
   g.fillStyle='#eee1bba0';g.fillRect(3,.5,.32,r-1.35);g.restore();
  }
 }
 // Break up striping at junctions, including T junctions and crossings.
 for(const l of lanes){
  const {path,r,kind}=l;
  if(kind==='gallery'){
   if(!chart){
     stroke(path,2*r-.18,'#14232868');
     stroke(path,2*r-.61,'#8c9c9939');
     stroke(path,2*r-1.12,'#2230383c',[.18,2.9],'butt');
   }
   stroke(path,.6,'#3d372fa0');stroke(path,.32,'#ffca72cf',[2,2],'butt');continue;
  }
  if(kind==='runway'){
   stroke(path,10,'#ede8d3ac',[.72,24],'butt');
   stroke(path,.6,'#f3ead5',[6,4],'butt');continue;
  }
  g.save();
  exclude(l);
  if(!chart){
    for(const side of [-1,1]){
      for(let j=1;j<l.points.length;j++){
        const [x,y]=l.points[j-1],[a,b]=l.points[j],n=Math.hypot(a-x,b-y);
        if(n<9)continue;
        const dx=(a-x)/n,dy=(b-y)/n,v=side*(r-.94);
        const mark=new Path2D();
        mark.moveTo(x+dx*3-dy*v,y+dy*3+dx*v);
        mark.lineTo(a-dx*3-dy*v,b-dy*3+dx*v);
        stroke(mark,.21,'#e6dcc090',[],'butt');
      }
    }
  }
  g.lineDashOffset=l.approach?3:0;
  stroke(path,chart?.36:.26,'#ebd8a0bb',[2.9,4.1],'butt');
  g.restore();
 }
 for(const {path} of rails){
  stroke(path,4.1,'#554d40d6');stroke(path,3.32,'#30251f',[.44,.7],'butt');
  stroke(path,2.22,'#b7ab99');stroke(path,1.66,'#3a332c');
  stroke(path,1.45,'#574f44',[.44,.7],'butt');
 }
 g.restore();
}
