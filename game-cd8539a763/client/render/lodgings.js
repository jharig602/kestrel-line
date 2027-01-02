// The second bed or equipment bay is independently dressed. The order is
// local to each room on each floor, so repeated rooms remain deterministic.
import {THREE as T} from './surface.js';
import {pillow} from './chaletBeds.js';
import {bedlinen,ironCot,rollpack,scaffold} from './quarters.js';

const pair=[-1,1],iron='#35424d',steel='#abb5b2',black='#182126',gold='#cc9446',
  cedar='#995934',pine='#cb9056',oak='#67402d',teal='#286d67',navy='#2b526b',
  blue='#6596a6',wine='#903435',red='#c53a24',orange='#e47f24',cream='#e3d4ae',
  paper='#f2ebda',sage='#7a8051',green='#49674a',glass='#93ced8';
const drum=new T.CylinderGeometry(.5,.5,1,12),axle=drum.clone().rotateZ(Math.PI/2);
const cap=drum.clone().rotateX(Math.PI/2),stud=new T.CylinderGeometry(.5,.5,1,7);
const ball=new T.SphereGeometry(.5,10,6),ring=new T.TorusGeometry(.416,.084,6,14);

function boarding(t){
  const {box,add,index}=t;
  const paint=index?teal:'#725849';
  // Wrought iron spindles and turned brass finials.
  for(const s of pair){
    const h=s<0?1.018:.769;
    for(const e of pair){
      add(drum,s*.914,h*.5,e*.398,.063,h,.063,paint);
      add(ball,s*.914,h,e*.398,.113,.123,.113,gold);
    }
    for(let j=-3;j<=3;j++)add(stud,.914*s,(h+.37)/2,j*.099,.037,h-.455,.037,paint);
    for(const y of [.403,h-.093])add(cap,s*.914,y,0,.056,.056,.809,paint);
    box(0,.33,s*.386,1.837,.103,.064,paint);
  }
  box(0,.35,0,1.796,.072,.751,oak,51);
  bedlinen(t,.564,index?navy:wine,cream);
  const x=index?-.357:.196;
  box(x,0,.063,.93,.254,.628,index?oak:green,24);
  for(const s of pair)box(x+.299*s,0,.063,.043,.266,.642,pine,39);
  box(x,.114,.386,.192,.049,.052,gold);
  if(!index){
    add(pillow,.519,.667,0,.494,.118,.734,cream,41);
    for(const s of pair)box(.514,.724,.211*s,.408,.011,.028,wine,39);
  }
}

function lodge(t){
  const {box,add,index}=t;
  // Round pine posts with lighter cut ends and a split-log headboard.
  for(const s of pair){
    const h=s<0?1.169:.739;
    for(const e of pair){
      add(drum,s*.902,h/2,e*.391,.151,h,.151,cedar,51);
      add(drum,s*.902,h,e*.391,.128,.011,.128,pine,51);
      add(drum,s*.902,h-.114,e*.391,.159,.051,.159,oak,51);
    }
    add(axle,0,.364,s*.386,1.852,.133,.133,cedar,51);
    add(cap,.904*s,.459,0,.146,.144,.857,pine,51);
  }
  for(let j=0;j<4;j++)add(cap,-.902,.585+.139*j,0,.141,.14,.757,j%2?cedar:pine,51);
  box(0,.38,0,1.79,.065,.738,oak,51);
  bedlinen(t,.591,index?green:wine,gold,true);
  // Fringed checked throw over the foot of the quilt.
  box(.532,.634,0,.491,.048,.781,index?navy:'#803729',53);
  for(const s of pair){
    box(.532+s*.127,.681,0,.052,.011,.781,black,41);
    box(.532,.683,.22*s,.491,.011,.06,black,41);
    box(.532+s*.071,.682,0,.013,.012,.781,cream,41);
  }
  for(let j=-5;j<=5;j++)box(.79,.641,.066*j,.07,.019,.023,cream,41);
  if(!index)add(pillow,-.362,.745,0,.212,.198,.391,'#95683e',53);
}

