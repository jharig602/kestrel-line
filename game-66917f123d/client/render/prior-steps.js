import { FLOOR_H } from './surface.js';
import { MAT } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';

// Keep the climbing point in the middle of the flight. Extend only over
// clear approaches, never over a door, a box or an occupied footprint.
export function stairFlight(b,map,z,x,y,up) {
 const f=map.floors[z], hotel=map.id==='resort'&&x>=20&&x<=58&&y>=14&&y<=34&&!f.basement;
 const office=map.id==='checkpoint'&&x<29&&y<19&&!f.basement;
 const stone=hotel?'#c7ae87':office?'#828d88':'#59646a', trim=hotel?'#deab57':office?'#b99459':'#efb33e';
 const iron=hotel?'#57342a':'#25323a',mid=hotel?'#892032':office?'#3b6367':'#879399';
 const open=(i,j)=>{const n=i+f.w*j;return f.deck[n]===DECK.SOLID&&f.walls.cells[n]===MAT.OPEN};
 const options=[[0,-1],[1,0],[-1,0],[0,1]];
 const score=([a,d])=>(open(x-a,y-d)?2:0)+(open(x+a,y+d)?2:0)+(d<0?.9:0)+(office&&a===1?1.5:0);
 const [dx,dy]=options.sort((a,c)=>score(c)-score(a))[0];
 const start=up&&open(x-dx,y-dy)?-1.12:-.48;
 const end=up&&open(x+dx,y+dy)?1.12:.48;
 const X=x+.5,Y=y+.5,theta=Math.atan2(-dy,dx);
 const point=(u,h,v)=>[X+dx*u-dy*v,h,Y+dy*u+dx*v];
 const block=(u,h,v,a,t,d,c)=>b.box(...point(u,h,v),a,t,d,c,theta,.16);
 const rod=(u,h,v,a,t,d,r,c)=>b.limb(point(u,h,v),point(a,t,d),r,c);
 const n=up?12:8,run=(end-start)/n,rise=(FLOOR_H-.045)/n;
 if(up) {
   for(let i=0;i<n;i++) {
     const u=start+(i+.5)*run, h=(i+1)*rise;
     block(u,h-rise,0,run+.003,rise-.029,.89,iron);
     block(u-.014,h-.033,0,run+.027,.033,.95,stone);
     block(u-run*.5-.012,h-.064,0,.027,.063,.94,hotel?trim:'#afb2a7');
     if(hotel||office){
       block(u-.016,h,0,run+.02,.011,.65,mid);
       block(u-run*.5-.021,h-rise,0,.019,rise,.65,mid);
       for(const side of [-1,1])block(u-.017,h+.011,side*.28,run+.02,.006,.028,trim);
     }else {
       // Rubber anti-slip strips with an exposed safety stripe at each end.
       block(u,h+.001,0,run*.53,.008,.67,'#34393b');
       for(const side of [-1,1])block(u,h+.001,side*.396,run*.81,.009,.103,trim);
     }
   }
   for(const side of [-.436,.436]){
     rod(start,.045,side,end,FLOOR_H-.14,side,.096,iron);
     block(end-.103,0,side,.098,FLOOR_H-.11,.098,iron);
     block(end-.103,.012,side,.132,.16,.12,stone);
     block(end-.103,FLOOR_H-.3,side,.12,.129,.114,trim);
     for(const i of [0,3,6,9,11]){
       const u=start+(i+.5)*run,h=(i+1)*rise;
       block(u,h-.076,side,.055,.74,.055,iron);
       block(u,h+.54,side,.068,.088,.068,trim);
     }
     for(const lift of [.34,.68])rod(start+.5*run,rise+lift,side,end-.5*run,n*rise+lift,side,lift>.5?.061:.029,lift>.5?trim:iron);
   }
 }else{
   // Foreshorten descending steps into the dark aperture of the floor.
   block(0,.005,0,.998,.017,.99,'#0e1318');
   const colours=['#aeb1a3','#8a9189','#677472','#505c5b','#374344','#252f35','#19222a','#11181d'];
   for(let i=0;i<n;i++){
     const u=start+run*(i+.5),h=.03+.009*(n-i);
     block(u,h,0,run-.009,.015,.85,colours[i]);
     if(i<3)block(u-run*.35,h+.015,0,.024,.01,.83,i?stone:trim);
   }
   for(const v of [-.45,.45]){
     block(0,.01,v,.99,.13,.071,iron);
     for(const u of [-.44,.44]) {
       block(u,.08,v,.067,.62,.067,iron);
       block(u,.64,v,.08,.074,.08,trim);
     }
     block(0,.69,v,.97,.065,.062,trim);
     block(0,.38,v,.93,.03,.037,stone);
   }
   block(end-.04,.69,0,.057,.066,.91,trim);
   block(end-.04,.36,0,.036,.044,.91,iron);
 }
}
