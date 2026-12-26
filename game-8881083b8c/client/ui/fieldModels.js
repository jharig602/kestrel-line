// Shared armory models, in illustration units. X points down the barrel.
// Each outline is a convex panel extruded in Z. Round parts run along X.
export const finishes = {
  // length, stock finish, receiver finish, magazine depth, furniture
  'pistol-mk3': [169,0x86533c,0x87939b,0,'pistol'],
  'smg-rattle': [314,0x805c3b,0x817867,84,'wire'],
  'smg-cutter': [296,0x414d56,0x94a7ac,74,'compact'],
  'smg-pipit': [270,0x637b5f,0x95aca6,54,'compact'],
  'carbine-line': [434,0xb07040,0x71818b,55,'walnut'],
  'carbine-marker': [431,0x657350,0x838e96,69,'rail'],
  'carbine-rime': [456,0xdbc598,0x838e99,36,'hunter'],
  'carbine-switch': [410,0x929355,0x617282,86,'rail'],
  'rifle-drift': [451,0xaa6437,0x697783,81,'walnut'],
  'rifle-kestrel': [526,0xb77843,0x7e8993,32,'hunter'],
  'rifle-signal': [547,0x954635,0x5d6a79,28,'hunter'],
  'rifle-registrar': [521,0x763728,0xd8aa55,45,'walnut'],
  'shotgun-farm': [482,0xa35732,0x92887c,0,'double'],
  'shotgun-drover': [476,0x805535,0x6f7e8a,0,'pump'],
  'shotgun-bell': [529,0x743529,0xd7a65b,0,'pump'],
};
const dark=0x222a30, black=0x10171c, edge=0xbcc5c6, brass=0xd4a460, blue=0x455764;
export function fieldModel(item) {
  const {id,mods={}}=item;
  const [length,wood,metal,depth,kind]=finishes[id];
  const faces=[];
  const panel=(outline,width,color,z=0,grain=false)=>{
    const u=outline.map(([x,y])=>[x,y,z+width/2]);
    const v=outline.map(([x,y])=>[x,y,z-width/2]);
    faces.push({pts:u,color,grain},{pts:v,color,grain});
    for(let i=0;i<u.length;i++) {
      const j=(i+1)%u.length;
      faces.push({pts:[u[i],u[j],v[j],v[i]],color,grain});
    }
  };
  const box=(x,y,w,h,d,c,z=0,grain=false)=>panel([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],d,c,z,grain);
  function tube(x,y,len,r,color,z=0) {
    const a=[],b=[];
    for(let i=0;i<12;i++) {
      const f=i*Math.PI/6, h=y+Math.sin(f)*r, k=z+Math.cos(f)*r;
      a.push([x,h,k]);b.push([x+len,h,k]);
    }
    faces.push({pts:a,color},{pts:b,color});
    for(let i=0;i<12;i++) {
      const j=(i+1)%12;
      faces.push({pts:[a[i],b[i],b[j],a[j]],color});
    }
  }
  function stud(x,y,z,r=2,c=edge) {
    const oct=Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4)]);
    panel(oct,z*2,c);
  }
  const pistol=kind==='pistol', compact=kind==='compact'||kind==='wire';
  const shotgun=kind==='double'||kind==='pump', long=kind==='hunter';
  const attach=slot=>mods?.[slot]?.id;
  const xl=item.magazine?.id?.startsWith('long-');
  const x=pistol?0:compact?79:long||shotgun?162:133;
  const magX=x+75, front=x+122, end=length;
  const wire=attach('stock')==='mod-wire'||(!attach('stock')&&kind==='wire');
  const synthetic=attach('stock')==='mod-stock'||kind==='rail'||kind==='compact';
  if(!pistol) {
    if(wire) {
      tube(8,-5,x,4,blue);tube(8,-30,x,3,metal);
      panel([[1,-43],[0,2],[12,3],[17,-43]],20,dark);
    } else if(synthetic) {
      tube(34,-4,x,9,blue);
      box(6,-15,x*.63,22,23,attach('stock')?0x677560:wood);
      panel([[4,4],[x*.67,-10],[17,-43],[6,-43]],20,attach('stock')?0x677560:wood);
      panel([[19,-17],[x*.46,-17],[19,-32]],21,dark);
      box(0,-47,9,55,25,black);
      for(let i=0;i<4;i++) box(16+i*9,-10,4,10,24,blue);
    } else {
      panel([[0,-47],[0,-4],[30,4],[x*.63,4],[x,-15],[x-3,-25],[x*.65,-18]],23,wood,0,true);
      panel([[x*.58,-15],[x*.69,0],[x+9,-6],[x+10,-30],[x-8,-36]],19,wood,0,true);
      box(0,-48,7,46,25,dark);box(7,-47,2,42,24,brass);
      if(long) box(24,1,72,8,24,wood,0,true);
      stud(18,-22,12.5);
    }
    box(x-5,-24,10,29,23,dark);
    tube(front-9,0,end-front+8,shotgun?8:5,blue);
    if(kind==='double') tube(front-9,-13,end-front+8,7,metal);
    if(kind==='pump') tube(front-8,-16,end-front-20,7,dark);
    const fore=kind==='pump'?84:compact?55:kind==='rail'?122:long?120:94;
    const start=front+(kind==='pump'?30:-6);
    const bottom=shotgun?-27:-20;
    panel([[start,bottom],[start+fore-12,bottom],[start+fore,bottom+8],[start+fore,shotgun?-8:7],[start,shotgun?-8:7]],22,wood,0,!synthetic);
    if(kind!=='double') {
      const n=kind==='pump'?11:Math.floor(fore/15);
      for(let i=0;i<n;i++) box(start+5+i*(fore-13)/n,bottom+5,kind==='pump'?3:8,shotgun?10:7,23,dark);
    }
    if(kind==='rail'||id==='smg-cutter') {
      box(front-4,7,fore,4,20,dark);
      for(let i=0;i<fore-8;i+=9) box(front+i,10,6,4,21,metal);
    }
    box(start+fore-6,bottom+7,6,shotgun?14:22,23,dark);
    if(!shotgun) {
      tube(end-32,0,11,8,dark);
      panel([[end-33,3],[end-27,18],[end-21,18],[end-21,3]],7,metal);
      box(end-27,16,5,4,6,brass);
    } else box(end-12,6,7,4,4,brass);
    tube(end-12,0,12,shotgun?9:7,dark);
    if(depth && item.magazine!==null) {
      const h=depth+(xl?24:0), lean=compact?-6:depth>60?16:4, w=compact?21:32;
      panel([[magX,-14],[magX+w,-14],[magX+w+lean,-h-19],[magX+lean,-h-19]],18,dark);
      for(let j=4;j<w-2;j+=7) panel([[magX+j,-22],[magX+j+3,-22],[magX+j+lean+3,-h-16],[magX+j+lean,-h-16]],19,blue);
      box(magX+lean-2,-h-22,w+4,7,21,xl?0xe29837:metal);
      if(xl) box(magX+lean-1,-h-10,w+2,4,21,brass);
    }
  }
  const grip=x+(pistol?20:13), gripH=pistol?91:long||shotgun?44:73;
  const gripWood=kind==='walnut'||long||shotgun||pistol;
  panel([[grip,-12],[grip+32,-13],[grip+15,-gripH],[grip-15,-gripH]],22,gripWood?wood:blue,0,gripWood);
  for(let i=0;i<(gripH-30)/7;i++) box(grip+1-i*1.75,-32-i*7,17,2,23,dark);
  if(pistol && item.magazine!==null) box(3,-gripH-(xl?18:4),33,xl?20:6,24,xl?brass:dark);
  const trigger=grip+22;
  box(trigger,-41,34,4,7,dark);box(trigger+31,-39,4,22,7,dark);
  panel([[trigger+8,-20],[trigger+13,-19],[trigger+15,-35],[trigger+10,-32]],5,brass);
  const width=pistol?end:122;
  panel([[x,-15],[x+8,-24],[x+width-8,-24],[x+width,-14],[x+width,7],[x,7]],24,blue);
  box(x,-8,width,18,26,metal);
  tube(x+3,8,width-5,5,metal);
  box(x+4,-8,width-7,2,27,dark);
  box(x+width*.54,-4,width*.32,10,27,black);
  box(x+width*.57,-3,width*.2,6,28,edge);
  box(x+width*.60,-3,5,6,29,brass);
  for(let i=0;i<5;i++) box(x+7+i*5,-6,2,13,27,dark);
  for(const dx of [11,53,103]) stud(x+dx,-15,13,2.4);
  box(x+36,-18,11,3,26,0xdf793b);
  box(x+10,11,12,6,14,dark);
  if(pistol) box(end-12,10,6,5,6,brass);
  if(long) {
    box(x+50,0,5,7,44,blue);
    stud(x+52,3,24,5,dark);
  }
  if(id==='rifle-registrar') for(let i=0;i<3;i++) box(x+65+i*9,-19,5,8,26,brass);
  if(attach('grip')) {
    box(front+11,-32,34,12,23,dark);
    box(front+18,-(attach('grip')==='mod-grip'?71:48),17,42,18,blue);
  }
  if(attach('laser')) {
    tube(width+x-19,-10,41,7,dark,16);
    tube(width+x+19,-10,5,5,0xff4e28,16);
  }
  // Inset plates, fasteners, sling fittings and contrasting furniture.
  box(x+33,-5,24,10,27,blue);
  box(x+35,-3,19,6,28,metal);
  for (const side of [-1,1]) {
    box(x+16,-20,10,4,1.5,black,side*12.5);
    box(x+18,-19,6,2,1.8,brass,side*13.1);
    box(x+width-16,-15,9,5,1.4,metal,side*12.6);
  }
  if (pistol) {
    for(let i=0;i<4;i++)box(end-32+i*6,-5,3,12,27,dark);
    box(x+11,14,10,4,9,0xa6c9a1);
  } else {
    const ferrule=kind==='hunter'||shotgun?brass:metal;
    tube(end-16,0,4,shotgun?9:7,ferrule);
    if(!wire) {
      box(11,-40,9,5,25,blue);
      box(17,-4,synthetic?38:52,3,25,ferrule);
      if(!synthetic) for(let j=0;j<3;j++)box(22+j*8,-18,4,11,24,dark);
    }
    if(depth && item.magazine!==null) box(magX-1,-33,compact?23:34,5,20,xl?0xe29837:metal);
  }
  const sight=attach('optic');
  if(sight) {
    box(x+23,11,74,7,22,black);
    if(sight==='mod-reflex') {
      box(x+49,16,32,11,23,blue);box(x+72,22,6,20,24,dark);
      box(x+73,25,6,13,19,0xde6141);
    } else {
      const a=sight==='mod-prism'?74:133;
      tube(x+55-a/2,33,a,10,blue);
      for(const side of [-1,1]) {
        tube(x+48+side*(a/2-6),33,15,14,dark);
        box(x+51+side*20,15,8,29,22,dark);
      }
      tube(x+54+a/2,33,4,10,0x6fc8d2);
      box(x+48,41,14,9,16,metal);
    }
  }
  const muzzle=attach('muzzle');
  if(muzzle) {
    const short=muzzle==='mod-brake', l=short?30:muzzle==='mod-can'?83:58;
    tube(end-4,0,l,short?10:13,blue);
    for(let i=0;i<(short?3:5);i++) tube(end+i*7,0,3,short?10.5:13.5,dark);
    tube(end+l-5,0,2,7,black);
  }
  return faces;
}
