import {recoveredModels} from './recoveredWear.js';
import {bastionBuilders,bastionItem,bastionBounds} from './bastionEquipment.js';
import {yardBuilders,yardItem,yardBounds} from './yardEquipment.js';
import {driftBuilders,driftItem,driftBounds} from './driftEquipment.js';
import { porcelainBuilders, porcelainItem, porcelainBounds } from './porcelainEquipment.js';
import { skyBuilders, skyItem } from './skyEquipment.js';
import { quiverBuilders, quiverItem } from './quiverEquipment.js';
import { gantryBuilders, gantryItem } from './gantryEquipment.js';
import { quarterBuilders, quarterItem } from './quarterEquipment.js';
import { lineBuilders, lineItem } from './lineEquipment.js';
import { serviceBuilders, serviceItem } from './serviceEquipment.js';
// Signals and patrol equipment. Model in bind-pose millimetres, with
// positive X toward the chest and +Y up. All pieces share a single mesh
// per pickup, or join the existing skinned body when equipped.
import { THREE as T, Builder, matrixAt } from './surface.js';
const tau=Math.PI*2, sides=[-1,1], V=T.Vector3;
const span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const power=(x,p)=>Math.sign(x)*Math.abs(x)**p;
const fabric=.92,rubber=.86,composite=.68,metal=.35;
const charcoal='#252c2b',iron='#4b524e',pewter='#999684',belt='#4d503b',amber='#d69b55';
const pebble=new T.SphereGeometry(.5,7,4);
function bench() {
  const b=new Builder();
  function finish(from,value) {
    for(let i=from;i<b.uv.length;i+=2){b.uv[i]=value;b.uv[i+1]=.45;}
  }
  function box(x,y,z,w,h,d,c,value=fabric,angle=0) {
    const from=b.uv.length;
    b.box(x,y,z,w,h,d,c,angle);
    finish(from,value);
  }
  function stud(x,y,z,w,h,d,c=pewter,value=metal){
    const from=b.uv.length;
    b.add(pebble,matrixAt(x,y,z,w,h,d),c);
    finish(from,value);
  }
  // Use indexed loops for moulded and sewn surfaces. Keep bevels and
  // fabric bindings separate so each has a distinct specular response.
  function loft(rows,c,value=fabric,loop=true) {
    const start=b.p.length/3,n=rows[0].length;
    const tint=new T.Color(c),u=new V(),v=new V(),tmp=new V();
    for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){
      const row=rows[i],p=row[j];
      u.fromArray(rows[Math.min(i+1,rows.length-1)][j]).sub(tmp.fromArray(rows[Math.max(0,i-1)][j]));
      v.fromArray(row[j<n-1?j+1:loop?1:j]).sub(tmp.fromArray(row[j?j-1:loop?n-2:0]));
      u.cross(v).normalize();
      b.p.push(...p);b.n.push(u.x,u.y,u.z);// End rings receive more rubbing than the center of a panel.
      const wear=(i===0||i===rows.length-1) ? .93 : .13;
      b.c.push(tint.r,tint.g,tint.b);b.uv.push(value,wear);
      if(i&&j){
        const k=start+i*n+j;
        b.i.push(k-n-1,k-1,k,k,k-n,k-n-1);
      }
    }
  }
  function oval(y,x,dx,dz,p=.68,z=0,n=20) {
    return span(n,t=>[x+dx*power(Math.cos(t*tau),p),y,z+dz*power(Math.sin(t*tau),p)]);
  }
  // A continuous cord, or flat woven strap of width w, around a path.
  function cord(points,r,c,value=rubber,w=0){
    const section=new V(),end=points.length-1;
    const rows=points.map((p,i)=>{
      const origin=new V(...p),tangent=new V(...points[Math.min(end,i+1)])
        .sub(new V(...points[Math.max(0,i-1)])).normalize();
      if(!i)section.set(0,Math.abs(tangent.z)>.87?1:0,Math.abs(tangent.z)>.87?0:1);
      section.addScaledVector(tangent,-section.dot(tangent)).normalize();
      const normal=section.clone().cross(tangent);
      return span(w?8:5,t=>origin.clone().addScaledVector(section,(w*.5||r)*power(Math.cos(t*tau),w ? .33 : 1))
        .addScaledVector(normal,r*power(Math.sin(t*tau),w ? .33 : 1)).toArray());
    });
    loft(rows,c,value);
  }
  function clip(x,y,z,sign=1) {
    box(x,y,z,10,27,39,charcoal,rubber);
    box(x+sign*5,y,z,5,15,31,'#7d7d64',composite);
    box(x+sign*8,y,z,3,9,21,charcoal,rubber);
  }
  return {b,loft,oval,box,stud,cord,clip};
}

