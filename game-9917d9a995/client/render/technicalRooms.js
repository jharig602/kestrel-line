// Station tools are in local metres. The trade renderer batches these into
// the existing furniture mesh, including their material tags and shadow.
import {THREE as T} from './surface.js';
const pair=[-1,1],iron='#39484c',ink='#172428',alloy='#a2afaa',brass='#c89446',
  teal='#21606a',green='#376353',navy='#344f76',sky='#81cee1',mint='#83e0a3',
  paper='#eee2c5',ochre='#e5a438',red='#b53b2a',amber='#ffd574',oak='#915530',
  pine='#c49158',walnut='#593929',rust='#91442b';
const post=new T.CylinderGeometry(.5,.5,1,12);
const face=post.clone().rotateX(Math.PI/2),roller=post.clone().rotateZ(Math.PI/2);
const rim=new T.TorusGeometry(.46,.04,5,16);
const hoop=rim.clone().rotateX(Math.PI/2);
const cap=new T.SphereGeometry(.5,8,5);

function dial({add,rod,k},x,y,z,d){
  add(face,x,y,z,d,d,.077,ink,44);
  add(face,x,y,z+.042,d*.83,d*.83,.029,paper,45);
  const a=.426+(k+Math.round(7*Math.abs(x)))%6*.431;
  rod([x,y,z+.06],[x+.34*d*Math.cos(a),y+.34*d*Math.sin(a),z+.06],.016,red);
  add(face,x,y,z+.071,.033,.033,.012,iron);
}
function handwheel({rod,add},x,y,z,d,c){
  add(rim,x,y,z,d,d,d,c,42);
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3;
    rod([x,y,z],[x+.46*d*Math.cos(a),y+.46*d*Math.sin(a),z],.036,c);
  }
  add(face,x,y,z,.112,.112,.152,alloy);
}
function indicators({box,k},x,y,z,n,gap){
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*gap;
    box(u,y,z,gap*.75,.082,.032,ink,44);
    box(u,y+.011,z+.022,gap*.57,.06,.019,[mint,amber,red,teal][(i+k)%4],45);
  }
}
function cable({rod},c,pts,d=.025){
  for(let j=1;j<pts.length;j++)rod(pts[j-1],pts[j],d,c);
}
function consoleBase({box},c){
  for(const s of pair){
    box(s*.734,0,0,.378,.077,.846,ink,44);
    box(s*.734,.072,-.027,.302,.598,.711,c);
    for(let i=0;i<4;i++)box(s*.734,.175+i*.069,.339,.195,.036,.028,ink,44);
  }
  box(0,.171,-.262,1.266,.479,.084,iron);
  box(0,.656,0,1.934,.104,.912,c);
  box(0,.737,.428,1.914,.047,.065,ink,44);
}
function keys({box},x,z,w){
  box(x,.758,z,w,.035,.253,ink,44);
  for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)
    box(x+i*w*.185,.793,z+j*.072,w*.151,.022,.061,(i+j)%4?alloy:paper,5);
}
function stick({box,add,rod},x,z,s){
  box(x,.763,z,.226,.059,.242,iron);
  add(post,x,.858,z,.153,.091,.153,ink,44);
  rod([x,.886,z],[x+s*.048,1.116,z+.056],.051,alloy);
  add(cap,x+s*.048,1.122,z+.057,.124,.128,.128,red,42);
}