function dock(t){
  const {box,add,rod,index}=t,paint=index?green:navy;
  for(const s of pair){
    for(const e of pair){
      box(.919*s,0,.413*e,.073,1.841,.065,paint);
      box(.919*s,0,.413*e,.109,.096,.111,iron);
      box(.919*s,1.827,.413*e,.079,.043,.073,orange);
    }
    for(const y of [.24,1.169]){
      box(0,y,.393*s,1.856,.122,.069,paint);
      box(.91*s,y,0,.063,.481,.781,paint);
      for(let j=-2;j<=2;j++)box(.945*s,y+.309,.127*j,.01,.091,.073,iron,44);
    }
    rod([.896*s,.154,-.442],[-.896*s,1.209,-.442],.034,steel);
    box(-.354,1.672,.426*s,1.159,.112,.047,orange);
    box(.212,1.287,.426*s,.052,.491,.044,paint);
  }
  for(const y of [.258,1.195])box(0,y,0,1.825,.077,.752,iron);
  bedlinen(t,.48,index?green:'#795440',cream);
  bedlinen(t,1.417,index?'#bc552d':blue,paper);
  for(const x of [.31,.795])box(x,0,.448,.049,1.588,.054,steel,5);
  for(let j=0;j<6;j++)add(axle,.552,.164+.258*j,.451,.492,.047,.047,orange);
  if(index)rollpack(t,.586,1.586,teal);
}

function ship(t){
  const {box,add,index}=t;
  // A fitted berth with built-in locker, portlight and a lee board.
  box(0,0,0,1.917,.497,.821,navy);
  for(const s of pair){
    box(.444*s,.063,.413,.793,.342,.034,blue);
    box(.444*s,.259,.435,.183,.052,.026,gold);
    box(.923*s,.393,0,.086,.493,.89,cream,42);
    box(.921*s,.874,0,.101,.063,.906,oak,51);
  }
  box(0,.429,-.402,1.889,.894,.098,blue);
  box(0,1.293,-.406,1.91,.064,.119,oak,51);
  add(cap,-.377,1.006,-.345,.497,.497,.049,iron);
  add(ring,-.377,1.006,-.289,.495,.495,.476,gold);
  add(cap,-.377,1.006,-.314,.389,.389,.057,'#224759',43);
  for(let j=0;j<7;j++){
    const u=j*Math.PI*2/7;
    add(cap,-.377+.206*Math.cos(u),1.006+.206*Math.sin(u),-.25,.029,.029,.023,steel);
  }
  bedlinen(t,.638,index?navy:teal,cream);
  box(.433,.478,.42,.963,.311,.069,cedar,51);
  box(.433,.771,.42,.964,.052,.087,pine,51);
  // Bunk light and chart pocket.
  box(.415,.882,-.32,.569,.234,.123,navy);
  for(let j=0;j<3;j++)box(.25+.14*j,1.065,-.32,.12,.115+.018*j,.055,j===1?orange:cream,40);
  if(index)add(pillow,.493,.741,0,.443,.111,.639,wine,41);
}

function patrol(t){
  const {box,add,rod,index}=t;
  ironCot(t,.439,red);
  box(0,.281,0,1.751,.126,.77,orange,41);
  add(pillow,.114,.497,0,1.436,.249,.807,index?orange:red,53);
  add(pillow,-.711,.5,0,.269,.201,.697,cream,41);
  for(const s of pair){
    box(.406*s,.401,0,.061,.236,.777,iron,39);
    box(.406*s,.627,.151,.114,.034,.101,gold);
    for(const e of pair)rod([.748*s,.262,.398*e],[.919*s,.65,.401*e],.048,red);
    add(cap,.915*s,.633,0,.051,.051,.851,red);
  }
  box(.089,.616,0,.327,.014,.103,paper,41);
  box(.089,.617,0,.101,.015,.327,paper,41);
  if(index)rollpack(t,.645,.693,navy);
  else{
    add(ball,.628,.669,.006,.342,.304,.367,orange);
    add(cap,.65,.69,.172,.268,.123,.046,navy,43);
  }
}