function signals({loft,box,stud,cord},armoured,floor){
  // Variable skirt rises over the ear cups, clears the visor at the
  // brow, then drops to protect the nape. A sewn edge wraps underneath.
  const rim=(t,d=0,dy=0)=>{
    const a=t*tau,q=Math.cos(a);
    return [-6+(132+d)*q,1576+31*q+41*Math.sin(a)**4+dy,(114+d)*Math.sin(a)];
  };
  const row=(d,y)=>span(36,t=>rim(t,d,y));
  const dome=(t,factor=1)=>{
    const a=t*tau,q=Math.cos(a);
    return [-6+132*q*factor,1634,114*Math.sin(a)*factor];
  };
  const sections=[row(-7,2),row(0,0),row(3,6),row(1,14),span(36,t=>dome(t))];
  for(const [h,f] of [[1654,.974],[1674,.902],[1694,.775],[1710,.57],[1718,.34],[1721,.09],[1721.1,.002]])
    sections.push(span(36,t=>{const [x,,z]=dome(t,f);return [x,h,z];}));
  loft(sections.slice(0,4),charcoal,rubber);
  loft(sections.slice(3),'#5c664d',.73);
  // Two narrow webbing strips sewn across the cover.
  for(const s of sides){
    const over=sections.slice(4,-2).map(r=>r[s<0?34:2]);
    const back=sections.slice(3,-2).map(r=>r[s<0?20:16]);
    const path=over.concat(back.reverse()).map(([x,y,z])=>[x*1.008,y+2.2,z]);
    cord(path,2.1,'#393f34',fabric,14);
    // Moulded accessory rail with recessed mounting slots.
    const rail=[[-99,1610,75*s],[-71,1634,100*s],[-35,1644,113*s],[12,1645,116*s],[58,1641,103*s],[83,1634,88*s]];
    cord(rail,10,'#30382f',composite);
    cord(rail.map(([x,y,z])=>[x,y+2,z+7*s]),4,'#717462',composite);
    for(const [x,y,z] of rail.slice(1,-1))stud(x,y,z+9*s,10,10,7);
    for(const dx of [-45,-26,-7,12,31])box(dx,1646,s*(Math.abs(dx)>34?117:125),9,7,5,charcoal,rubber);
    // Flexible retention straps follow the side of the jaw.
    if(!floor){
      cord([[-55,1603,97*s],[-7,1502,71*s],[67,1468,51*s],[93,1464,0]],3,'#363b31',fabric,13);
      cord([[70,1612,86*s],[51,1527,84*s],[35,1481,62*s]],3,'#5d5a44',fabric,11);
    }
    // Reflective recognition tabs follow the pitch of the rear cover.
    cord([[-104,1688,s*40],[-92,1699,s*38],[-80,1706,s*36]],2,'#c39d63',fabric,17);
    stud(-94,1620,82*s,14,15,13,iron,metal);
    stud(-94,1621,85*s,7,7,8,pewter,metal);
  }
  // Shrouded front mount and a small amber ID strip on the crown.
  loft([[1630,123,12,21],[1635,125,15,34],[1645,123,15,36],[1675,109,14,20],[1684,103,11,15]]
    .map(([h,x,dx,w])=>span(12,t=>[x+dx*power(Math.cos(t*tau),.43),h,w*power(Math.sin(t*tau),.43)])),iron,composite);
  box(136,1648,0,12,29,35,charcoal,metal);
  box(143,1647,0,4,16,26,'#777967',metal);
  for(const s of sides)stud(136,1638,s*25,7,9,9);
  stud(117,1674,0,8,8,8);
  box(-5,1720,0,52,6,34,'#363d32',rubber);
  box(-5,1724,0,42,3,16,amber,composite);
  // Spring-foot aerial with a strain-relief boot and a bent whip.
  const p=[[-78,1609,92],[-86,1631,98],[-92,1664,103],[-101,1713,109],[-117,1761,115]];
  cord(p.slice(0,3),11,charcoal,rubber);
  cord(p.slice(1),3.5,'#262e30',rubber);
  stud(...p.at(-1),9,13,9,charcoal,rubber);
  stud(-90,1654,101,24,8,23,'#7d7151',metal);
}

