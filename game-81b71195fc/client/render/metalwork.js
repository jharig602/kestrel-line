import {series,scales} from './series.js';
// Visual treatments for the Kestrel catalogue. Keep colour identity at pack
// scale, but distinguish wood, coated furniture, rubber and exposed metal.
const wood=new Set(('mk3 union fjord zarya volna crane marshal wren bison torch stub twin line basin drift oldgrowth saddler highwater registrar rattle larch pike spruce kestrel signal ash heath farm drover bell alder').split(' '));
const satin=new Set('gilt registrar bell marshal bison crane brno breakwater ash heath'.split(' '));
const graphite=0x192025,steel=0x59636a,light=0x99a4a4,bronze=0xbd9051;
export function treatment(id){
  const key=id.split('-')[1];
  return {key,timber:wood.has(key),satin:satin.has(key)};
}

// Slide shoulders, front relief, finger grooves and scalloped butt profiles.
// The compact silhouettes remain visible even with lights or sights fitted.
const slides={
 mk3:[6,4,14,0], union:[8,5,25,1], fjord:[11,7,11,2], gilt:[15,6,33,3],
 zarya:[8,6,13,1], volna:[5,4,20,2], jade:[9,5,25,3], crane:[7,7,31,0],
 brno:[5,6,28,2], adler:[10,8,19,3], needle:[7,9,22,1], hornet:[9,8,16,2]
};
export function sidearm(key,end,metal,{panel,box,stud,tube}){
 const [shoulder,n,beak,style]=slides[key];
 const ramp=key==='gilt'?13:shoulder,back=style===1?8:2;
 // A tapered dust cover leaves the front of the slide exposed.
 panel([[2,-9],[9,-22],[66,-25],[end-beak-12,-22],[end-beak,-14],[end-beak,-8]],24,steel);
 panel([[back,-7],[end-4,-7],[end,0],[end-2,ramp-2],[end-10,ramp+2],[back+7,12],[back,6]],28,metal);
 box(back+2,-8,end-back-6,1.6,28.4,graphite);
 box(back+8,ramp-1,end-back-22,1.25,22,light);
 const port=end*.42;
 box(port,-1,34,10,28.3,graphite);
 panel([[port+2,0],[port+27,0],[port+30,5],[port+26,8],[port+2,8]],28.8,steel);
 box(port+4,5,21,1.25,29,light);
 for(let i=0;i<n;i++){
   const a=back+6+i*3.5;
   panel([[a,-5],[a+1.65,-5],[a+4,7],[a+2.35,7]],28.8,graphite);
 }
 if(style===2||style===3)for(let i=0;i<4;i++){
   const a=end-32+i*5;
   panel([[a,-5],[a+2.2,-5],[a+5,ramp-1],[a+2.8,ramp-1]],28.8,graphite);
 }
 if(style===1||style===0){
   panel([[0,3],[11,4],[4,17],[-5,18],[-5,13]],10,steel);
   stud(1,13,5.4,2.7,graphite);
 }
 if(style===3)box(83,-23,end-beak-96,4,25,graphite);
 box(78,-18,16,2.1,26,graphite);
 tube(end-1,1,3,6.7,steel);tube(end+2,1,.4,5,0x090e12);
 box(end-13,ramp,6,5,5,graphite);box(end-13,ramp+4,3,1.6,4,0xe7ba78);
}

