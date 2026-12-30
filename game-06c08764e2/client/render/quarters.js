// Shared joinery and upholstery, with individual silhouettes and fittings
// for the rooms behind each door. Dimensions are metres in the local bay.
import {THREE as T} from './surface.js';
import {pillow,quilts} from './chaletBeds.js';

const pair=[-1,1],iron='#34404a',steel='#a6b3b1',ink='#1c252a',gold='#cb9950',
  wood='#8d5434',pine='#c58c50',dark='#523020',teal='#286b66',navy='#325371',
  blue='#589aa9',wine='#853339',red='#be4026',amber='#df9031',cream='#e3d4ac',
  paper='#f2e9d1',sage='#7a8051',green='#4d6448',glass='#92cbd7';
const drum=new T.CylinderGeometry(.5,.5,1,12),axle=drum.clone().rotateZ(Math.PI/2);
const cap=drum.clone().rotateX(Math.PI/2),stud=new T.CylinderGeometry(.5,.5,1,6);
const hanger=new T.TorusGeometry(.411,.089,5,12);
const wrap=new T.CylinderGeometry(.5,.5,1,12,1,true).rotateZ(Math.PI/2);
const globe=new T.SphereGeometry(.5,8,6);
const soft=new T.SphereGeometry(.5,12,8);
{
  // Rounded welts on the square seat pads. Preserve a flat centre.
  const p=soft.attributes.position,s=x=>Math.sign(x)*.5*Math.pow(2*Math.abs(x),.32);
  for(let i=0;i<p.count;i++)p.setXYZ(i,s(p.getX(i)),s(p.getY(i)),s(p.getZ(i)));
  soft.computeVertexNormals();
  const n=soft.attributes.normal;
  for(let i=0;i<n.count;i++)if(!n.getX(i)&&!n.getY(i)&&!n.getZ(i))n.setXYZ(i,0,Math.sign(p.getY(i)),0);
}

function lobby({box,add,k,index}){
  const fabric=[wine,'#375855','#79503d'][k%3];
  for(const s of pair)for(const v of pair)box(.793*s,0,.313*v,.119,.173,.119,dark,51);
  box(0,.147,0,1.87,.168,.811,dark,51);
  box(0,.203,.405,1.766,.036,.019,gold,5);
  add(soft,0,.668,-.309,1.874,.729,.233,fabric,41);
  for(const s of pair){
    const x=s*.389;
    add(soft,x,.415,.057,.775,.251,.737,fabric,41);
    box(x,.404,.426,.707,.018,.012,cream,39);
    add(soft,x,.751,-.242,.778,.54,.259,fabric,41);
    for(const i of pair)for(const y of [.683,.864])
      add(cap,x+.154*i,y,-.115,.039,.039,.021,gold);
    add(soft,.863*s,.489,.035,.198,.481,.786,'#613c30',24);
    box(.862*s,.711,.029,.156,.037,.687,wood,51);
    box(.86*s,.353,.431,.121,.317,.021,dark,51);
    add(cap,.86*s,.562,.452,.057,.057,.024,gold);
  }
  const x=index%2?.635:-.635;
  add(pillow,x,.639,.08,.291,.256,.396,index===3?amber:cream,53);
  for(const s of pair)box(x,.761,.062+s*.044,.189,.012,.017,amber,39);
  if(index===1||index===4)add(pillow,-x,.639,.045,.246,.219,.423,wine,53);
}

function terminal({box,rod,add,index}){
  for(const s of pair){
    const x=.475*s;
    box(x,0,0,.481,.078,.613,ink,44);
    box(x,.066,0,.193,.367,.376,iron);
    box(x,.338,.025,.819,.115,.682,teal);
    box(x,.409,-.269,.825,.562,.096,teal);
    add(soft,x,.491,.092,.752,.154,.573,navy,41);
    add(soft,x,.751,-.196,.756,.422,.149,navy,41);
    for(let j=-2;j<=2;j++)box(x+.131*j,.614,-.123,.018,.248,.016,blue);
    box(x,.866,-.111,.129,.068,.014,cream,40);
    for(let j=0;j<2;j++)box(x-.023+.045*j,.879,-.099,.014,.034,.008,ink,40);
  }
  box(0,.271,-.071,1.883,.11,.129,steel);
  for(const x of [-.912,0,.912]){
    rod([x,.386,-.182],[x,.672,-.132],.045,steel);
    box(x,.65,.028,.093,.068,.462,ink,44);
  }
  // Two overlapping punch tickets.
  if(index===2)return;
  const x=index%2?.39:-.47;
  if(index>=3){
    add(pillow,-x,.669,.098,.477,.254,.404,index===3?wine:sage,24);
    for(const s of pair)box(-x+.141*s,.563,.096,.047,.233,.372,dark,39);
  }
  for(let i=0;i<2;i++)box(x+.041*i,.565+i*.009,.123,.191,.011,.093,cream,40,.14-i*.21);
  box(x-.023,.584,.129,.018,.009,.105,red,40);
}

