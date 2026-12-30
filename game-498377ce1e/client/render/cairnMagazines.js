// Illustration meshes only. The existing fieldModel owns the magazine
// flags, parenting, seating transforms and reload animation.
import {mill} from './surveyFittings.js';
export function cairnMagazines(pressing){
 return {
  'reserve-carbine-slate':t=>slate(t,pressing),
  'reserve-pistol-adler':t=>adler(t,pressing),
  'reserve-carbine-larch':t=>larch(t,pressing),
  'reserve-pistol-gilt':t=>gilt(t,pressing),
  'reserve-pistol-union':t=>union(t,pressing)
 };
}
const ink=0x171c22,rubber=0x24282d,steel=0x60707b,edge=0xa2a9a8,brass=0xc59251;
const tau=2*Math.PI;

// Six rolled pressings, each defined by its half-width and outer radius.
// Keep the largest first so loose and seated drums share a clearance circle.
function spool(t,x,y,layers){
 const n=t.studio?32:16;
 for(const [d,r,color] of layers){
  const edge=Array.from({length:n},(_,i)=>[x+r*Math.cos(tau*i/n),y+r*Math.sin(tau*i/n)]);
  t.panel(edge,2*d,color,0,false,'rolled');
 }
 // A formed lip bridges two steps. Mirror its winding on the opposite cheek.
 return profile=>{
  const {turn}=mill(t);
  const opts={axis:2,x,y,n,ends:false};
  turn(profile,opts);
  turn(profile.map(([d,r],i)=>[-d,r,profile[i+1]?.[2]]).reverse(),opts);
 };
}
function radial(t,x,y,a,r0,r1,w,d,c){
 const q=Math.cos(a),s=Math.sin(a);
 const p=(r,u)=>[x+r*q-u*s,y+r*s+u*q];
 for(const sign of [-1,1])
  t.panel([p(r0,-w*.32),p(r1,-w*.54),p(r1,w*.54),p(r0,w*.32)],.84,c,sign*d,false,'rolled');
}
// The smaller turned hub meets the pressed face at the inner edge of the spokes.
function hub(t,x,y,profile){
 if(!t.studio)profile=[profile[0],...profile.slice(-4)];
 const back=profile.map(([d,r],i)=>[-d,r,profile[i+1]?.[2]]).reverse();
 mill(t).turn([...back,...profile],{axis:2,x,y,n:t.studio?16:8,ends:ink});
}
// Slate. Ocean-blue shell with a scalloped reinforcing star and an
// inset amber inspection ring. Leave the rear shoulder of the feed visible.
function slate(t,pressing){
 const ocean=0x324f68,zinc=0x849caf,steelBlue=0x526c7b;
 const {lips,shell,rib}=pressing(t,(a,u)=>[208+u+3*a,-14-a*32]);
 lips(208,-14,32,8.59,steel);
 shell(.14,.95,.33,31.64,8.57,ocean,2);
 shell(.19,.31,-1.11,32.25,9.48,zinc,1.29);
 for(const p of [3,24])rib(.32,.91,p,p+4,8.54,.57,steelBlue);
 const x=228,y=-61.61;
 const lip=spool(t,x,y,[[2.9,43,ink],[20.85,42.48,ocean],[23.31,41.76,zinc],
  [24.36,40.15,ink],[24.55,37.33,ocean],[24.77,15.32,zinc]]);
 lip([[24.36,38.46],[25.13,37.33,ocean],[25.13,32.86,steelBlue],[24.55,31.88,ink]]);
 if(t.studio)lip([[20.85,42.48],[23.31,41.76,zinc],[24.36,40.15,steelBlue]]);
 hub(t,x,y,[[24.77,15.32,zinc],[26.22,14.42,zinc],[26.72,12.38,ink],
  [27.15,11.76,brass],[27.15,9.86,ink],[28.09,8.14,steelBlue],
  [29.6,6.14,steel],[29.6,3.4,zinc]]);
 for(let j=0;j<8;j++){
  const a=tau*j/8;
  radial(t,x,y,a,14.83,32,5.6,24.89,steelBlue);
  if(t.studio)t.stud(x+35.08*Math.cos(a),y+35.08*Math.sin(a),25.45,1.24,ink);
 }
}
// Larch. Shallower bronze-backed wheel with dark elastomer scallops,
// a recessed warm hub and four pairs of oblique knurls.
function larch(t,pressing){
 const reed=0x826444,mist=0x505956,weather=0x8a9091;
 const {lips,shell}=pressing(t,(a,u)=>[237+u+1.76*a,-14-a*27]);
 lips(237,-14,32,8.51,edge);
 shell(.15,1,.27,31.53,8.97,mist,2.21);
 shell(.18,.3,-1.2,32.34,9.48,weather,1.69);
 const x=257,y=-51.24;
 const lip=spool(t,x,y,[[7.68,36.24,reed],[10.42,35.45,ink],[21.28,35.25,steel],
  [22.71,33.64,rubber],[23.18,32.09,ink],[24.85,28.82,rubber]]);
 lip([[10.42,35.45],[11.51,36.24,reed],[19.36,36.24,reed],[21.28,35.25,steel]]);
 if(t.studio)lip([[21.28,35.25],[22.71,33.64,rubber],[23.18,32.09,weather]]);
 hub(t,x,y,[[24.85,17.55,rubber],[26.13,16.77,weather],[26.13,13.86,ink],
  [27.64,12.23,reed],[28.67,8.71,brass],[29.6,7.42,mist],[29.6,4.15,steel]]);
 for(let j=0;j<4;j++){
  const a=tau*j/4;
  radial(t,x,y,a,16.9,29.14,7.25,25.17,reed);
  radial(t,x,y,a+.28,17.18,28.92,3.21,25.13,edge);
  if(t.studio)t.stud(x+22*Math.cos(a+.83),y+22*Math.sin(a+.83),25.55,1.69,steel);
 }
}
// Adler. Olive heel and slanted foot ridges under the slate pressing.
function adler(t,pressing){
 const green=0x68704d,moss=0x898c61;
 const {lips,shell,rib,witness}=pressing(t,(q,u)=>[20+u-16*q,-22-106*q]);
 lips(20,-22,28,9.81,steel);
 shell(.044,.898,.39,27.74,9.92,0x485057,1.91);
 shell(.084,.139,-.38,28.3,10.43,steel,1.53);
 for(const p of [3.15,21.34])rib(.178,.763,p,p+3,9.8,.71,edge);
 rib(.19,.753,9.1,18.52,9.89,.64,ink);
 for(let k=0;k<7;k++)witness(.256+.069*k,13.7,10.56,1.81,steel);
 shell(.723,.83,-.33,28.79,10.55,steel,2.4);
 shell(.798,.957,-.734,30.41,11.88,green,2.92,1,'polymer');
 for(let j=0;j<3;j++)rib(.812+j*.046,.838+j*.046,3.15,26.57,11.79,.57,moss);
 shell(.939,1,-1,31.26,12.5,rubber,2.35,1,'rubber');
 rib(.956,.984,12.55,21.38,12.42,.08,green);
}
// Gilt. Pale curved spine with alternating brass witness ports and a
// single flared hard-anodized boot. Its inlay wraps both sides.
function gilt(t,pressing){
 const gilt=0xc18f4e,satin=0x969b96,wine=0x493330;
 const {lips,shell,rib,witness}=pressing(t,(q,u)=>[20+u-14*q-2*q*q,-22-106*q]);
 const n=t.studio?5:2;
 lips(20,-22,28,9.71,edge);
 shell(.042,.939,.16,27.24,9.76,satin,1.68,n);
 rib(.113,.84,2.8,5.74,9.52,.71,steel,n);
 rib(.129,.792,19.12,23.39,9.55,.89,gilt,n);
 for(let i=0;i<7;i++)witness(.218+i*.087,10.44+3.11*(i%2),9.9,1.63,gilt);
 shell(.72,.785,.34,28.14,10.42,steel,1.61);
 shell(.774,.94,-.98,28.68,11.32,wine,2.44);
 rib(.796,.909,2.19,24.81,11.24,.28,gilt);
 rib(.812,.891,4.15,22.83,11.43,.37,wine);
 rib(.826,.877,10.84,16.11,11.68,.3,gilt);
 shell(.922,.963,-.45,29.55,11.76,gilt,2.77);
 shell(.956,1,-1,31.76,12.5,rubber,2.31,1,'rubber');
}
// Union. Blued sides, full-length stamped flutes and a walnut extension
// picked out with a pair of steel fasteners.
function union(t,pressing){
 const blue=0x344052,walnut=0x895030;
 const {lips,shell,rib,witness}=pressing(t,(q,u)=>[20+u-17*q,-22-106*q]);
 lips(20,-22,28,8.92,steel);
 shell(.046,.885,.73,27.79,9.02,blue,1.79);
 for(const p of [3.14,9.36,15.58]){
  rib(.126,.788,p,p+4.02,8.96,.78,steel);
  rib(.171,.76,p+.87,p+3.1,9.6,.36,ink);
 }
 for(let j=0;j<6;j++)witness(.16+j*.103,22.73,9.03,1.34,edge);
 shell(.752,.819,.33,28.62,10.11,ink,2.06);
 shell(.8,.962,-.42,29.78,11.68,walnut,2.42,1,'wood');
 for(const u of [6.11,21.54])witness(.89,u,11.72,1.48,brass);
 rib(.914,.935,1.8,27.61,11.61,.38,brass);
 shell(.952,1,0,32.82,12.5,rubber,2.71,1,'rubber');
}