// Enamel trolley with a lifting column between two wheel trucks.
function trolley({box,add},paint){
  for(const s of pair){
    box(.687*s,.182,0,.119,.073,.817,paint);
    for(const e of pair){
      const x=.687*s,z=.369*e;
      add(cap,x,.091,z,.182,.182,.078,black,44);
      add(cap,x,.091,z,.091,.091,.089,steel);
      box(x,.093,z,.067,.135,.098,paint);
      add(cap,x,.093,z,.042,.042,.109,iron);
    }
  }
  box(0,.173,0,1.439,.116,.466,paint);
  box(0,.277,0,.723,.223,.419,steel,5);
  box(0,.471,0,1.893,.094,.846,paint);
}
function infirmary(t){
  const {box,add,index}=t;
  trolley(t,teal);
  for(const s of pair){
    for(const e of pair)add(drum,.921*s,.754,.404*e,.066,.544,.066,steel);
    box(.916*s,.621,0,.073,.319,.803,teal);
    add(cap,.921*s,1.009,0,.056,.056,.849,steel);
    box(.956*s,.731,0,.017,.082,.246,paper,23);
    box(.957*s,.658,0,.016,.231,.077,paper,23);
    for(const x of [-.753,.107])box(x,.52,.447*s,.051,.401,.048,steel,5);
    for(const y of [.719,.887])add(axle,-.319,y,.447*s,.914,.05,.05,steel);
  }
  bedlinen(t,.707,index?teal:blue,paper);
  // Removable tray with folded dressings and a steel rinse basin.
  box(.473,.767,0,.487,.049,.767,cream,23);
  for(const s of pair)box(.473,.807,.369*s,.502,.052,.027,steel,5);
  add(drum,.456,.862,-.137,.316,.097,.316,steel);
  add(drum,.456,.913,-.137,.266,.014,.266,index?blue:iron,43);
  for(let j=0;j<2;j++)box(.469,.815+.043*j,.186,.304,.045,.192,paper,41,j*.11);
}

const hook=new T.TorusGeometry(.416,.084,4,8);
function isolation(t){
  const {box,add,rod,index}=t;
  trolley(t,cream);
  bedlinen(t,.709,index?'#678d83':'#7897b0',paper);
  // A folded privacy curtain hangs from the back rail. The gathered
  // pleats leave the patient side and the foot end open to the aisle.
  for(const s of pair){
    add(drum,s*.905,1.164,-.417,.052,1.327,.052,steel);
    box(.912*s,.497,0,.081,.368,.824,cream,23);
  }
  add(axle,0,1.807,-.419,1.88,.041,.041,steel);
  const count=index?8:13;
  for(let j=0;j<count;j++){
    const x=-.84+.104*j;
    box(x,.444,-.401,.136,1.263,.041,j%2?'#6f9d9a':'#a9cec0',41,j%2?.547:-.547);
    box(x,1.441,-.401,.137,.144,.046,j%2?glass:cream,43,j%2?.547:-.547);
    add(hook,x,1.743,-.411,.081,.164,.067,steel);
  }
  // Call panel mounted on the exposed upright.
  box(.81,1.044,-.373,.274,.43,.118,iron);
  box(.81,1.241,-.308,.216,.17,.016,glass,45);
  for(let j=-1;j<=1;j++)add(cap,.812+.067*j,1.124,-.311,.042,.042,.039,j?cream:red);
  rod([.774,1.052,-.379],[.721,.766,-.157],.021,iron);
  box(.958,.583,0,.018,.241,.339,orange);
  for(let j=-1;j<=1;j++)box(.97,.629+.055*j,0,.012,.024,.238,iron);
}

