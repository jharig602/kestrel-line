/**
 * The Tram Depot: six cars without their roofs (you look down into them), the rails they stand on, and six things to find your way by.
 * Original plan by Claude. Details follow the retained doors, benches and landmarks.
 */
import { THREE } from './surface.js';

const RED = '#8a3d33', DEEP = '#5e2a25', CREAM = '#e3d6b4', IRON = '#2c3236', STEEL = '#8b9498', WOOD = '#8a6138', BRASS = '#b8924f', WARM = '#ffd591';
const DRUM = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), WHEEL = DRUM.clone().rotateX(Math.PI / 2), LUMP = new THREE.DodecahedronGeometry(0.5), HEAP = new THREE.ConeGeometry(0.5, 1, 9);
const put = (b, shape, x, y, z, w, h, d, c) => b.add(shape, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)), c, 0.2);

export const PENDANTS = [[24, 29.4], [40, 29.4], [60, 29.4], [80, 29.4], [26, 38.6], [54, 38.6], [86, 38.6], [24, 48], [48, 48], [72, 48], [86, 48], [24, 20], [48, 20], [76, 20]];

function car(b, t) {
  const x0 = t.x, x1 = t.x + t.w, door = (x) => [4, 5, 16, 17].includes(x);
  b.box(t.x + t.w / 2, 0.005, t.y + t.h / 2, t.w - 0.3, 0.035, t.h - 0.3, WOOD);
  for (let i = 1; i < 5; i++) b.box(t.x + t.w / 2, 0.04, t.y + i, t.w - 0.5, 0.006, 0.03, DEEP);
  for (const side of [0, 1]) {
    const y = t.y + (side ? t.h - 0.5 : 0.5);
    for (let i = 0; i < t.w; i++) {
      if (door(i)) { b.box(x0 + i + 0.5, 0.04, y, 0.98, 0.03, 0.7, STEEL); continue; }
      b.box(x0 + i + 0.5, 0, y, 1, 0.62, 0.86, RED); b.box(x0 + i + 0.5, 0.62, y, 1, 0.14, 0.9, CREAM); b.box(x0 + i + 0.5, 0.76, y, 1, 0.07, 0.72, DEEP);
      if (i % 4 === 2 || door(i - 1) || door(i + 1)) b.box(x0 + i + 0.5, 0.8, y, 0.16, 1.26, 0.5, CREAM);
    }
    // The top of the side, all the way along, over the doors too: what makes it read as one long car from above.
    b.box(t.x + t.w / 2, 2.06, y, t.w, 0.16, 0.74, DEEP); b.box(t.x + t.w / 2, 2.22, y, t.w - 0.2, 0.05, 0.42, CREAM);
  }
  for (const end of [0, 1]) {
    const x = end ? x1 - 0.5 : x0 + 0.5, out = end ? 1 : -1;
    for (let j = 1; j < t.h - 1; j++) { b.box(x, 0, t.y + j + 0.5, 0.86, 0.72, 1, RED); b.box(x, 0.72, t.y + j + 0.5, 0.9, 0.1, 1, CREAM); }
    b.box(x, 2.06, t.y + t.h / 2, 0.74, 0.16, t.h, DEEP);
    b.box(x + out * 0.52, 0.16, t.y + t.h / 2, 0.16, 0.2, t.h * 0.72, IRON);
    for (const k of [-1, 1]) put(b, WHEEL.clone().rotateY(Math.PI / 2), x + out * 0.47, 0.52, t.y + t.h / 2 + k * 1.3, 0.1, 0.3, 0.3, WARM);
    b.box(x - out * .18, 0.04, t.y + 1.7, 0.55, 0.92, 0.8, IRON); put(b, DRUM, x - out * .18, 1, t.y + 1.7, 0.42, 0.06, 0.42, BRASS);
  }
  for (let i = 3; i < t.w; i += 4) b.box(x0 + i + 0.5, 2.2, t.y + t.h / 2, 0.1, 0.07, t.h - 0.6, STEEL);
  for (let i = 3; i < t.w - 2; i += 6) put(b, DRUM, x0 + i, 1.06, t.y + 3.6, 0.05, 2.06, 0.05, BRASS);
}

