// The fixture is permanent. Only the piece resting on its working surface
// (including attached tags, wires or spools) belongs to the current player.
import {THREE} from './surface.js';

const ink='#17232a',iron='#46575d',steel='#93a6a7',nickel='#c6d3cf',ivory='#f5e9c5';
const paper='#e8cb90',walnut='#633726',oak='#ab7142',leather='#874626',bronze='#a15c28',gold='#edb450';
const red='#b33723',wine='#7f2423',teal='#236661',blue='#285172',ice='#9ad6dd',olive='#606847',orange='#ed7121';
const sides=[-1,1];
const loop=new THREE.TorusGeometry(.45,.05,6,16).rotateX(-Math.PI/2);
const hub=new THREE.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2);
const cone=new THREE.CylinderGeometry(.28,.5,1,16);
function rim(t,x,y,z,d,c){
 t.add(loop,x,y,z,d,d,d,c);
}
function path(t,pts,w,c){
 for(let i=1;i<pts.length;i++)t.rod(pts[i-1],pts[i],w,c);
}
function feet(t,x,z,h,w,c){
 for(const s of sides)for(const r of sides)t.box(s*x,0,r*z,w,h,w,c);
}
function dial(t,x,y,z,d){
 t.disc(x,y,z,d,.086,iron,'z');
 t.disc(x,y,z+.05,d*.87,.02,ivory,'z');
 t.rod([x,y,z+.064],[x+.26*d,y+.2*d,z+.064],.018,red);
 t.disc(x,y,z+.07,.032,.015,ink,'z');
}
function five(t){
 // The feed tray sits outside the jaws of the punch.
 t.disc(0,.05,-.02,.69,.1,ink);
 t.add(cone,0,.28,-.02,.51,.39,.51,teal);
 t.disc(0,.46,-.02,.45,.07,bronze);
 t.box(0,.49,0,.69,.15,.74,teal);
 t.box(0,.64,0,.73,.045,.78,bronze);
 t.box(0,.685,.135,.61,.026,.47,ink);
 t.box(0,.685,-.215,.64,.31,.29,teal);
 t.box(0,.995,-.215,.66,.049,.31,ink);
 for(let j=0;j<7;j++){
  t.box(-.234+j*.078,1.044,-.21,.058,.027,.13,ivory);
  t.box(-.234+j*.078,1.071,-.21,.021,.006,.067,ink);
 }
 for(const s of sides){
  t.box(.286*s,.71,.13,.027,.034,.47,gold);
  t.disc(.24*s,.922,-.065,.044,.018,gold,'z');
 }
 t.box(0,.76,-.065,.48,.079,.046,ink);
 t.add(hub,.337,.861,-.22,.09,.123,.123,gold);
 t.rod([.372,.861,-.22],[.372,1.144,.026],.04,iron);
 t.add(hub,.37,1.14,.03,.13,.083,.083,red);
 t.item(()=>{
  t.box(0,.711,.14,.461,.022,.227,paper);
  t.box(.167,.733,.14,.126,.006,.227,'#c77435');
  t.box(-.06,.733,.066,.298,.007,.04,wine);
  t.disc(.167,.744,.14,.065,.012,ink);
  for(let j=0;j<5;j++)t.box(-.049+j*.029,.734,.158,.014,.006,.075,iron);
  for(const [x,z,w,d] of [[-.14,.115,.08,.016],[-.17,.135,.016,.04],[-.14,.154,.08,.016],[-.11,.174,.016,.04],[-.14,.195,.08,.016]])
   t.box(x,.734,z,w,.006,d,ink);
 });
}
function negative(t){
 // A glowing ground glass with its own black viewing hood.
 for(const s of sides){
  for(const r of sides)t.disc(s*.29,.018,r*.28,.085,.036,ink);
  t.rod([s*.29,.025,.28],[s*.27,.66,-.23],.048,steel);
  t.rod([s*.29,.025,-.28],[s*.27,.66,.23],.048,iron);
  t.disc(s*.28,.33,.022,.068,.09,gold,'z');
 }
 t.box(0,.625,0,.799,.137,.68,iron);
 t.box(0,.762,0,.725,.019,.61,'#ecf5da');
 for(const s of sides)t.box(s*.383,.759,-.11,.037,.265,.452,ink);
 t.box(0,.759,-.318,.739,.265,.039,ink);
 t.box(0,.65,.346,.21,.079,.012,nickel);
 t.disc(.32,.689,.354,.056,.029,red,'z');
 t.item(()=>{
  t.box(0,.781,.06,.584,.023,.422,steel);
  t.box(0,.804,.06,.549,.009,.391,'#1b3449');
  t.box(.168,.813,-.043,.136,.008,.147,ice);
  t.box(.168,.821,-.043,.105,.006,.117,blue);
  for(let j=0;j<6;j++){
   const x=j===5?.168:(j-2)*.099,z=j===5?-.086:.048-.012*(j%2),y=j===5?.829:.816;
   t.disc(x,y+.005,z,.053,.012,nickel);
   t.box(x,y,z+.063,.078,.009,.067,ice);
  }
  t.box(0,.828,.194,.52,.008,.041,steel);
 });
}
function pump(t){
 t.box(0,0,0,.713,.09,.658,iron);
 for(const s of sides){
  const x=.224*s;
  t.disc(x,.36,-.217,.134,.56,teal);
  for(const y of [.14,.49])t.disc(x,y,-.217,.215,.067,steel);
  t.disc(x,.8,-.217,.068,.36,bronze);
  dial(t,x,1.044,-.21,.288);
 }
 t.box(0,.597,0,.817,.136,.757,teal);
 t.box(0,.733,0,.833,.032,.756,iron);
 t.box(0,.765,-.264,.753,.128,.18,ink);
 for(let j=0;j<5;j++)t.disc(-.24+j*.12,.904,-.265,.073,.055,[red,gold,teal,steel,red][j]);
 for(const x of [-.361,.361])t.box(x,.766,.09,.035,.042,.535,steel);
 t.item(()=>{
  t.box(0,.765,.094,.502,.044,.476,blue);
  t.box(0,.809,.09,.467,.018,.452,ivory);
  t.box(0,.827,-.073,.442,.008,.071,teal);
  for(let j=0;j<6;j++){
   t.box(-.185+j*.074,.826,-.124,.024,.024,.066,iron);
   t.box(0,.827,.005+j*.045,.401,.004,.009,steel);
  }
  path(t,[-.18,-.1,-.04,.04,.1,.19].map((x,i)=>[x,.84,[.184,.09,.144,.051,.134,.011][i]]),.016,red);
 });
}
function dental(t){
 for(const s of sides)for(const r of sides){
  t.disc(.337*s,.061,.249*r,.122,.052,ink,'z');
  t.disc(.337*s,.061,.249*r+.028,.069,.02,steel,'z');
  t.rod([.338*s,.066,.249*r],[.338*s,.841,.249*r],.039,nickel);
 }
 for(const y of [.191,.744]){
  t.box(0,y,0,.768,.067,.629,'#badbc8');
  t.box(0,y+.067,0,.71,.009,.574,teal);
 }
 for(let j=0;j<3;j++){
  const x=-.244+j*.213;
  t.disc(x,.363,0,.143,.191,j===1?bronze:ivory);
  t.disc(x,.468,0,.149,.041,j===1?ivory:teal);
 }
 t.disc(-.267,.958,-.161,.14,.276,nickel);
 for(const x of [-.3,-.249])t.rod([x,1.095,-.171],[x,1.233,-.132],.022,steel);
 t.disc(-.247,1.241,-.134,.071,.019,ivory,'z');
 t.rod([-.267,.83,.012],[-.267,.83,.245],.02,steel);
 t.disc(-.267,.837,.216,.073,.017,nickel);
 t.item(()=>{
  t.box(.072,.82,0,.487,.023,.491,teal);
  t.box(.072,.843,0,.451,.008,.458,ivory);
  t.box(.072,.851,-.171,.451,.007,.081,teal);
  t.box(.238,.858,-.171,.056,.006,.016,ivory);
  t.box(.238,.86,-.171,.016,.006,.056,ivory);
  for(let j=0;j<8;j++)for(const s of sides){
   const x=.072+(j-3.5)*.05,z=.011+s*(.047+Math.abs(j-3.5)*.01);
   t.box(x,.852,z,.04,.008,.064,steel);
   if((j===3||j===4)&&s<0)for(const r of sides)t.box(x,.861,z,.012,.005,.074,red,42,.52*r);
  }
  for(const z of [.152,.187])t.box(.046,.852,z,.321,.005,.013,blue);
 });
}
function ribbon(t){
 feet(t,.318,.243,.566,.069,walnut);
 t.box(0,.48,0,.819,.107,.717,oak);
 t.box(0,.587,0,.707,.091,.642,ink);
 t.box(0,.678,-.135,.678,.115,.364,teal);
 t.add(hub,0,.872,-.259,.796,.145,.145,ink);
 for(const s of sides){
  t.add(hub,s*.405,.872,-.259,.06,.108,.108,steel);
  t.box(s*.324,.679,.045,.055,.146,.351,teal);
 }
 t.box(0,.885,-.271,.51,.295,.024,ivory);
 for(let j=0;j<4;j++)t.box(-.07,1.128-j*.045,-.257,.27+j%2*.06,.013,.005,iron);
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
  const x=(i-3.5)*.073,z=.088+j*.067;
  t.disc(x,.705,z,.049,.054,steel);
  t.disc(x,.738,z,.062,.017,ivory);
 }
 t.box(0,.688,.282,.368,.044,.048,steel);
 t.item(()=>{
  for(const s of sides){
   const x=.167*s;
   t.disc(x,.821,-.068,.212,.056,wine);
   t.disc(x,.854,-.068,.231,.023,iron);
   t.disc(x,.872,-.068,.071,.021,gold);
   for(let i=0;i<4;i++)t.disc(x+.071*Math.cos(i*Math.PI/2),.868,-.068+.071*Math.sin(i*Math.PI/2),.041,.01,ink);
  }
  for(const z of [-.16,.023]){
   t.box(0,.796,z,.347,.026,.016,red);
   t.box(0,.822,z,.347,.024,.016,ink);
  }
 });
}
function offering(t){
 for(const [y,d,h,c] of [[.046,.668,.092,walnut],[.126,.572,.078,oak],[.392,.287,.48,walnut],
  [.207,.351,.049,gold],[.59,.349,.06,bronze],[.7,.487,.113,oak],[.796,.764,.086,walnut],[.853,.696,.044,bronze]])
  t.disc(0,y,0,d,h,c);
 t.disc(0,.879,0,.606,.018,wine);
 t.box(0,.318,.145,.046,.205,.024,gold);t.box(0,.444,.146,.173,.042,.026,gold);
 for(const s of sides){
  const x=s*.232;
  t.disc(x,.917,-.123,.121,.075,gold);
  t.disc(x,1.027,-.123,.087,.167,ivory);
  t.disc(x,1.122,-.123,.016,.036,ink);
 }
 t.item(()=>{
  t.disc(0,.909,.065,.337,.042,bronze);
  t.disc(0,.935,.065,.325,.018,gold);
  rim(t,0,.943,.065,.311,'#ffdb7e');
  t.box(0,.945,.081,.202,.009,.045,teal);
  t.box(-.009,.945,.036,.117,.009,.044,teal);
  t.box(.013,.945,-.004,.028,.009,.044,teal);
  for(let j=0;j<3;j++)t.box(-.044+.035*j,.956,.037,.017,.005,.021,ivory);
 });
}
function campaign(t){
 for(const s of sides){
  for(const r of sides)t.disc(s*.322,.018,r*.289,.089,.036,walnut);
  for(const r of sides)t.rod([s*.322,.026,r*.289],[s*.322,.736,-r*.289],.059,oak);
  t.add(hub,s*.33,.39,0,.091,.087,.087,bronze);
 }
 t.rod([-.336,.391,0],[.336,.391,0],.05,walnut);
 for(let j=0;j<5;j++)t.box(0,.725,-.3+j*.15,.844,.07,.147,j%2?walnut:leather);
 for(const x of [-.152,.152]){
  t.box(x,.795,-.26,.227,.127,.059,olive);
  t.box(x,.858,-.222,.223,.022,.018,bronze);
 }
 t.disc(-.32,.82,-.248,.155,.05,gold);
 t.disc(-.32,.849,-.248,.127,.012,ink);
 t.box(-.32,.855,-.248,.021,.007,.113,red,42,.53);
 t.rod([.343,.808,-.079],[.329,.808,.264],.027,gold);
 t.item(()=>{
  for(let j=0;j<3;j++)t.box(-.218+j*.218,.795+j*.003,.067,.217,.017,.457,[paper,ivory,'#c89863'][j]);
  for(const x of [-.21,-.14,.204])for(let j=0;j<3;j++)t.disc(x,.82,.016+.046*j,.032,.005,olive);
  path(t,[[-.302,.192],[-.093,.143],[.012,.176],[.277,.107]].map(([x,z])=>[x,.825,z]),.026,blue);
  path(t,[[-.247,.24],[-.181,.156],[-.023,.046],[-.048,-.042],[.136,-.081]].map(([x,z])=>[x,.832,z]),.015,wine);
  for(const s of sides)t.box(.136,.834,-.081,.016,.008,.113,red,42,s*.74);
 });
}
function trough(t){
 t.disc(0,.349,0,.71,.698,olive);
 for(const y of [.055,.6,.705])t.disc(0,y,0,.75,.066,iron);
 t.disc(0,.742,0,.697,.02,'#26414a');
 for(const z of [.055,.209])t.box(0,.751,z,.763,.047,.146,oak);
 t.disc(-.154,.952,-.185,.185,.421,teal);
 for(const y of [.795,1.13])t.disc(-.154,y,-.185,.228,.058,bronze);
 t.rod([-.154,1.091,-.18],[-.154,1.091,.104],.08,iron);
 t.disc(-.154,1.056,.103,.082,.103,iron);
 t.rod([-.154,1.17,-.19],[.301,1.304,-.196],.041,red);
 t.item(()=>{
  t.box(.088,.798,.12,.284,.27,.136,olive);
  t.box(.088,1.068,.12,.222,.05,.121,olive);
  t.disc(.088,1.149,.12,.13,.075,steel);
  t.disc(.088,1.19,.12,.107,.012,nickel);
  t.box(.088,.887,.12,.292,.061,.153,leather);
  t.box(.088,.894,.203,.067,.042,.012,gold);
  path(t,[[.142,1.143,.12],[.251,1.127,.12],[.284,1.031,.12],[.225,.981,.12]],.018,oak);
 });
}
function luggage(t){
 t.box(0,.143,0,.842,.076,.694,iron);
 for(const s of sides)for(const r of sides)t.disc(s*.319,.085,r*.235,.17,.069,ink,'z');
 path(t,[[-.35,.175,-.313],[-.35,.963,-.313],[.35,.963,-.313],[.35,.175,-.313]],.048,gold);
 t.rod([-.198,.96,-.313],[.198,.96,-.313],.071,leather);
 for(const [y,x,w,h,c] of [[.219,-.029,.759,.237,blue],[.456,.039,.682,.284,leather]]){
  t.box(x,y,.03,w,h,.516,c);
  t.box(x,y+h*.68,.03,w+.012,.024,.529,walnut);
  for(const s of sides){
   t.box(x+s*w*.365,y,.03,.057,h+.01,.543,bronze);
   t.box(x+s*w*.365,y+.116,.313,.073,.055,.029,gold);
  }
  t.box(x,y+.083,.326,.193,.047,.081,walnut);
 }
 t.item(()=>{
  t.box(.032,.74,.053,.428,.021,.257,blue);
  t.box(.007,.761,.054,.345,.008,.227,ivory);
  t.box(.013,.769,-.018,.312,.005,.041,blue);
  t.box(.214,.762,.053,.036,.008,.222,teal);
  for(const x of [-.09,-.022,.029,.103])t.box(x,.77,.079,.018,.008,x===-.09?.077:.121,ink);
  for(const z of [.027,.131])t.box(.069,.77,z,.084,.008,.019,ink);
  t.box(-.057,.771,.095,.085,.008,.018,ink);
 });
}
function bell(t){
 t.box(0,0,-.073,.684,.129,.719,walnut);
 t.box(0,.129,-.235,.177,.971,.185,oak);
 t.box(0,.637,-.055,.628,.059,.611,walnut);
 t.box(0,.697,.022,.533,.015,.397,blue);
 for(const s of sides)t.rod([s*.25,.632,-.141],[0,.355,-.235],.048,bronze);
 t.box(0,1.083,-.099,.244,.109,.408,walnut);
 t.add(cone,0,.981,.009,.281,.196,.281,bronze);
 t.disc(0,.887,.009,.31,.043,gold);
 t.disc(0,.851,.009,.065,.067,iron);
 t.item(()=>{
  for(const d of [.155,.206,.257])rim(t,-.02,.729,-.024,d,nickel);
  path(t,[[.082,.734,-.01],[.171,.735,.034],[.185,.741,.159],[.109,.745,.159]],.022,steel);
  t.add(hub,-.03,.757,.155,.312,.079,.079,oak);
  for(const x of [-.173,.113])t.add(hub,x,.757,.155,.041,.114,.114,x<0?walnut:gold);
 });
}

