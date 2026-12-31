import {mill} from './surveyFittings.js';

export const emberFittings={
  'mod-fan':platformFlood,'mod-ridge':ridgePalm,'mod-hook':dockHook,
  'mod-rose':rosePointer,'mod-ember':emberVent
};
const ink=0x11171a, black=0x252a2c, iron=0x39454b, steel=0x69747a;
const satin=0x9a9f98,bronze=0xb78b53,olive=0x646948;

// Tern. The angled strut still meets the hinge on the shortest folding host.
export function ternStock(t,x){
  const {box,studio,panel,stud,tube}=t, joint=x-8;
  panel([[-1,-40],[-.1,.71],[4.37,4],[8.1,4],[12,-5],[11,-42],[6,-45],[2,-45]],24,black,0,false,'rubber');
  panel([[7,3],[13,1],[19,-4],[18,-34],[13,-41],[9,-42]],21,olive);
  tube(13,-4.4,joint-10,5.64,iron);
  tube(16,-4.4,.46*x,7.14,olive,0,'polymer');
  tube(13,-4.4,5.5,7.81,steel);
  tube(14+.46*x,-4.4,4.68,7.45,black);
  panel([[12,-29],[joint-2,-8],[joint+3,-14],[12,-37]],9.42,steel);
  panel([[14,-31],[joint-2,-9.4],[joint,-11.8],[14,-34]],10.1,iron);
  panel([[joint-3,1.6],[x+5,1.6],[x+8,-2],[x+8,-17],[x+4,-22],[joint-2,-22],[joint-5,-17]],23,black);
  box(joint,-16,11,13,26.6,olive);
  stud(joint+4,-7.8,15,4.7,steel);stud(joint+4,-7.8,15,2.78,ink);
  box(joint+2,-8.35,4,1.1,30,bronze);
  for(const y of [-5,-33])stud(11,y,12.41,2.77,steel);
  if(studio){
    for(let i=0;i<7;i++)box(-.16,-38+i*5.6,3.61,2.6,24.75,iron);
    for(let i=0;i<4;i++)tube(22+i*3.23,-4.4,1.23,7.3,0x494e39);
    box(joint-1,-19.5,13,2,24.28,steel);
    stud(joint+3,-18.53,13.4,1.63,bronze);
  }
}

// Platform Flood. A deeply recessed warm reflector behind a scalloped hood.
function platformFlood(t){
  const {turn}=mill(t);
  turn([[-1.3,6],[.7,11.74,steel],[2.82,12.6,iron],[11.42,12.6,black,'rubber'],
    [12.71,12.9,bronze],[14.3,12.9,black],[20.43,19.53,0x8c714d],
    [21.51,19.69,iron],[22.81,21.1,steel],[25.6,21.1,iron],[26.32,20,black],
    [27.3,20,ink],[28.41,20.8,bronze],[31.56,20.8,black],[32.73,19.32,steel],
    [32.73,17.78,iron],[31.53,17.32,black],[30.64,17.17,satin],
    [29.44,15.39,0xd9c6a0]],{lenses:{1:[0xffe7aa,15.39]}});
  t.box(1,-8.46,10.8,16.92,22.34,iron);
  t.stud(6.35,-1,13.41,4.78,ink);t.stud(6.35,-1,13.87,3.13,bronze);
  for(let i=0;i<3;i++)t.box(2.67+3.02*i,8.33,1.25,2.84,16.3,steel);
  if(t.studio)for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    t.tube(22.84,19.61*Math.sin(a),2.5,1.19,black,19.61*Math.cos(a));
  }
}

// Ridge. Ribbed elastomer centre under the cast aluminium rail shoe.
function ridgePalm(t){
  const {box,panel,stud}=t;
  const blue=0x395261;
  panel([[-3,.6],[-1,3],[28,3],[30,.6],[29,-7],[26,-10],[.2,-10],[-3,-6]],23.8,iron);
  panel([[1,-8],[26,-7],[24,-15],[18,-22],[16,-31],[17,-39],[22,-45],[18,-49],[0,-48],[-2,-43],[3,-25],[4,-16]],20.1,blue,0,false,'rubber');
  panel([[2,-12],[22,-12],[16,-23],[13,-37],[14,-43],[1,-43],[6,-20]],21.63,black,0,false,'check');
  for(let i=0;i<5;i++){
    const u=5.1-i*.8,v=-16-i*5.34,w=18.2-i*1.18;
    panel([[u,v],[w,v+2],[w-.41,v-.45],[u-.4,v-2.2]],22.53,iron);
  }
  panel([[-2,-42],[16.7,-41],[22,-45],[18,-49],[0,-48],[-2,-46]],22.82,iron);
  box(-2,-5,31,2.21,24.56,steel);
  for(const x of [3.91,23.21]){
    stud(x,-3,12.93,3.71,black);stud(x,-3,13.4,2.67,satin);
    box(x-1.84,-3.43,3.68,.86,26.8,ink);
  }
}