/** Everything that belongs to the building and not to a room. */
export function tramHall(b, map) {
  const hall = map.zones.find((q) => q.id === 'hall');
  for (const y of map.land.rails) { b.box((hall.x0 + hall.x1 + 1) / 2, 0.004, y, hall.x1 - hall.x0 - 1.4, 0.05, 0.13, STEEL); b.box((hall.x0 + hall.x1 + 1) / 2, 0.003, y, hall.x1 - hall.x0 - 1.4, 0.02, 0.42, IRON); }
  depotFloor(b,map,0);
  for (const t of map.land.trams) {car(b,t);carFinish(b,t);}
  for (const [x, y] of PENDANTS) { b.box(x + 0.5, 2.5, y, 0.05, 0.9, 0.05, IRON); put(b, DRUM, x + 0.5, 2.46, y, 0.74, 0.1, 0.74, '#3f5a52'); put(b, DRUM, x + 0.5, 2.39, y, 0.3, 0.07, 0.3, WARM); }
}

export const TRAM_LIGHT = {
  'tram-board': [[1, 0.72, 0.3], 7, 0.9, 1.9], 'paint-rig': [[0.5, 0.85, 1], 6, 0.7, 1.4], 'turning-lathe': [[1, 0.78, 0.45], 7, 0.9, 1.5],
  'old-clock': [[1, 0.94, 0.78], 8, 1, 2.6], 'sand-hopper': [[1, 0.66, 0.3], 6, 0.75, 2.2], 'coal-heap': [[1, 0.4, 0.14], 6, 0.8, 0.9],
};