export function furniture({box,panel,stud},p){
 const {grip,gripH,wood,metal,pistol,synthetic,shotgun,timber,compact,magX,depth}=p;
 const heel=gripH, lean=pistol?16:12,base=grip-lean;
 // The inset grip scales with the actual handle, including the short wrists
 // on hunting stocks. Its diamonds are shaded in model space by the bench.
 const first=grip-2, finish=timber?wood:synthetic?graphite:0x394349;
 if(pistol)scales(p.key,p.kind,{box,panel,stud},timber);
 else panel([[grip-1,-16],[grip+33,-17],[grip+31,-32],[base+32,-heel+4],[base+28,-heel],[base+2,-heel],[base-1,-heel+6]],23,finish,0,timber);
 if(!pistol&&heel>53){
   panel([[first+3,-29],[first+26,-29],[base+26,-heel+8],[base+5,-heel+8]],24.5,graphite);
   panel([[first+5,-31],[first+24,-31],[base+24,-heel+10],[base+7,-heel+10]],25.2,timber?wood:0x3e4749,0,timber,'check');
   for(const t of [.23,.8]){
     const a=grip+13-t*(lean-2),y=-30-t*(heel-38);
     stud(a,y,13,2.45,steel);box(a-1.4,y-.35,2.8,.7,26.4,graphite);
   }
   const trim=series[p.key][6];
   panel([[base-3,-heel+3],[base+1,-heel-2],[base+32,-heel-2],[base+35,-heel+5],[base+6,-heel+5]],26,graphite);
   box(base+4,-heel+1,17,1.75,26.4,trim);
   panel([[first-1,-30],[first+3,-29],[base+1,-heel+6],[base-3,-heel+9]],24,steel);
   for(let i=0;i<3;i++){
     const u=first+9-i*1.2,v=-42-i*5;
     panel([[u,v],[u+2,v+2],[u+13,v+2],[u+11,v]],25.9,timber?0x532711:graphite);
   }
 }
 const a=grip+23;
 // Swept trigger and an open guard with clipped corners.
 panel([[a-4,-40],[a,-43],[a+29,-43],[a+33,-39],[a,-39]],8,graphite);
 panel([[a+29,-41],[a+34,-38],[a+37,-20],[a+32,-20]],8,graphite);
 panel([[a+9,-21],[a+14,-21],[a+13,-30],[a+9,-33]],5,shotgun?bronze:light);
 panel([[a+9,-33],[a+13,-30],[a+17,-36],[a+14,-36]],5,shotgun?bronze:steel);
 if(!pistol&&depth&&!compact){
     panel([[magX-5,-16],[magX+34,-14],[magX+35,-27],[magX+5,-30],[magX-4,-26]],27,metal);
     box(magX-3,-28,37,3,28,graphite);
     stud(magX-9,-21,14,3.7,steel);
     stud(magX-9,-21,14.3,1.9,graphite);
 }
}

// Every part is dressed in its own coordinates before mounting. This also
// runs for loose inventory items and hardware on the ground.
export function fixture(id,slot,{box,panel,stud,tube},faces,start){
 const key=id.slice(4);
 let max=-Infinity,min=Infinity;
 for(let i=start;i<faces.length;i++)for(const p of faces[i].pts){
   max=Math.max(max,p[0]);min=Math.min(min,p[0]);
 }
 const screw=(x,y,d,r)=>{
   stud(x,y,d,r,steel);stud(x,y,d+.22,r*.56,graphite);
   box(x-r*.45,y-.26,r*.9,.52,d*2+.8,light);
 };
 if(slot==='muzzle'){
   const wide=['can','mantle','hollow','midnight','baffle'].includes(key);
   const r=wide?13.8:key==='veil'?9.2:10.8;
   tube(max-.6,0,1.1,r,steel);
   tube(max+.5,0,.5,r*.83,graphite);
   tube(max+1,0,.21,r*.56,0x060b0d);
   tube(.1,0,3,r+.65,graphite);
   tube(-.12,0,.22,r*.67,0x0b0e0e);
   for(let j=0;j<3;j++)tube(3+j*1.35,0,.57,r+.42,steel);
   if(['talon','fins','brake','ember','veil'].includes(key)){
     for(let j=0;j<3;j++){
       const u=10+j*(max-14)/3;
       panel([[u,-5],[u+4,-5],[u+7,5],[u+3,5]],2*r+.45,0x0b1014);
     }
   }
 }else if(slot==='grip'){
   const w=Math.min(30,max-min-6);
   box(min+3,-5,w,5.8,24.5,steel);
   box(min+3,-3.5,w,2.2,25,graphite);
   for(const a of [min+7,min+w-1])screw(a,-3,13,2.5);
 }else if(slot==='laser'||slot==='light'){
   const lamp=slot==='light',u=min+(lamp?6:7);
   box(u-5,6,18,6,21,graphite);
   box(u-4,11,16,2,22,steel);
   screw(u+4,8,11.4,2.3);
   if(lamp){
     tube(min-1,0,3,10.4,graphite);
     tube(min-1.3,0,.4,7.5,steel);
     for(let j=0;j<3;j++)tube(u-2+j*2.3,0,1,10.55,graphite);
   }else{
     box(min+1,-7,4,10,21,steel);
     for(let j=0;j<4;j++)box(min+7+j*3,-6,1.2,3,23.5,graphite);
   }
 }else if(slot==='optic'){
   const scope=['scope','alpine','watch','prism'].includes(key);
   const width=scope?54:key==='port'?26:37;
   box(-width*.5,-.4,width,4.5,24,graphite);
   box(-width*.5,1,width,1.2,25,steel);
   for(const s of [-1,1])screw(s*width*.34,3,13.4,2.7);
   if(scope){
     const h=key==='alpine'?19:24;
     tube(min-1,h,2,13,graphite);
     tube(min-1.3,h,.45,10,0x245364,0,'glass');
     for(let i=0;i<4;i++)tube(min+2+i*2.15,h,1.1,key==='watch'?16.45:key==='prism'?18.5:13.45,steel);
     for(let i=0;i<5;i++)box(-7+i*3,h+13,1,4,19,graphite);
     box(-1,h+13,1.2,4.3,19.4,bronze);
   }
 }
}

