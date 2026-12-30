// Evidence stations keep their mounts and fittings when a player takes the
// loose object. The site's local +Z edge faces the aisle.
import {THREE as T} from './surface.js';
const iron='#35404a',black='#151f26',steel='#a9b4b4',gold='#e3ab4c',brass='#ab6931',
  red='#b93725',wine='#793738',teal='#21665f',blue='#306181',mint='#8accb5',
  paper='#f2e5c6',cream='#d4ba8e',pine='#ba8052',oak='#79442d',wood='#512e21';
const pair=[-1,1],round=new T.CylinderGeometry(.5,.5,1,48);
const loop=new T.TorusGeometry(.409,.091,6,20).rotateX(-Math.PI/2);
const eye=new T.TorusGeometry(.4,.1,6,14);
const sphere=new T.SphereGeometry(.5,14,8);
const flare=new T.CylinderGeometry(.28,.5,1,20);

// Cast plinths and timber counters use different feet and trim.
function base({box},h,c,timber=false){
  const f=timber?51:42;
  box(0,0,0,.766,.106,.68,timber?wood:black,f);
  box(0,.083,0,.711,h-.128,.612,c,f);
  box(0,h-.072,0,.842,.072,.756,timber?pine:iron,f);
  for(const s of pair)box(.339*s,.098,.307,.044,h-.17,.042,timber?wood:steel,f);
}
function drawers(t,h,c){
  base(t,h,c,true);
  for(let j=0;j<3;j++){
    const y=.116+j*(h-.2)/3;
    t.box(0,y,.311,.606,(h-.244)/3,.053,oak,51);
    t.box(0,y+.069,.347,.182,.049,.061,gold,5);
  }
}
function bolts({disc},y){
  for(const s of pair)for(const v of pair)disc(s*.364,y,v*.316,.055,.029,steel);
}
function page({box},x,y,z,w,d,ink=blue){
  box(x,y,z,w,.024,d,paper,40);
  box(x,y+.024,z-.349*d,w*.864,.007,.104*d,ink,40);
  for(let j=0;j<4;j++)box(x-w*.053,y+.024,z+d*(j*.126-.175),w*(j===2?.527:.729),.007,.024,iron,40);
}

function rewinder(t){
  const {box,disc}=t;
  base(t,.824,teal);
  for(let j=-2;j<=2;j++)box(j*.089,.398,.31,.046,.226,.022,black);
  bolts(t,.827);
  disc(-.118,.846,0,.534,.041,black);
  disc(-.118,.915,0,.058,.151,gold);
  // Film guides and take-up spindle.
  for(const s of pair){
    disc(.256,.905,.189*s,.076,.167,steel);
    disc(.256,.986,.189*s,.097,.026,red);
  }
  t.item(()=>{
    disc(-.118,.903,0,.463,.081,wood);
    for(const y of [.878,.953])disc(-.118,y,0,.493,.019,steel);
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      disc(-.118+.145*Math.sin(a),.965,.145*Math.cos(a),.114,.01,black);
    }
    disc(-.118,.972,0,.111,.026,brass);
    box(.182,.893,.156,.293,.029,.051,black,44,-.462);
  });
}

function press(t){
  const {box,disc}=t;
  base(t,.501,iron);bolts(t,.502);
  box(0,.499,-.292,.593,.731,.137,red);
  box(0,1.079,-.133,.621,.17,.447,iron);
  disc(0,1.159,.024,.218,.325,steel);
  disc(0,1.324,.024,.239,.057,red);
  box(0,.511,.096,.612,.058,.477,steel,5);
  for(const s of pair){
    box(.274*s,.567,.096,.074,.082,.462,iron);
    disc(.249*s,1.165,.102,.071,.052,gold,'z');
  }
  t.item(()=>{
    box(0,.569,.111,.389,.107,.389,brass,5);
    disc(0,.687,.111,.341,.049,gold);
    disc(0,.716,.111,.294,.019,wood);
    for(let j=0;j<4;j++)box(0,.725,.111,.29,.015,.025,gold,5,j*Math.PI/4);
    disc(0,.745,.111,.088,.029,gold);
  });
}

