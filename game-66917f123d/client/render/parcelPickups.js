// Personal effects and sealed cargo. Match the printed inventory art where
// possible. The negative and the garnet use their own designs in the raid.
import {surveyTools} from './surveyPickups.js';
import {centrePickup,turn} from './reservePickups.js';
const ink=0x131c22,iron=0x444e53,steel=0xb5bbb9,ice=0xdfeae8,linen=0xe0ce9d,cream=0xfaf3d8;
const ochre=0xa16c34,gold=0xf0bd56,copper=0xdd6e2c,umber=0x63341f,tan=0xc08753;
const olive=0x596141,pine=0x264a44,blue=0x2c3b52,indigo=0x182c3c;
const red=0xb72d28,wine=0x6e1820,orange=0xe5651e,sides=[-1,1];
export const parcelSpans={
 'med-survival':.521,'med-satchel':.566,'l-scarf':.44,'l-archive':.361,
 'l-bonds':.419,'l-manifest':.379,'l-pendant':.285,'l-copper':.352,'l-capsule':.356
};

function survival({box,buckle,stud}){
 box(0,0,0,118,55,30,ink,9,'rubber');
 box(0,0,3,116,57,6,olive,6);
 box(0,0,13,113,52,13,olive,6);
 for(const s of sides){
  for(let j=0;j<7;j++)box(-45+j*15,s*27,-3,6,4,18,iron);
  box(s*54,0,8,10,56,22,pine,4);
  box(s*35,2,19,12,43,5,pine,3);
  box(s*35,0,21,9,38,3,olive,2);
 }
 box(0,0,20,119,13,5,orange,2,'cloth');
 for(const s of sides){
  box(s*59,0,4,3,13,31,orange,1);
  box(0,5*s,22.6,108,1,.6,0xffaf3b);
 }
 buckle(5,0,24,19,iron);stud(-34,0,22.9,3.1,ink);
 for(const s of sides)box(s*24,-27,1,12,6,11,steel,1);
}

function satchel({box,tape,buckle,stud}){
 // The long strap drapes behind the canvas, folded into its own footprint.
 for(const s of sides){
  tape(54*s,22,67*s,-21,-3,10,7,umber);
  tape(68*s,-21,21*s,-42,-3,10,7,umber);
  tape(65*s,-21,29*s,-37,1,1.7,1,tan);
 }
 box(0,-41,-3,46,11,8,umber,2);
 box(0,0,0,107,72,32,0x394430,9,'cloth');
 box(0,-12,14,104,44,14,olive,7,'cloth');
 box(0,14,23,109,48,9,olive,6,'cloth');
 box(0,-9,27,101,4,3,0x263729,1);
 for(const s of sides){
  box(s*37,1,27,11,67,6,umber,2);
  box(s*37,3,30,6,55,1,tan);
  buckle(s*37,-11,32,17,0xae884e);
  stud(s*37,23,30,3,steel);
 }
 box(0,13,28,29,9,2,cream);box(0,13,28.3,9,29,2,cream);
}

function scarf({box,loop,tape}){
 const wool=0x907f73,warm=0xc2ab97,deep=0x603a2d;
 box(0,12,0,71,56,16,wool,11,'cloth');
 for(const s of sides){
  const x=s*18,y=s*5-19;
  box(x,y,6,34,61,20,s>0?warm:wool,4,'cloth');
  for(const offset of [-11,-5,2,9])box(x+offset,y,16,3,52,2,0xb29d85,0,'cloth');
  for(const offset of [-11,-17])box(x,y+offset,17,34,3,1.5,red);
  for(let j=0;j<7;j++){
   const u=x-14+j*4.7;
   tape(u,y-28,u-2+s*j%3,y-37-(j*5)%6,9,3,6,warm);
  }
 }
 for(const [r,z,c] of [[38,16,deep],[36,20,wool],[31,24,warm],[26,28,deep],[24,31,warm]])
   loop(0,19,r,10,z,11,c,14);
 for(let j=0;j<5;j++)tape(15+j*4,12+j*4,19+j*4,10+j*4,36-j*3,2,2,red);
}

function negative({box,mark,dash,panel}){
 box(-5,0,0,88,74,10,umber,3);
 box(-5,0,5,84,71,3,tan,2);
 // Blueprint-blue silver image, winding pale river, contour lines and
 // film sprockets distinguish the negative from an ordinary photograph.
 box(6,-2,7,98,60,4,ink,1);
 box(6,-2,9,90,44,1.5,0x346075);
 panel([[-39,-24],[20,-24],[-4,3],[-39,13]],10,.8,0x23475e);
 for(const y of [-28,24])for(let j=0;j<11;j++)mark(-34+j*8,y,9.1,4,3,tan);
 for(let i=0;i<4;i++){
  dash(23+i*6,19,9+i*6,10,10.2,1.3,0x79a3aa);
  dash(9+i*6,10,21+i*6,-4,10.4,1.3,0x79a3aa);
 }
 const line=[[-13,19],[-18,8],[-4,3],[2,-8],[18,-14],[24,-24]];
 for(let i=1;i<line.length;i++)dash(...line[i-1],...line[i],10.9,4,cream);
 mark(-27,10,11.1,10,1,ice);mark(-27,10,11.1,1,9,ice);
 box(-20,31,7,23,7,3,linen);
}

