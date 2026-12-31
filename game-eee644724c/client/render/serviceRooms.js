// Shared workshop finishes in metre-scale map space. Everything batches
// with its floor, including the printed diagrams and instrument lenses.
import {THREE as T} from './surface.js';
import {pillow,quilts} from './chaletBeds.js';
const pair=[-1,1],ink='#162228',iron='#34444c',steel='#9ba8aa',blue='#3e5e74',
  green='#326462',cream='#e8dfbf',paper='#f4eacc',red='#b73624',gold='#e2a442',
  mint='#82daba',sky='#76bdce',rust='#ad5c31',pine='#b8834e',oak='#8c5436',dark='#5a3828';
const drum=new T.CylinderGeometry(.5,.5,1,12);
const dial=drum.clone().rotateX(Math.PI/2),roll=drum.clone().rotateZ(Math.PI/2);
const spool=new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2);
const ring=new T.TorusGeometry(.451,.049,5,16),ball=new T.SphereGeometry(.5,8,5);
const shade=new T.CylinderGeometry(.233,.5,1,10);

function blanket({box,add,k},y,c,accent){
  box(0,y,0,1.754,.147,.803,cream,41);
  add(pillow,-.651,y+.219,.011,.391,.167,.664,paper,41);
  const colours=[paper,c,accent,cream,c,accent,c,cream,c,accent];
  quilts[k%3].forEach((mesh,i)=>add(mesh,0,y+.152,0,1,1,1,colours[i],53));
}
function cross({box},x,y,z,r){
  box(x,y-r*.5,z,r*.31,r,.014,paper,45);
  box(x,y-r*.156,z+.002,r,r*.312,.014,paper,45);
}
function sling({add},x,y,z,c,width){
  add(dial,x,y,z,.215,.215,width,c,53);
  for(const s of pair)add(dial,x,y,z+s*width*.311,.227,.227,.043,ink,39);
}
function nightBed(t){
  const {box,add,k}=t;
  for(const s of pair){
    for(const e of pair){
      box(.918*s,0,.398*e,.084,s<0?.877:.482,.092,dark,51);
      box(.918*s,.043,.398*e,.107,.077,.111,oak,51);
    }
    box(0,.267,.394*s,1.825,.101,.065,oak,51);
    box(.917*s,.23,0,.069,.174,.843,oak,51);
  }
  for(let j=0;j<4;j++)box(-.912,.393+.113*j,0,.07,.103,.811,j%2?oak:pine,51);
  box(-.911,.831,0,.127,.061,.904,dark,51);
  box(0,.306,0,1.767,.041,.764,oak,51);
  blanket(t,.342,[blue,'#82453d','#566748'][k%3],gold);
  // A quilted coat and a small clock clipped to the headboard.
  add(pillow,.61,.594,.04,.42,.134,.604,green,41);
  add(pillow,.603,.657,.036,.39,.102,.594,green,41);
  for(const s of pair)box(.603,.702,.036+s*.137,.271,.012,.031,cream,39);
  box(-.81,.736,.269,.186,.04,.207,oak,51);
  add(roll,-.759,.851,.269,.079,.184,.184,red,42);
  add(roll,-.713,.851,.269,.017,.148,.148,cream,45);
  t.rod([-.7,.85,.269],[-.7,.898,.242],.013,ink);
  t.rod([-.7,.85,.269],[-.7,.838,.31],.013,ink);
}
function crewBunk(t){
  const {box,add}=t;
  // Tubular barrack frame over two individual vented locker drawers.
  for(const s of pair){
    for(const e of pair){
      add(drum,.915*s,.437,.417*e,.054,.874,.054,iron);
      add(drum,.915*s,.034,.417*e,.081,.068,.081,ink,44);
    }
    add(dial,.915*s,.865,0,.06,.06,.858,steel);
    box(.435*s,.041,0,.825,.316,.747,blue);
    box(.435*s,.086,.381,.748,.233,.041,iron);
    for(let i=0;i<4;i++)box(.435*s-.212+i*.124,.143,.406,.043,.102,.014,ink,44);
    box(.435*s+.233,.168,.412,.154,.054,.037,steel,5);
    add(roll,0,.398,.405*s,1.865,.088,.088,iron);
  }
  box(0,.368,0,1.812,.059,.8,iron);
  blanket(t,.415,green,cream);
  for(const z of [-.464,.464]){
    for(const x of [-.912,.258])box(x,.378,z,.047,.441,.045,iron);
    for(const y of [.69,.821])add(roll,-.327,y,z,1.224,.046,.046,steel);
    box(-.326,.741,z,.431,.078,.051,blue,41);
  }
  sling(t,.653,.713,0,'#b76a37',.664);
}