function roster(t){
  const {box,disc}=t;
  drawers(t,.841,oak);
  box(0,.84,0,.764,.027,.661,teal,24);
  // Staff cards in individual slots.
  for(let j=-2;j<=2;j++){
    const x=.144*j,h=.211+.039*((j+2+t.k)%3);
    box(x,.868,-.283,.126,h,.064,cream,40);
    box(x,.818+h,-.247,.088,.017,.013,iron,40);
  }
  box(0,.862,-.204,.779,.127,.062,wood,51);
  disc(.268,.897,.116,.169,.062,iron);
  disc(.268,.979,.116,.113,.113,steel);
  t.item(()=>{
    page(t,-.097,.866,.094,.439,.496);
    for(const z of [.068,.19])box(-.028,.897,z,.244,.014,.046,black,40);
    box(-.261,.901,.089,.034,.012,.437,wine,40);
  });
}

function garden(t){
  const {box,disc,add,rod}=t;
  box(0,0,0,.814,.13,.721,teal);
  for(const s of pair){
    box(.386*s,.126,0,.047,.186,.724,teal);
    box(0,.129,.34*s,.759,.121,.051,teal);
    disc(.163*s,.179,-.138,.276,.104,oak);
    disc(.163*s,.237,-.138,.216,.02,wood);
    for(let j=-1;j<=1;j++){
      const x=s*.163+j*.097,h=.475-.082*Math.abs(j);
      rod([s*.163,.236,-.14],[x,h,-.14],.021,teal);
      add(sphere,x,h,-.141,.117,.136,.134,j?'#559059':'#8fab45',35);
    }
  }
  box(0,.128,.161,.608,.099,.209,pine,51);
  for(let j=-1;j<=1;j++)disc(.19*j,.231,.161,.154,.018,black);
  t.item(()=>{
    disc(0,.381,.161,.139,.308,mint,'y',43);
    disc(0,.332,.161,.141,.143,'#609338','y',43);
    disc(0,.516,.161,.161,.067,steel);
    disc(0,.559,.161,.13,.023,red);
    box(0,.366,.232,.108,.093,.014,paper,40);
  });
}

function weather(t){
  const {box,disc,rod}=t;
  base(t,.854,blue);
  for(const s of pair){
    disc(.211*s,1.063,-.268,.277,.157,iron,'z');
    disc(.211*s,1.063,-.182,.234,.029,paper,'z');
    rod([.211*s,1.063,-.161],[.259*s,1.134,-.161],.018,red);
    box(.211*s,.853,-.269,.12,.176,.111,steel);
  }
  box(0,.851,.091,.698,.046,.462,black);
  t.item(()=>{
    box(0,.899,.086,.593,.019,.425,paper,40);
    for(let j=-2;j<=2;j++)box(j*.101,.918,.088,.011,.006,.368,blue,40);
    const pt=j=>[j*.085,.939,.083+.119*Math.sin(1.68*j)];
    for(let j=-3;j<3;j++)rod(pt(j),pt(j+1),.026,red);
  });
}

function lock(t){
  const {box,disc,add}=t;
  base(t,.562,'#b6692d');
  for(let j=-1;j<=1;j++)box(j*.145,.19,.311,.059,.218,.023,iron);
  box(0,.56,-.186,.653,.392,.318,iron);
  disc(0,.779,-.012,.273,.063,brass,'z');
  disc(0,.816,.024,.084,.02,black,'z');
  box(0,.701,.029,.049,.114,.026,black);
  for(const s of pair)box(.247*s,.649,-.019,.053,.213,.024,steel);
  t.item(()=>{
    add(loop,-.183,.601,.192,.23,.23,.23,gold);
    box(.069,.573,.192,.361,.058,.069,gold,5);
    for(const x of [.109,.207])box(x,.573,.257,.049,.054,.105,gold,5);
    box(-.075,.564,.192,.048,.083,.159,steel,5);
  });
}

function portrait(t){
  const {box,disc,add}=t;
  drawers(t,.831,'#665642');
  // Reading lamp with a broad green shade and pull.
  disc(-.207,.863,-.178,.272,.064,brass);
  disc(-.207,1.039,-.178,.044,.346,gold);
  add(flare,-.207,1.24,-.178,.321,.201,.327,teal,41);
  disc(-.207,1.344,-.178,.061,.039,gold);
  box(.189,.83,-.183,.282,.112,.24,wine,24,.104);
  t.item(()=>{
    box(0,.832,.137,.542,.032,.399,paper,40);
    box(0,.865,.124,.478,.012,.312,'#af8b60',40);
    for(let j=-1;j<=1;j++){
      const x=.141*j,z=.057+.049*Math.abs(j);
      disc(x,.882,z,.09,.012,cream,'y',40);
      box(x,.882,z-.038,.114,.009,.037,wood,40);
      box(x,.879,z+.092,.119,.011,.102,iron,40);
    }
  });
}