function chapel({box,rod,add,index}){
  for(const s of pair){
    box(.854*s,0,0,.195,.073,.863,dark,51);
    box(.854*s,.061,-.032,.122,.391,.673,wood,51);
    box(.854*s,.398,-.165,.111,.284,.478,wood,51);
    box(.854*s,.516,-.321,.114,.421,.153,dark,51);
    add(cap,.854*s,.931,-.33,.171,.174,.163,pine,51);
    box(.853*s,.674,-.143,.136,.046,.582,pine,51);
    box(.919*s,.156,-.072,.022,.438,.196,dark,51);
    box(.933*s,.237,-.073,.012,.27,.039,gold);
    box(.933*s,.399,-.073,.016,.045,.149,gold);
  }
  box(0,.358,.031,1.718,.109,.573,pine,51);
  box(0,.274,.277,1.67,.108,.054,dark,51);
  box(0,.344,-.321,1.667,.657,.079,wood,51);
  box(0,.958,-.319,1.91,.073,.14,pine,51);
  for(let i=-2;i<=2;i++){
    box(.306*i,.531,-.277,.275,.338,.037,dark,51);
    box(.306*i,.554,-.252,.219,.293,.021,wood,51);
  }
  box(0,.465,.043,1.556,.061,.423,wine,41);
  box(0,.537,-.408,1.446,.062,.158,pine,51);
  for(const s of pair)box(.322*s,.599,-.406,.241,.233,.051,green,24);
  if(index!==1){
    const x=index?.456:-.361;
    box(x,.525,.081,.261,.062,.312,green,24,.137);
    box(x,.543,.083,.262,.027,.314,cream,40,.137);
    box(x,.588,.07,.032,.011,.155,gold,5);
    box(x,.589,.042,.112,.011,.026,gold,5);
  }
  rod([-.809,.186,-.364],[.809,.186,-.364],.063,dark);
}

function waiting({box,add,rod,k,index}){
  for(const x of [-.673,.673]){
    box(x,0,0,.36,.071,.756,ink,44);
    add(drum,x,.35,0,.118,.659,.118,steel);
    add(drum,x,.098,0,.203,.077,.203,iron);
  }
  box(0,.643,0,1.871,.094,.861,teal);
  box(0,.735,0,1.827,.031,.819,cream,13);
  box(.31,.766,-.226,.442,.041,.234,wood,51);
  box(.31,.805,-.23,.369,.327,.066,ink,44);
  for(const s of pair){
    box(.31,.829,-.23+s*.038,.321,.262,.012,paper,40);
    for(let i=0;i<5;i++)box(.31,.86+i*.046,-.23+s*.048,.232+.022*((i+k)%3),.019,.007,i===4?red:iron,40);
  }
  // Tea, saucer and a folded local newspaper.
  if(index!==2){
    add(drum,.625,.781,.139,.329,.032,.329,paper,23);
    add(drum,.625,.887,.139,.185,.184,.185,teal,23);
    add(drum,.625,.982,.139,.162,.009,.162,dark,24);
    add(hanger,.731,.902,.139,.152,.137,.146,teal,23);
  }
  if(index===1||index===4){
    add(pillow,-.389,.873,-.029,.549,.236,.486,index===1?wood:teal,24);
    for(const s of pair)box(-.389+.149*s,.766,-.029,.048,.223,.451,dark,39);
    add(hanger,-.388,1.013,-.05,.199,.182,.098,dark,24);
    return;
  }
  if(index===3)return;
  box(-.394,.766,-.013,.608,.043,.557,paper,40);
  box(-.394,.81,-.21,.519,.007,.092,navy,40);
  box(-.534,.81,-.036,.207,.009,.173,blue,40);
  for(let i=0;i<6;i++)box(-.256,.809,-.106+i*.043,.226,.007,.018,iron,40);
  rod([-.569,.831,.141],[-.209,.831,.216],.023,red);
}

