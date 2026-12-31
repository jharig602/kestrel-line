import {gunSafe,pistolCase} from './armsContainers.js';
import {containerSkins} from './specimen.js';
import { THREE, matrixAt } from './surface.js';
const tube=new THREE.CylinderGeometry(.5,.5,1,12);
const sleeve=new THREE.CylinderGeometry(.5,.5,1,12,1,true);
const binding=sleeve.clone().rotateZ(Math.PI/2);
const roll=tube.clone().rotateZ(Math.PI/2);
const soft=new THREE.SphereGeometry(.5,10,6);
const taperedPail=new THREE.CylinderGeometry(.5,.407,1,12);
const pailBand=new THREE.CylinderGeometry(.5,.481,1,12,1,true);
const front=[0,1],back=[0,-1];
const grip=new THREE.CylinderGeometry(.5,.5,1,8);
const hinge=grip.clone().rotateZ(Math.PI/2);
const stampColors=new Map();
const plank=new THREE.BoxGeometry(1,1,1);
const wheel=new THREE.RingGeometry(.398,.5,16).rotateX(-Math.PI/2);
const dial=grip.clone().rotateX(Math.PI/2);
const gusset=[-1,1].map(s=>new THREE.SphereGeometry(.5,10,3,0,Math.PI*2,0,Math.PI/2).rotateZ(-s*Math.PI/2));
const socket=new THREE.CylinderGeometry(.5,.5,1,6,1,true);
const socketLip=new THREE.RingGeometry(.275,.5,6,1,-Math.PI/2).rotateX(-Math.PI/2);
const hingeBarrel=new THREE.CylinderGeometry(.5,.5,1,8,1,true).rotateZ(Math.PI/2);

// All models share the floor's static prop buffer. Coordinates are local to
// the searchable tile. Use broad lid shapes for the steep raid camera.
const steel='#a3aaa5', dark='#20292e', brass='#dfad56', paper='#ded4ae';
const pair=[-1,1];