function nursery(t){
  const {box,disc}=t;
  base(t,.895,teal,true);
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    const x=.209*i,y=.132+j*.219;
    box(x,y,.312,.196,.199,.056,j%2?oak:pine,51);
    box(x,y+.083,.35,.123,.071,.034,gold,5);
  }
  for(const s of pair){
    disc(.276*s,.991,-.168,.174,.194,mint,'y',43);
    disc(.276*s,1.093,-.168,.184,.038,steel);
  }
  t.item(()=>{
    box(0,.895,.066,.349,.052,.484,cream,40);
    box(0,.948,.092,.263,.011,.327,teal,40);
    for(let j=0;j<3;j++)box(0,.959,.049+.063*j,.091+j*.051,.009,.055,paper,40);
    disc(0,.959,-.136,.055,.023,red);
  });
}

function post(t){
  const {box,disc}=t;
  base(t,.744,blue,true);
  for(const x of [-.36,0,.36])box(x,.744,-.171,.035,.596,.34,wood,51);
  for(let j=0;j<4;j++){
    const y=.75+.185*j;
    box(0,y,-.174,.764,.041,.36,oak,51);
    if(j===3)continue;
    const x=j%2?.171:-.171;
    box(x,y+.041,-.142,.238,.063,.302,paper,40);
    box(x,y+.046,.016,.038,.064,.03,red,39);
  }
  t.item(()=>{
    box(0,.744,.183,.531,.036,.297,paper,40);
    for(const x of [.121,.194])disc(x,.784,.109,.062,.016,red,'y',40);
    for(let i=0;i<3;i++)box(-.071,.781,.143+.051*i,.239-.026*i,.007,.018,blue,40);
  });
}

function punch(t){
  const {box,disc}=t;
  base(t,.767,teal);
  box(0,.764,-.19,.587,.596,.297,'#59767a');
  disc(0,1.167,-.027,.315,.066,gold,'z');
  disc(0,1.167,.01,.268,.017,paper,'z');
  box(-.05,1.154,.023,.129,.027,.026,black);
  box(0,1.161,.023,.028,.099,.026,black);
  box(0,.843,-.022,.428,.087,.067,black);
  box(0,.759,.147,.493,.094,.424,steel);
  disc(.338,1.023,-.169,.091,.379,red);
  t.item(()=>{
    box(0,.855,.153,.298,.028,.399,cream,40);
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)
      if(i!==1||j!==1)box(.084*i,.883,.031+.071*j,.039,.008,.038,black,40);
    box(0,.883,.303,.262,.009,.036,red,40);
  });
}

function bank(t){
  const {box,disc}=t;
  base(t,.706,wood,true);
  for(let i=-4;i<=4;i++){
    const x=.093*i,y=Math.abs(i)<2?.932:.696;
    disc(x,(1.319+y)/2,-.18,.03,1.319-y,gold);
  }
  box(0,1.305,-.18,.831,.079,.118,oak,51);
  box(0,.923,-.18,.394,.051,.056,brass);
  box(0,.706,.097,.669,.046,.473,teal,24);
  t.item(()=>{
    page(t,0,.753,.099,.413,.437,wine);
    disc(.121,.789,.228,.097,.019,red,'y',40);
  });
}

function stamps(t){
  const {box,disc}=t;
  drawers(t,.793,wood);
  disc(-.034,.837,-.149,.417,.079,brass);
  disc(-.034,1.033,-.149,.051,.361,iron);
  disc(-.034,1.173,-.149,.478,.056,steel);
  for(let j=0;j<6;j++){
    const x=-.034+.184*Math.cos(j*Math.PI/3),z=-.149+.171*Math.sin(j*Math.PI/3);
    disc(x,1.125,z,.051,.288,oak);
    disc(x,1.258,z,.109,.114,j%2?wine:black);
    box(x,.951,z,.107,.067,.099,wood,51);
  }
  t.item(()=>{
    page(t,0,.794,.203,.496,.291);
    for(const x of [.071,.141])box(x,.826,.286,.061,.011,.053,red,40);
  });
}

