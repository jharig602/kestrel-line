import { finchReserves } from './finchMagazines.js';
import { waspIssue,waspReserves } from './waspMagazines.js';
import { cairnMagazines } from './cairnMagazines.js';
import { ashMagazines } from './ashMagazines.js';
import { stampMagazines } from './stampMagazines.js';
import { longspurMagazines } from './longspurMagazines.js';
import { carriageMagazines } from './carriageMagazines.js';
import { canterMagazines } from './canterMagazines.js';
// Issue magazines have individual shells. Each model also moves as one
// complete part on the reload bone. No geometry indicates the live round count.
export const issueFittings={
  'smg-wasp':t=>waspIssue(t,pressing),
  'carbine-marker':marker, 'smg-cutter':cutter,
  'rifle-drift':drift, 'rifle-kestrel':kestrel,
  'pistol-mk3':vessel, 'smg-rattle':rattle,
  'carbine-talus':talus, 'carbine-switch':switchback, 'rifle-signal':signal,
  'carbine-summit':summit, 'smg-swift':swift, 'smg-pipit':pipit, 'rifle-cirque':cirque,
  'carbine-rook':rook, 'smg-kite':kite, 'rifle-rampart':rampart,
  'pistol-union':union, 'pistol-zarya':zarya,
  'pistol-volna':volna, 'smg-spur':spur,
  'carbine-rime':rime, 'rifle-sleet':sleet,
  'smg-shrew':shrew, 'carbine-larch':larch,
  'pistol-gilt':gilt, 'smg-tug':tug,
  'pistol-fjord':fjord, 'smg-dart':dart, 'pistol-brno':morava,
  'pistol-adler':adler, 'pistol-jade':jade, 'carbine-basin':basin,
  'pistol-crane':crane, 'rifle-pike':pike,
  'rifle-anvil':anvil, 'rifle-hail':hail, 'rifle-spire':spire,
  'carbine-slate':slate, 'rifle-ash':ash, 'rifle-registrar':registrar,
  'rifle-breakwater':breakwater
};

const ink=0x15191c, blue=0x37434b, oxide=0x252b2c;
const blackSteel=0x353a3c, steel=0x586167, bright=0x858c8d, alloy=0xa4a399;

// Extrude sections along the magazine's own bend. A constant section at the
// collar nests inside the original well, while each heel has its own rake.
function pressing({faces,box,panel,studio},point){
  function shell(start,end,u,v,d,c,bevel,n=1,material='satin'){
    const b=bevel;
    const section=[[u,-d+b],[u,d-b],[u+b,d],[v-b,d],[v,d-b],[v,-d+b],[v-b,-d],[u+b,-d]];
    const ring=t=>section.map(([q,z])=>[...point(t,q),z]);
    const cap=pts=>faces.push({pts,color:c,material});
    let last=ring(start);
    cap(last);
    for(let i=1;i<=n;i++){
      const row=ring(start+(end-start)*i/n);
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        faces.push({pts:[last[j],row[j],row[k],last[k]],color:c,material,edge:j%2===1});
      }
      last=row;
    }
    cap(last.slice().reverse());
  }
  // Formed ribs are proud of each flank. Leave their hidden backs open.
  function rib(y0,y1,u,v,d,h,c,n=1,material='satin'){
    const a=Math.min((v-u)*.25,.6);
    for(const s of [-1,1]){
      const rim=t=>[[u,d],[u+a,d+h],[v-a,d+h],[v,d]].map(([q,z])=>[...point(t,q),s*z]);
      let last=rim(y0);
      const face=(pts,edge=false)=>faces.push({pts:s>0?pts:pts.reverse(),color:c,edge,material});
      face(last.slice());
      for(let i=1;i<=n;i++){
        const row=rim(y0+(y1-y0)*i/n);
        for(let j=0;j<3;j++)face([last[j],row[j],row[j+1],last[j+1]],j!==1);
        last=row;
      }
      face(last.slice().reverse());
    }
  }
  function lips(x,y,w,d,c,inset=0){
    // Separate folded rails leave the recessed follower visible from above.
    box(x+inset,y-6,w-2*inset,3-inset,d*2-1.2,ink);
    box(x+1.1,y-3.3,w-2.2,1.2,d*1.54,steel);
    for(const side of [-1,1]){
      const z=side*(d-1.15);
      panel([[x,y-5.6],[x,y-1],[x+1,y],[x+w-5,y],[x+w,y-3.7],[x+w,y-5.6]],2.3,c,z);
      if(studio)box(x+1,y-1.1,w-6,.9,2.4,bright,side*(d-2.6));
    }
  }
  // Stamped apertures, with a narrow metal lip instead of protruding bolts.
  function witness(t,q,z,r,c){
    if(!studio)return;
    const [x,y]=point(t,q);
    for(const side of [-1,1]){
      const disc=(radius,h,color)=>{
        const pts=Array.from({length:10},(_,i)=>{
          const a=i*Math.PI/5;
          return [x+Math.cos(a)*radius,y+Math.sin(a)*radius,(z+h)*side];
        });
        faces.push({pts:side===1?pts:pts.reverse(),color});
      };
      disc(r+.3,.14,c);disc(r,.18,0x111618);
    }
  }
  return {shell,rib,lips,witness};
}

