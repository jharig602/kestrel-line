import { mill } from './surveyFittings.js';

export const rimeFittings={
  'mod-alpine':alpine, 'mod-tower':tower, 'mod-lime':lime
};
const ink=0x11171a, black=0x262c2d, blue=0x354349, steel=0x606d72;
const nickel=0x9ca8a7, brass=0xb0935b, pale=0xe5dfc5;

// Ashwood. Independent comb, leather pad, brass comb rivets and
// a ribbed heel. The neck adapts to all three receiver lengths.
export function ashwood(t,x){
  const {panel,box,stud,studio}=t;
  const heart=0x985830,sap=0xc4854c,grain=0x693d27,binding=0x4d3026;
  panel([[0,-42],[0,2],[5,5],[10,5],[12,-43],[8,-48],[3,-48]],24.37,black,0,false,'rubber');
  panel([[8,-46],[9,4],[13,4],[13,-45]],24.84,brass);
  panel([[11,3],[x*.56,5],[x*.8,-7],[x*.75,-21],[16,-45],[11,-45]],26.14,heart,0,true);
  panel([[x*.51,-5],[x*.72,2],[x+10,-4],[x+10,-24],[x*.92,-26],[x*.65,-19]],21.84,sap,0,true);
  panel([[x*.76,-10],[x*.92,-12],[x+6,-22],[x-2,-35],[x*.8,-27]],23.12,heart,0,true);
  panel([[19,-16],[x*.47,-10],[x*.57,-18],[20,-35]],27.41,sap,0,true);
  panel([[13,1],[19,10],[x*.58,10],[x*.71,-3],[x*.64,-13],[22,-18]],29.27,binding,0,false,'rubber');
  panel([[12,3],[19,14],[x*.56,13],[x*.64,8],[x*.64,2],[20,-4]],30.14,grain);
  for(const x0 of [22,x*.58]){
    stud(x0,-5,16.19,3.32,brass);stud(x0,-5,16.5,1.71,binding);
  }
  panel([[x*.77,-4],[x*.94,-5],[x*.96,-18],[x*.85,-21]],23.32,grain,0,false,'check');
  if(studio){
    for(let j=0;j<8;j++)box(.53,-41+5.4*j,4.97,2.37,25.24,blue);
    for(let j=0;j<8;j++){
      const x0=19+j*(x*.61-20)/8;
      box(x0,1+j*.37,1.63,.67,30.53,sap);
    }
  }
}

// Alpine Glass. Broad olive bell with a recessed cold-blue element,
// focus collar, dial witness marks and a low pair of mounting saddles.
function alpine(t){
  const {turn}=mill(t),{panel,box,stud,studio,tube}=t;
  const olive=0x626a4c, moss=0x414936;
  turn([[-59.71,10.64],[-61.9,10.74,ink],[-62.3,11.61,blue],[-62.3,12.74,steel],
    [-61.13,13.27,black],[-54.83,13.27,black,'rubber'],[-53.51,12.49,steel],
    [-51.75,12.49,olive],[-50.64,13.38,moss],[-41.38,13.38,olive],
    [-39.86,11.46,blue],[-35.24,11.46,black],[-31.38,8.72,moss],
    [29.16,8.72,olive],[32.69,10.48,black],[36,10.48,blue],
    [52.16,17.35,olive],[57.68,17.35,moss],[58.47,18,steel],[60.23,18,brass],
    [61,17.65,blue],[69.24,17.65,olive],[71.73,16.45,moss],
    [71.73,14.72,black],[67.46,14.72,ink],[66.34,13.86,blue]],
    {n:studio&&!t.floor?24:undefined,y:19,lenses:[[0x52667f,10.64],[0x417e9c,13.86]]});
  panel([[-28,-.4],[31,-.4],[33,4],[25,6],[-24,6],[-28,4]],21,blue);
  box(-24,.47,51,2.32,25.47,black);
  for(const x of [-21,23]){
    box(x-5,3,10,13,15.46,black);
    turn([[x-5,10.53],[x-4,11.27,steel],[x+4,11.27,blue],[x+5,10.53,steel]],{y:19});
    box(x-4,18,8,2.23,25.69,black);
    stud(x,4.44,13.52,2.81,nickel);stud(x,4.44,13.61,1.77,ink);
  }
  turn([[23,7.97],[28,8.13,blue],[29.7,7.4,steel],[31,7.4,black],
    [31.88,8.31,brass],[35.9,8.31,black],[37,7.35,blue]],{axis:1,ends:olive});
  turn([[-13.82,6.57],[-12.27,7.4,blue],[-9.49,7.4,black],[-8,6.81,steel],
    [9,6.81,olive],[10,7.42,blue],[15,7.42,black],[16.32,6.14,steel]],{axis:2,y:19,ends:moss});
  box(-4,18.47,8,1.12,.52,nickel,16.41);
  if(studio){
    for(let j=0;j<4;j++)tube(-50+j*2.37,19,.84,13.57,moss);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
      const at=(r,w)=>[r*c-w*s,37,r*s+w*c],h=j%3?6.14:4.61;
      t.faces.push({pts:[at(h,-.29),at(h,.29),at(7.14,.29),at(7.14,-.29)],color:pale});
    }
    tube(50.41,19,.87,17.27,black);tube(62,19,.74,17.81,steel);
  }
}

