// Stitched equipment and workwear. Bind dimensions are millimetres.
import {harness} from './quiverEquipment.js';
import {shoulders,pocket,fold} from './porcelainEquipment.js';
import {driftHood,coal,frost} from './weatherWraps.js';
import {cutGlasses,slateShades,blastVisor,earhooks,horizon} from './earAndEyeGear.js';
import {walkers,parcelGloves} from './courierWear.js';

export const driftBounds={
  'bag-courier':[1.024*50/60,1.024*54/60,.36588536],
  'wear-drift-hood':[.56828606,.588,.22],
  'wear-coal-scarf':[.588,.41907033,.21992059],
  'wear-whistle-earhooks':[.588,.54498738,.22],
  'wear-canvas-walkers':[.806,.59933013,.22],
  'wear-parcel-gloves':[.588,.48733041,.22],
  'wear-cut-glasses':[.588,.18424512,.1728137],
  'rig-quay':[1.024*49/60,1.024*54/60,.24774443],
  'wear-blast-visor':[.588,.28685689,.17270529],
  'wear-horizon-muffs':[.588,.51052022,.22],
  'wear-slate-shades':[.588,.2186275,.17312986],
  'wear-frost-wrap':[.588,.41907033,.21992059]
};
const cloth=.92,grip=.86,coated=.68,metal=.35;
const sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const black='#272621',steel='#898a7c';
function courier(t,loaded,floor){
  const {loft,oval,cord,box,stud}=t;
  const ox='#75453c',wax='#8e584a',rim='#432f2c',amber='#d68b37',tape='#564038';
  // A rectangular courier sack with a leather heel and early folds
  // gathered tightly below the top buckle.
  const sack=[[881,24,58],[887,63,132],[907,91,151],[948,103,162],
    [982,102,160],[1027,109,159],[1088,107,164],[1157,103,158],
    [1201,98,154],[1227,86,156],[1256,91,161],[1279,73,155],
    [1302,62,154],[1327,44,161],[1331,10,158]].map(([h,d,w],j)=>
      oval(h,-230,d,w,.59,0,24).map(([x,y,z])=>[x+4*Math.sin(.042*z+j*.64),
        y+4*Math.cos(.052*x+.034*z+.33*j),z+3*Math.sin(.036*x-.038*y)]));
  loft(sack.slice(0,5),rim,grip);loft(sack.slice(4),ox);
  cord(sack[2],4,black);cord(sack[4],4,tape);
  const roll=(z,f)=>span(18,t=>[-242+65*f*Math.cos(t*Math.PI*2),
    1342-51*f*Math.sin(t*Math.PI*2)+.036*z,z]);
  const flap=[[-184,.01],[-183,.67],[-175,.9],[-156,1],[-129,.89],[-101,.89],
    [-92,1.05],[-35,1.08],[8,.99],[64,1.07],[91,1.04],[105,.9],[130,.9],
    [144,1],[173,.96],[183,.74],[184,.03]].map(v=>roll(...v));
  loft(flap,wax,coated);
  cord(flap.slice(1,-1).map(a=>a[8]),3,tape,cloth);
  for(const s of sides){
    cord(roll(117*s,.93),5,tape,cloth,24);
    cord(span(19,u=>[-241+41*(1-u)*Math.cos(10*u),1342+7*s+27*(1-u)*Math.sin(10*u),184*s]),3,rim);
    const strap=[[-299,1344],[-300,1309],[-307,1282],[-322,1237],[-322,1194],[-331,1142],[-333,1066]];
    cord(strap.map(([x,y])=>[x,y,118*s]),6,tape,cloth,26);
    box(-325,1230,118*s,12,36,37,black,grip);
    box(-332,1230,118*s,6,22,24,steel,metal);
    box(-337,1230,118*s,4,12,18,rim,grip);
    const side=[[966,48,16],[986,66,31],[1021,71,37],[1075,70,36],[1101,66,31],[1121,46,21]]
      .map(([h,d,w])=>oval(h,-236,d,w,.71,159*s,16));
    loft(side,tape);
    cord(side[4],5,rim,grip);stud(-236,1087,s*192,12,13,10,steel);
  }
  // A gusseted envelope with an inset address flap and folded edge.
  const envelope=[[946,9,69],[953,25,111],[971,30,123],[1076,32,127],
    [1116,28,123],[1132,23,115],[1138,9,92]].map(([h,d,w])=>oval(h,-335,d,w,.44));
  loft(envelope,wax);
  cord(envelope[1],3,tape);cord(envelope[5],5,rim);
  const face=(h,w,drop)=>span(20,t=>{
    const z=1-2*t;
    return [-375+14*z*z,h-drop*(1-Math.abs(z)),w*z];
  });
  const lip=[face(1090,109,59),face(1100,116,59),face(1123,119,12),face(1137,112,-2)];
  loft(lip,amber,cloth,false);
  cord(lip[0],4,tape,cloth);
  box(-373,1023,0,10,51,24,tape);
  stud(-381,1012,0,8,12,12,steel);
  if(!floor)harness(t,loaded,{y:1314,z:107,anchor:1038,width:49,pad:12,edge:rim,band:ox,accent:amber});
}

