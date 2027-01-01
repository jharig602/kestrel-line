// Field illustrations for the next equipment set. All dimensions here
// are in inventory artwork units, using the common grip and optic anchors.
const ink=0x131a20,carbon=0x252e33,gun=0x424c53,steel=0x738188;
const brass=0xd9ac61,amber=0xe7782f,red=0xae4832,olive=0x61684b;
export const frontierProfiles={
 'shotgun-sluice':[488,0x46625e,0x53625e,75,'pump'],
 'shotgun-thresher':[452,0x804134,0x474045,86,'rail'],
 'shotgun-plover':[497,0x98522f,0x666f75,58,'pump'],
 'pistol-needle':[188,0x325366,0x5b6775,0,'pistol'],
 'smg-stoker':[288,0x89552e,0x414847,101,'wire'],
 'carbine-bearing':[438,0x69734c,0x394746,73,'rail'],
 'rifle-lantern':[557,0x987342,0x515963,47,'hunter'],
 'rifle-curlew':[520,0xb98a4e,0x4b565f,24,'hunter'],
 'rifle-thistle':[566,0x5a3626,0x555b60,20,'hunter'],
 'rifle-skua':[548,0x67756a,0x434b4f,41,'hunter'],
 'rifle-gannet':[628,0xcfc5ab,0x575f63,52,'hunter']
};
export const frontierGun=id=>Object.hasOwn(frontierProfiles,id);
export function magazineHost(id){
 const host=id?.replace(/^(mag|long|reserve)-/,'');
 return host!==id&&frontierGun(host)?host:null;
}
const origin=type=>type==='pistol'?0:type==='wire'?79:type==='rail'?133:162;
function circle(t,x,y,r,z,w,c,n=16){
 t.panel(Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n)]),w,c,z,false,'rolled');
}
export function frontierMagazine(t,id,mag){
 const [,,metal,depth,type]=frontierProfiles[id];
 const {box,panel,stud}=t;
 const extra=mag?.id?.startsWith('long-'),reserve=mag?.id?.startsWith('reserve-');
 const drum=mag?.drum??(id==='shotgun-thresher'||reserve&&type!=='hunter'&&type!=='pistol');
 const shot=id.startsWith('shotgun'),small=type==='pistol',carbine=type==='wire';
 const x=small?30:origin(type)+81;
 const w=small?24:carbine?27:shot?47:39;
 const band=shot?id==='shotgun-plover'?brass:id==='shotgun-sluice'?red:amber:small?0x59a6a9:carbine?0xcc9145:id==='carbine-bearing'?olive:steel;
 const top=small?-19:-17, shade=small?0x293940:carbine?gun:carbon;
 const z=small?8:shot?14:10;
 box(x-w/2,top-14,w,14,z*2,gun);
 box(x-w/2-1,top-6,w+2,3,z*2+1,steel);
 if(drum){
   const r=shot?(reserve?43:extra?39:35):39,y=-35-r*.87-(reserve?2.5:0);
   const side=shot?21:17;
   box(x-w/2+1,y,w-2,-21-y,2*z,ink);
   const ring=(radius,span,paint)=>circle(t,x,y,radius,0,side*2+span,paint,t.studio?32:16);
   // Rolled rim, deep enamel face and recessed inspection hub. The
   // front cover follows the drum radius all the way round the underside.
   ring(r,0,ink);ring(r-1.6,1.5,steel);ring(r-3.2,2.7,metal);
   ring(r-5,3.4,ink);ring(r-6.5,4,0x353e44);ring(r*.48,5,ink);
   const lugs=shot?6:5;
   for(let j=0;j<lugs;j++){
     const a=(j+.5)*2*Math.PI/lugs;
     const px=x+Math.cos(a)*r*.69,py=y+Math.sin(a)*r*.69;
     stud(px,py,side+2.4,2.1,ink);
     if(t.studio)stud(px,py,side+2.55,1.15,steel);
   }
   // Painted witness stripe and offset catch sit below the feed tower.
   const d=r*.48;
   panel([[x-3,y-d+2],[x+3,y-d+2],[x+4,y-r+6.8],[x-4,y-r+6.8]],2*side+5.2,band,0,false,'rolled');
   stud(x,y,side+3,d-2,metal);stud(x,y,side+3.6,8.6,ink);
   stud(x,y,side+4,6.7,band);stud(x,y,side+4.4,3.1,gun);
   if(t.studio){
     box(x-2,y-.42,4,.84,side*2+9.2,ink);
     for(const s of [-1,1])box(x+s*9-2.5,y+r*.54,5,2,side*2+4.6,band);
   }
   return;
 }
 const base=-(small?94:depth+30)-(reserve?36:extra?17:0);
 const shift=small?-14:carbine?-6:shot?6:id==='carbine-bearing'?12:1;
 const face=(u,v)=>[x+w*u+shift*v,top+(base-top)*v];
 function strip(x0,x1,y0,y1,width,color){
   panel([face(x0,y0),face(x1,y0),face(x1,y1),face(x0,y1)],width,color);
 }
 strip(-.5,.5,.075,1,z*2,shade);
 strip(-.52,.52,.12,.16,z*2+1,metal);
 const patrol=id==='carbine-bearing',sport=id==='rifle-lantern';
 // The field stripe and witness windows stay with the magazine on reload.
 // Wider boxes have two stamped ribs, the patrol model has a waffle pattern.
 if(patrol){
   strip(-.48,.48,.19,.9,z*2+.5,olive);
   for(let j=0;j<4;j++){
     const v=.24+j*.147;
     for(const u of [-.41,.06])strip(u,u+.35,v,v+.105,z*2+1,0x394334);
   }
 }else if(carbine||small){
   strip(-.34,.34,.19,.88,z*2+.9,ink);
   strip(-.3,-.2,.2,.85,z*2+1.25,metal);
   strip(.22,.29,.2,.85,z*2+1.25,gun);
 }else{
   for(const u of [-.39,.20]){
     strip(u,u+.19,.21,.84,z*2+.8,ink);
     strip(u+.03,u+.135,.24,.81,z*2+1.3,sport?gun:metal);
   }
   if(shot)strip(-.135,.135,.22,.84,z*2+1,0x192329);
   if(sport)strip(-.5,.5,.79,.86,z*2+1.7,0x987342);
 }
 for(let j=0;j<4;j++){
   const [u,v]=face(.025,.32+.132*j);
   if(t.studio)stud(u,v,z+.88,1.8,steel);
   stud(u,v,z+1.03,1.26,j===0?brass:ink);
 }
 strip(-.51,.51,.86,.92,z*2+2,band);
 strip(-.57,.57,.92,1,z*2+4,ink);
 strip(-.48,.48,.965,.99,z*2+5,gun);
 if(t.studio)for(let i=0;i<5;i++)strip(-.39+.17*i,-.33+.17*i,.93,.966,z*2+4.5,metal);

}
