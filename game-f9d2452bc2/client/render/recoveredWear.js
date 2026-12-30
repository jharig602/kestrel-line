// Recovered clothing only. The original pickup models and footprint stay
// with the loot renderer. All dimensions below are bind-pose millimetres.
import {driver,crownBand} from './yardHeadwear.js';

const sides=[-1,1], tau=Math.PI*2;
const sample=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const soft=.92,rubber=.86,poly=.68,metal=.35,glass=.11;
const ink='#191e22',iron='#737c7c',oat='#cfb896',web='#303735';
const dye={
 'l-goggles':['#684634','#ebb863'],
 'l-visor':['#344d55','#a2d4d3'],
 'l-headset':['#6b7054','#ba974d'],
 'supply-welding-hood':['#37434b','#ef9245'],
 'l-scarf':['#913d33','#b89569'],
 'l-mittens':['#7e5643','#e6b465'],
 'st-boots':['#505039','#a48a50']
};
export function recoveredFinish(id){
 if(!Object.hasOwn(dye,id))return null;
 const [c,a]=dye[id];
 return {id,c,a,i:id==='st-boots'?2:0,recovered:true,night:false};
}
function strap({cord,box,stud},c){
 for(const s of sides){
  const path=[[88,1583,79],[51,1588,98],[-7,1584,104],[-62,1576,89],[-98,1573,51],[-110,1575,0]];
  cord(path.map(([x,y,z])=>[x,y,s*z]),5,c,soft,22);
  box(53,1573,s*99,23,28,9,ink,poly);
  stud(55,1588,s*105,10,10,5,iron,metal);
 }
}
function goggles(t){
 const {loft,cord,box}=t,[c,a]=dye['l-goggles'];
 strap(t,c);
 for(const s of sides){
  const lens=(d,k)=>sample(20,u=>{
   const r=tau*u,z=Math.sin(r)*42*k;
   return [d-s*z*.24,1571+Math.cos(r)*31*k+s*z*.07,s*46-z];
  });
  const frame=[[95,.88],[108,1.12],[122,1.14],[130,1.03],[132,.87],[128,.84]].map(v=>lens(...v));
  loft(frame.slice(0,3),ink,rubber);
  loft(frame.slice(2),c,poly);cord(frame[3],2,a,metal);
  loft([frame[5],lens(135,.61),lens(137,.04)],'#c58038',glass);
  cord(lens(134,.66).slice(s<0?1:16,s<0?5:20),1.6,'#ffdf97',glass);
  for(let i=0;i<3;i++)box(109,1561+i*9,93*s,18,3,7,ink,poly);
 }
 cord([[125,1580,-11],[133,1583,0],[125,1580,11]],6,ink,rubber);
}
function visor(t){
 const {loft,cord,stud}=t,[c,a]=dye['l-visor'];
 strap(t,c);
 const edge=(h,r,dip=0)=>sample(24,u=>{
  const q=(2*u-1)*1.22;
  return [24+r*Math.cos(q),h+dip*Math.cos(q)**2,r*.94*Math.sin(q)];
 });
 const lens=[edge(1522,116,-21),edge(1536,120,-12),edge(1574,122),edge(1602,119)];
 loft(lens,c,glass,false);
 cord(lens[0],2.5,a,poly);cord(lens[3],6,ink);
 cord(edge(1593,122).slice(3,13),1.4,a,glass);
 for(const s of sides){
  cord(lens.map(row=>s<0?row[0]:row.at(-1)),3,'#59787c',poly);
  stud(61,1588,106*s,25,25,14,ink);stud(61,1588,114*s,14,14,6,iron);
 }
}
function welding(t,helmet){
 const {loft,box,cord,stud}=t,[c,a]=dye['supply-welding-hood'];
 if(!helmet)crownBand(t,ink,1695,32);
 // Flat viewing cassette with bent return wings, turned-under chin
 // and two cheek vents. The lowered shield hangs from the side knobs.
 const shell=[[1445,136,72],[1463,155,84],[1504,165,97],[1581,165,105],
  [1624,152,108],[1646,115,99],[1656,74,84]].map(([y,x,w])=>
  [[4,y,-w-15],[x-33,y,-w],[x,y,-w*.68],[x,y,w*.68],[x-33,y,w],[4,y,w+15]]);
 loft(shell,c,poly,false);cord(shell[0],4,ink);cord(shell.at(-1),4,ink);
 box(166,1537,0,18,76,140,ink,poly);box(177,1546,0,7,58,120,'#427768',glass);
 box(182,1595,0,3,4,115,'#96c9ae',glass);box(179,1604,0,6,6,132,a,metal);
 for(const s of sides){
  stud(5,1585,s*115,42,45,30,ink);stud(4,1586,s*131,25,25,8,a);
  cord([[20,1585,s*115],[99,1585,s*107],[130,1585,s*105]],6,iron,metal);
  for(let j=0;j<3;j++)box(165-j*2,1494-j*10,s*38,7,5,39,ink);
  box(158,1466,s*45,5,6,14,a);
 }
}
function headset(t,helmet){
 const {cord,stud,box}=t,[c,a]=dye['l-headset'];
 if(!helmet)crownBand(t,web,1700,34,9);
 for(const s of sides){
  driver(t,s,-11,1553,42,56,.76,135,c,web);
  cord([[-48,1551,120],[-52,1579,121],[-17,1612,114],[20,1594,119],[24,1562,120]].map(([x,y,z])=>[x,y,z*s]),4,iron,metal);
  box(-11,1545,s*134,52,20,7,ink);box(-15,1549,s*138,31,6,4,a);
  for(const x of [-42,23])stud(x,1554,124*s,13,13,11,iron);
 }
 cord([[4,1532,121],[74,1502,119],[129,1487,88],[147,1487,32]],4,ink,rubber);
 stud(149,1486,28,21,21,42,web,rubber);
 cord([[-36,1518,-117],[-48,1473,-101],[-24,1430,-93],[13,1416,-86]],3,ink);
}
function scarf({loft,cord,oval}){
 const [c,a]=dye['l-scarf'];
 const loop=(h,r,k=1)=>oval(h,10,r,r*.96,.9,0,24).map(([x,y,z])=>
  [x+4*Math.sin(z*.11),y+z*.16*k-13*Math.max(x,0)/r,z]);
 const rows=[[1399,91],[1418,120],[1432,126],[1449,112],[1463,120],[1481,107],[1509,109],[1518,89],[1519,73]].map(v=>loop(...v));
 loft(rows,c);cord(rows[2],3,a,soft);cord(rows[5],3,web,soft);cord(rows[7],4,a,soft);
 const tail=[[156,1306,63],[168,1351,65],[151,1400,51],[127,1449,43],[108,1482,39]].map(([x,y,z])=>sample(8,u=>[x+6*Math.cos(tau*u),y+u*9,z+67*u-34]));
 loft(tail,c,soft,false);cord(tail[1],4,a,soft);
 for(const dy of [7,16])cord(tail[0].map(([x,y,z])=>[x+dy*.29+1,y+dy,z]),2,dy===7?ink:oat,soft);
 for(const j of [1,7])cord(tail.map(row=>row[j]),1.4,a,soft);
 for(const [x,y,z] of tail[0])cord([[x,y,z],[x+3,y-12,z-2],[x,y-22,z+3]],2.7,a,soft);
}
function mittens({loft,cord,stud},short){
 const [c,a]=dye['l-mittens'];
 const ring=(x,y,z,r,w)=>sample(16,u=>[x,y+r*Math.cos(tau*u),z-w*Math.sin(tau*u)]);
 const cuff=[ring(-67,0,10,42,45),ring(-59,0,9,45,46),ring(-33,0,8,41,43),ring(-19,0,4,37,37)];
 loft(cuff,web);cord(cuff[1],3,a,soft);cord(cuff[2],3,c,soft);
 if(!short){
  const palm=[cuff[3],ring(5,3,0,37,35),ring(44,7,0,35,33),ring(65,9,0,29,27),ring(73,10,0,18,19),ring(76,9,0,.4,.4)];
  loft(palm,c);cord(palm[2],2,ink,soft);
  cord([[0,13,-15],[20,37,-29],[48,43,-31]],14,c,soft);
  stud(48,43,-31,26,27,27,c,soft);
  for(let i=0;i<4;i++)cord([[2+i*8,37,-15],[9+i*8,41,0],[2+i*8,37,15]],2,i%2?oat:a,soft);
 }else{
  // A contrasting knitted panel on the existing curled support fingers.
  cord([[-12,-13,-23],[15,-24,3],[39,-19,26],[45,-9,34]],4,a,soft);
 }
}
function muck({oval,loft,cord,box}){
 const [c,a]=dye['st-boots'],mud='#635039';
 const last=(y,x,d,w)=>oval(y,x,d,w,.69,0,24).map(([u,v,z])=>
  [u,v+.003*Math.max(0,u-114)**2,z*(1+.06*Math.sin(.029*u))]);
 const rows=[[11,44,1,1],[10,44,130,59],[24,44,134,63],[34,44,129,61],
 [61,44,125,58],[77,34,112,57],[94,16,87,54],[112,3,63,55],[152,-2,61,57],
 [176,-3,67,61],[202,-5,70,65],[249,-7,76,70],[261,-7,79,72],[267,-7,70,65],[260,-7,59,54]].map(v=>last(...v));
 loft(rows.slice(0,4),ink,rubber);loft(rows.slice(3,7),mud,rubber);
 loft(rows.slice(6),c,rubber);cord(rows[3],4,a,rubber);cord(rows[12],5,web);
 for(const s of sides){
  for(const x of [-66,-40,-14,45,69,93,117,141])box(x,6,24*s,14,13,48,ink,rubber,s*.23);
  for(let i=0;i<4;i++)box(-38+i*18,194+i%2*7,65*s,11,5,5,web);
  cord([[-29,234,63*s],[-32,279,62*s],[-19,284,65*s],[-6,278,68*s],[-6,234,68*s]],5,a,soft,12);
 }
 for(let j=0;j<3;j++)cord(rows[7].map(([x,h,z])=>[x,h+7*j,z]),2.5,web,rubber);
}
export const recoveredModels={'l-goggles':goggles,'l-visor':visor,'supply-welding-hood':welding,
 'l-headset':headset,'l-scarf':scarf,'l-mittens':mittens,'st-boots':muck};