function clinic(t){
  const {box,add,rod,index}=t;
  ironCot(t,.624,cream);
  bedlinen(t,.624,index?navy:'#59817e',cream);
  // A steel traction frame with pulley, web sling and counterweight.
  for(const s of pair){
    for(const e of pair)add(drum,.916*s,.792,.412*e,.049,.751,.049,steel);
    add(cap,.916*s,1.157,0,.052,.052,.862,steel);
    box(.916*s,.57,0,.046,.289,.821,navy);
    rod([.916,.824,.411*s],[.912,1.512,0],.042,steel);
  }
  add(axle,.524,1.492,0,.835,.051,.054,steel);
  for(const x of [.18,.861])add(cap,x,1.457,0,.121,.127,.076,iron);
  rod([.18,1.51,0],[.86,1.51,0],.023,oak);
  rod([.875,1.462,.023],[.878,.944,.023],.021,oak);
  add(drum,.878,1.01,.021,.104,.231,.106,iron);
  for(const s of pair)rod([.161,1.455,.023],[.161,.992,.169*s],.019,oak);
  add(pillow,.165,.976,0,.263,.072,.39,index?wine:orange,41);
  // Clipboard.
  box(-.946,.589,0,.038,.427,.317,oak,51);
  box(-.968,.604,0,.016,.384,.286,paper,40);
  box(-.973,.958,0,.025,.068,.136,steel,5);
}


function table({box},metal=false){
  const c=metal?steel:cedar,m=metal?5:51;
  for(const s of pair){
    for(const v of pair){
      box(.805*s,0,.328*v,.124,.793,.113,c,m);
      box(.805*s,0,.328*v,.145,.092,.136,metal?black:oak,m);
    }
    box(.805*s,.176,0,.077,.107,.67,c,m);
    box(0,.612,.339*s,1.72,.149,.074,c,m);
  }
  box(0,.727,0,1.91,.092,.851,c,m);
}
function kitchen(t){
  const {box,add,index}=t;
  table(t,true);
  box(0,.182,0,1.551,.064,.664,iron);
  // Nested plates and mixing bowls on the undershelf.
  for(const s of pair){
    for(let j=0;j<(s>0?4:2);j++)add(drum,s*.433,.282+.061*j,0,.485,.063,.485,cream,23);
    add(drum,s*.433,s>0?.496:.373,0,.409,.013,.409,paper,23);
  }
  const x=index?-.528:.528;
  add(drum,x,1.013,-.033,.554,.391,.554,iron);
  for(const s of pair)box(x+s*.313,1.087,-.033,.164,.06,.119,black,44);
  add(drum,x,1.205,-.033,.583,.047,.583,steel);
  if(index){
    add(drum,x,1.232,-.033,.571,.055,.571,steel);
    add(drum,x,1.291,-.033,.139,.079,.139,black,44);
  }else{
    add(drum,x,1.232,-.033,.528,.015,.528,'#8b4c28',23);
    for(let j=0;j<5;j++)add(ball,x+.144*Math.sin(j*1.25),1.242,-.033+.124*Math.cos(j*1.25),.089,.041,.056,j%2?orange:sage,23);
  }
  box(-x,.819,0,.729,.069,.609,pine,51);
  // Sliced produce, knife with dark handle and a folded tea towel.
  for(let j=0;j<3;j++)add(ball,-x+.173*(j-1),.958,-.132,.166,.156,.163,index?green:red,35);
  for(let j=0;j<4;j++)add(drum,-x-.205+.077*j,.914,.083,.134,.049,.131,index?cream:orange,35);
  box(-x-.161,.888,.221,.264,.071,.04,steel,5);
  box(-x+.105,.923,.221,.296,.057,.047,black,44);
  add(pillow,0,.854,.029,.231,.084,.638,index?blue:cream,41);
}

