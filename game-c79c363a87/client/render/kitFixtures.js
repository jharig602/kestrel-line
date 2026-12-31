// Trade stations use metres from the centre of their reserved rectangle.
// Keep each working surface visible from above, including the top shelf.
import {THREE as T} from './surface.js';
const black='#192428',iron='#374950',nickel='#96acb0',bright='#d7dfdc',
 linen='#dfd6b6',ivory='#fff1cc',honey='#ebb944',bronze='#bf8843',
 oak='#814932',walnut='#563329',pine='#bc8450',blue='#285576',red='#af392a',
 teal='#26736b',green='#4c643e',ice='#8ad9e5',rubber='#25292b',pair=[-1,1];
const pot=new T.CylinderGeometry(.5,.5,1,12);
const wheel=pot.clone().rotateX(Math.PI/2),roller=pot.clone().rotateZ(Math.PI/2);
const bolt=new T.CylinderGeometry(.5,.5,1,6).rotateX(Math.PI/2);
const bulge=new T.SphereGeometry(.5,8,5);
const rim=new T.TorusGeometry(.442,.058,5,14);
const hoop=rim.clone().rotateX(Math.PI/2);

function desk({box},wood,top=pine){
 for(const s of pair){
  box(.74*s,0,0,.38,.074,.76,walnut,37);
  box(.74*s,.07,0,.36,.634,.71,wood,37);
  for(const y of [.11,.31,.51]){
   box(.74*s,y,.361,.315,.175,.048,top,37);
   box(.74*s,y+.1,.403,.13,.03,.042,bronze,5);
  }
 }
 box(0,.19,-.28,1.65,.52,.092,wood,37);
 box(0,.7,0,1.94,.088,.92,top,37);
 box(0,.715,.453,1.937,.034,.026,bronze,5);
}
function forms({box},x,z,y=.788){
 box(x,y,z,.368,.062,.4,linen,40);
 box(x,y+.061,z,.354,.012,.394,ivory,40);
 for(let i=0;i<4;i++)box(x-.026,y+.073,z+.058*i-.12,.24-(i%2)*.072,.006,.012,i?iron:red,40);
}
function teller(t){
 const {box,add}=t;
 desk(t,walnut,oak);
 // Brass security grille with an open payment slot and speaking port.
 for(const s of pair){
  box(.595*s,.788,-.14,.71,.092,.163,walnut,37);
  box(.896*s,.788,-.14,.086,.879,.091,bronze,5);
  for(let i=0;i<6;i++)box((.249+i*.11)*s,.871,-.14,.034,.74,.037,bronze,5);
 }
 box(0,1.592,-.14,1.913,.081,.118,pine,37);
 box(0,1.077,-.14,1.818,.032,.053,honey,5);
 add(wheel,0,1.334,-.14,.43,.43,.072,bronze);
 add(wheel,0,1.334,-.093,.36,.36,.031,black);
 for(let i=-2;i<=2;i++)box(0,1.318+i*.061,-.066,.325-i*i*.022,.023,.022,bronze,5);
 box(0,.788,.119,.585,.044,.462,bronze,5);
 box(0,.831,.119,.504,.015,.399,teal,44);
 forms(t,-.613,.2);
 for(let i=0;i<3;i++)add(pot,.464+.146*i,.846,.186,.127,.116,.127,i?bronze:honey);
}
function clerk(t){
 const {box,add,rod}=t;
 desk(t,oak,walnut);
 box(.08,.788,.06,1.021,.025,.65,teal,44);
 forms(t,.21,.102,.813);
 for(let i=0;i<5;i++){
  box(-.68,.788+i*.081,.024,.406,.08,.622,i%2?red:walnut,40);
  box(-.68,.803+i*.081,.051,.395,.047,.576,linen,40);
  box(-.68,.797+i*.081,.342,.144,.04,.02,honey,5);
 }
 // Green glazed reading lamp, seal press and index file.
 add(pot,.686,.812,-.184,.335,.053,.335,bronze);
 rod([.686,.827,-.184],[.686,1.231,-.184],.041,bronze);
 add(roller,.686,1.228,-.143,.462,.225,.228,teal);
 box(.686,1.108,-.106,.404,.034,.158,ivory,45);
 add(pot,.711,.816,.244,.177,.061,.177,black);
 add(bulge,.711,.921,.244,.118,.159,.118,red);
 rod([-.257,.85,.29],[-.12,.85,-.075],.024,honey);
}
function parcels(t){
 const {box,add}=t;
 desk(t,blue,pine);
 box(-.462,.788,0,.769,.153,.693,teal);
 box(-.462,.937,-.16,.159,.166,.123,iron);
 box(-.462,1.088,-.058,.808,.044,.68,nickel,5);
 add(wheel,-.462,.982,.291,.346,.346,.105,iron);
 add(wheel,-.462,.982,.347,.283,.283,.024,ivory);
 t.rod([-.462,.982,.365],[-.55,1.061,.365],.024,red);
 for(const [x,y,z,w,h,d] of [[.43,.788,.027,.75,.27,.682],[.553,1.058,-.072,.414,.224,.441],[-.467,1.132,-.051,.52,.236,.39]]){
  box(x,y,z,w,h,d,bronze,40);
  box(x,y,z,.058,h+.01,d+.015,linen,40);
  box(x,y+h,z,w,.009,.046,linen,40);
  box(x+w*.236,y+h,z-.079,.118,.014,.092,ivory,40);
 }
}
function lookout(t){
 const {box,add,rod}=t;
 desk(t,oak,pine);
 // Alidade on a map board, sighting arm and a pair of field glasses.
 add(pot,-.246,.845,0,.841,.114,.841,iron);
 add(pot,-.246,.907,0,.766,.025,.766,linen);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8;
  box(-.246+.332*Math.sin(a),.92,.332*Math.cos(a),.017,.012,.073,i%4?iron:red,40,a);
 }
 add(pot,-.246,.941,0,.416,.042,.416,green);
 box(-.246,.961,0,.772,.036,.063,bronze,5,.57);
 for(const s of pair)box(-.246+s*.299,.996,-s*.192,.059,.133,.05,black);
 add(pot,-.246,1.01,0,.111,.061,.111,honey);
 for(const x of [.428,.681]){
  add(wheel,x,.908,-.12,.215,.215,.445,green);
  add(wheel,x,.908,-.318,.237,.237,.089,black);
  add(wheel,x,.908,.14,.143,.143,.131,rubber);
 }
 box(.552,.868,-.108,.192,.111,.089,black);
 rod([.373,.811,.315],[.87,.811,.231],.032,red);
}
function coach({box,rod,add}){
 for(const x of [-.79,0,.79]){
  box(x,0,.012,.143,.069,.736,iron);
  box(x,.068,0,.083,.368,.514,blue);
  rod([x,.343,-.242],[x,1.066,-.402],.062,iron);
  rod([x,.42,.242],[x,.67,.192],.039,nickel);
  box(x,.667,-.04,.073,.055,.594,walnut,37);
 }
 for(let j=0;j<6;j++)box(0,.397,-.249+.121*j,1.916,.064,.109,j%2?oak:pine,37);
 for(let j=0;j<4;j++)box(0,.529+j*.137,-.223-j*.031,1.916,.117,.067,j%2?pine:oak,37);
 for(const x of [-.396,.396]){
  box(x,.91,-.266,.217,.119,.025,blue);
  for(const s of pair)add(wheel,x+s*.076,.966,-.248,.019,.019,.017,ivory);
 }
}
function curling({box,add,rod}){
 for(const s of pair){
  box(s*.703,0,0,.151,.066,.807,walnut,37);
  box(s*.703,.061,0,.126,.688,.522,oak,37);
 }
 box(0,.21,0,1.43,.103,.084,walnut,37);
 box(0,.714,0,1.94,.103,.93,pine,37);
 box(.391,.817,.064,.842,.015,.729,ivory,40);
 for(const [r,c] of [[.634,blue],[.49,ivory],[.315,red],[.14,ivory]])add(pot,.391,.855-r*.031,.064,r,.015,r,c);
 for(const [x,z,c] of [[-.655,.145,red],[-.278,-.187,honey]]){
  add(pot,x,.89,z,.402,.146,.402,iron);
  add(pot,x,.95,z,.429,.057,.429,nickel);
  add(bulge,x,.988,z,.401,.127,.401,iron);
  add(pot,x,1.043,z,.266,.043,.266,c);
  box(x-.07,1.062,z,.041,.099,.046,c);
  box(x,1.137,z,.214,.039,.047,c);
 }
 rod([-.904,.851,-.363],[-.46,.851,-.39],.036,blue);
}
function firstAid({box,rod,add}){
 for(const s of pair){
  rod([.72*s,.036,-.321],[.72*s,.466,.321],.062,nickel);
  rod([.72*s,.036,.321],[.72*s,.466,-.321],.062,nickel);
  box(.72*s,0,0,.097,.057,.743,rubber,44);
  box(0,.446,.386*s,1.954,.074,.062,nickel,5);
  for(const x of [-.44,.31])box(x,.446,.386*s,.086,.092,.077,teal);
 }
 box(0,.422,0,1.811,.158,.723,linen,40);
 box(.286,.578,0,1.197,.083,.738,teal,40);
 box(.791,.657,0,.133,.035,.723,'#88bca7',40);
 box(-.629,.58,0,.405,.119,.623,ivory,40);
 box(.24,.661,0,.34,.014,.35,ivory,40);
 for(const s of pair)box(.24,.676,0,s<0?.091:.254,.013,s<0?.254:.091,red,40);
 rod([-.818,.457,-.406],[-.818,1.622,-.406],.032,nickel);
 rod([-.859,1.61,-.406],[-.498,1.61,-.406],.031,nickel);
 box(-.59,1.268,-.403,.174,.327,.096,ice,45);
 box(-.59,1.345,-.403,.157,.119,.104,ivory,40);
 rod([-.59,1.268,-.403],[-.311,.645,-.302],.016,bright);
}

