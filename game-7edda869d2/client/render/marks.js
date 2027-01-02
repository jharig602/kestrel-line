import {lanternMark} from './lantern.js';
import {garrisonLandmark} from './garrisonLandmarks.js';
import {TRAM_LIGHT,tramLandmark} from './tramDepot.js';
import {northernLandmark} from './northernLandmarks.js';
import {districtLandmark} from './districtLandmarks.js';
import {fieldLandmark} from './fieldLandmarks.js';
import {vehicleParts} from './fieldWreck.js';
import {tradeLandmark} from './tradeLandmarks.js';
import {industrial} from './construction.js';
import {roadLandmark} from './roadLandmarks.js';
/**
 * Landmarks: one of a kind, always in the same place, and each with a light of its own colour.
 *
 * They are how somebody learns a map. You should know where you came in before you have read
 * a word, and be able to say "by the bus" to a friend. Where they stand is in the map
 * definition, which also makes them solid; this only draws them, inside the same tiles.
 */

import { THREE, matrixAt, FLOOR_H } from './surface.js';
import { fleet } from './fleet.js';
import { Clay } from './sculpt.js';

const TUBE = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), ROUND = new THREE.IcosahedronGeometry(0.5, 2), WHEEL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14).rotateX(Math.PI / 2);
const CHUNK = new THREE.DodecahedronGeometry(.5);
const DRUM = new THREE.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI / 2);
const SNOW = '#cfdae6';

