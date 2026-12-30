import {flightAt,COUNT,RUN,STEP,GOING,RISE} from '../../shared/world/flights.js';

// The upper deck has a real three-cell opening. Its lower flight is
// already visible except at the basement, rendered in a separate scene.
export function stairFlight(b,map,z,x,y,up) {
 const zone=!map.floors[z].basement&&map.zones?.find(q=>!q.z&&x>q.x0&&x<q.x1&&y>q.y0&&y<q.y1);
 const hotel=map.id==='resort'&&zone?.id==='hotel';
 const office=map.id==='checkpoint'&&['print','flats'].includes(zone?.id);
 const stone=hotel?'#c7ae87':office?'#828d88':'#59646a', trim=hotel?'#deab57':office?'#b99459':'#efb33e';
 const iron=hotel?'#57342a':'#25323a',mid=hotel?'#892032':office?'#3b6367':'#879399';
 const flight=flightAt(map,x+.5,y+.5,z);
 if(!flight)return;
 const {dx,dy,x:X,y:Y}=flight;
 const start=-RUN/2,end=RUN/2,theta=Math.atan2(-dy,dx);
 const base=up?0:-RISE;
 const point=(u,h,v)=>[X+dx*u-dy*v,h+base,Y+dy*u+dx*v];
 const block=(u,h,v,a,t,d,c)=>{
   const first=b.uv.length;
   b.box(...point(u,h,v),a,t,d,c,theta,.16);
   b.finish(first,c===stone?hotel?19:office?16:26:c===trim?5:c===mid?hotel?41:25:c===iron?27:7);
 };
 const rod=(u,h,v,a,t,d,r,c)=>b.limb(point(u,h,v),point(a,t,d),r,c);
 const n=COUNT,run=GOING,rise=STEP;
 if(map.land?.returnRuns?.[flight.lo+':'+flight.mid]){
   // Viewed facing the stairs, the chevron points uphill. Short brass
   // bars count the destination floor. Keep the whole plate flush.
   const h=up?0:RISE,u=up?-2:2,sign=up?1:-1,accent=up?'#ffc664':'#79ddd5';
   block(u,h+.004,0,.81,.008,.8,iron);
   for(const side of [-1,1]){
     block(u+sign*.34,h+.013,side*.31,.054,.008,.12,accent);
     for(let j=0;j<5;j++)block(u+.12-j*.049,h+.013,side*j*.06,.089,.006,.087,accent);
   }
   const dest=(up?flight.hi:flight.lo)+1;
   for(let i=0;i<dest;i++)block(u-sign*.25,h+.013,.12*(i-(dest-1)/2),.12,.006,.064,stone);
 }
 if(up||flight.lo===map.basement) {
   for(let i=0;i<n;i++) {
     const u=start+(i+.5)*run, h=(i+1)*rise;
     block(u,h-rise,0,run-.002,rise-.029,.89,iron);
     block(u,h-.033,0,run-.002,.033,.95,stone);
     block(u-run*.5+.016,h-.064,0,.027,.063,.94,hotel?trim:'#afb2a7');
     for(const side of [-1,1])block(u+.03,h+.003,side*.455,.037,.011,.032,trim);
     for(const d of [-1,1]) block(u+.031*d,h+.005,0,.012,.006,.496,hotel?trim:iron);
     if(hotel||office){
       block(u,h,0,run-.002,.011,.65,mid);
       block(u-run*.5+.011,h-rise,0,.019,rise,.65,mid);
       for(const side of [-1,1])block(u,h+.011,side*.28,run-.002,.006,.028,trim);
     }else {
       // Rubber anti-slip strips with an exposed safety stripe at each end.
       block(u,h+.001,0,run*.53,.008,.67,'#34393b');
       for(const side of [-1,1])block(u,h+.001,side*.396,run*.81,.009,.103,trim);
     }
   }
   for(const side of [-.436,.436]){
     rod(start+.05,.045,side,end-.05,RISE-.14,side,.06,iron);
     block(end-.103,0,side,.098,RISE-.11,.098,iron);
     block(end-.103,.012,side,.132,.16,.12,stone);
     block(end-.103,RISE-.3,side,.12,.129,.114,trim);
     for(const i of [0,3,6,9,11]){
       const u=start+(i+.5)*run,h=(i+1)*rise;
       block(u,h-.076,side,.055,.74,.055,iron);
       block(u,h+.54,side,.068,.088,.068,trim);
     }
     for(const lift of [.34,.68])rod(start+.5*run,rise+lift,side,end-.5*run,n*rise+lift,side,lift>.5?.061:.029,lift>.5?trim:iron);
   }
 }
 if(!up){
   // Perimeter guard on the landing, leaving the high end open.
   for(const side of [-.46,.46]){
     for(const u of [start+.05,0,end-.05])block(u,RISE,side,.065,.77,.065,iron);
     for(const h of [.35,.76])block(0,RISE+h,side,RUN-.045,.044,.045,h>.5?trim:iron);
   }
   for(const h of [.35,.76])block(start+.05,RISE+h,0,.05,.044,.955,trim);
 }
}