function drip({box,add,rod},x,z,c){
  add(drum,x,.886,z,.036,1.118,.036,steel);
  rod([x,1.435,z],[x+.303,1.435,z],.03,steel);
  box(x+.192,1.102,z,.172,.33,.101,c,43);
  box(x+.192,1.173,z+.051,.125,.119,.015,paper,40);
  box(x+.192,1.201,z+.062,.061,.031,.009,blue,40);
  add(drum,x+.192,1.062,z,.061,.083,.061,iron);
  rod([x+.192,1.028,z],[x+.247,.735,z+.083],.015,sky);
}
function chassis({box,add},y,c){
  for(const s of pair){
    for(const q of pair){
      add(dial,s*.762,.081,q*.316,.162,.162,.056,ink,44);
      add(dial,s*.762,.081,q*.316,.086,.086,.077,steel);
      box(s*.762,.105,q*.316,.053,y-.097,.054,steel,5);
    }
    box(0,y-.082,s*.365,1.864,.084,.062,c);
    box(s*.91,y-.084,0,.051,.089,.821,steel,5);
  }
  box(0,y-.042,0,1.779,.042,.789,steel,5);
}
function clinic(t){
  const {box,add,rod}=t;
  chassis(t,.514,blue);blanket(t,.514,'#627d82',mint);
  // Oxygen bottle and the wall of the small respirator at the pillow.
  add(roll,-.098,.281,.019,1.123,.214,.214,green,42);
  for(const s of pair)add(roll,s*.359,.281,.019,.056,.244,.244,iron);
  add(roll,.513,.281,.019,.132,.087,.087,gold);
  box(-.916,.436,0,.073,.621,.718,blue);
  box(-.912,1.013,0,.113,.059,.808,steel,5);
  drip(t,-.919,-.355,sky);
  box(-.91,.667,.354,.118,.291,.165,cream);
  rod([-.833,.811,.359],[-.691,.811,.298],.024,ink);
  add(ball,-.668,.779,.27,.193,.109,.132,sky,43);
  box(.919,.497,0,.054,.372,.82,blue);
  box(.919,.833,0,.084,.067,.874,steel);
}
function relief(t){
  const {box,add,rod}=t;
  for(const s of pair){
    for(const q of pair){
      rod([s*.839,.032,q*.331],[s*.597,.48,-q*.352],.054,steel);
      box(s*.839,0,q*.331,.111,.061,.093,ink,44);
    }
    add(roll,0,.45,.418*s,1.923,.054,.054,green);
    add(roll,s*.717,.245,0,.098,.079,.079,iron);
  }
  box(0,.436,0,1.758,.041,.795,green,41);
  blanket(t,.472,'#905042',cream);
  box(-.899,.397,-.355,.084,.129,.118,iron);
  drip(t,-.907,-.355,mint);
  box(.257,.021,.112,.681,.276,.616,red,39);
  for(const s of pair)box(.257+.246*s,.026,.112,.041,.286,.629,ink,39);
  cross(t,.257,.16,.425,.19);
  sling(t,.646,.767,0,blue,.571);
}
function recovery(t){
  const {box,add,rod}=t;
  chassis(t,.493,green);blanket(t,.493,'#63a49a',paper);
  for(const s of pair){
    box(.917*s,.413,0,.073,.519,.809,green);
    add(dial,.917*s,.929,0,.086,.086,.883,steel);
    for(const x of [-.584,-.226,.132])box(x,.467,s*.46,.036,.446,.038,steel,5);
    add(roll,-.226,.913,.46*s,.816,.059,.059,steel);
  }
  // A swing-over tray, enamel mug and examination lamp.
  box(.445,.423,.444,.066,.628,.063,iron);
  box(.445,1.022,.098,.513,.051,.762,pine,51);
  box(.429,1.073,.146,.291,.013,.266,paper,40);
  add(drum,.441,1.141,-.162,.132,.142,.132,blue,13);
  add(drum,.441,1.211,-.162,.102,.009,.102,ink,44);
  rod([-.919,.904,-.356],[-.919,1.401,-.356],.037,steel);
  rod([-.919,1.401,-.356],[-.553,1.415,-.001],.037,iron);
  add(shade,-.553,1.368,0,.298,.155,.298,cream,13);
  add(drum,-.553,1.288,0,.257,.014,.257,paper,45);
}
function stretcher(t){
  const {box,add,rod}=t;
  for(const s of pair){
    add(roll,0,.392,.374*s,1.974,.061,.061,gold);
    for(const q of pair){
      rod([q*.783,.03,s*.314],[q*.377,.376,s*.322],.052,iron);
      box(q*.783,0,s*.314,.145,.056,.077,ink,44);
      add(roll,q*.906,.392,.374*s,.161,.073,.073,ink,44);
    }
    box(.813*s,.346,0,.09,.188,.729,rust);
  }
  box(0,.344,0,1.62,.139,.678,rust,41);
  for(let j=-2;j<=2;j++)add(roll,0,.487,j*.127,1.48,.099,.14,'#d2762e',53);
  for(const x of [-.335,.276]){
    box(x,.391,0,.097,.158,.724,blue,39);
    box(x,.548,0,.114,.033,.163,steel,5);
    box(x,.58,0,.064,.009,.082,red,42);
  }
  for(const s of pair)box(-.642,.482,s*.236,.233,.181,.151,gold,41);
  // Flared rescue flag on the rear handle.
  rod([-.838,.385,-.39],[-.838,1.396,-.39],.027,steel);
  box(-.679,1.152,-.39,.321,.238,.029,red,39);
  cross(t,-.679,1.268,-.369,.181);
}

