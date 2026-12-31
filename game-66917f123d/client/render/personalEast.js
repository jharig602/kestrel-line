// All measurements are local metres. Fixtures remain in the scene once
// the exposed object has been lifted off its tray, shelf or hook.
import {THREE as T} from './surface.js';
const pair=[-1,1],iron='#38484d',ink='#182229',steel='#9daead',brass='#ce994c',
  teal='#226872',green='#426453',red='#ac3828',rust='#86472c',navy='#34547a',
  ochre='#eba634',ivory='#eee0ba',paper='#fff0cc',sky='#96d2e0',walnut='#613e29',
  oak='#955b36',birch='#c8955e',wine='#742f33',mint='#9fefb5';
const hoop=new T.TorusGeometry(.426,.074,5,14);
const ring=hoop.clone().rotateX(Math.PI/2);
const roller=new T.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2);
const knob=new T.SphereGeometry(.5,10,6);

function table({box},color,h=.729,tag=4){
  for(const s of pair)for(const q of pair){
    box(.339*s,0,.282*q,.092,h,.092,color,tag);
    box(.339*s,0,.282*q,.098,.07,.098,iron,5);
  }
  box(0,h-.158,0,.734,.158,.603,color,tag);
  box(0,h-.057,0,.856,.057,.758,color,tag);
}
function pedestal({box},c,tag=42){
  box(0,0,0,.784,.087,.668,ink,44);
  box(0,.075,0,.713,.602,.604,c,tag);
  box(0,.655,0,.847,.069,.766,iron,5);
  for(let j=0;j<3;j++){
    box(0,.125+j*.17,.306,.615,.151,.038,c,tag);
    box(0,.182+j*.17,.342,.209,.031,.038,brass,5);
  }
}
function sheet({box},x,y,z,w,d,c,rule=iron){
  box(x,y,z,w,.019,d,c,40);
  box(x-w*.129,y+.019,z-d*.322,w*.578,.003,d*.092,rule,40);
  for(let j=0;j<4;j++)
    box(x,y+.019,z+(.147*j-.14)*d,w*(j===3?.451:.761),.003,.012,iron,40);
}
function pins({disc},x,y,z){
  for(const s of pair)disc(x+.047*s,y,z,.026,.03,brass,'z');
}
function scaleDial({disc,rod},x,y,z,d){
  disc(x,y,z,d,.088,iron,'z');
  disc(x,y,z+.048,d*.839,.021,ivory,'z',45);
  rod([x,y,z+.065],[x+.234*d,y+.193*d,z+.065],.018,red);
  disc(x,y,z+.067,.044,.016,ink,'z');
}
function hooks({box,rod},h,c){
  for(const s of pair){
    box(.339*s,0,0,.121,.084,.658,iron,5);
    box(.339*s,.073,-.172,.092,h-.078,.098,c);
    rod([.339*s,.08,.235],[.339*s,.467,-.17],.048,steel);
  }
  box(0,h-.05,-.166,.819,.066,.139,steel,5);
  box(0,.141,-.167,.691,.121,.076,c);
}