function relay(t){
  const {box,rod,k}=t;
  consoleBase(t,teal);
  // Stacked receivers flank a cathode-ray signal monitor.
  for(const s of pair){
    const x=s*.706;
    box(x,.756,-.165,.467,.84,.498,iron);
    for(let j=0;j<4;j++){
      const h=.784+j*.196;
      box(x,h,.097,.407,.166,.06,teal);
      box(x-.044,h+.061,.129,.203,.039,.023,ink,44);
      box(x+.121,h+.053,.129,.043,.059,.031,j===k%4?red:mint,45);
    }
    for(let j=0;j<3;j++)box(x,1.596,-.282+j*.103,.316,.01,.046,ink,44);
  }
  box(0,.771,-.163,.894,.639,.493,ink,44);
  box(0,.863,.094,.793,.441,.03,'#173e35',43);
  for(let j=-2;j<=2;j++)box(j*.141,.87,.114,.009,.424,.009,'#365f54',43);
  const v=i=>[-.361+.045*i,1.077+.141*Math.sin(i*.99+k)*Math.cos(i*.59),.126];
  for(let i=0;i<16;i++)rod(v(i),v(i+1),.018,mint);
  keys(t,0,.247,.738);
  for(const s of pair)box(s*.709,.76,.257,.237,.058,.139,s<0?red:ochre);
}
function sluice(t){
  const {box,add,rod,k}=t;
  consoleBase(t,navy);
  box(0,.76,-.239,1.823,.739,.339,'#356473');
  for(let i=-1;i<=1;i++){
    const x=i*.58;
    dial(t,x-.077,1.242,-.052,.363);
    box(x+.177,.856,-.056,.12,.547,.037,ink,44);
    box(x+.177,.881,-.028,.063,.123+.079*((k+i+3)%5),.017,sky,45);
    box(x-.082,.76,.207,.229,.018,.342,ink,44);
    for(const s of pair)box(x-.082+s*.084,.778,.207,.026,.027,.331,alloy,5);
    const z=.229+.108*Math.sin(i+k);
    rod([x-.082,.782,.173],[x-.082,1.046,z],.041,iron);
    add(roller,x-.082,1.048,z,.212,.074,.074,i?red:ochre,42);
  }
  box(0,1.489,-.189,1.927,.066,.493,iron);
}
function switchgear(t){
  const {box,rod,k}=t;
  box(0,0,0,1.916,.131,.866,ink,44);
  for(let i=-1;i<=1;i++){
    const x=i*.608,c=i?'#536a6a':teal;
    box(x,.125,0,.599,1.545,.8,c);
    box(x,1.367,.406,.442,.209,.059,ink,44);
    indicators(t,x,1.432,.445,3,.112);
    box(x,.668,.401,.37,.561,.067,iron);
    const on=(k+i+3)%4!==0;
    for(const s of pair)rod([x+s*.107,.94,.42],[x+s*.107,on?1.122:.776,.471],.036,alloy);
    box(x,on?1.079:.733,.467,.283,.079,.054,on?red:ochre);
    for(let j=0;j<4;j++)box(x,.224+j*.078,.399,.387,.043,.031,ink,44);
    for(let j=0;j<5;j++)box(x,1.67,-.234+j*.113,.373,.012,.052,iron,44);
    box(x,.536,.406,.205,.086,.023,amber,40);
  }
}
function telephone(t){
  const {box,add}=t;
  consoleBase(t,walnut);
  box(0,.76,-.214,1.806,.801,.373,oak,51);
  box(0,.81,-.018,1.707,.673,.038,ink,44);
  for(let j=0;j<4;j++)for(let i=0;i<10;i++){
    const x=(i-4.5)*.161,y=.894+j*.159;
    box(x,y,.011,.098,.078,.026,j===3?paper:brass,5);
    box(x,y+.014,.029,.061,.049,.016,(i+j)%7===0?mint:ink,45);
  }
  for(const s of pair){
    const x=.484*s;
    cable(t,s<0?red:amber,[[x,1.246,.032],[x,1.18,.172],[x+.084*s,.896,.24],[x+.194*s,.817,.22],[x+.241*s,.948,.032]]);
    for(let j=0;j<4;j++)add(post,x+(j-1.5)*.161,.812,.31,.078,.113,.078,j%2?iron:brass,5);
  }
  // Handset with twin earpieces resting in a cradle across the top rail.
  box(0,1.547,-.214,1.928,.072,.419,pine,51);
  for(const s of pair)add(post,.374*s,1.686,-.22,.186,.156,.186,ink,44);
  box(0,1.735,-.22,.795,.073,.115,ink,44);
  cable(t,ink,[[.402,1.76,-.22],[.823,1.698,-.22],[.954,1.51,-.18],[.942,.799,.108]]);
}
function tracking(t){
  const {box,rod,k}=t;
  consoleBase(t,iron);
  for(const s of pair){
    const x=.452*s;
    box(x,.761,-.213,.891,.692,.41,navy);
    box(x,.833,-.002,.804,.532,.026,ink,44);
    box(x,.876,.017,.716,.447,.017,'#18344a',43);
    const u=x+.124*Math.cos(k+s),y=1.11+.077*Math.sin(k+s);
    box(u,.885,.035,.012,.431,.013,sky,45);
    box(x, y,.035,.696,.012,.013,sky,45);
    for(const a of pair)for(const d of pair){
      box(u+.083*a,y+.081*d,.049,.069,.014,.021,amber,45);
      box(u+.109*a,y+.081*d-(d<0?.0:.051),.049,.013,.061,.022,amber,45);
    }
    stick(t,.734*s,.223,s);
    for(let j=0;j<3;j++)rod([x-.141,.789,.181+j*.068],[x+.129,.789,.181+j*.068],.024,alloy);
  }
  keys(t,0,.228,.454);
}
function radar(t){
  const {box,add,rod,k}=t;
  consoleBase(t,green);
  box(-.183,.76,-.192,1.394,.988,.406,iron);
  add(face,-.184,1.258,.026,.934,.934,.175,ink,44);
  add(face,-.184,1.258,.119,.839,.839,.023,'#183c30',43);
  for(let i=1;i<=3;i++)add(rim,-.184,1.258,.133,.257*i,.257*i,.101,'#60aa81',45);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/4;
    const p=s=>[-.184+.396*Math.cos(a)*s,1.258+.396*Math.sin(a)*s,.14];
    rod(p(-1),p(1),.009,'#4b9070');
  }
  const angle=.65+k*.88;
  rod([-.184,1.258,.155],[-.184+.395*Math.cos(angle),1.258+.395*Math.sin(angle),.155],.023,mint);
  for(let i=0;i<4;i++)box(-.184+.193*Math.cos(i*2+k),1.245+.236*Math.sin(1.29*i+k),.164,.043,.043,.011,amber,45);
  box(.69,.76,-.166,.342,.852,.391,teal);
  for(let j=0;j<3;j++)add(face,.69,.926+j*.241,.054,.155,.155,.113,j===2?brass:alloy);
  for(const s of pair)add(post,.668*s,.8,.266,.189,.103,.189,ink,44);
  keys(t,0,.264,.717);
}
function astronomy(t){
  const {box,add,rod,k}=t;
  consoleBase(t,navy);
  box(-.267,.76,-.201,1.293,.868,.402,ink,44);
  box(-.267,.872,.003,1.159,.681,.031,'#152c4b',43);
  const dot=i=>[-.745+.177*i,1.207+.174*Math.sin(i*1.71+.25*k),.041];
  for(let j=0;j<6;j++){
    if(j)rod(dot(j-1),dot(j),.013,sky);
    add(face,...dot(j),.049,.049,.024,paper,45);
  }
  for(let j=0;j<11;j++)box(-.26+.492*Math.cos(j*13),1.18+.265*Math.sin(j*2),.027,.021,.019,.012,sky,45);
  box(.656,.76,-.193,.467,.605,.389,teal);
  for(let j=0;j<4;j++)box(.656,1.029+j*.068,.008,.356,.032,.014,ink,44);
  indicators(t,.656,.856,.007,3,.109);
  keys(t,-.279,.202,1.043);
  // A stack of numbered glass plates in a paper sleeve.
  for(let j=0;j<3;j++)box(.646,.76+j*.027,.223,.376,.027,.317,j%2?paper:pine,40,.04*j);
  box(.647,.844,.229,.246,.017,.184,navy,43,.085);
}
function pressureLock(t){
  const {box,add,k}=t;
  box(0,0,0,1.877,.123,.796,iron);
  box(0,.109,-.065,1.737,1.381,.622,'#43665e');
  for(const s of pair){
    const x=.474*s;
    dial(t,x,1.174,.281,.421);
    add(face,x,.603,.273,.473,.473,.179,iron);
    handwheel(t,x,.603,.392,.519,s>0?red:ochre);
    for(let j=0;j<4;j++)box(x,1.49,-.271+j*.135,.522,.022,.073,ink,44);
  }
  box(0,.577,.251,.179,.793,.071,ink,44);
  for(let j=0;j<6;j++)box(0,.647+.108*j,.301,.112,.071,.023,j<k+1?mint:teal,45);
}


