// Dedicated appearances for the server's arms placements. Both use the
// searchable tile's local axes, edge wear and common blue-and-brass seal.
import { THREE } from './surface.js';
const dial=new THREE.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2);
const rim=new THREE.TorusGeometry(.45,.05,6,20);
const pair=[-1,1];
const steel='#a3aaa5',dark='#20292e',brass='#dfad56',paper='#ded4ae';
const graphite='#303b3e',plate='#455457',nickel='#8b9998',black='#141b1d';
const ochre='#bf7536',red='#d95436',bronze='#97632d';

export function gunSafe({part,round,cylinder,seal,serial}){
  // Sunken plinth, box-section frame and a thick recessed door.
  part(0,0,0,.748,.085,.644,dark);
  part(0,.077,-.024,.818,1.461,.668,graphite);
  part(0,.126,.31,.717,1.37,.054,black);
  part(0,.151,.335,.668,1.317,.063,'#344c49');
  part(0,.206,.366,.598,1.198,.015,plate);
  for(const s of pair){
    part(.371*s,.119,.313,.052,1.378,.049,nickel);
    part(.293*s,.221,.377,.012,1.162,.008,brass);
    part(.407*s,.154,-.031,.018,1.299,.49,'#273438');
    for(const z of pair)part(.416*s,.222,.184*z,.024,1.17,.044,plate);
    part(0,.783+s*.658,.378,.579,.014,.011,brass);
    const y=.724+.422*s;
    cylinder(.348,y,.364,.088,.192,steel);
    cylinder(.348,y+.08,.364,.093,.039,dark);
    part(.305,y+.054,.363,.122,.078,.052,nickel);
    for(const t of pair){
      cylinder(s*.311,.061,t*.258,.041,.022,steel);
      part(s*.344,.005,t*.289,.118,.058,.068,black);
    }
  }
  // Three-lug live bolt wheel, set forward of its back plate.
  const x=-.05,h=.816;
  round(dial,x,h,.382,.369,.369,.037,dark);
  round(dial,x,h,.407,.312,.312,.027,nickel);
  round(dial,x,h,.422,.281,.281,.019,graphite);
  round(rim,x,h,.459,.339,.339,.299,brass);
  round(dial,x,h,.442,.105,.105,.082,bronze);
  for(let j=0;j<3;j++){
    const a=Math.PI*2*j/3;
    for(let n=1;n<=3;n++){
      round(dial,x+.041*n*Math.sin(a),h+.041*n*Math.cos(a),.458,.049,.049,.028,brass);
    }
    round(dial,x+.147*Math.sin(a),h+.147*Math.cos(a),.456,.056,.056,.055,steel);
  }
  round(dial,x,h,.483,.066,.066,.018,steel);
  part(-.239,.7,.41,.034,.24,.043,steel);
  for(const s of pair)part(-.239,.797+.106*s,.39,.052,.046,.069,dark);
  // Pin pad, status lamp and protected manufacturer's plate.
  part(.168,.922,.391,.181,.27,.038,black);
  part(.168,1.12,.412,.133,.043,.008,'#397a74');
  part(.209,1.13,.418,.028,.017,.006,red);
  for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)
    part(.168+.044*j,.951+i*.051,.417,.029,.03,.015,i===0&&j===1?brass:steel);
  part(0,1.268,.389,.342,.084,.018,bronze);
  for(let i=-3;i<=3;i++)part(i*.039,1.29,.401,.021,.029+(i+serial)%3*.008,.009,paper);
  for(let j=0;j<3;j++)part(0,.314+j*.057,.378,.38,.024,.017,dark);
  // A top lock escutcheon remains visible from every camera heading.
  part(0,1.53,-.003,.846,.027,.724,dark);
  part(0,1.557,-.003,.772,.018,.65,plate);
  for(const s of pair){
    part(.347*s,1.575,0,.023,.013,.623,steel);
    for(const t of pair)cylinder(.346*s,1.587,.26*t,.038,.009,dark);
  }
  cylinder(0,1.574,-.046,.449,.013,dark);
  cylinder(0,1.587,-.046,.396,.012,brass);
  cylinder(0,1.599,-.046,.337,.008,graphite);
  for(let i=0;i<3;i++)part(0,1.607+i*.002,-.046,.039,.007,.291,steel,i*Math.PI/3);
  cylinder(0,1.618,-.046,.091,.002,brass);
  seal(.211,1.557,.245);
}

export function pistolCase({part,round,roll,cylinder,seal}){
  // Small injection-moulded hard case with two recessed hinges, a continuous
  // gasket, paired over-centre catches and a folding rubber handgrip.
  const body='#273640',edge='#4c5f62';
  part(0,0,-.038,.758,.136,.497,body);
  part(0,.126,-.038,.777,.041,.519,black);
  part(0,.159,-.038,.77,.091,.511,body);
  part(0,.243,-.038,.706,.033,.455,graphite);
  for(const s of pair){
    for(const t of pair){
      part(.341*s,.012,-.038+.209*t,.119,.232,.106,dark);
      part(.34*s,.235,-.038+.211*t,.117,.038,.092,edge);
    }
    for(let j=0;j<2;j++){
      const x=s*(.266+j*.063);
      part(x,.24,-.042,.034,.063,.376,edge);
      part(x,.302,-.042,.013,.008,.323,slateTrim);
    }
    round(roll,s*.224,.151,-.309,.194,.067,.067,dark);
    round(roll,s*.224,.151,-.312,.076,.072,.072,steel);
    part(s*.257,.06,.236,.121,.189,.05,black);
    part(s*.257,.093,.266,.085,.132,.027,steel);
    part(s*.257,.179,.278,.059,.033,.008,red);
    part(s*.257,.083,.276,.103,.039,.031,graphite);
    part(s*.121,.104,.264,.058,.074,.151,dark);
    cylinder(s*.121,.173,.25,.044,.011,steel);
  }
  part(0,.104,.34,.288,.082,.068,black);
  for(let j=-3;j<=3;j++)part(j*.031,.109,.34,.013,.081,.073,graphite);
  // Brass handgun silhouette on a recessed dark lid, legible at raid zoom.
  part(0,.276,-.044,.432,.019,.267,black);
  part(0,.295,-.044,.39,.012,.23,body);
  part(0,.307,-.084,.314,.016,.063,brass);
  part(-.086,.307,-.005,.075,.016,.142,brass,-.322);
  part(.021,.308,-.043,.172,.013,.023,ochre);
  part(.025,.307,-.014,.018,.014,.044,brass);
  part(-.018,.307,.005,.091,.014,.015,brass);
  part(.124,.309,-.124,.031,.013,.025,brass);
  part(-.106,.309,-.124,.039,.013,.024,brass);
  for(const s of pair)part(.11*s,.27,.139,.217,.015,.015,steel);
  seal(0,.267,.136);
}
const slateTrim='#617478';