export const serviceRooms={
  'Lift station equipment':liftStation,'Lift platform equipment':liftPlatform,'Nursery seedling bench':nursery,
  'Pressure gauges':gauges,'Screening monitor':monitor,'Weather console':weatherStation,
  'Winch parts rack':winchParts,'Print archive shelves':archives,'Cable winding drum':cableDrum,
  'Registry desk':registry,'Forecast desk':forecast,'Map table':cartography,
  'Ranger station desk':ranger,'Assay bench':assay,'Miners canteen table':canteen,
  'Night shift bed':nightBed,'Relay crew bunk':crewBunk,'Dust clinic bed':clinic,
  'Flood relief cot':relief,'Recovery bed':recovery,'Rescue stretcher':stretcher
};

function top({box},c,y=.747){
  for(const s of pair)for(const q of pair){
    box(.84*s,0,.327*q,.084,y-.041,.088,c,51);
    box(.84*s,.036,.327*q,.094,.054,.098,iron);
  }
  box(0,.209,-.323,1.716,.358,.041,c,51);
  box(0,y-.078,0,1.907,.078,.887,c,51);
}
function ledger({box},x,y,z,c){
  box(x,y,z,.554,.029,.381,c,24);
  for(const s of pair){
    box(x+s*.136,y+.028,z,.259,.041,.361,paper,40);
    for(let i=-2;i<=2;i++)box(x+s*.135,y+.069,z+i*.048,.178,.005,.011,blue,40);
  }
  box(x+.13,y+.068,z+.119,.032,.008,.166,red,39);
}
function lamp({add,rod},x,y,z,c){
  add(drum,x,y+.017,z,.185,.038,.185,ink,44);
  rod([x,y+.024,z],[x,y+.349,z],.029,gold);
  rod([x,y+.332,z],[x,y+.383,z+.185],.032,iron);
  add(shade,x,y+.327,z+.182,.243,.153,.243,c);
  add(drum,x,y+.253,z+.182,.217,.019,.217,cream,45);
}
function registry(t){
  const {box,add,k}=t;
  top(t,oak,.692);
  box(-.643,.049,.014,.479,.577,.709,dark,51);
  for(let j=0;j<3;j++){
    box(-.643,.081+.165*j,.37,.444,.139,.035,oak,51);
    box(-.643,.127+.165*j,.398,.181,.052,.027,gold,5);
  }
  // Columns of numbered forms, a current register and ink roller.
  box(0,.692,-.326,1.799,.347,.117,dark,51);
  for(let j=-3;j<=3;j++){
    const x=.247*j;
    box(x,.692,-.196,.223,.231,.145,[green,dark,blue][(j+k+3)%3],24);
    box(x,.91,-.204,.194,.083+.021*((k+5+j)%3),.073,paper,40);
    box(x,.752,-.118,.144,.078,.022,cream,40);
    box(x,.779,-.103,.084,.019,.012,ink,40);
  }
  box(0,1.038,-.266,1.843,.062,.295,oak,51);
  ledger(t,-.068,.692,.162,green);
  box(.608,.692,.147,.344,.039,.188,dark,51);
  box(.608,.731,.147,.321,.014,.159,'#482747',24);
  add(drum,.561,.839,.157,.069,.161,.069,oak);
  add(ball,.561,.934,.151,.13,.074,.109,dark);
  add(roll,-.652,.786,.128,.284,.186,.186,paper,40);
  add(roll,-.652,.786,.128,.291,.084,.084,oak);
}
function chart({box,rod,k},x,y,z,w,d){
  box(x,y,z,w,.023,d,cream,40);
  for(let i=-2;i<=2;i++)box(x+w*i*.164,y+.023,z,.009,.004,d*.938,'#baa878',40);
  for(let j=-1;j<=1;j++)box(x,y+.023,z+d*j*.265,w*.904,.004,.009,'#baa878',40);
  for(const s of pair){
    let p;
    for(let i=-3;i<=3;i++){
      const next=[x+i*w*.134,y+.04,z+d*(s*.096+.142*Math.sin(k+i*1.031+s))];
      if(p)rod(p,next,.016,s<0?blue:red);p=next;
    }
  }
}
function cartography(t){
  const {add,box,rod}=t;
  top(t,pine,.786);
  box(0,.785,0,1.791,.025,.801,green,24);
  chart(t,-.057,.81,.022,1.178,.619);
  // Wooden retaining rollers, compass rose and bridging magnifier.
  for(const s of pair){
    add(dial,-.057+s*.643,.893,.022,.148,.148,.68,paper,40);
    add(dial,-.057+s*.643,.893,.022,.072,.072,.764,dark);
  }
  add(drum,.298,.852,.112,.184,.028,.184,gold);
  add(drum,.298,.872,.112,.144,.016,.144,paper);
  rod([.264,.888,.158],[.33,.888,.063],.021,red);
  for(const s of pair)rod([.831,.793,.326*s],[.832,1.044,.323*s],.024,iron);
  add(dial,.832,1.043,0,.033,.033,.69,iron);
  rod([.832,1.043,0],[.263,1.081,0],.028,iron);
  add(drum,.2,1.067,0,.224,.039,.224,iron);
  add(drum,.2,1.088,0,.191,.011,.191,sky,43);
}
function forecast(t){
  const {box,add,rod,k}=t;
  top(t,oak);
  chart(t,.374,.748,.125,.878,.448);
  lamp(t,.774,.747,-.342,green);
  // Clockwork barograph with weather trace and a stack of bellows.
  box(-.45,.747,-.104,.829,.072,.501,dark,51);
  add(drum,-.614,.994,-.12,.345,.346,.345,paper,40);
  for(const y of [.84,1.153])add(drum,-.614,y,-.12,.36,.038,.36,gold,5);
  for(let i=0;i<6;i++)add(drum,-.217,.845+i*.042,-.12,.163,.027,.163,i%2?iron:steel);
  rod([-.217,1.063,-.12],[-.428,1.046,.026],.021,ink);
  for(let i=0;i<6;i++){
    const point=j=>[-.614+.182*Math.sin(j*.339-1),1+.034*Math.sin(k+j*1.39),-.12+.182*Math.cos(j*.339-1)];
    rod(point(i),point(i+1),.012,red);
  }
  for(let i=0;i<3;i++)add(roll,-.474,.796,.217+.088*i,.523,.078,.078,cream,40);
  box(.203,.748,-.273,.535,.221,.164,blue);
  for(const s of pair)add(dial,.203+s*.123,.867,-.18,.169,.169,.039,cream,45);
}
function ranger(t){
  const {box,add,rod,k}=t;
  top(t,dark);
  box(0,.747,.121,.885,.017,.557,green,24);
  ledger(t,-.092,.764,.142,oak);
  // Handset and field radio with a hanging microphone lead.
  box(-.519,.747,-.215,.687,.314,.347,green);
  box(-.519,.794,-.037,.624,.227,.023,iron);
  for(let j=0;j<5;j++)box(-.719+.046*j,.829,-.019,.026,.143,.019,ink,44);
  box(-.353,.903,-.02,.222,.067,.021,mint,45);
  for(const s of pair)add(dial,-.352+.073*s,.851,-.004,.088,.088,.066,ink);
  box(-.507,1.063,-.218,.496,.079,.107,ink,44);
  rod([-.723,1.084,-.207],[-.878,.923,.132],.028,iron);
  rod([-.878,.923,.132],[-.676,.747,.191],.023,ink);
  lamp(t,.748,.747,-.317,red);
  // Two field glasses with knurled dioptres.
  for(const s of pair){
    const x=.606+s*.091;
    add(dial,x,.839,.193,.154,.154,.247,green);
    add(dial,x,.839,.303,.181,.181,.055,ink,44);
    add(dial,x,.839,.331,.126,.126,.022,blue,43);
  }
  box(.606,.829,.174,.232,.053,.087,iron);
}
function assay(t){
  const {box,add,rod,k}=t;
  top(t,oak);
  box(0,.746,0,1.873,.033,.874,iron);
  // Beam balance with hanging pans and sample weights.
  box(-.457,.779,.001,.824,.052,.594,dark,51);
  add(drum,-.457,1.024,0,.036,.423,.036,gold);
  rod([-.811,1.166,0],[-.103,1.217,0],.031,steel);
  for(const s of pair){
    const x=-.457+.284*s,y=.949+.031*s;
    add(drum,x,y,0,.229,.033,.229,gold);
    for(const v of pair)rod([x,y,.095*v],[x,1.193+s*.019,0],.011,steel);
  }
  add(capstone,-.741,.992,0,.132,.091,.128,'#776352',19);
  add(drum,-.173,1.032,0,.067,.09,.067,iron);
  box(.428,.779,.013,.819,.06,.728,oak,51);
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const x=.427+.259*i,z=.222*j;
    box(x,.839,z,.234,.042,.199,cream,40);
    add(capstone,x,.921,z,.151,.134,.162,[steel,'#6e7f73','#895732',gold][(k+2*j+i+4)%4],19);
  }
  for(const j of [-1,0,1])box(.427+j*.259,.842,.331,.155,.042,.028,paper,40);
}
const capstone=new T.IcosahedronGeometry(.5,0);

