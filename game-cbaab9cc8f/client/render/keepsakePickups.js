import {vessel,stroke} from './retailPickups.js';
const ink=0x181e20,coal=0x403731,olive=0x4e5537,tin=0x95a19e,steel=0xc1d6dc;
const cream=0xffefcf,bronze=0xa86a29,gold=0xf3ad24,sun=0xffd45e,red=0xa02625;
const sides=[-1,1];

function hardhat(k){
 vessel(k,[[-3,42,bronze,44,-5],[1,44,gold,46,-5],[4,44,sun,46,-5],[4,39,gold],
  [12,38,bronze],[13,38,gold],[25,35,gold],[34,28,gold],[39,18,sun],[41,9,gold]],20);
 const {box,disk}=k;
 box(0,0,40,11,33,4,gold,2);
 box(0,-36,11,28,14,19,ink,3);
 disk(0,-36,21,11,6,tin);
 disk(0,-36,25,8,4,cream,12);
 for(const s of sides)box(37*s,0,12,8,21,8,coal,3);
}
function dice({box,disk}){
 for(const s of sides){
   const x=22*s,y=10*s;
   box(x,y,0,40,40,39,s<0?red:cream,6);
   for(const j of sides)for(let i=-1;i<=1;i++){
     disk(x+j*10,y+i*10,19.6,3.7,1,s<0?cream:ink,8);
   }
   for(let i=-1;i<=1;i++)box(x+10*i,y-20,i*9,6,1,6,s<0?cream:ink,2);
   for(const j of sides)box(x+20*s,y+9*j,8*j,1,6,6,s<0?cream:ink);
 }
}
function ginger(k){
 // Swollen segments alternate between complete joints and narrow branch tips.
 for(const [x,y,r,z] of [[-4,-30,14,0],[-5,-12,17,0],[3,10,16,0],[13,28,12,1],
   [20,41,8,4],[-24,-5,11,4],[-30,9,9,5],[22,4,12,3],[30,-8,9,5]]){
   vessel(k,[[-11+z,r*.64,bronze],[1+z,r,gold],[8+z,r*.87,gold],[13+z,r*.43,sun]],8,x,y);
 }
 for(let j=0;j<3;j++)k.tape(-13,-25+4*j,2,-27+4*j,10,1.8,2,bronze);
}
function halberd(k){
 const {box,panel,tape,stud}=k;
 box(0,-9,0,8,130,9,0x6d3320,2,'wood');
 for(let i=0;i<3;i++)box(0,-57+i*5,0,11,3,10,gold);
 box(0,32,0,14,32,12,coal,2);
 for(const y of [15,49])box(0,y,0,18,7,13,gold,1);
 panel([[-7,49],[7,49],[0,82]],0,8,steel,1);
 panel([[-5,26],[16,31],[28,51],[10,47],[-5,42]],0,7,tin,1);
 panel([[-33,6],[-4,27],[-4,39],[-25,49],[-39,47],[-43,27]],0,9,tin,1);
 stroke(k,[[-31,7],[-40,27],[-37,46]],5,4,1,steel);
 tape(-33,27,-7,34,5,4,1,gold);
 stud(0,33,7,5,gold);
 for(const s of sides)tape(s*4,16,s*19,-17,5,8,3,red,'cloth');
}
function shirt(k){
 const {panel,box,tape}=k;
 box(0,-3,0,54,81,12,gold,5,'cloth');
 for(const s of sides){
   tape(s*17,25,s*43,10,0,32,12,gold,'cloth');
   tape(s*38,-6,s*51,19,0,6,14,bronze,'cloth');
   tape(s*23,-35,s*22,11,6,2,1,bronze);
 }
 panel([[-20,37],[-12,26],[0,22],[12,26],[20,37]],6,3,bronze);
 box(0,-38,6,49,4,2,sun);
 box(0,7,7,31,8,2,cream);box(0,-7,7,9,21,2,cream);
}
function boots(k){
 for(const s of sides){
   const x=22*s;
   vessel(k,[[-13,20,ink,37,-3],[-8,20,coal,37,-3],[-4,19,0x7c4a29,36,-3],
    [2,18,olive,34,-3],[6,17,olive,27,4],[13,16,olive,21,11],[35,18,olive,22,11],
    [38,19,bronze,23,11],[42,19,0x855a2b,23,11],[43,15,0x915d34,19,11],
    [32,14,ink,18,11],[19,12,ink,16,11]],12,x);
   k.box(x,32,35,9,6,22,coal,2);
   for(let i=0;i<3;i++)k.tape(x-10,-11-4*i,x+10,-11-4*i,5-i,2,2,coal);
   for(const [u,v] of [[-7,-26],[9,-22],[0,-31]])k.disk(x+u,v,2,4,2,0x754321,7);
 }
}
function watch(k){
 const {tape,stud,box,loop}=k;
 vessel(k,[[-9,31,bronze],[-6,35,bronze],[6,35,gold],[9,32,sun],[10,29,bronze],[8,27,cream]],24,0,-8);
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   tape(20*Math.sin(a),20*Math.cos(a)-8,25*Math.sin(a),25*Math.cos(a)-8,8.7,i%3?2:3,1,ink);
 }
 tape(0,-8,13,-3,10,4,2,ink);tape(0,-8,19,-12,11,3,2,ink);
 tape(0,-8,-14,-24,12,1,1,red);stud(0,-8,13,3,gold);
 box(0,30,0,12,12,11,bronze,2);loop(0,43,12,4,0,5,gold);
}
function fedora(k){
 vessel(k,[[-4,49,ink,40],[-1,52,olive,43],[2,51,olive,42],[3,36,olive,30],
   [12,35,coal,29],[14,34,bronze,28],[26,31,olive,25],[29,28,olive,22],
   [28,22,olive,15],[22,18,0x363926,10]],18,0,0,'cloth');
 k.box(-26,-19,12,14,10,7,bronze,2);
 k.tape(-28,-20,-43,9,14,5,4,0x9a442c);
 for(const [x,y] of [[15,30],[23,26],[29,24],[-14,-34],[-20,-32]]){
   k.disk(x,y,3,5,3,0x828238,7);
 }
}
export const keepsakeModels={
 'l-pitcap':[.431,-.24,hardhat],'st-dice':[.326,-.31,dice],'st-root':[.345,.25,ginger],
 'st-halberd':[.518,.32,halberd],'st-shirt':[.409,-.25,shirt],'st-boots':[.45,.26,boots],
 'st-peanut':[.338,.18,watch],'st-fedora':[.459,.28,fedora]
};
