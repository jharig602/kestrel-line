// The circular deck has two 1 x 3 metre stair wells on the east-west axis.
// Build the angular panels around the openings, leaving the collision grid intact.
export const inGallery=(map,z,x,y)=>map.id==='tunnels'&&z===1&&Math.hypot(x-158,y-42)<22;
const tau=2*Math.PI,n=96;
function pt(i,r,h=0){return [158.5+r*Math.cos(i*tau/n),h,42.5+r*Math.sin(i*tau/n)]}
export function galleryDeck(b,f){
 const panel=(a,c,d,e,i)=>{
   // Alternate plate batches, with a cooler oxide line at the welds.
   const tint=i%8===3?[.76,.84,.88]:i%2===0?[.94,.98,1]:[.84,.9,.95];
   b.quad(a,c,d,e,[0,1,0],[a,c,d,e].map(([x,,y])=>[x/f.w,1-y/f.h]),tint);
 };
 for(let i=0;i<n;i++){
   panel(pt(i,6),pt(i,0),pt(i+1,0),pt(i+1,6),i);
   if((i+2)%48<4)continue;
   panel(pt(i,21),pt(i,15),pt(i+1,15),pt(i+1,21),i);
 }
 for(const s of [-1,1]){
   const p=(x,y)=>[158.5+s*x,0,42.5+s*y],l=s<0?48:0;
   for(const [a,c] of [[15,17.5],[18.5,21]])panel(p(c,-1.5),p(a,-1.5),p(a,1.5),p(c,1.5),1);
   panel(pt(l-2,21),pt(l-2,15),p(15,-1.5),p(21,-1.5),0);
   panel(p(21,1.5),p(15,1.5),pt(l+2,15),pt(l+2,21),0);
   const q=(x,y)=>[158.5-s*y,.003,42.5+s*x];
   panel(p(15.1,-2.5),p(5.35,-2.5),p(5.35,2.5),p(15.1,2.5),0);
   panel(q(15.1,-2.5),q(5.35,-2.5),q(5.35,2.5),q(15.1,2.5),0);
 }
}
export function galleryRails(b){
 sectorPlates(b);
 const beam=(p,q,i)=>{
  b.limb(p(-.19),q(-.19),.38,'#245663',.23);
  b.limb(p(.035),q(.035),.107,'#dd8333');
  b.limb(p(.5),q(.5),.072,'#246072');
  b.limb(p(1.02),q(1.02),.083,'#ffc250');
  b.limb(p(0),p(1.07),.074,'#cb8631');
  if(i%6===1)b.limb(p(-.055),q(-.055),.065,'#e7faff');
 };
 for(let i=0;i<n;i++){
   for(const r of [6,15,20.67]){
     const [x,,y]=pt(i+.5,r);
     if(r<20&&Math.min(Math.abs(x-158.5),Math.abs(y-42.5))<2.48)continue;
     beam(h=>pt(i,r,h),h=>pt(i+1,r,h),i);
   }
   // Warning strips follow the gallery curve. Leave the two 1 x 3 m
   // stair openings and all four approaches completely clear.
   if((i+2)%48>=4){
     b.limb(pt(i,20.34,.008),pt(i+1,20.34,.008),.062,'#d3a960');
     if(i%4===0){
       b.limb(pt(i,20.67,-.065),pt(i,20.67,.173),.176,'#49555a');
       b.limb(pt(i,20.67,.888),pt(i,20.67,1.113),.116,'#f5e1b0');
       b.limb(pt(i,16.16,-.329),pt(i,20.65,-.329),.243,'#364953');
     }
   }
   if(i%2===0&&i%48)b.limb(pt(i,15,.016),pt(i,20.7,.016),.042,'#3a4e51');
 }
 // Broken ochre nosing along both stair lips and inset bridge strips.
 for(const axis of [-1,1])for(const edge of [-1,1]){
   for(let k=-3;k<=3;k++)
     b.box(158.5+18*axis+edge*.61,.004,42.5+k*.42,.166,.017,.326,k%2?'#ebae3b':'#333c40');
   for(let j=0;j<6;j++){
     const h=6.4+j*1.535,tint=j%3?'#ac7327':'#edc982';
     b.box(158.5+h*axis,.008,42.5+edge*2.188,1.416,.018,.092,tint);
     b.box(158.5+edge*2.188,.008,42.5+h*axis,.092,.018,1.416,tint);
   }
 }
 for(const s of [-1,1])for(const d of [-1,1])for(const rot of [false,true]){
   const p=(j,h)=>[158.5+s*(rot?2.39:5.48+j*1.56),h,42.5+d*(rot?5.48+j*1.56:2.39)];
   for(let j=0;j<6;j++)beam(h=>p(j,h),h=>p(j+1,h),j);
 }
}

