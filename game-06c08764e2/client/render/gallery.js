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
 const beam=(p,q,i)=>{
  b.limb(p(-.19),q(-.19),.38,'#245663',.23);
  b.limb(p(.035),q(.035),.107,'#dd8333');
  for(const h of [.5,1.02])b.limb(p(h),q(h),.069,'#f3b443');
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
