import {painted,drawTile} from '../ui/lootArt.js';
import {casting,ink,ox,gilt,bone,teal,steel} from './jobCasting.js';
const enamel=0x2c4035,coal=0x191f26,brass=0xd89944,copper=0x92532b;
const designs={
 'proof-strap'({box:b,seg,disk}){
   // Twice folded, with the return tail just clear of the lower binding.
   for(let j=0;j<3;j++)b(-3+j*2,-4+j*4,j*4,43,143,4,[0x66552e,0x877141,0x657043][j],2,'cloth');
   for(let i=-3;i<4;i++)b(1+5*i,2,10.35,1.8,128,.55,0x88925a,.2,'cloth');
   for(const s of [-1,1]){
     const y=s*58;
     b(1,y,12,48,18,4,0x374132,1,'cloth');
     for(const j of [-1,1]){
       b(1+24*j,y+s*15,12,6,47,9,steel,2,'satin');
       disk(1+j*13,y,15.4,3.7,2.5,0x859392,10);
       b(1+13*j,y,16.81,4,.81,.43,ink);
       seg(-16,s*29,17,s*(29+14*j),11,1.3,.65,0xf3d59e,'cloth');
     }
     b(1,y+s*36,12,51,7,10,steel,1,'satin');
     b(1,y+s*18,13,45,9,7,0x474b49,1,'satin');
     b(1,y+s*25,16,6,22,4,0xa19877,1,'satin');
   }
   b(1,0,13,55,22,6,0xc26527,2,'cloth');
   for(const y of [-7,7])b(1,y,16.1,51,1,.7,bone,0,'cloth');
   return -.52;
 },
 'proof-tallies'({box:b,disk,ring,label,stamp}){
   // Two ranks on a perforated, salt-worn keeper. Pins and stamps match the count.
   b(0,0,0,156,93,6,enamel,4);b(0,-40,3.58,146,4,1.4,0x70816e,0,'satin');
   for(const x of [-69,69])disk(x,-40,4,2.4,2,steel,8);
   for(let i=0;i<11;i++){
     const x=i<6?24*i-60:24*(i-6)-48,y=i<6?-12:24,z=5+(i%3)*.19;
     const c=[0xc6883d,0xdbac54,0xb77f3a,0xdb9248][i%4];
     b(x,y-8,z,12,18,2.7,c,3,'satin');
     disk(x,y,z,11.1,3,c,12);ring(x,y,z+1.69,9.55,.91,.53,copper,12);
     disk(x,y-12,z+1.26,2.8,3.9,coal,8);
     disk(x,y-12,z+3.34,1.46,1.1,steel,8);
     stamp(String(i+1).padStart(2,'0'),x,y,z+2.16,8.1,ink);label(String(i+1).padStart(2,'0'),x+1,y-2,9,ink,14);
   }
   return -.075;
 },
 'proof-tap'({box:b,seg,disk,ring}){
   for(let j=0;j<4;j++)ring(-14,3,1+j*4,49-j*2,4,4,coal,28,'rubber');
   for(const s of [-1,1]){
     const x=s>0?57:37,y=s>0?20:-20,c=s>0?0xb4452c:0x40494e;
     seg(-15,s*44,x-7,s*52,6,4,4,coal,'rubber');
     seg(x-7,s*52,x,s*28,6,4,4,coal,'rubber');
     seg(x,y,x,-y*.45,7,12,11,c,'rubber');
     b(x,-y*.44,8,14,16,7,steel,3,'satin');
     disk(x,-y*.44,12.54,3.2,2,copper,10);
     for(const k of [-1,1])seg(x+4*k,-y*.65,x+1.5*k,-y*1.73,7.2,4,6,steel,'satin');
     for(let j=0;j<3;j++)b(x,y-s*j*5,12.7,13,1.75,2.2,c,0,'rubber');
   }
   b(-56,0,9,22,13,19,teal,1,'cloth');return .24;
 },
 'proof-token'({ring,disk,poly,box:b,label,seg}){
   disk(0,0,0,22,3.7,copper,36);
   disk(0,0,1.95,21.47,.62,brass,36);
   ring(0,0,2.45,20.69,1.07,.55,0xf1bb5e,32);
   ring(0,0,2.31,17.62,.46,.47,copper,32);
   for(let i=0;i<28;i++){
     const a=i*Math.PI/14;
     disk(18.64*Math.cos(a),18.64*Math.sin(a),2.53,.44,.59,0xf0ca6a,6);
   }
   poly([[-14,0],[14,0],[9,5],[-10,5]],2.66,.83,enamel);
   b(-1,-3,2.67,16,5,.75,enamel);b(1,-7,2.63,4,4,.73,enamel);b(1,-9,2.9,6,1,.75,enamel);
   for(let i=-2;i<2;i++)b(2.5+4.1*i,-3,3.09,2.4,2,.39,0xffdd8c);
   for(let i=0;i<6;i++)seg(-11+i*3.5,7.4+i%2*1.3,-7.5+i*3.5,7.4+(i+1)%2*1.3,2.46,1,.43,0x805134);
   label('FERRY',0,-13,4.2,ink,19);label('1',0,12.4,5.4,ink,6);return -.13;
 },
 'proof-twins'({box:b,poly,disk,seg,label}){
   b(0,0,0,123,96,1.3,0xf3e7ce,1);
   b(0,-4,.74,111,77,.21,0xb5a088);
   // Two exposures onto the same fibre print, with the same winter coat and hood.
   poly([[-55,-10],[-28,-27],[16,-12],[55,-28],[55,33],[-55,33]],.97,.17,0x93826e);
   poly([[-55,9],[-29,-1],[7,6],[55,-12],[55,33],[-55,33]],1.11,.12,0x796958);
   for(const x of [-26,26]){
     disk(x,-13,1.41,14.2,.26,0x4e463c,14,'cloth');
     disk(x+2,-11,1.64,10,.21,0x2c2925,14,'cloth');
     poly([[x-4,-12],[x+9,-15],[x+8,-6],[x+4,-3],[x-1,-6]],1.82,.13,0xa38d73);
     seg(x-3,-11,x+8,-12,1.92,1.52,.13,0x514131);
     for(const side of [-1,1]){
       seg(x+side*9,-17,x+side*6,-23,1.89,3,.13,0x827159);
       poly([[x+side*13,-3],[x+side*22,5],[x+side*25,33],[x+side*10,33]],2.1,.21,0x453d32);
       for(let j=0;j<3;j++)seg(x+side*15,10+j*7,x+side*22,13+j*7,2.38,1.6,.14,0x685849);
     }
     poly([[x-14,33],[x-14,3],[x-10,-4],[x+10,-4],[x+14,2],[x+14,33]],2.37,.24,0x554839);
     seg(x-13,-5,x+4,4,2.73,5,.14,0x786651);seg(x+4,4,x+14,-4,2.73,5,.14,0x695843);
     seg(x+3,6,x+4,33,2.73,1.81,.18,0x322922);
     for(const y of [11,22])b(x-6,y,2.64,11,6,.21,0x645545);
   }
   label('PAY DAY',0,41,7,0x635447,59);return .11;
 },
 'proof-wages'({box:b,seg,disk,label}){
   b(-2,0,0,120,159,17,0x612719,6,'cloth');
   b(1,0,10,113,151,10,0xd3b986,2);
   for(const z of [9,12])b(1,75.3,z,108,1,.6,0x775138);
   b(-3,0,17,121,159,5,0x884429,4,'cloth');
   b(-55,0,16,18,157,11,0x4b2e25,3,'cloth');
   for(let j=-2;j<=2;j++)b(-55,j*32,22,18,3,2,gilt,.6,'satin');
   b(6,-20,20.16,83,60,1.65,gilt,1);
   b(6,-20,21.15,79,56,.58,0x263f37);
   label('WAGES',9,-31,16,0xfae1a6,63);label('No. 7',9,-12,11,bone,47);
   for(let i=0;i<2;i++){
     const x=3+i*2,y=25+i*14;
     for(const a of [-16,-3,10])seg(x+a,y+3,x+a+8,y-5,20,2,.8,0xd4ad69);
     seg(x-20,y+4,x+23,y-1,20.1,1.34,.79,0xd4ad69);
   }
   return .16;
 },
 'proof-waxseal'({seg,ring,disk,poly}){
   for(const s of [-1,1]){
     seg(-46,31*s,46,-31*s,1.5,4.6,3.2,0xd1b072,'cloth');
     seg(-45,32*s,45,-30*s,3.2,.76,.55,0x937140,'cloth');
   }
   disk(-4,1,4.13,24,5,0x682821,14,'rubber');
   for(let j=0;j<11;j++){
     const a=j*2*Math.PI/11,r=j%2?21:18;
     disk(Math.cos(a)*r,Math.sin(a)*r,6.74,5+j%4,4.52,ox,9,'rubber');
   }
   disk(1,0,7.43,21,6.1,0xac3022,23,'rubber');
   ring(1,0,11,17.6,2.7,1.46,0xda4f30,20,'rubber');
   poly([[-11,-6],[13,-6],[1,11]],10.9,1,0x76281e);
   seg(-22,4,-9,9,10.65,1.31,1,0x4c211f);seg(-9,9,-5,18,11.29,1,1.25,0x69221a);return -.2;
 },
 'proof-wedge'({face,seg,box:b}){
   const a=[[-60,-30,0],[60,-30,0],[60,30,0],[-60,30,0]];
   const top=a.map(([x,y])=>[x,y,20-x*.28]);
   face(a.slice().reverse(),coal,'rubber');face(top,0x424848,'rubber');
   for(let j=0;j<4;j++){const k=(j+1)%4;face([a[j],a[k],top[k],top[j]],j===3?0x1e2227:0x303b3c,'rubber')}
   for(let i=0;i<10;i++){
     const x=i*11-49;
     b(x,0,20.2-x*.28,4.5,54,3.5,i<2?0xc48e34:0x202a2b,.8,'rubber');
   }
   b(-60,0,20,3,23,14,0x827252,1,'rubber');return -.6;
 }
};
const cast=casting(designs);
export const jobRemnantModel=cast.model;
let doublePrint;
export function jobRemnantArt(g,d,w,h){
  if(!cast.art(g,d,w,h))return false;
  if(d.id!=='proof-twins')return true;
  const tile=painted(d.id);
  if(!tile)return true;
  // A double exposure reuses the same worker from the game's payroll photograph.
  // Straighten the existing print before cutting the two exposures from it.
  if(!doublePrint){
    doublePrint=document.createElement('canvas');doublePrint.width=doublePrint.height=240;
    const ctx=doublePrint.getContext('2d');
    ctx.translate(120,120);ctx.rotate(.194);ctx.translate(-120,-120);
    drawTile(ctx,tile,240,240);
  }
  g.save();g.translate(w*.5,h*.5);g.rotate(.11);
  const k=.915*Math.min(w/133,h/109);
  g.scale(k,k);
  g.fillStyle='#8c7760';g.fillRect(-56,-43,112,79);
  for(let j=0;j<2;j++){
    g.save();g.translate(j?56:-56,0);g.scale(j?-1:1,1);
    g.drawImage(doublePrint,73,57,62,113,0,-43,56,79);
    g.restore();
  }
  g.fillStyle='rgba(239,224,198,.19)';g.fillRect(-56,-43,112,79);
  g.fillStyle='rgba(251,242,210,.58)';g.fillRect(-32,-43,.47,79);
  g.restore();return true;
}