function payroll(t){
  const {box,add,rod,index}=t;
  table(t);
  box(-.528,.081,0,.614,.623,.705,oak,51);
  for(let j=0;j<3;j++){
    box(-.528,.111+.183*j,.361,.571,.157,.044,pine,51);
    box(-.528,.168+.183*j,.392,.162,.035,.036,gold);
  }
  // Counting grille, brass pass-through and a green glass shade.
  for(const x of [-.847,.836])box(x,.818,-.316,.087,.864,.082,oak,51);
  box(0,1.603,-.316,1.788,.098,.113,pine,51);
  for(let j=-5;j<=5;j++){
    const low=Math.abs(j)<2?1.115:.811;
    add(stud,j*.144,(low+1.619)/2,-.314,.026,1.619-low,.026,gold);
  }
  box(0,1.082,-.317,.59,.059,.067,gold,5);
  add(drum,.646,.858,.029,.317,.079,.317,iron);
  add(drum,.646,1.119,.029,.044,.471,.045,gold);
  add(axle,.566,1.336,.047,.48,.244,.267,teal,23);
  box(.566,1.225,.047,.416,.039,.217,cream,45);
  // Open ledger, receipts and bundled notes.
  for(const s of pair){
    box(.027+.173*s,.818,.086,.339,.071,.481,wine,24);
    box(.027+.173*s,.876,.086,.317,.032,.442,paper,40);
    for(let i=0;i<5;i++)box(.027+.166*s,.908,-.056+.067*i,.232,.009,.017,i===1?wine:iron,40);
  }
  rod([-.137,.928,-.022],[.207,.928,.127],.019,black);
  if(index){
    for(let j=0;j<3;j++)add(drum,-.56+.104*j,.908-.0195*j,.259,.079,.18-.039*j,.079,gold);
    box(.589,.818,.267,.41,.026,.135,cream,40,.098);
    box(.466,.845,.263,.096,.009,.057,wine,40,.098);
  }
  for(let j=0;j<(index?1:3);j++){
    box(-.583,.818+.071*j,.052,.432,.073,.269,green,40);
    box(-.583,.818+.071*j,.052,.081,.076,.274,cream,39);
  }
}
// The ties draw out four points on the hide. The loose edges curve
// inward between them and the centre hangs forward of the drying rack.
const pelt=new T.BoxGeometry(1,1,1,16,6,1);
{
  const p=pelt.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*2,y=p.getY(i)*2;
    const corner=Math.exp(-(((Math.abs(x)-.87)*10)**2));
    const width=.44+.074*y*y+.019*Math.sin(7*y);
    const hem=.286+.166*corner+.052*Math.cos(x*5)+.014*Math.sin(12*x);
    const drape=.042*(1-x*x)*(1-y*y)+.007*Math.sin(x*17+y);
    p.setXYZ(i,x*width,y*hem+p.getX(i)*.023,drape+.024*p.getZ(i));
  }
  pelt.computeVertexNormals();
}
function trapper(t){
  const {box,add,rod,index}=t;
  table(t);
  box(0,.168,0,1.634,.072,.104,oak,51);
  // Tensioned skin on a stretcher. Vary both outline and coat.
  for(const s of pair)box(.812*s,.682,-.348,.076,1.117,.067,oak,51);
  for(const y of [.846,1.743])box(0,y,-.348,1.697,.077,.069,pine,51);
  const hide=index?'#824831':'#ac8153';
  add(pelt,0,1.327,-.327,1.352,.764,1,hide,24);
  for(const s of pair)for(const v of pair){
    rod([.733*s,1.335+.396*v,-.344],[.43*s,1.327+.176*v,-.327],.026,cream);
    rod([.827*s,1.335+.163*v,-.344],[.463*s,1.327+.126*v,-.327],.025,cream);
  }
  // A second layer follows the curve of the spine.
  add(pelt,0,1.327,-.316,1.326,.268,1,index?'#673e28':'#91603a',24);
  // Waxed leather rolls and a two-handed drawknife.
  for(let j=0;j<(index?2:1);j++){
    add(axle,-.395,.932,.001+j*.236,.863,.227,.227,j?pine:oak,24);
    for(const s of pair)add(axle,-.395+.264*s,.934,.001+j*.236,.048,.238,.238,cream,39);
  }
  box(.475,.819,.04,.713,.072,.539,pine,51);
  box(.467,.894,.024,.503,.046,.081,steel,5);
  for(const s of pair)add(cap,.467+.248*s,.934,.128,.074,.074,.311,oak,51);
}