export function container(b,c,a,model=c.kind) {
  const sin=Math.sin(a), cos=Math.cos(a);
  const textile=['pack','trauma','duffel','roll','magazines','belt'].includes(model);
  const timber=['crate','pallet','wardrobe','archive','card','ordnance'].includes(model);
  const finish=(start,col)=>{
    const kind=col===brass||col===steel?5:col===dark?7:
      col===paper?4:textile?4:timber?6:2;
    b.finish(start,kind===5||kind===7||col===paper?kind:10+(containerSkins[model]?.[0]??5));
  };
  function part(x,y,z,w,h,d,colour,turn=0) {
    const start=b.uv.length;
    b.box(c.x+x*cos+z*sin,y,c.y-x*sin+z*cos,w,h,d,colour,a+turn,.27);
    finish(start,colour);
  }
  // Printed labels, panel seams and pressed ribs use the same local axes
  // and material tags as the casing. Only the exposed face is required.
  function stamp(x,y,z,w,d,colour,wall=null,skew=0){
    if(!stampColors.has(colour))stampColors.set(colour,new THREE.Color(colour).toArray());
    const [nx,nz]=wall||front;
    const point=(u,v)=>{
      const across=(u*w+v*skew)*.5;
      const px=x+nz*across,pz=wall?z-nx*across:z-v*d*.5;
      return [c.x+px*cos+pz*sin,wall?y+v*d*.5:y,c.y-px*sin+pz*cos];
    };
    const start=b.uv.length;
    b.quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1),
      wall?[nx*cos+nz*sin,0,nz*cos-nx*sin]:[0,1,0],[[0,0],[1,0],[1,1],[0,1]],stampColors.get(colour));
    finish(start,colour);
  }
  // Hardware and inspection marks vary by position but remain stable on reopening.
  const serial=Math.abs(Math.floor(c.x*71+c.y*131));
  const enamel=['#344b59','#38584f','#984830','#4d5357'][serial%4];
  // The brass latch and blue enamel seal mark a searchable container.
  // Its other fittings reflect the way that particular box opens.
  const seal=(x,h,z)=>{
    part(x,h,z,.18,.025,.126,dark);
    part(x,h+.025,z,.139,.012,.091,brass);
    part(x,h+.037,z,.092,.009,.048,'#264b56');
    // Rolled hinge and numbered tumbler notches follow the clasp axis.
    round(roll,x,h+.049,z-.054,.169,.028,.028,steel);
    for(let j=-1;j<=1;j++)part(x+j*.026,h+.049,z,.011,.007,.031,serial%2?paper:brass);
    // Enamel inset, clasp tongue and the two ends of the hinge pin.
    for(const side of pair)part(x+side*.071,h+.038,z,.017,.009,.091,steel);
    part(x,h+.041,z+.041,.043,.009,.038,brass);
  };
  // Smaller inspection latch. Keep the pin, raised brass case and blue
  // enamel readable from above without building six separate metal bars.
  function latch(x,y,z){
    part(x,y,z,.18,.025,.126,dark);
    part(x,y+.025,z,.139,.012,.091,brass);
    stamp(x,y+.039,z,.092,.048,'#264b56');
    round(hinge,x,y+.049,z-.054,.169,.028,.028,steel);
    for(let i=-1;i<=1;i++)stamp(x+i*.026,y+.041,z,.011,.031,brass);
    for(const side of pair)stamp(x+side*.057,y+.04,z,.015,.086,steel);
  }
  // Pressed steel returns are visible on the side of a locker when a
  // room can only be approached from the east or west.
  function louvers(at,height,depth){
    for(const s of pair){
      stamp(s*at,height/2,0,depth-.064,height-.116,'#445a61',[s,0]);
      for(const h of [.19,.272,height-.272,height-.19]){
        stamp(s*(at+.001),h,0,depth*.64,.035,dark,[s,0]);
        stamp(s*(at+.002),h+.024,0,depth*.64,.013,steel,[s,0]);
      }
      stamp(s*at*.73,height/2,-depth/2-.003,.039,height-.15,'#506069',back);
    }
  }
  function round(geo,x,y,z,w,h,d,colour) {
    const start=b.uv.length;
    b.add(geo,matrixAt(c.x+x*cos+z*sin,y,c.y-x*sin+z*cos,w,h,d,a),colour,.27);
    finish(start,colour);
  }
  // Square-cut edges on timber decks and crating. Reserve the rounded
  // bevels for load-bearing corners rather than every individual slat.
  const board=(x,y,z,w,h,d,col)=>round(plank,x,y+h*.5,z,w,h,d,col);
  const cylinder=(x,y,z,d,h,colour)=>round(tube,x,y+h/2,z,d,h,d,colour);
  const cross=(y,z,w)=>{
    part(0,y,z,w,.021,w/3,'#fff6de');
    part(0,y+.002,z,w/3,.021,w,'#fff6de');
  };
  const start=b.p.length;
  switch(model) {
    case 'gunSafe': gunSafe({part,round,cylinder,seal,serial}); break;
    case 'pistolCase': pistolCase({part,round,roll,cylinder,seal}); break;
    // Canvas webbing follows the rounded ends. The medic's bag has side
    // pockets, reflective tape and a first-aid patch instead of a top zip.
    case 'duffel': case 'trauma': {
      const med=model==='trauma',cloth=med?'#c0432b':['#938053','#607552','#477677'][serial%3];
      const strap=med?'#ead7b3':'#393f2d',welt=med?'#872f21':'#373f32';
      round(roll,0,.225,0,.72,.44,.56,cloth);
      for(const s of pair){
        round(gusset[s>0?1:0],.343*s,.223,0,.286,.427,.538,cloth);
        round(binding,.222*s,.235,0,.074,.468,.588,strap);
        round(binding,.342*s,.225,0,.026,.448,.567,welt);
        part(s*.213,.292,.244,.09,.085,.038,steel);
        stamp(s*.213,.327,.265,.056,.043,dark,front);
        part(s*.145,.429,.11,.052,.057,.067,dark);
        stamp(s*.222,.47,0,.029,.061,welt);
        stamp(s*.222,.251,-.294,.042,.035,steel,back);
      }
      round(hinge,0,.488,.11,.336,.05,.074,dark);
      stamp(0,.513,.109,.184,.026,strap);
      if(med){
        // Two elastic loops restrain the red and white dressing rolls.
        part(0,.073,.26,.51,.216,.132,welt);
        stamp(0,.29,.286,.441,.075,dark);
        for(const s of pair){
          round(hinge,s*.102,.311,.283,.181,.059,.07,s>0?'#fbf3d5':'#de7239');
          part(.11*s,.339,.283,.034,.008,.077,strap);
          stamp(s*.175,.215,.3285,.085,.035,'#f0d56b',front);
        }
        stamp(0,.169,.327,.059,.14,strap,front);
        stamp(0,.176,.3285,.166,.052,strap,front);
        part(0,.43,-.061,.287,.023,.235,welt);
        cross(.454,-.058,.208);
      }else{
        // Brass zip and offset slider. A leather luggage ticket is
        // retained by the front sleeve rather than floating over the bag.
        part(0,.445,0,.68,.018,.04,'#c9aa74');
        part(-.315,.463,.02,.052,.014,.08,steel);
        stamp(-.315,.478,.032,.025,.028,dark);
        for(let i=-4;i<=4;i++)stamp(i*.037,.464,0,.013,.027,dark);
        part(0,.143,.249,.315,.153,.084,welt);
        stamp(0,.216,.292,.265,.104,'#916442',front);
        stamp(-.04,.217,.293,.15,.068,'#dcc592',front);
        stamp(-.04,.224,.294,.107,.015,dark,front);
      }
      latch(.02,.39,.174);
      break;
    }
    case 'drum':
      cylinder(0,0,0,.77,.88,'#246e7a');
      for(const h of [.01,.28,.61,.866])cylinder(0,h,0,.824,.047,h>.8?steel:dark);
      cylinder(0,.909,0,.744,.012,'#498991');
      cylinder(.19,.921,.13,.107,.029,brass);
      stamp(.19,.952,.13,.069,.021,dark);
      // The vent plug sits opposite the fill bung, clear of the shipping tag.
      round(grip,-.157,.933,-.217,.077,.024,.077,steel);
      stamp(-.157,.947,-.217,.043,.023,dark);
      stamp(0,.924,-.048,.448,.117,paper,null,.103);
      for(let i=0;i<5;i++)stamp(-.113+.038*i,.926,-.049,.016,.08,dark,null,.071);
      for(const s of pair){
        stamp(0,.46,.386*s,.156,.165,paper,[0,s]);
        stamp(0,.465,.389*s,.095,.072,enamel,[0,s]);
      }
      latch(-.14,.92,.19);
      break;
    case 'pallet':
      // Three exposed runners, deck boards and paper-wrapped freight.
      for(const s of [-1,0,1])board(s*.377,0,0,.113,.144,.86,'#785638');
      for(let i=0;i<4;i++)board(0,.137,-.324+i*.216,.965,.071,.21,i%2?'#cba46f':'#b18257');
      for(const s of pair){
        part(s*.221,.21,0,.43,.32,.766,s>0?'#c69158':'#ad794a');
        part(0,.53,s*.18,.826,.17,.337,s<0?'#a17b57':'#d0ae79');
        stamp(.438*s,.371,0,.064,.306,'#e1c395',[s,0]);
        stamp(0,.617,s*.35,.071,.149,'#edce96',[0,s]);
        stamp(0,.701,s*.181,.071,.327,'#ebce9f');
        stamp(0,.703,s*.181,.009,.317,'#866340');
        for(const t of pair){
          stamp(.222*t,.372,.385*s,.046,.301,'#e5c896',[0,s]);
          stamp(.273*t,.587,.35*s,.05,.112,dark,[0,s]);
          part(.273*t,.697,s*.304,.078,.022,.093,dark);
        }
        board(s*.273,.176,0,.05,.55,.8,'#27564b');
        stamp(s*.273,.728,0,.013,.773,'#9cbaa2');
        part(0,.721,s*.221,.885,.023,.054,'#427666');
        stamp(s*.439,.489,.22,.063,.389,dark,[s,0]);
      }
      part(-.063,.746,.015,.258,.013,.166,paper,.12);
      stamp(-.106,.76,.004,.11,.091,'#985434');
      for(let j=0;j<5;j++)stamp(-.02+j*.014,.761,.008,j%2?.006:.011,.09,dark);
      latch(.239,.74,.19);
      break;
    case 'trunk':
      // Leather lid, riveted corner shoes and straps that wrap the case.
      part(0,.035,0,.913,.423,.64,'#773e2e');
      part(0,.277,0,.926,.037,.658,'#d39a55');
      for(const s of pair){
        part(s*.29,0,0,.083,.483,.671,'#bb8452');
        part(s*.29,.214,.337,.112,.145,.019,brass);
        stamp(s*.29,.295,.3485,.071,.081,dark,front);
        stamp(s*.29,.21,-.3375,.079,.329,'#92532d',back);
        for(const t of pair){
          part(s*.419,.395,t*.287,.092,.086,.087,brass);
          stamp(s*.419,.483,t*.287,.031,.031,dark);
          stamp(s*.29,.485,t*.191,.026,.022,brass);
        }
        part(s*.136,.456,0,.059,.073,.074,brass);
        stamp(.458*s,.181,0,.272,.079,dark,[s,0]);
        stamp(.46*s,.22,0,.31,.026,steel,[s,0]);
      }
      part(0,.511,0,.31,.051,.08,dark);
      stamp(0,.564,0,.172,.048,'#92543a');
      part(-.153,.46,-.172,.179,.015,.129,paper,.35);
      stamp(-.154,.477,-.172,.109,.022,dark,null,.011);
      stamp(0,.153,.322,.144,.066,brass,front);
      latch(.14,.46,.18);
      break;
    case 'pack':
      part(0,0,-.051,.556,.666,.402,'#706f48');
      part(0,.098,.17,.484,.401,.209,'#8b8757');
      round(roll,0,.662,0,.746,.323,.334,'#be783b');
      for(const s of pair){
        // A rolled bed mat held by two cinches above the bottle pockets.
        round(binding,s*.211,.662,0,.069,.345,.356,dark);
        part(s*.211,.809,0,.092,.025,.107,brass);
        stamp(s*.211,.8345,0,.058,.066,dark);
        stamp(s*.211,.8345,.048,.022,.011,steel);
        stamp(s*.375,.662,0,.185,.028,'#78482e',[s,0]);
        cylinder(s*.316,.067,.032,.164,.323,'#546147');
        round(grip,s*.316,.411,.032,.13,.045,.13,steel);
        part(s*.146,.119,.256,.058,.469,.056,dark);
        part(s*.146,.379,.285,.09,.073,.021,brass);
        stamp(s*.146,.416,.2975,.058,.04,dark,front);
        // Shoulder straps continue around to the wearer's back.
        stamp(s*.121,.331,-.254,.076,.525,dark,back,s*.068);
        stamp(s*.117,.188,-.2555,.088,.041,brass,back);
      }
      stamp(0,.301,.277,.183,.051,'#c0b37d',front);
      part(0,.499,.209,.196,.011,.112,dark);
      latch(0,.51,.209);
      break;
    case 'cooler':
      // Two recessed cup wells, a folded carry bail, ribbed insulation
      // and a broad rubber seal visible under the lid from every side.
      part(0,0,0,.806,.448,.615,'#227692');
      part(0,.413,0,.836,.042,.639,dark);
      part(0,.45,0,.87,.097,.663,'#ede4cf');
      for(const s of pair){
        part(s*.432,.203,0,.057,.285,.079,steel);
        stamp(s*.4605,.281,0,.049,.045,dark,[s,0]);
        for(let j=-1;j<=1;j++)stamp(.404*s,.21,j*.136,.038,.34,'#195567',[s,0]);
        cylinder(s*.265,.547,-.152,.173,.018,'#798b8c');
        round(grip,s*.265,.567,-.152,.123,.011,.123,dark);
        part(.251*s,.344,.317,.082,.154,.026,'#225062');
        stamp(.251*s,.387,.3315,.056,.082,steel,front);
        round(hingeBarrel,.224*s,.444,-.306,.164,.044,.047,steel);
      }
      stamp(0,.549,-.154,.22,.126,'#bdc4ad');
      stamp(0,.55,-.154,.181,.071,'#276b86');
      part(0,.55,.073,.837,.045,.075,'#345981');
      round(hinge,0,.572,.073,.279,.061,.085,dark);
      stamp(0,.242,.309,.228,.124,'#19485f',front);
      for(let i=-1;i<=1;i++)stamp(.061*i,.238,.31,.035,.071,'#e0ecda',front,.028);
      latch(0,.55,.215);
      break;
    case 'tube':
      // Three screw lids with hoop clamps, gasket collars and serial tabs.
      for(const [x,z,h] of [[-.179,-.14,.768],[.18,-.14,.694],[0,.17,.584]]){
        cylinder(x,0,z,.343,h,'#535e39');
        round(sleeve,x,h-.101,z,.36,.058,.36,brass);
        round(sleeve,x,.076,z,.352,.05,.352,dark);
        cylinder(x,h,z,.359,.048,dark);
        cylinder(x,h+.048,z,.303,.026,'#889051');
        part(x,h+.074,z,.196,.025,.044,steel);
        for(const s of pair)stamp(x+.111*s,h+.076,z,.031,.091,brass);
        stamp(x,h+.101,z,.113,.024,dark);
        stamp(x,h-.189,z+.173,.075,.081,brass,front);
      }
      latch(0,.657,.219);
      break;
    case 'belt':
      part(0,0,0,.764,.331,.419,'#45503c');
      part(0,.328,0,.793,.052,.443,'#6f783f');
      part(-.192,.38,0,.256,.021,.146,dark);
      // Linked brass stock lies in the webbing recess across the lid.
      stamp(.152,.381,0,.381,.335,dark);
      for(let i=0;i<6;i++){
        const x=.012+i*.056;
        part(x,.38,0,.041,.039,.283,brass);
        stamp(x,.421,-.056,.047,.057,dark);
        stamp(x,.422,.102,.049,.015,'#ae7034');
        stamp(x,.421,-.117,.021,.058,'#c77639');
      }
      for(const s of pair){
        stamp(s*.264,.163,-.211,.077,.302,dark,back);
        stamp(s*.384,.213,0,.241,.076,dark,[s,0]);
        stamp(s*.386,.25,0,.278,.022,steel,[s,0]);
        stamp(s*.264,.163,.211,.077,.302,dark,front);
        stamp(s*.264,.235,.213,.097,.061,steel,front);
        stamp(s*.264,.235,.215,.064,.033,dark,front);
      }
      stamp(0,.165,.211,.2,.041,brass,front);
      seal(-.19,.394,0);
      break;
    case 'ordnance':
      part(0,0,0,.927,.476,.574,'#645331');
      for(const s of pair){
        part(0,.476,s*.15,.934,.079,.289,'#8d864f');
        part(.37*s,0,0,.091,.603,.651,'#555e42');
        part(.37*s,.41,.329,.117,.11,.033,steel);
        stamp(.37*s,.465,.347,.067,.038,dark,front);
        stamp(.465*s,.301,0,.246,.08,dark,[s,0]);
        stamp(.466*s,.348,0,.289,.028,steel,[s,0]);
        stamp(0,.243+s*.11,-.289,.89,.012,dark,back);
        // Recessed board joints and paired brads on each keeper.
        stamp(0,.243+s*.11,.289,.891,.012,dark,front);
        stamp(0,.557,s*.15,.898,.009,'#5a5034');
        for(const t of pair)stamp(.37*s,.605,.247*t,.034,.031,steel);
        stamp(.16*s,.559,0,.052,.42,brass,null,.251*s);
      }
      part(0,.555,0,.19,.029,.141,dark);
      for(let i=-2;i<=2;i++)stamp(i*.042,.341,.29,.022,.07,brass,front);
      seal(0,.584,0);
      break;
    case 'magazines':
      part(0,0,0,.722,.245,.32,'#4c5238');
      for(const s of [-1,0,1]){
        const x=s*.244;
        part(x,.061,0,.222,.331,.359,'#8a8456');
        part(x,.392,0,.204,.053,.295,dark);
        part(x,.20,.176,.064,.268,.046,'#b0a270');
        // Pull tapes over the flap, folded round the front snap.
        stamp(x,.447,-.014,.064,.266,brass);
        stamp(x,.449,-.046,.02,.135,dark);
        stamp(x,.286,.2005,.051,.049,dark,front);
        for(const t of pair)stamp(x+.073*t,.237,.183,.017,.274,'#594f34',front);
        stamp(x,.252,-.181,.085,.239,dark,back);
      }
      latch(0,.383,.127);
      break;
    case 'firstAid':
      // Rolled edge of a hinged green enamel tin. A marked strip under
      // the rim holds the four small wrapped plasters.
      part(0,0,0,.557,.205,.422,'#185f58');
      part(0,.184,0,.568,.031,.433,dark);
      part(0,.206,0,.579,.069,.442,'#369574');
      for(const s of pair){
        round(hingeBarrel,.16*s,.198,-.199,.134,.039,.043,steel);
        part(.087*s,.093,.234,.035,.041,.091,steel);
        stamp(.262*s,.277,0,.017,.355,'#9ac59c');
        stamp(.279*s,.093,0,.217,.068,'#0c4037',[s,0]);
      }
      part(0,.094,.268,.219,.04,.099,steel);
      stamp(0,.135,.264,.152,.059,dark);
      stamp(-.196,.277,.004,.095,.265,dark);
      for(let j=0;j<4;j++)stamp(-.196,.278,-.087+j*.058,.075,.045,j===1?'#ce6a40':'#ead4a3');
      cross(.277,0,.24);
      latch(.187,.275,.121);
      break;
    case 'cold':
      // Insulated cylindrical vaccine shipper. Hinged dog clips sit over
      // the steel straps. A small status window is set into the belt.
      cylinder(0,0,0,.56,.636,'#d1e0db');
      round(sleeve,0,.3805,0,.573,.121,.573,'#13776a');
      cylinder(0,.607,0,.594,.053,dark);
      cylinder(0,.642,0,.61,.087,'#227e75');
      cylinder(0,.729,0,.491,.044,'#54a497');
      cross(.774,0,.337);
      for(const s of pair){
        part(s*.299,.389,0,.063,.207,.088,steel);
        part(s*.288,.559,0,.036,.149,.107,dark);
        stamp(s*.307,.643,0,.058,.086,brass,[s,0]);
        stamp(s*.3305,.465,0,.056,.043,dark,[s,0]);
      }
      stamp(0,.383,.287,.143,.087,dark,front);
      for(const s of pair)stamp(.031*s,.383,.289,.044,.046,s>0?'#ed7549':'#85c6c3',front);
      for(let j=0;j<12;j++){
        const a=(j+.5)*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
        stamp(x*.271,.177,z*.271,.029,.218,'#8aa7a4',[x,z]);
        stamp(x*.266,.731,z*.266,.019,.025,'#aad5ba');
      }
      latch(0,.72,.229);
      break;
    case 'tote':
      part(0,0,0,.841,.155,.454,'#77322b');
      for(const s of pair){
        // Narrow end cheeks expose the tools below the wooden grip.
        part(s*.397,.15,0,.052,.186,.421,'#b54330');
        part(s*.397,.335,0,.052,.285,.128,'#993c2e');
        part(0,.155,s*.205,.824,.121,.045,'#c85031');
        stamp(s*.305,.184,.229,.028,.026,steel,front);
        stamp(s*.305,.046,.229,.028,.026,steel,front);
        stamp(s*.424,.256,0,.337,.039,dark,[s,0]);
        stamp(s*.424,.509,0,.066,.061,steel,[s,0]);
        part(s*.191,.157,.084,.235,.056,.06,steel,s*.2);
        part(s*.288,.205,.065,.084,.071,.087,steel);
        stamp(s*.288,.278,.065,.041,.06,dark);
      }
      part(0,.581,0,.85,.086,.089,'#d0a66b');
      stamp(0,.669,0,.39,.064,'#8b5633');
      for(let i=0;i<4;i++){
        const x=-.264+i*.17,h=.273+.042*(i%3);
        part(x,.155,-.096,.039,h-.155,.037,steel);
        part(x,h,-.096,.083,.134,.089,[dark,brass,'#337686','#8a4430'][i]);
        stamp(x,h+.136,-.096,.042,.017,steel);
      }
      seal(0,.277,.18);
      break;
    case 'pail':
      round(taperedPail,0,.236,0,.533,.472,.533,'#b66c27');
      round(pailBand,0,.201,0,.49,.084,.49,dark);
      cylinder(0,.437,0,.571,.052,steel);
      cylinder(0,.488,0,.504,.012,dark);
      // A carpenter's claw hammer beside three turned driver handles.
      part(-.049,.487,-.072,.055,.185,.051,'#bf8856');
      part(-.049,.672,-.072,.282,.086,.076,steel);
      part(-.178,.663,-.072,.056,.11,.092,dark);
      stamp(.058,.76,-.072,.048,.023,dark);
      for(const [x,z,h,c] of [[-.122,.079,.108,brass],[.01,.088,.077,'#cd422a'],[.144,-.149,.14,'#477d97']]){
        part(x,.488,z,.034,h,.034,steel);
        round(grip,x,.537+h,z,.089,.106,.089,c);
        stamp(x,.592+h,z,.047,.015,dark);
      }
      for(const s of pair){
        part(s*.255,.356,0,.043,.073,.082,steel);
        part(s*.259,.392,.002,.022,.236,.026,dark);
        part(s*.208,.611,.002,.121,.02,.026,dark);
      }
      part(0,.59,0,.318,.057,.054,'#b68d59');
      seal(0,.491,.212);
      break;
    case 'roll':
      round(roll,0,.184,0,.812,.356,.398,'#b07638');
      for(const s of pair){
        round(binding,s*.235,.184,0,.079,.367,.416,dark);
        part(s*.235,.36,0,.095,.024,.126,brass);
        stamp(s*.235,.386,0,.06,.082,dark);
        stamp(s*.235,.388,0,.014,.057,steel);
        stamp(s*.4075,.184,0,.202,.059,'#684424',[s,0]);
      }
      // Graduated ring spanners tucked under one sewn canvas keeper.
      part(.134,.001,.325,.631,.013,.323,'#795432');
      for(let i=-2;i<=2;i++){
        const z=.325+i*.059,x=-.06+i*.022;
        part(.157,.013,z,.425-i*.045,.035,.031,steel);
        round(grip,x,.038,z,.056,.049,.056,steel);
        stamp(x,.064,z,.026,.026,dark);
        stamp(.28,.051,z,.056-.009*i,.014,dark);
      }
      part(.173,.047,.325,.064,.014,.317,'#bb8753');
      for(const s of pair)stamp(.173+.022*s,.063,.325,.006,.296,brass);
      latch(0,.35,0);
      break;
    case 'case':
      // Split moulded lid. Two smoked windows cover the driver bits.
      part(0,0,0,.856,.278,.644,'#ce7621');
      part(0,.121,0,.874,.051,.66,dark);
      for(const s of pair){
        part(s*.122,.11,.363,.053,.051,.119,dark);
        part(.292*s,.066,.33,.096,.179,.041,steel);
        stamp(.292*s,.164,.352,.063,.078,dark,front);
        stamp(.292*s,.19,.353,.049,.022,brass,front);
        round(hingeBarrel,s*.223,.147,-.307,.173,.045,.045,steel);
        for(const t of pair){
          part(.371*s,.008,.26*t,.128,.32,.146,dark);
          stamp(.371*s,.329,.261*t,.081,.087,'#444948');
          stamp(.371*s,.33,.261*t,.023,.024,steel);
        }
        part(.244*s,.278,0,.19,.022,.359,'#ffb844');
        stamp(.244*s,.301,0,.158,.329,dark);
        for(let j=0;j<4;j++){
          const z=-.119+j*.078;
          stamp(.244*s,.303,z,.116,.041,'#3c5056');
          stamp(.255*s,.305,z,.064,.025,steel);
          stamp(.204*s,.306,z,.043,.039,j===1?brass:'#69899a');
        }
        stamp(.25*s,.309,0,.018,.301,'#6f989e',null,.073);
        stamp(.429*s,.227,0,.27,.044,'#824515',[s,0]);
      }
      round(hinge,0,.135,.414,.276,.051,.047,dark);
      part(0,.28,0,.25,.019,.347,dark);
      for(const z of [-.122,.119])stamp(0,.301,z,.169,.034,'#ef9322');
      latch(0,.302,0);
      break;
    case 'single':
      part(0,0,0,.538,1.865,.558,dark);
      part(0,.083,.279,.485,1.73,.039,enamel);
      part(0,1.862,0,.565,.071,.582,'#728e85');
      louvers(.271,1.865,.558);
      // Exposed kit lockers carry a broad enamel band and punched brass
      // inventory plate on both returns. The door can face away from view.
      for(const s of pair){
        const side=[s,0];
        stamp(s*.274,1.262,0,.527,.21,'#c78031',side);
        stamp(s*.275,1.263,0,.344,.15,dark,side);
        stamp(s*.276,1.263,0,.305,.105,brass,side);
        for(let j=-1;j<=1;j++)stamp(s*.277,1.263,j*.073,.032,.071,dark,side);
        for(const z of [-.209,.209])stamp(s*.273,.757,z,.028,.729,steel,side);
      }
      for(let i=0;i<4;i++){
        const h=1.475+i*.075;
        stamp(0,h,.301,.319,.037,dark,front);
        stamp(0,h+.021,.303,.317,.012,steel,front);
        stamp(0,1.935,-.18+i*.079,.33,.031,dark);
      }
      for(const s of pair){
        stamp(.212,.945+s*.608,.303,.047,.111,steel,front);
        stamp(.173*s,1.937,-.072,.021,.357,steel);
      }
      // Finger recess, bright latch and a punched slot in the coat tag.
      stamp(-.157,.924,.301,.106,.389,dark,front);
      part(-.157,.77,.317,.062,.31,.056,steel);
      stamp(0,1.305,.302,.257,.157,dark,front);
      part(0,1.247,.314,.22,.126,.026,paper);
      stamp(0,1.318,.329,.134,.021,dark,front);
      stamp(-.157,.716,.303,.047,.071,brass,front);
      latch(.108,1.935,.159);
      break;
    case 'cage':
      // Recess the shelves so the bars cast a real shadow over the stock.
      part(0,0,-.078,.838,1.49,.504,'#242e38');
      for(const s of pair){
        part(s*.444,0,0,.059,1.574,.737,'#ac7b36');
        // Side grille over a recessed backing. The four corner posts
        // carry the same rusted yellow finish as the door surround.
        stamp(s*.475,.787,0,.588,1.412,dark,[s,0]);
        for(const z of [-.149,0,.149])stamp(s*.476,.787,z,.025,1.412,steel,[s,0]);
        for(const h of [.13,.56,1.08,1.465])stamp(s*.476,h,0,.588,.035,steel,[s,0]);
        stamp(0,.781,-.332,.036,1.392,'#9b7036',back,.693*s);
        for(const t of pair){
          const h=.611+t*.31;
          part(.188*s,h,.231,.289,.228,.178,enamel);
          stamp(.188*s,h+.152,.322,.141,.04,brass,front);
        }
        part(0,1.49,.314*s,.902,.068,.086,'#c38f47');
        stamp(s*.444,1.576,0,.042,.286,dark);
      }
      for(let i=-3;i<=3;i++)part(i*.124,.052,.369,.025,1.45,.036,steel);
      for(const h of [.13,.56,1.08,1.465])part(0,h,.379,.85,.035,.033,steel);
      for(const h of [.264,.884])part(0,h,.25,.813,.037,.184,'#48525b');
      for(let i=-2;i<=2;i++)part(i*.166,1.491,0,.046,.058,.588,steel);
      for(const s of pair)part(0,1.537,.132*s,.834,.014,.036,steel);
      seal(.281,1.554,.269);
      break;
    case 'wardrobe':
      part(0,0,0,.871,1.63,.531,'#583728');
      for(const s of pair){
        const x=.213*s;
        // Side stiles, rails and rear tongue-and-groove boards remain
        // visible when the only open approach is on the far side.
        stamp(.438*s,.815,0,.433,1.442,'#966342',[s,0]);
        for(const y of [.445,1.174])stamp(.44*s,y,0,.343,.609,'#693d29',[s,0]);
        stamp(.23*s,.811,-.268,.018,1.571,'#311f19',back);
        stamp(0,.811+.623*s,-.27,.85,.083,'#956343',back);
        part(x,.107,.269,.407,1.44,.052,'#b27d51');
        // Paired sunken panels, a cross rail and escutcheon under each pull.
        stamp(x,.814,.297,.324,1.27,'#754631',front);
        for(const h of [.455,1.136]){
          stamp(x,h,.299,.282,.48,'#925b39',front);
          stamp(.399*s,h,.298,.03,.115,brass,front);
        }
        stamp(x,.785,.301,.331,.069,'#bf8758',front);
        stamp(.062*s,.818,.304,.074,.25,dark,front);
        part(.059*s,.733,.32,.041,.178,.053,brass);
      }
      part(0,1.623,0,.963,.082,.644,'#b0794a');
      part(0,1.704,0,.844,.048,.55,'#865438');
      for(const s of pair){
        part(.352*s,1.752,0,.046,.017,.539,'#c59364');
        stamp(.14*s,1.754,0,.009,.529,'#583728');
      }
      seal(.213,1.754,.153);
      break;
    case 'mail':
      part(0,0,0,.873,1.512,.424,'#34434b');
      for(const s of pair){
        part(.438*s,0,0,.05,1.57,.597,'#789298');
        stamp(.465*s,.772,0,.467,1.38,'#485e66',[s,0]);
        stamp(.4657*s,.769,0,.418,1.313,'#84989b',[s,0]);
        for(const h of [.28,.35,.42,1.11,1.18,1.25])stamp(.4665*s,h,0,.253,.028,dark,[s,0]);
        stamp(.4665*s,.81,0,.209,.114,brass,[s,0]);
      }
      for(let i=0;i<6;i++){
        const y=.096+i*.246;
        part(0,y,.049,.851,.038,.533,steel);
        stamp(0,y+.12,.215,.774,.153,dark,front);
        if(i!==serial%6){
          const x=i%2?.064:-.091;
          part(x,y+.039,.268,.448,.059,.124,i%2?paper:'#ba8851',.09);
          stamp(x,y+.101,.295,.298,.012,'#855738');
        }
        // Brass card holders and the short index stripe on each drawer.
        part(-.299,y+.013,.325,.119,.069,.018,brass);
        stamp(-.299,y+.048,.336,.093,.046,paper,front);
        stamp(-.315,y+.048,.338,.031+.006*i,.014,dark,front);
      }
      part(0,1.524,0,.916,.057,.554,'#789298');
      part(.098,1.582,0,.44,.036,.342,paper,.21);
      part(.098,1.619,0,.072,.02,.354,'#953d2a',.21);
      stamp(.238,1.622,-.125,.069,.059,'#932f23');
      for(let j=0;j<3;j++)stamp(.22,1.623,-.037+.028*j,.092-.012*j,.01,dark);
      seal(-.263,1.581,.117);
      break;
    case 'archive':
      for(const s of pair){
        part(.366*s,0,0,.047,1.754,.648,dark);
        stamp(.391*s,.867,0,.561,1.578,'#596d71',[s,0]);
        for(let j=0;j<3;j++){
          // Shelf index cards in folded zinc channels. Match the case
          // colours and rail heights when the rack is viewed end-on.
          const y=.17+j*.556;
          stamp(.394*s,y,0,.476,.064,steel,[s,0]);
          stamp(.394*s,y+.194,0,.444,.234,dark,[s,0]);
          stamp(.397*s,y+.194,0,.409,.186,j===1?'#ba8655':'#e0bc89',[s,0]);
          stamp(.399*s,y+.198,.134,.064,.144,j===1?'#425d67':'#954b28',[s,0]);
          stamp(.399*s,y+.198,-.048,.223,.051,dark,[s,0]);
        }
      }
      for(let i=0;i<3;i++){
        const y=.044+i*.556;
        part(0,y,0,.777,.041,.651,steel);
        part(0,y+.044,0,.654,.441,.556,i===1?'#997048':'#c7a273');
        part(0,y+.367,0,.691,.092,.598,'#e0bc89');
        part(0,y+.18,.283,.268,.088,.031,dark);
        stamp(0,y+.312,.28,.308,.061,'#f6dcb4',front);
        stamp(.217,y+.303,.28,.059,.082,i===1?'#425d67':'#954b28',front);
        stamp(0,y+.229,-.28,.23,.07,dark,back);
      }
      part(0,1.708,0,.821,.065,.666,'#587474');
      for(const s of pair)part(s*.276,1.774,0,.066,.021,.64,steel);
      // A dispatch sleeve and its gummed inventory strip.
      stamp(.012,1.776,-.117,.357,.248,'#b67b42',null,.053);
      stamp(-.013,1.778,-.128,.238,.119,'#eddbb6');
      for(let i=0;i<3;i++)stamp(-.043,1.78,-.166+.038*i,.132,.012,dark);
      latch(0,1.775,.177);
      break;
    case 'card':
      part(0,0,0,.914,1.176,.619,'#563626');
      for(let i=0;i<4;i++)for(const s of [-1,0,1]){
        const y=.083+i*.264,x=s*.287;
        part(x,y,.317,.263,.243,.049,(i+s)%2?'#996442':'#b0784e');
        // Brass label holders cast a small shadow over each finger pull.
        part(x,y+.094,.358,.154,.073,.037,brass);
        stamp(x,y+.13,.378,.118,.043,'#f4dfaf',front);
        stamp(x,y+.061,.344,.117,.037,dark,front);
      }
      for(const s of pair){
        stamp(.459*s,.592,0,.532,.975,'#865031',[s,0]);
        stamp(.461*s,.592,0,.448,.874,'#653e27',[s,0]);
        stamp(0,.59+s*.421,-.312,.867,.066,'#97663e',back);
      }
      part(0,1.172,0,.967,.074,.685,'#a87850');
      part(-.129,1.246,0,.462,.044,.295,'#364f42',-.28);
      stamp(-.131,1.292,0,.197,.099,'#ebd197',null,-.028);
      stamp(-.131,1.294,0,.133,.025,dark);
      part(.13,1.247,-.117,.028,.022,.298,brass,.27);
      latch(.296,1.245,.182);
      break;
    case 'vault':
      // Recessed wheel with a marked brass index and a ring of dogs.
      cylinder(0,0,0,.758,.671,'#203044');
      for(const h of [.038,.584])cylinder(0,h,0,.822,.098,steel);
      cylinder(0,.681,0,.716,.037,dark);
      cylinder(0,.718,0,.624,.024,'#52606c');
      round(sleeve,0,.761,0,.503,.036,.503,brass);
      round(wheel,0,.78,0,.503,1,.503,brass);
      for(let j=0;j<12;j++){
        const a=(j+.5)*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
        stamp(x*.368,.355,z*.368,.047,.401,'#4b5b6a',[x,z]);
        stamp(x*.272,.744,z*.272,.032,.03,j%3?steel:brass);
      }
      for(let i=0;i<3;i++)part(0,.744+i*.003,0,.494,.036,.048,brass,i*Math.PI/3);
      part(0,.226,.37,.136,.213,.031,dark);
      stamp(0,.328,.387,.096,.16,brass,front);
      stamp(0,.337,.388,.03,.079,dark,front);
      cylinder(0,.771,0,.131,.05,steel);
      stamp(0,.821,0,.076,.024,dark);
      for(const s of pair)round(hingeBarrel,.117*s,.705,-.294,.13,.054,.054,steel);
      latch(0,.685,.332);
      break;
    case 'cash':
      part(0,0,0,.642,.288,.469,'#28293b');
      part(0,.282,0,.657,.066,.488,'#476073');
      for(const s of pair){
        part(.276*s,.021,0,.038,.347,.502,steel);
        stamp(.323*s,.172,0,.286,.073,dark,[s,0]);
        stamp(.325*s,.217,0,.266,.023,steel,[s,0]);
      }
      part(-.096,.348,0,.237,.026,.271,dark);
      for(const x of [-.166,-.096,-.026])for(const z of [-.079,0,.079])
        stamp(x,.376,z,.048,.046,x===-.026&&z>0?brass:steel);
      cylinder(.139,.348,0,.151,.067,brass);
      // Recessed combination spindle and a separate index mark.
      stamp(.139,.417,0,.106,.024,dark,null,-.042);
      stamp(.139,.35,-.107,.024,.044,steel);
      latch(0,.223,.25);
      break;
    case 'crate': {
      // Tongue-and-groove pine with two open slits over the packing.
      part(0,0,0,.936,.69,.79,'#68442d');
      for(let i=-1;i<=1;i++){
        const z=i*.265;
        board(0,.69,z,.94,.06,.238,i===0?'#c49254':'#a6723e');
        for(const s of pair){
          stamp(.469*s,.327,z,.232,.563,i?'#a9794b':'#bd9054',[s,0]);
          stamp(.21*s,.751,z+.064,.136,.009,'#78522c',null,.061);
          stamp(0,.341+i*.181,.397*s,.922,.164,i?'#a4703d':'#c38b4d',[0,s]);
        }
      }
      for(const side of pair){
        stamp(0,.692,.132*side,.66,.025,dark);
        for(let j=0;j<4;j++)stamp(-.245+j*.157,.693,.132*side,.117,.019,paper);
        board(side*.32,.015,0,.094,.79,.84,'#464d3e');
        part(side*.32,.57,.424,.122,.15,.035,steel);
        part(side*.32,.597,.443,.07,.067,.022,dark);
        stamp(.32*side,.708,-.422,.13,.053,steel,back);
        for(const z of [-.26,.26])part(side*.32,.792,z,.048,.014,.048,steel);
        board(.434*side,.022,0,.058,.759,.864,steel);
        part(.434*side,.78,.26,.073,.02,.101,dark);
        stamp(.47*side,.463,0,.269,.097,dark,[side,0]);
        stamp(.4705*side,.506,0,.252,.026,steel,[side,0]);
      }
      latch(.15,.759,-.209);
      part(.148,.758,.14,.158,.023,.124,enamel);
      stamp(.147,.782,.141,.097,.029,steel);
      part(0,.748,.01,.095,.031,.81,'#d1ae70',.64);
      stamp(-.14,.754,-.14,.18,.14,paper,null,.02);
      stamp(-.14,.755,-.165,.133,.034,dark);
      stamp(-.16,.756,-.112,.089,.013,'#995434');
      break;
    }
    case 'medbox': {
      // White enamel clamshell with two clear pockets for gauze rolls
      // and an emergency strip. The handle folds flat behind the cross.
      part(0,0,0,.79,.52,.62,'#b2c5c1');
      part(0,.47,0,.84,.066,.65,'#245348');
      part(0,.536,0,.83,.09,.64,'#ecede3');
      for(const s of pair){
        part(s*.316,.02,0,.072,.625,.66,'#326b5b');
        part(s*.316,.39,.338,.1,.145,.036,steel);
        stamp(s*.316,.453,.357,.064,.079,dark,front);
        stamp(s*.316,.481,.358,.044,.022,brass,front);
        stamp(s*.398,.244,0,.426,.208,'#607a77',[s,0]);
        stamp(s*.399,.251,0,.266,.054,dark,[s,0]);
        round(hingeBarrel,s*.183,.534,-.302,.147,.047,.052,steel);
        part(.387*s,.019,0,.04,.603,.65,'#d5603c');
        part(.124*s,.623,-.22,.039,.022,.082,'#4ca693');
        stamp(.224*s,.628,.009,.088,.304,dark);
        for(let j=-2;j<=2;j++){
          stamp(.224*s,.63,.009+j*.056,.073,.043,s<0?'#b8d5ca':'#e89e57');
          stamp(.224*s,.631,.008+j*.056,.026,.038,'#fff2d6');
        }
        stamp(s*.316,.646,.192,.035,.053,steel);
      }
      round(hinge,0,.625,-.253,.277,.043,.057,'#164539');
      for(const [w,d] of [[.314,.104],[.104,.314]])part(0,.628,0,w,w>.2?.015:.019,d,'#13784f');
      latch(.029,.481,.314);
      part(0,.22,.314,.26,.076,.018,'#147757');part(0,.13,.316,.08,.26,.018,'#147757');
      break;
    }
    case 'toolbox': {
      // A mechanic's chest with a divided tray sunk into the lid. The
      // small sockets are sorted by size beside a pair of drivers.
      part(0,0,0,.88,.74,.6,'#792d24');
      for(let i=0;i<3;i++){
        const y=.07+i*.217;
        part(0,y,.31,.78,.188,.04,'#be4931');
        part(0,y+.13,.343,.48,.037,.035,steel);
        stamp(0,y+.106,.332,.472,.036,dark,front);
        stamp(-.286,y+.046,.332,.134,.056,'#ecd095',front);
        stamp(-.296,y+.045,.333,.079,.018,dark,front);
      }
      part(0,.74,0,.92,.12,.64,'#cd4f32');
      part(0,.86,0,.58,.016,.23,'#532925');
      for(const s of pair){
        part(s*.2,.871,0,.05,.089,.08,steel);
        part(s*.405,.16,.331,.039,.535,.019,dark);
        part(s*.36,.858,-.01,.085,.02,.55,steel);
        stamp(s*.441,.52,0,.301,.122,dark,[s,0]);
        stamp(s*.442,.552,0,.254,.037,steel,[s,0]);
        round(hingeBarrel,s*.231,.756,-.29,.21,.047,.044,steel);
      }
      stamp(0,.862,-.213,.601,.143,dark);
      for(let j=0;j<6;j++){
        const x=-.244+j*.093,r=.074-.005*j;
        round(socket,x,.878,-.213,r,.034,r,steel);
        round(socketLip,x,.895,-.213,r,1,r,steel);
      }
      stamp(-.118,.862,.208,.35,.135,dark);
      for(const s of pair){
        stamp(-.075,.863,.206+s*.031,.213,.018,steel);
        stamp(-.211,.864,.206+s*.031,.129,.043,s>0?'#df882c':'#427483');
      }
      round(hinge,0,.973,0,.44,.067,.086,dark);
      for(let i=-3;i<=3;i++)stamp(.039*i,1.007,0,.013,.061,'#475052');
      latch(.217,.868,.205);
      break;
    }
    case 'locker': {
      part(0,0,0,.896,1.76,.62,'#324956');
      louvers(.458,1.76,.63);
      // The two pressed ribs stop below the inspection card.
      for(const s of pair){
        const side=[s,0];
        for(const z of [-.161,.161])stamp(.459*s,.68,z,.052,.618,'#79959a',side);
        stamp(.459*s,1.166,0,.412,.232,dark,side);
        stamp(.46*s,1.166,0,.362,.173,paper,side);
        stamp(.4595*s,1.327,0,.411,.048,brass,side);
      }
      for(const s of pair){
        const x=.225*s;
        part(.426*s,.067,0,.046,1.73,.66,steel);
        part(x,.09,.315,.421,1.6,.036,enamel);
        for(const h of [.23,.32,.41,1.2,1.27]){
          stamp(x,h,.336,.247,.041,dark,front);
          stamp(x,h+.024,.338,.248,.013,steel,front);
        }
        part(x,.51,.339,.314,.086,.026,'#36433e');
        stamp(x,.552,.355,.227,.036,brass,front);
        part(x,1.76,0,.42,.045,.61,'#6c8f99');
        stamp(x,1.807,0,.29,.32,'#324955');
        for(const z of [-.08,.08])part(x,1.806,z,.3,.022,.054,'#87a4a9');
        part(x,1.36,.34,.274,.13,.025,paper);
        stamp(x,1.425,.355,.157,.031,dark,front);
        stamp(.084*s,.886,.336,.109,.358,dark,front);
        part(.084*s,.74,.353,.046,.29,.05,steel);
        stamp(.084*s,.806,.38,.045,.071,brass,front);
      }
      latch(.214,1.812,.225);
      break;
    }
    case 'cabinet': {
      part(0,0,0,.794,1.35,.66,'#756a59');
      for(let i=0;i<4;i++){
        const h=.055+.32*i;
        part(0,h,.335,.72,.28,.03,'#ad9f85');
        // Numbered inventory cards sit in a steel lip beside each pull.
        stamp(-.233,h+.16,.352,.163,.082,steel,front);
        stamp(-.233,h+.16,.354,.141,.045,i===serial%4?brass:paper,front);
        stamp(-.248,h+.16,.356,.041+.013*i,.014,dark,front);
        stamp(0,h+.136,.353,.26,.096,dark,front);
        part(0,h+.165,.363,.237,.038,.045,steel);
        stamp(.26,h+.17,.352,.036,.036,brass,front);
        for(const s of pair)stamp(.401*s,h+.266,0,.53,.022,dark,[s,0]);
      }
      latch(-.271,1.35,.196);
      for(const s of pair){
        part(.38*s,.05,0,.037,1.326,.69,'#373f41');
        stamp(.399*s,.715,0,.563,1.153,'#756a59',[s,0]);
        // Side-mounted dispatch pocket with the corner of a file exposed.
        stamp(.4*s,.89,-.018,.38,.36,paper,[s,0],.064*s);
        stamp(.4005*s,1.012,-.018,.271,.042,'#93513e',[s,0]);
        stamp(.40075*s,.736,0,.451,.381,'#46453f',[s,0]);
        stamp(s*.248,.714,-.333,.038,1.157,'#47443a',back);
      }
      part(.04,1.35,.026,.5,.065,.38,'#9b673a',.26);
      part(.02,1.415,.045,.46,.041,.337,paper,.16);
      part(.02,1.457,.045,.067,.013,.36,'#93513e',.16);
      stamp(.157,1.458,-.057,.079,.061,'#973a2a');
      for(let i=0;i<3;i++)stamp(.143,1.459,.023+i*.031,.107-i*.014,.014,dark);
      break;
    }
    case 'ammobox': {
      part(-.10,.491,.02,.169,.024,.143,dark);
      seal(-.10,.515,.02);
      for(const s of pair) {
        const x=s*.22, h=s<0?.43:.33;
        part(x,0,0,.408,h,.68,'#414936');part(x,h,0,.437,.062,.718,'#657042');
        stamp(x,.064,.343,.23,.078,brass,front);
        stamp(.426*s,h*.56,0,.59,.182,'#273627',[s,0]);
        stamp(.428*s,h*.56,0,.556,.139,'#647048',[s,0]);
        stamp(.429*s,h*.56,0,.212,.06,brass,[s,0]);
        stamp(x,h*.48,-.342,.324,.044,'#5e714a',back);
        for(const j of pair)stamp(x+.085*j,.064,.345,.025,.038,dark,front);
        for(const z of [-.225,.225]){
          stamp(x,h+.064,z,.404,.063,brass);
          stamp(x,h+.066,z,.282,.013,'#684d2e');
        }
        part(x,.074,.365,.115,.178,.034,dark);
        part(x,.192,.382,.138,.038,.014,steel);
        stamp(x+.122,h+.064,0,.06,.16,paper);
        part(x-.117,h+.067,0,.063,.032,.267,steel);
        for(const t of pair)part(x+t*.166,h+.01,.348,.066,.067,.031,'#302e23');
        // Raised folding bail, latch springs and pressed ribs.
        for(const j of pair){
          part(x,h+.061,j*.125,.073,.081,.037,steel);
          part(x+j*.151,.044,.341,.028,h-.068,.016,'#63734b');
          round(hinge,x+j*.11,h+.032,-.353,.127,.04,.04,steel);
        }
        part(x,h+.137,0,.068,.034,.282,dark);
        for(let j=0;j<4;j++)stamp(x+.121,h+.066,.049-j*.026,j===2?.022:.043,.009,dark);
      }
      break;
    }
    case 'safe': {
      // A heavy door with inset lining, side hinge barrels and a nickel
      // combination dial. The upper handwheel is readable from overhead.
      part(0,0,0,.866,.98,.82,'#272c35');
      part(0,.063,.411,.774,.854,.019,dark);
      part(0,.079,.413,.727,.824,.04,'#485262');
      for(const s of pair){
        part(s*.34,.962,0,.083,.047,.82,steel);
        round(grip,.37,.555+s*.26,.437,.063,.16,.063,steel);
        stamp(.437*s,.487,0,.636,.76,'#36414b',[s,0]);
        stamp(.4375*s,.487,0,.552,.681,'#272e38',[s,0]);
        for(const t of pair){
          part(.31*s,.485+t*.33,.46,.043,.045,.02,steel);
          stamp(.34*s,1.011,.32*t,.046,.049,dark);
        }
        part(0,.982,s*.374,.65,.034,.064,steel);
        part(-.21,.505+.118*s,.45,.08,.051,.046,steel);
      }
      part(-.21,.37,.45,.05,.27,.041,steel);
      round(dial,.105,.503,.45,.199,.199,.035,brass);
      round(dial,.105,.503,.468,.138,.138,.008,dark);
      stamp(.105,.538,.473,.012,.049,steel,front);
      for(let j=-2;j<=2;j++)stamp(.105+j*.04,.637,.435,.019,j?.024:.043,steel,front);
      part(0,.98,0,.49,.039,.49,dark,.7854);
      cylinder(0,1.019,0,.438,.019,'#586570');
      for(let i=0;i<2;i++)part(0,1.038+.002*i,0,.049,.032,.453,brass,.47+i*Math.PI/2);
      round(wheel,0,1.074,0,.461,1,.461,brass);
      round(sleeve,0,1.057,0,.461,.033,.461,steel);
      round(grip,0,1.091,0,.145,.046,.145,steel);
      stamp(0,1.114,0,.075,.026,dark);
      latch(.216,.988,.305);
      break;
    }
    default: part(0,0,0,.8,.6,.8,'#6b5636');
  }

  // Graded edge wear follows the actual lid, gussets and closures of
  // each model. Work in local axes before batching into the floor.
  for(let i=start;i<b.p.length;i+=3){
    const u=(b.p[i]-c.x)*cos-(b.p[i+2]-c.y)*sin;
    const v=(b.p[i]-c.x)*sin+(b.p[i+2]-c.y)*cos;
    const top=b.n[i+1],height=b.p[i+1],e=Math.max(Math.abs(u),Math.abs(v));
    const rub=Math.max(0,(e-.28)*3.2)*(.6+.4*Math.sin(83*u+41*v+serial));
    const age=.94+.09*Math.sin(serial+u*4.3+v*3.2)+.09*top;
    for(let j=0;j<3;j++)b.c[i+j]=b.c[i+j]*age+rub*(timber?.061:textile?.014:.096)*Math.min(1,height*6);
  }
}