// All these mattresses use the same thin folded edge, but the timber and
// iron frames, underbed storage, packs and type of linen follow each room.
export function bedlinen({box,add,k},y,base,trim,twin=false){
  box(0,y-.147,0,1.76,.148,.81,cream,41);
  if(twin)for(const s of pair)add(pillow,-.653,y+.08,s*.188,.392,.185,.374,paper,41);
  else add(pillow,-.66,y+.077,0,.399,.162,.676,paper,41);
  const colours=[paper,trim,base,trim,base,trim,base,paper,base,trim];
  quilts[k%3].forEach((mesh,i)=>add(mesh,0,y+.004,0,1,1,1,colours[i],53));
}

export function ironCot({box,add,rod},y,c){
  box(0,y-.213,0,1.828,.066,.791,iron);
  for(const s of pair){
    add(axle,0,y-.197,.413*s,1.84,.059,.059,c);
    add(cap,.904*s,y-.194,0,.071,.071,.86,c);
    for(const e of pair){
      add(drum,.901*s,(y-.104)/2,.407*e,.062,y-.104,.062,c);
      box(s*.901,0,e*.407,.098,.058,.097,ink,44);
    }
    rod([-.859,.064,.407*s],[-.568,y-.196,.407*s],.034,c);
    rod([.859,.064,.407*s],[.568,y-.196,.407*s],.034,c);
  }
}
export function rollpack({box,add},x,y,c){
  add(cap,x,y,0,.231,.231,.676,c,41);
  for(const s of pair){
    add(cap,x,y,s*.208,.241,.241,.039,dark,39);
    box(x-.041,y+.104,s*.208,.061,.023,.056,gold,5);
  }
}

function mine(t){
  const {box,add,rod,index}=t;
  ironCot(t,.506,amber);
  bedlinen(t,.506,[green,navy,'#825652',green,iron][index%5],cream);
  // A portable oxygen rescue case is clipped under the canvas.
  box(-.166,.008,.019,.971,.248,.653,amber);
  for(const s of pair)box(-.166+.374*s,.003,.019,.048,.269,.676,iron,39);
  box(-.157,.086,.349,.346,.103,.015,paper,40);
  for(let i=-1;i<=1;i++)box(-.156+.094*i,.104,.359,.057,.061,.012,red,40);
  for(const s of pair)add(drum,-.904,.619,.407*s,.061,.626,.061,iron);
  for(let j=0;j<3;j++)add(cap,-.904,.59+.159*j,0,.056,.056,.853,iron);
  if(index!==3)rollpack(t,.628,.677,index%2?amber:'#ad492d');
  // Articulated work light on the corner of the headboard.
  rod([-.91,.872,-.411],[-.91,1.26,-.411],.048,iron);
  rod([-.91,1.26,-.411],[-.658,1.26,-.411],.045,steel);
  add(cap,-.633,1.23,-.324,.213,.213,.168,amber);
  add(cap,-.633,1.23,-.233,.154,.154,.036,paper,45);
  box(-.633,1.236,-.341,.249,.048,.259,ink);
}

function pilgrim(t){
  const {box,add}=t;
  for(const s of pair){
    for(const v of pair){
      box(.91*s,0,.407*v,.08,s<0?.947:.637,.081,dark,51);
      add(globe,.91*s,s<0?.948:.642,.407*v,.109,.104,.109,pine,51);
    }
    box(0,.277,.397*s,1.829,.113,.069,wood,51);
    box(.91*s,.312,0,.071,.223,.821,wood,51);
  }
  box(0,.32,0,1.79,.079,.769,pine,51);
  for(let i=-3;i<=3;i++)box(-.913,.524,.109*i,.064,.306,.075,wood,51);
  box(-.914,.824,0,.106,.08,.846,pine,51);
  bedlinen(t,.541,['#994637',teal,'#86523d',navy,wine][t.index%5],gold);
  if(t.index===1||t.index===4){
    rollpack(t,.614,.709,t.index===1?cream:pine);
    return;
  }
  // A folded shawl and gilt-edged closed book.
  add(pillow,.473,.654,.015,.474,.107,.679,cream,41);
  if(t.index===2)return;
  box(.49,.698,.057,.27,.055,.341,dark,24);
  box(.49,.713,.059,.275,.021,.344,gold,40);
  box(.493,.754,.047,.038,.007,.194,gold,5);
  box(.493,.754,.019,.143,.008,.03,gold,5);
}