function dayPack({loft,oval,box,cord,clip},armoured,floor){
  const canvas='#756345',tape='#4b4433',binding='#37372c',khaki='#968462';
  // The pack body is pear-shaped. A gusset creates a separate front
  // compartment. Side compression belts carry the outer panel tension.
  const rows=[[954,-238,6,9],[960,-240,68,127],[973,-238,91,149],
    [1006,-236,101,156],[1085,-232,102,154],[1181,-230,99,151],
    [1269,-230,97,145],[1318,-228,92,138],[1356,-224,84,123],
    [1382,-222,67,97],[1397,-223,43,68],[1400,-224,3,5]];
  const form=rows.map(([h,x,d,w])=>oval(h,x,d,w,.65));
  loft(form.slice(0,4),binding,.8);
  loft(form.slice(3),canvas);
  const front=[[998,-329,2,7],[1003,-327,18,93],[1017,-327,30,117],[1047,-326,37,123],
    [1135,-324,38,121],[1184,-323,29,114],[1206,-319,22,88],[1211,-318,6,9]];
  loft(front.map(r=>oval(...r,.54)),'#7f704f');
  const zip=[[-317,1008,113],[-315,1099,122],[-315,1202,121],[-316,1285,99],
    [-311,1338,73],[-302,1356,38],[-300,1362,0]];
  const mirror=path=>path.slice(0,-1).reverse().map(([x,y,z])=>[x,y,-z]);
  cord(zip.concat(mirror(zip)),6,binding);
  const flap=[[-353,1167,100],[-357,1186,74],[-359,1190,0]];
  cord(flap.concat(mirror(flap)),4,binding);
  for(const s of sides){
    const sideZ=s*145;
    // Squashed bellows pockets on the flanks.
    loft([[986,-224,53,13],[992,-226,68,27],[1032,-226,74,34],[1114,-227,69,29],
      [1122,-227,68,26],[1127,-227,55,16]].map(row=>oval(...row,.62,sideZ,12)),tape);
    cord([[-164,1116,s*155],[-194,1117,s*173],[-266,1117,s*173],[-294,1114,s*149]],5,khaki);
    for(const [h,d] of [[1051,180],[1258,149]]){
      const strap=[[-147,h,118*s],[-176,h,d*s],[-269,h,d*s],[-306,h,(d-20)*s],
        [h<1100?-354:-328,h,(h<1100?101:74)*s]];
      cord(strap,5,tape);
      cord(strap.map(([x,y,z])=>[x,y-10,z]),5,tape);
      clip(strap.at(-1)[0],h-6,strap.at(-1)[2],-1);
    }
    cord([[-251,1380,s*45],[-253,1422,s*49],[-250,1438,s*31],[-250,1438,0]],9,binding);
    box(-335,1266,s*42,9,71,20,tape);
    box(-341,1272,s*42,8,27,22,khaki);
    // Woven shoulder harness flattens into the back on the ground.
    const harness=floor
      ? [[-163,1340,83*s],[-121,1285,101*s],[-121,1105,92*s],[-169,993,125*s]]
      : [[-180,1353,83*s],[-91,armoured?1400:1378,102*s],[-58,armoured?1421:1397,108*s],
        [-8,armoured?1442:1409,116*s],[48,armoured?1434:1396,124*s],[88,armoured?1412:1376,134*s],[armoured?165:129,1335,128*s],
        [armoured?166:114,1220,141*s],[43,1095,188*s],[-174,1004,130*s]];
    cord(harness,10,tape,fabric,46);
    if(!floor)clip(harness[6][0]+10,1335,128*s);
    cord([[-358,1108,58*s],[-365,1065,0]],7,amber,fabric);
  }
  box(-362,1101,0,7,89,135,binding);
  for(const h of [1021,1029,1037]){
    cord([[-359,h,-96],[-365,h,-41],[-365,h,41],[-359,h,96]],3,tape,fabric);
  }
  for(const s of sides){
    // Bound edge on the gusset, plus a lower tension strap.
    cord([[-327,1019,118*s],[-343,1050,122*s],[-344,1120,121*s],[-336,1174,113*s]],3,tape);
    box(-365,1102,76*s,8,63,9,binding);
    box(-368,1080,76*s,6,17,13,khaki);
  }
  for(const s of sides)cord([[-368,1127,52*s],[-368,1092,0]],6,amber,fabric);
  box(-332,1311,0,9,36,89,'#423e31');
  box(-338,1312,0,4,20,65,'#c79552');
  // Pull loops terminate in two short moulded finger tabs.
  for(const s of sides){
    cord([[-301,1360,10*s],[-320,1333,18*s],[-332,1330,8*s]],3,iron);
    box(-333,1327,10*s,7,13,9,pewter,metal);
  }
}