function millBase({box},paint){
 for(const s of pair){
  box(.989*s,0,0,.67,.104,1.448,rubber,44);
  box(.989*s,.099,0,.595,.639,1.314,paint);
  for(let j=0;j<4;j++)box(.989*s,.187+j*.106,.662,.395,.041,.036,black,44);
 }
 box(0,.144,-.446,2.327,.293,.17,iron);
 box(0,.684,0,2.842,.142,1.735,iron);
 box(0,.814,0,2.793,.041,1.68,nickel,5);
}
function grinder(t){
 const {box,add,rod}=t;
 millBase(t,teal);
 // Twin stones share a finned motor and a sliding feed bed.
 box(0,.855,-.28,2.03,.177,.764,teal);
 add(roller,0,1.392,-.28,1.11,.67,.67,teal);
 for(let i=-3;i<=3;i++)add(roller,i*.123,1.392,-.28,.045,.729,.729,iron);
 add(roller,0,1.392,-.28,2.37,.229,.229,black);
 for(const s of pair){
  const x=1.011*s;
  add(roller,x,1.392,-.28,.37,.951,.951,iron);
  add(roller,x+s*.146,1.392,-.28,.191,.856,.856,s===1?linen:'#889da5');
  add(roller,x+s*.257,1.392,-.28,.12,.251,.251,bronze);
  box(x,1.822,-.28,.39,.074,.309,honey);
  box(x,.855,.408,.568,.216,.783,iron);
  for(const j of pair)box(x+j*.181,1.07,.402,.075,.057,.727,bright,5);
  box(x,1.126,.497,.476,.173,.337,teal);
  add(wheel,x,1.348,.395,.121,.121,.591,black);
  for(let j=0;j<4;j++)rod([x-.037,1.37,.114+j*.043],[x+.044,1.39,.151+j*.043],.025,nickel);
 }
 box(0,.855,.523,.649,.236,.43,teal);
 for(const s of pair)add(pot,.154*s,1.117,.523,.161,.067,.161,s>0?green:red);
}
function jack(t){
 const {box,add,rod}=t;
 millBase(t,red);
 for(const s of pair){
  const x=.671*s;
  box(x,.855,-.193,.778,.109,.794,red);
  add(pot,x,1.164,-.193,.566,.437,.566,red);
  add(pot,x,1.397,-.193,.586,.079,.586,rubber);
  const h=s===1?.434:.19;
  add(pot,x,1.437+h/2,-.193,.326,h,.326,bright);
  add(pot,x,1.472+h,-.193,.489,.081,.489,iron);
  for(let i=-1;i<=1;i++)box(x+.113*i,1.512+h,-.193,.053,.023,.312,black,44);
  add(pot,x+.246,1.095,.109,.179,.288,.179,iron);
  rod([x+.246,1.189,.109],[x+.367,1.568,.628],.059,bronze);
  rod([x+.331,1.453,.478],[x+.367,1.568,.628],.088,rubber);
 }
 add(hoop,-.588,.903,.548,.569,.609,.466,rubber);
 box(.034,.855,.433,.418,.123,.465,red);
 add(pot,.034,.987,.433,.321,.068,.321,iron);
 add(pot,.034,1.026,.433,.272,.016,.272,ivory);
 rod([.034,1.05,.433],[.124,1.05,.366],.022,red);
}
function cryo({box,add,rod}){
 box(0,0,0,2.837,.172,1.774,iron);
 box(0,.16,0,2.762,.26,1.691,teal);
 box(-1.056,.42,-.008,.672,1.091,1.581,bright);
 box(-1.056,1.498,-.008,.692,.069,1.607,blue);
 for(let j=0;j<8;j++)box(-1.056,1.564,-.56+.082*j,.481,.024,.046,iron);
 box(-1.056,1.564,.477,.558,.033,.384,black,44);
 for(let i=0;i<4;i++)box(-1.181,1.598,.359+i*.07,.123+i*.038,.012,.034,ice,45);
 for(const s of pair)add(pot,-.875,1.622,.457+.083*s,.083,.053,.083,s===1?red:honey);
 for(const x of [-.138,.892]){
  add(pot,x,.997,.112,.913,1.175,.913,nickel);
  for(const y of [.523,1.19,1.58])add(pot,x,y,.112,.967,.108,.967,blue);
  add(pot,x,1.659,.112,.846,.095,.846,bright);
  add(pot,x,1.719,.112,.679,.075,.679,teal);
  add(pot,x,1.756,.112,.561,.027,.561,ice,45);
  add(hoop,x,1.782,.112,.615,.388,.615,bright);
  box(x,.577,.571,.284,.512,.054,black,44);
  box(x,.625,.605,.183,.339,.019,ice,45);
  rod([x,1.61,-.294],[x,1.851,-.571],.101,bright);
  rod([x,1.851,-.571],[x,.419,-.686],.115,bright);
  add(pot,x,1.844,-.577,.239,.082,.239,red);
 }
 rod([-1.071,1.534,-.65],[-1.071,1.854,-.65],.073,bright);
 rod([-1.071,1.854,-.65],[.892,1.854,-.577],.073,bright);
}