/** True if it was one of ours. */
export function tramLandmark(b, m) {
  if (!TRAM_LIGHT[m.kind]) return false;
  const X = m.x + m.w / 2, Z = m.y + m.h / 2, box = (x, y, z, w, h, d, c) => b.box(X + x, y, Z + z, w, h, d, c), tube = (s, x, y, z, w, h, d, c) => put(b, s, X + x, y, Z + z, w, h, d, c);
  if (m.kind === 'tram-board') {
    box(0,2.21,0,2.98,.08,.56,BRASS);
    box(0,2.11,.257,2.8,.042,.046,signal);
    for (const k of [-1, 1]) box(k * 1.3, 0, 0, 0.14, 1.1, 0.3, IRON);
    box(0, 1.1, 0, 2.94, 1.1, 0.5, IRON);
    for (let j = 0; j < 4; j++) { box(0, 1.2 + j * 0.24, 0.26, 2.74, 0.18, 0.03, '#11181b'); for (let i = 0; i < 9; i++) if ((i * 7 + j * 5) % 4) box(-1.2 + i * 0.3, 1.24 + j * 0.24, 0.28, 0.2, 0.1, 0.02, j ? CREAM : WARM); }
  } else if (m.kind === 'paint-rig') {
    for(const i of [-1,0,1]){
      box(i*.85,1.02,0,.054,.98,.054,BRASS);
      box(i*.85,.28,0,.671,.078,.671,i===1?CREAM:IRON);
    }
    box(0,2.19,0,2.57,.069,.15,'#833e29');
    box(0, 0, 0, 2.9, 0.16, 1.9, IRON); for (const k of [-1, 1]) { box(k * 1.3, 0.16, -0.7, 0.14, 1.9, 0.14, STEEL); box(k * 1.3, 0.16, 0.7, 0.14, 1.9, 0.14, STEEL); }
    box(0, 2.06, 0, 2.9, 0.12, 1.7, STEEL);
    for (const [k, c] of [[-0.85, RED], [0, CREAM], [0.85, '#476b62']]) { tube(DRUM, k, 0.56, 0, 0.66, 0.8, 0.66, c); tube(DRUM, k, 0.98, 0, 0.7, 0.05, 0.7, IRON); }
  } else if (m.kind === 'turning-lathe') {
    box(-1.48,1.55,0,.57,.13,.76,IRON);
    for (let j=0;j<4;j++)box(-1.48,1.68,j*.16-.24,.14,.064,.085,j?WARM:RED);
    for(const s of [-1,1])box(0,.62,s*.54,2.38,.07,.068,BRASS);
    box(0, 0, 0, 3.9, 0.5, 1.5, '#41574f'); box(0, 0.5, 0, 3.7, 0.1, 1.2, STEEL); box(-1.5, 0.6, 0, 0.8, 0.95, 1.3, '#41574f'); box(1.55, 0.6, 0, 0.6, 0.8, 1, '#41574f');
    for (const k of [-0.6, 0.55]) { const disc = WHEEL.clone().rotateY(Math.PI / 2); put(b, disc, X + k, 1.05, Z, 0.16, 1.24, 1.24, STEEL); put(b, disc, X + k, 1.05, Z, 0.2, 0.44, 0.44, IRON); }
    box(0, 0.97, 0, 2.5, 0.16, 0.16, STEEL);
  } else if (m.kind === 'old-clock') {
    box(0,3.05,0,1,.09,.4,BRASS);
    for(const side of [-1,1])for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      box(.35*Math.sin(a),2.55+.35*Math.cos(a),side*.2,.035,.038,.019,IRON);
    }
    tube(DRUM, 0, 0.12, 0, 0.9, 0.24, 0.9, IRON); tube(DRUM, 0, 1.2, 0, 0.18, 2, 0.18, '#3f5a52'); box(0, 2.1, 0, 0.94, 0.94, 0.3, IRON);
    for (const k of [-1, 1]) { tube(WHEEL, 0, 2.57, k * 0.17, 0.82, 0.82, 0.03, '#fff1cf'); box(0, 2.55, k * 0.19, 0.05, 0.3, 0.02, IRON); box(0.1, 2.55, k * 0.19, 0.22, 0.05, 0.02, IRON); }
  } else if (m.kind === 'sand-hopper') {
    for(const side of [-1,1]){
      b.limb([X-.8,.17,Z+side*.8],[X+.8,1.1,Z+side*.8],.08,STEEL);
      box(0,1.68,side*.976,1.65,.115,.055,signal);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(i * 0.8, 0, j * 0.8, 0.16, 1.1, 0.16, IRON);
    box(0, 1.1, 0, 1.94, 1.1, 1.94, '#6d7468'); box(0, 2.2, 0, 1.7, 0.03, 1.7, '#cdb27a'); tube(HEAP, 0, 2.4, 0, 1.4, 0.4, 1.4, '#d8bf88'); tube(DRUM, 0, 0.9, 0, 0.5, 0.5, 0.5, IRON); tube(HEAP, 0, 0.16, 0, 1.2, 0.34, 1.2, '#cdb27a');
  } else {
    box(0, 0, -0.95, 3, 0.5, 0.1, WOOD); for (const k of [-1, 1]) box(k * 1.45, 0, 0, 0.1, 0.5, 2, WOOD);
    for(const k of [-1,1])box(k*1.45,.5,-.1,.08,.31,1.71,STEEL);
    // Lumps, biggest at the bottom and in the middle.
    for (let i = 0; i < 64; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i), s = 0.5 - 0.03 * (i % 7), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.62; tube(LUMP, x, Math.max(0.12, 0.95 - r * 0.72) - 0.08 * (i % 3), z, s, s * 0.8, s, i % 5 ? i % 2 ? '#1c2022' : '#272c2f' : '#3a4145'); }
  }
  return true;
}
// The passing lanes and doors follow the map exactly. Even the raised
// driver's controllers sit over the solid end cells, clear of the aisle.
const lacquer='#aa5340', tar='#232a2d', signal='#dab057', enamel='#3c625a';
function carFinish(b,t){
  const x=t.x, z=t.y, mid=x+t.w/2, near=z+t.h/2;
  const skirt=+t.n===17?'#bb6f38':+t.n%2?enamel:'#81362b';
  for(const sign of [-1,1]){
    const rim=near+sign*(t.h/2-.5);
    for(const [start,length] of [[0,4],[6,10],[18,4]]){
      const centre=x+start+length/2;
      b.box(centre,.12,rim+sign*.436,length,.32,.026,skirt);
      b.box(centre,.49,rim+sign*.436,length,.036,.026,BRASS);
      for(let i=0;i<length;i+=2){
        b.box(x+start+i+.5,.8,rim,.082,1.27,.12,IRON);
        b.box(x+start+i+.5,.58,rim+sign*.453,.08,.03,.018,STEEL);
      }
    }
    for(const at of [x+5,x+17]){
      b.box(at,.073,rim+sign*.3,1.92,.014,.13,signal);
      for(const j of [-1,1]){
        const jamb=at+j*1.08;
        b.box(jamb,.5,rim,.07,1.23,.1,BRASS);
        b.box(jamb,1.55,rim,.18,.25,.12,RED);
        b.box(jamb,1.64,rim,.19,.07,.13,WARM);
      }
    }
    const cab=mid+sign*(t.w/2-.5);
    for(const s of [-1,1]){
      b.box(cab,.82,near+s*.77,.12,1.24,.09,CREAM);
      b.box(cab+.41*sign,.39,near+s*.85,.08,.1,.31,BRASS);
      b.limb([cab+.14*sign,.92,near+s*1.58],[cab+.14*sign,1.27,near+s*.81],.046,IRON);
    }
    b.box(cab,.82,near,.48,.17,1.46,'#4d4540');
    for(let i=-2;i<=2;i++)put(b,DRUM,cab,1.01,near+i*.24,.12,.042,.12,i===1?RED:CREAM);
    b.box(cab,1.78,near,.26,.3,1.15,tar);
    // Route number in cream enamel on both cab headboards.
    for(const [i,n] of [...t.n].entries()){
      const h=near+(i-(t.n.length-1)/2)*.22*sign;
      for(const j of ['012345','12','01643','01623','5612','05623','056432','012','0123456','012356'][n]){
        const [v,u]=[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]][j];
        b.box(cab+.14*sign,1.93+.102*u-(v?.056:.016),h+.076*v*sign,.021,v?.113:.032,v?.033:.17,WARM);
      }
    }
    // Worn timber, porcelain pull handles and copper hanging rails.
    for(let i=0;i<6;i++)b.box(mid,.043,near+sign*(.125+i*.25),t.w-2,.005,.013,'#543d2e');
    b.box(mid,1.94,near+sign*1.23,13,.038,.038,BRASS);
    for(let i=0;i<5;i++){
      const h=x+7+i*2;
      b.box(h,1.78,near+sign*1.23,.029,.17,.039,tar);
      b.box(h,1.75,near+sign*1.23,.15,.043,.05,CREAM);
    }
  }
  // Bench slats match the two physical seats. Do not add extra cover.
  for(const at of [x+9,x+13]){
    b.box(at,.55,z+1.13,1.87,.36,.07,'#6d4431');
    for(let j=0;j<3;j++)b.box(at,.57+j*.12,z+1.18,1.79,.089,.041,j===1?WOOD:lacquer);
  }
}