function scout({loft,box,oval,cord,clip,stud},armoured,floor) {
  const olive='#636e49',web='#858568',pouch='#565d40',binding='#373f32';
  const broad=[[978,131,86],[987,138,138],[1002,155,157],[1120,156,155],[1241,156,147],
    [1271,153,136],[1339,138,99],[1349,121,87]];
  // Bow the plate around the ribcage. Taper its upper corners so the
  // arms are free to pivot and the rifle can seat against the shoulder.
  for(const sign of sides){
    const panel=broad.map(([y,x,w])=>{
      const r=oval(y,sign*x,21,w,.4,0,20);
      return r.map(([dx,h,z])=>[dx-sign*.00116*z*z,h,z]);
    });
    loft(panel,olive);
    for(const side of sides){
      const edge=broad.slice(1).map(([y,x,w])=>[sign*(x-.00116*w*w),y,w*side]);
      cord(edge,6,binding);
    }
  }
  for(const s of sides) {
    const path=[[-123,1308,s*108],[-89,1386,s*113],[-29,1423,s*117],[26,1423,s*117],
      [94,1391,s*111],[131,1347,s*101],[146,1288,s*103]];
    cord(path,14,olive,fabric,60);
    cord(path.slice(1,-1).map(([x,y,z])=>[x,y+12,z]),4,web,fabric,35);
    clip(151,1332,102*s);
    for(const h of [1048,1090,1132]){
      const beltPath=[[-128,h,s*140],[-74,h,s*173],[4,h,s*183],[89,h,s*168],[132,h,s*137]];
      cord(beltPath,7,binding);
      cord(beltPath.map(([x,y,z])=>[x,y+13,z]),7,pouch);
    }
    box(2,1094,s*184,47,113,13,olive);
    for(const h of [1080,1111])box(3,h,s*191,31,11,8,web);
  }
  for(const h of [1190,1230,1270]){
    const path=span(12,t=>{
      const z=(t-.5)*243;
      return [181-.00116*z*z,h,z];
    });
    for(const delta of [-5,4])cord(path.map(([x,y,z])=>[x,y+delta,z]),6,web,fabric);
    for(const z of [-85,-43,0,43,85])box(183-.00116*z*z,h,z,11,22,7,binding);
  }
  // Three individual magazine shingle pockets with elastic retainers.
  for (const s of [-1,0,1]){
    const z=s*83,x=198-8*s*s;
    loft([[990,x,5,9],[996,x,22,35],[1010,x,31,39],[1109,x,31,39],[1132,x,27,38],
      [1137,x,22,36]].map(row=>oval(...row,.45,z,12)),pouch);
    box(x+3,1144,z,38,42,66,charcoal,.7);
    box(x+7,1164,z,42,7,69,iron,rubber);
    box(x+33,1060,z,7,111,24,olive);
    for(const i of sides){
      cord([[x-21,1120,z+27*i],[x-13,1168,z+23*i],[x+20,1168,z+14*i],[x+33,1120,z+6*i]],3.3,binding);
    }
    box(x+36,1102,z,8,29,23,web);
    stud(x+41,1093,z,7,10,10);
  }
  // Shoulder radio with raised switch, spring aerial and cable.
  box(181,1261,-108,48,112,62,charcoal,rubber);
  box(205,1264,-108,7,29,45,'#657567',composite);
  for(let i=0;i<4;i++)box(207,1222+i*7,-108,4,3,43,iron,metal);
  box(184,1321,-97,23,13,15,iron);
  box(184,1329,-97,17,6,12,pewter,metal);
  box(183,1241,-108,55,12,69,binding);
  box(211,1241,-108,5,12,16,web);
  for(const z of [-121,-110,-99])stud(208,1288,z,6,6,6,pewter);
  for(const z of [-41,90])stud(179,1309,z,7,10,10);
  cord([[180,1314,-125],[172,1370,-134],[140,1449,-158]],4.5,charcoal);
  cord([[185,1312,-92],[139,1378,-91],[59,1435,-102],[-36,1440,-109],[-110,1390,-91]],4,'#303332');
  box(176,1310,25,10,34,123,binding);
  box(183,1313,25,5,14,91,'#b5a47d');
}

