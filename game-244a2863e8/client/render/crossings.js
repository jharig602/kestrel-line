import { MAT } from '../../shared/sim/materials.js';

// Build curbs over the wet side of a causeway only. A real bank on the
// landward side or a junction interrupts the rail. Nothing blocks the lane.
export function crossings(map,b){
 if(map.land?.spans?.length)return;
 const {land,w,h,grid:{cells}}=map;
 const water=(x,y)=>x>0&&y>0&&x<w&&y<h&&cells[Math.floor(y)*w+Math.floor(x)]===MAT.VOID;
 const timber=map.id==='blackpine'||map.id==='mill';
 for(const {kind,points,r} of land.lines){
   if(!['road','rail','trail'].includes(kind))continue;
   for(let j=1;j<points.length;j++){
     const [x,y]=points[j-1],[u,v]=points[j],d=Math.hypot(u-x,v-y);
     if(d<3)continue;
     const dx=(u-x)/d,dy=(v-y)/d,angle=-Math.atan2(dy,dx);
     for(const side of [-1,1]){
       const point=(t,o)=>[x+.5+t*dx-dy*o*side,y+.5+t*dy+dx*o*side];
       const wet=t=>water(...point(t,r+1.1))&&water(...point(t,r+1.95));
       for(let t=0;t<d;t++){
         if(!wet(t))continue;
         const a=t;
         while(t<d&&wet(t))t++;
         const n=t-a;
         if(n<4)continue;
         const [X,Y]=point(a+n/2-.5,r+.55),wood=timber&&kind==='trail';
         b.box(X,-.38,Y,n,.49,.43,wood?'#78563d':'#686966',angle);
         for(const height of [.32,.67])b.box(X,height,Y,n,.095,.14,wood?'#987348':'#b4b4a8',angle);
         for(let k=0;k<=Math.ceil(n/3);k++){
           const [A,B]=point(a-.5+n*k/Math.ceil(n/3),r+.55);
           b.box(A,-.35,B,.17,1.18,.21,wood?'#523c2a':'#363e43',angle);
           b.box(A,.74,B,.21,.14,.23,k%2?'#e8dfbd':'#db8032',angle);
         }
       }
     }
   }
 }
}

// Mark the working end of each chamber. These are painted floor markings,
// not map labels, so they dim naturally with the rest of the scene.
export function mineBays(g,map,P){
 g.save();g.scale(P,P);
 for(const [i,{x,y,type}] of map.land.sites.entries()){
   const cool=['valve','pump','cross'].includes(type);
   g.save();g.translate(x+.5,y+.5);
   g.fillStyle='#1320289e';g.fillRect(-8.75,4,8,2.91);
   g.fillStyle=cool?'#85dbdac9':'#eebb62c9';
   g.fillRect(-8.75,3.78,8,.21);
   g.font='bold 19px sans-serif';g.scale(.1,.1);
   g.fillText(type.toUpperCase()+' 0'+(i+1),-82,62,69);
   g.restore();
   for(const s of [-1,1]){
     g.fillStyle='#16212b93';g.fillRect(x+5.75,y+s*5.6,3.3,.86);
     for(let k=0;k<11;k++){
       g.fillStyle='#94a5a28c';g.fillRect(x+5.85+k*.29,y+s*5.6+.07,.09,.71);
     }
   }
 }
 g.restore();
}

// Follow uninterrupted gallery walls. Stop at turns, doorways and the
// equipment bays, which carry their own pipework and hazard markings.
export function galleryPipes(map,b){
 if(map.land?.spans?.length)return;
 const {land,w,h,grid:{cells}}=map;
 const room=new Uint8Array(cells.length);
 for(const [x,y,rx,ry] of land.rooms)
   for(let j=y-ry;j<=y+ry;j++)room.fill(1,j*w+x-rx,j*w+x+rx+1);
 for(const turn of [false,true])for(const side of [-1,1]){
   const end=turn?h:w,step=side*(turn?1:w);
   for(let row=1;row<(turn?w:h)-1;row++){
     const beside=t=>{
       const i=turn?t*w+row:row*w+t;
       return !room[i]&&land.surface[i]===4&&cells[i]===MAT.OPEN&&cells[i+step]===MAT.ROCK;
     };
     for(let t=1;t<end-1;t++){
       if(!beside(t))continue;
       const start=t;
       while(t<end-1&&beside(t))t++;
       if(t-start<5)continue;
       const piece=(u,y,v,l,height,depth,color)=>{
         const z=row+.5+side*(.5-v);
         b.box(turn?z:u,y,turn?u:z,turn?depth:l,height,turn?l:depth,color);
       };
       for(const y of [.58,.9]){
         piece((start+t)/2,y,.085,t-start,.14,.18,y===.58?'#495656':turn?'#528588':'#b36839');
       }
       const n=Math.ceil((t-start)/4.8);
       for(let j=0;j<=n;j++){
         const u=start+.18+(t-start-.36)*j/n;
         piece(u,.14,.025,.23,1.19,.15,'#28363c');
         for(const y of [.54,.86])piece(u,y,.12,.13,.22,.22,'#87928f');
         if(j%3===0){
           piece(u,1.29,.12,.75,.22,.21,'#273234');
           piece(u,1.34,.24,.58,.13,.08,turn?'#9ad4cc':'#ffcf7f');
         }
       }
     }
   }
 }
}