function apartment(t){
  const {box,add}=t;
  // Low platform and two broad fabric-covered drawers.
  box(0,0,0,1.756,.327,.733,dark,51);
  box(-.913,.014,0,.117,.873,.923,navy,41);
  for(const s of pair){
    add(soft,-.85,.65,s*.216,.143,.508,.434,navy,41);
    box(s*.429,.051,.379,.784,.234,.069,'#996347',51);
    box(s*.429,.169,.421,.206,.036,.024,gold,5);
    for(const i of pair)add(axle,-.774,.76,.218*s+.094*i,.021,.034,.034,gold);
  }
  box(0,.306,0,1.909,.082,.899,wood,51);
  bedlinen(t,.535,['#4a697f',green,wine][t.index%3],paper,true);
  if(t.index===2)return;
  add(pillow,.459,.667,.028,.443,.147,.613,wine,53);
  if(!t.index)add(pillow,.523,.782,.019,.381,.126,.583,'#b05f44',53);
}
function flat(t){
  const {box,rod}=t;
  for(const s of pair){
    box(.781*s,0,0,.099,.264,.795,wood,51);
    box(0,.219,.397*s,1.897,.101,.095,pine,51);
    box(.89*s,.226,0,.111,.104,.853,pine,51);
    box(-.901,.258,.368*s,.082,.539,.09,wood,51);
  }
  box(0,.243,0,1.796,.076,.766,wood,51);
  for(const y of [.588,.724])box(-.915,y,0,.066,.124,.89,pine,51);
  bedlinen(t,.462,['#4e7663','#a17454',navy][t.index%3],gold);
  if(t.index===2)return;
  // Bed-end tray, pocket notebook, and pencil.
  box(.497,.529,0,.52,.032,.692,wood,51);
  for(const s of pair)box(.497,.552,.325*s,.518,.041,.036,pine,51);
  box(.52,.561,.071,.303,.042,.297,navy,40,.123);
  box(.506,.604,.051,.164,.007,.128,paper,40,.123);
  rod([.309,.581,-.201],[.598,.581,-.241],.027,amber);
}

function loft(t){
  const {box,add,rod}=t;
  // High single berth, open workspace below, narrow fixed ladder.
  for(const s of pair){
    for(const v of pair)box(.904*s,0,.398*v,.086,1.636,.077,wood,51);
    box(0,1.065,.407*s,1.821,.128,.044,pine,51);
    box(-.326,1.524,.407*s,1.213,.067,.046,pine,51);
    box(.231,1.151,.407*s,.062,.389,.044,wood,51);
    box(.907*s,1.478,0,.071,.089,.83,wood,51);
    box(.62+.181*s,0,.451,.06,1.386,.055,iron);
  }
  for(let j=0;j<5;j++)box(.62,.144+j*.245,.455,.347,.046,.069,steel,5);
  box(0,1.069,0,1.818,.109,.762,dark,51);
  bedlinen(t,1.317,['#a26036',navy,green][t.index%3],cream);
  if(t.index===1)rollpack(t,.606,1.483,wine);
  box(-.342,.611,0,1.131,.067,.764,pine,51);
  box(.191,0,.027,.094,.616,.654,wood,51);
  for(let i=0;i<4;i++)box(-.731+.081*i,.679,-.116,.071,.223+.041*(i%2),.271,[teal,wine,cream,navy][i],40);
  rod([-.861,.066,-.422],[.84,1.078,-.422],.029,steel);
  add(drum,-.121,.702,.061,.184,.049,.184,iron);
}

function dormitory(t){
  const {box,add}=t;
  // Different covers mark the two berths, linked by the ladder at the foot.
  for(const s of pair){
    for(const v of pair)add(drum,.914*s,.915,.413*v,.063,1.83,.063,teal);
    for(let i=0;i<5;i++)add(cap,.914*s,.47+i*.324,0,.045,.045,.864,steel);
    for(const y of [.297,1.207]){
      box(0,y,.394*s,1.827,.086,.069,teal);
      box(0,y,0,1.81,.063,.756,iron);
    }
    box(-.213,1.712,.408*s,1.411,.063,.036,steel,5);
    box(.473,1.237,.424*s,.041,.516,.038,teal);
  }
  box(0,.36,0,1.763,.146,.786,cream,41);
  add(pillow,-.628,.595,0,.412,.167,.638,paper,41);
  box(.159,.493,0,1.342,.097,.816,green,53);
  box(.796,.586,0,.084,.023,.823,cream,41);
  bedlinen(t,1.424,[teal,navy,wine,green][t.index%4],gold);
  if(t.index%2)rollpack(t,.596,1.59,t.index===1?sage:wood);
  for(const x of [.482,.912])box(x,0,.45,.053,1.814,.062,teal);
  for(let j=0;j<6;j++)add(axle,.696,.137+.272*j,.449,.452,.043,.043,steel);
}

