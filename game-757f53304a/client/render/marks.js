/**
 * Landmarks: one of a kind, always in the same place, and each with a light of its own colour.
 *
 * They are how somebody learns a map. You should know where you came in before you have read
 * a word, and be able to say "by the bus" to a friend. Where they stand is in the map
 * definition, which also makes them solid; this only draws them, inside the same tiles.
 */

import { THREE, matrixAt } from './surface.js';
import { Clay } from './sculpt.js';

const TUBE = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), ROUND = new THREE.IcosahedronGeometry(0.5, 2), SPIKE = new THREE.ConeGeometry(0.5, 1, 5), WHEEL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14).rotateX(Math.PI / 2);
const DRUM = new THREE.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI / 2);
const SNOW = '#cfdae6';

/** What light each gives off: colour, reach, power, and how high the glow sits. */
export const MARK_LIGHT = {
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

export function landmark(b, m) {
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2, W = m.w, H = m.h;
  const box = (x, y, z, sx, sy, sz, c, ry = 0, s = 0.25) => b.box(cx + x, y, cy + z, sx, sy, sz, c, ry, s);
  const tube = (x, y, z, d, h, c, d2 = d) => b.add(TUBE, matrixAt(cx + x, y + h / 2, cy + z, d, h, d2), c, 0.25);
  const drum = (x, y, z, length, d, c) => b.add(DRUM, matrixAt(cx+x, y, cy+z, length, d, d), c, .25);
  const ball = (x, y, z, sx, sy, sz, c) => b.add(ROUND, matrixAt(cx + x, y, cy + z, sx, sy, sz), c, 0.35);
  const wheel = (x, z, d) => { b.add(WHEEL, matrixAt(cx + x, d / 2, cy + z, d, d, 0.24), '#191b1e', 0.2); b.add(WHEEL, matrixAt(cx + x, d / 2, cy + z, d * 0.45, d * 0.45, 0.27), '#6b727a'); };
  const rod = (a, c, t, col) => b.limb([cx + a[0], a[1], cy + a[2]], [cx + c[0], c[1], cy + c[2]], t, col);

  /** Something cast or beaten into shape, in the landmark's own space. */
  const cast = (step, make) => { const c = new Clay(step), at = (q) => [cx + q[0], q[1], cy + q[2]]; make({ ball: (x, y, z, ...r) => c.ball(cx + x, y, cy + z, ...r), slab: (x, y, z, ...r) => c.slab(cx + x, y, cy + z, ...r), tube: (A, B, ...r) => c.tube(at(A), at(B), ...r), ring: (x, y, z, ...r) => c.ring(cx + x, y, cy + z, ...r) }); c.into(b); };
  switch (m.kind) {
    case 'tram': { // Cream enamel over an oxblood skirt, roof vents and a folded pantograph.
      for(const x of [-2.6,-1.8,1.8,2.6])for(const z of [-1.18,1.18])wheel(x,z,.7);
      box(0,.48,0,7.9,.27,2.82,'#292931');
      box(0,1,0,7.72,.92,2.72,'#8b3932');
      box(0,1.97,0,7.63,1.1,2.66,'#243444');
      for(const z of [-1.36,1.36]){
        for(const x of [-3.74,-2.75,-1.65,-.55,.55,1.65,2.75,3.74])box(x,1.96,z,.12,1.12,.1,'#ded0aa');
        box(0,1.41,z,7.7,.12,.12,'#e9bf78');
        for(const x of [-3.21,3.21])box(x,1.5,z,.8,1.9,.12,'#644737');
      }
      for(const x of [-3.9,3.9])for(const z of [-.88,.88])box(x,1.14,z,.15,.3,.31,'#ffb34d');
      box(0,2.62,0,7.94,.24,2.94,SNOW);
      for(const x of [-2.6,2.6])box(x,2.82,0,1.2,.17,1.34,'#757e86');
      for(const z of [-.61,.61]){
        rod([1.1,2.76,z],[-.9,3.3,z],.07,'#212631');
        rod([-.9,3.3,z],[.45,3.85,z],.07,'#212631');
      }
      box(.45,3.85,0,.12,.12,2.1,'#494347');break;
    }
    case 'marquee': {
      tube(0,0,0,2.35,.91,'#672939');tube(0,.91,0,2.19,1.34,'#273543');
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        box(Math.cos(a)*1.12,1.6,Math.sin(a)*1.12,.12,1.41,.12,'#daa959');
      }
      tube(0,2.24,0,2.9,.4,'#a33241');tube(0,2.64,0,2.84,.09,SNOW);
      for(let i=0;i<20;i++)ball(Math.cos(i*Math.PI/10)*1.44,2.47,Math.sin(i*Math.PI/10)*1.44,.11,.12,.11,'#ffdd82');
      for(const x of [-.69,.69]){
        box(x,3.36,0,.98,1.32,.19,'#792636');
        for(const y of [2.92,3.3,3.68])box(x,y,.11,.68,.13,.1,'#ffac63');
      }break;
    }
    case 'anchor': {
      box(0,.26,0,3.94,.52,2.86,'#5c666c');
      box(0,.56,0,3.83,.12,2.76,SNOW);
      const c='#563a2b';
      rod([-1.15,.88,0],[1.21,2.76,0],.34,c);
      rod([.09,2.12,-1.28],[.09,2.12,1.28],.22,'#302e2b');
      for(const s of [-1,1]){
        rod([-1.15,.88,0],[-1.52,1.37,s*.96],.28,c);
        rod([-1.52,1.37,s*.96],[-.94,1.98,s*1.2],.32,c);
        box(-.93,1.91,1.2*s,.51,.46,.24,'#81452e');
      }
      b.add(new THREE.TorusGeometry(.35,.103,6,16),matrixAt(cx+1.31,2.87,cy,1,1,1),c);
      break;
    }
    case 'capstan': {
      tube(0,0,0,2.94,.33,'#263039');tube(0,.33,0,2.45,.19,'#a24523');
      for(let i=0;i<7;i++)tube(0,.53+.115*i,0,1.87,.096,i%2?'#84674a':'#c19965');
      tube(0,1.34,0,2.53,.22,'#c2622a');tube(0,1.56,0,1.65,.13,'#3d4f58');
      for(let i=0;i<8;i++)tube(.6*Math.cos(i*.785),1.69,.6*Math.sin(i*.785),.16,.1,'#dfca86');
      tube(0,1.69,0,.32,.47,'#e27931');break;
    }
    case 'sleigh': {
      for(const z of [-.76,.76]){
        box(-.18,.11,z,3.43,.17,.12,'#463331');
        rod([1.51,.12,z],[1.93,.56,z],.14,'#a3773f');
        for(const x of [-1,.75])box(x,.37,z,.18,.56,.18,'#703f29');
        for(let j=0;j<3;j++)box(-.2,.73+.19*j,z,3.22,.17,.17,'#903032');
      }
      box(-.2,.67,0,3.4,.19,1.65,'#693b2b');box(-1.8,1.1,0,.16,1,1.69,'#883632');
      for(const x of [-1.12,-.38,.36])for(const z of [-.35,.35])ball(x,1.1,z,.94,.83+.18*x,.82,z<0?'#a68c66':'#87735c');
      box(1.12,1.24,0,.63,.14,1.68,SNOW);break;
    }
    case 'score': {
      for(const x of [-2.38,2.38]){
        box(x,1.5,0,.28,3,.44,'#475b66');box(x,.24,0,1,.48,1.72,'#72808b');
      }
      box(0,2.56,0,5.85,2.44,.54,'#132533');box(0,3.85,0,5.98,.14,.8,SNOW);
      for(const [x,n] of [[-1.65,'01346'],[1.65,'25']]){
        for(const side of [-.3,.3])for(const digit of n){
          const j=+digit;
          box(x+[0,.43,.43,0,-.43,.43,0][j],3.4-[0,.41,.41,.82,1.23,1.23,1.64][j],side,j%3?.13:.89,j%3?.77:.13,.09,x<0?'#ff954e':'#92e2fc');
        }
      }
      for(const y of [2.33,2.91])box(0,y,0,.17,.17,.7,'#f5dab3');break;
    }
    case 'scope': {
      tube(0,0,0,4.9,.35,'#394753');tube(0,.35,0,3.94,.34,'#858f97');
      tube(0,.69,0,2.3,1.07,'#40484d');
      for(const z of [-1.22,1.22]){
        box(0,2,z,.82,1.94,.45,'#a3bac3');
        b.add(WHEEL,matrixAt(cx,2.72,cy+z,1.13,1.13,.72),'#c66934');
      }
      const part=(x,length,r,c)=>{
        const a=.48, m=matrixAt(cx+x*Math.cos(a),2.74+x*Math.sin(a),cy,length,r,r);
        m.premultiply(new THREE.Matrix4().makeRotationZ(a)).setPosition(cx+x*Math.cos(a),2.74+x*Math.sin(a),cy);
        b.add(DRUM,m,c);
      };
      part(0,4.2,1.83,'#c0c8cb');part(-1.87,.53,2.02,'#42515b');part(1.85,.58,2.04,'#364150');
      part(2.15,.08,1.8,'#38728e');part(0,.6,1.96,'#596875');break;
    }
    case 'beacon': {
      tube(0,0,0,2.7,.34,'#777f87');
      for(const x of [-1,1])for(const z of [-1,1])rod([x,.28,z],[0,3.6,0],.16,'#d55639');
      tube(0,2.62,0,2,.14,'#d1492f');tube(0,2.76,0,1.2,1.44,'#ff7945');
      for(const x of [-.48,.48])for(const z of [-.48,.48])box(x,3.47,z,.08,1.45,.08,'#303539');
      tube(0,4.19,0,1.74,.24,'#95382c');tube(0,4.43,0,1.54,.11,SNOW);break;
    }
    case 'rotor': {
      tube(0,0,0,4.95,.55,'#283b42');tube(0,.55,0,4.7,.2,'#c28134');
      tube(0,.75,0,4.43,.39,'#25303a');
      for(let i=0;i<18;i++){
        const a=i*Math.PI/9;
        box(1.49*Math.cos(a),1.52,1.49*Math.sin(a),1.36,.81,.21,i%2?'#607f86':'#3d6269',.32-a);
      }
      tube(0,1.12,0,1.6,1.27,'#bb6834');tube(0,2.39,0,1.19,.18,'#24343b');tube(0,2.57,0,.6,.17,'#84d7d2');break;
    }
    case 'muckcart': {
      for(const x of [-1.53,1.53])for(const z of [-.8,.8])wheel(x,z,.82);
      box(0,.58,0,4.64,.31,1.91,'#252c33');
      for(let i=0;i<4;i++)box(0,.83+.25*i,0,3.53+i*.42,.28,1.3+i*.2,'#976338');
      for(let j=0;j<8;j++)ball(-1.75+j*.49,1.7,Math.sin(j*8)*.38,1,.67,.94,j%2?'#434d58':'#25282d');
      for(const x of [-1.3,0,1.3])box(x,1.26,0,.15,1.1,1.98,'#505862');break;
    }
    case 'scanner': { // Closed inspection lane. Amber beacons at each end of the moving head.
      box(0,.22,0,4.96,.44,1.96,'#474f54');
      for(const x of [-2.17,2.17]) {
        box(x,1.7,0,.58,3,1.66,'#cc873a');
        for(const y of [.7,1.3,1.9]) box(x,y,0,.6,.24,1.69,'#2d3135');
        tube(x,3.45,0,.3,.38,'#ff9a39');
      }
      box(0,3.17,0,4.94,.58,1.77,'#355772');
      box(0,2.78,0,3.46,.22,.7,'#222f37');
      box(0,3.51,0,4.9,.1,1.7,SNOW);
      break;
    }
    case 'ambulance': {
      for(const x of [-1.5,1.52])for(const z of [-.84,.84])wheel(x,z,.61);
      box(0,.71,0,4.93,.69,1.76,'#dddac9');
      box(-.7,1.48,0,3.52,1.49,1.89,'#ede9d9');
      box(-.7,1.24,0,3.55,.24,1.94,'#944635');
      box(1.47,1.36,0,1.18,.84,1.71,'#233949');
      box(1.45,1.81,0,1.29,.13,1.82,SNOW);
      box(1.24,1.98,0,.31,.23,1.13,'#497d96');
      box(-.68,2.24,0,1.46,.05,.44,'#994131');
      box(-.68,2.25,0,.44,.06,1.46,'#994131');
      break;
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
    case 'bobbin': {
      for(const x of [-.98,.98]) {
        drum(x,.94,0,1.59,1.45,'#272f35');
        for(const k of [-1,1]) drum(x+.79*k,.94,0,.16,1.88,'#94724c');
        for(let i=-3;i<=3;i++)drum(x+i*.18,.94,0,.144,1.5,'#434852');
      }
      break;
    }
    case 'gondola': {
      box(0,.72,0,3.86,1.24,2.79,'#90362e');box(0,1.62,0,3.75,.94,2.69,'#243c4b');
      for(const x of [-1.79,-.6,.6,1.79])box(x,1.64,0,.12,1.03,2.74,'#ad5341');
      box(0,2.2,0,3.95,.25,2.91,SNOW);
      rod([-1,2.29,0],[0,3.2,0],.16,'#414a51');
      rod([1,2.29,0],[0,3.2,0],.16,'#414a51');
      drum(0,3.22,0,1.21,.31,'#283139');
      break;
    }
    case 'kiln': {
      box(0,.91,0,2.94,1.82,1.92,'#754837');
      for(const y of [.5,1,1.5])box(0,y,0,2.96,.055,1.95,'#442f2c');
      box(0,.7,.96,1.3,1.17,.05,'#201b1d');
      for(let i=-2;i<=2;i++)box(i*.2,.54,.99,.09,.54,.02,'#e58842');
      tube(-.62,1.82,0,.6,1.81,'#414143');tube(-.62,3.54,0,.84,.17,'#282a2d');
      break;
    }
    case 'radome': {
      tube(0,0,0,3.82,1.29,'#465666');tube(0,1.04,0,3.9,.29,'#b37a41');
      ball(0,1.62,0,3.94,3.94,3.94,'#d3dae2');
      tube(0,3.49,0,.22,.37,'#c95139');
      break;
    }
    case 'windmill': {
      tube(0,0,0,2.82,.51,'#464e57');tube(0,.45,0,.32,3.41,SNOW);
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3;
        rod([0,3.65,.3],[1.44*Math.cos(a),3.65+1.44*Math.sin(a),.3],.19,SNOW);
      }
      ball(0,3.65,.3,.49,.49,.49,'#c06a43');
      break;
    }
    case 'fan': {
      box(0,1.48,0,1.76,2.96,2.98,'#334249');
      drum(0,1.48,0,1.9,2.8,'#161d24');
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        rod([.96,1.48,0],[.96,1.48+1.23*Math.cos(a),1.23*Math.sin(a)],.19,'#7a8786');
      }
      drum(0,1.48,0,1.98,.63,'#ad6f38');
      for(const x of [-.54,0,.54])box(x,2.97,0,.26,.09,2.61,'#667479');
      break;
    }
    case 'liftcage': {
      for(const y of [.19,2.94])box(0,y,0,2.94,.36,2.94,'#906436');
      for(const x of [-1.36,1.36]) for(let z=-1.32;z<1.4;z+=.44)box(x,1.48,z,.15,2.74,.12,'#697074');
      for(const z of [-1.36,1.36]) for(const x of [-1,1])rod([x,.28,z],[-x,2.82,z],.14,'#765232');
      drum(0,3.37,0,1.87,.58,'#3f484e');
      break;
    }

    case 'shunter': { // Engine 217, blue cab and a long black boiler
      for (const x of [-2,-1,0,1,2]) for (const z of [-.76,.76]) wheel(x,z,.74);
      box(0,.5,0,5.8,.25,1.88,'#973729');
      box(-1.86,.75,0,1.72,1.62,1.76,'#235276');
      box(-1.86,1.5,0,1.75,.58,1.8,'#122639');
      for (const x of [-2.58,-1.91,-1.12]) box(x,1.45,0,.1,.68,1.86,'#436780');
      box(-1.86,2.38,0,1.98,.14,1.94,SNOW);
      drum(.735,1.35,0,3.73,1.22,'#303942');
      for (const x of [-.65,.3,1.25,2.25]) drum(x,1.35,0,.085,1.28,'#c39856');
      tube(1.78,1.78,0,.42,.66,'#242b34'); tube(1.78,2.37,0,.62,.14,'#373d43');
      ball(2.59,1.45,0,.29,.42,.42,'#ffd585');
      for (const z of [-.92,.92]) box(.25,.34,z,4.36,.1,.06,'#b1bdcb');
      break;
    }
    case 'flatbed': // A green freight hauler with strapped timber
      for (const x of [-1.58,1.05,1.83]) for (const z of [-.8,.8]) wheel(x,z,.68);
      box(0,.43,0,4.87,.27,1.78,'#37404a');
      box(-1.63,.64,0,1.48,1.17,1.76,'#317061');
      box(-1.75,1.13,0,1.3,.48,1.79,'#142c37'); box(-1.58,1.82,0,1.45,.1,1.77,SNOW);
      for (const z of [-.6,.6]) box(-2.4,.72,z,.06,.17,.3,'#fff0b7');
      for (const z of [-.6,-.2,.2,.6]) for (const y of [.92,1.3]) {
        drum(.785,y,z,3.07,.38,'#724d35');
        drum(2.335,y,z,.03,.32,'#daa973');
      }
      for (const x of [-.22,1.71]) box(x,.71,0,.11,.81,1.64,'#ec9d32');
      break;
    case 'punchclock':
      box(0,0,0,1.72,.38,1.22,'#717982');
      box(0,.36,0,1.34,1.68,.82,'#27494b');
      for (const z of [-.42,.42]) {
        b.add(WHEEL,matrixAt(cx,1.52,cy+z,.93,.93,.08),'#fff2c6');
        const front = z * 1.12;
        rod([0,1.52,front],[.27,1.65,front],.055,'#1e272b');
        rod([0,1.52,front],[-.15,1.86,front],.05,'#1e272b');
        box(0,.68,z,.58,.12,.09,'#151921');
      }
      box(0,2.05,0,1.68,.13,1.31,SNOW); tube(0,2.18,0,.26,.2,'#fc823b'); break;
    case 'fuelrack':
      box(0,0,0,1.93,.23,1.81,'#474e56');
      for (const x of [-.44,.44]) {
        tube(x,.23,0,.78,.82,'#208087');
        for (const y of [.32,.89]) tube(x,y,0,.81,.075,'#343b41');
        tube(x,1.04,0,.75,.08,SNOW); tube(x,1.1,.21,.17,.1,'#b14328');
      }
      rod([-.46,.62,.6],[.46,.62,.6],.14,'#bd7634'); break;
    case 'medevac': // White and red air ambulance with skids
      for (const z of [-.61,.61]) {
        rod([-2.06,.1,z],[.69,.1,z],.095,'#27303a');
        for (const x of [-1.45,.24]) rod([x,.12,z],[x,.68,z*.7],.083,'#6c767f');
      }
      ball(-.7,.94,0,3.2,1.57,1.84,'#e6e4dc');
      ball(-1.64,1.13,0,1.38,1.14,1.52,'#284452');
      rod([.26,1,0],[2.22,1.39,0],.32,'#bf4037');
      box(2.1,1.22,0,.39,.92,.14,'#f3e6cf');
      for (const z of [-.86,.86]) {
        box(-.49,.93,z,.8,.19,.11,'#db4235'); box(-.49,.63,z,.18,.8,.11,'#db4235');
      }
      tube(-.54,1.6,0,.2,.52,'#364454');
      box(-.54,2.11,0,3.76,.08,.16,'#384450',.29);
      box(-.54,2.19,0,3.76,.08,.16,'#384450',-.29); break;
    case 'auger':
      for (const x of [-.65,.96]) for (const z of [-.79,.79]) wheel(x,z,1.03);
      box(.18,.51,0,2.81,.74,1.49,'#e3a030');
      box(.58,1.24,0,1.46,.85,1.4,'#243f51');
      box(.58,2.09,0,1.58,.1,1.51,SNOW); tube(.9,2.19,0,.22,.17,'#ff8033');
      box(-1.36,.16,0,.15,1.06,1.97,'#a63b28');
      for (const z of [-.69,-.23,.23,.69]) b.add(WHEEL,matrixAt(cx-1.6,.61,cy+z,.78,.78,.28),'#505a62');
      tube(-.65,1.25,0,.41,.75,'#c7502b'); box(-.65,1.96,.21,.47,.28,.88,'#ef8d30'); break;
    case 'belfry':
      box(0,0,0,1.64,.52,1.64,'#758294');
      for (const x of [-.62,.62]) for (const z of [-.62,.62]) box(x,.52,z,.2,1.44,.2,'#643c32');
      ball(0,1.36,0,.82,.97,.82,'#bb9346'); tube(0,.82,0,1.04,.22,'#dcac52');
      box(0,1.92,0,1.89,.15,1.89,'#693c33');
      b.add(SPIKE,matrixAt(cx,2.67,cy,2,1.31,2),SNOW); tube(0,3.18,0,.085,.48,'#b69c66'); break;
    case 'kiosk':
      box(0,0,0,1.72,1.18,1.57,'#a93629'); box(0,1.18,0,1.68,.81,1.53,'#203a45');
      for (const x of [-.78,.78]) box(x,1.14,0,.13,.92,1.6,'#d15d38');
      box(0,1.03,.85,1.86,.09,.27,'#35393c');
      box(0,1.96,0,1.93,.25,1.92,'#eab34d'); box(0,2.21,0,1.91,.1,1.9,SNOW);
      box(0,1.99,.97,1.53,.13,.04,'#ffdf92'); break;
    case 'lorry':
      for (const x of [-W / 2 + 0.6, 0.5, 1.4]) for (const z of [-0.8, 0.8]) wheel(x, z, 0.66);
      box(-W / 2 + 0.65, 0.35, 0, 1.2, 1.35, 1.8, '#d8a52c'); box(-W / 2 + 0.05, 0.95, 0, 0.08, 0.5, 1.5, '#1c2a33', 0, 0); box(-W / 2 + 0.04, 0.45, 0, 0.1, 0.14, 1.3, '#fff0c0', 0, 0);
      box(0.65, 0.45, 0, W - 1.45, 1.25, 1.88, '#b8433a'); for (let k = 0; k < 6; k++) box(-0.75 + k * 0.58, 0.45, 0, 0.07, 1.27, 1.94, '#8e322c', 0, 0);
      box(0.65, 1.7, 0, W - 1.5, 0.1, 1.8, SNOW); box(-W / 2 + 0.7, 1.7, 0, 1, 0.08, 1.6, SNOW); break;
    case 'bus':
      for (const x of [-2, 2]) for (const z of [-0.8, 0.8]) wheel(x, z, 0.6);
      box(0, 0.3, 0, W - 0.2, 0.7, 1.86, '#6e4a3a'); for (let k = 0; k < 7; k++) for (const z of [-0.88, 0.88]) box(-W / 2 + 0.25 + k * (W - 0.5) / 6, 1, z, 0.12, 0.7, 0.08, '#3d2c26', 0, 0);
      box(-0.9, 1.7, 0, W - 2.4, 0.08, 1.84, '#7d5442', 0.03); box(2.2, 1.55, 0.1, 1.2, 0.07, 1.6, '#5d4136', 0.2);
      for (let k = 0; k < 5; k++) box(-2 + k * 0.95, 0.9, k % 2 ? 0.4 : -0.4, 0.42, 0.42, 0.6, '#17120f'); 
      for (const [x, z, h] of [[1.1, 0, 0.9], [1.5, 0.3, 0.6], [0.7, -0.3, 0.7]]) { b.add(SPIKE, matrixAt(cx + x, 1 + h / 2, cy + z, 0.42, h, 0.42), '#ff8a2a'); b.add(SPIKE, matrixAt(cx + x, 1 + h / 3, cy + z, 0.24, h * 0.7, 0.24), '#ffe08a'); } break;
    case 'shrine':
      box(0, 0, 0, 0.9, 0.5, 0.8, '#8d939b'); box(0, 0.5, -0.12, 0.66, 0.9, 0.5, '#a83a32'); box(0, 0.62, 0.14, 0.42, 0.56, 0.05, '#ffcf6a', 0, 0);
      rod([-0.55, 1.35, -0.1], [0, 1.75, -0.1], 0.12, '#5c2a22'); rod([0.55, 1.35, -0.1], [0, 1.75, -0.1], 0.12, '#5c2a22'); box(0, 1.36, -0.12, 0.8, 0.1, 0.62, '#5c2a22');
      for (const x of [-0.3, -0.12, 0.1, 0.3]) { tube(x, 0.5, 0.28, 0.07, 0.12, '#f4ead0'); ball(x, 0.66, 0.28, 0.06, 0.1, 0.06, '#ffd070'); } break;
    case 'watertower':
      for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) rod([x, 0, z], [x * 0.75, 1.5, z * 0.75], 0.12, '#6d7783'); rod([-0.75, 0.2, 0.75], [0.6, 1.4, 0.6], 0.06, '#6d7783'); rod([0.75, 0.2, 0.75], [-0.6, 1.4, 0.6], 0.06, '#6d7783');
      tube(0, 1.45, 0, 1.75, 1.15, '#805847');
      for (const h of [1.44, 1.66, 2.34, 2.57]) tube(0,h,0,1.81,.07,'#363e45');
      for (let i=0; i<22; i++) {
        const a = i * Math.PI / 11;
        tube(.874*Math.cos(a),1.51,.874*Math.sin(a),.026,1.04, i%3 ? '#613a2a' : '#9c7355');
      }
      ball(0,2.63,0,1.93,.48,1.93,SNOW);
      for (const x of [.44,.78]) tube(x,0,.77,.046,2.82,'#b38b45');
      for (let y=.22;y<2.8;y+=.24) box(.61,y,.77,.36,.03,.05,'#bb995b');
      box(-.55,2.43,.87,.74,.09,.23,'#292c30'); box(-.55,2.32,.87,.6,.11,.2,'#ffd487');
      break;
    case 'helicopter':
      cast(0.045, (c) => {
        const A = '#5c6d4a', D = '#46543a', K = '#1d3440';
        c.ball(-1.15, 0.8, 0, 1.12, 0.66, 0.72, A, { k: 0.12 }); c.slab(-0.7, 0.72, 0, 1.2, 1, 1.3, 0.24, A, { k: 0.2 }); c.ball(-1.72, 0.92, 0, 0.6, 0.5, 0.6, K, { k: 0.015 }); c.tube([-2.28, 0.9, 0], [-1.2, 1.42, 0], 0.05, 0.05, A, { k: 0.02 });
        c.tube([-0.4, 1, 0], [W / 2 - 0.2, 1.08, 0.1], 0.3, 0.1, A, { k: 0.2 }); c.slab(-0.85, 1.36, 0, 1.1, 0.34, 0.66, 0.13, D, { k: 0.1 }); c.slab(W / 2 - 0.3, 1.35, 0.1, 0.36, 0.95, 0.09, 0.04, '#d2542f', { k: 0.03 }); c.slab(W / 2 - 0.55, 1.08, 0.1, 0.26, 0.06, 0.9, 0.025, D, { k: 0.03 });
        c.slab(-0.72, 0.78, 0.66, 0.7, 0.72, 0.08, 0.03, D, { k: 0.01 }); c.slab(-0.72, 0.92, 0.7, 0.44, 0.3, 0.06, 0.03, K, { k: 0.01 });
      });
      for (const z of [-0.6, 0.6]) { rod([-2.2, 0.08, z], [-0.2, 0.08, z], 0.09, '#23282d'); for (const x of [-1.7, -0.6]) rod([x, 0.08, z], [x, 0.45, z * 0.75], 0.07, '#23282d'); } tube(-1.1, 1.4, 0, 0.18, 0.3, '#23282d');
      rod([-1.1, 1.68, 0], [1.5, 1.6, 0.7], 0.1, '#2a2f35'); rod([-1.1, 1.68, 0], [-2.4, 1.2, -0.8], 0.1, '#2a2f35'); rod([-1.1, 1.68, 0], [-1.6, 1.62, 0.95], 0.1, '#2a2f35'); box(-1.2, 1.36, 0, 1.2, 0.08, 0.8, SNOW); break;
    case 'statue':
      box(0, 0, 0, 1.8, 0.35, 1.8, '#8f959d'); box(0, 0.35, 0, 1.2, 0.6, 1.2, '#a3a9b0'); box(0, 0.55, 0.61, 0.7, 0.2, 0.02, '#c9a24a', 0, 0);
      cast(0.035, (c) => {                              // a bird of prey about to go, in weathered bronze
        const A = '#7f8a76', B = '#93a08a', G = '#c9a24a';
        c.ball(0, 1.42, 0, 0.27, 0.46, 0.25, A, { k: 0.08 }); c.ball(0, 1.62, 0.09, 0.23, 0.25, 0.2, B, { k: 0.1 }); c.tube([0, 1.8, 0.06], [0, 2.02, 0.14], 0.15, 0.12, B, { k: 0.08 }); c.ball(0, 2.06, 0.17, 0.14, 0.13, 0.16, B, { k: 0.06 });
        c.tube([0, 2.05, 0.29], [0, 2.02, 0.41], 0.06, 0.035, G, { k: 0.02 }); c.tube([0, 2.02, 0.41], [0, 1.93, 0.43], 0.035, 0.012, G, { k: 0.02 });
        for (const s of [-1, 1]) {
          c.tube([s * 0.18, 1.68, 0], [s * 0.6, 2.06, -0.08], 0.12, 0.09, A, { k: 0.08 }); c.tube([s * 0.6, 2.06, -0.08], [s * 0.98, 2.2, -0.12], 0.09, 0.05, A, { k: 0.05 });
          for (let i = 0; i < 9; i++) { const t = i / 8, x = 0.22 + t * 0.72, y = 1.74 + Math.min(1, t * 1.35) * 0.42, l = 0.55 - Math.abs(t - 0.45) * 0.22; c.tube([s * x, y, -0.06], [s * (x + 0.02 + t * 0.34), y - l * (1 - t * 0.45), -0.12 - t * 0.06], 0.06, 0.034, i % 2 ? A : B, { k: 0.012 }); }
          c.tube([s * 0.1, 1.12, 0.03], [s * 0.13, 0.98, 0.08], 0.08, 0.05, B, { k: 0.04 }); for (const q of [-0.07, 0, 0.07]) c.tube([s * 0.13 + q * 0.4, 0.98, 0.08], [s * 0.13 + q, 0.96, 0.24], 0.032, 0.02, G, { k: 0.015 });
        }
        for (let i = -2; i <= 2; i++) c.tube([i * 0.05, 1.15, -0.16], [i * 0.11, 0.98, -0.46], 0.055, 0.04, i % 2 ? B : A, { k: 0.015 });
      }); ball(0, 0.97, 0, 1, 0.12, 0.9, SNOW); break;
    case 'coach':                                       // on its side, wheels in the air
      box(0, 0, 0.05, W - 0.2, 1.5, 1.7, '#2f7f86'); box(0, 0.5, 0.92, W - 0.3, 0.34, 0.03, '#f0e6c8', 0, 0); for (let k = 0; k < 6; k++) box(-W / 2 + 0.7 + k * 0.92, 1.5, 0.15, 0.7, 0.03, 0.75, '#152830', 0, 0);
      box(-1.4, 1.52, -0.35, 2.4, 0.1, 0.5, SNOW); for (const x of [-1.8, 1.9]) for (const y of [0.42, 1.2]) b.add(WHEEL, matrixAt(cx + x, y, cy - 0.88, 0.6, 0.6, 0.2), '#17191c'); box(-W / 2 + 0.06, 0.3, 0.05, 0.06, 0.9, 1.3, '#ffe2a0', 0, 0); break;
    case 'dish': {
        tube(0,0,0,1.8,.32,'#696f78');
        for (const x of [-.56,.56]) for (const z of [-.56,.56]) {
          rod([x,.32,z],[x*.55,3.15,z*.55],.096,'#8a4034');
          rod([x,.32,z],[-x*.55,3.15,z*.55],.055,'#bcb5a6');
        }
        tube(0,2.95,0,.72,.52,'#29343c');
        // Reflector and feed on the old weather station.
        const point=(i,r)=>{const a=i*Math.PI/10;return [Math.cos(a)*r,3.25+.39*r*r-.28*r*Math.sin(a),r*Math.sin(a)];};
        for(let i=0;i<20;i++){
          rod(point(i,1),point(i+1,1),.08,'#d9dfe4');
          rod(point(i,0),point(i,1),.145,i%2?'#526275':'#8191a4');
          if(i%5===0)rod(point(i,1),[0,4.24,.26],.04,'#cc9b69');
        }
        ball(0,4.25,.26,.24,.22,.24,'#ff6233');
        break;
      }
    case 'pylon':
      box(0, 0, 0, 1.5, 0.3, 1.5, '#7f868e'); tube(0, 0.3, 0, 0.36, 2.6, '#c23b32'); for (const y of [0.8, 1.6, 2.4]) tube(0, y, 0, 0.38, 0.3, '#ece8df'); box(0, 2.85, 0, 1.9, 0.16, 0.24, '#59626d');
      for (const x of [-0.85, 0.85]) b.add(WHEEL, matrixAt(cx + x, 2.8, cy, 0.4, 0.4, 0.14), '#22262b'); rod([0.85, 2.7, 0], [0.75, 1, 0.45], 0.05, '#454c54'); box(0.72, 0.75, 0.45, 0.45, 0.08, 0.8, '#e0a52c'); box(0.52, 0.8, 0.45, 0.07, 0.45, 0.8, '#e0a52c'); break;
    case 'stand':
      for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) rod([x, 0, z], [x * 0.85, 1.35, z * 0.85], 0.13, '#5a4129'); for (let k = 0; k < 5; k++) box(-0.1, 0.15 + k * 0.25, 0.78, 0.5, 0.05, 0.06, '#7a5a3a', 0, 0);
      box(0, 1.3, 0, 1.6, 0.1, 1.6, '#7a5a3a'); box(0, 1.4, -0.72, 1.6, 0.7, 0.08, '#8a6a42'); for (const x of [-0.76, 0.76]) box(x, 1.4, 0, 0.08, 0.55, 1.5, '#8a6a42'); box(0, 2.25, -0.3, 1.8, 0.1, 1.1, '#4a5f3a'); box(0, 2.34, -0.3, 1.7, 0.07, 1, SNOW); break;
    case 'bell':
      for (const x of [-W / 2 + 0.15, W / 2 - 0.15]) { box(x, 0, 0, 0.2, 2, 0.24, '#6a4a2c'); box(x, 0, 0, 0.36, 0.25, 0.8, '#8d939b'); } box(0, 1.95, 0, W, 0.18, 0.3, '#6a4a2c'); box(0, 2.12, 0, W + 0.1, 0.08, 0.5, SNOW);
      tube(0, 1.75, 0, 0.14, 0.22, '#3a3f45'); ball(0, 1.45, 0, 0.75, 0.75, 0.7, '#d2a03a'); tube(0, 1.02, 0, 0.92, 0.2, '#e0b04a'); break;
    case 'fountain':
      tube(0, 0, 0, W - 0.1, 0.45, '#9aa2ab'); tube(0, 0.42, 0, W - 0.5, 0.06, '#8fd0ee'); tube(0, 0.4, 0, 0.5, 0.8, '#aab1b9'); tube(0, 1.15, 0, 1.3, 0.14, '#9aa2ab');
      for (let k = 0; k < 11; k++) { const a = k * 0.571, h = 0.45 + (k * 37 % 10) / 18; b.add(SPIKE, matrixAt(cx + Math.cos(a) * 0.6, 1.2 - h / 2, cy + Math.sin(a) * 0.6, 0.16, -h, 0.16), '#c4ecff'); } b.add(SPIKE, matrixAt(cx, 1.75, cy, 0.4, 1, 0.4), '#a8e2ff', 0.2); break;
    case 'groomer':
      for (const z of [-0.75, 0.75]) { box(0, 0, z, W - 0.3, 0.55, 0.42, '#1d2024'); for (let k = 0; k < 5; k++) box(-W / 2 + 0.5 + k * 0.5, 0.05, z, 0.1, 0.54, 0.46, '#4a5058', 0, 0); }
      box(0.1, 0.4, 0, W - 0.7, 0.55, 1.2, '#d4472f'); box(-0.3, 0.95, 0, 1, 0.7, 1.1, '#243c48'); box(-0.3, 1.62, 0, 1.1, 0.1, 1.2, '#d4472f'); box(-W / 2 + 0.1, 0.1, 0, 0.14, 0.75, 1.9, '#e0a52c', 0.06); break;
    case 'loco':
      for (const x of [-1.7, -0.7, 0.4, 1.5]) for (const z of [-0.8, 0.8]) wheel(x, z, 0.52);
      box(0, 0.35, 0, W - 0.2, 0.3, 1.8, '#23272c'); box(0.5, 0.65, 0, W - 1.5, 0.75, 1.2, '#c78a2a'); box(-W / 2 + 0.85, 0.65, 0, 1.3, 1.2, 1.7, '#c78a2a'); box(-W / 2 + 0.85, 1.2, 0, 1.34, 0.38, 1.4, '#16232b', 0, 0); box(-W / 2 + 0.85, 1.82, 0, 1.45, 0.08, 1.8, '#8a5f1d');
      for (let k = 0; k < 5; k++) box(-0.4 + k * 0.5, 0.75, 0.61, 0.3, 0.45, 0.03, '#2b2f35', 0, 0); for (const z of [-0.5, 0.5]) ball(W / 2 - 0.12, 0.75, z, 0.2, 0.3, 0.3, '#fff2cc'); for (let k = 0; k < 6; k++) box(W / 2 - 0.12, 0.36, -0.75 + k * 0.3, 0.06, 0.26, 0.15, k % 2 ? '#e8c23a' : '#1c1f23', 0, 0); break;
    case 'borer':
      box(0.6, 0.1, 0, W - 1.4, 1.1, 1.5, '#d08a24'); box(0.9, 1.2, 0, 1, 0.45, 1, '#2c333a'); for (const z of [-0.85, 0.85]) box(0.6, 0, z, W - 1.3, 0.45, 0.25, '#1c1f23');
      for (const [x, d] of [[-0.75, 1.75], [-1.05, 1.4], [-1.35, 1], [-1.65, 0.55]]) b.add(TUBE, new THREE.Matrix4().makeTranslation(cx + x, 0.9, cy).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(d, 0.3, d)), '#8b949e', 0.3);
      for (let k = 0; k < 10; k++) { const a = k * 0.628; b.add(SPIKE, matrixAt(cx - 1.0 - (k % 3) * 0.25, 0.9 + Math.sin(a) * (0.75 - (k % 3) * 0.2), cy + Math.cos(a) * (0.75 - (k % 3) * 0.2), 0.16, 0.26, 0.16, a), '#d9dee3'); } break;
    case 'icefall':
      for (let k = 0; k < 13; k++) { const a = k * 2.4, d = 0.12 + (k / 13) * 0.75, h = 2.3 - d * 1.7 + (k % 3) * 0.2; b.add(SPIKE, matrixAt(cx + Math.cos(a) * d, h / 2, cy + Math.sin(a) * d, 0.55, h, 0.5, a), ['#7fd0f5', '#b9ebff', '#5cb4e4'][k % 3], 0.45); } break;
    case 'valve':
      box(0, 0, 0, W - 0.1, 0.25, H - 0.1, '#4a5058'); tube(0, 0.25, 0, 0.9, 0.9, '#7a4a86'); tube(0, 0.6, 0, 1.15, 0.14, '#5b3566'); tube(0, 1.15, 0, 0.16, 0.4, '#a9b0b8');
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, e = a + Math.PI / 6; rod([Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], [Math.cos(e) * 0.72, 1.5, Math.sin(e) * 0.72], 0.12, '#d8434f'); if (k % 3 === 0) rod([0, 1.5, 0], [Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], 0.08, '#d8434f'); }
      for (const z of [-0.7, 0.7]) rod([-0.9, 0.4, z], [0.9, 0.4, z], 0.26, '#565d66'); break;
    case 'clock':
      tube(0, 0, 0, 0.7, 0.2, '#30363d'); tube(0, 0.2, 0, 0.18, 1.35, '#30363d'); box(0, 1.5, 0, 0.8, 0.8, 0.34, '#22272d'); for (const z of [-0.18, 0.18]) { b.add(WHEEL, matrixAt(cx, 1.9, cy + z, 0.66, 0.66, 0.03), '#fff6dc'); } box(0, 1.9, 0.205, 0.04, 0.25, 0.02, '#14171a', 0, 0); box(0.08, 1.88, 0.205, 0.18, 0.04, 0.02, '#14171a', 0, 0); break;
    default: throw new Error(`no drawing for landmark ${m.kind}`);
  }
}