function bonds({box,disk,tape,loop}){
 box(0,0,0,101,64,14,linen,2);
 for(const z of [-5,-2,2,5])box(0,0,z,102,65,1,0xab995f);
 box(0,0,7,101,64,2,cream,1);
 box(0,0,8,94,56,1,pine);
 box(0,0,8.6,88,50,1,0xe8e2be);
 for(const s of sides){
  disk(s*31,0,9,10,1.6,pine);disk(s*31,0,10,8,1,0x9dbe92);
  for(const t of sides)disk(39*s,20*t,9.4,3,2,pine,8);
  for(let i=0;i<3;i++)box(0,s*(13+i*4),9.2,39-i*6,.9,.7,pine);
 }
 for(const s of sides){
  box(51*s,0,1,2,7,16,red);
  box(0,32*s,1,7,2,16,red);
  loop(s*8,2,7,3,13,3,red,10);
  tape(0,0,s*11,-14,12,4,2,wine);
 }
 box(0,0,10,103,7,2,red);box(0,0,10.8,7,66,2,red);
 disk(0,0,14,5,5,red);
}

function manifest({box,tape,stud,buckle}){
 box(0,0,0,72,92,26,umber,6);
 box(1,0,1,70,88,21,linen,2);
 for(const z of [-7,-4,1,5,8])box(0,0,z,72,89,.9,tan);
 box(0,0,13,76,95,5,indigo,3);
 box(-33,0,4,10,95,27,umber,3);
 for(const s of sides){
  box(34,s*39,16,7,15,2,ochre);
  box(30,s*44,16,13,5,2,ochre);
  stud(-33,s*34,17,2.7,ochre);
 }
 box(-2,25,16,40,18,1.7,linen);
 for(let j=0;j<3;j++)box(-6,20+4*j,17,24-j*4,1.5,1,ink);
 box(3,0,17,12,96,4,umber,1);box(0,-7,18,77,12,4,tan,1);
 tape(-34,-11,33,-11,20.2,1,.6,linen);
 buckle(7,-7,22,20,gold);
}

function garnet({loop,face,join,disk}){
 // Open chain links lead into a faceted cabochon in a claw setting.
 for(const s of sides)for(let j=0;j<5;j++)loop(s*(6+6*j),13+6*j,5.4,2.3,0,4,gold,8);
 loop(0,9,8,4,0,7,ochre,10);
 disk(0,-18,0,29,12,ochre,16);
 loop(0,-18,29,4,7,4,gold,16);
 const tier=(r,z,a)=>Array.from({length:8},(_,i)=>[r*Math.cos(i*Math.PI/4+a),-18+r*Math.sin(i*Math.PI/4+a),z]);
 const rim=tier(24,6,0),crown=tier(18,13,0),table=tier(10,17,0);
 join(rim,crown,0x861727);
 for(let i=0;i<8;i++){
   const j=(i+1)%8;
   face([crown[i],crown[j],table[j],table[i]],[red,0x9d0a23,0xef3b36,wine][i%4]);
 }
 face(table,0xcd2133);
 for(const s of sides)for(const t of sides)disk(s*17,-18+t*17,9,3.5,5,gold,8);
}

function assay({panel,box,tape,face,join}){
 panel([[-40,-37],[40,-37],[32,12],[-32,12]],0,29,tan,4,'cloth');
 box(0,9,1,78,47,29,umber,7);
 for(const [x,y,r,h] of [[-23,19,13,9],[19,23,16,13],[-7,27,12,16],[1,9,21,19],[24,4,12,16],[-23,0,11,17]]){
  const ring=(R,H)=>Array.from({length:6},(_,i)=>[x+R*Math.cos(i*Math.PI/3),y+R*Math.sin(i*Math.PI/3),H]);
  const bottom=ring(r,11),edge=ring(r*.76,13+h*.5),top=ring(.45*r,14+h);
  join(bottom,edge,0xa53d17);
  for(let j=0;j<6;j++)face([edge[j],edge[(j+1)%6],top[(j+1)%6],top[j]],j%2?0xf9994a:copper);
  face(top,0xef8147);
 }
 for(const s of sides){
  tape(s*29,-26,s*36,11,13,8,10,linen);
  tape(s*36,12,s*38,26,13,8,9,linen);
 }
 box(0,-11,18,75,10,9,linen,3,'cloth');
 box(-2,-23,15,26,11,2,cream);box(-2,-23,16.2,21,3,.7,red);
 tape(-22,-18,-25,-35,15,3,3,red);
}

function capsule(k){
 turn(k,[[-53,8,umber],[-51,16,ochre],[-45,21,ochre],[-41,22,gold],[-36,22,umber],[-35,21,ochre],
  [-33,20,ink],[28,20,olive],[31,21,ink],[33,22,gold],[37,22,ochre],[38,21,umber],
  [43,21,ochre],[48,18,tan],[52,8,ochre]],16);
 k.box(0,-3,19,20,41,4,umber,3);
 k.box(0,-3,21,16,37,2,linen,2);
 for(const s of sides)k.stud(0,-3+s*14,21,2.4,iron);
 for(let i=-2;i<=2;i++)k.box(i*2.3,-3,22.5,1.1,i%2?12:17,1,ink);
}

const parcelModels={
 'med-survival':[survival,.24],'med-satchel':[satchel,-.18],'l-scarf':[scarf,-.26],
 'l-archive':[negative,-.17],'l-bonds':[bonds,.11],'l-manifest':[manifest,.25],
 'l-pendant':[garnet,-.17],'l-copper':[assay,.07],'l-capsule':[capsule,1.06]
};
export function parcelPickup(id){
 if(!Object.hasOwn(parcelModels,id))return null;
 const k=surveyTools(),[illustratePickup,angle]=parcelModels[id];
 illustratePickup(k);
 return centrePickup(k,angle);
}