// Loose keys echo the bows and ward patterns of the corresponding pocket
// art. The support beneath is always part of the room, even after pickup.
function blade(t,x,y,z,teeth,metal=nickel){
 t.box(x+.074,y,z,.306,.024,.054,metal,5);
 t.box(x+.082,y+.024,z-.011,.263,.006,.012,iron,5);
 for(const [i,d] of teeth.entries())t.box(x+.205-i*.031,y,z+.021+d/2,.024,.024,d,metal,5);
}
function barrel(t,x,y,z,bits){
 t.add(hub,x+.077,y+.021,z,.329,.041,.041,gold);
 for(const dx of [-.016,.014,.146])t.add(hub,x+dx,y+.021,z,.022,.062,.062,bronze);
 for(const [i,d] of bits.entries())t.box(x+.219-i*.03,y+.006,z+.009+d/2,.024,.03,d,gold,5);
}
function telegraph(t){
 // A paper tape recorder, brass spindles and a spring-loaded Morse lever.
 feet(t,.329,.26,.641,.059,walnut);
 t.box(0,.563,0,.835,.128,.72,oak);
 t.box(0,.691,0,.799,.02,.682,walnut);
 t.box(.105,.711,.154,.554,.012,.267,olive);
 t.box(0,.711,-.163,.689,.067,.276,ink);
 for(const x of [-.201,.113]){
  t.box(x,.778,-.178,.073,.183,.072,bronze);
  t.disc(x,.99,-.164,.281,.076,gold,'z');
  t.disc(x,.99,-.118,.229,.021,walnut,'z');
  t.disc(x,.99,-.089,.07,.045,nickel,'z');
 }
 t.rod([-.202,1.112,-.128],[.114,1.112,-.128],.026,paper);
 t.box(-.298,.711,.139,.144,.046,.348,bronze);
 t.rod([-.298,.805,.02],[-.298,.807,.244],.04,gold);
 t.disc(-.298,.787,.043,.067,.111,ink);
 t.disc(-.298,.85,.244,.104,.064,ink);
 t.item(()=>{
  blade(t,.094,.723,.126,[.024,.05,.031,.052,.022]);
  t.box(-.029,.723,.126,.192,.032,.142,steel,5);
  t.box(-.064,.755,.126,.033,.006,.069,ink);
  t.box(.005,.755,.126,.092,.009,.101,gold);
  t.box(.005,.764,.126,.076,.006,.08,ink);
  for(let j=-1;j<=1;j++)t.box(.005+j*.02,.771,.126,.011,.005,.05,ivory);
 });
}
function steam(t){
 t.box(0,0,0,.675,.11,.709,ink);
 t.disc(0,.378,-.08,.46,.62,teal);
 for(const y of [.164,.581])t.disc(0,y,-.08,.51,.069,steel);
 t.box(0,.679,0,.761,.086,.699,iron);
 for(const x of [-.263,.263]){
  t.disc(x,.911,-.191,.112,.292,bronze);
  t.disc(x,1.031,-.191,.183,.053,steel);
 }
 t.add(hub,0,1.105,-.191,.686,.139,.139,bronze);
 t.disc(0,1.184,-.191,.095,.168,iron);
 rim(t,0,1.274,-.191,.349,red);
 for(const s of sides)t.rod([s*.113,1.274,-.191-.113],[-s*.113,1.274,-.191+.113],.029,red);
 t.box(0,.765,.127,.616,.021,.293,paper);
 for(const x of [-.33,.33])t.disc(x,.776,.289,.043,.031,steel);
 t.item(()=>{
  blade(t,0,.786,.101,[.032,.076,.056],iron);
  rim(t,-.142,.803,.101,.174,steel);
  t.disc(-.063,.811,.101,.102,.038,bronze);
  t.box(.013,.786,.101,.024,.039,.101,teal);
  t.box(-.079,.83,.101,.024,.006,.038,ink);
 });
}
function kitchen(t){
 feet(t,.306,.266,.736,.089,walnut);
 for(let j=0;j<4;j++)t.box(-.279+j*.186,.162,0,.16,.039,.604,leather);
 for(let i=0;i<9;i++)t.box(-.368+i*.092,.669,0,.091,.151,.74,i%3?oak:'#c78c52');
 for(const s of sides){
  t.box(.382*s,.679,.373,.053,.124,.022,iron);
  t.disc(.382*s,.749,.386,.021,.01,steel,'z');
 }
 t.box(-.078,.809,-.168,.293,.186,.031,steel,5);
 t.box(-.081,.951,-.166,.294,.047,.04,nickel,5);
 t.rod([.058,.975,-.167],[.311,1.135,-.167],.064,walnut);
 t.disc(-.18,.94,-.147,.039,.009,ink,'z');
 for(let i=0;i<3;i++){
  t.disc(-.282+i*.106,.849,.011,.117,.054,'#d94322');
  t.disc(-.282+i*.106,.883,.011,.053,.019,olive);
 }
 t.item(()=>{
  barrel(t,.014,.822,.18,[.073,.05,.091]);
  rim(t,-.137,.841,.18,.204,gold);
  t.add(hub,.014,.844,.18,.056,.051,.051,wine);
 });
}
function antlers(t){
 // Carved hall stand with a felt-lined catch tray.
 t.disc(0,.05,-.071,.637,.1,walnut);
 t.add(cone,0,.174,-.071,.414,.16,.414,oak);
 t.disc(0,.465,-.071,.169,.43,walnut);
 t.disc(0,.61,-.071,.218,.067,gold);
 t.box(0,.666,0,.681,.079,.562,oak);
 t.box(0,.745,.083,.609,.017,.322,wine);
 t.box(0,.745,-.164,.135,.42,.123,walnut);
 for(const s of sides){
  t.box(.323*s,.745,0,.033,.074,.558,bronze);
  path(t,[[0,.9,-.164],[s*.201,.989,-.183],[s*.324,1.17,-.195],[s*.387,1.321,-.195]],.045,paper);
  t.rod([s*.19,.99,-.18],[s*.143,1.222,-.18],.034,ivory);
  t.rod([s*.298,1.134,-.19],[s*.236,1.318,-.19],.032,ivory);
 }
 t.disc(0,.988,-.095,.091,.046,bronze,'z');
 t.item(()=>{
  barrel(t,.016,.762,.075,[.071,.041,.079]);
  const x=-.116;
  path(t,[[x-.106,.786,.075],[x,.786,-.017],[x+.109,.786,.075],[x,.786,.167],[x-.106,.786,.075]],.036,gold);
  t.box(x,.762,.075,.082,.038,.078,bronze,5,.785);
  t.box(x,.801,.075,.042,.011,.041,ivory,5,.785);
 });
}
function porter(t){
 // Shoe shine footrest, open wax tin, brush and folded cloth.
 for(const s of sides)t.box(.291*s,0,0,.059,.495,.57,walnut);
 t.box(0,.082,0,.608,.06,.538,oak);
 t.box(0,.452,0,.77,.112,.678,leather);
 t.box(0,.564,0,.72,.036,.64,walnut);
 t.box(0,.6,-.175,.196,.151,.136,bronze);
 t.box(0,.751,-.175,.496,.076,.143,iron);
 for(let i=0;i<8;i++)t.box(-.206+i*.059,.827,-.175,.029,.017,.14,ink);
 for(const s of sides){
  t.disc(.28*s,.186,.093,.115,.087,red);
  t.disc(.28*s,.247,.093,.116,.042,gold);
 }
 t.box(-.254,.6,.033,.136,.069,.284,paper);
 t.box(-.254,.669,.033,.151,.061,.309,oak);
 t.box(.08,.6,.117,.519,.017,.309,teal);
 t.item(()=>{
  barrel(t,.065,.617,.101,[.089,.053,.051,.079]);
  for(const s of sides)rim(t,-.093,.638,.101+s*.054,.111,gold);
  t.disc(-.032,.641,.101,.114,.04,gold);
  t.disc(-.032,.666,.101,.085,.013,red);
  for(const s of sides)t.box(-.032+.013*s,.674,.101,.013,.005,.049,ivory);
 });
}
function enlarger(t){
 t.box(0,0,0,.659,.441,.552,iron);
 for(let i=0;i<5;i++)t.box(-.169,.08+i*.064,.282,.189,.024,.016,ink);
 t.box(0,.441,0,.791,.089,.717,ink);
 t.box(0,.53,.101,.657,.024,.413,'#cabc9f');
 t.disc(-.259,.93,-.239,.06,.8,steel);
 t.add(hub,-.123,1.18,-.239,.369,.095,.095,iron);
 t.box(.017,1.088,-.158,.331,.167,.316,ink);
 t.disc(.017,1.293,-.158,.274,.106,iron);
 t.disc(.017,1.351,-.158,.228,.036,wine);
 for(let i=0;i<4;i++)t.disc(.017,1.067-.034*i,-.158,.202-i*.023,.037,i%2?ink:steel);
 t.disc(.017,.93,-.158,.094,.043,red);
 t.disc(.248,.576,-.211,.136,.091,iron);
 t.disc(.248,.63,-.211,.148,.028,red);
 t.item(()=>{
  blade(t,-.012,.554,.108,[.028,.058,.049,.025,.051]);
  t.box(-.124,.554,.108,.204,.043,.186,ink);
  t.box(-.082,.597,.108,.075,.011,.141,red);
  t.box(-.171,.597,.108,.034,.007,.053,steel);
  for(const x of [-.163,-.116,-.069])for(const s of sides)t.box(x,.598,.108+.081*s,.016,.006,.013,steel);
 });
}
function wash(t){
 for(const s of sides){
  for(const r of sides)t.disc(s*.289,.016,r*.244,.076,.032,iron);
  t.rod([.289*s,.022,-.244],[.213*s,.424,.24],.047,iron);
  t.rod([.289*s,.022,.244],[.213*s,.424,-.24],.047,iron);
 }
 t.disc(0,.439,0,.714,.214,steel);
 t.disc(0,.491,0,.733,.053,iron);
 rim(t,0,.568,0,.756,nickel);
 t.disc(0,.556,0,.68,.029,'#588688');
 t.box(0,.506,-.183,.46,.597,.051,steel);
 for(let j=0;j<8;j++)t.box(0,.658+j*.041,-.148,.403,.018,.021,nickel);
 for(const s of sides)t.box(.239*s,.503,-.182,.052,.673,.086,oak);
 t.box(0,1.05,-.182,.454,.126,.086,oak);
 t.box(0,1.083,-.129,.26,.047,.018,walnut);
 for(const s of sides)t.box(.167*s,.577,.128,.332,.066,.261,ivory);
 t.box(0,.643,.13,.542,.046,.249,blue);
 t.item(()=>{
  blade(t,.007,.689,.113,[.024,.047,.019,.052]);
  t.disc(-.125,.706,.113,.189,.034,nickel);
  t.disc(-.093,.729,.113,.108,.016,gold);
  t.disc(-.184,.727,.113,.034,.009,ink);
  t.box(-.093,.737,.113,.017,.007,.062,bronze);
 });
}
function survey(t){
 for(const [x,z] of [[-.35,.247],[.35,.247],[0,-.407]]){
  t.rod([x,.03,z],[x*.157,.828,-.108+z*.155],.064,orange);
  t.disc(x,.036,z,.081,.072,iron);
 }
 t.disc(0,.794,-.108,.361,.089,iron);
 t.disc(0,.851,-.108,.304,.041,gold);
 t.box(0,.722,.119,.649,.055,.342,walnut);
 t.box(0,.777,.151,.543,.014,.247,iron);
 for(const s of sides){
  t.box(s*.127,.868,-.108,.058,.305,.177,orange);
  t.add(hub,s*.152,1.082,-.111,.079,.104,.104,ink);
 }
 t.disc(0,1.087,-.146,.168,.464,iron,'z');
 t.disc(0,1.087,.087,.213,.073,orange,'z');
 t.disc(0,1.087,.136,.154,.029,ink,'z');
 t.disc(0,1.087,.155,.107,.011,ice,'z');
 t.item(()=>{
  blade(t,.008,.791,.124,[.044,.021,.05,.043,.019,.052]);
  t.box(-.113,.791,.124,.189,.038,.146,orange);
  t.box(-.189,.792,.124,.052,.041,.184,orange);
  path(t,[[-.139,.834,.124],[-.059,.834,.084],[-.059,.834,.164],[-.139,.834,.124]],.013,ivory);
  t.disc(-.187,.837,.124,.035,.011,ink);
 });
}
function cryostat(t){
 t.disc(0,.067,0,.652,.134,ink);
 t.disc(0,.453,0,.713,.673,nickel);
 t.disc(0,.723,0,.736,.105,blue);
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6;
  t.disc(.36*Math.cos(a),.416,.36*Math.sin(a),.028,.451,steel);
 }
 t.add(cone,0,.836,0,.681,.121,.681,steel);
 t.disc(0,.925,0,.46,.083,blue);
 t.disc(0,.98,0,.509,.054,iron);
 t.box(0,.486,.36,.235,.138,.022,blue);
 for(const a of [0,Math.PI/3,-Math.PI/3]){
  const dx=.057*Math.cos(a),dy=.057*Math.sin(a);
  t.rod([-dx,.552-dy,.38],[dx,.552+dy,.38],.014,ivory);
 }
 t.box(0,1.005,0,.477,.056,.354,teal);
 t.box(0,1.059,.034,.459,.012,.218,ink);
 t.rod([-.193,1.122,-.111],[.193,1.122,-.111],.039,nickel);
 for(const s of sides)t.disc(.181*s,1.084,-.111,.038,.087,nickel);
 t.item(()=>{
  blade(t,-.012,1.071,.021,[.053,.02,.035,.058,.027]);
  t.box(-.134,1.071,.021,.179,.037,.158,nickel);
  t.box(-.109,1.108,.021,.093,.012,.113,blue);
  t.disc(-.11,1.121,0,.047,.006,ivory);
  t.disc(-.11,1.125,0,.019,.006,blue);
  t.box(-.091,1.12,.027,.015,.007,.061,ivory);
  t.disc(-.191,1.111,.058,.032,.009,ink);
 });
}
function respirators(t){
 t.box(0,0,0,.783,.117,.67,iron);
 for(const s of sides){
  t.box(.351*s,.117,-.228,.053,.98,.065,steel);
  t.disc(.181*s,.393,-.1,.269,.573,olive);
  for(const y of [.159,.591])t.disc(.181*s,y,-.1,.289,.049,bronze);
  t.add(cone,.181*s,.727,-.1,.251,.125,.251,olive);
  t.disc(.181*s,.808,-.1,.103,.084,ink);
  t.disc(.181*s,.852,-.1,.135,.035,red);
  t.box(.181*s,.341,.035,.142,.118,.017,paper);
  for(let i=0;i<3;i++)t.box(.181*s,.362+.032*i,.048,.111,.011,.007,iron);
 }
 t.box(0,1.007,-.228,.725,.086,.064,steel);
 t.box(0,.579,.191,.783,.088,.298,ink);
 t.box(0,.667,.19,.702,.022,.276,'#c89744');
 for(const s of sides)t.rod([s*.348,.618,.275],[s*.355,.142,-.224],.044,iron);
 t.item(()=>{
  blade(t,0,.689,.171,[.052,.025,.057,.043,.02,.039]);
  t.box(-.122,.689,.171,.186,.047,.171,teal);
  for(const j of [-1,1])for(const s of sides)t.box(-.084+.027*j,.736,.171+s*.027,.015,.009,.065,gold,42,s*.43);
  t.disc(-.169,.74,.171,.041,.009,ink);
  for(let i=0;i<3;i++)t.box(-.03+.021*i,.69,.171,.015,.042,.085,iron);
 });
}
export const north={
 'proof-fifth':['Ticket punch',five],
 'proof-negative':['Glass plate viewer',negative],
 'proof-pumplog':['Pump controls',pump],
 'proof-dental':['Clinic trolley',dental],
 'proof-ribbon':['Office typewriter',ribbon],
 'proof-token':['Offering stand',offering],
 'proof-salt':['Folding field table',campaign],
 'proof-flask':['Water butt',trough],
 'proof-seatcard':['Luggage trolley',luggage],
 'proof-bellwire':['Service bell',bell],
 'key-job-bank':['Telegraph desk',telegraph],
 'key-job-records':['Steam manifold',steam],
 'key-job-cellar':['Butcher’s block',kitchen],
 'key-job-chalet':['Antler stand',antlers],
 'key-job-porter':['Shoe shine stand',porter],
 'key-job-darkroom':['Photo enlarger',enlarger],
 'key-job-paymaster':['Wash tub',wash],
 'key-job-survey':['Survey tripod',survey],
 'key-job-plates':['Cold storage vessel',cryostat],
 'key-job-filter':['Respirator rack',respirators]
};
