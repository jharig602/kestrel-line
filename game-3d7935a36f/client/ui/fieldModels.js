import { fieldArms, issueMagazine } from '../render/fieldArms.js';
import { lineCarbine, lineMagazine } from '../render/lineCarbine.js';
import {supplyModel,supplyPaint} from '../render/supplyModels.js';
import {fittingModel} from '../render/fittingModels.js';
import { series, sideSeries, butt, foreEnd, upper } from '../render/series.js';
import { treatment, furniture, sidearm, fixture, stockDress, signature } from '../render/metalwork.js';
import { ITEMS } from '../../shared/items/registry.js';
import { detailing, fittingArt, profiles } from '../render/weaponArt.js';
// Shared armory models, in illustration units. X points down the barrel.
// Each outline is a convex panel extruded in Z. Round parts run along X.
export const finishes = {
  ...profiles,
  'revolver-wren': [137,0x803954,0x84868a,0,'wheel'],
  'revolver-marshal': [210,0xa76230,0xb9cbd4,0,'wheel'],
  'pistol-union': [176,0xa8562b,0x636d77,0,'pistol'],
  'pistol-fjord': [189,0xd46b31,0x3e5460,0,'pistol'],
  'pistol-gilt': [228,0x332b2c,0xd8ab58,0,'pistol'],
  'shotgun-stub': [226,0x845337,0x585e63,0,'stub'],
  'shotgun-twin': [260,0xb24532,0xa49884,0,'twin'],
  'pistol-zarya': [161,0x9d3030,0x586986,0,'pistol'],
  'pistol-volna': [142,0xc57d36,0x3c454f,0,'pistol'],
  'pistol-jade': [178,0x268676,0x99a7a6,0,'pistol'],
  'pistol-crane': [172,0xbc9c6b,0x485155,0,'pistol'],
  'pistol-brno': [185,0x293947,0xa1b3c6,0,'pistol'],
  'pistol-adler': [181,0x707c48,0x35434a,0,'pistol'],

  'smg-dart':[263,0xc45e36,0x576274,48,'wire'],
  'smg-tug':[302,0x477369,0x9f9d91,83,'compact'],
  'carbine-slate':[395,0x375776,0x99aaba,59,'rail'],
  'carbine-larch':[482,0xda9950,0x545e61,42,'hunter'],
  'rifle-pike':[562,0x637264,0xa3b1bd,27,'hunter'],
  'rifle-breakwater':[493,0x4c636a,0xbd8c4e,72,'rail'],
  'shotgun-heath':[410,0x9f4339,0xb5b6b6,0,'double'],
  'shotgun-patrol':[505,0x586989,0x333e4e,0,'pump'],
  'smg-wasp':[281,0xd39c42,0x42505b,62,'wire'],
  'shotgun-cairn':[405,0x566757,0x8b939a,0,'pump'],
  'carbine-spruce':[422,0x477356,0x717777,48,'hunter'],
  'rifle-heron':[435,0x51463c,0x587593,58,'rail'],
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
export function fieldModel(item, partOnly=false, floor=false, studio=false) {
  if(ITEMS[item.id]?.lineSupply)return supplyModel(item.id);
  const {id,mods={}}=item;
  const drone=id.startsWith('d-');
  const [length,baseStock,baseMetal,depth,kind]=drone?[]:(finishes[id] || profiles[id]);
  const faces=[];
  const {key,timber,satin}=treatment(id);
  const finish=series[key]||sideSeries[key];
  const [wood,metal]=finish?finish.slice(-3):[baseStock,baseMetal];
  const loose=item.looseMagazine;
  const band=wood;
  const markMag=from=>{for(let i=from;i<faces.length;i++)faces[i].mag=true;};
  const panel=(outline,width,color,z=0,grain=false,material)=>{
    // Consistent outward winding lets the skin and dropped mesh share the
    // inspection geometry with front-face culling enabled.
    let area=0;
    for(let i=0;i<outline.length;i++){
      const [x,y]=outline[i],[a,b]=outline[(i+1)%outline.length];
      area+=x*b-y*a;
    }
    if(area<0)outline=outline.slice().reverse();
    material ||= grain?'wood':color===wood?'polymer':color===metal&&satin?'satin':undefined;
    const u=outline.map(([x,y])=>[x,y,z+width/2]);
    const v=outline.map(([x,y])=>[x,y,z-width/2]);
    // Narrow chamfers catch the overhead strip lights when the model turns.
    // Restrict extra geometry to the inspection bench.
    if(studio && width>3 && material!=='rolled') {
      const xs=u.map(p=>p[0]),ys=u.map(p=>p[1]);
      const w=Math.max(...xs)-Math.min(...xs), h=Math.max(...ys)-Math.min(...ys);
      const inset=Math.min(.84,w*.15,h*.15);
      if(inset>.18){
        const cx=xs.reduce((a,b)=>a+b)/u.length,cy=ys.reduce((a,b)=>a+b)/u.length;
        for(const side of [u,v]){
          const face=side.map(([x,y,d])=>[x+(cx-x)*inset*2/w,y+(cy-y)*inset*2/h,d]);
          faces.push({pts:side===u?face:face.slice().reverse(),color,grain,material});
          for(const p of side)p[2]+=side===u?-inset:inset;
          for(let i=0;i<side.length;i++){
            const j=(i+1)%side.length;
            const pts=[side[i],side[j],face[j],face[i]];
            faces.push({pts:side===u?pts:pts.reverse(),color,grain,material,edge:true});
          }
        }
      } else faces.push({pts:u,color,grain,material},{pts:v.slice().reverse(),color,grain,material});
    } else faces.push({pts:u,color,grain,material},{pts:v.slice().reverse(),color,grain,material});
    for(let i=0;i<u.length;i++) {
      const j=(i+1)%u.length;
      faces.push({pts:[u[i],v[i],v[j],u[j]],color,grain,material});
    }
  };
  const box=(x,y,w,h,d,c,z=0,grain=false)=>panel([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],d,c,z,grain);
  function tube(x,y,len,r,color,z=0,material) {
    material ||= color===metal&&satin?'satin':undefined;
    const a=[],b=[], sides=floor ? 8 : studio ? 24 : 12;
    for(let i=0;i<sides;i++) {
      const f=i*2*Math.PI/sides, h=y+Math.sin(f)*r, k=z+Math.cos(f)*r;
      a.push([x,h,k]);b.push([x+len,h,k]);
    }
    const lens=material==='glass'?[y,z,r]:null;
    faces.push({pts:a,color,material,lens},{pts:b.slice().reverse(),color,material,lens});
    for(let i=0;i<sides;i++) {
      const j=(i+1)%sides;
      faces.push({pts:[a[i],b[i],b[j],a[j]],color,material,round:[y,z,r]});
    }
  }
  function stud(x,y,z,r=2,c=edge) {
    const oct=Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4)]);
    panel(oct,z*2,c);
  }
  const tools={box,panel,tube,stud};
  if(drone) {
    const band=id.endsWith('-strike')?0xfa7e32:0x4be2d2;
    panel([[-37,-9],[-30,-15],[20,-15],[32,-9],[32,9],[-32,9]],32,blue);
    box(-27,7,50,7,29,edge);
    box(-24,7,11,8,31,band);
    box(-28,-14,9,22,34,band);
    for(let i=-13;i<=4;i+=4) box(i,-5,2,10,34,black);
    tube(23,-2,13,13,dark);tube(36,-2,4,11,edge);tube(40,-2,3,9,black);
    tube(43,-2,2,6,0x4cbbdb);tube(45,0,1,3,0xa9faff);
    if(id.startsWith('d-moth')) {
      for(const a of [-1,1]) for(const b of [-1,1]) {
        const x=a*42,z=b*28;
        box(Math.min(0,x),0,42,5,7,blue,z*.65);
        box(x-3,0,6,5,16,dark,z*.82);
        box(x-5,-2,10,10,10,black,z);box(x-5,6,10,3,10,band,z);
        box(x-18,10,36,2,5,edge,z);box(x-3,9,6,5,6,dark,z);
      }
    } else {
      for(const z of [-19,19]) {
        box(-39,-21,77,19,10,black,z);
        for(let i=-38;i<38;i+=6)box(i,-23,4,24,12,dark,z);
      }
      for(let x=-28;x<=28;x+=14){stud(x,-12,26,7,blue);stud(x,-12,27,3,edge);}
      box(-32,7,2,24,2,edge);box(-33,30,4,5,4,band);
    }
    return faces;
  }
  const wheel=kind==='wheel', sawed=kind==='stub'||kind==='twin';
  const pistol=kind==='pistol'||wheel||sawed, compact=kind==='compact'||kind==='wire';
  const shotgun=kind==='double'||kind==='pump', long=kind==='hunter';
  const attach=slot=>mods?.[slot]?.id;
  const reserve=item.magazine?.id?.startsWith('reserve-');
  const xl=reserve||item.magazine?.id?.startsWith('long-');
  const x=pistol?0:compact?79:long||shotgun?162:133;
  const magX=x+75, front=x+122, end=length;
  const wire=attach('stock')==='mod-fold'||attach('stock')==='mod-wire'||(!attach('stock')&&kind==='wire');
  const synthetic=attach('stock')?['mod-cheek','mod-stock'].includes(attach('stock')):kind==='rail'||kind==='compact';
  const width=wheel?94:sawed?103:pistol?end:122;
  const line=id==='carbine-line'&&!partOnly;
  if(line){
    if(item.magazine!==null){
      lineMagazine({...tools,studio,reserve,xl});
      markMag(0);
    }
    if(loose)return faces;
  }
  const heavy=['anvil','sleet','hail'].includes(key);
  if(partOnly&&!attach('stock')){
    mount(Object.values(mods)[0].id,0,0);
    return faces;
  }
  // Dedicated bodies share mounts, stock swaps and the existing reload rig.
  // Extended and reserve magazines retain their current independent meshes.
  const body=fieldArms[id];
  if(body&&!partOnly&&!(loose&&xl)){
    if(ITEMS[id].magId&&item.magazine!==null){
      if(xl)faces.push(...fieldModel({...item,looseMagazine:true,mods:{}},false,floor,studio));
      else issueMagazine(id,{...tools,studio});
      markMag(0);
    }
    if(loose)return faces;
    if(attach('stock'))faces.push(...fieldModel({id,mods:{stock:mods.stock}},true,floor,studio));
    body({faces,...tools,studio,attach});
    mountParts();
    return faces;
  }
  if(!pistol){
    const stockStart=faces.length;
    const stock=ITEMS[attach('stock')];
    if(stock?.lineSupply)faces.push(...fittingModel(stock,...supplyPaint(stock.id),x));
    else if(!attach('stock')){if(!line)butt(key,x,tools,timber);}
    else if(wire) {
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
      panel([[0,-47],[0,-4],[30,4],[x*.63,4],[x,-15],[x-3,-25],[x*.65,-18]],23,wood,0,timber);
      panel([[x*.58,-15],[x*.69,0],[x+9,-6],[x+10,-30],[x-8,-36]],19,wood,0,timber);
      box(0,-48,7,46,25,dark);box(7,-47,2,42,24,brass);
      if(long) box(24,1,72,8,24,wood,0,true);
      stud(18,-22,12.5);
    }
    if(attach('stock')&&wire) {
      panel([[13,-30],[13,-37],[x,-7],[x,-2]],6,metal);
      box(1,-45,10,48,23,black);stud(13,-5,12,4,brass);
    } else if(attach('stock')&&synthetic) {
      box(9,5,x*.55,6,24,0x434f4e);
      box(11,0,x*.52,3,25,0x95a19a);stud(19,-31,12,3,metal);
      for(let i=0;i<5;i++) box(-2,-40+i*8,4,4,23,blue);
    }
    if(attach('stock')==='mod-cheek'){
      panel([[8,7],[19,21],[x*.56,21],[x*.71,6]],32,0xa77b4d);
      box(5,-39,15,51,31,dark);box(17,-28,11,32,29,brass);
    }
    if(attach('stock')==='mod-ash'){
      panel([[4,3],[18,14],[x*.71,10],[x*.87,-6],[12,-28]],30,0x96502d,0,true);
      for(let j=0;j<4;j++)stud(23+j*12,-5,16,2,brass);
    }
    if(attach('stock')==='mod-fold'){
      box(6,-34,20,38,24,0x42645c);tube(22,-16,x*.67,4,edge);
      stud(x-14,-11,14,10,metal);stud(x-14,-11,15,4,black);
    }
    if(attach('stock')){
      if(!stock.lineSupply)stockDress(attach('stock').slice(4),x,tools);
      for(let i=stockStart;i<faces.length;i++)faces[i].part=attach('stock');
    }
    if(partOnly) return faces;
    if(line){
      lineCarbine({faces,...tools,studio,stock:attach('stock'),muzzle:attach('muzzle')});
      mountParts();
      return faces;
    }
    box(x-5,-24,10,29,23,dark);
    tube(front-9,0,end-front+8,shotgun?8:5,blue);
    if(kind==='double'){
      tube(front-9,-13,end-front+8,7,metal);
      tube(end-6,-13,6,7.6,dark);
      tube(end,-13,.45,5.9,0x05080a);
    }
    if(kind==='pump') tube(front-8,-16,end-front-20,7,dark);
    if(!shotgun) {
      tube(end-32,0,11,8,dark);
      panel([[end-33,3],[end-27,18],[end-21,18],[end-21,3]],7,metal);
      box(end-27,16,5,4,6,brass);
    } else box(end-12,6,7,4,4,brass);
    tube(end-12,0,12,shotgun?9:7,dark);
    if(heavy) {
      const h=depth+(reserve?27:xl?14:0);
      if(item.magazine!==null) {
        const m=faces.length;
        box(magX-18,-h-13,71,h,49,wood);
        for(let j=0;j<3;j++)box(magX-12+j*23,-h-12,5,h,51,dark);
        box(magX-19,-h-17,73,7,52,black);
        if(loose)box(magX-12,-17,50,8,32,dark);
        markMag(m);
      }

      for(let j=0;j<7;j++)tube(front+77+j*10,0,5,11,blue);
    } else if(depth && item.magazine!==null) {
      const m=faces.length;
      const h=depth+(reserve?42:xl?24:0), lean=compact?-6:depth>60?16:4, w=compact?21:32;
      // A few stampings have a bowed spine. Split the sides into
      // convex strips, keeping both feed lips and base on the reload bone.
      const curve=!reserve&&['drift','marker','switch','basin','rattle','kite','tug','spur','summit'].includes(key);
      const bow=compact?13:24;
      const bend=t=>lean*t+bow*t*t;
      if(curve){
        const point=(t,q)=>[magX+q+bend(t),-14-(h+5)*t];
        for(let j=0;j<6;j++){
          const u=j/6,v=(j+1)/6;
          panel([point(u,0),point(u,w),point(v,w),point(v,0)],19,dark,0,false,'rolled');
          for(let a=3;a<w-3;a+=7)panel([point(u,a),point(u,a+3),point(v,a+3),point(v,a)],20,blue,0,false,'rolled');
        }
        box(magX+bend(1)-4,-h-22,w+6,7,22,xl?brass:metal);
        box(magX+bend(1)-3,-h-21,w+4,2,22.5,wood);
        if(loose)box(magX,-20,w,3,21,metal);
      }else{
        panel([[magX,-14],[magX+w,-14],[magX+w+lean,-h-19],[magX+lean,-h-19]],18,dark);
        for(let j=4;j<w-2;j+=7) panel([[magX+j,-22],[magX+j+3,-22],[magX+j+lean+3,-h-16],[magX+j+lean,-h-16]],19,blue);
        box(magX+lean-2,-h-22,w+4,7,21,xl?0xe29837:metal);
        if(reserve && /^(smg|carbine)-/.test(id)){
          const cx=magX+lean+w/2, cy=-h*.61;
          stud(cx,cy,25,47,black);stud(cx,cy,27,42,blue);
          stud(cx,cy,28,35,dark);stud(cx,cy,29,16,metal);stud(cx,cy,30,8,brass);
          for(let j=0;j<8;j++)stud(cx+27*Math.cos(j*Math.PI/4),cy+27*Math.sin(j*Math.PI/4),29,4,black);
        }
        if(xl) box(magX+lean-1,-h-10,w+2,4,21,brass);
        box(magX+lean,-h-21,w,2,21.5,band);
        if(loose){
          box(magX-1,-20,w+2,6,20,black);
          box(magX,-18,w,1.6,20.5,metal);
        }
        if(!reserve || !/^(smg|carbine)-/.test(id)){
          const k=Math.min(5,Math.floor((h-12)/9));
          for(let j=0;j<k;j++){
            const Y=34+j*8;
            stud(magX+w-4+(Y-14)*lean/(h+5),-Y,10,1.45,black);
          }
          box(magX+lean,-h-19,w,1.5,21.6,blue);
        }
      }
      markMag(m);
    }
  }
  const sport=series[key]?.[0]==='slope'||series[key]?.[0]==='saddle';
  const grip=x+(pistol?20:13), gripH=pistol?91:sport&&(long||shotgun)?44:73;
  furniture(tools,{key,kind,x,grip,gripH,wood,metal,wire,pistol,synthetic,shotgun,timber,stock:attach('stock'),compact,depth,magX});
  if(kind==='pistol' && item.magazine!==null){
    const m=faces.length,h=reserve?37:xl?19:5;
    // Inside a closed grip this only becomes visible during the reload.
    // Include the full body on the moving bone as well as in loose loot.
    if(loose||floor){
      panel([[7,-gripH],[33,-gripH],[46,-23],[22,-23]],19,blue);
      for(let j=0;j<7;j++){
        stud(34-j*1.48,-34-j*8,10,1.86,black);
        stud(34-j*1.48,-34-j*8,10.25,.95,edge);
      }
      box(19,-41,24,6,21,band);
      box(20,-26,28,4,20,black);
    }
    box(4,-gripH-h,32,h+2,24,dark);
    box(3,-gripH-h,34,4,25,xl?brass:black);
    if(xl)for(let j=8;j<h;j+=6)stud(29,-gripH-j,12.3,1.25,black);
    markMag(m);
  }
  if(kind==='pistol')sidearm(key,end,metal,tools);
  else{
    panel([[x,-15],[x+8,-24],[x+width-8,-24],[x+width,-14],[x+width,7],[x,7]],24,blue);
    box(x,-8,width,18,26,metal);
    tube(x+3,8,width-5,5,metal);
    box(x+4,-8,width-7,2,27,dark);
    if(!wheel&&!sawed){
      const port=x+(shotgun?49:compact?61:65);
      panel([[port,-5],[port+34,-5],[port+39,0],[port+38,6],[port+3,6],[port,3]],28,black);
      box(port+3,-3,25,7,28.5,0x727f83);
      box(port+4,2.5,22,1,29,edge);
      box(port+28,-3,3,6,29,brass);
      if(compact||kind==='rail')for(let i=0;i<5;i++)box(x+7+i*5,-5,2,11,27,dark);
    }
  }
  for(const dx of [11,53,85]) stud(x+dx,-15,13,2.4);
  box(x+36,-18,11,3,26,0xdf793b);
  if(!attach('optic'))box(x+10,11,12,6,14,dark);
  if(sawed)box(end-12,10,6,5,6,brass);
  if(long) {
    box(x+50,0,5,7,44,blue);
    stud(x+52,3,24,5,dark);
  }
  if(id==='rifle-registrar') for(let i=0;i<3;i++) box(x+65+i*9,-19,5,8,26,brass);
  // Build parts in their own local coordinates. These same faces are used
  // on the assembled gun, as inventory thumbnails and on the bench.
  function mount(part, x0, y0, z0=0) {
    const first=faces.length;
    const spec=ITEMS[part];
    if(spec.lineSupply)faces.push(...fittingModel(spec,...supplyPaint(part)));
    const id=spec.lineSupply||fittingArt(part,{box,tube,stud,panel,lens}) ? null : part;
    function lens(x,y,r,c){
      tube(x,y,2,r,black);tube(x+1,y,1.6,r*.81,c,0,'glass');
      tube(x+2.25,y,.48,r*.67,c,0,'glass');
    };
    switch(id) {
      case 'mod-mantle':
        tube(0,0,67,13,0x294052);tube(2,0,10,14,edge);
        for(let i=0;i<5;i++)tube(21+i*8,0,3,14,dark);
        tube(64,0,5,14,0xd27b43);tube(69,0,3,9,black);break;
      case 'mod-finch':
        box(-7,-8,50,10,23,dark);
        panel([[1,-8],[38,-8],[31,-35],[21,-35]],21,0x527968);
        for(let i=0;i<4;i++)box(14+i*3,-15-i*5,18-i*2,2,23,black);
        stud(9,-5,12,3,brass);break;
      case 'mod-port':
        box(-14,1,36,5,24,black);tube(-9,16,21,13,0x56796d);lens(12,16,12,0x4bcfa9);
        box(0,3,13,9,24,metal);break;
      case 'mod-alpine':
        box(-28,2,61,7,22,black);tube(-59,19,116,9,blue);
        for(const a of [-27,21])box(a,3,8,26,24,metal);
        tube(-61,19,22,13,dark);tube(37,19,32,17,0x6d7448);tube(59,19,4,18,brass);
        lens(69,19,17,0x69a2d8);box(-5,27,14,10,14,dark);break;
      case 'mod-ember':
        tube(0,0,43,9,dark);for(let j=0;j<4;j++)tube(5+j*10,0,4,12,0xbd6835);
        tube(42,0,2,6,black);break;
      case 'mod-hollow':
        tube(0,0,83,13,0x476459);tube(3,0,14,15,black);
        for(let j=0;j<6;j++)tube(25+j*9,0,2,13.7,dark);
        tube(77,0,7,14,brass);tube(83,0,2,8,black);break;
      case 'mod-hook':
        box(-4,-8,43,11,22,black);
        panel([[0,-8],[31,-8],[7,-27],[-6,-29]],19,0x988153);box(-7,-35,11,22,20,metal);break;
      case 'mod-ridge':
        box(-3,-7,32,10,22,dark);panel([[0,-6],[23,-6],[30,-49],[12,-47]],20,0x49647b);
        for(let j=0;j<4;j++)box(6+j*2,-15-j*8,17,3,22,black);break;
      case 'mod-rose':case 'mod-lime':{
        const green=id==='mod-lime',c=green?0xcbf567:0xff7a9b;
        box(0,-4,green?44:33,14,23,green?0x556442:0x774959);
        tube(3,0,green?48:34,9,black);box(8,-4,9,9,26,c);
        lens(green?51:37,0,8,c);break;
      }
      case 'mod-tower':case 'mod-fan':{
        const tower=id==='mod-tower',l=tower?63:30,r=tower?13:19;
        tube(0,0,l,10,tower?blue:0x95632f);box(3,5,22,10,20,black);
        for(let j=0;j<4;j++)tube(l-16+j*4,0,3,r+j*.7,j%2?dark:metal);
        lens(l,0,r,tower?0xc2ddff:0xffdb80);break;
      }
      case 'mod-flood':
      case 'mod-spot': {
        const spot=id==='mod-spot', l=spot?50:36;
        box(2,4,28,10,17,black);
        tube(0,0,l,10,spot?blue:0x796247);
        for(let j=0;j<3;j++) tube(4+j*5,0,2,11,black);
        tube(l-12,0,13,spot?14:16,dark);
        tube(l-4,0,3,spot?15:17,spot?edge:brass);
        lens(l,0,spot?14:16,spot?0x83b7d6:0xffdd92);
        break;
      }
      case 'mod-bark':
        box(0,-8,46,11,21,dark);
        panel([[3,-8],[39,-8],[18,-39],[6,-32]],19,0xa66c40);
        for(let j=0;j<3;j++)box(5,-13-j*6,24-j*4,2,21,black);break;
      case 'mod-dawn':
        box(-19,-9,46,16,23,blue);tube(-25,0,56,12,dark);tube(17,0,15,16,brass);
        lens(33,0,15,0xffcc65);break;
      case 'mod-baffle':
        tube(0,0,47,13,blue);tube(43,0,7,14,brass);
        for(let j=0;j<4;j++)tube(4+j*9,0,4,15,dark);break;
      case 'mod-cinder':
        box(0,-9,32,18,20,black);box(3,6,26,6,22,brass);
        tube(22,0,17,8,blue);lens(39,0,9,0xffac49);break;
      case 'mod-halo':
        box(-22,0,44,9,23,blue);box(-13,6,26,11,18,dark);
        tube(-16,24,31,17,blue);tube(-14,24,3,18,brass);
        tube(11,24,5,18,dark);lens(16,24,17,0xde8336);
        stud(0,24,18,6,dark);stud(0,24,19,3,brass);break;
      case 'mod-fern':
      case 'mod-glacier': {
        const fern=id==='mod-fern', c=fern?0x56ec7b:0x54d3ff;
        box(0,-9,39,18,20,fern?0x596744:blue);box(2,8,25,5,22,dark);
        for(let j=0;j<3;j++)box(4+j*5,-6,3,11,21,dark);
        tube(29,0,15,10,dark);tube(37,0,3,11,c);lens(44,0,10,c);
        stud(23,-1,11,4,black);stud(23,-1,12,2,c);break;
      }
      case 'mod-wedge':
        box(0,-8,52,10,22,blue);
        panel([[4,-6],[45,-6],[45,-34],[37,-34],[3,-16]],19,0x9e7747);
        panel([[16,-10],[39,-10],[39,-25]],20,black);
        stud(6,-4,12);stud(46,-4,12);break;
      case 'mod-brace':
        box(0,-9,36,12,23,blue);
        panel([[5,-5],[30,-5],[39,-53],[14,-53]],23,0x50604e);
        for(let j=0;j<5;j++)box(7+j,-15-j*7,24,3,24,dark);
        box(11,-56,32,7,26,dark);box(12,-51,30,3,25,brass);
        stud(9,-4,13);stud(28,-4,13);break;
      case 'mod-fins':
      case 'mod-veil': {
        const fins=id==='mod-fins';
        tube(0,0,43,9,fins?blue:dark);tube(2,0,7,12,metal);
        for(let j=0;j<4;j++){
          if(fins)tube(11+8*j,0,4,12,0xb59061);
          else box(14,-8+5*j,27,2,19,metal);
        }
        tube(42,0,2,7,black);break;
      }
      case 'mod-reed':
      case 'mod-midnight': {
        const long=id==='mod-midnight', l=long?102:63,r=long?15:11;
        tube(0,0,l,r,long?0x303747:0x717553);
        for(let j=0;j<4;j++) tube(3+j*4,0,2,r+1,dark);
        tube(21,0,4,r+.5,long?0x788eb2:brass);
        for(let j=0;j<3;j++) box(31,-7+j*6,l-44,2,r*2+1,black);
        tube(l-9,0,8,r+1,blue);tube(l,0,1,r*.67,black);break;
      }
      case 'mod-scope':
      case 'mod-prism': {
        const prism=id==='mod-prism', l=prism?76:144, r=prism?15:10;
        box(-31,0,62,7,23,dark);
        for(const s of [-1,1]){
          box(s*19-5,5,10,17,19,blue);
          stud(s*19,8,12,3,edge);
          tube(s*19-4,24,8,r+2,dark);
          tube(s*19-4,24,2,r+2.5,metal);
        }
        tube(-l/2,24,l,r,prism?0x455665:0x303c46);
        tube(-l/2,24,prism?9:23,r+3,dark);
        if(studio) {
          tube(-l/2-1,24,1.2,r+2.6,black);
          tube(-l/2-1.25,24,.4,r-1,0x194356);
          tube(-l/2-1.55,24+r*.28,.42,r*.49,0x298694,r*.17);
          tube(-l/2-1.74,24+r*.49,.35,r*.15,0xabefeb,r*.28);
        }
        for(let i=0;i<3;i++) tube(-l/2+2+i*3,24,1.5,r+3.5,blue);
        tube(l/2-21,24,22,prism?17:16,dark);tube(l/2-17,24,3,17,prism?0x68adb9:brass);
        tube(l/2-5,24,5,17,blue);lens(l/2,24,16,prism?0x237db3:0x36a5a2);
        box(-8,31,16,10,15,blue);box(-9,39,18,4,17,dark);
        stud(0,24,r+3,8,metal);stud(0,24,r+4,5,dark);
        box(-3,23,6,2,r*2+9,edge);
        break;
      }
      case 'mod-reflex':
        box(-22,0,44,9,25,dark);box(-18,9,35,6,22,blue);
        panel([[4,11],[12,11],[20,36],[12,36]],27,dark);
        panel([[10,15],[13,15],[19,33],[16,33]],23,0xd74a2a);
        box(11,34,10,4,28,metal);stud(-10,10,14,5,black);stud(-10,10,15,2,brass);
        for(const z of [-12,12])panel([[4,11],[8,11],[16,34],[12,34]],3,blue,z);
        panel([[11,15],[13,15],[19,33],[17,33]],21,0x416575);
        tube(16,24,2,1.6,0xe75a35);
        break;
      case 'mod-laser':
        box(0,-8,38,16,16,dark);box(4,5,20,5,13,blue);
        tube(24,0,18,9,blue); tube(34,0,7,10,black);
        lens(40,0,9,0xfa3823);box(5,-3,12,5,17,0xd64b31);
        stud(21,0,9,2,edge);break;
      case 'mod-handstop':
        box(0,-7,41,8,22,dark);
        panel([[1,-6],[39,-6],[9,-28],[3,-28]],17,blue);
        panel([[9,-10],[25,-10],[10,-20]],18,black);
        stud(7,-4,12);stud(34,-4,12);break;
      case 'mod-grip':
        box(0,-8,34,10,22,blue);tube(4,-6,25,6,dark);
        panel([[6,-8],[27,-8],[24,-56],[4,-56]],20,0x394444);
        for(let i=0;i<6;i++) box(5-i*.4,-16-i*6,21,3,22,black);
        box(1,-57,25,7,24,dark);stud(15,-4,12);break;
      case 'mod-can':
      case 'mod-hush':
      case 'mod-brake': {
        const brake=id==='mod-brake', hush=id==='mod-hush', l=brake?34:hush?55:88, r=brake?10:hush?11:14;
        tube(0,0,l,r,brake?metal:hush?0x64747b:0x3f4a55);
        tube(0,0,6,r+1,dark);tube(6,0,2,r+1,brake?blue:brass);
        if(brake) for(let i=0;i<3;i++) box(10+i*7,-6,4,12,21,black);
        else {
          for(let i=0;i<4;i++) tube(11+4*i,0,2,r+.6,dark);
          tube(l-11,0,6,r+.5,dark);box(31,-2,10,3,r*2+1,edge);
        }
        tube(l-3,0,3,r+1,metal);tube(l,0,1,r*.63,black);
        break;
      }
    }
    const slot=ITEMS[part].slot;
    if(!spec.lineSupply)fixture(part,slot,tools,faces,first);
    // The sidearm catalogue uses compact mounts, even for a full-length
    // optic. Keep lens centres and smooth normals in the same transform.
    const scale=pistol?(slot==='optic' ? .68 : slot==='muzzle' ? .83 : .77):1;
    for(let i=first;i<faces.length;i++)faces[i].part=part;
    for(const c of new Set(faces.slice(first).map(f=>f.lens||f.round).filter(Boolean))){
      c[0]=c[0]*scale+y0;c[1]=c[1]*scale+z0;c[2]*=scale;
    }
    for(const p of new Set(faces.slice(first).flatMap(face=>face.pts))) {
      p[0]=p[0]*scale+x0;p[1]=p[1]*scale+y0;p[2]=p[2]*scale+z0;
    }
  }
  // Model-specific profiles, action covers, vents and checkered furniture.

  if(!pistol){
    box(x+2,5,width-4,1.2,27,0x8d989b);
    box(x+6,-22,width-15,2,25,black);
    tube(front,1,end-front,3.4,metal);
    tube(end-1,0,2,shotgun?6:4,black);
    if(id==='rifle-cirque'||id==='rifle-spire') {
      tube(end-88,0,54,8,metal);tube(end-36,0,32,12,dark);
      for(let j=0;j<3;j++)tube(end-32+j*9,0,3,13,metal);
    }
    if(id==='smg-shrew'||id==='carbine-summit'||id==='smg-dart'||id==='carbine-slate') {
      box(x+9,8,94,6,23,wood);
      for(let j=0;j<5;j++)box(x+15+j*16,8,7,7,24,black);
    }
    if(id==='smg-tug'||id==='rifle-breakwater'){
      for(let j=0;j<3;j++)box(x+5+j*9,-21,5,25,29,wood);
      box(front,-15,43,18,26,metal);
    }
    if(id==='carbine-larch'||id==='rifle-pike'){
      box(front,-16,id==='rifle-pike'?181:148,15,25,wood,0,true);
      tube(end-65,0,27,8,blue);tube(end-42,0,4,9,brass);
    }
    if(id==='shotgun-heath'||id==='shotgun-patrol'){
      box(x+12,-20,49,21,28,wood);stud(x+36,-10,15,7,brass);
      for(let j=0;j<4;j++)tube(front+25+j*9,0,5,10,metal);
    }
    if(id==='smg-pipit') {
      box(x+32,7,64,10,26,wood);box(front+2,-20,35,29,24,wood);
      for(let j=0;j<4;j++) stud(front+8+j*8,-4,13,2.8,black);
    }
    if(id==='smg-rattle')tube(front+8,8,45,6,metal);
    if(id==='carbine-marker'||id==='carbine-switch') {
      box(front+2,-20,110,4,25,dark);
      for(let j=0;j<8;j++)box(front+6+j*13,-3,9,3,24,black);
    }
    if(id==='rifle-drift'||id==='carbine-line') {
      tube(front+6,9,88,5,dark);
      box(front+9,2,69,9,19,wood,0,true);
      box(front+85,-15,6,28,24,metal);
    }
    if(id==='carbine-rime'||id==='rifle-signal') {
      box(front-4,-12,id==='rifle-signal'?178:131,13,21,wood,0,true);
      box(front+114,-14,8,21,25,dark);
      if(id==='rifle-signal')tube(front+156,0,16,9,metal);
    }
    if(id==='rifle-kestrel'||id==='rifle-registrar') {
      for(let i=0;i<8;i++)box(x+12+i*10,11,7,5,18,dark);
      box(front+8,-19,66,3,24,brass);
    }
    if(shotgun) {
      box(front-5,6,end-front,3,10,metal);
      if(kind==='pump') for(let j=0;j<9;j++) box(front+36+j*8,-27,4,19,24,wood,0,timber);
      if(id==='shotgun-bell') {
        for(let j=0;j<3;j++)tube(end-62+7*j,0,3,9,brass);
        for(let j=0;j<4;j++) {box(x+12+j*12,-20,9,23,29,0x96362b);box(x+12+j*12,-1,9,5,30,brass);}
      }
    }
  }
  // Inset plates, fasteners, sling fittings and contrasting furniture.
  for (const side of [-1,1]) {
    box(x+16,-20,10,4,1.5,black,side*12.5);
    box(x+18,-19,6,2,1.8,brass,side*13.1);
    if(!pistol)box(x+width-16,-15,9,5,1.4,metal,side*12.6);
  }
  if (wheel) {
    // Fluted cylinder, stepped barrel and an exposed hammer.
    tube(82,1,end-82,10,metal); box(89,-13,end-95,8,12,dark);
    tube(36,-4,47,23,metal); tube(35,-4,4,24,dark); tube(80,-4,4,24,dark);
    for (let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      tube(46,-4+Math.sin(a)*21,30,3.6,blue,Math.cos(a)*21);
    }
    panel([[5,6],[16,6],[5,27],[-5,27]],10,dark);
    stud(20,-9,15,7,brass);stud(20,-9,16,3,black);
    tube(end-2,1,3,6,black);
  } else if (sawed) {
    const twin=kind==='twin';
    for(const z of twin?[-12,12]:[0]) {
      tube(95,0,end-95,12,metal,z);tube(end-5,0,6,12.5,dark,z);
      tube(end,0,2,9,black,z);
    }
    box(97,10,end-98,3,6,dark);
    panel([[94,-10],[end-37,-10],[end-47,-26],[101,-31]],twin?42:26,wood,0,true);
    for(let j=0;j<7;j++)box(111+8*j,-24,3,11,twin?43:27,dark);
    stud(83,-14,17,10,brass);stud(83,-14,18,5,dark);
  } else if (pistol) {
    if(id==='pistol-gilt') {
      panel([[32,10],[52,23],[end-9,23],[end,8]],23,metal);
      for(let j=0;j<4;j++)box(end-56+10*j,13,5,7,24,black);
    }
    if(!attach('optic'))box(x+11,14,10,4,9,0xa6c9a1);
  } else {
    const ferrule=kind==='hunter'||shotgun?brass:metal;
    tube(end-16,0,4,shotgun?9:7,ferrule);
    if(depth && item.magazine!==null){
      const m=faces.length;
      box(magX-1,-33,compact?23:34,5,20,xl?0xe29837:metal);
      markMag(m);
    }
  }
  detailing(item,tools,{x,front,end,kind,metal,wood,depth,magX,wire,synthetic,faces,markMag},floor);
  if(pistol)upper(key,kind,end,tools);
  else foreEnd(key,{front,end,kind,x,mods,timber,heavy,compact,shotgun,floor},tools);
  signature(key,{x,front,end,kind,metal,wood,shotgun,sawed,wheel,compact,long,heavy},tools,faces);
  if(loose)return faces.filter(f=>f.mag);
  if(studio){
    // Recessed fasteners, lever, witness paint and the grip texture are
    // real geometry on both flanks, including when viewed from underneath.
    const screw=(a,b,z,r)=>{
      stud(a,b,z,r,black);stud(a,b,z+.31,r*.77,metal);
      panel([[a-r*.44,b-.2],[a+r*.3,b+.55],[a+r*.46,b+.22],[a-r*.3,b-.52]],2*z+.94,black);
    };
    if(!wheel)for(const dx of [10,58,86])screw(x+dx,-15.5,16.1,2.3);
    // A sight line inset into the top bridge and a small safety witness
    // behind the chamber. These follow the receiver when the bench rotates.
    if(!pistol){
      const rail=width*.37;
      box(x+width*.52,11.8,rail,1.6,6,dark);
      for(let j=0;j<4;j++)box(x+width*.53+j*rail*.22,13.35,rail*.13,.48,4.6,metal);
      stud(x+24,-14,16.6,3.8,black);
      stud(x+24,-14,16.9,2.5,brass);
      box(x+22.7,-14.4,2.6,.8,34,black);
    }
    if(!wheel && !sawed) {
      panel([[x+52,-15],[x+56,-12],[x+65,-16],[x+63,-19]],32.4,dark);
      box(x+61,-10,3,1.55,32,0xe76236);
    }
    if(!pistol){

      if(!attach('muzzle')){
        tube(end+.95,0,1.2,shotgun?7.6:5,metal);
        tube(end+2,0,.27,shotgun?6.4:3.9,0x05080a);
      }
      if(depth && item.magazine!==null&&!['rifle-sleet','rifle-anvil','rifle-hail'].includes(id)){
        const m=faces.length;
        const offset=compact?-1:depth>60?3:1;
        box(magX+offset+3,-29,compact?14:24,2.2,20.1,black);
        box(magX+offset+4,-28,compact?6:13,1.2,20.4,brass);
        markMag(m);
      }
    }
  }
  function mountParts(){
    // Mounts use the actual top bridge and fore-end. Grip rails wrap a
    // pump's deeper fore-end. Lamps and pointers occupy opposite flanks.
    if(attach('optic')){
      const top=wheel?21:kind==='pistol'?Math.max(14,sideSeries[key][1]+4):heavy||kind==='rail'||compact?17:14;
      box(x+28,9,56,top-8,19,dark);
      for(let j=0;j<6;j++)box(x+29+j*9,top-2,6,3,22,metal);
      mount(attach('optic'),x+56,top+1);
    }
    if(attach('grip')){
      const u=front+(kind==='pump'?47:10),v=kind==='pump'?-35:shotgun?-27:-21;
      box(u-2,v,41,-v-14,20,dark);
      mount(attach('grip'),u,v-1);
    }
    for(const [slot,side] of [['light',-1],['laser',1]])if(attach(slot)){
      const u=pistol?Math.min(end-51,width-37):front+9,v=pistol?-14:-7;
      box(u,v-5,23,12,10,dark,side*15);
      mount(attach(slot),u,v,side*(pistol?23:26));
    }
    if(attach('muzzle'))mount(attach('muzzle'),end-2,wheel?1:0);
  }
  mountParts();
  return faces;
}

export function magazineModel(d){
  return fieldModel({id:d.gunId,magazine:{id:d.id},looseMagazine:true},false,true,true);
}

export function partModel(id,studio=false) {
  if(ITEMS[id]?.lineSupply)return supplyModel(id);
  if (ITEMS[id]?.type==='drone') return fieldModel({id},true);
  const stock=ITEMS[id]?.slot==='stock';
  return fieldModel({id:'carbine-line',mods:{[stock?'stock':'part']:{id}}},true,false,studio);
}