function openBook({box,rod},y,c){
  box(0,y,.103,.61,.061,.408,c,24);
  for(const s of pair){
    page({box},.145*s,y+.061,.103,.276,.371,c);
    rod([.081*s,y+.107,.198],[.173*s,y+.107,.243],.016,blue);
    rod([.173*s,y+.107,.243],[.189*s,y+.107,.207],.016,blue);
  }
}
function reception(t){
  const {box,disc,add}=t;
  base(t,.888,oak,true);
  box(0,.881,-.277,.74,.352,.09,wood,51);
  for(let j=-2;j<=1;j++){
    const x=.138*j;
    box(x,1.114,-.207,.031,.026,.092,gold);
    box(x,.984,-.166,.075,.133,.018,j%2?red:cream,24);
  }
  disc(.272,.902,-.16,.184,.047,black);
  add(sphere,.272,.94,-.16,.148,.086,.146,gold);
  disc(.272,.998,-.16,.039,.054,steel);
  t.item(()=>openBook(t,.889,wine));
}

function tap(t){
  const {box,disc,rod,add}=t;
  base(t,.663,iron);bolts(t,.666);
  box(0,.656,-.204,.687,.412,.228,teal);
  for(let j=-2;j<=2;j++){
    box(j*.119,.764,-.077,.079,.181,.057,black);
    disc(j*.119,.848,-.041,.064,.04,j%2?steel:gold,'z');
  }
  t.item(()=>{
    for(let i=0;i<2;i++)add(loop,0,.702+.049*i,.138,.353,.293,.328,black,44);
    for(const s of pair){
      rod([.114*s,.736,.114],[.225*s,.741,.16],.027,black);
      rod([.225*s,.741,.16],[.225*s,.817,-.035],.031,black);
      box(.227*s,.794,-.019,.081,.082,.128,s<0?red:blue);
      box(.229*s,.864,-.031,.031,.024,.147,steel);
    }
  });
}

function clock(t){
  const {box,disc,rod,add}=t;
  // A dismantled station clock lying dial up on a short repair cradle.
  for(const s of pair)box(.231*s,0,0,.131,.307,.651,wood,51);
  add(round,0,.46,0,.893,.314,.893,teal);
  for(const y of [.341,.602])add(round,0,y,0,.911,.053,.911,brass);
  add(round,0,.646,0,.878,.063,.878,black);
  add(round,0,.681,0,.815,.027,.815,paper,23);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    box(.342*Math.sin(a),.695,.342*Math.cos(a),j%3?.031:.052,.014,j%3?.074:.096,black,5,a);
  }
  rod([0,.724,0],[-.181,.724,-.106],.051,black);
  disc(0,.733,0,.102,.067,brass);
  t.item(()=>{
    // Slight bend just below the tip at one minute past twelve.
    rod([-.012,.781,.107],[.019,.781,-.229],.033,red);
    rod([.019,.781,-.229],[.035,.781,-.321],.023,red);
    disc(-.012,.781,.107,.079,.041,gold);
    disc(0,.806,0,.076,.022,black);
  });
}

function dispatch(t){
  const {box,disc}=t;
  base(t,.854,blue);
  box(0,.854,-.24,.751,.286,.178,iron);
  for(let j=-2;j<=2;j++){
    box(.132*j,.976,-.146,.103,.108,.021,black);
    box(.132*j,1.011,-.13,.066,.041,.012,cream,40);
    disc(.131*j,1.156,-.236,.083,.054,j===2?red:gold);
  }
  t.item(()=>{
    box(0,.855,.089,.411,.095,.447,teal,24);
    box(-.181,.952,.089,.045,.012,.447,wood,24);
    box(.024,.952,.036,.263,.009,.19,cream,40);
    for(let i=-1;i<=1;i++)box(.027,.962,.034+.044*i,.167,.009,.022,black,40);
    box(0,.957,.234,.309,.019,.029,ochre,51);
  });
}
const ochre='#d9872f';