// Shelves are open at the top. Use different deck heights and load
// restraints for timber cupboards, pallet bays and the parts bins.
function rack({box,rod},paint,deck,upper=1.265){
 for(const s of pair){
  for(const v of pair){
   box(1.397*s,0,.387*v,.087,upper+.388,.085,paint);
   box(1.397*s,0,.387*v,.123,.068,.119,iron);
  }
  rod([1.395*s,.181,-.391],[1.395*s,upper,.391],.039,deck);
  rod([1.395*s,.181,.391],[1.395*s,upper,-.391],.039,deck);
 }
 const levels=[.195,.099+upper*.5,upper];
 for(const y of levels){
  box(0,y-.074,0,2.859,.074,.811,deck,deck===pine?37:5);
  box(0,y-.089,.407,2.846,.076,.046,paint);
  for(const s of pair)box(.671*s,y-.082,.431,.228,.051,.008,ivory,40);
 }
 return levels;
}
function caseLoad({box},x,y,w,h,c,strap){
 box(x,y,0,w,h,.672,c);
 box(x,y+h-.051,0,w+.023,.059,.698,c);
 for(const s of pair)box(x+w*.291*s,y,.003,.057,h+.02,.714,strap);
 box(x,y+.128,.349,w*.291,.09,.025,linen,40);
}
function customs(t){
 const {box}=t;
 const levels=rack(t,blue,nickel);
 for(const [i,y] of levels.entries()){
  for(const s of pair){
   const x=.661*s;
   caseLoad(t,x,y,1.232,.381,(i+s>0)?green:teal,black);
   box(x,y+.387,0,.497,.023,.358,linen,40);
   box(x+.068,y+.413,0,.073,.008,.354,red);
   box(x,y+.191,.376,.249,.049,.057,bronze);
  }
 }
}
function deckCargo(t){
 const levels=rack(t,red,iron,1.379);
 for(const [j,y] of levels.entries()){
  for(let i=-1;i<=1;i++){
   const x=i*.868;
   caseLoad(t,x,y,.804,.431,j%2?pine:oak,bronze);
   t.rod([x-.34,y+.046,-.288],[x+.34,y+.046,.288],.02,walnut);
   t.rod([x-.352,y+.462,-.298],[x+.352,y+.462,.298],.044,linen);
   t.rod([x+.352,y+.462,-.298],[x-.352,y+.462,.298],.044,linen);
  }
 }
}
function holdCargo(t){
 const {add,box}=t;
 for(const [j,y] of rack(t,teal,bronze,1.412).entries()){
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.647;
   add(wheel,x,y+.227,0,.448,.448,.67,(i+j)%2?blue:green);
   for(const s of pair){
    add(wheel,x,y+.227,.263*s,.474,.474,.044,nickel);
    box(x+.216*s,y,.016,.103,.118,.627,oak,37);
   }
   add(wheel,x+.081,y+.314,.341,.078,.078,.036,bronze);
  }
 }
}
function fuel(t){
 const {box,add}=t;
 for(const [j,y] of rack(t,red,iron,1.495).entries()){
  for(let i=-2;i<=2;i++){
   const x=.531*i,c=(j+i)%3?red:bronze;
   box(x,y,0,.412,.421,.511,c);
   for(const s of pair){
    box(x+s*.098,y+.421,0,.042,.071,.072,black);
    t.rod([x+s*.137,y+.07,.266],[x-s*.137,y+.343,.266],.036,walnut);
   }
   box(x,y+.489,0,.238,.04,.072,black);
   add(pot,x,y+.448,.161,.114,.062,.114,nickel);
  }
 }
}
function haulage(t){
 const {add,box}=t;
 for(const [j,y] of rack(t,honey,iron,1.405).entries()){
  for(let i=-1;i<=1;i++){
   const x=i*.849;
   box(x,y,0,.705,.059,.681,walnut,37);
   for(const s of pair)box(x+s*.234,y+.058,0,.069,.11,.68,pine,37);
   add(wheel,x,y+.293,0,.468,.468,.443,j===1?rubber:iron);
   add(wheel,x,y+.293,.212,.361,.361,.076,nickel);
   add(wheel,x,y+.293,.258,.184,.184,.059,black);
   for(let n=0;n<6;n++){
    const a=n*Math.PI/3;
    add(bolt,x+.134*Math.cos(a),y+.293+.134*Math.sin(a),.256,.045,.045,.042,bronze);
   }
  }
 }
}
function blasting(t){
 const {add,box}=t;
 for(const [i,y] of rack(t,green,iron,1.342).entries()){
  caseLoad(t,-.81,y,.964,.376,green,honey);
  box(-.81,y+.398,0,.433,.035,.331,black);
  box(-.81,y+.433,0,.339,.016,.073,honey);
  for(const x of [.032,.557,1.075]){
   add(wheel,x,y+.227,0,.388,.388,.459,i===1?honey:'#d56c29');
   for(const s of pair){
    add(wheel,x,y+.227,.241*s,.451,.451,.048,iron);
    box(x+.192*s,y,0,.067,.083,.443,oak);
   }
   add(wheel,x,y+.227,.266,.248,.248,.038,nickel);
   add(wheel,x,y+.227,.288,.12,.12,.022,black);
   for(let n=-2;n<=2;n++)box(x,y+.415,n*.078,.096,.017,.028,walnut);
  }
 }
}
function drying({box,rod}){
 for(const s of pair){
  box(1.333*s,0,0,.172,.086,.892,oak,37);
  rod([1.333*s,.068,-.356],[1.333*s,1.668,.309],.088,pine);
  rod([1.333*s,.068,.356],[1.333*s,1.668,-.309],.088,pine);
 }
 for(let j=-1;j<=1;j++){
  const z=.304*j,y=1.711-.131*Math.abs(j);
  box(0,y,z,2.835,.057,.054,walnut,37);
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.634,h=.867+.121*((i+j+3)%3);
   const c=[ivory,linen,'#adc5c4','#d0b99a'][(i+j+4)%4];
   box(x,y-h,z,.546,h+.084,.14,c,40);
   box(x,y-h+.063,z,.548,.049,.142,j?teal:red,40);
   box(x,y+.073,z,.553,.031,.194,c,40);
   for(const s of pair)box(x+s*.185,y+.082,z,.045,.087,.076,bronze,37);
  }
 }
}
function market(t){
 const {box,add}=t;
 for(const [j,y] of rack(t,green,pine,1.178).entries()){
  for(let i=0;i<3;i++){
   const x=(i-1)*.892;
   box(x,y,0,.832,.18,.711,oak,37);
   for(const s of pair)box(x,y+.121,.349*s,.837,.091,.031,pine,37);
   for(const a of [-1,0,1])for(const s of pair){
    add(bulge,x+a*.245,y+.205+.034*((a+j)%2),.156*s,.251,.226,.281,[red,honey,'#6c9948'][(i+j)%3]);
   }
   box(x,y+.074,.366,.236,.104,.027,ivory,40);
  }
 }
}
function cottage(t){
 const {box,add}=t;
 for(const [j,y] of rack(t,oak,pine,1.178).entries()){
  for(let i=0;i<4;i++){
   const x=.373*i-1.088;
   add(pot,x,y+.164,0,.295,.328,.295,[teal,red,blue][(i+j)%3]);
   add(pot,x,y+.338,0,.258,.052,.258,bronze);
   box(x,y+.086,.135,.164,.139,.038,ivory,40);
  }
  for(let i=0;i<4;i++){
   box(.823,y+.085*i,.023,.83,.088,.626,i%2?linen:bright,40);
   box(.974,y+.085*i,.023,.055,.09,.632,j===1?blue:red,40);
  }
 }
}
function rations(t){
 const {box}=t;
 for(const [j,y] of rack(t,green,nickel,1.228).entries()){
  for(let i=-3;i<=3;i++){
   const x=i*.377;
   box(x,y,0,.343,.363,.582,j%2?pine:green,40);
   box(x,y+.354,0,.357,.034,.596,bronze,40);
   box(x,y+.066,0,.175,.329,.61,linen,40);
   box(x,y+.396,.053,.103,.012,.172,i%2?red:teal,40);
   box(x,y+.143,.305,.127,.056,.011,black,40);
  }
 }
}

export const kitFixtures={
 'Bank teller desk':teller,'Blasting equipment rack':blasting,
 'Coach station bench':coach,'Cottage shelves':cottage,'Court clerk desk':clerk,
 'Cryogenic unit':cryo,'Curling club table':curling,'Customs storage rack':customs,
 'Deck cargo rack':deckCargo,'Drill bit grinder':grinder,'Drying rack':drying,
 'Emergency ration shelves':rations,'Fire lookout desk':lookout,'First aid cot':firstAid,
 'Fuel rack':fuel,'Haulage parts rack':haulage,'Hold cargo rack':holdCargo,
 'Hydraulic jack bench':jack,'Market shelves':market,'Parcel counter':parcels
};
