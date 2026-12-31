// The hotel shares dark walnut, alpine green and turned brass hardware.
// The room renderer supplies the aisle-facing coordinate frame.
import {THREE} from './surface.js';

const walnut='#70452c',edge='#492f26',maple='#b78354',green='#24524e';
const brass='#deaa51',linen='#f8eac6',ink='#222b2d',wine='#954331';
const pair=[-1,1];
const leg=new THREE.CylinderGeometry(.084,.049,1,4,1,true).rotateY(Math.PI/4);
const disc=new THREE.CylinderGeometry(.5,.5,1,10);
const shade=new THREE.CylinderGeometry(.29,.5,1,12,1,true);
const bell=new THREE.SphereGeometry(.5,12,5,0,Math.PI*2,0,Math.PI/2);

export function guestWritingDesk({box,shape,rod},number=0){
  const cover=[green,wine,'#365477'][number%3];
  // Tapered square legs with brass shoes, two drawers and a clear knee bay.
  for(const s of pair){
    for(const t of pair){
      shape(leg,s*1.31,.456,t*.34,1,.844,1,walnut,37);
      box(s*1.31,0,t*.34,.081,.051,.081,brass,5);
    }
    box(s*1.045,.63,0,.64,.246,.714,edge,37);
    box(s*1.045,.65,.36,.597,.19,.04,maple,37);
    box(s*1.045,.73,.395,.185,.037,.056,brass,5);
  }
  box(0,.768,0,1.47,.106,.671,walnut,37);
  box(0,.866,0,2.94,.094,.91,walnut,37);
  box(0,.889,.456,2.86,.022,.011,maple,37);

  // Change the cloth binding and the page layout from room to room.
  box(0,.96,.018,1.26,.018,.698,green,4);
  const page=number%2?.19:.12;
  box(page,.978,.002,.43,.016,.545,linen,13);
  for(let i=0;i<4;i++)box(page-.025,.994,-.17+i*.062,i===3?.16:.31,.005,.013,'#736457',2);
  rod(page-.065,1.008,.195,page+.28,1.008,.055,.029,ink);
  rod(page+.28,1.008,.055,page+.34,1.008,.031,.027,brass);
  box(-.316,.978,.061,.389,.019,.247,'#dcc79e',13);
  for(const s of pair)rod(-.316+s*.183,1.002,-.05,-.316,1.002,.076,.013,walnut);
  shape(disc,-.316,1.012,.076,.069,.018,.069,wine,2);
  for(let i=0;i<2;i++){
    const x=-1.07+i*.073,z=-.046-i*.058,y=.96+i*.091;
    box(x,y,z,.48,.091,.56,i?cover:edge,4);
    box(x+.022,y+.016,z+.278,.42,.057,.012,linen,13);
    box(x-.176,y+.091,z,.033,.006,.552,brass,5);
  }

  // This is the exact lamp axis sampled by the resort's baked light.
  const lamp=(mesh,y,d,h,c,finish=5)=>shape(mesh,1.18,y,-.18,d,h,d,c,finish);
  lamp(disc,.982,.263,.044,edge,37);
  lamp(shade,1.022,.192,.04,brass);
  lamp(disc,1.164,.042,.255,brass);
  lamp(disc,1.272,.407,.025,brass);
  lamp(shade,1.381,.407,.207,linen,4);
  lamp(disc,1.49,.244,.016,brass);
  lamp(disc,1.512,.054,.033,brass);
}

export function hotelReception({box,shape,rod}){
  // Nine-metre counter. Recessed panels face the lobby while the shelves
  // behind the raised stone lip carry the clerk terminals.
  box(0,0,0,8.63,.139,1.67,edge,37);
  box(0,.134,0,8.78,.729,1.8,walnut,37);
  box(0,.169,.921,8.78,.046,.044,brass,5);
  for(let i=-2;i<=2;i++){
    const u=i*1.715;
    box(u,.245,.906,1.602,.524,.044,edge,37);
    box(u,.29,.93,1.502,.435,.024,i===0?green:maple,i===0?2:37);
    if(i!==0)for(const s of pair)
      rod(u,.354,.951,u+s*.625,.668,.951,.035,walnut);
  }
  // Mountain inlay on the central panel.
  for(const s of pair){
    rod(.06,.673,.956,s*.351,.34,.956,.041,brass);
    rod(.43*s,.559,.956,.635*s,.34,.956,.029,brass);
    rod(.43*s,.559,.956,.295*s,.411,.956,.029,brass);
  }
  box(0,.854,0,8.91,.106,1.922,maple,37);
  box(0,.96,.548,8.73,.145,.719,green,2);
  box(0,1.099,.548,8.899,.075,.847,'#d9cead',13);
  box(0,1.079,.918,8.72,.02,.03,brass,5);

  for(const u of [-3,0,3]){
    // Keyboards face the clerk. A brass plaque and green folio mark
    // each check-in position on the guest side.
    box(u,.96,-.253,.431,.041,.259,ink,7);
    box(u,.987,-.253,.094,.26,.06,ink,7);
    box(u,1.13,-.252,.69,.394,.046,ink,7);
    box(u,1.16,-.28,.628,.333,.018,'#468181',1);
    box(u,1.21,-.209,.297,.159,.049,'#404547',7);
    box(u,.96,-.627,.628,.032,.227,ink,7);
    for(let j=0;j<3;j++)box(u,.992,-.69+j*.06,.56,.012,.029,'#737873',2);
    box(u-.65,1.174,.535,.694,.02,.548,green,4);
    box(u-.65,1.194,.531,.565,.014,.449,linen,13);
    box(u-.65,1.208,.36,.373,.006,.037,wine,2);
    box(u+.27,1.174,.762,.44,.034,.159,edge,37);
    box(u+.27,1.205,.762,.401,.103,.031,brass,5);
    box(u+.27,1.241,.78,.285,.021,.009,edge,2);
  }

  // Spring bell and open arrivals ledger, within reach of the main desk.
  shape(disc,.79,1.204,.522,.363,.06,.363,edge,7);
  shape(bell,.79,1.23,.522,.317,.291,.317,brass,5);
  shape(disc,.79,1.398,.522,.038,.061,.038,ink,5);
  shape(disc,.79,1.432,.522,.11,.025,.11,brass,5);
  box(1.59,1.174,.539,.801,.045,.58,wine,4);
  for(const s of pair){
    box(1.59+s*.184,1.219,.539,.344,.038,.519,linen,13);
    for(let i=-2;i<=2;i++)box(1.59+s*.184,1.257,.539+i*.073,.271,.006,.016,'#846950',2);
  }
  box(1.619,1.257,.721,.041,.007,.272,wine,4);
}