function parcel(t){
  const {box,disc}=t;
  for(const s of pair)box(.248*s,0,0,.116,.094,.761,oak,51);
  for(let j=-2;j<=2;j++)box(0,.093,.157*j,.871,.063,.144,pine,51);
  box(0,.156,0,.728,.391,.624,'#aa7546',48);
  box(0,.532,0,.764,.083,.651,'#cb955f',48);
  for(const s of pair)box(.241*s,.159,0,.044,.476,.677,iron,39);
  box(0,.618,0,.721,.019,.019,cream,39);
  box(0,.618,0,.019,.019,.651,cream,39);
  t.item(()=>{
    disc(0,.65,0,.189,.045,wine);
    disc(.025,.678,.006,.159,.026,red);
    box(.025,.691,0,.093,.011,.033,wine);
    box(.025,.691,0,.031,.011,.098,wine);
  });
}

function bell(t){
  const {box,disc,rod,add}=t;
  // Short lower skirt left open to reveal the hanging striker.
  box(0,0,0,.884,.114,.638,wood,51);
  for(const s of pair){
    box(.363*s,.107,-.086,.092,1.144,.126,oak,51);
    rod([.363*s,.114,.275],[.363*s,.639,-.078],.079,brass);
  }
  box(0,1.198,-.082,.862,.129,.154,oak,51);
  disc(0,1.134,-.01,.083,.231,iron);
  add(flare,0,.982,-.01,.461,.249,.463,gold);
  disc(0,.856,-.01,.508,.056,brass);
  t.item(()=>{
    disc(0,.676,-.01,.057,.409,iron);
    add(sphere,0,.461,-.01,.241,.256,.242,gold);
    disc(0,.359,-.01,.109,.102,brass);
    add(eye,0,.291,-.01,.108,.119,.138,iron);
  });
}
function wages(t){
  const {box,disc}=t;
  drawers(t,.807,teal);
  box(0,.802,-.219,.776,.119,.258,wood,51);
  for(let j=-2;j<=2;j++){
    const x=j*.144;
    box(x,.917,-.217,.129,.031,.223,greenFelt,24);
    for(let k=0;k<2;k++)disc(x,.949+k*.038,-.171-k*.073,.086,.079+.035*((j+2+t.k)%3),k?gold:steel);
  }
  t.item(()=>openBook(t,.808,blue));
}
const greenFelt='#35553e';
const chock=new T.BoxGeometry(1,1,1);
{
  const p=chock.attributes.position;
  for(let j=0;j<p.count;j++)if(p.getX(j)<0&&p.getY(j)>0)p.setY(j,-.287);
  chock.computeVertexNormals();
}
function sluice(t){
  const {box,disc,rod,add}=t;
  base(t,.512,teal);bolts(t,.514);
  for(const s of pair){
    box(-.197,.503,.186*s,.169,.362,.062,iron);
    disc(-.197,.782,.218*s,.092,.059,steel,'z');
  }
  box(0,.514,0,.679,.063,.322,steel);
  rod([-.197,.776,0],[.307,.821,0],.071,brass);
  rod([.307,.816,0],[.307,1.163,0],.058,iron);
  disc(.307,1.162,0,.127,.35,red,'z');
  t.item(()=>{
    add(chock,.082,.679,0,.331,.204,.274,black,44);
    box(.21,.601,.141,.052,.119,.015,ochre,39);
  });
}

export const west={
  'proof-reel':['Film rewinder',rewinder],
  'proof-die':['Foundry press',press],
  'proof-roster':['Timekeeper’s desk',roster],
  'proof-vial':['Potting tray',garden],
  'proof-chart':['Weather recorder',weather],
  'proof-keyway':['Hoist lock',lock],
  'proof-portrait':['Bedside cabinet',portrait],
  'proof-seeds':['Nursery drawers',nursery],
  'proof-letter':['Mail pigeonholes',post],
  'proof-punchcard':['Time clock',punch],
  'proof-claim':['Teller window',bank],
  'proof-replacement':['Stamp carousel',stamps],
  'proof-bookings':['Reception counter',reception],
  'proof-tap':['Junction box',tap],
  'proof-clockhand':['Station clock',clock],
  'proof-enginebook':['Dispatch console',dispatch],
  'proof-waxseal':['Bonded parcel',parcel],
  'proof-clapper':['Ship’s bell',bell],
  'proof-wages':['Pay counter',wages],
  'proof-wedge':['Sluice lever',sluice]
};