function planting(t){
  const {box,rod,add}=t;
  for(const s of pair){
    box(0,.438,.421*s,1.841,.066,.057,green);
    box(.883*s,.416,0,.058,.079,.813,iron);
    for(const v of pair){
      box(.792*s,0,.374*v,.151,.066,.127,ink,44);
      rod([.792*s,.041,.374*v],[.351*s,.46,.413*v],.041,steel);
      rod([.372*s,.035,.374*v],[.794*s,.456,.407*v],.041,steel);
      box(.361*s,0,.374*v,.103,.05,.109,iron);
    }
  }
  box(0,.423,0,1.782,.07,.803,green,41);
  add(pillow,-.639,.566,.031,.393,.166,.658,sage,41);
  add(pillow,.135,.556,.009,1.223,.146,.731,'#465b36',53);
  rollpack(t,.697,.666,['#a06139',sage,navy,wine][t.index%4]);
  // Brass eyelets and webbing secure the field mattress.
  for(let i=-1;i<=1;i++)for(const s of pair)
    add(stud,i*.427,.503,.408*s,.047,.026,.052,gold);
  if(t.index===2)return;
  box(-.247,.607,0,.086,.041,.704,cream,39);
  for(const s of pair)box(-.247,.477,.344*s,.086,.144,.032,cream,39);
}

function storm(t){
  const {box,add,rod}=t;
  ironCot(t,.491,navy);
  bedlinen(t,.491,['#b34928',navy,'#996c41'][t.index%3],amber);
  // Storage locker with a radio and a storm lantern.
  box(.193,.009,.043,.813,.244,.671,navy);
  box(.193,.201,.049,.836,.061,.693,iron);
  for(const s of pair)box(.193+.229*s,.135,.413,.075,.091,.026,gold);
  box(.901,.279,0,.061,.317,.804,iron);
  add(pillow,.576,.606,.061,.431,.116,.477,green,41);
  box(.602,.66,.055,.313,.176,.151,ink,44);
  box(.55,.693,.136,.142,.092,.011,paper,45);
  for(let j=0;j<3;j++)box(.667+.024*j,.692,.137,.009,.084,.009,steel,5);
  rod([.686,.826,.017],[.776,1.092,.021],.014,steel);
  add(drum,.919,.563,-.278,.062,.636,.062,steel);
  add(drum,.919,.88,-.278,.139,.216,.139,gold);
  add(drum,.919,.89,-.278,.146,.119,.146,cream,45);
}

function stretcher({box,add,rod,index}){
  for(const s of pair){
    for(const v of pair){
      add(cap,s*.674,.086,v*.354,.172,.172,.068,ink,44);
      add(cap,s*.674,.086,v*.354,.085,.085,.083,steel);
      rod([s*.674,.093,v*.354],[-s*.434,.518,v*.354],.057,steel);
    }
    box(0,.145,s*.312,1.393,.051,.059,iron);
    add(axle,0,.529,.362*s,1.939,.061,.061,steel);
    box(.911*s,.507,0,.073,.061,.784,amber);
  }
  box(0,.493,0,1.794,.072,.729,teal,41);
  add(soft,0,.614,0,1.706,.166,.708,['#579599',navy,green][index%3],41);
  add(pillow,-.66,.737,0,.298,.163,.579,cream,41);
  for(const s of pair){
    box(.417*s,.576,0,.079,.126,.717,iron,39);
    box(.417*s,.696,.105,.106,.028,.091,gold);
    box(.043,.699,s*.086,.089,.012,.083,paper,41);
  }
  box(.043,.696,0,.257,.015,.09,paper,41);
  if(index===1)return;
  rod([-.792,.534,-.404],[-.792,1.464,-.404],.032,steel);
  rod([-.792,1.449,-.404],[-.483,1.449,-.404],.037,steel);
  box(-.552,1.091,-.405,.177,.353,.067,glass,43);
  box(-.552,1.124,-.367,.149,.131,.022,paper,40);
  box(-.552,1.051,-.406,.057,.052,.04,iron);
  rod([-.552,1.051,-.406],[-.528,.757,-.248],.013,blue);
}