const kitBuilders={'helm-signals':signals,'bag-day':dayPack,'rig-scout':scout};
const wornCache=new Map();
export const patrolItem=id=>Object.hasOwn(kitBuilders,id);
export const fieldEquipment=id=>patrolItem(id)||serviceItem(id)||lineItem(id)||quarterItem(id)||gantryItem(id)||quiverItem(id)||skyItem(id)||porcelainItem(id)||driftItem(id)||yardItem(id)||bastionItem(id);

function build(id,armoured,floor,clearOptics=false) {
  const model=bench();
  const assemble=(!floor&&recoveredModels[id])||kitBuilders[id]||serviceBuilders[id]||lineBuilders[id]||quarterBuilders[id]||gantryBuilders[id]||quiverBuilders[id]||skyBuilders[id]||porcelainBuilders[id]||driftBuilders[id]||yardBuilders[id]||bastionBuilders[id];
  assemble(model,armoured,floor,clearOptics);
  const b=model.b;
  // Move the pack back to clear the plate. The front harness remains
  // on the shoulders. A dropped carrier collapses at the open sides.
  for(let j=0;j<b.p.length;j+=3) {
    const x=b.p[j],y=b.p[j+1],z=b.p[j+2];
    // Small variations in the dye are shared by the worn and loose
    // versions. These are pigment changes, independent of lighting.
    const k=j/3*2,edge=b.uv[k+1];
    const faded=.5+.5*Math.sin(.038*y+.022*z+Math.sin(.047*x));
    const cloth=b.uv[k]===fabric;
    const tint=(cloth ? .80 : .88)+.12*faded+edge*.13;
    const soil=cloth ? .22*(1-T.MathUtils.smoothstep(y,962,1130))*(1-faded) : 0;
    b.c[j]=b.c[j]*tint*(1-soil)+soil*.074;
    b.c[j+1]=b.c[j+1]*tint*(1-soil)+soil*.047;
    b.c[j+2]=b.c[j+2]*tint*(1-soil)+soil*.024;
    if(id==='bag-day' && armoured)b.p[j]-=47*T.MathUtils.smoothstep(-x,5,135);
    if(id==='rig-scout' && floor && x<107)b.p[j]=107+(x-107)*.28;
    b.p[j]*=.001;b.p[j+1]*=.001;b.p[j+2]*=.001;
  }
  return b;
}