/** What light each gives off: colour, reach, power, and how high the glow sits. */
export const MARK_LIGHT = { ...TRAM_LIGHT,
  arcadeClock:[[1,.67,.33],6,.69,2.2],coachBoard:[[1,.82,.46],7,.82,1.83],
  dockScales:[[.63,.86,1],5,.58,1.61],fareBox:[[1,.53,.26],6,.76,1.45],
  bronzeHawk:[[1,.81,.45],8,.8,.6],surveyCoach:[[1,.61,.16],7,.87,2.45],gateCistern:[[1,.22,.1],8,1,4.82],
  fieldWard:[[.32,.63,1],8,1,1.94],datumStone:[[.57,1,.9],5,.65,1.05],gateLorry:[[1,.86,.61],7,.86,.93],
  crusher:[[1,.41,.13],10,1.2,3],coreborer:[[.46,.78,1],9,1,4.1],hopper:[[1,.63,.2],9,1,3],
  dumper:[[1,.85,.58],11,1,2],cable:[[.2,.95,.85],9,.9,2],shaft:[[1,.23,.14],10,1,4.5],
  core:[[1,.7,.3],7,.85,1.3],bank:[[.28,.76,.93],8,1,2.6],
  paddle:[[1,.57,.26],10,1.2,2.9],reels:[[1,.84,.54],7,.94,1.6],
  press:[[.95,.33,.24],7,.93,2.6],chimney:[[1,.48,.24],11,1.1,4.6],
  float:[[.35,.88,.98],7,.8,1.2],awning:[[1,.74,.42],7,.9,2.1],
  gauge:[[.37,.93,.83],8,.9,2.7],davit:[[1,.67,.35],8,1,3.1],
  tower:[[1,.35,.13],8,1.1,2.1],kilns:[[1,.47,.17],6,.8,1.4],
  skidder:[[1,.86,.52],8,.9,2],hide:[[.82,1,.68],6,.7,1.7],
  canoes:[[.29,.81,.95],7,.8,1.8],silo:[[1,.52,.18],7,.9,3.2],
  windfall:[[.53,.77,1],5,.65,1.3],tent:[[1,.7,.24],7,.91,1.6],
  tram:[[1,.64,.28],9,1.1,1.42], marquee:[[1,.3,.17],9,1.15,2.5],
  anchor:[[.47,.84,1],8,1.1,1.2], capstan:[[1,.65,.34],9,1.14,2.1],
  sleigh:[[1,.4,.23],9,1,1.2], score:[[.44,.8,1],11,1.2,2.8],
  scope:[[.51,.8,1],10,1.12,3.3], beacon:[[1,.28,.14],11,1.22,3.6],
  rotor:[[.28,1,.94],10,1.3,2.6], muckcart:[[1,.62,.22],9,1,1.94],
  scanner: [[1,.56,.16],9,1,3.1], ambulance: [[.44,.68,1],8,1,1.94],
  gantry: [[1,.74,.42],10,1,3.4], bobbin: [[1,.49,.24],7,.86,1.22],
  gondola: [[1,.31,.22],9,1,1.81], kiln: [[1,.48,.12],8,1.2,.65],
  radome: [[.51,.76,1],10,1.2,2.45], windmill: [[.95,.37,.22],9,1.14,3.5],
  fan: [[.35,.82,1],8,.92,1.88], liftcage: [[1,.71,.21],9,1.11,2.58],
  shunter: [[1,.7,.29],10,1,1.45], flatbed: [[1,.9,.56],8,.85,.8],
  punchclock: [[1,.42,.18],7,.95,1.5], fuelrack: [[.3,.86,1],7,.78,1],
  dish: [[1,.18,.1],9,.97,3.5], medevac: [[.92,.3,.28],9,.88,1.3],
  auger: [[1,.55,.15],8,.95,2.2], belfry: [[1,.85,.58],7,.95,1.5], kiosk: [[1,.73,.28],8,.97,2],

  lorry: [[1, 0.78, 0.4], 9, 0.9, 0.8], bus: [[1, 0.42, 0.12], 10, 1.2, 1.1], shrine: [[1, 0.2, 0.16], 7, 1, 0.9], watertower: [[1, 0.55, 0.19], 7, 1.02, 2.5],
  helicopter: [[1, 0.24, 0.2], 9, 0.8, 1.3], statue: [[1, 0.9, 0.72], 9, 0.8, 0.5], coach: [[1, 0.7, 0.3], 9, 0.9, 0.8], pylon: [[1, 0.24, 0.2], 9, 0.9, 2.9],
  stand: [[1, 0.62, 0.26], 8, 1, 2], bell: [[1, 0.8, 0.45], 8, 0.9, 1], fountain: [[0.45, 0.8, 1], 9, 0.9, 1], groomer: [[1, 0.55, 0.12], 8, 0.8, 1.6],
  loco: [[1, 0.82, 0.55], 10, 1.1, 0.9], borer: [[1, 0.6, 0.15], 9, 1.1, 1.2], icefall: [[0.35, 0.72, 1], 9, 1.3, 1], valve: [[0.95, 0.3, 0.85], 8, 1, 1.2], clock: [[1, 0.95, 0.8], 10, 1.1, 1.9],
};

