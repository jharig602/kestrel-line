// All coordinates are cosmetic, in the existing illustration space.
import {mill} from './surveyFittings.js';
const black=0x212729,ink=0x13191c,steel=0x64717b,iron=0x40494d;
const alloy=0x97a3a5,copper=0xb57d43,brass=0xd7a861;
export const cairnMods={
 'mod-dawn':dawn,'mod-spot':spire,'mod-veil':dusk,'mod-flood':flood,'mod-grip':anchor
};
export const cairnSupply={'fit-railway-adjustable':railway};

// Railway. Preserve both extreme heel positions when stretched for the
// three host silhouettes. Buckskin cheek cover over a twin open truss.
function railway(t,L,c,a){
 const {turn}=mill(t),{box,panel,stud,tape}=t;
 const reach=L*.562,run=reach-12,toe=Math.min(-46,-41-6*run/Math.hypot(run,25));
 turn([[7,5.54],[11,6.8,steel],[reach+6,6.8,iron],[reach+8,5.39,alloy],
  [L-12,5.39,steel],[L-11,7,black],[L-6,7,iron],[L-5,6.39,steel],[L+1,6.39,black]],
  {y:-5,n:t.compact?8:12});
 panel([[.03,-43],[3.9,toe],[12.65,toe],[13.4,-2],[9.5,.88],[4.82,.88],[1.68,-3]],0,24,black,1.73,'rubber');
 for(let j=0;j<6;j++)box(1.51+j*.19,-5.7-j*6.83,0,5.02,2.88,26,iron,.73,'rubber');
 box(14.56,-22.1,0,5.89,43.34,23.72,c,1.43);
 tape(15,-41,reach+3,-16,0,8.64,16,iron);
 tape(15,-41,reach+3,-16,0,2.33,17.38,a);
 tape(24,-34,32,-14.37,0,5.24,15.73,c);
 panel([[12.99,-14.5],[reach-1.7,-17.8],[reach+8,-12.8],[reach+8,1],[15,1]],0,20.41,c,1.14);
 box(11.22+reach*.5,5.84,0,reach-5.84,12.32,24.41,0x72503c,3.1,'rubber');
 box(14+reach*.5,.28,0,reach-2.46,2.64,25.21,steel,.64);
 for(let j=0;j<5;j++)box(23+j*(reach-22)*.22,-8.19,0,3.43,7.2,21.54,black,.65);
 box(reach-9,-16.64,0,16.42,4.37,17.24,iron,1.18);
 stud(17.37,-7.46,13,4.21,a);
 box(17.37,-7.46,15.36,4.93,.98,.28,ink);
 stud(13.82,-37.61,11.9,2.65,steel);
}
// Dawn. Short brass bell and rectangular switch cage on a warm work light.
function dawn(t){
 const {box,stud}=t;
 mill(t).turn([[-26.3,7.94],[-25.31,10.54,steel],[-21.82,10.54,black],
  [-21.46,11.76,alloy],[-18.48,11.76,iron],[-17.97,11.06,black],
  [10.71,11.06,0x48616e],[12.6,12.62,iron],[15.77,12.62,steel],
  [18.24,14.46,copper],[22.48,15.48,brass],[27.38,15.48,copper],
  [28.11,14.94,ink],[29.41,14.94,black],[29.99,16,steel],
  [34.11,16,iron],[35.73,14.68,brass],[35.73,12.55,steel],
  [34.87,11.42,black],[33.76,11.42,ink]],{n:t.studio&&!t.floor?20:undefined,lenses:{1:[0xffbf4a,11.42]}});
 box(-17.84,-11.86,28.78,10.54,23.11,iron);
 box(-19.33,-13.52,29.42,2.41,19.17,black);
 box(-12.74,7.82,18.68,5.53,15.67,iron);
 box(-8.21,13.16,9.71,1.49,11.36,0xbc5b28);
 for(const x of [-13.59,6.68])stud(x,-6.92,12.68,2.61,steel);
 for(let j=0;j<4;j++)box(-11.43+j*4.12,-8.71,2.14,6.48,24.46,black);
}
// Spire. Cool narrow optic, axial strips and a long neck between rings.
function spire(t){
 const blue=0x374f64;
 const {turn}=mill(t);
 turn([[-1.3,6.51],[-.13,9.13,steel],[4.95,9.13,blue],[5.81,10.01,black],
  [8,10.01,steel],[9,9.68,ink],[11.5,9.68,blue],[11.91,10.79,steel],[14.59,10.79,iron],[15.11,9.68,black],
  [18.61,9.68,blue],[19.02,10.79,steel],[21.31,10.79,iron],[21.63,9.68,ink],[22.65,9.68,blue],[24.38,8.38,steel],
  [29.64,8.38,black],[31.11,10.14,iron],[34.77,10.14,steel],[39.61,13.77,blue],
  [40.33,14.16,alloy],[43.12,14.16,iron],[44.18,13.76,black],
  [46.17,13.76,steel],[46.7,15,alloy],[51.22,15,blue],[52.73,14.19,steel],
  [52.73,12.88,black],[51.46,12.12,ink],[49.73,10.76,alloy]],{n:t.studio&&!t.floor?20:undefined,lenses:{1:[0x80c4dd,10.76]}});
 t.box(2.73,5.85,24.84,6.62,17.37,black);
 t.box(2.31,11.27,26.41,2.66,18.72,steel);
 t.stud(5.67,8.46,9.82,2.25,copper);
 t.stud(24.11,8.46,9.82,2.25,copper);
}
// Lantern. Short copper cell, separate low rail and a broad flared
// diffuser with recessed yellow glass and ribbed edge.
function flood(t){
 const copper=0x895535;
 mill(t).turn([[-1.3,5.82],[-.48,8.41,steel],[2.73,8.41,iron],[3.22,9.7,brass],
  [7.74,9.7,copper],[8.29,9.21,ink],[12.83,9.21,copper],[14.85,10.82,iron],
  [17.38,10.82,steel],[19.56,13.56,black],[21.14,14.11,brass],
  [24.41,14.11,copper],[25.57,15.52,iron],[27.71,15.52,steel],
  [28.83,14.88,ink],[30.64,14.88,copper],[31.71,17,brass],[34.27,17,iron],
  [35.18,16.47,black],[37.68,16.47,copper],[38.73,15.83,brass],[38.73,13.96,alloy],
  [37.74,13.17,ink],[36.83,13.17,black]],{n:t.studio&&!t.floor?20:undefined,lenses:{1:[0xffd77a,13.17]}});
 t.box(1.03,6.71,20.98,7.13,17.62,iron);
 t.box(1.37,12.42,19.46,2.19,19.34,black);
 t.stud(11.41,8.89,10.26,3.31,steel);
 t.box(9.14,8.36,4.43,.92,21.08,black);
 t.panel([[2,-5],[13,-6],[13,-9],[11,-11],[3,-10]],14.72,black);
}
// Dusk. Dark oxide over silver-grey end rings with alternating open
// windows, set back vanes and a relieved mouth.
function dusk(t){
 const oxide=0x373c49;
 mill(t).turn([[-.12,7.21],[.8,10.12,steel],[4.81,10.12,oxide],
  [5.7,11.38,iron],[8.4,11.38,black],[9.4,10.9,alloy],[12.79,10.9,oxide],
  [14.7,12,steel],[17.69,12,iron],[18.33,11.48,oxide],[18.33,5.54,ink],
  [39.6,5.54,black],[39.6,11.36,steel],[42.96,12,oxide],[45.21,11.11,steel],
  [45.21,7.15,ink],[42.21,6.19,black]],{n:t.studio&&!t.floor?20:undefined,ends:ink});
 for(const s of [-1,1]){
  t.panel([[17.64,6.75*s],[40.09,7.9*s],[40.09,10.71*s],[17.64,11.13*s]],11.3,oxide,0,false,'rolled');
  for(const x of [19.71,26.51,33.31])
   t.panel([[x,-9.21],[x+3.3,-9.21],[x+6.51,9.21],[x+3.21,9.21]],3.76,steel,s*6.23,false,'rolled');
 }
}
// Anchor. A forward-canted palm swell, flared heel, side screw and
// stippled front pads, keeping the original hand pivot and rail bounds.
function anchor(t){
 const sage=0x455b57;
 const {box,panel,stud}=t;
 box(0,-7.31,34,9.31,21.68,iron);
 box(1,-8.34,32,2.47,24.71,black);
 // Unequal cheek and heel sections leave a curved palm rest.
 const stations=[[-7.11,3.24,29.87,11.24],[-13.19,6.31,27.13,10.73],
  [-23.31,6,25.71,9.58],[-35.2,4.37,25.91,10.42],
  [-46.2,2.99,25.26,11.12],[-51.13,2.46,26.74,11.6]];
 let prev;
 for(const [y,a,b,d] of stations){
  const row=[[a,0],[a+.8,-d*.57],[a+4,-d],[b-4,-d],[b,-d*.67],
   [b,0],[b,d*.67],[b-4,d],[a+4,d],[a+.8,d*.57]].map(([x,z])=>[x,y,z]);
  if(prev)for(let i=0;i<row.length;i++){
   const j=(i+1)%row.length;
   t.faces.push({pts:[prev[i],prev[j],row[j],row[i]],color:sage,material:'polymer'});
  }
  prev=row;
 }
 panel([[6.76,-39],[10.23,-15.48],[22.91,-14.48],[21.21,-37.17],[18.13,-48.36],[9.72,-48.16]],22.46,black,0,false,'check');
 for(let i=0;i<5;i++){
  const x=9.4-i*.57,y=-17.61-i*6.42;
  panel([[x,y],[x+12.44,y+2.47],[x+12.11,y+.5],[x,y-2.14]],22.96,sage);
 }
 box(2.86,-52.11,22.87,2.44,23.69,steel);
 panel([[1.74,-54],[2.84,-51.17],[26.66,-51.17],[29.46,-54],[27.42,-57],[4.92,-57]],24.12,black);
 box(6.61,-55.3,12.25,1.99,24.62,sage);
 stud(14.85,-3.22,13.4,3.7,steel);
 box(12.62,-3.49,4.64,.58,26.76,ink);
}