// Heavy installations share cast runners and bolted bedding plates. Keep
// all service lines above the skid and within three by two occupied cells.
function skid({box},c){
  for(const s of pair){
    box(0,0,s*.718,2.81,.145,.177,ink,44);
    for(const v of pair)box(v*1.21,.102,s*.718,.196,.111,.269,alloy,5);
  }
  box(0,.158,0,2.884,.158,1.807,iron);
  box(0,.312,0,2.776,.051,1.697,c);
}
function gaugeBox(t,x,z,y,c){
  const {box}=t;
  box(x,y,z,.461,.703,.441,c);
  dial(t,x,y+.481,z+.249,.298);
  indicators(t,x,y+.124,z+.243,3,.1);
  for(let i=-1;i<=1;i++)box(x,y+.701,z+.09*i,.31,.014,.044,ink,44);
}
function bearing({add},x,y,z,d){
  add(face,x,y,z,d,d,.132,ink,44);
  add(face,x,y,z+.067,d*.703,d*.703,.077,alloy);
  add(face,x,y,z+.106,d*.357,d*.357,.047,brass);
}
const funnel=new T.CylinderGeometry(.5,.161,1,12);
const rock=new T.DodecahedronGeometry(.5);
function ore({add,k},x,y,z,n,step){
  for(let i=0;i<n;i++){
    const dx=x+(i-(n-1)/2)*step,dz=z+.13*Math.sin(7.5*i+k);
    add(rock,dx,y,dz,.19+.133*Math.cos(i+k)**2,.258,.269,[iron,'#836845','#916351'][i%3],34);
  }
}
function crusher(t){
  const {box,add,rod}=t;
  skid(t,rust);
  // Split feed throat and corrugated jaws on a cast iron bed.
  box(-.268,.36,0,1.856,.683,1.444,rust);
  box(-.268,1.038,0,1.864,.198,1.047,ink,44);
  for(const s of pair){
    const x=-.268+.431*s;
    add(face,x,1.066,0,.597,.597,1.269,iron);
    for(let j=0;j<5;j++)add(face,x,1.066,-.468+j*.232,.673,.673,.076,alloy);
    box(-.268,.948,s*.625,1.926,.836,.161,rust);
    box(-.268,1.745,s*.625,2.012,.084,.209,ochre);
    box(x,.473,.757,.574,.709,.104,iron);
    bearing(t,x,.998,.811,.598);
    for(const e of pair)rod([x+e*.176,.484,.841],[x+e*.176,.785,.841],.043,alloy);
    box(-.268+s*.898,1.041,0,.161,.743,1.296,rust);
  }
  ore(t,-.271,1.43,0,5,.29);
  add(post,1.026,.883,-.285,.571,1.036,.571,iron);
  for(let i=0;i<5;i++)add(post,1.026,.804+i*.114,-.285,.631,.041,.631,teal);
  gaugeBox(t,1.009,.395,.363,ochre);
  box(-.268,.39,.839,1.807,.128,.076,ochre);
}
function printing(t){
  const {box,add,rod,k}=t;
  skid(t,teal);
  box(0,.363,-.103,2.551,.457,1.334,teal);
  // The ink ribbon crosses two metal drums before meeting the stock.
  for(const s of pair){
    box(1.093*s,.777,-.151,.216,.821,1.103,teal);
    box(1.093*s,1.589,-.208,.249,.089,1.073,iron);
    rod([s*.965,.677,.38],[s*.965,.973,.822],.077,alloy);
  }
  add(roller,0,1.159,-.181,2.254,.584,.584,paper,40);
  add(roller,0,1.491,-.487,2.244,.263,.263,ink,44);
  add(roller,0,1.448,.224,2.244,.205,.205,iron);
  for(const s of pair)add(roller,.771*s,1.448,.224,.11,.219,.219,brass);
  box(0,.931,.541,2.113,.074,.675,iron);
  box(0,1,.532,1.721,.028,.645,paper,40);
  for(const s of pair)for(let j=0;j<5;j++)
    box(.406*s,1.028,.278+j*.102,j===(k%5)?.434:.673,.009,j?.041:.069,ink,40);
  box(0,.503,.598,1.633,.083,.322,alloy);
  for(let j=0;j<5;j++)box(0,.587+j*.033,.554,1.498,.031,.395,paper,40);
  handwheel(t,-1.112,1.242,.472,.469,red);
  indicators(t,1.111,1.129,.429,3,.091);
}
function baler(t){
  const {box,add,rod}=t;
  skid(t,green);
  box(-.355,.361,-.376,1.821,.93,.741,green);
  box(-.355,.372,.367,1.917,.095,.79,alloy);
  // Bound cloth leaves the platen in uneven layers with paired wire ties.
  for(let i=0;i<5;i++)box(-.355,.464+.116*i,.341,1.407+.058*(i%3),.122,.724,[navy,pine,'#ae8564',paper,red][i],41,.012*(i-2));
  for(const s of pair){
    box(-.355+s*.407,.46,.351,.069,.615,.781,ink,39);
    box(-.355+s*.407,.677,.75,.097,.104,.035,brass);
    box(-.355+s*.868,.358,.12,.143,1.228,.992,green);
    rod([-.355+.462*s,1.143,.169],[-.355+.462*s,1.592,.169],.108,alloy);
  }
  box(-.355,1.097,.214,1.559,.156,.878,ochre);
  box(-.355,1.524,.034,2.018,.184,1.271,green);
  for(let i=0;i<7;i++)box(-1.047+i*.232,1.579,.674,.095,.079,.016,amber,45);
  add(post,-.355,1.721,.107,.336,.15,.336,alloy);
  gaugeBox(t,.98,.366,.363,green);
  add(post,.975,.823,-.322,.551,.925,.551,iron);
  cable(t,ink,[[.977,1.24,-.286],[.962,1.658,-.244],[.53,1.676,-.222]],.068);
}
function sump(t){
  const {box,add,rod}=t;
  skid(t,navy);
  // Vertical impeller, open service cage and flanged outlet manifold.
  add(post,-.631,.58,0,1.239,.481,1.239,teal);
  add(post,-.631,.828,0,1.29,.132,1.29,alloy);
  add(post,-.631,1.264,0,.753,.846,.753,navy);
  for(let j=0;j<5;j++)add(post,-.631,.997+j*.14,0,.845,.047,.845,iron);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    add(post,-.631+.514*Math.cos(a),1.292,.514*Math.sin(a),.067,.92,.067,brass);
  }
  add(post,-.631,1.722,0,1.169,.087,1.169,iron);
  for(let j=-2;j<=2;j++)box(-.631,1.764,.153*j,.922-.052*j*j,.018,.069,ink,44);
  add(roller,.431,.597,0,1.733,.361,.361,teal);
  add(post,1.037,1.067,0,.444,1.217,.444,teal);
  for(const h of [.829,1.634]){
    add(post,1.037,h,0,.606,.11,.606,alloy);
    add(post,1.037,h+.059,0,.368,.028,.368,ink,44);
  }
  handwheel(t,1.035,1.233,.346,.57,red);
  rod([1.035,1.233,.179],[1.035,1.233,.329],.086,brass);
  gaugeBox(t,.345,.513,.363,ink);
}
function sorter(t){
  const {box,rod,add,k}=t;
  skid(t,ochre);
  for(const s of pair){
    box(s*1.227,.353,0,.16,.872,1.343,iron);
    box(0,.935,s*.571,2.622,.255,.116,ochre);
  }
  // Driven rollers feed a sensor bridge and three sorted output chutes.
  for(let j=-5;j<=5;j++){
    add(face,j*.212,1.135,0,.173,.173,1.166,alloy);
    add(face,j*.212,1.134,.63,.093,.093,.033,ink,44);
  }
  for(const s of pair)box(.321,.806,s*.542,.179,.921,.165,navy);
  box(.321,1.582,0,.438,.193,1.298,navy);
  box(.321,1.531,0,.368,.065,.927,sky,45);
  indicators(t,.321,1.634,.664,3,.112);
  for(let j=-1;j<=1;j++){
    const x=.709*j;
    box(x,.384,.236,.641,.33,.813,ink,44);
    box(x,.411,.637,.623,.217,.093,[teal,rust,ochre][j+1]);
    for(const s of pair)rod([x+s*.246,.687,.649],[x+s*.246,.998,.245],.057,alloy);
  }
  ore(t,-.606,1.319,.123,3,.284);
  add(rock,.836,1.327,-.083,.277,.26,.261,k%2?rust:iron,34);
}
function powder(t){
  const {box,add,rod}=t;
  skid(t,iron);
  for(const s of pair){
    const x=s*.687;
    for(const u of pair)box(x+u*.478,.353,-.231,.105,1.102,.16,alloy);
    add(post,x,1.431,-.122,.947,.497,.947,s<0?rust:teal);
    add(funnel,x,.986,-.122,.947,.418,.947,alloy);
    add(post,x,1.687,-.122,1.014,.064,1.014,iron);
    add(post,x,1.742,-.122,.439,.066,.439,brass);
    add(post,x,.746,-.121,.234,.284,.234,iron);
    add(post,x,.506,-.121,.581,.292,.581,paper,40);
    box(x,1.316,.335,.439,.213,.046,paper,40);
    box(x,1.371,.362,.234,.089,.011,s<0?red:navy,40);
  }
  box(0,.353,.573,2.433,.44,.298,iron);
  for(let j=-1;j<=1;j++)dial(t,.741*j,.576,.726,.319);
  for(const x of [-1.103,1.103])rod([x,.756,.677],[x,1.283,.336],.043,ochre);
}