function wires(b,map){
  const {x0,x1}=map.zones.find(q=>q.id==='hall');
  for(let j=0;j<map.land.rails.length;j+=2){
    const z=(map.land.rails[j]+map.land.rails[j+1])*.5;
    const left=x0+.7, right=x1+.3;
    b.box((left+right)/2,2.95,z,right-left,.038,.044,'#79563b');
    for(let i=0;i<6;i++){
      const a=left+(right-left)*i/6, c=a+(right-left)/6, m=(a+c)*.5;
      b.limb([a,3.42,z],[m,3.21,z],.033,IRON);
      b.limb([m,3.21,z],[c,3.42,z],.033,IRON);
      b.box(m,2.96,z,.027,.25,.028,IRON);
      b.box(a,2.96,z,.056,.49,.056,IRON);
      put(b,DRUM,a,3.25,z,.114,.13,.114,CREAM);
    }
    for(const t of map.land.trams)if(Math.abs(t.y+t.h/2-z)<1){
      const a=t.x+3.5;
      for(const side of [-1,1]){
        b.limb([a,2.26,z+side*.57],[a+1.85,2.92,z+side*.39],.062,IRON);
        put(b,DRUM,a,2.31,z+side*.57,.15,.12,.15,CREAM);
      }
      b.box(a+1.85,2.91,z,.079,.05,1.11,STEEL);
    }
  }
}

function inspectionPit(b,x,z){
  // Grated-over pit, flush with the floor. Cross ribs and a safety stripe
  // surround the shadowed service cavity, with two inset work lights.
  b.box(x,.007,z,1.89,.012,7.85,tar);
  for(const s of [-1,1]){
    b.box(x+s*.88,.019,z,.13,.022,7.85,STEEL);
    b.box(x+s*.97,.009,z,.088,.014,7.9,signal);
    b.box(x+s*.42,.02,z,.086,.01,7.85,'#544639');
    b.box(x,.023,z+s*3.64,1.65,.015,.17,signal);
    b.box(x+s*.75,.027,z-s*2.6,.083,.016,1.22,WARM);
  }
  for(let j=-18;j<=18;j++)b.box(x,.033,z+j*.2,1.64,.019,.063,j%5?'#596164':STEEL);
}

export function depotFloor(b,map,z){
  if(!z){
    wires(b,map);
    inspectionPit(b,80.5,12.5);
    inspectionPit(b,93,8.8);
  }else if(z===1){
    // Signal mimics on the wall behind dispatch and a row of brass breakers.
    b.box(89.15,.88,53.99,5.9,1.39,.16,enamel);
    for(let i=-1;i<=1;i++){
      b.box(89,1.5+i*.315,54.09,5.4,.042,.048,CREAM);
      for(let k=-2;k<=2;k++)b.box(89+k,1.45+i*.315,54.11,.125,.128,.07,(i+k)%3?WARM:RED);
      b.box(89+i*.37,1.01,62.9,.23,.055,.15,BRASS);
    }
  }else if(z===2){
    // Abraded edge tiles mark the abandoned platform below the old clocks.
    for(let i=0;i<14;i++){
      b.box(15.45,.009,57.5+i,.46,.018,.93,i%5?signal:'#93835a');
      b.box(15.1,.01,57.5+i,.09,.017,.97,CREAM);
    }
    b.box(16.1,.008,64,.23,.022,13.8,IRON);
    b.box(16.1,.03,64,.109,.023,13.8,STEEL);
  }
}
