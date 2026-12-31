// Transparent inventory portraits in the same perspective as the rail
// accessories. Draw at the target scale for both stash and inspection.
export const hasInfrared=id=>id==='fit-nocturne-ir-laser'||id==='fit-umbral-ir-lamp';
export function paintInfrared(g,id,w,h){
 if(!hasInfrared(id))return false;
 const lamp=id==='fit-umbral-ir-lamp';
 g.save();
 const k=.91*Math.min(w/136,h/(lamp?92:76));
 g.translate(w*.5,h*.5);g.scale(k,k);g.rotate(-.24);
 const dark='#111920',rim='#83959e',steel='#394553',gold='#e9ba7b';
 function panel(p,c,edge=dark){
  g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.closePath();
  g.fillStyle=c;g.fill();g.lineWidth=1.2;g.strokeStyle=edge;g.stroke();
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
 function oval(x,y,r,c){
  g.beginPath();g.ellipse(x,y,r*.55,r,0,0,Math.PI*2);g.fillStyle=c;g.fill();
 }
 function drum(x,y,r,len,mid){
  const sheen=g.createLinearGradient(x,y-r,x,y+r);
  for(const [p,c] of [[0,dark],[.08,rim],[.17,mid],[.31,'#8998a2'],[.48,mid],[.91,dark],[1,steel]])sheen.addColorStop(p,c);
  oval(x,y,r,sheen);rect(x,y-r,len,r*2,sheen);oval(x+len,y,r,mid);
  oval(x+len,y,r-1,dark);rect(x,y-r+2,len,1,'#aab5be');
 }
 // Raised dovetail, boxed power pack and shielded switch.
 panel([[-46,9],[18,9],[18,26],[9,30],[-46,30]],steel);
 panel([[-46,24],[18,24],[8,32],[-54,32]],dark);
 rect(-45,24,60,2,rim);rect(-48,30,54,2,steel);
 drum(-53,0,lamp?19:14,20,steel);
 drum(-44,0,19,65,lamp?'#456883':'#44545f');
 if(lamp){
  for(let j=0;j<4;j++)drum(-36+j*10,0,20,5,steel);
  drum(12,0,23,9,steel);drum(21,0,28,25,'#365071');
  drum(33,0,29,4,gold);drum(41,0,30,7,steel);
 }else{
  panel([[-46,-16],[-39,-23],[5,-23],[14,-14],[14,17],[7,22],[-43,22],[-49,16]],'#393f4c');
  panel([[-49,-16],[-37,-27],[12,-27],[19,-20],[8,-17]],'#77868c');
  rect(-39,-12,42,25,dark);rect(-36,-10,36,21,'#82527a');
  for(let j=0;j<3;j++)rect(-32+12*j,-7,4,14,'#dbc7bc');
  rect(-32,-31,23,5,dark);rect(-29,-32,17,4,gold);
  drum(17,0,19,20,'#414d62');drum(32,0,17,8,'#82527a');
  drum(39,0,20,12,steel);
 }
 for(const x of [-39,4]){oval(x,23,5,dark);oval(x,23,3.3,gold);rect(x-1,22,2,3,steel);}
 const x=lamp?48:51,r=lamp?26:16;
 oval(x,0,r,rim);oval(x,0,r-2,dark);oval(x,0,r-4,lamp?'#634a91':'#90386c');
 oval(x+1,1,r-6,lamp?'#281e49':'#441b38');oval(x-2,-r*.35,r*.37,lamp?'#9985e6':'#ee8fc2');
 oval(x-3,-r*.45,r*.16,'#f2e1ec');oval(x+2,r*.5,r*.1,'#df9dc9');
 g.restore();
 return true;
}