function charging(t){
  const {box,add,k}=t;
  skid(t,navy);
  box(0,.351,-.529,2.592,1.239,.536,navy);
  box(0,1.547,-.483,2.666,.096,.729,iron);
  // Three independently fused banks and paired jump leads.
  for(let i=-1;i<=1;i++){
    const x=i*.838;
    box(x,.634,-.238,.762,.851,.087,iron);
    dial(t,x,1.224,-.188,.398);
    for(let j=0;j<5;j++)box(x-.221+j*.11,.893,-.173,.071,.085,.039,j<=(k+i+3)%5?mint:ink,45);
    box(x,.363,.368,.727,.427,.631,ink,44);
    box(x,.778,.368,.776,.073,.66,navy);
    box(x,.459,.69,.497,.212,.017,paper,40);
    box(x,.565,.704,.423,.078,.014,i===0?teal:red);
    for(const s of pair){
      const u=x+.221*s,c=s>0?red:ink;
      add(post,u,.877,.383,.094,.111,.094,brass);
      add(post,u,.926,.383,.146,.056,.146,c,42);
      cable(t,c,[[u,.927,.383],[u+.051*s,1.025,.291],[u+.059*s,1.146,.104],[u+.084*s,1.128,-.217]],.041);
    }
    for(let j=-2;j<=2;j++)box(x+.121*j,1.642,-.477,.071,.018,.427,ink,44);
  }
}
function press(t){
  const {box,add,rod}=t;
  skid(t,teal);
  for(const s of pair){
    box(1.08*s,.355,-.044,.313,1.614,1.023,teal);
    box(1.08*s,.491,.466,.234,1.241,.044,iron);
    add(post,.751*s,1.092,0,.133,1.513,.133,alloy);
    for(const h of [.625,1.293,1.766])add(post,.751*s,h,0,.212,.102,.212,brass);
  }
  box(0,.464,0,1.992,.184,1.273,alloy);
  box(0,1.751,-.043,2.723,.227,1.174,teal);
  add(post,0,1.945,0,.661,.271,.661,ink,44);
  add(post,0,1.547,0,.424,.481,.424,alloy);
  box(0,1.163,0,1.812,.195,.962,iron);
  box(0,1.171,.485,1.792,.153,.036,ochre);
  for(let j=-4;j<=4;j++)box(.194*j,1.173,.514,.088,.148,.024,ink,44);
  // A round, unpressed wheel blank with removable spacers.
  add(post,0,.687,0,.873,.083,.873,iron);
  add(hoop,0,.754,0,.679,.711,.679,brass);
  add(post,0,.757,0,.207,.157,.207,alloy);
  dial(t,-1.089,1.498,.518,.361);
  rod([1.083,.791,.487],[1.087,1.143,.795],.044,alloy);
  add(cap,1.087,1.143,.795,.143,.148,.143,red,42);
}
function netWinder(t){
  const {box,add,rod,k}=t;
  skid(t,teal);
  // Pinch bar at the front and two outboard bearing caps hold a
  // slatted drum. Contrasting crossed lashings read as a net from above.
  for(const s of pair){
    const x=1.118*s;
    box(x,.359,-.182,.201,.938,1.056,teal);
    add(roller,x,1.168,-.18,.263,.974,.974,teal,42);
    add(roller,x+s*.112,1.168,-.18,.201,.269,.269,brass);
    add(roller,.96*s,1.168,-.18,.081,1.285,1.285,iron);
    rod([x,.374,.507],[x,.928,.621],.084,alloy);
  }
  add(roller,0,1.168,-.18,1.847,1.064,1.064,k%2?green:'#82704c',39);
  for(let j=-4;j<=4;j++){
    const x=.178*j;
    for(const s of pair){
      const path=[];
      for(let i=0;i<=10;i++){
        const a=i*.314;
        path.push([x+s*.181*(i/5-1),1.168+.537*Math.cos(a),-.18+.537*Math.sin(a)]);
      }
      cable(t,s<0?paper:pine,path,.021);
    }
  }
  add(roller,0,.916,.621,2.312,.126,.126,alloy);
  for(let j=-3;j<=3;j++)add(roller,j*.277,.916,.621,.092,.176,.176,ochre);
}
function workbench({box},c){
  for(const s of pair){
    const x=.995*s;
    box(x,0,0,.589,.102,1.623,ink,44);
    box(x,.097,0,.536,.693,1.478,c);
    for(let j=0;j<3;j++){
      box(x,.133+j*.202,.747,.483,.181,.058,iron);
      box(x,.228+j*.202,.792,.272,.032,.042,alloy,5);
    }
  }
  box(0,.768,0,2.851,.128,1.756,oak,51);
  box(0,.833,.867,2.847,.084,.052,pine,51);
  box(0,.257,-.433,1.527,.366,.105,iron);
}
function fabrication(t){
  const {box,add,rod,k}=t;
  workbench(t,navy);
  // Backboard with hanging spanners, sockets, and captive tool clips.
  box(0,.88,-.769,2.647,.886,.086,navy);
  for(let j=0;j<5;j++){
    const x=-1.067+j*.263;
    add(rim,x,1.594,-.682,.141,.141,.23,alloy);
    box(x,1.151+.041*j,-.69,.067,.38-.041*j,.04,alloy,5);
    box(x,1.407,-.664,.094,.061,.021,brass);
  }
  for(let j=0;j<4;j++)box(.762,1.047+j*.154,-.686,.919,.086,.124,j%2?ink:teal);
  // Vice and vertical drill column on opposite ends of the bench.
  box(-.738,.899,.277,.893,.103,.656,iron);
  for(const s of pair){
    box(-.72+.184*s,.994,.326,.181,.226,.466,teal);
    box(-.72+.184*s,1.21,.326,.149,.063,.484,alloy,5);
  }
  add(roller,-.988,1.074,.359,.649,.089,.089,alloy);
  rod([-1.283,.935,.241],[-1.283,1.218,.481],.038,brass);
  box(.711,.895,.087,.866,.082,.859,iron);
  add(post,.937,1.346,-.193,.112,.775,.112,alloy);
  box(.79,1.557,-.021,.588,.257,.646,teal);
  add(post,.698,1.481,.163,.168,.179,.168,ink,44);
  add(post,.698,1.264,.163,.039,.269,.039,alloy);
  for(let j=0;j<4;j++)add(post,-.393+.14*j,.946,-.418,.109,.107+j*.04,.109,j===k%4?brass:alloy);
  box(.046,.897,.168,.402,.036,.612,paper,40,-.09);
}
function snowcat(t){
  const {box,add,rod}=t;
  workbench(t,ochre);
  // A section of rubber track, grouser plates and a loose idler pair.
  box(-.442,.896,.344,1.859,.144,.78,ink,44);
  for(let j=-4;j<=4;j++){
    const x=-.442+j*.201;
    box(x,1.029,.344,.117,.077,.824,alloy,5);
    for(const s of pair)add(post,x,1.116,.343+s*.268,.066,.036,.066,brass);
  }
  for(const s of pair){
    const x=-.684+.387*s;
    add(face,x,1.229,-.379,.674,.674,.313,ink,44);
    bearing(t,x,1.229,-.192,.427);
  }
  box(.974,.887,-.396,.642,.784,.686,red);
  for(let i=0;i<4;i++){
    box(.974,.923+i*.172,-.042,.555,.146,.037,'#86382b');
    box(.974,1.01+i*.172,-.013,.394,.024,.029,alloy);
  }
  box(.976,1.674,-.384,.183,.076,.418,ink,44);
  box(.918,.898,.372,.426,.151,.491,iron);
  add(post,.918,1.184,.372,.259,.296,.259,teal);
  add(post,.918,1.384,.372,.104,.171,.104,alloy);
  add(post,.918,1.486,.372,.221,.058,.221,iron);
  rod([.954,1.073,.437],[1.322,1.251,.653],.054,red);
}
function drainage(t){
  const {box,add,rod}=t;
  skid(t,teal);
  // Two volute housings discharge into a common pipe at the rear.
  for(const s of pair){
    const x=.637*s;
    box(x,.353,.089,.816,.209,1.269,iron);
    add(face,x,.947,.005,.843,.843,1.132,teal,42);
    for(let j=0;j<5;j++)add(face,x,.947,-.481+j*.116,.901,.901,.054,iron);
    add(face,x,.947,.398,1.056,1.056,.303,navy,42);
    add(face,x,.947,.577,.833,.833,.107,alloy);
    bearing(t,x,.947,.674,.574);
    add(post,x,1.392,-.254,.244,.679,.244,teal,42);
    add(post,x,1.481,-.254,.348,.088,.348,brass);
    handwheel(t,x,1.484,-.045,.336,red);
  }
  add(roller,0,1.721,-.254,2.524,.251,.251,teal,42);
  for(const s of pair)add(roller,s*1.237,1.721,-.254,.119,.369,.369,alloy);
  box(0,.359,.494,.204,.821,.184,iron);
  dial(t,0,1.088,.597,.282);
  rod([0,1.114,.503],[0,1.709,-.223],.06,alloy);
}
function lathe(t){
  const {box,add,rod}=t;
  skid(t,green);
  box(0,.353,-.155,2.693,.524,1.147,green);
  for(const s of pair)box(0,.879,-.129+.404*s,2.647,.083,.07,alloy);
  box(-.979,.884,-.123,.656,.831,1.136,green);
  for(let i=0;i<5;i++)box(-.976,1.712,-.449+i*.152,.407,.011,.086,ink,44);
  handwheel(t,-.981,1.241,.51,.439,iron);
  indicators(t,-.966,1.517,.464,3,.118);
  add(roller,-.542,1.313,-.104,.264,.582,.582,iron);
  add(roller,-.409,1.313,-.104,.094,.494,.494,alloy);
  add(roller,.231,1.313,-.104,1.323,.205,.205,brass);
  add(roller,.693,1.313,-.104,.238,.237,.237,alloy);
  box(1.008,.963,-.105,.393,.604,.672,green);
  add(roller,1.253,1.313,-.104,.268,.091,.091,alloy);
  box(.009,.489,.463,.573,.668,.529,teal);
  box(.009,1.162,.312,.29,.201,.478,iron);
  handwheel(t,.009,.828,.787,.362,alloy);
  rod([.041,1.373,.482],[.159,1.516,.563],.037,alloy);
  add(cap,.158,1.514,.563,.113,.113,.113,red);
  for(const x of [-.727,.734])for(let j=-1;j<=1;j++)box(x+.126*j,.547,.421,.051,.233,.027,ink,44);
}

export const technicalRooms={
 'Relay console':relay,'Sluice controls':sluice,'Switchgear panel':switchgear,
 'Telephone switchboard':telephone,'Tracking controls':tracking,'Tracking radar':radar,
 'Astronomy terminal':astronomy,'Pressure lock controls':pressureLock,
 'Ore crusher':crusher,'Printing press':printing,'Rag baler':baler,
 'Mine sump pump':sump,'Ore sorting machine':sorter,'Powder handling station':powder,
 'Charging unit':charging,'Hydraulic press':press,'Net winding machine':netWinder,
 'Parts fabrication bench':fabrication,'Snowcat repair bench':snowcat,
 'Tunnel drainage pump':drainage,'Workshop machine':lathe
};
