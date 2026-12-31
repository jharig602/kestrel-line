// Fixed service work only. The wheel stops are low individual rail shoes,
// not a new collision barrier across the running path.
const ivory='#e7e4ce',iron='#373f43',zinc='#86918f',gold='#eda737',red='#ae3929',dark='#20282b';
export function galleryRail(b,m){
 const line=m.land.lines.find(l=>l.kind==='rail');
 if(!line)return;
 const west=line.points[0][0]+.5,east=line.points.at(-1)[0]+.5,z=line.points[0][1]+.5;
 const jacks=m.fittings.filter(f=>f.kind==='jacks'&&!f.z&&Math.abs(f.y+f.h/2-z)<1.5);
 // Terminate before the service pad. The old painted rails beyond the
 // new shoes disappear under the pad rather than through the pistons.
 const end=jacks.find(f=>f.x<=east&&f.x+f.w>=east-1);
 const stop=end?end.x-.6:east;
 for(const [x,sign] of [[west,1],[stop,-1]]){
  b.box(x+sign*.31,.011,z,.72,.044,2.82,iron);
  for(const s of [-1,1]){
   const u=z+.86*s;
   b.box(x+sign*.52,.054,u,1.08,.072,.18,zinc);
   b.box(x+sign*.23,.112,u,.39,.191,.34,red);
   b.box(x+sign*.23,.302,u,.4,.048,.36,gold);
   b.limb([x+sign*.36,.29,u],[x+sign*.83,.08,u],.124,iron);
   b.box(x+sign*.035,.148,u,.035,.093,.24,ivory);
  }
 }
 for(const f of jacks){
  // The north jack straddles an inspection plate. Across the adjacent
  // running surface two grooves keep the rail direction readable.
  const terminal=f===end,x=terminal?(stop+east+.36)/2:f.x+f.w/2;
  const w=terminal?east+.36-stop:f.w+.78,d=terminal?3.85:3.4;
  b.box(x,.009,z,w,.037,d,iron);
  for(let i=-3;i<=3;i++){
   const u=z+i*d/7;
   b.box(x,.046,u,w-.08,.012,d/7-.035,i%2?'#686d68':'#596460');
  }
  for(const s of [-1,1]){
   b.box(x,.058,z+s*(d/2-.12),w-.09,.008,.115,gold);
   if(!terminal)b.box(x,.057,z+s*.86,w,.013,.072,dark);
   for(let j=0;j<6;j++)b.box(x+(j-2.5)*w/6,.068,z+s*(d/2-.12),w/14,.009,.126,dark,.22);
  }
 }
 // Riveted inspection ring and segmented oil drain under the generator.
 const rotor=m.marks.find(l=>l.kind==='rotor');
 if(!rotor)return;
 const x=rotor.x+rotor.w/2,v=rotor.y+rotor.h/2;
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,c=Math.cos(a),s=Math.sin(a);
  const plate=(r,y,w,h,d,col)=>b.box(x+r*c,y,v-r*s,w,h,d,col,a);
  plate(3.2,.008,.71,.021,.593,i%3?iron:'#414746');
  plate(3.21,.03,.32,.008,.6,dark);
  plate(3.21,.039,.34,.009,.092,zinc);
  if(i%2===0)plate(3.46,.031,.103,.011,.25,gold);
 }
}