function parcels(t){
  const {box,add,index}=t;
  const levels=scaffold(t,oak,true,.535);
  for(const [i,y] of levels.entries()){
    // Divided mail slots and individually labelled bundles.
    if(i===1){
      for(let j=-4;j<=4;j++)box(.321*j,y,0,.041,.421,.726,cedar,51);
      for(let j=0;j<8;j++){
        const x=-1.122+.321*j;
        for(let m=0;m<2+(j+index)%3;m++){
          const z=.063-.051*m;
          box(x,y+.065*m,z,.239,.061,.513,m%2?cream:paper,40);
          box(x,y+.065*m,z,.052,.066,.524,(j+index)%2?blue:red,39);
        }
      }
      continue;
    }
    for(let j=0;j<4;j++){
      if(i===2&&j===1&&index)continue;
      const x=-.955+.634*j,h=.217+.056*((i+j+index)%4);
      box(x,y,0,.583,h,.631,(j+i)%2?'#bf894f':'#986838',48);
      box(x,y,0,.051,h+.009,.642,cream,39);
      box(x,y+h,.05,.591,.012,.048,cream,39);
      box(x+.129,y+h,.19,.174,.009,.116,paper,40,.124);
      box(x-.116,y+.061,.32,.132,.084,.016,(j+i)%2?navy:wine,40);
    }
  }
  for(const s of pair){
    box(.931*s,1.212,.427,.39,.163,.042,navy);
    for(let j=-1;j<=1;j++)box(.931*s+.076*j,1.247,.452,.039,.088,.014,paper,40);
    add(cap,.931*s+.161,1.292,.451,.032,.032,.022,gold);
  }
}

function avalanche({box,add,rod,index}){
  // Full-height shovel well beside short shelves of beacons and aid packs.
  for(const x of [-1.36,.291,1.36]){
    for(const s of pair){
      box(x,0,.377*s,.076,1.741,.083,iron);
      box(x,0,.377*s,.118,.076,.123,black,44);
    }
    box(x,1.683,0,.075,.068,.801,orange);
  }
  box(0,.094,0,2.797,.096,.813,iron);
  box(0,1.68,-.365,2.782,.077,.074,orange);
  rod([-1.344,.147,-.414],[1.343,1.688,-.414],.047,steel);
  for(let j=0;j<3;j++){
    const y=.19+.513*j;
    if(j)box(-.528,y-.072,0,1.653,.071,.749,steel,5);
    for(const s of pair){
      const x=-.541+.389*s;
      if(j===2){
        add(pillow,x,y+.196,-.01,.68,.392,.667,index?navy:red,41);
        for(const e of pair)box(x+e*.227,y,-.018,.052,.377,.578,iron,39);
        box(x,y+.39,0,.244,.019,.083,paper,41);
        box(x,y+.391,0,.073,.02,.238,paper,41);
      }else{
        box(x,y,0,.679,.342,.634,j?orange:navy);
        box(x,y+.241,0,.701,.059,.646,iron);
        box(x,y+.061,.321,.223,.081,.029,cream,40);
        for(const e of pair)box(x+.228*e,y+.199,.327,.074,.137,.033,steel,5);
      }
    }
  }
  box(.817,.918,-.126,1.036,.118,.084,iron);
  for(const s of pair){
    const x=.816+.244*s;
    add(drum,x,.973,-.056,.048,1.187,.048,steel);
    add(hook,x,1.631,-.061,.204,.219,.164,orange);
    box(x,.19,-.024,.377,.406,.093,s<0?orange:red);
    box(x,.195,.037,.378,.058,.046,steel,5);
    for(const e of pair)box(x+.169*e,.197,.049,.042,.391,.106,s<0?orange:red);
    add(stud,x,.572,.015,.087,.137,.083,iron);
  }
}

// Common floor stand with a rear brace and a top comb.
function stand({box,rod},paint,m=42){
  for(const s of pair){
    box(.865*s,0,0,.148,.101,.873,iron);
    box(.861*s,.086,-.194,.084,1.477,.089,paint,m);
    rod([.861*s,.08,.387],[.861*s,.681,-.194],.042,steel);
  }
  box(0,.094,-.017,1.811,.082,.673,paint,m);
  box(0,1.457,-.194,1.811,.103,.097,paint,m);
}