// Open racks expose stored objects from the aisle and from above. Return
// the shelf surface heights so every case sits directly on its own tier.
export function scaffold({box,rod},tint,wooden=false,step=.542){
  const material=wooden?51:42;
  const shelf=[.194,.194+step,.194+2*step];
  const h=shelf[2]+.422;
  for(const s of pair){
    for(const v of pair){
      box(1.394*s,0,.395*v,.089,h,.082,tint,material);
      box(1.394*s,0,.395*v,.139,.088,.132,iron);
      box(1.394*s,h,.395*v,.106,.032,.102,steel,5);
    }
    box(1.394*s,h-.069,0,.063,.067,.816,tint,material);
    if(!wooden)rod([s*1.362,.113,-.448],[-s*1.362,h-.02,-.448],.041,steel);
  }
  for(const y of shelf){
    box(0,y-.065,0,2.795,.065,.791,wooden?pine:steel,material);
    box(0,y-.104,.392,2.801,.093,.051,tint,material);
    for(const s of pair)box(1.298*s,y-.079,.421,.096,.051,.021,wooden?gold:cream,40);
  }
  return shelf;
}

function telescope(t){
  const {box,add}=t;
  const [low,mid,top]=scaffold(t,navy,false,.576);
  // Long padded tube cases below, capped optics and eyepieces above.
  for(const s of pair){
    box(.647*s,low,0,1.223,.301,.64,ink,44);
    box(.647*s,low+.246,0,1.233,.042,.66,steel,5);
    for(const v of pair)box(.647*s+.394*v,low+.162,.331,.084,.148,.026,gold,5);
    box(.647*s,low+.083,.346,.268,.066,.084,iron);
    if(t.index===1&&s<0)continue;
    for(const z of [-.178,.192]){
      add(axle,.655*s,mid+.157,z,1.11,.314,.314,blue);
      for(const v of pair)add(axle,.655*s+v*.459,mid+.157,z,.083,.348,.348,ink,44);
    }
  }
  for(const x of [-.75,.47]){
    box(x,top,0,.259,.228,.473,iron);
    box(x,top+.106,0,.146,.18,.507,steel,5);
  }
  add(axle,-.139,top+.342,0,1.791,.35,.35,[paper,teal,navy,amber,steel][t.index%5],42);
  for(const x of [-.762,.471])add(axle,x,top+.342,0,.107,.412,.412,navy,42);
  add(axle,.779,top+.342,0,.391,.407,.407,ink,44);
  add(axle,.983,top+.342,0,.016,.329,.329,'#456b91',43);
  add(axle,-1.159,top+.342,0,.269,.161,.161,iron);
  add(axle,-1.271,top+.342,0,.089,.198,.198,gold);
  if(t.index%2)return;
  add(axle,-.315,top+.559,.042,.537,.109,.108,ink,44);
  for(const x of [-.513,-.132])box(x,top+.489,.04,.064,.071,.07,steel,5);
}