export const east={
  'proof-carbon':['Copy press',t=>{
    const {box,disc,add,rod}=t;
    pedestal(t,teal);
    box(0,.724,-.095,.726,.089,.516,ink,44);
    for(const s of pair){
      disc(.292*s,1.018,-.168,.065,.491,brass);
      box(.292*s,.895,-.176,.104,.092,.241,iron);
    }
    box(0,1.185,-.168,.738,.092,.138,teal);
    disc(0,1.122,-.167,.087,.48,steel);
    add(ring,0,1.356,-.167,.405,.553,.405,red,42);
    for(let j=0;j<3;j++)rod([0,1.356,-.167],[.174*Math.cos(2*j*Math.PI/3),1.356,-.167+.174*Math.sin(2*j*Math.PI/3)],.031,red);
    box(0,.932,-.154,.538,.072,.274,iron);
    box(0,.812,.118,.46,.036,.468,navy);
    t.item(()=>{
      sheet(t,.014,.848,.132,.402,.556,'#c5daf0',navy);
      box(.131,.871,.318,.107,.004,.058,red,45);
    });
  }],
  'proof-ash':['Ash pan',t=>{
    const {box,disc}=t;
    disc(0,.072,0,.706,.144,iron);
    disc(0,.296,0,.648,.326,rust,'y',42);
    disc(0,.471,0,.766,.088,iron);
    disc(0,.519,0,.664,.036,ink,'y',44);
    for(let j=-2;j<=2;j++)box(j*.114,.223,.301-.023*j*j,.055,.129,.058,ink,44);
    for(let j=0;j<7;j++){
      const a=j*2*Math.PI/7;
      box(.259*Math.cos(a),.525,.259*Math.sin(a),.147,.043,.078,j%2?'#666461':ink,44,-a+1.45);
    }
    t.item(()=>{
      box(0,.565,0,.343,.014,.439,'#5b3625',40);
      sheet(t,.007,.579,.027,.285,.383,'#d3aa6a',wine);
      for(let i=-2;i<=2;i++)box(i*.061,.599,-.167,.053,.009,.06+.024*(i%2),ink,44);
      for(const s of pair)box(.153*s,.589,.055,.027,.015,.211,'#4c3028',40,.058*s);
    });
  }],
  'proof-mic':['Drain access',t=>{
    const {box,rod,disc,add}=t;
    box(0,0,0,.842,.203,.778,'#777972',26);
    box(0,.187,0,.772,.083,.721,iron,5);
    box(0,.266,0,.629,.023,.606,ink,44);
    for(const s of pair){
      box(.332*s,.27,0,.055,.353,.656,rust);
      for(const q of pair)disc(.33*s,.633,.244*q,.06,.042,brass);
    }
    for(let i=-3;i<=3;i++)box(.091*i,.291,-.305,.043,.474,.064,steel,5);
    box(0,.744,-.306,.701,.054,.079,rust);
    for(const s of pair)rod([.318*s,.592,.296],[.318*s,.679,-.291],.045,iron);
    t.item(()=>{
      box(0,.289,.019,.48,.091,.474,'#666945',17);
      for(const s of pair)box(.217*s,.367,.023,.084,.094,.441,green,17,.078*s);
      add(roller,-.049,.437,.028,.301,.121,.121,ink,44);
      add(knob,.129,.437,.028,.181,.182,.182,steel);
      for(let j=-1;j<=1;j++)add(roller,.129+.031*j,.437,.028,.014,.184,.184,iron);
      box(-.085,.496,.015,.047,.017,.033,red,45);
      rod([-.192,.434,.029],[-.143,.418,.219],.025,ink);
    });
  }],
  'proof-guestlist':['Reception stand',t=>{
    const {disc,box,add}=t;
    box(0,0,0,.768,.113,.662,walnut,4);
    box(0,.103,0,.662,.719,.563,oak,4);
    box(0,.199,.282,.519,.527,.047,walnut,4);
    for(let i=-3;i<=3;i++)box(i*.064,.248,.307,.026,.413,.018,birch,4);
    box(0,.815,0,.839,.097,.769,walnut,4);
    box(0,.898,0,.816,.028,.737,brass,5);
    box(0,.925,-.051,.723,.019,.536,green,17);
    disc(.235,.96,-.226,.19,.046,ink);
    add(knob,.235,.989,-.226,.165,.141,.165,brass);
    disc(.235,1.071,-.226,.038,.055,brass);
    t.item(()=>{
      box(-.044,.944,.092,.634,.05,.436,wine,17);
      for(const s of pair)sheet(t,-.044+s*.146,.994,.092,.278,.401,ivory,wine);
      box(-.044,.993,.106,.015,.02,.459,ochre,17);
    });
  }],
  'proof-reservation':['Cellar lectern',t=>{
    const {box,disc,add}=t;
    for(const s of pair)box(.233*s,0,0,.113,.088,.627,walnut,4);
    box(0,.084,0,.668,.063,.443,birch,4);
    disc(0,.541,0,.237,.804,oak,'y',4);
    for(const y of [.181,.295,.797,.899])disc(0,y,0,.358,.077,walnut,'y',4);
    box(0,.928,0,.819,.078,.61,walnut,4);
    box(0,1.006,.026,.719,.018,.482,wine,17);
    box(0,1.006,.286,.794,.049,.036,brass,5);
    disc(-.287,1.067,-.219,.149,.131,brass);
    disc(-.287,1.211,-.219,.093,.213,ivory,'y',40);
    add(knob,-.287,1.341,-.219,.047,.087,.047,ochre,45);
    t.item(()=>{
      sheet(t,.041,1.024,.067,.458,.312,paper,wine);
      disc(.186,1.056,.154,.083,.025,wine,'y',45);
    });
  }],
  'proof-strap':['Ski rack',t=>{
    const {box,rod}=t;
    hooks(t,1.332,teal);
    for(const s of pair){
      box(.221*s,.048,-.094,.117,1.293,.058,navy);
      box(.221*s,1.317,-.062,.124,.082,.096,steel,5);
      for(let i=0;i<3;i++)box(.221*s,1.012+.072*i,-.056,.112,.035,.022,i===1?red:ivory,45);
      for(const y of [.291,.542])box(.221*s,y,-.041,.117,.12,.094,iron);
      rod([.11*s,1.236,-.161],[.11*s,1.236,.149],.038,steel);
    }
    t.item(()=>{
      for(const s of pair){
        const x=.103*s;
        box(x,.338,.112,.101,.914,.052,ochre,17);
        box(x,.469,.139,.099,.068,.017,ink,17);
        box(x,.298,.121,.126,.194,.071,iron,5);
        box(x,.351,.163,.085,.084,.031,steel,5);
      }
      box(0,1.236,.112,.292,.068,.053,ochre,17);
      box(0,.831,.151,.254,.069,.044,red,17);
    });
  }],
  'proof-sublet':['Writing table',t=>{
    const {box,disc,rod}=t;
    table(t,oak);
    box(0,.73,-.263,.731,.222,.147,walnut,4);
    for(let i=0;i<4;i++){
      const x=-.253+i*.167;
      box(x,.881,-.241,.144,.124+.023*(i%2),.073,i%2?ivory:birch,40);
      box(x,.757,-.179,.153,.093,.041,birch,4);
      pins(t,x,.813,-.148);
    }
    disc(.294,.774,.061,.135,.093,iron);
    rod([.295,.796,.06],[.343,1.111,-.061],.026,brass);
    box(-.087,.729,.101,.504,.013,.441,green,17);
    t.item(()=>{
      box(-.078,.742,.108,.426,.018,.389,birch,40,.071);
      sheet(t,-.091,.76,.089,.357,.399,paper,teal);
      for(let i=-1;i<=1;i++)rod([-.22+.094*(i+1),.786,.231],[-.162+.094*(i+1),.786,.197],.009,navy);
    });
  }],
  'proof-masterkey':['Porter’s board',t=>{
    const {box,disc,add}=t;
    table(t,walnut);
    box(0,.729,-.246,.697,.59,.089,oak,4);
    box(0,1.298,-.237,.779,.072,.166,birch,4);
    for(let i=-2;i<=2;i++){
      box(i*.133,1.174,-.192,.097,.059,.029,ivory,40);
      disc(i*.133,1.109,-.153,.038,.142,brass,'z');
    }
    for(const s of pair)box(s*.273,.729,.11,.171,.072,.359,ivory,40);
    t.item(()=>{
      add(hoop,0,1.064,-.107,.16,.16,.212,brass);
      box(0,.791,-.075,.047,.222,.029,brass,5);
      for(let i=0;i<3;i++)box(.042,.798+i*.043,-.074,.072-i*.014,.026,.032,brass,5);
      box(-.073,.894,-.063,.111,.151,.05,wine,17,-.143);
      disc(-.071,.982,-.031,.057,.02,ochre,'z');
    });
  }],
  'proof-echo':['Tape deck',t=>{
    const {box,disc,add}=t;
    pedestal(t,navy);
    box(0,.724,0,.773,.183,.684,iron);
    box(0,.907,-.091,.735,.021,.488,steel,5);
    for(const s of pair){
      box(.192*s,.924,-.193,.296,.192,.244,ink,44);
      box(.192*s,1.117,-.187,.203,.01,.162,ivory,45);
      box(.192*s,1.128,-.186,.013,.005,.108,red,45,s*.311);
      disc(.293*s,.928,.137,.087,.064,ink);
    }
    for(let i=-3;i<=3;i++)box(.088*i,.905,.261,.075,.061,.103,i===-2?red:ivory);
    t.item(()=>{
      box(0,.929,.089,.414,.058,.245,'#312f2a',44);
      box(0,.987,.114,.371,.009,.153,ochre,40);
      for(const s of pair){
        disc(.1*s,.998,.116,.11,.017,ivory);
        add(ring,.1*s,1.008,.116,.068,.071,.068,ink);
      }
    });
  }],
  'proof-airtag':['Breathing set',t=>{
    const {box,disc,add,rod}=t;
    box(0,0,0,.769,.091,.612,iron,5);
    for(const s of pair){
      const x=.167*s;
      disc(x,.408,-.017,.309,.675,teal,'y',42);
      add(knob,x,.738,-.017,.302,.237,.302,teal,42);
      for(const y of [.283,.648])disc(x,y,-.017,.322,.066,ivory,'y',45);
      disc(x,.857,-.017,.135,.133,brass);
      disc(x,.926,-.017,.178,.044,red,'y',42);
    }
    box(0,.414,.143,.678,.108,.047,ink,44);
    box(0,.827,.011,.364,.073,.052,brass,5);
    rod([0,.859,.01],[0,.815,.199],.059,iron);
    scaleDial(t,0,.815,.205,.216);
    t.item(()=>{
      rod([.178,.855,.034],[.2,.875,.164],.019,brass);
      add(hoop,.205,.857,.164,.126,.126,.16,brass);
      box(.207,.556,.164,.153,.26,.037,ochre,45);
      for(let i=0;i<3;i++)box(.207,.615+.046*i,.188,.091,.02,.014,ink,44);
    });
  }],
  'proof-bench':['Drafting stand',t=>{
    const {box,rod,disc}=t;
    for(const s of pair){
      box(.293*s,0,0,.108,.064,.744,navy);
      for(const q of pair)rod([.293*s,.043,.292*q],[.293*s,.873,0],.062,steel);
    }
    box(0,.746,0,.69,.092,.096,teal);
    box(0,.827,0,.86,.071,.718,birch,4);
    box(0,.892,-.319,.834,.047,.062,iron,5);
    for(let j=-6;j<=6;j++)box(.06*j,.94,-.313,.016,.006,j%3?.028:.049,ivory,45);
    box(.344,.897,.016,.079,.043,.636,brass,5);
    t.item(()=>{
      box(-.047,.898,.033,.641,.026,.521,'#326884',40);
      for(let i=0;i<4;i++){
        const z=.011+i*.028,w=.46-.097*i;
        for(const s of pair){
          box(-.047+s*w*.5,.924,z,.013,.004,w*.511,sky,40);
          box(-.047,.924,z+s*w*.255,w,.006,.014,sky,40);
        }
      }
      for(const s of pair){
        box(-.047,.924,.042+s*.159,.517,.005,.015,ivory,40);
        disc(-.047+s*.251,.93,.184,.058,.016,ivory);
      }
      box(-.041,.929,.061,.607,.008,.034,ochre,45,.441);
    });
  }],
  'proof-runoff':['Testing basin',t=>{
    const {box,disc,rod}=t;
    for(const s of pair)for(const q of pair)disc(.301*s,.195,.232*q,.066,.39,steel);
    box(0,.318,0,.806,.11,.628,teal);
    box(-.154,.428,0,.413,.093,.513,steel,5);
    box(-.154,.518,0,.338,.017,.417,'#334d56',43);
    for(const s of pair)disc(-.151+s*.123,.568,-.226,.074,.098,s===1?navy:red,'y',42);
    rod([-.154,.472,-.218],[-.154,.781,-.218],.047,steel);
    rod([-.154,.767,-.218],[-.154,.767,.008],.047,steel);
    rod([-.154,.767,0],[-.154,.696,0],.047,steel);
    disc(.214,.445,.037,.318,.035,iron);
    t.item(()=>{
      disc(.214,.625,.037,.25,.329,'#7f9294','y',43);
      disc(.214,.506,.037,.255,.087,'#8c7653');
      disc(.214,.639,.037,.257,.108,ivory,'y',40);
      box(.214,.603,.166,.117,.068,.014,teal,45);
      disc(.214,.805,.037,.27,.054,red,'y',42);
      disc(.214,.834,.037,.185,.011,ivory,'y',45);
    });
  }],
  'proof-rollcall':['Sound archive',t=>{
    const {box,disc,add}=t;
    for(const s of pair)box(.362*s,0,-.032,.066,1.172,.632,walnut,4);
    for(const y of [.061,.474,.888])box(0,y,-.041,.81,.057,.66,oak,4);
    for(let i=0;i<2;i++)for(let j=-3;j<=3;j++){
      const x=.091*j,y=.118+i*.413;
      box(x,y,-.027,.084,.326,.434,[green,wine,ink][(j+6+i)%3],17);
      box(x,y+.096,.195,.063,.18,.018,ivory,40);
      box(x,y+.217,.207,.054,.027,.009,i===1?navy:red,45);
    }
    box(0,1.129,-.293,.747,.115,.11,oak,4);
    t.item(()=>{
      disc(0,.988,.031,.474,.086,ink,'y',44);
      disc(0,1.045,.031,.501,.031,steel);
      disc(0,1.068,.031,.121,.026,red,'y',45);
      for(let j=0;j<5;j++){
        const a=2*Math.PI*j/5;
        disc(.154*Math.cos(a),1.063,.031+.154*Math.sin(a),.103,.014,ink,'y',44);
      }
      add(ring,0,1.077,.031,.066,.089,.066,brass);
    });
  }],
  'proof-docket':['Fuel meter',t=>{
    const {box,rod,disc}=t;
    box(0,0,0,.698,.103,.571,iron);
    disc(0,.402,-.056,.449,.66,red,'y',42);
    for(const y of [.138,.58])disc(0,y,-.056,.476,.069,steel);
    box(0,.721,-.061,.739,.424,.51,ivory);
    box(0,1.133,-.061,.773,.079,.544,red);
    box(-.128,.93,.203,.348,.116,.047,ink,44);
    for(let i=-2;i<=2;i++)box(-.128+.059*i,.951,.229,.043,.072,.012,mint,45);
    scaleDial(t,.201,.998,.219,.221);
    box(0,.809,.231,.454,.048,.073,ink);
    box(0,.71,.289,.584,.033,.32,iron);
    rod([-.351,.877,-.077],[-.389,.201,-.033],.058,ink);
    rod([-.389,.201,-.033],[-.184,.183,-.031],.058,ink);
    t.item(()=>sheet(t,.018,.743,.308,.293,.262,paper,red));
  }],
  'proof-requests':['Sorting trays',t=>{
    const {box}=t;
    table(t,teal,.693,42);
    for(let j=0;j<3;j++){
      const y=.693+j*.149;
      box(.003,y,-.036,.73,.039,.569,iron,5);
      box(.003,y,-.296,.73,.139,.049,teal);
      for(const s of pair)box(.351*s,y,.015,.04,.139,.51,teal);
      if(j!==2){
        box(0,y+.039,.029,.546,.074,.435,j===0?ivory:birch,40);
        box(0,y+.018,.264,.201,.066,.031,brass,5);
      }
    }
    t.item(()=>{
      for(let j=0;j<4;j++)box(0,1.03+j*.021,-.004,.437,.022,.289,[sky,ivory,'#ecac97',paper][j],40,.19-.092*j);
      sheet(t,0,1.114,.015,.397,.237,ivory,wine);
      box(.091,1.136,0,.062,.009,.309,red,17);
    });
  }],
  'proof-cartridge':['Air scrubber',t=>{
    const {box,disc,add}=t;
    box(0,0,0,.792,.081,.715,ink,44);
    box(0,.081,0,.735,.761,.597,green);
    for(const s of pair){
      const x=.177*s;
      disc(x,.541,.309,.328,.061,iron,'z');
      disc(x,.541,.343,.273,.032,ink,'z',44);
      for(let i=-2;i<=2;i++)box(x,.53+.049*i,.366,.257,.019,.018,steel,5);
      disc(x,.234,.309,.106,.048,s===1?red:mint,'z',45);
      box(s*.339,.84,0,.061,.168,.697,iron);
    }
    box(0,.832,0,.728,.047,.669,steel,5);
    t.item(()=>{
      add(roller,0,1.044,.018,.548,.333,.333,ivory,40);
      for(const s of pair)add(roller,s*.216,1.044,.018,.061,.341,.341,teal,42);
      box(0,1.191,.034,.228,.031,.158,wine,45);
      for(let i=-1;i<=1;i++)box(i*.046,1.222,.036,.021,.006,.098,ivory,45);
    });
  }],
  'proof-third':['Customs counter',t=>{
    const {box,disc,add}=t;
    pedestal(t,green);
    box(0,.724,-.268,.773,.479,.129,walnut,4);
    for(let j=-1;j<=1;j++)for(let i=0;i<2;i++){
      const x=.237*j,y=.768+.213*i;
      box(x,y,-.196,.206,.16,.025,ink,44);
      box(x,y,-.177,.161,.133,.031,[birch,ivory,sky][(i+j+4)%3],40);
    }
    box(0,1.186,-.244,.826,.061,.214,oak,4);
    box(-.101,.724,.109,.51,.026,.411,ink,17);
    box(.261,.724,.139,.243,.071,.225,red);
    disc(.261,.891,.139,.082,.211,walnut,'y',4);
    add(knob,.261,.998,.139,.167,.161,.167,walnut,4);
    t.item(()=>{
      sheet(t,-.112,.75,.102,.38,.391,'#f5a6b5',wine);
      disc(-.036,.78,.223,.085,.012,wine,'y',45);
      box(-.037,.788,.223,.063,.007,.015,paper,45);
    });
  }],
  'proof-tallies':['Shift board',t=>{
    const {box,disc}=t;
    hooks(t,1.378,iron);
    box(0,.304,-.128,.743,.978,.086,walnut,4);
    box(0,.384,-.075,.68,.859,.042,green);
    for(let j=0;j<11;j++){
      const x=(j%4-1.5)*.152,y=1.126-Math.floor(j/4)*.262;
      disc(x,y,-.004,.035,.119,steel,'z');
      box(x,y+.051,-.042,.084,.033,.023,ivory,40);
    }
    t.item(()=>{
      for(let j=0;j<11;j++){
        const x=(j%4-1.5)*.152,y=1.126-Math.floor(j/4)*.262;
        disc(x,y-.054,.031,.137,.035,brass,'z');
        disc(x,y-.001,.049,.025,.011,ink,'z');
        for(const s of pair)box(x+s*.019,y-.087,.051,.014,.05,.011,walnut,4);
      }
    });
  }],
  'proof-twins':['Lodge mantel',t=>{
    const {box,disc,add,rod}=t;
    for(const s of pair){
      box(.292*s,0,0,.183,.843,.537,'#766c64',26);
      for(let i=0;i<5;i++)box(.292*s,.053+i*.15,.262,.185,.114,.047,'#a59079',26);
    }
    box(0,0,-.212,.464,.819,.096,ink,44);
    box(0,0,0,.82,.092,.657,iron);
    for(const s of pair)add(roller,0,.164,.124*s,.467,.148,.148,walnut,4);
    box(0,.811,0,.852,.113,.673,oak,4);
    box(.234,.924,-.051,.211,.08,.226,brass,5);
    disc(.234,1.078,-.051,.061,.177,brass);
    disc(.234,1.218,-.051,.201,.19,ivory,'y',40);
    t.item(()=>{
      box(-.103,.924,-.043,.419,.372,.061,walnut,4);
      box(-.103,.95,-.011,.358,.321,.015,ivory,40);
      box(-.103,.98,.003,.309,.264,.018,'#cca578',40);
      for(const s of pair){
        const x=-.103+.072*s;
        disc(x,1.168,.015,.077,.016,walnut,'z',4);
        box(x,1.007,.017,.104,.114,.017,iron,40);
        box(x,1.181,.032,.105,.022,.012,ink,44);
      }
      rod([-.102,1.158,-.058],[-.102,.936,-.23],.031,walnut);
    });
  }],
  'proof-slip':['Platform scale',t=>{
    const {box,disc,rod}=t;
    for(const s of pair)for(const q of pair)disc(.301*s,.043,.277*q,.116,.086,iron);
    box(0,.073,0,.811,.124,.764,teal);
    box(0,.197,.066,.731,.055,.603,steel,5);
    for(let j=-4;j<=4;j++)box(j*.073,.252,.062,.036,.011,.513,iron,5);
    box(0,.184,-.304,.139,.708,.114,iron);
    for(const s of pair)rod([.289*s,.152,-.314],[0,.517,-.304],.046,steel);
    box(0,.829,-.259,.596,.341,.224,teal);
    scaleDial(t,-.111,1.006,-.123,.301);
    for(let j=0;j<3;j++)box(.161,.904+j*.073,-.144,.173,.044,.025,j===2?ochre:ink,45);
    box(0,.789,-.046,.646,.052,.42,steel,5);
    box(0,.844,-.103,.594,.036,.107,ink,44);
    t.item(()=>sheet(t,.027,.841,.075,.358,.238,ivory,teal));
  }]
};