function canteen(t){
  const {box,add,rod,k}=t;
  top(t,pine,.706);
  for(let i=-2;i<=2;i++)box(0,.706,i*.165,1.887,.027,.157,i%2?oak:pine,51);
  for(const s of pair){
    const x=.517*s;
    box(x,.732,.028,.637,.026,.583,steel,5);
    add(drum,x,.774,.098,.373,.043,.373,cream,13);
    add(drum,x,.808,.098,.262,.047,.262,green,13);
    add(drum,x,.836,.098,.215,.012,.215,'#ae522c',45);
    rod([x-.259,.768,-.031],[x-.259,.768,.262],.019,steel);
    add(ball,x-.259,.776,-.046,.064,.021,.109,steel);
    add(drum,x+.192,.837,-.147,.146,.156,.146,blue);
    add(drum,x+.192,.916,-.147,.117,.013,.117,ink,44);
    for(let i=0;i<2;i++)add(ball,x-.078+.116*i,.806,-.166,.11,.099,.094,'#cc8236');
  }
  add(drum,0,.858,-.113,.219,.247,.219,iron);
  add(drum,0,.987,-.113,.238,.043,.238,steel);
  add(drum,0,1.029,-.113,.066,.053,.066,ink);
  for(const s of pair)add(drum,s*.059,.795,.182,.088,.123,.088,s===1?paper:red);
  box(0,.06,-.101,1.331,.045,.361,dark,51);
  for(const s of pair)box(.522*s,.012,-.114,.078,.211,.078,oak,51);
}