function core(t){
  const {box,add,k}=t;
  const levels=scaffold(t,amber,false,.565);
  const colours=['#935e46','#858782','#b6996c','#645950','#54796e','#967666'];
  for(const [i,y] of levels.entries()){
    // Six sample cores per tier with open sleeves marking depth and section.
    for(const s of pair){
      if((i===2&&t.index===1&&s<0)||(i===1&&t.index===3&&s>0))continue;
      box(.641*s,y,0,1.219,.043,.702,wood,51);
      for(const v of pair)box(.641*s,y+.036,v*.331,1.221,.124,.042,pine,51);
      box(.641*s,y+.031,.362,.359,.123,.018,paper,40);
      for(let j=0;j<3;j++)box(.641*s-.112+j*.093,y+.061,.374,.034,.059,.01,iron,40);
      for(let j=0;j<3;j++){
        const z=(j-1)*.196,x=.637*s,c=colours[(k+j+2*i+(s>0?3:0))%6];
        add(axle,x,y+.132,z,1.103,.178,.178,c,19);
        add(wrap,x+.36*s,y+.132,z,.077,.188,.188,cream,40);
        add(wrap,x-.197*s,y+.132,z,.025,.181,.181,i===2?ink:steel,5);
      }
    }
  }
}
function seized(t){
  const {box,add,k}=t;
  const levels=scaffold(t,'#635441',true,.559);
  for(const [i,y] of levels.entries())for(let j=-1;j<=1;j++){
    const x=.858*j;
    if(i===2&&j===1&&t.index===3)continue;
    if((i+j+k)%4===2){
      box(x,y,0,.733,.33,.562,navy,24);
      box(x,y+.092,.324,.214,.048,.112,iron);
      for(const s of pair)box(x+.198*s,y,.009,.061,.344,.583,gold,39);
    }else{
      box(x,y,0,.749,.305,.648,j===0?'#9c794d':'#b08452',48);
      box(x,y+.289,0,.78,.067,.684,cream,48);
      // Red security tape crosses the lid and descends over the inventory seal.
      box(x-.172,y+.031,0,.071,.334,.702,red,39);
      box(x+.137,y+.089,.329,.209,.136,.016,paper,40);
      box(x+.137,y+.131,.342,.122,.041,.015,iron,40);
    }
  }
  for(const s of pair){
    box(.047*s,.103,.442,.042,1.713,.042,iron);
    for(let i=0;i<3;i++)box(.691*s,.429+i*.558,.436,1.32,.034,.033,iron);
  }
  add(hanger,0,.979,.456,.111,.157,.112,steel);
  box(0,.824,.456,.166,.145,.071,gold);
  box(0,.875,.493,.026,.044,.011,ink,44);
}
function supplies(t){
  const {box,add,k}=t;
  const [a,b,c]=scaffold(t,green);
  for(let i=0;i<4;i++){
    const x=-.941+i*.629;
    box(x,a,0,.554,.293,.678,'#805b38',51);
    for(const u of pair)box(x+.191*u,a,0,.052,.327,.697,iron);
    box(x,a+.078,.347,.173,.116,.03,cream,40);
    // Rolled rescue blankets.
    add(cap,x,b+.19,0,.381,.381,.662,[sage,navy,wine,teal][(k+i)%4],41);
    for(const s of pair)add(cap,x,b+.19,s*.247,.399,.399,.068,cream,39);
    add(cap,x,b+.19,.338,.134,.134,.021,dark,24);
  }
  for(let i=0;i<6;i++){
    if(i===t.index&&t.index%2)continue;
    const x=-1.059+i*.423,colour=[red,teal,amber,green][(i+k)%4];
    box(x,c,-.026,.349,.335,.541,colour);
    box(x,c+.079,.246,.23,.101,.014,paper,40);
    add(stud,x-.079,c+.358,.142,.103,.055,.105,ink,44);
    for(const s of pair)box(x,c+.331,-.069+.101*s,.058,.108,.051,ink,44);
    box(x,c+.416,-.069,.058,.037,.249,ink,44);
  }
}

function cold(t){
  const {box,add,k}=t;
  const [low,mid,top]=scaffold(t,'#427c88',false,.549);
  // Insulated cold boxes with raised lid seals, recessed handles and dated tabs.
  for(const [i,y] of [low,mid,top].entries()){
    for(const s of pair){
      if(i===2&&s<0&&t.index===1)continue;
      const x=.61*s,c=[blue,teal,navy][(i+k)%3];
      box(x,y,0,1.099,.312,.658,c);
      box(x,y+.294,0,1.099,.047,.674,ink,44);
      box(x,y+.335,0,1.124,.077,.694,'#d6e5df',23);
      for(const v of pair)box(x+.342*v,y+.247,.353,.114,.122,.037,steel,5);
      box(x,y+.129,.34,.29,.091,.046,iron);
      box(x,y+.162,.361,.206,.042,.021,ink,44);
      box(x+.241,y+.412,.119,.408,.013,.262,paper,40);
      box(x+.241,y+.424,.193,.323,.009,.048,red,40);
      for(let j=-2;j<=2;j++)box(x+.241+j*.056,y+.425,.087,.021,.008,.084,navy,40);
    }
  }
  // Temperature readout and illuminated status.
  box(-1.263,1.165,.399,.328,.331,.107,ink,44);
  box(-1.265,1.303,.457,.218,.106,.017,glass,45);
  add(cap,-1.266,1.235,.456,.045,.045,.025,red);
}

