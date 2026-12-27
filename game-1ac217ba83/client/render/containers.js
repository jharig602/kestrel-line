// All seven models share the floor's static prop buffer. Coordinates are local to
// the searchable tile. Use broad lid shapes for the steep raid camera.
const steel='#a3aaa5', dark='#20292e', brass='#dfad56', paper='#ded4ae';
const pair=[-1,1];

export function container(b,c,a) {
  const sin=Math.sin(a), cos=Math.cos(a);
  function part(x,y,z,w,h,d,colour,turn=0) {
    b.box(c.x+x*cos+z*sin,y,c.y-x*sin+z*cos,w,h,d,colour,a+turn,.27);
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
  };
  switch(c.kind) {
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
        part(x,h+.08,0,.095,.04,.28,dark);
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
}
