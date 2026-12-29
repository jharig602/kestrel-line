import {casting,ink,ox,gilt,bone,teal,steel} from './jobCasting.js';
const paper=0xe9d9b4,blue=0x376083,rust=0x87452f;
function rules(b,x,y,z,w,n,pitch,c) {
 for(let j=0;j<n;j++)b(x,y+pitch*j,z,w,.72,.11,c);
}
function endorsing(t,x,y,z,c){
 const pts=[[-19,1],[-12,-4],[-15,4],[-5,-6],[-9,2],[1,-3],[3,1],[8,0],[17,-3]];
 for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[u,v]=pts[i];t(x+a,y+b,x+u,y+v,z+i*.006,1.1,.09,c);
 }
}
const designs={
 'proof-punchcard'({stamp,box:b,poly,label}){
   // Clipped upper right corner. Cut actual slots into the stock at both time stamps.
   poly([[-43,-78],[29,-78],[43,-64],[43,-32],[-43,-32]],0,.68,0xc9ad73);
   b(0,46,0,86,64,.68,0xc9ad73);
   for(let i=0;i<2;i++){
     const y=-32+23*i;
     for(let j=0;j<9;j++){
       const x=-43+10*j,w=j===8?6:10;
       if([i?1:2,i?5:6].includes(j)){
         b(x+1.5,y+11.5,0,3,23,.68,0xc9ad73);b(x+8.5,y+11.5,0,3,23,.68,0xc9ad73);
         for(const dy of [3.5,19.5])b(x+5,y+dy,0,4,7,.68,0xc9ad73);
       }else b(x+w/2,y+11.5,0,w,23,.68,0xc9ad73);
     }
     b(0,y+1,.45,80,1.8,.14,ox);
   }
   b(-6,-60,.47,61,19,.24,teal);
   stamp(1405,0,30,.68,12,ox);stamp(1520,0,53,.68,12,ox);label('OUT',-6,-60,14,bone,45);label('14 : 05',0,30,13,ox,65);label('15 : 20',0,53,13,ox,65);
   rules(b,0,19,.42,77,3,23,ink);
   for(const x of [-37,37])b(x,42,.46,.85,47,.12,ink);
   return -.21;
 },
 'proof-replacement'({stamp,box:b,disk,ring,label,seg}){
   b(3,3,0,108,147,1,0x989c91,2);b(0,0,.86,107,147,.63,bone,1);
   b(0,-50,1.29,91,24,.13,blue);
   label('ORDER',0,-50,16,bone,78);rules(b,-9,-28,1.29,73,5,8,0x897c69);
   ring(13,34,1.32,28,3,.18,ox,24);ring(13,34,1.35,23,.97,.17,ox,22);
   stamp(217,13,34,1.6,15,ox);label('217',13,34,19,ox,40,-.12);
   seg(-45,30,-24,51,1.36,2.4,.15,blue);seg(-46,49,-22,34,1.38,2.2,.16,blue);
   for(const y of [-70,-61])disk(-41,y,1.45,1.6,.42,steel,8);
   b(-41,-65.5,1.75,1.4,9,.73,steel,0,'satin');
   return .13;
 },
 'proof-requests'({stamp,box:b,poly,label,disk,seg}){
   const slips=[0x739a96,0xc59182,0xead39b,0xb2c5be,0xf8e6cb];
   for(let j=0;j<5;j++){
     const x=7*j-14,z=j*1.6,y=5*j-10;
     poly([[x-50,y-28],[x+47,y-40],[x+55,y+25],[x-42,y+37]],z,1.3,slips[j],.19);
   }
   b(-25,1,7.7,13,85,2,ox,1,'cloth');
   for(const x of [-29,-21])b(x,1,8.76,1,83,.2,0xe59868);
   for(let j=0;j<5;j++)seg(-10,5+j*4,55,-3+j*4,7.2,.73,.12,blue);
   for(const [x,y] of [[11,16],[34,8]]){
     disk(x,y,7.54,5.3,.32,ink,12);b(x+4,y-11,7.54,2.5,22,.3,ink);
   }
   seg(15,-6,38,-14,7.55,4,.31,ink);label('REQUEST',23,28,6.8,ox,53,-.12);return -.2;
 },
 'proof-reservation'({stamp,box:b,label,face:t}){
   // Folded table tent viewed from the dining room side.
   for(const s of [-1,1]){
     const outer=[[ -73,s*33,0],[73,s*33,0],[73,0,47],[-73,0,47]];
     const inner=outer.map(([x,y,z])=>[x,y-s*.8,z-.2]);
     // The two slopes are real faces. Preserve the opening at each end.
     t(s===1?outer.slice().reverse():outer,0x21473f,'cloth');
     // Lettering follows both pitched faces, facing the reader from either side.
     const foil=(x,y,w,h)=>{
       const at=(X,Y)=>[-s*X,s*Y,47.22-Y*47/33];
       t([at(x,y),at(x,y+h),at(x+w,y+h),at(x+w,y)],gilt,'satin',false,true);
     };
     for(const y of [6,27])foil(-65,y,130,1);
     const fonts={R:[30,17,17,30,20,18,17],E:[31,16,16,30,16,16,31],S:[15,16,16,14,1,1,30],V:[17,17,17,17,17,10,4],D:[30,17,17,17,17,17,30]};
     for(const [j,ch] of [...'RESERVED'].entries())fonts[ch].forEach((row,y)=>{
       for(let col=0;col<5;col++)if(row&(16>>col))foil(j*13+2*col-50,y*1.5+11,1.99,1.49);
     });
     t(s===1?inner:inner.slice().reverse(),ink);
     for(let k=0;k<4;k++){const i=(k+1)%4;t([outer[k],outer[i],inner[i],inner[k]],gilt,'satin');}
   }
   b(0,0,47,146,2,1.2,gilt,0,'satin');
   label('RESERVED',0,11,16,0xffda84,126);label('1',0,-24,14,bone,25);
   return -.15;
 },
 'proof-salt'({stamp,box:b,seg,poly,disk,label}){
   for(let i=0;i<3;i++){
     const x=(i-1)*54,y=i===1?-3:0;
     b(x,y,.12*i,54,117,1,[0xb99e78,0xe5d1a4,0xcab488][i]);
     b(x-25,y,.72,1.1,113,.11,0xf5e4b8);
   }
   const path=(p,z,w,c)=>p.slice(1).forEach(([x,y],i)=>seg(...p[i],x,y,z+i*.012,w,.16,c));
   path([[-81,-15],[-54,-24],[-19,-11],[12,-35],[38,-12],[64,-13],[80,3]],.89,5.4,0x5c989c);
   for(let i=0;i<3;i++)path([[-69,36-i*6],[-40,20-i*6],[-21,24-i*6],[3,49-i*6]],.88,.9,0x82633d);
   path([[-63,44],[-32,-2],[-6,9],[24,-23],[51,11],[59,27]],1.14,2.9,ox);
   disk(-63,44,1.31,4,.24,ink,10);seg(51,19,67,35,1.44,4,.18,ox);seg(51,35,67,19,1.45,4,.19,ox);
   poly([[-65,-50],[-60,-32],[-70,-32]],1.1,.18,ink);label('N',-65,-25,9,ink,11);
   return -.23;
 },
 'proof-seatcard'({stamp,box:b,poly,disk,ring,label,seg}){
   b(0,0,0,124,72,1.8,0x163652,5);
   b(-10,0,1.15,92,63,.46,0xe6d3a5,3);
   b(46,0,1.24,17,59,.51,teal,1);
   for(let y=-27;y<=27;y+=6)b(32,y,1.47,1.5,3,.18,ink);
   b(-10,-21,1.46,77,9,.16,blue);label('WINDOW',-10,-21,8,bone,62);
   stamp(40,-12,6,1.62,31,ink);label('40',-12,6,37,ink,55);seg(-36,22,16,20,1.55,1.5,.16,ox);
   disk(46,0,1.61,6.7,.22,ink);ring(46,0,1.87,6,2,.47,gilt,14);
   return .24;
 },
 'proof-slip'({stamp,box:b,label,poly}){
   b(0,0,0,92,167,.72,0xdbdfce);
   for(let j=0;j<2;j++){
     const x=j?41:-41;
     b(x,0,.52,10,166,.19,0x9db9b3);
     for(let k=-7;k<=7;k++)b(x,11*k,.76,4.8,4,.17,ink,.6);
   }
   for(let i=0;i<9;i++)poly([[-45+10*i,83],[-35+10*i,83],[-40+10*i,88]],0,.64,0xe4e5d5);
   b(0,-58,.49,65,19,.18,teal);label('WEIGH',0,-58,14,bone,60);
   rules(b,0,-36,.56,63,4,7,0x859795);stamp(12000,0,4,.76,14,ink);label('12 000',0,4,15,ink,63);label('kg',0,19,10,blue,15);
   for(let i=0;i<18;i++)b(i*3.4-29,51,.52,i%3===0?2.3:1.1,26-i%4,.19,ink);
   return -.27;
 },
 'proof-sublet'({stamp,box:b,label,seg,disk}){
   for(let j=0;j<3;j++)b(4-j*3,6-j*4,j,113,148,.93,[0x9c7852,0xb9b7a3,bone][j],1);
   b(-3,-46,2.61,92,2,.2,ink);label('SUBLET',-3,-58,12,ink,83);
   rules(b,-8,-34,2.59,83,5,7,0x968871);
   for(const y of [14,33,52]){
     b(-3,y+5,2.66,89,.75,.17,0xa36955);endorsing(seg,-8,y,2.86,blue);
   }
   b(47,21,3.24,15,19,.48,ox,1);stamp(3,47,21,3.6,12,bone);label('3',47,21,13,bone,9);
   for(const x of [-50,-39])b(x,-61,3.14,2,30,1.26,steel,.5,'satin');
   b(-44.5,-76,3.14,12,2,1.26,steel,.4,'satin');return .09;
 },
 'proof-third'({stamp,box:b,label,seg,poly}){
   b(-6,-7,0,126,88,.74,0x534455);
   poly([[-65,-46],[65,-46],[65,26],[46,46],[-65,46]],.94,.84,0xe68c9b);
   poly([[46,46],[46,26],[65,26]],1.57,.31,0xf7bfba);
   b(-44,-1,1.54,27,82,.3,0xa04455);
   for(let j=-1;j<=1;j++)b(-44+5*j,-1,1.83,1.7,14,.16,bone);label('III',-44,-1,16,bone,23);label('COPY',13,-30,12,ink,48);
   rules(b,12,-16,1.63,70,6,6,0x86435a);
   endorsing(seg,9,27,1.82,ink);return -.18;
 }
};
export const {model:jobPrintModel,art:jobPrintArt}=casting(designs);