function evidence(t){
  const {box,add,k}=t;
  const heights=scaffold(t,'#34444b',false,.581);
  // Sealed document sacks held upright in numbered clear-front bins.
  for(const [i,y] of heights.entries())for(let j=-1;j<=1;j++){
    const x=.864*j,n=(i+j+1+k)%3;
    box(x,y,0,.789,.149,.635,navy);
    box(x,y+.132,.312,.782,.112,.029,glass,43);
    for(const v of pair)box(x+.377*v,y+.117,0,.033,.127,.611,blue);
    if(i===2&&j===0&&t.index===2)continue;
    for(let r=0;r<=n+1;r++){
      const z=-.214+.119*r,h=.283+.057*((r+k)%2);
      box(x+.027*r-.041,y+.149,z,.568,h,.078,r%2?cream:'#d3b48a',40);
      box(x+.027*r-.041,y+.113+h,z,.564,.032,.083,red,39);
      if(r===n+1){
        box(x,y+.259,z+.044,.286,.072,.012,paper,40);
        box(x+.016,y+.278,z+.053,.147,.018,.009,ink,40);
      }
    }
    box(x-.16,y+.018,.327,.261,.089,.029,paper,40);
    add(cap,x+.237,y+.069,.336,.072,.072,.041,gold);
  }
}

function floodArchive(t){
  const {box,add,k}=t;
  const [a,b,c]=scaffold(t,'#67492e',true,.548);
  // Waterproof map tubes and waxed field books with stamped corner bands.
  for(let j=-1;j<=1;j++){
    const x=.842*j;
    box(x,a,0,.767,.329,.671,teal,24);
    box(x,a+.284,0,.792,.078,.692,dark,24);
    for(const s of pair)box(x+.26*s,a+.031,0,.047,.339,.708,gold,5);
    box(x,a+.106,.345,.252,.113,.028,cream,40);
  }
  for(let i=-7;i<=7;i++){
    const x=i*.167,h=.294+.032*((i+9+k)%5),col=[wine,navy,green,wood][(i+k+8)%4];
    box(x,b,0,.148,h,.528,col,24);
    box(x,b+h-.037,.268,.146,.027,.013,gold);
    box(x,b+.078,.269,.084,.118,.018,paper,40);
    box(x,b+.129,.282,.064,.016,.01,ink,40);
  }
  for(const s of pair)for(let j=0;j<3;j++){
    if(j===2&&t.index===1&&s<0)continue;
    const z=j===2?0:(j?1:-1)*.171,x=.633*s,y=c+(j===2?.405:.141);
    add(axle,x,y,z,1.078,.292,.292,j===2?[blue,green,wine][t.index%3]:'#896139',24);
    for(const v of pair)add(axle,x+v*.496,y,z,.049,.302,.302,j===2?steel:gold,5);
  }
}

function parachute({box,rod,add,index}){
  for(const s of pair){
    box(.899*s,0,0,.177,.079,.834,iron);
    box(.899*s,.046,-.111,.071,1.512,.074,steel);
    rod([.899*s,.092,.371],[.899*s,.757,-.111],.042,steel);
  }
  box(0,1.493,-.111,1.892,.084,.101,amber);
  box(0,.196,-.106,1.872,.095,.581,iron);
  // Rolled canopies in padded harnesses hanging from individual hooks.
  for(let j=-1;j<=1;j++){
    const x=j*.565,c=[sage,amber,teal][(j+1+index)%3];
    add(hanger,x,1.419,-.099,.176,.216,.144,steel);
    if(index===1&&j===0)continue;
    add(pillow,x,.85,-.087,.491,.991,.501,c,41);
    add(pillow,x,.743,.131,.437,.422,.16,c,41);
    for(const s of pair){
      rod([x+.116*s,1.304,-.04],[x+.162*s,.978,.151],.042,cream);
      rod([x+.162*s,.978,.151],[x+.148*s,.53,.172],.041,cream);
      box(x+.148*s,.677,.193,.079,.079,.037,steel,5);
    }
    box(x,.88,.177,.41,.063,.055,ink,39);
    box(x,.893,.212,.134,.039,.034,gold);
    box(x,1.061,.139,.178,.077,.035,paper,40);
  }
}

export const quarters={
  'Telescope equipment rack':telescope,'Core sample rack':core,'Seized goods rack':seized,
  'Supply shelves':supplies,'Cold storage shelves':cold,'Evidence shelves':evidence,
  'Flood archive shelving':floodArchive,'Parachute storage rack':parachute,
  'Mine refuge cot':mine,'Pilgrim bed':pilgrim,'Dormitory bunk':dormitory,
  'Planting crew cot':planting,'Aid station stretcher':stretcher,'Apartment bed':apartment,
  'Flat bed':flat,'Loft bed':loft,'Storm shelter cot':storm,
  'Lobby seating':lobby,'Ticket hall bench':terminal,'Chapel pew':chapel,'Waiting room table':waiting
};