function marker(t){
  const sage=0x5c604b, olive=0x424736, rim=0x686b52;
  const point=(a,u)=>[208+u+14*a*a,-16-70*a+.18*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?7:3;
  lips(208,-16,32,8.5,oxide);
  shell(.065,.956,0,32,8.7,olive,1.6,n,'polymer');
  shell(.084,.145,-1-14*.084**2,32.7,9.5,ink,.85);
  shell(.22,.28,-.5,32.4,9.1,sage,.8,1,'polymer');
  // A moulded perimeter, two longitudinal rails and broad nonslip steps.
  for(const u of [2,26.6])rib(.294,.948,u,u+3.4,8.62,.82,sage,n,'polymer');
  rib(.315,.931,10,12.5,8.63,.72,sage,n,'polymer');
  for(const a of [.365,.485,.605,.725,.845]){
    rib(a,a+.047,4.1,24.7,8.57,.88,sage,1,'polymer');
    witness(a+.084,21.5,8.75,1.08,rim);
  }
  if(t.studio)rib(.28,.33,6,20.5,8.65,.67,rim,1,'polymer');
  shell(.935,.976,-.5,32.5,9.5,ink,.75);
  shell(.969,1.021,-1.8,33.8,10.5,oxide,1.14,1,'rubber');
  if(t.studio)rib(.985,.999,1.3,30.7,10.45,.05,sage);
}

function cutter(t){
  const point=(a,u)=>[154+u+10*a*a,-16-83*a+.18*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?7:4;
  lips(154,-16,21,7.9,steel);
  shell(.053,.968,0,21,8.25,blue,1.9,n);
  shell(.072,.111,-1-10*.072**2,21.35,9.1,oxide,.73);
  // Twin drawn channels, pressed seam and inspection holes on the spine.
  rib(.12,.952,2.3,5.6,8.21,.93,steel,n);
  rib(.216,.924,7.6,11.4,8.22,.69,0x4b5963,n);
  if(t.studio){
    rib(.134,.941,17.1,18.9,8.22,.33,steel,n);
    rib(.175,.217,6.7,16.68,8.1,.82,oxide);
    for(let i=0;i<6;i++)witness(.344+i*.107,14.32,8.28,1.14,bright);
  }
  shell(.94,.967,-.56,21.4,9.4,steel,.72);
  shell(.962,1.021,-1.8,22.8,10.5,oxide,1.32,1,'rubber');
  if(t.studio)rib(.983,1.005,.75,19,10.4,.1,blackSteel);
}

function drift(t){
  // Long curved reddish composite with a steel neck and crimped steel base.
  const point=(a,u)=>[208+u+9*a+30*a*a,-14-88.44*a+.28*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?8:5;
  lips(208,-14,32,8.7,blue);
  shell(.051,.206,0,32,9.2,blackSteel,1.4,2);
  shell(.111,.16,-1-9*.111-30*.111**2,33,10.1,steel,1.1);
  shell(.177,.956,0,32,9.76,0x8a4931,2.3,n,'polymer');
  shell(.176,.203,-.75,32.5,10.15,oxide,.82);
  rib(.221,.944,3,6.1,9.65,.72,0xa35b3a,n,'polymer');
  rib(.222,.946,25.7,29.2,9.65,.85,0x6b3524,n,'polymer');
  if(t.studio){
    rib(.306,.901,8.3,9.7,9.72,.29,0xa1623e,n,'polymer');
    rib(.319,.913,21.85,23.25,9.72,.36,0x77412c,n,'polymer');
    for(const a of [.73,.81,.89])witness(a,17.4,9.8,1.21,0x5b3125);
  }
  shell(.937,.975,-.3,32.5,10.45,blue,1.2);
  shell(.968,1,-2,35,11.25,oxide,1);
  if(t.studio)rib(.972,.987,0,32,11.14,.11,steel);
}

function kestrel(t){
  // Short tapered box, with wide raised side panels and a folded floorplate.
  const point=(a,u)=>[237+u+4*a,-14-40*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  lips(237,-14,32,8.85,steel);
  shell(.11,.91,0,32,9,0x51594e,1.8);
  shell(.139,.202,-1.556,32.5,9.78,blue,.86);
  shell(.266,.327,-.48,32.6,9.66,oxide,.8);
  rib(.342,.824,3.3,8,8.98,.79,0x6a7063);
  rib(.342,.824,23.9,28.64,8.98,.79,0x6a7063);
  rib(.415,.807,11,21.3,8.98,.56,0x424a43);
  if(t.studio){
    for(let j=0;j<3;j++)witness(.484+j*.115,16,9.61,1.18,bright);
    rib(.363,.39,8,24,8.92,.36,steel);
  }
  shell(.855,.925,-.85,33,9.96,blue,.8);
  shell(.914,1,-1.24,34,10.8,oxide,.97);
  if(t.studio)rib(.949,.971,1,31,10.7,.1,bright);
}

// Open reflex housing. The coated pane, gasket and machined rim share a
// sloped plane. Both sides use the armory's moving glass reflection.
export function reflexSight({faces,box,panel,stud,tube,studio}){
  const nitride=0x292f31;
  panel([[-22,1],[22,1],[22,5],[19,8],[-19,8],[-22,5]],25,nitride);
  panel([[-20,6],[19,6],[18,10],[11,14],[-17,14],[-20,11]],23,blue);
  box(-18,7.7,36,.95,24.2,ink);
  panel([[-19,10],[-14,10],[2,13],[1,14],[-14,16],[-19,14]],19,nitride);
  box(-12,13.6,13,1.2,14,ink);
  box(-7,14.6,3,1,5,0x963d2d);
  const rim=[[10,-14],[29,-14],[33,-13],[36.2,-10],[38,-5],[38,5],[36.2,10],[33,13],[29,14],[10,14]];
  const view=[[14,-10.8],[28.4,-10.8],[31.9,-9.65],[34,-7.3],[34.9,-4],
    [34.9,4],[34,7.3],[31.9,9.65],[28.4,10.8],[14,10.8]];
  const place=([y,z],d)=>[7.4+(y-10)*.303+d,y,z];
  const arc=(path,d)=>path.map(p=>place(p,d));
  const strip=(a,b,color,edge=false)=>{
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      faces.push({pts:[a[i],a[j],b[j],b[i]],color,edge,material:'satin'});
    }
  };
  const inner=!studio?view:view.map(([y,z])=>[24+(y-24)*.925,z*.938]);
  const rear=arc(rim,-4.3),front=arc(rim,4.3);
  const outside=arc(view,4.3),inside=arc(view,-4.3);
  strip(rear,front,nitride);
  strip(front,outside,blue,true);strip(inside,rear,blackSteel,true);
  if(studio){
    strip(outside,arc(inner,3.4),ink);strip(arc(inner,-3.4),inside,ink);
    strip(arc(inner,3.4),arc(inner,-3.4),oxide);
  }else strip(outside,inside,oxide);
  faces.push({pts:arc(inner,.6),color:0x28758b,material:'glass',lens:[24,0,13.85]});
  faces.push({pts:arc(inner,-.6).reverse(),color:0x384e6b,material:'glass',lens:[24,0,13.85]});
  tube(10.48,24,.65,.81,0xfe5233);
  // Sealed round battery cap, index mark and pair of pad switches.
  stud(-10.6,9.45,12.55,5.95,ink);stud(-10.6,9.45,13.55,5.3,steel);
  stud(-10.6,9.45,14.89,4.45,blackSteel);
  panel([[-13.5,8.9],[-13.3,8.2],[-7.5,10],[-7.8,10.8]],30,ink);
  for(const side of [-1,1]){
    box(-3.6,8.55,6.6,3.7,1.45,ink,side*11.83);
    box(-2.9,9.15,5.2,2.45,1.25,steel,side*12.46);
    if(studio){
      box(-1.75,10.1,2.9,.46,.36,alloy,side*13.1);
      if(side===1)box(-.58,9.5,.52,1.72,.36,alloy,side*13.1);
      box(-11,14.35,.8,.93,.74,0xddb268,side*13.42);
    }
  }
  if(studio){
    for(const side of [-1,1])for(let i=0;i<4;i++)
      box(7+i*.45,15.5+i*1.7,5,.68,.85,blackSteel,side*13.97);
    stud(7.6,11,13.4,2.7,blue);
    stud(7.6,11,13.6,1.4,ink);
  }
}

// Vessel. Bright nickel shell under the checkered grip, with a raked back
// edge and a shallow stepped polymer shoe that clears both walnut scales.
function vessel(t){
  const point=(a,u)=>[21+u-15*a,-22-73*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  lips(21,-22,26,8.6,blue);
  shell(.054,.934,.9,25.8,8.6,0x788388,2.45);
  shell(.081,.111,.22,26,9.05,steel,.8);
  rib(.139,.895,3.8,6.7,8.57,.6,bright);
  rib(.18,.916,20.8,23.4,8.57,.52,steel);
  if(t.studio){
    rib(.117,.17,8.7,17.5,8.53,.54,ink);
    for(let i=0;i<7;i++)witness(.258+.092*i,14.6,8.68,1.14,alloy);
    witness(.81,10.1,8.68,.97,alloy);
  }
  shell(.913,.946,-.95,27.7,10.35,blackSteel,1.36);
  shell(.937,1,-2,29.5,12.5,oxide,2.42,1,'rubber');
  rib(.954,.974,2,26,12.42,.08,0x494c48);
}

// Rattle. A seam-welded dark box with a reinforcing sleeve and a much
// narrower, pressed-steel shoe. The upper band lines up with the catch.
function rattle(t){
  const point=(a,u)=>[154+u+5*a,-16-87*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const patina=0x56554c;
  lips(154,-16,21,7.83,steel);
  shell(.057,.96,0,21,8.05,0x434640,1.4);
  shell(.058,.145,-1.29,22,8.81,blackSteel,.91);
  shell(.134,.172,-.28,21.7,8.61,patina,.6);
  rib(.192,.936,2,4.2,8.03,.63,patina);
  rib(.2,.926,14.9,18.2,8,.72,0x626155);
  rib(.229,.269,6,12.6,8,.62,ink);
  if(t.studio){
    for(const a of [.426,.606,.787,.88])witness(a,9.6,8.1,1.02,0x86816c);
    rib(.315,.815,11.85,12.8,8,.23,blackSteel);
    for(let j=0;j<6;j++)witness(.33+j*.095,16.5,8.78,.51,0x837968);
  }
  shell(.935,.971,-.56,21.55,8.91,blue,.92);
  shell(.965,1,-1.9,23,9.6,0x333633,1.62);
  rib(.968,.982,.2,22,9.55,.05,steel);
}

// Talus. Sand-coloured moulding with a flared shoe. The narrow smoke-grey
// insert is separate from the ribbed front so the rim catches light on a turn.
function talus(t){
  const clay=0x867053, tan=0x9f8561, earth=0x604e39;
  const bend=a=>8*a+8*a*a;
  const point=(a,u)=>[208+u+bend(a),-14-69.66*a+.17*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?6:3;
  lips(208,-14,32,8.58,blue);
  shell(.065,.952,0,32,8.94,clay,1.9,n,'polymer');
  shell(.087,.145,-1-bend(.087),32.5,9.5,blackSteel,.8);
  shell(.247,.298,-.26,32.2,9.55,earth,1.35,1,'polymer');
  for(const u of [2.7,26])rib(.303,.908,u,u+3.3,8.89,.86,tan,n,'polymer');
  rib(.356,.83,16.9,24.5,8.88,.66,earth,n,'rubber');
  rib(.39,.798,17.94,23.46,9.47,.22,blue,n);
  for(const a of [.351,.493,.635,.777])rib(a,a+.071,5.9,14.25,8.86,.95,tan,1,'polymer');
  if(t.studio){
    for(const a of [.46,.565,.67,.762])witness(a,20.6,9.74,.86,steel);
    rib(.412,.78,18.52,19.26,9.54,.22,0x809896,5);
    rib(.864,.909,7.3,24,8.9,.71,earth);
  }
  shell(.914,.954,-.53,32.5,9.6,earth,1.12);
  shell(.946,1,-2,34,11,oxide,1.72,1,'rubber');
  rib(.96,.981,1.25,30.84,10.88,.12,clay);
}

// Forty-round Switchback. The pressed box curves farther forward at the
// heel. Each bead follows the bend and stops short of the crimped seam.
function switchback(t){
  const point=(a,u)=>[208+u+40*a*a,-14-93.5*a+.25*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const worn=0x515b5b, blued=0x353e40;
  const n=t.studio?9:5;
  lips(208,-14,32,8.7,steel);
  shell(.052,.972,0,32,9.15,blued,1.85,n);
  shell(.068,.111,-1-40*.068**2,32.45,9.8,blackSteel,.95);
  shell(.145,.193,-.62,32.7,9.5,worn,.9);
  for(const u of [3.1,10.7,18.3,25.9])rib(.235,.916,u,u+3.1,9.04,.95,worn,n);
  if(t.studio){
    for(const a of [.52,.68,.813,.894])witness(a,15.86,9.29,1.16,0x7e8582);
    rib(.197,.217,2.8,29,9.07,.48,steel);
  }
  // Painted rack stripe between the last raised rib and the floorplate.
  shell(.909,.945,-.26,32.3,10.03,0x897039,.8,2,'polymer');
  shell(.94,.975,-.67,32.8,10.43,blue,.75);
  shell(.971,1,-2,34,11.25,blackSteel,.8);
}

// Ten-round Signal. A compact blued box with a wide pressed pocket,
// a pair of narrow shoulders and a low-profile stippled finger rest.
function signal(t){
  const point=(a,u)=>[237+u+4*a,-14-36*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  lips(237,-14,32,8.3,blue);
  shell(.118,.896,0,32,8.81,0x333c45,1.87);
  shell(.17,.233,-1.68,32.5,9.24,steel,.89);
  shell(.278,.345,-.52,32.47,9.54,oxide,.9);
  rib(.355,.824,3,5.7,8.78,.83,steel);
  rib(.355,.824,26.3,29,8.78,.83,steel);
  rib(.393,.767,7.72,24.28,8.73,.77,0x495561);
  rib(.444,.705,9.17,22.83,9.5,.23,blue);
  for(const u of [12,20])witness(.566,u,9.75,1.34,bright);
  shell(.812,.917,-.55,32.61,9.61,blackSteel,.8);
  shell(.903,1,-.95,34,10.8,oxide,1.41,1,'rubber');
  if(t.studio)for(let i=0;i<9;i++)
    rib(.926,.978,3+i*3,4.23+i*3,10.6,.2,steel);
}

// Summit. The textured olive shell wraps around a narrow inspection
// panel. A curved reinforcing bridge follows the long edge of the window.
function summit(t){
  const point=(a,u)=>[208+u+12*a+28*a*a,-14-81.56*a+.22*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const moss=0x52583e, rim=0x70755b, heel=0x3e422e;
  const n=t.studio?8:4;
  lips(208,-14,32,8.3,blackSteel);
  shell(.06,.95,0,32,8.92,moss,2.25,n,'polymer');
  shell(.105,.16,-1-12*.105-28*.105**2,32.41,9.77,heel,.95,1,'polymer');
  shell(.185,.24,-.52,32.76,9.4,rim,1.24,1,'polymer');
  rib(.246,.91,3.04,6.12,8.86,1.02,rim,n,'polymer');
  rib(.246,.91,25.74,29.17,8.86,1.02,rim,n,'polymer');
  rib(.309,.818,9.3,18.72,8.86,.77,heel,n,'polymer');
  rib(.325,.796,10.41,17.55,9.58,.42,0x293233,n);
  rib(.358,.771,11.34,12.5,9.96,.22,0x626d65,n);
  for(const a of [.314,.464,.614,.764])
    rib(a,a+.052,19.63,25.86,8.89,.92,rim,1,'polymer');
  if(t.studio){
    for(const a of [.42,.551,.682])witness(a,14.89,10.03,.94,0x807858);
    for(const a of [.307,.837])rib(a,a+.025,6.18,9.36,8.87,.64,rim);
    rib(.225,.254,4.9,27.41,9.39,.34,heel);
  }
  shell(.9,.947,-.45,32.6,9.96,heel,1.18,1,'polymer');
  shell(.941,.978,-1.2,33.22,10.39,rim,1.22,1,'polymer');
  shell(.967,1,-2,34,11.25,oxide,1.31,1,'rubber');
}

// Swift 40. A long narrow pressed-steel body with shallow flutes, a
// descending witness row and blue lacquer visible above the rubber shoe.
function swift(t){
  const point=(a,u)=>[154+u-6*a,-14-91*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const steelBlue=0x45535c, burnish=0x68767b;
  lips(154,-14,21,8.35,steel);
  shell(.047,.965,0,21,8.72,0x2e383f,1.61);
  shell(.064,.102,-.61,22.384,9.58,blue,1);
  shell(.123,.152,-.13,21.36,9.11,burnish,.89);
  for(const u of [2.2,15.42])rib(.184,.894,u,u+3.33,8.68,.92,steelBlue);
  rib(.192,.869,6.58,14.26,8.69,.57,steelBlue);
  rib(.214,.848,7.57,13.32,9.19,.23,0x283236);
  if(t.studio){
    for(let i=0;i<8;i++)witness(.267+i*.076,10.46,9.43,1.17,bright);
    for(const u of [2.94,16.24])rib(.221,.855,u,u+.83,9.56,.15,burnish);
    for(const a of [.348,.5,.652,.804])rib(a,a+.012,14.26,17.3,9.49,.19,bright);
  }
  shell(.891,.939,-.37,21.53,9.83,0x315a73,.88);
  shell(.932,.962,-.9,21.84,10.22,steelBlue,1.16);
  shell(.955,1,-2,23,11,oxide,1.3,1,'rubber');
  if(t.studio)rib(.972,.99,2.25,18.75,10.91,.09,0x55788a);
}

// Pipit Compact. A polished folded spine and short crimped horizontal
// steps flank the catch. The olive toe cap has a shallow finger ledge.
function pipit(t){
  const point=(a,u)=>[154+u-6*a,-14-61.76*a+.12*a*u];
  const {shell,rib,lips,witness}=pressing(t,point);
  const silver=0x818987, caseSteel=0x596163, green=0x505c40;
  lips(154,-14,21,8.46,blue);
  shell(.077,.901,0,21,8.82,caseSteel,1.83);
  shell(.096,.155,-.81,22.576,9.43,oxide,1.18);
  rib(.176,.86,2.74,6.02,8.77,.96,silver);
  rib(.182,.809,13.52,18.42,8.77,.62,blue);
  for(const a of [.296,.44,.584,.728])
    rib(a,a+.047,5.91,12.51,8.78,.89,0x767c77);
  if(t.studio){
    for(let i=0;i<5;i++)witness(.265+.114*i,16,9.46,1.01,alloy);
    rib(.15,.21,6.15,13.82,8.79,.63,blackSteel);
    rib(.175,.203,7.45,12.57,9.4,.34,ink);
  }
  shell(.829,.893,-.48,21.39,9.37,steel,.85);
  shell(.881,.925,-1.17,22.71,10.21,oxide,1.31);
  shell(.91,1,-2,23.4,10.8,green,1.74,1,'polymer');
  if(t.studio)for(let i=0;i<3;i++)
    rib(.924+.025*i,.937+.025*i,1.63,19.3,10.65,.15,0x768062);
}

// Cirque .338. A broad five-round box with a dark folded top, shoulders
// with inset seams, paired pressings and an inset release in the heel.
function cirque(t){
  const point=(a,u)=>[237+u+4*a,-14-40*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const slate=0x414f58, cold=0x748991;
  lips(237,-14,32,8.67,steel);
  shell(.118,.91,0,32,8.88,slate,1.87);
  shell(.154,.202,-1.616,32.62,9.65,oxide,1.04);
  shell(.205,.25,-.37,32.24,9.19,cold,.6);
  for(const u of [3.67,21.81]){
    rib(.283,.799,u,u+6.52,8.86,.86,0x61717b);
    rib(.323,.758,u+1.4,u+5.12,9.69,.24,0x47565d);
  }
  rib(.379,.685,11.57,20.43,8.87,.64,blue);
  witness(.533,16,9.55,1.78,cold);
  if(t.studio)for(const a of [.304,.745])rib(a,a+.029,10.31,21.7,8.81,.73,cold);
  shell(.794,.874,-.41,32.75,9.67,steel,.93);
  shell(.864,.914,-1.09,33.24,10.04,0x416575,1.1);
  shell(.901,1,-1.58,34,10.8,blackSteel,1.21);
  rib(.911,.982,10.11,21.89,10.4,.4,oxide);
  if(t.studio){
    t.box(253.6,-54,6.41,.94,6.84,ink);
    t.box(254.32,-54,5,.78,5.33,steel);
  }
}

// Rook 18. A stubby blued box with a folded shoulder. A shallow chevron
// pressed into the center sets the witness row apart from the raised edges.
function rook(t){
  const point=(a,u)=>[208+u+4*a,-14-56.76*a+.12*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const navy=0x334251, worn=0x586876, enamel=0x294250;
  lips(208,-14,32,8.61,steel);
  shell(.085,.923,0,32,8.87,navy,1.92);
  shell(.118,.182,-1.472,32.64,9.61,blackSteel,1.2);
  shell(.213,.275,-.37,32.43,9.55,worn,.74);
  for(const u of [3.15,23.92])rib(.283,.847,u,u+4.88,8.84,.86,worn);
  for(const side of [-1,1]){
    const z=side*9.11;
    for(const u of [0,1]){
      const x=u?22.36:9.64;
      t.panel([point(.31,x),point(.362,16),point(.419,16),point(.374,x)],.69,steel,z);
    }
  }
  rib(.458,.821,11.34,20.66,8.81,.56,0x26323c);
  for(const a of [.52,.638,.756])witness(a,16,9.35,1.21,bright);
  shell(.83,.893,-.34,32.6,9.69,enamel,.91);
  shell(.888,.939,-.74,32.87,10.36,steel,1.32);
  shell(.929,1,-2,34,11,oxide,1.52,1,'rubber');
  if(t.studio){
    rib(.947,.981,4.9,27.1,10.82,.18,navy);
    rib(.267,.29,3.71,28.29,9.43,.31,blue);
  }
}

// Kite 10. The rolled-steel shell bows backward at the well and flares
// forward at the heel. Narrow rails and a dark inset trace the whole bend.
function kite(t){
  const bend=a=>13*a*a-6*a;
  const point=(a,u)=>[154+u+bend(a),-14-80.58*a+.21*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const deep=0x28403d, jade=0x496f61, chrome=0x717e7e;
  const n=t.studio?7:4;
  lips(154,-14,21,8.14,blackSteel);
  shell(.056,.94,0,21,8.79,0x3d4a49,1.65,n);
  shell(.112,.173,-1-bend(.173),21.48,9.49,steel,.88);
  shell(.196,.228,-.26,21.3,9.29,deep,1.21);
  rib(.235,.872,2.06,5.44,8.74,.78,chrome,n);
  rib(.235,.872,15.6,19.01,8.74,.85,chrome,n);
  rib(.272,.828,6.88,14.13,8.7,.63,0x243132,n);
  if(t.studio){
    for(let i=0;i<6;i++)witness(.315+.092*i,10.48,9.38,1.06,bright);
    rib(.306,.813,12.43,13.47,9.31,.31,steel,n);
    rib(.202,.224,4.3,16.7,9.22,.32,jade);
  }
  shell(.857,.9,-.21,21.34,9.62,deep,.85,1,'polymer');
  shell(.891,.952,-.87,22.27,10.28,jade,1.13,1,'polymer');
  shell(.94,1,-2,23,11.07,oxide,1.67,1,'rubber');
  for(const u of [4,9.4,14.8])rib(.956,.994,u,u+2.16,11.04,.21,blue);
}

// Rampart DMR. A heavy parkerized shell with broad formed recesses and a
// textured olive bumper. The low inspection port sits between the ribs.
function rampart(t){
  const point=(a,u)=>[208+u+4*a,-14-66*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const zinc=0x6c756d, field=0x555a40, moss=0x3b412d;
  lips(208,-14,32,8.27,zinc);
  shell(.069,.923,0,32,8.91,0x51594f,2.04);
  shell(.135,.196,-1.54,32.8,9.76,oxide,1.34);
  shell(.211,.247,-.28,32.44,9.15,zinc,.74);
  rib(.267,.791,3.33,11.17,8.82,.96,zinc);
  rib(.305,.746,4.71,9.79,9.79,.24,0x424c45);
  rib(.267,.791,20.83,28.67,8.82,.96,zinc);
  rib(.305,.746,22.21,27.29,9.79,.24,0x424c45);
  rib(.608,.773,12.71,19.29,8.85,.6,oxide);
  witness(.697,16,9.43,1.62,bright);
  if(t.studio){
    for(const a of [.294,.374,.454])
      rib(a,a+.039,12.5,19.5,8.85,.55,steel);
    rib(.804,.828,5.63,26.37,8.85,.57,zinc);
  }
  shell(.83,.883,-.72,32.62,9.38,blue,.93);
  shell(.881,.931,-1,33,10.12,moss,.99,1,'polymer');
  shell(.92,1,-1.88,34,10.54,field,1.42,1,'rubber');
  for(let i=0;i<7;i++)
    rib(.936,.982,3.1+4*i,4.98+4*i,10.47,.33,moss);
}

// Union .45. Bright rolled nickel, a long return seam, a small catch
// and a single line of stamped openings above a short black steel base.
function union(t){
  const point=(a,u)=>[21+u-18*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const nickel=0x91928b, roll=0x666c6c;
  lips(21,-22,27,8.11,steel);
  shell(.061,.957,.7,26.21,8.48,nickel,2.18);
  shell(.081,.113,.13,26.49,8.87,roll,1.3);
  rib(.134,.897,3.24,5.68,8.43,.69,bright);
  rib(.14,.912,22.08,23.94,8.43,.58,roll);
  rib(.163,.224,7.3,14.81,8.42,.39,blue);
  if(t.studio){
    rib(.184,.218,7.68,14.23,8.8,.13,ink);
    for(let i=0;i<7;i++)witness(.254+i*.0969,16.07,8.47,1.39,alloy);
    rib(.33,.838,6.47,7.38,8.41,.28,0xb2b3ab);
  }
  shell(.885,.934,-.7,27.38,9.36,roll,.97);
  shell(.923,.971,-.5,28.93,10.58,oxide,1.07);
  shell(.964,1,0,30,12.23,blackSteel,1.68);
  rib(.975,.993,2.16,25.84,12.13,.37,steel);
}

// Zarya 33. The narrow blued pressing has a long recessed guide, with a
// separate follower stud. A flanged heel exposes the crimson release tab.
function zarya(t){
  const point=(a,u)=>[21+u-18.2*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const cobalt=0x303c51, edge=0x596478;
  lips(21,-22,27,8.49,cobalt);
  shell(.059,.959,1.42,25.34,8.23,cobalt,2.61);
  shell(.079,.128,.64,26.27,8.82,steel,1.51);
  rib(.143,.848,7.26,15.72,8.17,.6,edge);
  rib(.171,.817,8.46,14.52,8.75,.33,ink);
  rib(.179,.842,19.48,21.92,8.17,.69,edge);
  const [x,y]=point(.737,11.49);
  t.stud(x,y,9.57,2.42,steel);
  if(t.studio){
    t.stud(x,y,9.79,1.61,bright);
    t.box(x-1.14,y-.32,2.28,.64,19.72,ink);
    for(const a of [.245,.433,.621,.809])witness(a,17.61,8.24,.99,bright);
  }
  shell(.872,.933,-.19,26.78,9.34,blue,1.18);
  shell(.927,.963,-.39,28.15,10.37,blackSteel,1.24);
  shell(.956,1,.2,31,12.19,oxide,1.68);
  rib(.965,.993,9.52,19.22,12.11,.39,0x803e36);
}

// Volna K. The broad inset runs down the side of the raked case. Two
// folded rails enclose a dark spring channel with a recessed brass stud.
function volna(t){
  const point=(a,u)=>[21+u-18*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const burnished=0x697278, graphite=0x343d44, ochre=0x936637;
  lips(21,-22,27,8.28,steel);
  shell(.061,.957,1.6,25.21,8.46,graphite,2.1);
  shell(.078,.117,.97,25.94,8.79,steel,1.55);
  rib(.138,.889,4.18,6.12,8.37,.87,burnished);
  rib(.179,.807,8.5,21.52,8.39,.54,steel);
  rib(.209,.778,9.91,20.16,8.87,.29,ink);
  rib(.241,.725,11.63,18.37,9.1,.36,0x2c3438);
  const [x,y]=point(.655,15);
  t.stud(x,y,9.65,3.04,blackSteel);
  t.stud(x,y,9.92,2.42,ochre);
  if(t.studio){
    witness(.655,15,9.94,1.31,0xb78f58);
    for(let i=0;i<5;i++){
      const a=.264+.064*i;
      rib(a,a+.017,11.57,18.42,9.42,.15,blue);
    }
    rib(.132,.16,8.62,15.76,8.43,.42,oxide);
    rib(.834,.855,7.93,18.21,8.46,.36,steel);
  }
  shell(.887,.924,-.86,26.47,9.81,steel,.9);
  shell(.913,.966,-.46,28.31,10.55,blue,1.21);
  shell(.945,1,0,30.31,12.5,oxide,1.83);
  t.box(20.45,-95.96,10.62,1.26,6.37,blackSteel);
}

// Spur .45. The box bends gently forward below the well. A heavy rolled
// steel spine and short reinforcing flutes end above the brass heel band.
function spur(t){
  const bend=a=>12*a*a-5*a;
  const point=(a,u)=>[154+u+bend(a),-14-73.62*a+.19*u*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const slate=0x404349, seam=0x666b6e, brass=0x917348;
  const n=t.studio?6:3;
  lips(154,-14,21,8.53,steel);
  shell(.062,.952,0,21,8.92,slate,1.91,n);
  shell(.106,.148,-1-bend(.148),21.49,9.32,oxide,.85);
  shell(.163,.208,-.31,21.26,9.18,seam,.91);
  rib(.217,.888,2.73,5.94,8.88,.9,seam,n);
  rib(.218,.89,15.52,18.01,8.83,.56,steel,n);
  for(const a of [.298,.476,.654]){
    rib(a,a+.078,6.37,14.81,8.85,.68,0x575d61);
    witness(a+.123,10.54,8.94,1.44,bright);
  }
  if(t.studio){
    rib(.264,.856,3.51,4.44,9.73,.14,bright,n);
    rib(.242,.263,6.25,14.92,8.82,.55,blue);
  }
  shell(.863,.91,-.49,21.76,9.79,blackSteel,1.11);
  shell(.898,.929,-.88,21.97,10.1,brass,.86);
  shell(.923,.973,-1.45,22.37,10.54,steel,1.11);
  shell(.962,1,-2,23,11.25,oxide,1.22);
}

// Rime Scout. A short, brushed box with a rolled shoulder. The pale
// bumper has a contrasting steel bead around its birch-colored insert.
function rime(t){
  const point=(a,u)=>[237+u+4*a,-14-44*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const pewter=0x778485, edge=0x919995, ash=0xafa98c;
  lips(237,-14,32,8.63,steel);
  shell(.107,.926,0,32,8.81,pewter,1.84);
  shell(.136,.196,-1.544,32.5,9.57,oxide,1.11);
  shell(.228,.272,-.59,32.32,9.11,edge,1.07);
  for(const u of [3.44,24.41])rib(.308,.789,u,u+4.15,8.74,.91,edge);
  rib(.333,.408,8.69,23.31,8.77,.69,bright);
  rib(.457,.755,9.2,22.8,8.77,.53,steel);
  for(const u of [12.44,19.56])witness(.604,u,9.35,1.71,alloy);
  if(t.studio){
    rib(.465,.503,9.75,22.25,9.26,.22,blue);
    rib(.769,.796,7.78,24.22,8.75,.63,edge);
  }
  shell(.806,.875,-.53,32.7,9.57,blackSteel,1.17);
  shell(.854,.965,-1.23,33.14,10.13,ash,1.46,1,'polymer');
  shell(.948,1,-1.57,34,10.8,blue,1.53);
  rib(.884,.919,5.56,26.45,10.04,.25,0x807969);
}

// Sleet LMG. Folded steel ammunition case with an exposed feed throat
// when loose. The receiver hides the upper insert on the seated version.
function sleet(t){
  const {box,panel,stud,studio,loose}=t;
  const point=(a,u)=>[187+u,-12-79*a];
  const {shell,rib}=pressing(t,point);
  const slate=0x4b6070, cold=0x647989, rivet=0x929d9a, web=0x585943;
  const latch=0x2b383e;
  shell(.092,.957,2,76,24.86,slate,4.61);
  shell(.064,.132,1,77,25.54,blackSteel,2.75);
  shell(0,.093,4.93,73.07,22.71,blue,2.6);
  if(loose){
    box(196,-13.11,49.03,4.11,31.7,blackSteel);
    box(201,-10.71,36.29,1.69,23.14,ink);
    for(const s of [-1,1])box(198,-11.62,39.47,2.62,2.43,steel,15.06*s);
  }
  shell(.119,.17,0,78,27.16,cold,3.06);
  for(const u of [6.07,66.38])rib(.182,.903,u,u+5.55,24.78,1.35,cold);
  for(const a of [.29,.48,.67]){
    rib(a,a+.075,14.32,63.67,24.78,1.12,cold);
    if(studio)rib(a+.038,a+.067,16.09,61.91,25.87,.18,slate);
  }
  shell(.89,.949,1.39,76.61,26.08,latch,3.52);
  shell(.938,1,.68,77.32,27.26,blackSteel,3.45);
  // Side catches and two khaki webbing loops are anchored to the lid.
  for(const side of [-1,1]){
    for(const x of [205.1,238.3]){
      box(x,-34,8.6,12.44,2.83,latch,side*26.04);
      panel([[x+.46,-29.77],[x+8.01,-29.77],[x+8.28,-37.49],[x+7.1,-40.81],
        [x+1.96,-40.81],[x+.39,-37.45]],1.42,web,side*27.79,false,'cloth');
      box(x+.17,-29.75,8.49,2.74,1.14,steel,side*27.54);
      if(studio)box(x+1.23,-39.73,5.36,.82,.41,0xada48a,side*28.27);
    }
    box(210,-78.17,32,8,1.23,ink,side*25.26);
    box(211.32,-76.92,29.14,5.61,1.17,0x979a84,side*25.83);
    if(studio){
      for(let i=0;i<6;i++)box(214+3.96*i,-76.13,i%2?.74:1.76,4.13,.52,latch,side*26.38);
      if(side===1)for(const y of [-45,-54,-63])box(187.79,y,2.14,4.25,24.42,latch);
    }
  }
  for(const x of [209.4,242.6])stud(x,-34.78,28.5,1.7,rivet);
  if(studio)for(const x of [196,256])for(const y of [-31.2,-76.6])
    stud(x,y,26.57,1.48,steel);
}

// Shrew PDW. A slim rearward bend, oxide case and the existing copper
// recognition band. The witness channel continues down the curved spine.
function shrew(t){
  const bend=a=>-4*a-2*a*a;
  const point=(a,u)=>[154+bend(a)+u,-14-65*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?5:3, phosphate=0x3c4448, rust=0xa55a38, copper=0xc58552;
  lips(154,-14,21,8.42,steel);
  shell(.069,.921,0,21,8.91,phosphate,1.51,n);
  shell(.09,.146,-.63,22-bend(.09),9.4,steel,1.39);
  shell(.217,.315,-.95,21.87,9.84,rust,1.34,1,'polymer');
  shell(.236,.267,-1.04,22,9.98,copper,1.49,1,'polymer');
  rib(.321,.862,2.22,5.78,8.85,1.03,steel,n);
  rib(.321,.864,16.87,19.74,8.85,.82,steel,n);
  rib(.364,.843,8.2,15.4,8.87,.58,oxide,n);
  for(const a of [.426,.542,.659,.774])witness(a,11.86,9.53,1.5,bright);
  if(t.studio){
    for(const a of [.438,.554,.671,.786])rib(a,a+.012,5.59,7.36,8.86,.31,alloy);
    rib(.718,.855,3.61,4.46,9.83,.21,bright);
  }
  shell(.875,.927,-.56,21.57,9.58,blue,1.37);
  shell(.914,.961,-1.57,22.48,10.39,steel,1.97);
  shell(.952,1,-2,22.79,11,oxide,2.13,1,'rubber');
  rib(.957,.992,3.21,16.24,10.94,.06,rust);
}

// Larch Match. Short steel double stack with a rolled, chamfered brass
// baseplate. A pair of nested stampings form each broad side panel.
function larch(t){
  const point=(a,u)=>[237+4*a+u,-14-50*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const titanium=0x657177, wall=0x435056, ochre=0x967647, brass=0xc19e71;
  lips(237,-14,32,8.52,bright);
  shell(.091,.899,0,32,8.92,wall,1.88);
  shell(.109,.185,-1.436,32.41,9.52,titanium,1.34);
  shell(.214,.269,-.67,32.59,9.54,blackSteel,1.61);
  rib(.284,.84,2.07,29.93,8.86,.42,titanium);
  rib(.32,.796,5.16,26.84,9.24,.51,blue);
  rib(.331,.787,6.87,9.53,9.68,.35,steel);
  for(const a of [.408,.537,.666])rib(a,a+.049,10.84,24.41,9.69,.54,titanium);
  for(const u of [4.19,27.78])witness(.731,u,9.42,1.08,alloy);
  if(t.studio){
    rib(.365,.38,11.73,22.67,9.71,.09,bright);
    rib(.751,.766,11.73,22.67,9.71,.09,bright);
    for(const a of [.414,.543,.672])rib(a,a+.013,11.56,23.35,10.2,.11,bright);
  }
  shell(.819,.885,-.41,32.84,9.62,blackSteel,1.16);
  shell(.871,.956,-1.6,33.41,10.19,ochre,1.69);
  shell(.893,.934,-1.82,33.67,10.42,brass,1.73);
  shell(.95,1,-2,34,10.8,oxide,1.77,1,'rubber');
  rib(.955,.985,8.31,23.27,10.7,.1,wall);
}

// Gilt. Wide satin magazine with a rolled feed mouth and seven stamped
// windows down each side. The gold lip stays below the grip.
function gilt(t){
  const point=(a,u)=>[20+u-15*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const gold=0xbb8b42, champagne=0xd4b57d, nickel=0x949d9c, heel=0x262328;
  lips(20,-22,28,9.67,steel);
  shell(.059,.938,0,27.69,9.68,bright,1.76);
  shell(.079,.136,-.49,28.24,10.31,nickel,1.26);
  rib(.175,.87,3.36,5.46,9.63,.67,steel);
  rib(.171,.886,9.92,20.69,9.63,.47,steel);
  rib(.175,.876,23.24,25.01,9.64,.62,nickel);
  for(let i=0;i<7;i++){
    const a=.219+.102*i;
    witness(a,15.37,10.15,1.83,nickel);
    if(t.studio)rib(a-.012,a+.008,19.81,21.4,10.06,.23,alloy);
  }
  shell(.878,.925,-.83,28.73,10.6,blackSteel,1.81);
  shell(.913,.968,-1.17,30.57,11.72,gold,2.13);
  shell(.923,.945,-1.31,30.68,11.94,champagne,2.27);
  shell(.959,1,-2,31.38,12.5,heel,2.66,1,'rubber');
  if(t.studio)for(let j=0;j<5;j++)rib(.968,.993,9.31+j*2.66,10.31+j*2.66,12.41,.08,steel);
}

// Harbour Tug. The wide curved box has raised marine-green side rails,
// a scalloped sight channel and a bright heel saddle over a rubber shoe.
function tug(t){
  const bend=a=>-6*a+13*a*a;
  const point=(a,u)=>[154+u+bend(a),-14-91*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?8:4, teal=0x34635d, salt=0x80948d, olive=0x4b5a54;
  lips(154,-14,21,9.11,steel);
  shell(.055,.935,0,21,9.31,blue,1.65,n);
  shell(.082,.136,-1-bend(.136),22,9.8,salt,1.32);
  shell(.183,.24,-.25,21.23,9.93,olive,1.35);
  for(const q of [2.15,16.36])rib(.249,.889,q,q+2.67,9.25,.87,teal,n,'polymer');
  rib(.26,.889,6.84,14.63,9.26,.56,oxide,n);
  for(let j=0;j<5;j++){
    const a=.279+j*.12;
    rib(a,a+.045,7.03,14.45,9.76,.58,steel);
    witness(a+.077,10.72,9.92,1.3,salt);
  }
  shell(.881,.932,-.88,21.95,10.08,teal,1.29);
  shell(.919,.967,-1.25,22.17,10.83,bright,1.51);
  shell(.96,1,-1.59,23,11.25,oxide,1.82,1,'rubber');
  rib(.963,.991,2.5,18.38,11.18,.07,teal);
}

// Fjord 10. The orange identification tab is part of the cold-weather
// shoe. Raised ribs flank a wide witness panel on the steel shell.
function fjord(t){
  const point=(a,u)=>[21+u-16*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const orange=0xcd6824, ice=0x879699, charcoal=0x2f373b;
  lips(21,-22,27,9.62,blue);
  shell(.062,.934,0,27,9.4,charcoal,1.97);
  shell(.123,.177,-.43,27.53,9.94,steel,1.26);
  for(const u of [2.37,20.91])rib(.202,.864,u,u+3.88,9.35,.68,steel);
  rib(.251,.825,8.22,18.7,9.34,.48,oxide);
  for(let j=0;j<6;j++){
    const a=.302+.092*j;
    witness(a,j%2?15.1:11.91,9.91,1.87,ice);
    if(t.studio)rib(a,a+.011,21.64,23.79,10,.24,alloy);
  }
  shell(.86,.943,-1.2,29.87,10.47,oxide,1.41,1,'rubber');
  shell(.921,.973,-1.56,30.16,11.45,orange,1.92,1,'polymer');
  shell(.962,1,-2,31,12.5,blackSteel,2.09,1,'rubber');
  for(const u of [3.53,23.15])rib(.937,.98,u,u+2.46,11.39,.74,charcoal);
}

// Dart Courier. A stepped, folded box with an orange corner stamp
// and two reinforcing beads running around the forward edge.
function dart(t){
  const point=(a,u)=>[154+u-6*a,-14-56*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const orange=0xc66b38, silver=0x919491;
  lips(154,-14,21,8.21,steel);
  shell(.082,.932,0,21,8.68,blue,1.68);
  shell(.176,.228,-.46,22+6*.176,9.72,silver,1.77);
  rib(.259,.81,2.11,10.58,8.65,.61,steel);
  rib(.271,.72,4.92,8.49,9.21,.58,bright);
  rib(.316,.803,13.25,18.78,8.61,.5,ink);
  for(const a of [.389,.523,.657,.766])witness(a,15.93,9.18,1.59,alloy);
  rib(.753,.812,2.72,9.74,9.01,.6,orange);
  if(t.studio)for(let j=0;j<3;j++)rib(.764,.801,4+j*1.7,4.78+j*1.7,9.58,.21,oxide);
  shell(.842,.92,-1.05,22.16,9.62,silver,1.73);
  shell(.916,1,-2,23,10.8,oxide,2.38,1,'rubber');
  rib(.942,.983,1.76,17.07,10.71,.09,orange);
}

// Morava 75. Polished double-stack sheet with a tapered shoulder, a
// pressed catch and alternating inspection holes over a slim blue heel.
function morava(t){
  const point=(a,u)=>[19+u-13*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const nickel=0x919998, blued=0x3a4856;
  lips(19,-22,29,9.11,bright);
  shell(.058,.255,.23,28.77,9.11,steel,2.54);
  shell(.226,.934,0,29,9.78,nickel,1.47);
  shell(.208,.254,-.56,29.59,9.92,blue,1.11);
  rib(.159,.212,3.65,13.42,9.04,.48,oxide);
  rib(.277,.867,2.11,5.49,9.74,.44,steel);
  rib(.277,.867,23.1,25.16,9.74,.33,alloy);
  rib(.294,.86,10,20.2,9.71,.41,bright);
  for(let j=0;j<9;j++)witness(.335+.059*j,j%2?17.22:13.11,10.17,1.51,steel);
  if(t.studio)for(let j=0;j<3;j++)rib(.44+j*.164,.452+j*.164,6.7,8.7,9.73,.24,blue);
  shell(.879,.939,-1.46,29.93,10.28,blued,1.72);
  shell(.932,.965,-2.17,30.26,11.43,steel,1.52);
  shell(.962,1,-3,30.3,12.5,blued,1.77,1,'polymer');
  rib(.971,.991,8.11,22.14,12.46,.04,alloy);
}

// Adler 45. A broad dark phosphate case, twin witness rows and a
// thick, olive-coloured rubber bumper with grip notches.
function adler(t){
  const point=(a,u)=>[18+u-13*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const olive=0x656947, green=0x878959, slate=0x454d50;
  lips(18,-22,30,9.77,steel);
  shell(.064,.891,0,30,10.21,slate,2.72);
  shell(.14,.225,-.74,30.88,10.56,oxide,1.83);
  rib(.254,.805,2.52,27.48,10.13,.36,blackSteel);
  for(const u of [3.22,23.37])rib(.273,.786,u,u+3.41,10.46,.59,steel);
  rib(.269,.791,13.77,16.23,10.46,.67,bright);
  for(let j=0;j<6;j++)for(const u of [10.11,19.89])witness(.311+j*.087,u,10.58,1.49,steel);
  shell(.819,.888,-.64,30.81,10.86,oxide,1.71);
  shell(.87,.952,-1.44,30.68,11.75,olive,2.21,1,'rubber');
  shell(.942,1,-2,30.94,12.5,oxide,2.32,1,'rubber');
  for(let j=0;j<5;j++)rib(.892,.953,5.73+j*3.87,7.94+j*3.87,11.71,.66,green);
}

// Jade 54. A long-shouldered blued single stack with a rolled spine,
// a pale catch, witness line and green enamel on the stamped base.
function jade(t){
  const point=(a,u)=>[22+u-16*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const jade=0x376657, mint=0x699080;
  lips(22,-22,26,8.14,bright);
  shell(.068,.939,0,26,8.39,blue,1.39);
  shell(.092,.131,-.5,26.42,8.82,steel,1.44);
  rib(.167,.264,11.71,24.64,8.31,.49,steel);
  rib(.173,.237,13.44,22.24,8.74,.41,ink);
  rib(.203,.878,1.41,6.76,8.32,.71,blackSteel);
  rib(.273,.849,8.42,15.37,8.31,.56,steel);
  rib(.296,.847,21.21,24.34,8.31,.69,bright);
  for(let j=0;j<5;j++)witness(.328+j*.111,11.87,8.92,1.83,alloy);
  if(t.studio)rib(.367,.751,17.19,18.31,8.36,.26,mint);
  shell(.868,.92,-.54,27.11,9.16,steel,1.38);
  shell(.915,.952,-1.73,28.47,10.72,jade,2.01,1,'polymer');
  shell(.948,.979,-2.42,29.91,11.79,mint,1.38);
  shell(.973,1,-3,30.52,12.5,blackSteel,1.56);
}

// Basin AR. A curved copper-brown pressing with two punched inspection
// marks. Each reinforcing flute follows the changing radius of the case.
function basin(t){
  const bend=a=>16*a+24*a*a;
  const point=(a,u)=>[208+u+bend(a),-14-77*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?8:4, copper=0xad7047, dark=0x4b4140, worn=0x71605a;
  lips(208,-14,32,8.53,blue);
  shell(.057,.947,0,32,9.23,dark,1.91,n);
  shell(.094,.16,-1-bend(.094),32.71,9.89,blackSteel,1.47);
  shell(.215,.26,-.52,32.58,9.97,copper,1.64);
  for(const u of [2.52,10.33,24.19])rib(.287,.89,u,u+4.86,9.13,.94,worn,n);
  rib(.304,.862,16.91,22.13,9.17,.53,oxide,n);
  for(const a of [.38,.49,.6,.71,.82])witness(a,19.53,9.78,1.63,bright);
  if(t.studio)for(const u of [4.34,11.93])witness(.817,u,10.14,1.51,copper);
  shell(.883,.943,-1.01,33.51,9.92,steel,1.39);
  shell(.93,.977,-1.64,33.8,10.62,copper,1.62);
  shell(.971,1,-2,34,11.25,oxide,2,1,'rubber');
}

// Crane 92. Staggered punch line in a grey steel shell. The sand-coloured
// heel projects beyond the lip at the front of the matching frame.
function crane(t){
  const point=(a,u)=>[18.5+u-13.5*a,-22-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const sand=0xbca071, stone=0x967c55, tin=0x6e7779;
  lips(18.5,-22,29.5,9.36,steel);
  shell(.055,.927,0,29.5,9.68,tin,1.84);
  shell(.134,.166,-.28,29.94,10.17,steel,1.17);
  rib(.207,.281,16.12,27.58,9.61,.47,blackSteel);
  rib(.169,.84,3.13,6.51,9.63,.56,bright);
  rib(.299,.823,9.43,24.53,9.63,.36,steel);
  rib(.336,.777,11.13,22.76,9.95,.41,blue);
  for(let j=0;j<8;j++)witness(.357+j*.056,j%2?19.32:14.24,10.39,1.67,bright);
  shell(.854,.936,-.39,30.68,10.31,blackSteel,1.66);
  shell(.902,.974,-1.24,30.53,11.63,sand,2.18,1,'polymer');
  shell(.963,1,-2,31.22,12.5,stone,2.23,1,'rubber');
  rib(.923,.949,6.17,22.26,11.61,.26,stone);
  if(t.studio)for(let j=0;j<3;j++)rib(.673+j*.059,.694+j*.059,24.49,27.97,9.65,.51,bright);
}

// Pike Eight. Low flush case with a folded spine, deep rectangular relief
// and a recessed batch tag set into the catch shoe.
function pike(t){
  const point=(a,u)=>[237+4*a+u,-14-35*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const shore=0x526564, zinc=0x8d9994, copper=0xb18c57;
  lips(237,-14,32,8.27,steel);
  shell(.132,.91,0,32,8.87,shore,1.59);
  shell(.166,.218,-1.664,32.51,9.51,blackSteel,1.34);
  rib(.307,.78,3.41,28.57,8.83,.56,zinc);
  rib(.34,.748,5.18,26.74,9.34,.32,blue);
  rib(.397,.623,7.15,24.86,9.61,.26,shore);
  for(const u of [9.94,22.16])witness(.516,u,9.96,1.34,alloy);
  shell(.79,.917,-.87,32.83,9.73,oxide,1.55);
  shell(.886,.962,-1.34,33.61,10.36,steel,1.87);
  shell(.946,1,-2,34,10.8,blackSteel,1.46,1,'rubber');
  rib(.891,.945,5.71,25.42,10.32,.37,copper);
  if(t.studio)for(let i=0;i<5;i++)rib(.899,.931,8.21+3.27*i,9.33+3.27*i,10.66,.11,blue);
}

// Anvil 60. A deep olive box with reinforced corners and an exposed bridge
// catch under the folded lid. The feed throat disappears into the host.
function anvil(t){
  const {box,stud,panel,loose,studio}=t;
  const olive=0x5e644c,khaki=0x838569,moss=0x464c39,copper=0xa57a52;
  const point=(a,u)=>[187+u,-12-91*a];
  const {shell,rib,lips}=pressing(t,point);
  shell(.084,.965,2,76,24.36,olive,4.12);
  shell(0,.101,7,71,20.27,blackSteel,3.18);
  if(loose)lips(199,-9,51,15,steel);
  shell(.085,.158,0,78,27.03,moss,4);
  shell(.127,.147,0,78,27.67,steel,3);
  for(const u of [4,64])rib(.167,.94,u,u+10,24.22,1.87,khaki);
  for(const u of [14,59])rib(.22,.868,u,u+5,24.11,1.1,moss);
  shell(.908,.951,.86,77.14,25.83,steel,3.8);
  shell(.946,1,.23,77.77,27.48,ink,3.21,1,'rubber');
  for(const side of [-1,1]){
    const at=(x,y,w,h,d,c,z)=>box(x,y,w,h,d,c,side*z);
    at(212,-51,27,26,1.98,moss,24.68);
    at(216,-46,19,18,3.52,blackSteel,25.78);
    at(218,-42,15,12,2.41,olive,26.88);
    at(215,-31,21,4,2.73,bright,27.12);
    at(217,-48,17,4,2.86,steel,27.02);
    at(213,-76,25,14,1.68,ink,24.87);
    at(215,-74,21,10,1.43,khaki,25.64);
    if(studio)for(let j=0;j<5;j++)at(217+j*3.76,-72,1.56,5.53,.73,moss,26.63);
    for(const x of [196,249]){
      panel([[x,-32],[x+5,-32],[x+7,-83],[x-2,-83]],2.26,moss,side*26.57,false,'cloth');
      if(studio)for(const y of [-79,-39])at(x+.04,y,5.28,1,.43,khaki,27.76);
    }
  }
  stud(225.5,-37.54,28.5,3.65,steel);stud(225.5,-37.54,28.5,1.83,copper);
  for(const x of [198,251])for(const y of [-29,-88])stud(x,y,27.88,2.01,bright);
}

// Hail 50. A blue-grey pressed shell with flared lower seam and diagonal
// ribs flanking a narrow central panel. Twin latches sit under the lid.
function hail(t){
  const {box,panel,stud,studio,loose}=t;
  const storm=0x4c6274,cold=0x7da3b9,night=0x2a3842;
  const point=(a,u)=>[187+u,-12-88*a];
  const {shell,rib,lips}=pressing(t,point);
  shell(.103,.931,2,76,24.76,storm,5.37);
  shell(0,.103,5,72,20.68,blue,2.67);
  if(loose)lips(202,-9,49,14.8,bright);
  shell(.071,.135,1,77,25.47,blackSteel,3.92);
  shell(.128,.178,0,78,27.23,cold,4.62);
  shell(.871,.933,1.33,76.67,25.53,night,4.4);
  shell(.919,.946,.29,77.71,26.67,cold,3.82);
  shell(.943,1,.16,77.84,27.11,blue,3.27);
  rib(.204,.834,33,45,24.61,1.53,night);
  rib(.278,.759,36,42,26.04,.45,steel);
  for(const s of [-1,1])for(const dir of [-1,1]){
    for(let i=0;i<4;i++){
      const y=-40-i*12,u=226+dir*10,v=226+dir*29;
      panel([[u,y],[v,y+6],[v,y+1],[u,y-5]],2.81,night,s*25.1);
      panel([[u,y],[v,y+6],[v,y+4],[u,y-2]],1.14,cold,s*26.04);
    }
    const x=226+dir*21;
    box(x-5,-36,10,11,3.13,ink,26.24*s);
    box(x-3.57,-34.74,7.14,7.16,2.34,steel,27.28*s);
    if(studio)box(x-2.1,-32.34,4.2,1.31,.43,cold,28.24*s);
  }
  for(const x of [205,247])stud(x,-26.54,28.5,1.91,alloy);
  for(const a of [.34,.47,.6,.73])stud(226,-12-88*a,26.76,1.51,ink);
}

// Spire S8. Shallow, rearward-swept magazine with a blued shoulder,
// twin vertical flutes and bright guide rails over a recessed shoe.
function spire(t){
  const point=(a,u)=>[214-5*a+u,-14-51*a];
  const {shell,rib,witness,lips}=pressing(t,point);
  const indigo=0x3b495c,brass=0xb18c59;
  lips(214,-14,32,8.41,steel);
  shell(.091,.923,0,32,8.83,indigo,1.75);
  shell(.116,.194,-.46,32.46,9.26,steel,1.51);
  shell(.208,.263,-.37,32.37,9.22,ink,1.67);
  for(const u of [3.32,23.94]){
    rib(.304,.816,u,u+4.76,8.71,.89,steel);
    rib(.319,.796,u+.75,u+3.91,9.51,.24,bright);
  }
  rib(.372,.766,10.82,21.18,8.66,.53,blue);
  for(const a of [.442,.576,.71])witness(a,16,9.26,1.34,alloy);
  shell(.84,.924,-1.2,33.2,9.78,blackSteel,1.5);
  shell(.909,.943,-1.69,33.73,10.23,brass,1.57);
  shell(.935,1,-2,34,10.8,ink,1.92,1,'rubber');
}

// Slate Patrol 25. Cold-blue steel pressing, twin deep strengthening
// channels and a broad scallop between two layers of rubber at the foot.
function slate(t){
  const point=(a,u)=>[208+4*a*a+u,-14-67*a];
  const {shell,lips,rib,witness}=pressing(t,point),n=t.studio?6:3;
  const ocean=0x37516d, zinc=0x7c91a0, inset=0x213446;
  lips(208,-14,32,8.42,blue);
  shell(.061,.946,0,32,8.69,ocean,1.27,n);
  shell(.12,.17,-1.0576,32.87,9.33,zinc,1.64);
  shell(.31,.37,-.62,32.52,9.07,inset,1.78);
  for(const u of [3.41,20.18]){
    rib(.37,.865,u,u+8.6,8.56,.72,zinc,n);
    rib(.409,.844,u+.78,u+7.82,9.16,.47,inset,n);
    rib(.437,.82,u+1.66,u+6.92,9.53,.19,blue,n);
  }
  for(let i=0;i<4;i++)witness(.465+i*.115,16.11,8.72,1.42,bright);
  shell(.847,.935,-.68,32.77,9.52,blue,1.71);
  shell(.916,.98,-2.16,33.9,10.51,oxide,1.83,1,'rubber');
  shell(.98,1,-2.16,34,10.8,blackSteel,1.83);
  rib(.924,.976,7.22,24.22,10.46,.22,ocean);
  if(t.studio)for(let j=0;j<4;j++)rib(.94,.966,10+j*3.68,11.93+j*3.68,10.63,.16,zinc);
}

// Ash .338. Shallow mountain-rifle magazine, a bright steel throat,
// pressed oval ribs and a pale ash-grain stop plate over a dark heel.
function ash(t){
  const point=(a,u)=>[237+u,-14-31*a];
  const {shell,lips,rib,witness}=pressing(t,point);
  const clay=0xb89763, smoke=0x434a44, sand=0xe3cb9b;
  lips(237.21,-14,35.58,8.56,bright);
  shell(.144,.888,0,36,8.81,smoke,1.47);
  shell(.206,.279,-.91,36.88,9.12,blue,1.52);
  rib(.433,.754,3.66,32.4,8.55,.83,oxide);
  rib(.468,.704,4.62,31.48,9.33,.47,steel);
  for(const u of [7.84,17.61,27.38])witness(.58,u,9.81,1.23,alloy);
  shell(.735,.832,-.87,36.45,9.5,oxide,1.33);
  shell(.804,.935,-1,38,10.63,clay,2.21,1,'wood');
  shell(.935,1,-.72,37.67,10.8,smoke,1.94,1,'rubber');
  if(t.studio)for(let i=0;i<3;i++)rib(.829+i*.032,.841+i*.032,4.61+i*3,31.19-i*2,10.61,.12,sand);
}

// The Final Stamp 15. Russet dressing over a black curved body, golden
// trim lines flanking the registrar's punched seal and scalloped lock.
function registrar(t){
  const point=(a,u)=>[208+u+4*a,-14-53*a];
  const {shell,lips,rib,witness}=pressing(t,point);
  const gold=0xc4a164,japan=0x72352c, lacquer=0x492a27;
  lips(208,-14,32,8.47,steel);
  shell(.074,.937,0,32,8.83,oxide,1.27);
  shell(.12,.164,-1.48,32.71,9.31,steel,1.69);
  rib(.358,.89,1.21,30.66,8.57,.73,lacquer);
  rib(.374,.852,4.26,27.74,9.22,.48,japan);
  for(const u of [2.21,28.36])rib(.383,.845,u,u+1.39,9.18,.43,gold);
  for(const [r,z,c] of [[9.14,9.86,ink],[8.01,10,gold],[6.11,10.16,oxide],[4.6,10.34,japan]]){
    t.stud(226.42,-46.14,z,r,c);
  }
  t.box(224.15,-48.37,4.72,4.71,21.01,gold);
  shell(.856,.942,-.66,32.61,9.55,blackSteel,1.36);
  shell(.901,.938,-1.1,33.19,10.08,gold,1.57);
  shell(.938,1,-2.12,34,10.8,oxide,2.03);
  for(const u of [8.3,23.7])witness(.804,u,9.74,1.21,gold);
}

// Breakwater 26. Curved marine-grey box with a rolled brass locking
// collar, sealed side rails and a thick ribbed weatherproof foot.
function breakwater(t){
  const point=(a,u)=>[208+16*a*a+u,-14-80*a];
  const {shell,lips,rib,witness}=pressing(t,point),n=t.studio?8:3;
  const sea=0x465c62,patina=0x30484f,gilt=0xb99559,zinc=0x77888a;
  lips(208.34,-14,31.25,8.31,bright);
  shell(.061,.953,0,32,8.83,sea,1.71,n);
  shell(.12,.17,-1.2304,32.73,9.51,patina,1.32);
  shell(.188,.227,-.63,32.42,9.29,gilt,1.73);
  for(const u of [2.13,24.37]){
    rib(.275,.876,u,u+5.83,8.63,.86,patina,n);
    rib(.312,.856,u+1.25,u+4.46,9.32,.45,zinc,n);
  }
  rib(.357,.83,10.54,21.52,8.62,.53,oxide,n);
  rib(.387,.81,11.22,20.78,8.92,.47,patina,n);
  for(let i=0;i<5;i++)witness(.431+.086*i,16.01,9.45,1.42,zinc);
  shell(.864,.913,-.65,32.65,9.43,patina,1.64);
  shell(.905,.937,-1.22,33.45,10.13,gilt,1.43);
  shell(.937,.992,-2.14,34,10.53,oxide,1.63,1,'rubber');
  shell(.992,1,-2.14,34,10.8,oxide,1.63);
  if(t.studio)for(let j=0;j<5;j++)rib(.947,.989,3.34+5.49*j,5.16+5.49*j,10.49,.23,blackSteel);
}

// Separate selectors keep the shorter issue and reserve bodies independent.
export const extendedFittings={...finchReserves(pressing),...waspReserves(pressing),...cairnMagazines(pressing),'long-carbine-larch':larchXL,...canterMagazines(pressing),...carriageMagazines(pressing),...longspurMagazines(pressing),...stampMagazines(pressing),...ashMagazines(pressing)};

// Larch Match XL. The club's longer magazine has a brushed outer
// sleeve, a pair of embossed skis and a brass competition bumper.
function larchXL(t){
  const aluminium=0x8a9b9e,bronze=0x936a39,gold=0xd49a51,rim=0x434e51;
  const point=(a,u)=>[237+4*a+u,-14-74*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  lips(237,-14,32,8.6,bright);
  shell(.061,.907,0,32,8.91,blue,2.16);
  shell(.081,.144,-1.324,32.41,9.57,steel,1.47);
  shell(.159,.198,-.8,32.61,9.86,oxide,1.61);
  shell(.213,.261,-.47,32.22,9.87,aluminium,1.84);
  rib(.272,.862,1.33,30.67,8.83,.59,steel);
  rib(.304,.832,3.41,28.59,9.34,.66,rim);
  for(const u of [5.36,22.44]){
    rib(.328,.794,u,u+4.24,9.92,.46,aluminium);
    if(t.studio)rib(.344,.779,u+.72,u+2.54,10.31,.17,bright);
  }
  rib(.317,.77,12.36,19.64,9.94,.33,blackSteel);
  for(const a of [.39,.482,.574,.666,.758])witness(a,16,10.23,1.63,aluminium);
  rib(.814,.849,11,21,9.94,.57,bronze);
  shell(.856,.909,-.51,32.67,9.82,oxide,1.12);
  shell(.891,.943,-1.69,33.33,10.28,bronze,1.86);
  shell(.911,.945,-1.82,33.69,10.52,gold,1.73);
  shell(.942,1,-2,34,10.8,oxide,1.91,1,'rubber');
  rib(.951,.99,8.36,23.64,10.7,.1,rim);
}
