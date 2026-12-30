import {gunSafe,pistolCase} from './armsContainers.js';
import {containerSkins} from './specimen.js';
import { THREE, matrixAt } from './surface.js';
const tube=new THREE.CylinderGeometry(.5,.5,1,12);
const roll=tube.clone().rotateZ(Math.PI/2);
const soft=new THREE.SphereGeometry(.5,10,6);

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
  function round(geo,x,y,z,w,h,d,colour) {
    const start=b.uv.length;
    b.add(geo,matrixAt(c.x+x*cos+z*sin,y,c.y-x*sin+z*cos,w,h,d,a),colour,.27);
    finish(start,colour);
  }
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
      const med=model==='trauma', cloth=med?'#bd4531':['#938053','#607552','#477677'][serial%3];
      const strap=med?'#e0dcc2':'#38362b';
      round(roll,0,.225,0,.72,.44,.56,cloth);
      for(const s of pair){
        round(soft,.343*s,.223,0,.286,.427,.538,cloth);
        round(roll,.222*s,.235,0,.074,.468,.588,strap);
        part(s*.213,.292,.244,.09,.085,.038,steel);
        part(s*.145,.429,.11,.052,.057,.067,dark);
      }
      part(0,.468,.11,.336,.045,.074,dark);
      if(med){
        part(0,.073,.26,.51,.216,.137,'#8d3528');
        cross(.449,-.058,.237);
      }else{
        part(0,.445,0,.68,.018,.04,'#c9aa74');
        part(-.315,.463,.02,.052,.014,.08,steel);
      }
      seal(.02,.39,.174);
      break;
    }
    case 'drum':
      cylinder(0,0,0,.77,.88,'#246e7a');
      for(const h of [.01,.28,.61,.866])cylinder(0,h,0,.824,.047,h>.8?steel:dark);
      cylinder(0,.909,0,.744,.012,'#498991');
      cylinder(.19,.921,.13,.107,.029,brass);
      part(-.04,.922,-.04,.52,.012,.122,paper,-.6);
      seal(-.14,.92,.19);
      break;
    case 'pallet':
      for(const s of [-1,0,1])part(s*.377,0,0,.113,.144,.86,'#785638');
      part(0,.137,0,.965,.071,.86,'#cba46f');
      for(const s of pair){
        part(s*.221,.21,0,.43,.32,.766,'#ae8358');
        part(0,.53,s*.18,.826,.17,.337,s<0?'#958369':'#bea077');
        part(s*.273,.176,0,.05,.55,.8,'#356363');
        part(0,.721,s*.221,.885,.023,.054,'#4d826e');
      }
      part(-.063,.746,.015,.258,.013,.166,paper,.12);
      seal(.239,.74,.19);
      break;
    case 'trunk':
      part(0,.035,0,.913,.423,.64,'#773e2e');
      part(0,.277,0,.926,.037,.658,'#d39a55');
      for(const s of pair){
        part(s*.29,0,0,.083,.483,.675,'#bb8452');
        part(s*.29,.214,.338,.112,.145,.021,brass);
        for(const t of pair)part(s*.419,.395,t*.287,.092,.086,.087,brass);
        part(s*.136,.456,0,.059,.073,.074,brass);
      }
      part(0,.511,0,.31,.053,.08,dark);
      part(-.153,.46,-.172,.179,.015,.129,paper,.35);
      seal(.14,.46,.18);
      break;
    case 'pack':
      part(0,0,-.053,.556,.666,.405,'#706f48');
      part(0,.098,.17,.484,.401,.209,'#8b8757');
      for(const s of pair){
        cylinder(s*.316,.067,.032,.164,.367,'#546147');
        part(s*.146,.119,.256,.058,.469,.056,dark);
        part(s*.146,.379,.285,.09,.073,.025,brass);
      }
      round(roll,0,.662,0,.75,.323,.334,'#be783b');
      for(const s of pair)round(roll,s*.211,.662,0,.069,.345,.356,dark);
      seal(0,.51,.209);
      break;
    case 'cooler':
      part(0,0,0,.806,.448,.615,'#29708c');
      part(0,.432,0,.87,.115,.663,'#ede4cf');
      for(const s of pair){
        part(s*.432,.203,0,.057,.285,.079,steel);
        cylinder(s*.265,.547,-.152,.173,.018,'#798b8c');
        cylinder(s*.265,.565,-.152,.122,.012,dark);
      }
      part(0,.55,.073,.837,.045,.075,'#345981');
      seal(0,.55,.215);
      break;
    case 'tube':
      for(const [x,z,h] of [[-.179,-.14,.768],[.18,-.14,.694],[0,.17,.584]]){
        cylinder(x,0,z,.343,h,'#535e39');
        cylinder(x,h-.13,z,.36,.058,brass);
        cylinder(x,h,z,.359,.048,dark);
        cylinder(x,h+.048,z,.303,.026,'#889051');
        part(x,h+.074,z,.196,.027,.044,steel);
      }
      seal(0,.657,.219);
      break;
    case 'belt':
      part(0,0,0,.764,.331,.419,'#45503c');
      part(0,.328,0,.793,.052,.443,'#6f783f');
      part(-.192,.38,0,.256,.021,.146,dark);
      for(let i=0;i<6;i++){
        const x=.012+i*.056;
        part(x,.383,0,.041,.038,.277,brass);
        part(x,.421,-.065,.042,.009,.082,dark);
      }
      seal(-.19,.394,0);
      break;
    case 'ordnance':
      part(0,0,0,.927,.476,.574,'#645331');
      for(const s of pair){
        part(0,.478,s*.15,.934,.077,.289,'#8d864f');
        part(.37*s,0,0,.091,.603,.651,'#555e42');
        part(.37*s,.41,.33,.117,.11,.034,steel);
        part(.145*s,.558,0,.059,.022,.498,brass,s*.67);
      }
      seal(0,.584,0);
      break;
    case 'magazines':
      part(0,0,0,.722,.245,.32,'#4c5238');
      for(const s of [-1,0,1]){
        const x=s*.244;
        part(x,.061,0,.222,.331,.362,'#8a8456');
        part(x,.392,0,.204,.053,.295,dark);
        part(x,.20,.177,.064,.268,.047,'#b0a270');
        part(x,.445,-.058,.059,.021,.212,brass);
      }
      seal(0,.383,.127);
      break;
    case 'firstAid':
      part(0,0,0,.557,.205,.422,'#185f58');
      part(0,.2,0,.579,.075,.442,'#369574');
      cross(.277,0,.272);
      part(0,.094,.268,.219,.04,.099,steel);
      seal(.187,.275,.121);
      break;
    case 'cold':
      cylinder(0,0,0,.56,.636,'#d1e0db');
      cylinder(0,.32,0,.573,.121,'#13776a');
      cylinder(0,.625,0,.61,.104,'#227e75');
      cylinder(0,.729,0,.491,.044,'#54a497');
      cross(.774,0,.337);
      for(const s of pair)part(s*.299,.389,0,.063,.207,.088,steel);
      seal(0,.72,.229);
      break;
    case 'tote':
      part(0,0,0,.841,.155,.454,'#77322b');
      for(const s of pair){
        part(s*.397,.15,0,.052,.47,.421,'#b54330');
        part(0,.155,s*.205,.824,.121,.045,'#c85031');
        part(s*.152,.157,.082,.263,.059,.11,steel,.22*s);
      }
      part(0,.581,0,.85,.088,.089,'#d0a66b');
      for(let i=0;i<5;i++)cylinder(-.269+i*.132,.157,-.095,.093,.17+i%2*.08,i%2?dark:brass);
      seal(0,.277,.18);
      break;
    case 'pail':
      cylinder(0,0,0,.533,.472,'#b66c27');
      cylinder(0,.437,0,.571,.052,steel);
      cylinder(0,.488,0,.504,.012,dark);
      for(let i=0;i<7;i++){
        const x=Math.sin(i*1.83)*.145,z=Math.cos(i*1.83)*.145,h=.09+.04*(i%4);
        cylinder(x,.5,z,.052,h,steel);
        cylinder(x,.5+h,z,.081,.063,[brass,'#cd422a','#477d97'][i%3]);
      }
      part(0,.715,0,.33,.053,.088,'#b68d59',.43);
      seal(0,.491,.212);
      break;
    case 'roll':
      round(roll,0,.184,0,.815,.356,.398,'#b07638');
      for(const s of pair)round(roll,s*.235,.184,0,.079,.367,.416,dark);
      for(let i=-2;i<=2;i++){
        const z=.325+i*.059;
        part(.157,.013,z,.425-i*.045,.048,.042,steel);
        cylinder(-.06+i*.022,.013,z,.062,.049,steel);
      }
      part(.134,.001,.325,.631,.013,.323,'#795432');
      seal(0,.35,0);
      break;
    case 'case':
      part(0,0,0,.856,.278,.644,'#cf8221');
      part(0,.121,0,.874,.051,.66,dark);
      for (const s of pair){
        part(s*.122,.11,.363,.053,.051,.119,dark);
        part(.292*s,.066,.33,.096,.179,.041,steel);
        for(const t of pair)part(.371*s,.008,.26*t,.128,.32,.146,dark);
        for(let i=0;i<3;i++)part((.194+i*.081)*s,.278,0,.044,.041,.382,'#f7b442');
      }
      part(0,.11,.414,.276,.051,.047,dark);
      part(0,.28,0,.25,.019,.347,dark);
      seal(0,.302,0);
      break;
    case 'single':
      part(0,0,0,.538,1.865,.558,dark);
      part(0,.083,.279,.485,1.73,.039,enamel);
      part(0,1.862,0,.565,.071,.582,'#728e85');
      for(let i=0;i<4;i++){
        part(0,1.475+i*.075,.305,.319,.035,.027,dark);
        part(0,1.933,-.18+i*.079,.33,.015,.034,dark);
      }
      part(-.157,.77,.317,.062,.31,.056,steel);
      part(0,1.247,.322,.22,.126,.022,paper);
      seal(.108,1.935,.159);
      break;
    case 'cage':
      part(0,0,0,.838,1.49,.659,'#242e38');
      for(const s of pair){
        part(s*.444,0,0,.064,1.574,.737,'#ac7b36');
        for(const t of pair)part(.188*s,.611+t*.31,.336,.341,.228,.031,enamel);
      }
      for(let i=-3;i<=3;i++)part(i*.124,.052,.369,.025,1.45,.036,steel);
      for(const h of [.13,.56,1.08,1.465])part(0,h,.379,.85,.035,.033,steel);
      for(const s of pair)part(0,1.49,.314*s,.902,.068,.086,'#c38f47');
      for(let i=-2;i<=2;i++)part(i*.166,1.491,0,.046,.058,.588,steel);
      seal(.281,1.554,.269);
      break;
    case 'wardrobe':
      part(0,0,0,.871,1.63,.531,'#583728');
      for(const s of pair){
        part(.213*s,.107,.269,.407,1.44,.052,'#b27d51');
        part(.213*s,.184,.299,.324,1.27,.021,'#754631');
        part(.059*s,.733,.32,.041,.178,.053,brass);
      }
      part(0,1.623,0,.963,.082,.644,'#b0794a');
      part(0,1.704,0,.844,.048,.55,'#865438');
      for(const s of pair)part(.352*s,1.752,0,.046,.017,.539,'#c59364');
      seal(.213,1.754,.153);
      break;
    case 'mail':
      part(0,0,0,.873,1.512,.424,'#34434b');
      for(const s of pair)part(.438*s,0,0,.057,1.57,.597,'#789298');
      for(let i=0;i<6;i++){
        const y=.096+i*.246;
        part(0,y,.049,.851,.038,.533,steel);
        part(0,y+.041,.177,.714,.092,.199,'#1d2930');
        if(i!==serial%6)part(i%2?.064:-.091,y+.048,.268,.448,.059,.124,i%2?paper:'#ba8851',.09);
        part(-.299,y+.013,.325,.119,.069,.018,brass);
      }
      part(0,1.524,0,.916,.057,.554,'#789298');
      part(.098,1.582,0,.44,.036,.342,paper,.21);
      part(.098,1.619,0,.072,.02,.354,'#953d2a',.21);
      seal(-.263,1.581,.117);
      break;
    case 'archive':
      for(const s of pair)part(.366*s,0,0,.047,1.754,.648,dark);
      for(let i=0;i<3;i++){
        const y=.044+i*.556;
        part(0,y,0,.779,.041,.651,steel);
        part(0,y+.044,0,.654,.441,.556,i===1?'#997048':'#c7a273');
        part(0,y+.367,0,.691,.092,.598,'#e0bc89');
        part(0,y+.18,.283,.268,.088,.031,dark);
      }
      part(0,1.708,0,.821,.065,.666,'#587474');
      for(const s of pair)part(s*.276,1.774,0,.066,.021,.64,steel);
      seal(0,1.775,.177);
      break;
    case 'card':
      part(0,0,0,.914,1.176,.619,'#563626');
      for(let i=0;i<4;i++)for(const s of [-1,0,1]){
        const y=.083+i*.264;
        part(s*.287,y,.317,.263,.243,.049,(i+s)%2?'#996442':'#b0784e');
        part(s*.287,y+.094,.358,.154,.073,.04,brass);
      }
      part(0,1.172,0,.967,.074,.685,'#a87850');
      part(-.129,1.246,0,.462,.044,.295,'#364f42',-.28);
      seal(.296,1.245,.182);
      break;
    case 'vault':
      cylinder(0,0,0,.758,.671,'#263143');
      for(const h of [.038,.584])cylinder(0,h,0,.822,.098,steel);
      cylinder(0,.681,0,.716,.037,dark);
      cylinder(0,.718,0,.624,.024,'#52606c');
      for(let i=0;i<3;i++)part(0,.744+i*.003,0,.518,.036,.048,brass,i*Math.PI/3);
      cylinder(0,.771,0,.131,.05,steel);
      seal(0,.685,.332);
      break;
    case 'cash':
      part(0,0,0,.642,.288,.469,'#28293b');
      part(0,.282,0,.657,.066,.488,'#476073');
      for(const s of pair)part(.276*s,.021,0,.038,.347,.502,steel);
      part(-.096,.353,0,.237,.021,.271,dark);
      for(const x of [-.166,-.096,-.026])for(const z of [-.079,0,.079])part(x,.374,z,.048,.019,.046,steel);
      cylinder(.139,.353,0,.151,.064,brass);
      seal(0,.223,.25);
      break;
    case 'crate': { // Pine slats, dark battens, metal catches and a packing slip.
      part(0,0,0,.94,.69,.79,'#574833');
      for(let i=-1;i<=1;i++)part(0,.69,i*.265,.94,.06,.25,i===0?'#a98250':'#997449');
      for(const side of pair) {
        part(side*.32,.015,0,.094,.79,.84,'#464d3e');
        part(side*.32,.57,.424,.122,.15,.035,steel);
        part(side*.32,.597,.443,.07,.067,.022,dark);
      }
      for (const s of pair) {
        part(s*.32,.792,-.26,.048,.014,.048,steel);
        part(s*.32,.792,.26,.048,.014,.048,steel);
      }
      seal(.15,.759,-.209);
      for(const s of pair){
        part(.434*s,.022,0,.058,.759,.864,steel);
        part(.434*s,.78,.26,.073,.02,.101,dark);
      }
      part(.148,.758,.14,.158,.023,.124,enamel);
      part(0,.748,.01,.095,.031,.81,'#ccb47e',.64);
      part(-.14,.754,-.14,.18,.023,.14,paper,-.13);
      part(-.14,.778,-.14,.115,.01,.04,dark,-.13);
      break;
    }
    case 'medbox': { // Insulated rescue chest.
      part(0,0,0,.79,.52,.62,'#b2c5c1');
      part(0,.47,0,.84,.066,.65,'#245348');
      part(0,.536,0,.83,.09,.64,'#ecede3');
      for(const side of pair) {
        part(side*.316,.02,0,.072,.625,.66,'#326b5b');
        part(side*.316,.39,.338,.1,.145,.036,steel);
      }
      for(const [w,d] of [[.42,.144],[.14,.42]])part(0,.628,0,w,w>.2?.015:.019,d,'#13784f');
      for(const s of pair) {
        part(s*.24,.37,.337,.088,.16,.044,dark);
        part(s*.24,.44,.366,.066,.07,.02,steel);
      }
      for(const s of pair){
        part(.387*s,.019,0,.04,.603,.65,'#d5603c');
        part(0,.621,s*.291,.49,.025,.061,'#4ca693');
      }
      seal(.029,.481,.314);
      part(0,.22,.314,.26,.076,.018,'#147757');part(0,.13,.316,.08,.26,.018,'#147757');
      break;
    }
    case 'toolbox': { // Roll cabinet with a recessed grip.
      part(0,0,0,.88,.74,.6,'#792d24');
      for(let i=0;i<3;i++){
        part(0,.07+i*.217,.31,.78,.188,.04,'#be4931');
        part(0,.20+i*.217,.343,.48,.037,.035,steel);
      }
      part(0,.74,0,.92,.12,.64,'#cd4f32');
      part(0,.86,0,.58,.016,.23,'#532925');
      for(const side of pair)part(side*.2,.871,0,.05,.089,.08,steel);
      for(const s of pair) {
        part(s*.405,.16,.331,.039,.535,.019,dark);
        part(s*.36,.858,-.01,.085,.02,.55,steel);
      }
      seal(.217,.868,.205);
      for(const s of pair)part(-.194,.862,s*.217,.238,.021,.041,steel);
      part(0,.94,0,.44,.067,.086,dark);
      break;
    }
    case 'locker': { // Pair of enamel doors with ventilated caps.
      seal(.214,1.812,.225);
      for(const s of pair){
        part(.426*s,.067,0,.046,1.73,.66,steel);
        part(.22*s,.51,.339,.314,.086,.026,'#36433e');
        part(.22*s,.52,.362,.232,.04,.019,brass);
      }
      part(0,0,0,.92,1.76,.62,'#324956');
      for(const s of pair) {
        part(.225*s,.09,.315,.421,1.6,.036,enamel);
        for(let i=0;i<3;i++)part(s*.225,.22+.09*i,.34,.25,.032,.018,dark);
        part(s*.23,1.38,.36,.16,.046,.012,dark);
        part(.225*s,1.76,0,.42,.045,.61,'#6c8f99');
        part(.225*s,1.806,0,.29,.016,.32,'#324955');
        for(const z of [-.08,.08])part(.225*s,1.824,z,.3,.022,.054,'#87a4a9');
        part(.225*s,1.36,.34,.274,.13,.025,paper);
        part(.084*s,.74,.354,.046,.29,.052,steel);
      }
      break;
    }
    case 'cabinet': { // Archive drawers, manila folder and paper band.
      part(0,0,0,.8,1.35,.66,'#756a59');
      for(let i=0;i<4;i++){
        part(0,.055+.32*i,.335,.72,.28,.03,'#ad9f85');
        part(-.233,.186+.32*i,.358,.163,.082,.012,steel);
        part(-.233,.203+.32*i,.372,.141,.045,.011,i===serial%4?brass:paper);
        part(0,.197+.32*i,.363,.237,.055,.045,dark);
      }
      seal(-.271,1.35,.196);
      for(const s of pair)part(.38*s,.05,0,.042,1.326,.69,'#373f41');
      part(.04,1.35,.026,.5,.065,.38,'#9b673a',.26);
      part(.02,1.415,.045,.46,.041,.337,paper,.16);
      part(.02,1.457,.045,.067,.013,.36,'#93513e',.16);
      break;
    }
    case 'ammobox': {
      seal(-.10,.515,.02);
      for(const s of pair) {
        const x=s*.22, h=s<0?.43:.33;
        part(x,0,0,.408,h,.68,'#414936');part(x,h,0,.437,.062,.718,'#657042');
        part(x,.025,.349,.23,.078,.012,brass);
        for(const z of [-.225,.225])part(x,h+.063,z,.428,.017,.078,brass);
        part(x,.074,.365,.115,.178,.034,dark);
        part(x,.192,.382,.138,.038,.014,steel);
        part(x+.122,h+.063,0,.06,.018,.16,paper);
        part(x-.117,h+.067,0,.063,.032,.267,steel);
        for(const t of pair)part(x+t*.166,h+.01,.348,.066,.067,.031,'#302e23');
        // Raised folding bail, latch springs and pressed ribs.
        for(const j of pair){
          part(x,h+.081,j*.125,.073,.061,.037,steel);
          part(x+j*.151,.044,.341,.028,h-.068,.016,'#63734b');
          round(roll,x+j*.11,h+.032,-.353,.127,.04,.04,steel);
        }
        part(x,h+.137,0,.068,.034,.282,dark);
        for(let j=0;j<4;j++)part(x+.121,h+.085,.049-j*.026,.043,.005,.009,dark);
      }
      break;
    }
    case 'safe': { // Recessed dial with three brass spokes and a steel frame.
      part(0,0,0,.875,.98,.82,'#272c35');part(0,.079,.413,.727,.824,.04,'#485262');
      for(const side of pair){
        part(side*.34,.962,0,.083,.047,.82,steel);
        part(.37,.475+side*.26,.437,.067,.16,.05,steel);
      }
      for(const s of pair) for(const t of pair)part(.31*s,.485+t*.33,.46,.043,.045,.02,steel);
      part(-.21,.37,.45,.05,.27,.041,steel);part(.105,.414,.45,.18,.18,.046,brass);
      seal(.216,.988,.305);
      for(const s of pair)part(0,.982,s*.374,.65,.034,.064,steel);
      part(0,.98,0,.49,.039,.49,dark,.7854);
      for(let i=0;i<3;i++)part(0,1.019+.003*i,0,.067,.041,.45,brass,i*Math.PI/3);
      part(0,1.068,0,.145,.046,.145,steel);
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