function canoe(t){
  const {box,add,index}=t;
  stand(t,cedar,51);
  box(0,.812,-.186,1.803,.116,.133,oak,51);
  // Three varnished paddles with pear-shaped blade and T-grip.
  for(let j=0;j<3;j++){
    const x=-.681+j*.279;
    add(drum,x,1.171,-.099,.048,1.256,.048,pine,51);
    add(axle,x,1.784,-.099,.176,.062,.062,oak,51);
    add(pillow,x,.51,-.101,.224,.681,.084,j===1?(index?teal:red):pine,51);
    box(x,.284,-.067,.026,.386,.026,oak,51);
    box(x,1.452,-.102,.129,.09,.134,iron);
  }
  // A pair of buoyancy vests with shoulder loops and two web belts.
  for(const s of pair){
    const x=.427+.224*s,paint=s===(index?1:-1)?orange:red;
    add(hook,x,1.384,-.135,.121,.211,.198,steel);
    add(pillow,x,.931,-.078,.403,.768,.237,paint,41);
    for(const e of pair){
      add(pillow,x+.098*e,.867,.046,.179,.613,.188,paint,41);
      box(x+.106*e,1.051,.139,.113,.077,.017,cream,39);
    }
    for(const y of [.651,.871]){
      box(x,y,.131,.39,.052,.046,iron,39);
      box(x,y-.013,.157,.096,.077,.037,steel);
    }
  }
}

// Bend the tips out of the comb. The same mould is stored flat or upright.
const ski=new T.BoxGeometry(1,1,1,1,18,1);
{
  const p=ski.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),tip=Math.max(0,(y-.389)*9);
    const w=.79+.76*y*y-.289*tip**2;
    p.setXYZ(i,p.getX(i)*w,y,p.getZ(i)+tip**2*2.46-.279*Math.cos(7*y));
  }
  ski.computeVertexNormals();
}
const flatSki=ski.clone().rotateY(-Math.PI/2).rotateZ(-Math.PI/2);
const paints=[red,teal,orange,navy,green,wine];
function rental(t){
  const {box,add,index}=t;
  stand(t,iron);
  box(0,.51,-.182,1.801,.137,.101,orange);
  for(let j=-2;j<=2;j++){
    const x=.319*j,c=paints[j+2+index],h=1.671-.083*((j+2+index)%3);
    box(x,1.462,-.076,.269,.061,.182,steel,5);
    for(const s of pair){
      const u=x+.071*s;
      add(ski,u,.176+h/2,.038,.148,h,.039,c);
      box(u,h+.011,.081,.124,.071,.019,paper,42);
      box(u,1.372,.059,.041,.224,.011,cream,42);
      for(const y of [.691,.989]){
        box(u,y,.093,.098,.137,.093,black,44);
        box(u,y+.034,.137,.083,.059,.039,steel);
      }
    }
  }
}
function storage(t){
  const {box,add,index}=t;
  stand(t,navy);
  for(let j=0;j<4;j++){
    const y=.311+.349*j;
    for(const s of pair){
      box(.863*s,y-.067,.054,.08,.058,.587,steel);
      box(.863*s,y-.029,.331,.08,.119,.054,orange);
    }
    if(j===1&&index)continue;
    for(const s of pair){
      const z=.107+.104*s;
      add(flatSki,0,y+.026,z,1.738,.049,.179,paints[j+index]);
      for(const e of pair){
        box(.148*e,y+.089,z,.127,.096,.104,black,44);
        box(.148*e,y+.167,z,.069,.031,.098,steel);
        box(.476*e,y-.014,z,.052,.092,.181,cream,39);
      }
    }
  }
}

export const lodgings={
  'Avalanche supply rack':avalanche,'Parcel sorting shelves':parcels,
  'Canoe rental stand':canoe,'Rental ski rack':rental,'Ski storage rack':storage,
  'Kitchen worktable':kitchen,'Mill payroll desk':payroll,'Trapper worktable':trapper,
  'Infirmary bed':infirmary,'Isolation bed':isolation,'Rail clinic bed':clinic,
  'Boarding house bed':boarding,'Lodge bed':lodge,'Dock worker bunk':dock,
  'Ship crew bunk':ship,'Ski patrol cot':patrol
};