export function wearPatrol(body,id,bone,armoured=false,legZ=0,hawk=false) {
  // Helmets are fitted after the eye slot. Keep the peak and shield
  // adaptations separate from both the normal fit and the plate option.
  const clearOptics=!!body.visor&&(id==='helm-brakeman'||id==='helm-breaker');
  const key=id+(armoured?'_plates':'')+(clearOptics?'_night':'');
  if(!wornCache.has(key))wornCache.set(key,build(id,armoured,false,clearOptics));
  const src=wornCache.get(key),base=body.p.length/3;
  if(src.visorStart!==undefined)body.visor=[base+src.visorStart,base+src.p.length/3];
  for(let j=0;j<src.p.length;j++) {
    body.p.push(src.p[j]+(legZ&&j%3===2?legZ:0));body.n.push(src.n[j]);body.c.push(src.c[j]);
  }
  for(let j=0;j<src.uv.length;j+=2) {
    const r=src.uv[j];
    // Blue-grey helmet cover, carrier webbing and rucksack panels.
    // Tint only the instance's dyed panels. Preserve neutral webbing,
    // hard fittings, optics and every shared pickup vertex.
    if(hawk&&(r===fabric||r===composite)){
      const i=j/2*3,k=3*base+i;
      const R=src.c[i],G=src.c[i+1],B=src.c[i+2],Y=.2126*R+.7152*G+.0722*B;
      if(Y>.012&&Y<.38 && Math.max(R,G,B)<8.5*Math.min(R,G,B)){
        const ink=r===fabric?.91:.82;
        body.c[k]=R*(1-ink)+Y*.71*ink;
        body.c[k+1]=G*(1-ink)+Y*1.035*ink;
        body.c[k+2]=B*(1-ink)+Y*1.50*ink;
      }
    }
    body.uv.push(r===fabric ? 0 : r===rubber ? .58 : r===composite ? .82 : r===.11 ? 3 : 1,0);
    // Bend the padded boot shaft with the shin. Keep tread and heel
    // on the foot bone as the toe rolls through a planted stride.
    if(legZ)body.hang([bone,bone-1,T.MathUtils.smoothstep(src.p[j/2*3+1],.076,.165)]);
    else body.hang([bone]);
  }
  for(const k of src.i)body.i.push(base+k);
}

// Mirror the glove about the actual grip, including its winding and
// normal. The short fore-end grip has a separate low-profile shell.
export function wearParcelGlove(body,bone,hand,side,cradled,id='wear-parcel-gloves'){
  const p=body.p.length,k=body.i.length;
  wearPatrol(body,id,bone,!!cradled);
  for(let j=p;j<body.p.length;j+=3){
    body.p[j]+=hand[0];body.p[j+1]+=hand[1];body.p[j+2]=hand[2]+side*body.p[j+2];
    body.n[j+2]*=side;
  }
  if(side<0)for(let j=k;j<body.i.length;j+=3){
    const t=body.i[j];body.i[j]=body.i[j+1];body.i[j+1]=t;
  }
}

