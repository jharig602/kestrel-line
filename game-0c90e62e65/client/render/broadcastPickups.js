import {vessel,stroke} from './retailPickups.js';
const ink=0x151f28,coal=0x363a3e,iron=0x535f66,tin=0x98a9ac,ice=0xd6e4e4;
const ivory=0xffefcc,gold=0xf2af3a,red=0xd42e21,orange=0xff7a1e,blue=0x24629b,sky=0x4fd8ea;
const sides=[-1,1];

function receiver({box,stud,disk,mark}){
 box(0,0,0,89,60,26,0x544a3a,5,'rubber');
 box(0,0,13,85,56,7,ink,4);
 box(-8,14,17,62,15,3,tin,2);box(-8,14,19,59,12,2,0x315553,1,'glass');
 for(let i=0;i<15;i++)mark(-34+i*3.6,16,20.2,1.2,i%3?4:8,ivory);
 mark(-2,14,20.5,2.7,12,orange);
 box(-13,-9,17,50,24,3,iron,2);
 for(let j=0;j<5;j++)box(-13,-17+j*4,18.8,47,2.6,1,ink);
 disk(27,-9,19,11,6,tin);disk(27,-9,22,9,3,coal);
 mark(27,-3,23.6,2,5,ivory);
 stud(31,15,17,5,gold);
 for(const x of [-30,-13])box(x,33,0,12,10,16,iron,2);
 box(4,36,0,9,18,12,ink,2);box(4,47,0,5,13,6,tin);
}
function headset(k){
 const {box,disk,tape}=k;
 const arc=(r,lo,hi,n)=>Array.from({length:n+1},(_,i)=>{
   const t=lo+(hi-lo)*i/n;
   return [r*Math.cos(t),r*Math.sin(t)-3];
 });
 stroke(k,arc(42,-.2,Math.PI+.2,16),0,6,8,tin);
 stroke(k,arc(42,.49,Math.PI-.49,10),0,13,15,ink,'rubber');
 stroke(k,arc(42,.56,Math.PI-.56,9),7.7,6,1,0x9a5733,'cloth');
 for(const s of sides){
   box(41*s,-17,1,11,27,10,iron,3);
   box(s*32,-19,0,17,42,23,ink,6,'rubber');
   box(s*23,-19,0,9,38,28,coal,4,'cloth');
   box(s*34,-19,11,10,27,5,s<0?orange:iron,3);
   disk(s*42,-8,6,5,5,tin,8);
   tape(s*38,-9,s*33,-16,13,3,3,ice);
 }
 stroke(k,[[-34,-37],[-31,-47],[-11,-51],[2,-46]],1,4,5,ink);
 box(3,-46,1,16,9,11,coal,3,'rubber');
}
function cassette({box,disk,loop,stud,mark}){
 box(0,0,0,96,60,14,ink,5);
 box(0,4,7,86,44,3,ivory,3);
 box(0,18,9,83,9,1,0xe46c24);
 for(const x of [-15,8,28])mark(x,18,9.6,16,2,ink);
 box(0,1,9,73,21,2,coal,4);
 box(0,1,10,22,13,2,0x78492d,2);
 for(const x of [-23,23]){
   disk(x,1,10,10,2,tin);loop(x,1,8,3,11,2,ivory);
   disk(x,1,11,5,2,ink,6);
   for(const y of [-23,24])stud(x*1.82,y,7,2,iron);
 }
 box(0,-23,8,62,14,5,iron,3);
 for(const x of [-21,-13,13,21])disk(x,-24,11,2.8,2,ink,8);
 for(const x of [-16,0,16])box(x,-30,0,12,2,6,0x9d694a);
}
function distress({box,disk,loop,tape}){
 box(0,-3,0,47,75,25,ink,7,'rubber');
 box(0,-5,9,45,70,13,0xff5719,6);
 box(-12,40,0,10,19,10,coal,2);box(-12,57,0,6,21,6,ink,2);
 box(11,36,2,13,12,15,red,4,'glass');
 box(0,18,16,34,14,3,ink,2);
 for(let j=0;j<4;j++)box(-11+7*j,18,18,4,8,2,j<3?0x92e859:iron,0,'glass');
 loop(0,-6,14,5,17,5,ivory);disk(0,-6,16,9,3,0xa80d19);
 for(let j=-1;j<=1;j++)tape(j*7-3,-31,j*7+3,-24,16,3,2,coal);
 for(const x of sides)box(23*x,-6,0,4,27,17,iron,2);
}
function cutout(k){
 const {box,tape,stud}=k;
 box(0,0,0,72,81,21,coal,6);
 box(0,0,11,69,77,9,gold,4);
 for(const t of sides){
   for(const s of sides)stud(t*28,s*31,16,3.4,iron);
   for(let j=-2;j<=2;j++)tape(8*j-3,t*34,8*j+3,t*27,16,4,2,ink);
 }
 vessel(k,[[15,25,ink],[19,25,coal],[20,21,ink],[24,16,iron],[25,23,0x761819],[31,23,red],[34,19,0xf5432b]]);
 box(0,42,0,24,9,18,iron,2);box(0,50,0,18,10,14,ink,2);
}
function pressure(k){
 const {box,tape,stud}=k;
 vessel(k,[[-11,33,ink],[-9,37,iron],[8,37,coal],[11,35,tin],[12,31,ice],[10,29,ink],[9,27,ivory]],24,0,9);
 for(let i=-8;i<=8;i++){
   const a=i*.279,v=i%4?22:18;
   tape(v*Math.sin(a),9+v*Math.cos(a),25*Math.sin(a),9+25*Math.cos(a),10,2,1,i>4?red:ink);
 }
 tape(-6,13,17,1,11,3,2,red);tape(17,1,22,2,11,2,2,red);
 stud(0,9,12,4,ink);
 box(0,-30,0,20,15,16,0xaf722c,2);
 box(0,-41,0,14,10,12,gold);
 for(let j=0;j<3;j++)box(0,-38-j*3,1,16,1.6,13,0x9d602f);
}
function oxygen(k){
 const {box,disk}=k;
 box(0,0,0,49,78,19,blue,10);
 box(0,0,11,48,78,9,ink,9,'rubber');
 box(0,0,18,50,80,14,ice,12);
 box(0,0,24,42,68,8,blue,10);
 box(0,7,28,37,36,3,ink,6,'glass');
 for(const x of [-8,8]){
   box(x,10,30,12,17,1.6,sky,1,'glass');
   box(x,13,31,6,5,1,ink);
   box(x,6,31,6,4,1,ink);
 }
 stroke(k,[[-14,-4],[-6,-4],[-3,0],[0,-7],[4,-4],[14,-4]],30,1.6,1,0xace944);
 disk(0,-21,28,7,4,ice);
 for(const s of sides)box(24*s,21,9,5,11,19,tin,2);
}
export const broadcastModels={
 'l-scanner':[.42,.16,receiver],'l-headset':[.435,-.32,headset],
 'l-cassette':[.33,-.12,cassette],'l-distress':[.39,.19,distress],
 'l-cutout':[.365,-.19,cutout],'l-manometer':[.38,.27,pressure],
 'l-oximeter':[.32,-.24,oxygen]
};