function quay(t,loaded,floor){
  const {b,loft,cord,oval,box,stud}=t;
  const blue='#526f7d',navy='#293e4a',border='#344b56',orange='#df9137',cream='#dbd2ae';
  const body=[[936,117,139],[950,147,174],[998,157,184],[1050,158,189],
    [1084,156,185],[1141,158,186],[1202,153,175],[1257,149,167],
    [1310,142,155],[1367,111,118]].map(([y,d,w],i)=>oval(y,1,d,w,.61,0,24)
      .map(([x,h,z])=>[x+3*Math.cos(.042*z+i),h+2*Math.sin(.074*x+.036*z),z]));
  loft(body,blue);
  shoulders(t,blue,navy,69,12,121);
  cord(body[1],7,navy);cord(body[5],4,border);
  // Recoverable foam sections leave a flexible channel at the zip.
  for(const s of sides){
    const pad=[[1008,13,49],[1031,24,66],[1132,33,71],[1198,35,68],
      [1264,29,65],[1314,20,52],[1322,7,43]].map(([h,r,w])=>oval(h,142,r,w,.58,74*s));
    loft(pad,border);
    cord(pad[3],2,navy);
    const rear=[[977,13,52],[999,27,65],[1087,33,72],[1177,34,69],
      [1281,31,64],[1312,12,52]].map(([h,r,w])=>oval(h,-138,r,w,.51,71*s));
    loft(rear,navy);
    for(const h of [1014,1093,1182,1257])cord([[-164,h,10*s],[-176,h,73*s],[-155,h,139*s]],5,blue);
    const bands=[[-143,128],[-122,151],[-64,180],[2,190],[62,181],[120,154],[145,128]];
    for(const y of [991,1078])cord(bands.map(([x,w])=>[x,y,s*w]),7,navy,cloth,22);
    // Split fluorescent chest tabs curve with the two panels.
    const tab=(h,r)=>span(12,u=>{
      const a=s>0?u:1-u;
      return [178-19*(a-.32)**2+r,h+5*a,(13+a*117)*s];
    });
    loft([tab(1235,1),tab(1241,4),tab(1271,4),tab(1275,1)],orange,cloth,false);
    cord(tab(1249,6),3,cream,cloth);
    for(const z of [39,92])box(183,1261,z*s,5,12,25,cream);
    stud(151,1302,95*s,13,13,14,steel);
  }
  // Six magazine cells in two staggered rows.
  for(let j=-1;j<=1;j++){
    const x=174-Math.abs(j)*17,z=j*92;
    pocket(t,x,1011,z,42,56,navy,blue,border,steel,30);
    pocket(t,x+5,1143,z,43,61,blue,blue,navy,orange,24);
  }
  cord([[164,1186,0],[177,1226,0],[168,1275,0],[152,1324,0]],5,navy,grip,15);
  box(172,1284,0,13,22,13,steel,metal);
  if(floor)fold(b,.21);
}

export const driftBuilders={
  'bag-courier':courier,'wear-drift-hood':driftHood,'wear-coal-scarf':coal,
  'wear-whistle-earhooks':earhooks,'wear-canvas-walkers':walkers,'wear-parcel-gloves':parcelGloves,
  'wear-cut-glasses':cutGlasses,'rig-quay':quay,'wear-blast-visor':blastVisor,
  'wear-horizon-muffs':horizon,'wear-slate-shades':slateShades,'wear-frost-wrap':frost
};
export const driftItem=id=>Object.hasOwn(driftBuilders,id);