function racks({box,rod},c){
  for(const x of [-1.412,0,1.412]){
    for(const s of pair)box(x,0,.403*s,.081,1.731,.072,c);
    box(x,1.678,0,.088,.072,.893,iron);
  }
  for(const s of pair)rod([1.386*s,.121,-.414],[-1.387*s,1.641,-.414],.032,steel);
  for(const y of [.082,.617,1.152]){
    box(0,y,0,2.838,.054,.812,c);
    box(0,y+.038,.404,2.848,.024,.038,steel,5);
  }
}
function archives(t){
  const {box,add,k}=t;
  racks(t,green);
  for(let j=0;j<3;j++){
    const y=.136+j*.535;
    for(let i=0;i<4;i++){
      const x=-1.005+.669*i;
      if((i+j+k)%4===0){
        for(const s of pair){
          add(dial,x+.142*s,y+.121,.031,.236,.236,.674,paper,40);
          add(dial,x+.142*s,y+.121,.026,.111,.111,.729,oak,51);
          add(dial,x+.142*s,y+.121,.026,.073,.073,.741,ink,44);
        }
      }else if((i+j)%3===1){
        for(let q=0;q<4;q++){
          const u=x-.219+q*.146;
          box(u,y,.082,.133,.343+.026*q,.504,[dark,blue,green,red][q],24);
          box(u,y+.123,.339,.081,.134,.025,cream,40);
        }
      }else{
        box(x,y,0,.577,.311,.66,'#b58c58',52);
        box(x,y+.311,0,.606,.062,.68,'#d4b889',52);
        box(x,y+.109,.338,.258,.108,.019,paper,40);
        box(x,y+.169,.351,.131,.017,.008,blue,40);
        box(x+.184,y,.016,.031,.384,.708,iron,39);
      }
    }
  }
}
function winchParts(t){
  const {box,add,k}=t;
  racks(t,blue);
  for(let j=0;j<3;j++){
    const y=.136+j*.535;
    for(const side of pair){
      const x=.702*side;
      if(j===0){
        box(x,y,0,1.201,.239,.679,iron);
        box(x,y+.239,0,1.222,.074,.701,green);
        for(const s of pair)box(x+s*.381,y+.136,.36,.081,.139,.047,gold);
        box(x,y+.071,.344,.233,.086,.029,steel);
      }else if((side<0)===(j===1)){
        for(const q of pair){
          const u=x+q*.316;
          for(const s of pair)box(u+s*.146,y,0,.069,.115,.607,oak,51);
          add(dial,u,y+.256,0,.412,.412,.548,iron);
          for(const s of pair)add(dial,u,y+.256,.277*s,.461,.461,.044,side>0?rust:gold);
          add(dial,u,y+.256,0,.181,.181,.682,steel);
          add(dial,u,y+.256,0,.086,.086,.691,ink,44);
        }
      }else{
        for(let i=-1;i<=1;i++){
          const u=x+i*.389;
          box(u,y,.033,.334,.076,.619,iron);
          add(dial,u,y+.243,.019,.359,.359,.318,steel);
          add(dial,u,y+.243,.185,.301,.301,.061,ink,44);
          add(dial,u,y+.243,.216,.149,.149,.074,(i+k)%2?rust:steel);
        }
      }
    }
  }
}
function cableDrum(t){
  const {box,add,rod,k}=t;
  box(0,0,0,2.859,.189,1.837,iron);
  box(0,.186,0,2.757,.107,1.701,blue);
  add(spool,0,.989,-.129,1.601,1.076,1.076,iron);
  for(let j=-8;j<=8;j++)add(roll,j*.087,.989,-.129,.062,1.093,1.093,steel);
  for(const s of pair){
    const x=s*1.043;
    add(spool,s*.814,.989,-.129,.099,1.372,1.372,rust);
    add(spool,s*.867,.989,-.129,.055,1.202,1.202,iron);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      rod([s*.902,.989,-.129],[s*.902,.989+.589*Math.sin(a),-.129+.589*Math.cos(a)],.057,gold);
    }
    box(x,.291,-.121,.249,.754,.558,green);
    for(const q of pair)rod([x,.304,-.121+q*.681],[x,.98,-.121],.143,green);
    add(spool,x,.989,-.129,.316,.407,.407,blue);
    add(roll,s*1.117,.989,-.129,.423,.23,.23,steel);
    box(x,.273,.694,.153,.631,.164,iron);
    box(x,.826,.694,.205,.121,.205,gold);
  }
  add(roll,0,.831,.702,2.346,.124,.124,steel);
  add(roll,0,.552,.702,2.346,.094,.094,iron);
  const u=.232*(k-2.5);
  box(u,.473,.701,.186,.438,.186,gold);
  add(dial,u,.689,.797,.161,.161,.071,ink);
  rod([u,.669,.319],[u,.681,.857],.05,steel);
  rod([u,.681,.854],[u,.318,.887],.05,steel);
  box(-1.307,.219,-.122,.177,.816,.443,green);
  for(let j=0;j<5;j++)box(-1.307,.432+j*.085,.107,.122,.043,.017,ink,44);
}
function instruments({box},c){
  for(const s of pair){
    box(.676*s,0,0,.436,.091,.873,iron);
    box(.676*s,.077,-.102,.357,.667,.557,c);
    for(let j=0;j<4;j++)box(.676*s,.193+.079*j,.184,.268,.039,.025,ink,44);
  }
  box(0,.355,-.308,1.226,.316,.093,iron);
  box(0,.708,0,1.914,.119,.894,c);
  box(0,.82,.18,1.799,.044,.472,iron);
}
function meter({add,rod},x,y,z,d,k){
  add(dial,x,y,z,d,d,.094,ink,44);
  add(dial,x,y,z+.051,d*.817,d*.817,.019,paper,45);
  const a=.58+.395*k;
  rod([x,y,z+.065],[x+d*.33*Math.cos(a),y+d*.33*Math.sin(a),z+.065],.017,red);
}
function gauges(t){
  const {box,add,rod,k}=t;
  instruments(t,green);
  box(0,.821,-.247,1.754,.65,.305,green);
  box(0,1.442,-.229,1.824,.074,.398,iron);
  for(let j=-1;j<=1;j++){
    const x=.551*j;
    meter(t,x,1.177,-.07,.453,(j+6+k)%6);
    add(drum,x,.917,.211,.083,.128,.083,steel);
    add(drum,x,.99,.211,.252,.041,.252,[sky,red,gold][j+1],42);
    add(drum,x,1.012,.211,.061,.03,.061,steel);
    const c=[sky,red,gold][j+1];
    for(const s of pair)rod([x+.128*s,.012,-.079],[x+.128*s,.732,-.079],.061,c);
    box(x,.266,-.079,.337,.054,.074,steel);
    box(x,.892,-.075,.274,.047,.028,c,45);
  }
}
function monitor(t){
  const {box,add,rod,k}=t;
  instruments(t,blue);
  box(-.248,.825,-.153,1.266,.623,.451,iron);
  box(-.248,.871,.074,1.151,.528,.026,ink,44);
  box(-.248,.91,.096,1.048,.451,.019,'#124046',43);
  for(let j=0;j<10;j++){
    const h=.063+((j+k)%5)*.064,x=-.691+.098*j;
    box(x,.938,.108,.064,h,.014,j<7?sky:gold,45);
    box(x,.95+h,.108,.064,.016,.014,mint,45);
  }
  box(.625,.822,-.12,.442,.562,.462,blue);
  meter(t,.625,1.198,.128,.282,k);
  for(let j=-1;j<=1;j++)add(dial,.625+.113*j,.958,.127,.082,.082,.077,j===0?red:ink);
  box(-.253,.864,.262,.883,.041,.234,ink,44);
  for(let j=-1;j<=1;j++)box(-.253,.904,.262+j*.066,.786,.019,.045,steel);
  box(.59,.864,.254,.334,.051,.208,iron);
  for(const s of pair)box(.59+s*.081,.913,.256,.117,.044,.146,s<0?mint:red,45);
}
function weatherStation(t){
  const {box,add,rod,k}=t;
  instruments(t,green);
  box(-.277,.826,-.178,1.252,.718,.406,green);
  box(-.277,.867,.028,1.127,.614,.034,ink,44);
  add(dial,-.413,1.169,.05,.567,.567,.041,'#15453d',43);
  for(const d of [.445,.268,.126])add(ring,-.413,1.169,.075,d,d,.114,mint,45);
  rod([-.413,1.169,.089],[-.413+.233*Math.cos(k),1.169+.233*Math.sin(k),.089],.027,mint);
  for(let j=0;j<5;j++)box(.084,1.005+j*.081,.057,.169+(j+k)%3*.053,.035,.017,j===2?gold:sky,45);
  // Cup anemometer and a strip chart recorder.
  box(.647,.826,-.129,.451,.324,.494,blue);
  add(drum,.647,1.425,-.117,.041,.577,.041,steel);
  for(let j=0;j<3;j++){
    const x=.647+.216*Math.cos(j*2.094+k),z=-.117+.216*Math.sin(j*2.094+k);
    rod([.647,1.627,-.117],[x,1.627,z],.022,steel);
    add(ball,x,1.627,z,.136,.106,.136,sky);
  }
  add(roll,.648,1.053,.117,.31,.143,.143,paper,40);
  box(.648,.901,.171,.292,.158,.043,paper,40);
  for(let j=0;j<7;j++)box(-.705+.148*j,.864,.231,.091,.041,.13,[steel,mint,steel,gold][j%4],45);
}