export function patrolDrop(id) {
  const geo=build(id,false,true).build();
  // Preserve the front of the vest and the outside of the pack. The
  // helmet rests on its rim with its radio aerial turned toward the rear.
  if(id==='wear-needle-soles'||id==='wear-canvas-walkers'||id==='wear-felt-patrol-boots'){
    geo.rotateX(-Math.PI/2);
  }
  else if(id.startsWith('helm-')&&(porcelainItem(id)||bastionItem(id))){
    geo.translate(0,-1.57,0);
    geo.rotateZ(id==='helm-switchyard'||id==='helm-warden'?.58:id==='helm-brakeman'?.07:.24);
    geo.rotateY(-1.05);
  }
  else if(id==='helm-liner'){
    geo.translate(0,-1.56,0);
    geo.rotateZ(.86);geo.rotateY(-1.42);
  }
  else if(id==='helm-breaker'){
    // The neck guard supports the helmet at a slight rearward tilt.
    geo.translate(0,-1.56,0);
    geo.rotateZ(.41);
    geo.rotateY(-.92);
  }
  else if(id==='helm-tarn'||id==='helm-lock'||id==='helm-flint'){
    const [tilt,turn]=id==='helm-tarn'?[.17,-.86]:id==='helm-lock'?[.48,-1.14]:[.06,-.95];
    geo.translate(0,-1.58,0);
    geo.rotateZ(tilt);
    geo.rotateY(turn);
  }
  else if(id==='helm-skylark'){
    // Rest on the rear rim with the shell and crown vents visible.
    geo.translate(0,-1.57,0);
    geo.rotateZ(.28);
    geo.rotateY(-.67);
  }
  else if(id==='helm-signals'){
    geo.translate(0,-1.576,0);
    geo.rotateZ(-.23);
    geo.rotateY(-.87);
  }
  else {
    const angle=id.startsWith('bag-')?-Math.PI/2:Math.PI/2;
    geo.rotateZ(angle);geo.rotateY(-angle);
  }
  geo.center();geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new V());
  // Keep the native equipment silhouette legible within its loot cells.
  // Keep the original equipment footprints in map units. Project
  // each dimension independently for the folded pickup.
  const bounds={'bag-climber':[.537222,.790794,.36],'rig-ferry':[.561574,.599534,.26],
    'rig-quartermaster':[1.1178,1.2006,.31],
    'rig-gantry':[.7163344,.5995344,.36],'bag-ticket':[.4637544,.4357811,.2711068],
    'bag-toolbox':[.6791038,.5542744,.36],
    'bag-quiver':[.3805344,.6988144,.36],'bag-aid':[.6586638,.6112144,.36],
    'bag-wader':[.5374838,.7090344,.36],
    'helm-tarn':[.38826716,.43478289,.32376962],
    'helm-lock':[.42579442,.42940748,.36],
    'helm-flint':[.38152722,.43636310,.18701139],
    'helm-skylark':[.36479345,.40340006,.33656098],
    'bag-parcel':[.53237444,.46375442,.35573541],
    // Freight's original 60-cell contour has 50 by 54 visible cells.
    // Exclude its transparent texture border from the physical mesh.
    'bag-freight':[1.46*50/60,1.46*54/60,.36860334]}[id]||porcelainBounds[id]||driftBounds[id]||yardBounds[id]||bastionBounds[id];
  if(bounds){
    const [width,depth,h]=bounds;
    geo.scale(width/size.x,h/size.y,depth/size.z);
    geo.translate(0,(id==='bag-freight'||id==='helm-patrol'||id==='rig-revetment'||id==='bag-courier'||id==='rig-quay'?.001:.015)+h/2,0);
    return geo;
  }
  const span={'rig-linesman':.77,'bag-sling':.673,'helm-breaker':.57,'bag-line':.86,
    'rig-canvas':.713,'helm-liner':.538}[id];
  const scale=span ? span/Math.max(size.x,size.z) : id==='helm-signals' ? 2.12 : 1.78;
  const height={'bag-sling':.26,'rig-canvas':.205,'helm-liner':.224}[id]||.36;
  const up=Math.min(scale,height/size.y);
  geo.scale(scale,up,scale);geo.translate(0,.015+up*size.y/2,0);
  return geo;
}