// Dock. Open hook with a polished leading edge and rail-length cutback.
function dockHook(t){
  const {box,panel,stud}=t;
  panel([[-7,-2],[-4,3],[36,3],[39,.13],[39,-5],[32,-9],[-3,-9]],22.6,black);
  // Split the hook at its bends. Each panel stays convex, so the
  // renderer cannot fan a face through the empty space inside the hook.
  const bronzeEdge=0x906537;
  panel([[12,-6],[36,-6],[27,-15],[16,-15]],16.45,bronzeEdge);
  panel([[16,-15],[27,-15],[15,-31],[9,-27]],16.45,bronzeEdge);
  panel([[9,-27],[15,-31],[9,-35],[-1,-35],[0,-28]],16.45,bronzeEdge);
  panel([[-7,-30],[-7,-24],[-4,-23],[1,-29],[-1,-35]],16.45,bronzeEdge);
  panel([[17,-8],[31,-8],[25,-15],[18,-15]],17.24,bronze);
  panel([[18,-15],[25,-15],[14,-30],[10,-28]],17.24,bronze);
  panel([[10,-28],[14,-30],[8,-33],[1,-33],[1,-29]],17.24,bronze);
  panel([[-7,-27],[-5,-23],[-3,-23],[1,-28],[-1,-31]],17.84,steel);
  panel([[-1,-31],[1,-28],[8,-27],[7,-31]],17.84,steel);
  box(-5,-3.72,42,1.72,24.51,iron);
  for(const x of [.5,31]){stud(x,-2.5,12.9,3.87,steel);stud(x,-2.5,13.4,2.24,ink)}
  for(let i=0;i<4;i++)box(9+i*3.74,-6.2,1.86,4.42,25.1,iron);
  stud(20,-12.86,9.62,2.58,black);stud(20,-12.86,9.9,1.48,satin);
}

// Rose. A low burgundy sidecar with a pocketed emitter and rubber rocker.
function rosePointer(t){
  const {turn}=mill(t);
  const wine=0x783843;
  t.panel([[0,-5],[3,-9],[25,-9],[31,-5],[31,5],[25,10],[4,10],[0,6]],21.8,iron);
  t.panel([[1,-2],[7,-7],[20,-7],[27,-3],[26,5],[22,8],[4,8]],23.3,wine);
  t.box(4,9.6,19,3.4,13.7,black);
  for(let i=0;i<5;i++)t.box(6+3.45*i,10.71,1.52,1.88,15.23,steel);
  t.stud(9,-.4,12.74,5.14,ink);t.stud(9,-.4,13,3.94,0xb35861);
  t.stud(21,2.6,12.21,1.66,satin);
  turn([[24,7],[27,8.87,steel],[33,8.87,black],[34,8.41,wine],[35.41,8.41,ink],
    [36.38,8.8,steel],[38.46,8.78,iron],[39.73,7.68,wine],[39.73,6.78,bronze],
    [38.31,6.48,black]],{lenses:{1:[0xff658a,6.48]}});
  if(t.studio)for(const x of [28.4,30.1,31.8])t.tube(x,0,.72,9,steel);
}

// Ember. Three freestanding twisted vanes around a visibly hollow core.
function emberVent(t){
  const {turn}=mill(t), copper=0xb16a48, oxide=0x6e4537;
  turn([[-.12,6.45],[.82,10.49,steel],[2.23,11.13,iron],[7.17,11.13,black],
    [8.34,12,satin],[11.37,12,oxide],[12.77,11.14,copper],[13.73,10.86,iron],
    [13.73,6.21,black],[11.83,6.21,ink]]);
  const face=(a,b,c,d,color)=>t.faces.push({pts:[a,b,c,d],color,material:'satin'});
  for(const start of [0,2*Math.PI/3,4*Math.PI/3]){
    let last;
    const count=t.studio?6:3;
    for(let j=0;j<=count;j++){
      const u=j/count;
      const arc=(v,r)=>[13.22+27.8*u,r*Math.sin(start+v+.53*u),r*Math.cos(start+v+.53*u)];
      const row=[arc(0,8.37),arc(0,10.71),arc(.18,11.36),arc(.68,11.36),arc(1.18,11.36),arc(1.35,10.71),arc(1.35,8.37),arc(.68,8.37)];
      const colors=[iron,bronze,copper,oxide,steel,black,ink,ink];
      if(last)for(let k=0;k<8;k++){const h=(k+1)%8;face(last[k],row[k],row[h],last[h],colors[k])}
      last=row;
    }
  }
  turn([[40.47,8.23],[40.47,11.58,iron],[41.66,12,copper],[43.73,12,iron],[45.21,11.2,steel],
    [45.21,8.53,oxide],[44,8.24,black],[40.47,8.23,ink]],{ends:false});
  if(t.studio)for(const x of [3.2,5.4,9.44])t.tube(x,0,.94,x<7?11.43:12,iron);
}