export function landmark(b, m, winter = true) {
  if(lanternMark(b,m)||garrisonLandmark(b,m,winter)||tramLandmark(b,m))return;
  if(['lorry','bus','coach','ambulance'].includes(m.kind))return roadLandmark(b,m,winter);
  const start=b.p.length;
  if(!model(b,m,winter))industrial(b,start,m.kind);
  // Millrace places these long objects north-south. Transform the model
  // and its trim together around the same anchor as the solid rectangle.
  if(['reels','press','float','awning','davit'].includes(m.kind)&&m.h>m.w){
    const X=m.x+m.w/2,Z=m.y+m.h/2,{p,n}=b;
    for(let j=start;j<p.length;j+=3){
      const x=p[j]-X,nx=n[j];
      p[j]=X-(p[j+2]-Z);p[j+2]=Z+x;
      n[j]=-n[j+2];n[j+2]=nx;
    }
  }
}
function model(b,m,winter){
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2, W = m.w, H = m.h;
  const box = (x, y, z, sx, sy, sz, c, ry = 0, s = 0.25) => b.box(cx + x, y, cy + z, sx, sy, sz, c, ry, s);
  const tube = (x, y, z, d, h, c, d2 = d) => b.add(TUBE, matrixAt(cx + x, y + h / 2, cy + z, d, h, d2), c, 0.25);
  const drum = (x, y, z, length, d, c) => b.add(DRUM, matrixAt(cx+x, y, cy+z, length, d, d), c, .25);
  const ball = (x, y, z, sx, sy, sz, c) => b.add(ROUND, matrixAt(cx + x, y, cy + z, sx, sy, sz), c, 0.35);
  const wheel = (x, z, d) => {
    const outer=cy+z+Math.sign(z)*.139;
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6;
      b.limb([cx+x+.49*d*Math.cos(a),d*.5+.49*d*Math.sin(a),cy+z-.121],
        [cx+x+.49*d*Math.cos(a+.075),d*.5+.49*d*Math.sin(a+.075),cy+z+.121],.068*d,'#252829');
      if(k%2===0)b.add(WHEEL,matrixAt(cx+x+.155*d*Math.cos(a),d*.5+.155*d*Math.sin(a),outer,.043*d,.043*d,.04),'#c4b197');
    }
    b.add(WHEEL,matrixAt(cx+x,d*.5,outer,.256*d,.256*d,.037),'#383835');
    b.add(WHEEL,matrixAt(cx+x,d*.5,outer,.161*d,.161*d,.04),'#978568');
     b.add(WHEEL, matrixAt(cx + x, d / 2, cy + z, d, d, 0.24), '#191b1e', 0.2); b.add(WHEEL, matrixAt(cx + x, d / 2, cy + z, d * 0.45, d * 0.45, 0.27), '#6b727a'); };
  const rod = (a, c, t, col) => b.limb([cx + a[0], a[1], cy + a[2]], [cx + c[0], c[1], cy + c[2]], t, col);

  /** Something cast or beaten into shape, in the landmark's own space. */
  const cast = (step, make) => { const c = new Clay(step), at = (q) => [cx + q[0], q[1], cy + q[2]]; make({ ball: (x, y, z, ...r) => c.ball(cx + x, y, cy + z, ...r), slab: (x, y, z, ...r) => c.slab(cx + x, y, cy + z, ...r), tube: (A, B, ...r) => c.tube(at(A), at(B), ...r), ring: (x, y, z, ...r) => c.ring(cx + x, y, cy + z, ...r) }); c.into(b); };
  if(northernLandmark(b,m.kind,cx,cy,winter,{box,tube,rod,drum,ball}))return true;
  if (['groomer','dumper','loco'].includes(m.kind))
    fleet(m.kind,W,{box:(...args)=>{
      const start=b.uv.length;box(...args);
      const colour=args[6];
      if(colour==='#163446')b.finish(start,1);
      else if(colour==='#a0a9a9')b.finish(start,5);
      else if(colour==='#181e23')b.finish(start,7);
      else if(['#ca852b','#aa3025','#ed8321','#227ab4'].includes(colour))b.finish(start,2);
    },tube,rod,wheel},winter);
  if(districtLandmark(b,m.kind,cx,cy,winter,{box,tube,drum,rod,ball}))return true;
  if(fieldLandmark(b,m.kind,cx,cy,winter,{box,tube,drum,rod}))return true;
  if(tradeLandmark(b,m.kind,cx,cy,winter,{box,tube,drum,ball,rod}))return true;
  switch (m.kind) {
    case 'dumper':
      // Crushed ore, heaped higher through the middle of the bed.
      for(let i=0;i<28;i++){
        const row=Math.floor(i/7), col=i%7;
        const peak=Math.sin(row*Math.PI/3)*Math.sin(col*Math.PI/6);
        const x=-.47+col*.49+.1*Math.sin(i*67);
        const z=-.89+row*.59+.086*Math.cos(i*3);
        b.add(CHUNK,matrixAt(cx+x,2.44+.22*peak,cy+z,.63+.19*Math.sin(5*i),.4+.19*peak,.62,i*4.21),
          ['#594939','#857769','#605c54','#464442','#615650'][i%5],.41);
      }
      vehicleParts(b,cx,cy,{box,rod,tube,drum,ball}).dumper(winter);
      return true;
    case 'tower':{
      // Weatherproof hose cabinet below the timber cross braces.
      box(0,0,0,2.81,1.54,2.83,'#594637');
      for(const s of [-1,1]){
        box(0,1.54,1.32*s,2.85,.13,.23,'#9c7c53');
        for(const t of [-1,1])box(.59*t,.08,1.431*s,1.12,1.36,.04,'#456156');
      }
      // The platform and the railings are now on the playable upper deck.
      for(const x of [-1,1])for(const z of [-1,1]){
        box(x,0,z,.21,FLOOR_H,.21,'#624835');
        rod([x,.114,z],[x,FLOOR_H-.104,-z],.13,'#987052');
        box(x,0,z,.348,.173,.348,'#393937');
        box(x,1.674,z,.25,.158,.25,'#424644');
      }
      box(0,FLOOR_H-.15,0,2.76,.15,2.76,'#805239');
      for(const s of [-1,1]){
        box(0,FLOOR_H-.28,s*1.31,2.722,.146,.128,'#583521');
        box(s*1.27,FLOOR_H-.28,0,.107,.132,2.727,'#583521');
        box(s*.166,.614,1.46,.052,.326,.048,'#ecd8ad');
        for(let j=-2;j<=2;j++)box(s*.649,1.14+j*.061,1.46,.72,.032,.032,'#283933');
      }
      return true;
    }
    case 'gantry': {
      for(const x of [-2.61,2.61]){
        for(const z of [-1.16,1.16])box(x,1.83,z,.43,3.66,.43,'#c3893c');
        rod([x,.2,-1.13],[x,3.45,1.13],.2,'#916037');
        box(x,.34,0,.73,.68,2.98,'#454b51');
      }
      for(const z of [-1.12,1.12]) box(0,3.63,z,5.93,.41,.51,'#c3893c');
      box(.64,3.86,0,1.33,.38,2.85,'#36434b');
      for(const z of [-.6,.6])tube(.64,1.37,z,.065,2.4,'#1f272c');
      box(0,1.02,0,3.86,1.42,1.9,'#753e35');
      for(let x=-1.7;x<1.9;x+=.4)box(x,1.02,0,.11,1.48,1.95,'#9b5440');
      break;
    }
    case 'flatbed':
      vehicleParts(b,cx,cy,{box,rod,tube,drum,ball}).flatbed(winter);
      return true;
    case 'watertower':
      for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) rod([x, .076, z], [x * 0.75, 1.5, z * 0.75], 0.12, '#6d7783'); rod([-0.75, 0.2, 0.75], [0.6, 1.4, 0.6], 0.06, '#6d7783'); rod([0.75, 0.2, 0.75], [-0.6, 1.4, 0.6], 0.06, '#6d7783');
      tube(0, 1.45, 0, 1.75, 1.15, '#805847');
      for (const h of [1.44, 1.66, 2.34, 2.57]) tube(0,h,0,1.81,.07,'#363e45');
      for (let i=0; i<22; i++) {
        const a = i * Math.PI / 11;
        tube(.874*Math.cos(a),1.51,.874*Math.sin(a),.026,1.04, i%3 ? '#613a2a' : '#9c7355');
      }
      ball(0,2.63,0,1.93,.48,1.93,winter?SNOW:'#8b6146');
      for(const s of [-1,1])for(const t of [-1,1])box(.75*s,0,.75*t,.219,.146,.219,'#4c4442');
      tube(0,2.801,0,.487,.112,'#393f46');tube(0,2.913,0,.418,.046,'#aa7046');
      tube(-.232,0,-.205,.167,1.461,'#48565c');
      for(const h of [.269,.844,1.223])tube(-.232,h,-.205,.238,.061,'#ba9043');
      for (const x of [.44,.78]) tube(x,0,.77,.046,2.82,'#b38b45');
      for (let y=.22;y<2.8;y+=.24) box(.61,y,.77,.36,.03,.05,'#bb995b');
      box(-.55,2.43,.87,.74,.09,.23,'#292c30'); box(-.55,2.32,.87,.6,.11,.2,'#ffd487');
      return true;
    case 'helicopter':
      cast(0.045, (c) => {
        const A = '#5c6d4a', D = '#46543a', K = '#1d3440';
        c.ball(-1.15, 0.8, 0, 1.12, 0.66, 0.72, A, { k: 0.12 }); c.slab(-0.7, 0.72, 0, 1.2, 1, 1.3, 0.24, A, { k: 0.2 }); c.ball(-1.72, 0.92, 0, 0.6, 0.5, 0.6, K, { k: 0.015 }); c.tube([-2.28, 0.9, 0], [-1.2, 1.42, 0], 0.05, 0.05, A, { k: 0.02 });
        c.tube([-0.4, 1, 0], [W / 2 - 0.2, 1.08, 0.1], 0.3, 0.1, A, { k: 0.2 }); c.slab(-0.85, 1.36, 0, 1.1, 0.34, 0.66, 0.13, D, { k: 0.1 }); c.slab(W / 2 - 0.3, 1.35, 0.1, 0.36, 0.95, 0.09, 0.04, '#d2542f', { k: 0.03 }); c.slab(W / 2 - 0.55, 1.08, 0.1, 0.26, 0.06, 0.9, 0.025, D, { k: 0.03 });
        c.slab(-0.72, 0.78, 0.66, 0.7, 0.72, 0.08, 0.03, D, { k: 0.01 }); c.slab(-0.72, 0.92, 0.7, 0.44, 0.3, 0.06, 0.03, K, { k: 0.01 });
      });
      vehicleParts(b,cx,cy,{box,rod,tube,drum,ball}).crash(winter);
      return true;
    case 'statue':
      box(0, 0, 0, 1.8, 0.35, 1.8, '#8f959d'); box(0, 0.35, 0, 1.2, 0.6, 1.2, '#a3a9b0'); box(0, 0.55, 0.61, 0.7, 0.2, 0.02, '#c9a24a', 0, 0);
      for(const s of [-1,1]){
        box(.41*s,.545,.629,.052,.24,.048,'#53524c');
        box(0,.812,s*.612,1.274,.106,.087,'#b3a593');
        for(const t of [-1,1])box(.716*s,.342,.716*t,.226,.117,.226,'#706b5c');
      }
      tube(0,.921,0,1.226,.077,'#516361');tube(0,.998,0,1.016,.036,'#969c93');
      cast(0.052, (c) => {                              // a bird of prey about to go, in weathered bronze
        const A = '#7f8a76', B = '#93a08a', G = '#c9a24a';
        c.ball(0, 1.42, 0, 0.27, 0.46, 0.25, A, { k: 0.08 }); c.ball(0, 1.62, 0.09, 0.23, 0.25, 0.2, B, { k: 0.1 }); c.tube([0, 1.8, 0.06], [0, 2.02, 0.14], 0.15, 0.12, B, { k: 0.08 }); c.ball(0, 2.06, 0.17, 0.14, 0.13, 0.16, B, { k: 0.06 });
        c.tube([0, 2.05, 0.29], [0, 2.02, 0.41], 0.06, 0.035, G, { k: 0.02 }); c.tube([0, 2.02, 0.41], [0, 1.93, 0.43], 0.035, 0.012, G, { k: 0.02 });
        for (const s of [-1, 1]) {
          c.tube([s * 0.18, 1.68, 0], [s * 0.6, 2.06, -0.08], 0.12, 0.09, A, { k: 0.08 }); c.tube([s * 0.6, 2.06, -0.08], [s * 0.912, 2.2, -0.12], 0.09, 0.05, A, { k: 0.05 });
          for (let i = 0; i < 9; i++) { const t = i / 8, x = 0.22 + t * 0.658, y = 1.74 + Math.min(1, t * 1.35) * 0.42, l = 0.55 - Math.abs(t - 0.45) * 0.22; c.tube([s * x, y, -0.06], [s * (x*.78 + 0.02 + t * 0.138), y - l * (1 - t * 0.45), -0.12 - t * 0.06], 0.06, 0.034, i % 2 ? A : B, { k: 0.012 }); }
          c.tube([s * 0.1, 1.12, 0.03], [s * 0.13, 0.98, 0.08], 0.08, 0.05, B, { k: 0.04 }); for (const q of [-0.07, 0, 0.07]) c.tube([s * 0.13 + q * 0.4, 0.98, 0.08], [s * 0.13 + q, 0.96, 0.24], 0.032, 0.02, G, { k: 0.015 });
        }
        for (let i = -2; i <= 2; i++) c.tube([i * 0.05, 1.15, -0.16], [i * 0.11, 0.98, -0.46], 0.055, 0.04, i % 2 ? B : A, { k: 0.015 });
      });
      for(const s of [-1,1]){
        ball(s*.107,2.089,.207,.056,.057,.07,'#2f3838');
        for(let i=0;i<7;i++){
          const t=i/6,x=.21+.662*t,h=1.76+Math.min(1,t*1.37)*.396;
          rod([x*s,h,-.05],[s*(x+.059),h-.35,-.351],.055,i%2?'#738477':'#96a78b');
        }
      }
      if(winter)ball(0, 1.022, 0, 1, .087, .9, SNOW);
      return true;
    case 'dish': {
        // Summit Relay. Tapered steel lattice with red obstruction lamps.
        tube(0,0,0,1.89,.26,'#78818b');
        const pt=(k,i)=>[[-1,1,1,-1][i]*(.62-.05*k),.26+k*1.04,[-1,-1,1,1][i]*(.62-.05*k)];
        for(let k=0;k<10;k++)for(let i=0;i<4;i++){
          const j=(i+1)%4,c=k%4<2?'#b33024':SNOW;
          rod(pt(k,i),pt(k+1,i),.082,c);
          rod(pt(k,i),pt(k,j),.062,c);
          rod(pt(k,i),pt(k+1,j),.046,c);
          rod(pt(k,j),pt(k+1,i),.046,c);
        }
        for(const [y,sign] of [[3.6,-1],[6.1,1],[8.5,-1]]){
          box(sign*.41,y-.07,0,.71,.14,.14,'#3a4049');
          drum(sign*.71,y,0,.3,1.08,'#8d999e');
          drum(sign*.88,y,0,.08,.98,SNOW);
          tube(0,y+.41,0,.91,.073,'#882d24');
          ball(0,y+.54,.43,.19,.24,.19,'#ff4426');
        }
        tube(0,10.58,0,.47,.17,'#a72f26');
        tube(0,10.74,0,.12,.81,'#ddd8c9');
        ball(0,11.58,0,.31,.36,.31,'#ff4025');
        break;
      }
    case 'groomer':
      vehicleParts(b,cx,cy,{box,rod,tube,drum,ball}).groomer(winter);
      return true;
    case 'valve':
      box(0, 0, 0, W - 0.1, 0.25, H - 0.1, '#4a5058'); tube(0, 0.25, 0, 0.9, 0.9, '#7a4a86'); tube(0, 0.6, 0, 1.15, 0.14, '#5b3566'); tube(0, 1.15, 0, 0.16, 0.4, '#a9b0b8');
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, e = a + Math.PI / 6; rod([Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], [Math.cos(e) * 0.72, 1.5, Math.sin(e) * 0.72], 0.12, '#d8434f'); if (k % 3 === 0) rod([0, 1.5, 0], [Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], 0.08, '#d8434f'); }
      for (const z of [-.7,.7]){
        rod([-.9,.38,z],[.9,.38,z],.26,'#565d66');
        for(const x of [-.62,.62])drum(x,.38,z,.114,.367,'#353f4a');
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        tube(.507*Math.cos(a),.734,.507*Math.sin(a),.081,.089,'#ccad7d');
      }
      tube(0,1.442,0,.284,.141,'#913334');
      tube(0,1.58,0,.162,.067,'#c6b17d');
      box(.658,.237,.002,.371,.451,.398,'#b77937');
      for(let i=-1;i<=1;i++)box(.86,.438+i*.069,0,.042,.025,.283,'#2c3443');
      return true;
    default: throw new Error(`no drawing for landmark ${m.kind}`);
  }
}