// Inset enamel sectors on the four solid spokes. Numbers face the raid
// camera rather than rotating the 2 and 4 upside down at opposite ends.
const sectorColours=['#206181','#9b482f','#2d7262','#72456d'];
export const gallerySectors=sectorColours.map((colour,i)=>({
 x:158.5+[0,12.42,0,-12.42][i],z:42.5+[-12.42,0,12.42,0][i],colour
}));
function sectorPlates(b){
 const bars=[[0,-.58,.66,.15],[.345,-.3,.15,.59],[.345,.3,.15,.59],
  [0,.58,.66,.15],[-.345,.3,.15,.59],[-.345,-.3,.15,.59],[0,0,.66,.15]];
 for(const [i,{x,z,colour}] of gallerySectors.entries()){
  b.box(x,.002,z,1.83,.024,1.81,'#343b40');
  b.box(x,.026,z,1.67,.008,1.65,colour);
  for(const j of [[1,2],[0,1,6,4,3],[0,1,2,3,6],[5,6,1,2]][i]){
   const [u,v,w,d]=bars[j];
   b.box(x+u-(i===0?.33:0),.035,z+v,w,.011,d,'#f8efd6');
  }
  for(const s of [-1,1]){
   const ax=i%2?0:s,az=i%2?s:0;
   b.box(x+ax*1.32,.004,z+az*1.32,ax?.22:1.71,.022,az?.22:1.71,colour);
  }
 }
 // Panel clamped to the inside of the outer rim beside the west stair.
 // Keep the clear width of both landings. No cabinet spans an opening.
 const at=(u,v,h,w,d,H,c)=>b.box(138.42+u,h,39.85+v,w,H,d,c);
 at(0,0,.19,.41,1.25,1.08,'#244152');
 at(.22,0,.28,.08,1.12,.87,'#789499');
 at(.27,-.19,.73,.08,.52,.31,'#1e3237');
 for(const s of [-1,1])at(.32,.32,.74+s*.15,.052,.136,.134,s<0?'#bb4c32':'#b4dcaf');
 at(.03,0,1.27,.58,1.34,.095,'#e0b55d');
 for(let j=0;j<5;j++)at(.28,-.14,.36+j*.055,.026,.6,.023,'#293d46');
}

// Ground level only. Existing concentric survey circles and spokes stay
// visible outside the hoist bay. Paint lies in the floor atlas, never on
// the upper gallery or across the open well.
export function turbineApron(g){
 g.save();
 g.translate(158.5,42.5);
 const circle=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,tau);g.fill();};
 for(const [i,angle] of [.37,2.06,3.56,4.43].entries()){
  g.save();g.rotate(angle);g.translate(i%2?7.25:6.21,0);
  for(let j=0;j<8;j++){
   const u=-1.5+.135*j,v=.21*Math.sin(j*2+i);
   circle(u,v,.12+.047*j,'#141b2261');
   circle(u+.13,v+.08,.09+.029*j,'#332b2460');
  }
  circle(0,0,1.06,'#2d2d2c');circle(0,0,.98,'#a69984');circle(0,0,.88,'#555e60');
  for(let j=0;j<8;j++){
   const a=tau*j/8;
   circle(.75*Math.cos(a),.75*Math.sin(a),.077,'#252a29');
  }
  for(const s of [-1,1]){
   g.fillStyle='#272d30';g.fillRect(-.32,s*.27-.07,.64,.14);
  }
  g.restore();
 }
 // The crane trolley centre in works.js is five metres east and eight
 // metres north of the rotor. A worn lifting square sits under the hook.
 g.translate(5,-8);
 g.fillStyle='#292f35b5';g.fillRect(-2.8,-2.8,5.6,5.6);
 for(let i=0;i<4;i++){
  g.rotate(Math.PI/2);
  g.fillStyle='#30291f';g.fillRect(-2.8,-2.8,5.6,.43);
  g.fillStyle='#efb33d';
  for(let j=0;j<8;j++){
   const x=-2.69+j*.65;
   g.beginPath();g.moveTo(x,-2.8);g.lineTo(x+.31,-2.8);g.lineTo(x+.54,-2.37);g.lineTo(x+.23,-2.37);g.closePath();g.fill();
  }
  g.fillStyle='#e5dcc4';g.fillRect(-.07,-2.05,.14,1.36);
 }
 g.strokeStyle='#e9d9a9';g.lineWidth=.13;g.beginPath();g.arc(0,0,1.25,0,tau);g.stroke();
 g.fillStyle='#efbe55';g.font='bold .91px sans-serif';g.textAlign='center';g.fillText('LIFT',0,.32,2.1);
 g.restore();
}