export function stockDress(key,x,{box,stud,tube,panel}){
 const open=key==='wire'||key==='fold';
 if(open){
   tube(x-21,-5,18,6,graphite);
   stud(x-10,-5,9,5,steel);
   stud(x-10,-5,9.5,2.7,graphite);
   box(0,-44,5,48,24,graphite);
   for(let i=0;i<5;i++)box(-1,-39+i*8,4,3,24.5,steel);
 }else{
   box(1,-44,8,49,28,graphite);
   for(let i=0;i<7;i++)box(0,-41+i*6,4,2,28.6,steel);
   const ash=key==='ash';
   panel([[17,-9],[21,-2],[x*.61,-2],[x*.45,-13],[18,-22]],31,ash?0x895431:0x313b39,0,ash,'check');
   stud(21,-9,16.1,3.8,steel);stud(21,-9,16.5,2,graphite);
   box(24,1,x*.35,1.4,31.6,ash?bronze:steel);
 }
}

// Five-row machine stamps. Sample on a face in local space so markings turn
// with the casting and remain legible from the opposite side.
const alphabet={
 A:'699f9',B:'e9e9e',C:'78887',D:'e999e',E:'f8e8f',F:'f8e88',G:'78b97',
 H:'99f99',I:'e444e',J:'71196',K:'9aca9',L:'8888f',M:'9ff99',N:'9db99',
 O:'69996',P:'e9e88',Q:'699b7',R:'e9ea9',S:'7861e',T:'e4444',U:'99996',
 V:'999a4',W:'99ff9',X:'99699',Y:'99644',Z:'f124f','3':'e161e'
};
export function legend(key){
 const rows=new Uint8Array(key.length*25);
 for(let i=0;i<key.length;i++){
   const code=alphabet[key[i].toUpperCase()];
   if(!code)continue;
   for(let y=0;y<5;y++)for(let x=0;x<4;x++)
     rows[25*i+y*5+x]=parseInt(code[y],16)>>(3-x)&1;
 }
 return rows;
}
export function signature(key,p,tools,faces){
 const {box,panel,stud,tube}=tools;
 const {x,front,end,kind,metal,shotgun,sawed,wheel,compact,long,heavy}=p;
 const pistol=kind==='pistol';
 function stamp(label,u,v,width,height,z){
   const letters=legend(label);
   for(const side of [-1,1]){
     const pts=[[u,v,z*side],[u+width,v,z*side],[u+width,v+height,z*side],[u,v+height,z*side]];
     faces.push({pts:side>0?pts:pts.reverse(),color:graphite,
       stamp:{u,v,width,height,side,letters}});
   }
 }
 if(wheel){
   const vented=['bison','marshal'].includes(key);
   const span=end-89;
   panel([[84,-8],[end-3,-8],[end-2,8],[end-10,12],[84,12]],14,metal);
   if(vented){
     box(86,10,span,6,11,steel);
     for(let i=0;i<Math.floor(span/15);i++)box(89+15*i,11,10,3,11.8,graphite);
   }else tube(87,-10,span*.72,4,steel);
   box(end-13,vented?15:11,8,4,5,graphite);
   box(end-12,vented?18:14,3,2,5,bronze);
   panel([[1,-10],[13,-18],[35,-18],[36,8],[16,10],[4,5]],27,metal);
   stud(24,-6,14.4,5,graphite);stud(24,-6,14.8,3,light);
   stamp(key,94,-2,Math.min(span-9,key.length*4.5),4,10.2);
 }else if(sawed||kind==='double'){
   const u=sawed?77:front-22;
   panel([[u-22,-22],[u+9,-24],[u+17,-10],[u+8,7],[u-17,7]],29,metal);
   stud(u,-10,15.4,7.6,graphite);stud(u,-10,15.8,5.9,bronze);
   box(u-3.4,-10.6,6.8,1.1,32,graphite);
   stamp(key,u-22,-4,18,4.5,14.6);
 }else if(pistol){
   const u=Math.floor(end*.42)+35;
   const w=Math.min(end-35-u,key.length*4.3);
   box(u-1,-4,w+2,7,28.3,graphite);
   stamp(key,u,-3,w,5,14.25);
   box(37,-12,22,3,28,graphite);
   panel([[35,-14],[43,-14],[54,-11],[53,-9],[41,-10]],29,steel);
   stud(39,-12,14.9,2.2,light);
   if(['crane','union','volna'].includes(key)){
     tube(82,-13,end-110,4,steel);box(83,-20,end-117,2.2,25,graphite);
   }
 }else{
   if(shotgun){
     const sporting=['alder','drover'].includes(key);
     const bar=key==='cairn'?5:7;
     for(let i=0;i<bar;i++){
       const u=front+10+i*(end-front-26)/bar;
       box(u,6,4,5,8,graphite);
     }
     box(front,10,end-front-10,1.8,6,sporting?bronze:steel);
     tube(end-24,-16,6,7,steel);
     tube(end-18,-16,1.5,5.8,graphite);
   }else if(long||['spire','rampart'].includes(key)){
     const polished=['kestrel','larch','rime','pike'].includes(key);
     for(const u of [x+20,x+79]){
       box(u,8,16,6,20,graphite);box(u+1,13,14,2,21,steel);
     }
     if(polished||['signal','spruce'].includes(key)){
       panel([[x+28,-16],[x+32,-19],[x+49,0],[x+46,4]],7,steel,16);
       stud(x+30,-17,19.5,5.2,graphite);
       stud(x+30,-17,20,2,steel);
     }
     tube(end-48,0,2,6.7,polished?bronze:steel);
   }else if(!heavy){
     const size=Math.min(series[key][3]-20,compact?41:key==='summit'?110:83);
     const u=front+4;
     box(u,-18,size,2,29,graphite);
     for(const t of [u+1,u+size-3]){
       stud(t,-17,15.2,2.5,steel);stud(t,-17,15.5,1.25,graphite);
     }
     if(['line','drift','basin','rattle','wasp','dart'].includes(key)){
       panel([[x+24,-19],[x+28,-21],[x+74,-9],[x+71,-6]],30,steel);
       stud(x+26,-18,15.5,3.1,graphite);
     }
   }
   const u=x+(heavy?12:shotgun?7:compact?24:19);
   const width=Math.min(34,4.3*key.length+5);
   const y=heavy?-18:shotgun?-5:-4;
   // Flush nameplate with raised edge and a recessed maker's mark.
   box(u,y,width,6.4,heavy?34.5:31.2,graphite);
   stamp(key,u+2,y+1.1,width-4,4.3,heavy?17.35:15.7);
 }
}