// Tower Lamp. Graphite body, separate rear pressure switch and ribbed
// silver reflector with a stepped ice-blue lamp behind the bezel.
function tower(t){
  const {turn}=mill(t),{box,stud,studio,tube}=t;
  const shell=0x46535a, frost=0xaec8d7;
  turn([[-1.3,6.33],[.34,8,black],[3,8.56,blue],[5.3,9.47,steel],
    [9,9.47,black],[11.3,8.72,blue],[34.46,8.72,shell],[36.73,9.84,black],
    [40.28,9.84,steel],[45,12.83,blue],[55.32,12.83,black],
    [56.85,14.78,nickel],[60.2,14.78,shell],[61.81,15.1,steel],[64,15.1,black],
    [65.73,14.32,steel],[65.73,12.95,ink],[63.7,12.13,nickel],
    [62.1,10.38,frost],[60.25,8.67,steel]],{n:studio&&!t.floor?24:undefined,ends:black,lenses:{1:[0xbaddfd,8.67]}});
  for(let i=0;i<4;i++)tube(45.37+i*2.72,0,1.72,14.11,steel);
  box(4.05,6.76,23,5.71,19.57,blue);box(7,11,16.79,4.1,17.21,black);
  stud(13,9.7,10.81,2.61,nickel);stud(13,9.7,10.93,1.54,ink);
  if(studio){
    for(let j=0;j<6;j++)tube(13.52+j*3.32,0,1.21,8.94,blue);
    box(12.18,9.36,1.73,.54,22.21,steel);
    tube(.3,0,.92,8.27,ink);tube(39,0,.61,9.99,brass);
  }
}

// Lime Tracker. A low twin-height shell with recessed aperture, ribbed
// power button, elevation dial, and lime indicator on the pressure pad.
function lime(t){
  const {turn}=mill(t),{panel,box,stud,studio}=t;
  const lime=0xc0de64,pine=0x485332,fern=0x64714c;
  panel([[0,-4],[3,6],[9,9],[35,9],[46,4],[45,-4],[39,-8],[7,-8]],21.71,pine);
  panel([[3,-3],[6,6],[29,6],[34,-4],[26,-6],[8,-6]],23.13,fern);
  box(8,-1,11,5.23,25.76,ink);box(11,.38,5.62,2.31,26,lime);
  box(12,7,20,4.03,16.82,black);box(15,10,13,3,13.71,pine);
  turn([[32,7.72],[39,7.72,blue],[40.36,9,steel],[45.21,9,black],
    [45.86,8.24,pine],[48.21,8.24,fern],[49.06,8.56,black],[52,8.56,pine],
    [53.73,7.93,steel],[53.73,6.29,black],[51.87,5.34,ink]],
    {n:studio&&!t.floor?24:undefined,lenses:{1:[0xbdec49,5.34]}});
  stud(31,.3,11.91,5.4,black);stud(31,.3,12.31,4.01,steel);
  box(28.14,-.31,5.59,1.1,25.21,ink);
  if(studio){
    for(let i=0;i<4;i++)box(5+3.71*i,-4.47,1.34,2.77,23.44,blue);
    box(32,6.27,4.21,1.13,21.93,lime);
  }
}