function liftStation(t){
  const {box,add,rod,k}=t;
  box(0,0,0,1.831,.101,.828,iron);
  box(-.521,.101,.003,.704,.869,.667,blue);
  box(-.521,.958,.02,.779,.096,.715,gold);
  box(-.521,1.048,-.173,.642,.359,.211,iron);
  meter(t,-.521,1.227,-.059,.292,k);
  for(let j=-1;j<=1;j++)add(drum,-.521+.166*j,1.086,.159,.113,.072,.113,[red,ink,mint][j+1],45);
  for(let j=0;j<5;j++)box(-.521,.251+.103*j,.342,.522,.041,.034,ink,44);
  box(.382,.104,-.18,.754,.408,.353,green);
  box(.382,.509,-.18,.16,.641,.277,iron);
  // A return sheave, flanged hub, line and guards.
  for(const d of [.753,.647])add(ring,.383,1.067,.07,d,d,1.372,d>.7?gold:steel);
  for(let j=0;j<6;j++){
    const a=Math.PI*j/3;
    rod([.383,1.067,.069],[.383+.327*Math.cos(a),1.067+.327*Math.sin(a),.069],.042,steel);
  }
  add(dial,.383,1.067,.061,.188,.188,.323,iron);
  for(const s of pair){
    rod([.383+s*.346,.37,.068],[.383+s*.346,1.067,.068],.034,ink);
    box(.382+s*.412,.099,.181,.066,.608,.092,gold);
  }
  box(.382,.661,.18,.875,.061,.082,gold);
  box(.382,1.455,-.012,.892,.087,.334,blue);
  box(.383,1.237,-.153,.079,.252,.074,iron);
}
function liftPlatform({box,add,rod,k}){
  // Two independent gate pedestals and padded loading barrier.
  box(0,0,0,1.899,.076,.872,iron);
  for(let i=-5;i<=5;i++)box(i*.157,.075,0,.078,.012,.714,steel,5);
  for(const s of pair){
    const x=s*.732;
    box(x,.076,-.073,.293,.971,.496,blue);
    box(x,.162,.184,.249,.759,.023,iron);
    for(let i=0;i<4;i++)box(x,.247+.074*i,.195,.171,.036,.021,ink,44);
    add(dial,x,.798,.224,.147,.147,.077,steel);
    box(x,1.032,-.062,.334,.105,.557,gold);
    add(drum,x,1.293,-.16,.053,.354,.053,steel);
    add(drum,x,1.477,-.16,.144,.171,.144,k%2?mint:red,45);
    add(drum,x,1.573,-.16,.171,.035,.171,iron);
    box(x,1.137,.067,.223,.057,.149,ink,44);
    box(x,1.197,.067,.146,.019,.089,mint,45);
  }
  add(roll,0,.801,.248,1.452,.092,.092,steel);
  for(const s of pair)box(s*.451,.439,.249,.052,.382,.063,steel);
  box(0,.365,.249,1.019,.157,.145,red,41);
  for(let i=-2;i<=2;i++)box(i*.177,.361,.251,.068,.168,.15,paper,41);
}
const pot=new T.CylinderGeometry(.5,.328,1,9);
const leaf=new T.SphereGeometry(.5,6,4).scale(.089,.236,.106);
const shoots=Array.from({length:5},(_,i)=>leaf.clone().rotateZ(1).rotateY(i*1.257));
function nursery(t){
  const {box,add,rod,k}=t;
  top(t,pine,.577);
  for(const s of pair){
    const x=.44*s;
    box(x,.577,0,.846,.094,.776,green);
    box(x,.671,0,.782,.022,.713,dark,34);
    for(const q of pair)for(const r of pair){
      const u=x+.178*q,z=.16*r;
      add(pot,u,.756,z,.266,.162,.266,rust,13);
      add(drum,u,.846,z,.251,.021,.251,dark,34);
      rod([u,.851,z],[u,.986,z],.021,green);
      for(let i=0;i<5;i++){
        const a=i*1.257;
        add(shoots[i],u-.079*Math.cos(a),.934+i*.018,z+.079*Math.sin(a),1,1,1,
          ['#3a6d35','#73953d','#547f3b'][(i+k+q+3)%3],26);
      }
      box(u,.713,z+.135,.121,.07,.017,paper,40);
    }
    box(x,.582,.391,.17,.064,.018,s>0?gold:red,45);
  }
}
