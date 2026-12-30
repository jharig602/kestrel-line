import {stroke,vessel} from './retailPickups.js';
const ink=0x141f2b,iron=0x485459,tin=0x8d999c,steel=0xdee7e3,cream=0xffedc9;
const bronze=0xa56a31,gold=0xf1b031,sun=0xffd475,red=0xc63225,jade=0x19745e;
const sides=[-1,1];
function strongbox({box,loop,stud}){
 loop(-32,0,20,7,0,9,bronze,12);
 loop(-32,0,19,6,4,3,gold,12);
 box(15,0,0,65,12,9,gold,1);box(11,2,4,57,2,2,sun);
 box(-10,0,0,11,22,12,bronze,2);box(-9,0,6,4,18,2,gold);
 for(const [i,h] of [20,12,17].entries())box(43-i*8,5-h/2,0,7,h+8,9,gold,1);
 loop(-48,17,10,3,5,4,tin);
 box(-28,27,1,34,16,7,red,3);stud(-40,27,4,3,gold);
 for(let i=0;i<3;i++)box(-30+i*6,27,5,3,10,2,cream);
}
function coin(k){
 const {box,panel,stud}=k;
 box(0,0,0,93,59,9,iron,6);box(0,0,4,90,56,5,tin,5);
 box(-34,0,7,12,46,2,ink);
 for(let i=0;i<4;i++)box(-34,8+i*4,8,8,2,1,gold);
 stud(38,-21,6,3,ink);
 vessel(k,[[6,23,ink],[9,24,iron],[11,23,steel],[12,20,tin],[12,19,ink],[11,17,0x3655a1]],20,6,0);
 panel([[-5,-1],[6,16],[6,-7]].reverse(),12,2,steel);
 panel([[6,-7],[17,-1],[6,16]],12,2,0x99c5f0);
 panel([[-4,-4],[6,-16],[6,-10]],12,2,steel);
 panel([[6,-10],[6,-16],[16,-4]],12,2,0x83ace2);
}
function fob({panel,stud,loop,tape}){
 const diamond=(r,h)=>[[-r,0],[-r*.28,-h],[r*.28,-h],[r,0],[r*.26,h],[-r*.26,h]];
 panel(diamond(31,40),0,11,bronze,2);
 panel(diamond(28,37),6,4,gold,1);
 panel(diamond(25,34),8,4,jade,1,'glass');
 for(const s of sides)tape(16*s,0,0,19,10,2,1,sun);
 for(const x of [-6,6])tape(x,-12,x,4,10,4,2,cream);
 stud(0,28,10,4,ink);stud(0,-23,10,3,gold);
 loop(0,43,14,3,9,4,gold,16);
}
function crest(k){
 vessel(k,[[-7,37,bronze],[2,37,gold],[6,34,sun],[6,29,bronze],[5,27,0x851d24]],20);
 const {panel,stud,box,tape}=k;
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   stud(31*Math.cos(a),31*Math.sin(a),6,2,gold);
 }
 panel([[-16,14],[-12,-7],[0,-18],[12,-7],[16,14]],6,4,gold,1);
 panel([[-11,10],[-8,-5],[0,-12],[8,-5],[11,10]],9,2,ink);
 box(0,0,11,4,18,2,sun);box(0,2,11.2,17,4,2,sun);
 for(const s of sides)tape(s*16,-21,s*28,-47,-2,19,8,s>0?red:0x284c79,'cloth');
}
function pouch({box,stud,tape}){
 box(0,0,0,81,59,18,0x465137,7,'cloth');
 box(0,0,7,78,54,9,0x242d22,5);
 for(const s of sides){
   box(19*s,0,16,36,49,19,0x6d7347,6,'cloth');
   box(19*s,12,25,37,22,8,0x565f3b,4,'cloth');
   box(19*s,3,28,10,16,4,0x38382d,2);stud(19*s,2,31,3,tin);
   tape(s*34,-20,s*34,18,26,2,1,0xb09163);
 }
 box(-19,-12,26,21,6,2,cream);box(-19,-12,26.2,6,19,2,cream);
 box(20,-13,26,27,11,2,red,1);
}
function samples({box,disk}){
 box(0,0,0,89,65,10,iron,5);
 for(const [i,c] of [0xce3635,0x4489c6,0x3b9d7c].entries()){
   const x=i*26-26;
   box(x,-2,9,19,56,19,0x98c1c6,7,'glass');
   box(x,-15,17,16,26,5,c,4,'glass');
   box(x,3,18,20,22,4,cream,2);
   box(x,23,10,21,15,21,c,3);
   for(let j=-1;j<=1;j++)box(x+5*j,23,21,2,12,1,steel);
 }
 for(const s of sides)box(0,16*s,20,92,5,6,tin,1);
}
function scope(k){
 const {disk,tape,box}=k;
 for(const s of sides){
   stroke(k,[[s*12-8,43],[s*27-8,47],[s*32-8,38],[s*28-8,14],[s*19-8,3],[-8,-5]],0,5,6,gold);
   tape(s*11-8,43,s*19-8,45,0,9,9,cream);
 }
 stroke(k,[[-8,-3],[-10,-30],[-2,-43],[14,-46],[28,-41],[30,-16]],0,7,8,0x265759,'rubber');
 box(-8,-4,0,13,12,9,ink,3);
 disk(30,-9,0,16,10,bronze,16);disk(30,-9,5,14,4,gold);
 disk(30,-9,7,11,3,steel);disk(30,-9,9,6,2,iron);
}
function visor(k){
 const {box,tape,panel}=k;
 box(0,0,0,108,23,13,ink,4,'cloth');
 for(const s of sides)box(49*s,0,7,8,28,9,red,2);
 for(const [a,w,c] of [[0,44,iron],[3,41,0xda5c1e],[6,37,0xf1a137]]){
   panel([[-w,-11],[-w+8,-21+a],[w-8,-21+a],[w,-11],[w,14-a],[w-5,22-a],[-w+5,22-a],[-w,14-a]],a+7,7,c,2,a?'glass':'rubber');
 }
 for(const x of [-28,-20,18])tape(x-2,-6,x+7,13,17,3,1,cream,'glass');
 panel([[-14,-22],[14,-22],[0,-5]],17,4,ink,1);
 box(-47,7,0,8,23,11,cream);box(46,9,0,9,24,11,cream);
}
export const curioModels={
 'key-bond':[.351,-.31,strongbox],'l-eth':[.31,-.11,coin],'l-fob':[.329,.24,fob],
 'l-crest':[.358,.16,crest],'med-cadet':[.392,-.21,pouch],'l-vials':[.378,.11,samples],
 'l-stethoscope':[.423,.18,scope],'l-visor':[.416,-.15,visor]
};
