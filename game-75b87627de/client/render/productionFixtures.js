// Floor-batched fixtures, with the axle and the paper feed running across
// the aisle. Dimensions are in local metres, Y up and +Z facing the worker.
import {THREE} from './surface.js';

const sides=[-1,1],iron='#35434b',grease='#20272c',steel='#a5aeab',ochre='#df9c34';
const red='#a33124',enamel='#22596b',paper='#efe6cc',mill='#40726d';
const shaft=new THREE.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2);
const roller=new THREE.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2);
const dial=new THREE.CylinderGeometry(.5,.5,1,10).rotateX(Math.PI/2);

export function serviceRig({box,add,rod,k}){
  // Wheelset inspection stand. Rollers cradle the treads above the pit,
  // two adjustable jaws hold the journals on the end pedestals.
  box(0,0,0,2.91,.17,1.85,iron);
  box(0,.168,0,1.969,.049,1.49,grease,44);
  for(const s of sides){
    box(0,.157,s*.827,2.84,.09,.156,ochre);
    for(let j=-4;j<=4;j++)box(j*.277,.245,s*.827,.098,.008,.149,iron,44,.33);
    const x=s*.745;
    for(const q of sides){
      box(x,.194,.51*q,.506,.197,.319,enamel);
      add(roller,x,.407,q*.51,.433,.228,.228,steel,5);
    }
    add(shaft,x,.995,0,.199,1.335,1.335,grease,5);
    add(shaft,x,.995,0,.222,1.157,1.157,'#625349',5);
    add(shaft,x,.995,0,.158,1.364,1.364,steel,5);
    for(const t of sides){
      const u=x+t*.123;
      for(let j=0;j<8;j++){
        const a=(j+k*.21)*Math.PI/4;
        rod([u,.995,0],[u,.995+.535*Math.sin(a),.535*Math.cos(a)],.068,iron);
      }
    }
    add(shaft,x,.995,0,.377,.413,.413,iron,5);
    add(roller,x-s*.195,.995,0,.058,.299,.299,steel,5);
    const jack=1.213*s;
    box(jack,.168,0,.415,.597,.716,enamel);
    box(jack,.736,0,.445,.128,.768,ochre);
    for(const t of sides){
      box(jack,.861,t*.219,.293,.325,.109,steel,5);
      box(jack,1.172,t*.219,.23,.074,.142,grease,44);
    }
    box(jack,1.129,0,.14,.096,.444,ochre);
    box(jack,.313,.362,.289,.231,.034,grease,44);
    for(let j=-1;j<=1;j++)box(jack,.417+j*.064,.382,.236,.021,.017,steel,5);
  }
  add(shaft,0,.995,0,2.864,.279,.279,steel,5);
  for(const s of sides){
    add(roller,s*.406,.995,0,.073,.331,.331,red);
    add(roller,s*1.433,.995,0,.081,.189,.189,iron,5);
  }
  // Pressure dial and pendant controls on the aisle side.
  box(-1.211,.228,.659,.176,.808,.173,iron);
  box(-1.211,.898,.659,.393,.364,.23,ochre);
  add(dial,-1.211,1.08,.788,.288,.288,.062,grease,44);
  add(dial,-1.211,1.08,.821,.232,.232,.019,paper,40);
  rod([-1.211,1.08,.837],[-1.263+k*.012,1.159,.837],.018,red);
  box(1.213,.228,.664,.366,.42,.293,iron);
  box(1.213,.645,.664,.405,.041,.312,ochre);
  for(const s of sides)box(1.213+s*.082,.681,.664,.121,.063,.139,s===1?red:grease);
}

export function paperFinishingRack({box,add,rod,k}){
  // Bin rails for wrapped reams, next to a dedicated roll-cutting bay.
  for(const x of [-1.412,.231,1.412]){
    for(const s of sides)box(x,0,s*.398,.074,1.716,.076,mill);
    box(x,1.675,0,.097,.084,.883,iron);
  }
  for(const s of sides)rod([-.594+s*.82,.136,-.398],[-.594-s*.82,1.633,-.398],.029,steel);
  for(let shelf=0;shelf<3;shelf++){
    const y=.106+shelf*.499;
    box(-.588,y,0,1.653,.054,.79,steel,5);
    for(let j=0;j<2;j++){
      const x=-.976+j*.769,n=(k+shelf+j)%3;
      const stock=[paper,'#dec396','#bf9361'][n];
      box(x,y+.054,0,.688,.259,.685,stock,40);
      box(x,y+.231,.344,.671,.012,.013,'#aa895c',40);
      box(x-.197,y+.052,0,.049,.27,.701,n===2?red:mill,4);
      box(x+.117,y+.19,.35,.242,.095,.019,paper,40);
      box(x+.121,y+.22,.361,.173,.027,.009,iron,2);
      if(n===0)box(x+.03,y+.314,.022,.603,.032,.619,paper,40,.055);
    }
  }
  box(-.594,1.574,0,1.647,.064,.835,iron);
  for(let j=0;j<3;j++){
    const u=-1.087+j*.491;
    box(u,1.638,0,.443,.067,.639,j===1?'#c48750':paper,40);
    box(u,1.705,0,.442,.011,.079,j===1?mill:red,4);
  }
  // Twin spindles and one loose sheet caught under the guide bar.
  for(const s of sides){
    const y=.885+s*.393;
    add(roller,.814,y,-.062,1.202,.124,.124,iron,5);
    add(shaft,.814,y,-.062,.902,.642,.642,s===1?paper:'#c99960',40);
    for(const t of sides)add(roller,.814+.46*t,y,-.062,.035,.221,.221,ochre,5);
    for(const t of sides)box(.814+.583*t,y-.058,0,.052,.116,.788,mill);
  }
  box(.814,1.027,.254,.876,.305,.022,paper,40);
  add(roller,.814,1.041,.298,1.191,.088,.088,iron,5);
  box(.814,.889,.291,.873,.173,.02,paper,40);
  box(.814,.931,.304,.862,.026,.011,red,2);
}

const post=new THREE.CylinderGeometry(.5,.5,1,10);
const web=new THREE.CylinderGeometry(.5,.5,1,10,1,true,0,Math.PI*.51).rotateZ(Math.PI/2);
const winding=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
  Array.from({length:61},(_,i)=>new THREE.Vector3(.298*Math.sin(i*Math.PI/6),
    .436+i*.88/60,-.079+.298*Math.cos(i*Math.PI/6)))),72,.027,6,false);
const tyre=new THREE.TorusGeometry(.445,.055,5,16);
const ivory='#efe2bf',copper='#be7542',brass='#d7ae65',blue='#415c6b';
const mint='#7bdbb0',black='#131b21',grey='#66767c';

// Face-up controls are as important as the vertical faces in the raid
// camera. Dial pointers and switch positions are stable for each room.
function gauge({add,rod},x,y,z,d,k){
  add(dial,x,y,z,d,d,.064,grease,44);
  add(dial,x,y,z+.033,d*.82,d*.82,.012,ivory,45);
  for(const sign of sides)rod([x+.26*d*sign,y+.148*d,z+.045],[x+.326*d*sign,y+.186*d,z+.045],.014,iron);
  const a=.61+k*.362;
  rod([x,y,z+.042],[x+.334*d*Math.cos(a),y+.334*d*Math.sin(a),z+.042],.016,red);
  add(dial,x,y,z+.042,.034,.034,.014,iron);
}

function conduit({rod},points,r,c){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c);
}

function buttons({add},x,y,z){
  for(const s of sides){
    add(post,x+s*.073,y+.016,z,.107,.038,.107,grease,44);
    add(post,x+s*.073,y+.047,z,.086,.035,.086,s>0?red:mint,45);
  }
}

// The wet end of the line. A pumped headbox feeds the screen, followed by
// a bright wet sheet, the press nip, and a collection roll at the aisle.
export function papermaker(t){
  const {box,add,rod,k}=t;
  box(0,0,0,2.87,.126,1.884,iron);
  for(const s of sides){
    const x=s*1.037;
    box(x,.125,0,.194,.487,1.81,mill);
    box(x,.579,0,.213,.064,1.836,steel,5);
    for(const z of [-.749,.018,.724]){
      box(x,.628,z,.175,.258,.269,mill);
      box(x,.856,z,.186,.054,.243,iron);
    }
    box(x,.133,.906,.241,.286,.059,iron);
    add(dial,x,.286,.948,.135,.135,.032,steel);
    // Open rail above the drainage pan, with two stanchions.
    for(const z of [-.754,.092])rod([s*1.306,.124,z],[s*1.306,1.243,z],.047,ochre);
    rod([s*1.306,1.235,-.773],[s*1.306,1.235,.117],.049,ochre);
  }
  box(0,.132,-.134,1.939,.377,1.432,'#23544e');
  box(0,.511,-.204,1.889,.127,1.31,grease,44);
  box(0,.637,-.257,1.932,.158,1.242,'#547368',4);
  for(let i=-3;i<=3;i++)box(i*.258,.796,-.224,.017,.011,1.028,steel,5);
  box(0,.797,-.166,1.573,.02,.779,'#e2d9b9',40);
  // Duct, covered slurry trough and valve handles on the high side.
  box(0,.789,-.69,2.019,.456,.414,mill);
  box(0,1.224,-.69,2.147,.052,.472,steel,5);
  box(0,1.276,-.69,1.911,.018,.308,'#294e4b',44);
  box(0,.813,-.472,1.718,.078,.072,iron);
  for(const s of sides){
    const x=.826*s;
    add(post,x,1.387,-.684,.094,.227,.094,steel);
    add(post,x,1.496,-.684,.218,.046,.218,red,42);
    add(post,x,1.526,-.684,.071,.027,.071,brass);
    box(x,1.017,-.469,.106,.158,.037,ochre);
  }
  // Press roller above the sheet and the wound bobbin beneath the lip.
  add(shaft,0,1.016,.063,1.926,.398,.398,steel,5);
  add(roller,0,1.016,.063,2.374,.136,.136,grease,44);
  for(const s of sides){
    const x=s*1.035;
    box(x,.86,.063,.153,.339,.223,iron);
    box(x,1.19,.063,.213,.068,.273,ochre);
    add(roller,s*1.121,1.016,.063,.089,.239,.239,steel);
    add(roller,s*.918,1.016,.063,.041,.405,.405,grease,44);
  }
  add(roller,0,.734,.315,2.139,.17,.17,iron);
  box(0,.774,.268,1.573,.04,.194,paper,40);
  box(0,.528,.372,1.573,.265,.025,paper,40);
  add(web,0,.734,.315,1.577,.184,.184,paper,40);
  add(roller,0,.512,.633,2.392,.135,.135,iron);
  add(shaft,0,.512,.633,1.581,.533,.533,k%3===0?'#e2ce9e':paper,40);
  for(const s of sides){
    add(roller,s*.815,.512,.633,.071,.245,.245,brass);
    add(roller,s*1.127,.512,.633,.067,.247,.247,ochre);
  }
  box(0,.175,.916,1.898,.09,.062,mill);
  // Pump with return line, inspection gauge and a sealed motor.
  add(dial,-1.281,.417,.394,.323,.323,.512,blue);
  for(const z of [.229,.317,.405,.493])add(dial,-1.281,.417,z,.344,.344,.026,steel);
  box(-1.281,.123,.39,.263,.147,.465,iron);
  conduit(t,[[-1.281,.416,.158],[-1.281,.416,-.472],[-1.281,1.034,-.689],[-.998,1.034,-.689]],.095,copper);
  box(1.261,.124,.534,.298,.766,.378,mill);
  box(1.255,.89,.561,.408,.114,.409,ochre);
  box(1.255,1.004,.459,.363,.339,.174,iron);
  gauge(t,1.255,1.177,.558,.261,k);
  buttons(t,1.255,1.004,.678);
}

// Calender stand on the upper floor. The sheet passes from the back
// over the high guide, down through the nip and onto the delivery table.
export function paperRollers(t){
  const {box,add,rod,k}=t;
  box(0,0,0,2.88,.143,1.824,iron);
  for(const s of sides){
    const x=s*1.021;
    box(x,.14,0,.395,.157,1.766,mill);
    for(const z of [-.547,.277]){
      box(x,.281,z,.224,1.214,.216,mill);
      box(x,.298,z,.308,.145,.283,grey);
      box(x,.421,z+.113,.096,.974,.023,steel,5);
    }
    box(x,1.443,-.129,.32,.121,1.107,ochre);
    add(post,x,1.609,-.136,.154,.122,.154,steel);
    add(post,x,1.66,-.136,.239,.043,.239,iron);
    for(const y of [.479,.895,1.311]){
      box(x,y-.128,-.134,.257,.26,.613,iron);
      add(roller,s*1.162,y,-.134,.106,.236,.236,steel);
      add(roller,s*1.226,y,-.134,.052,.137,.137,grease,44);
      add(roller,s*1.261,y,-.134,.033,.081,.081,brass);
    }
  }
  for(const [j,c] of [steel,grey,steel].entries()){
    const y=.479+j*.416;
    add(shaft,0,y,-.134,1.864,.414,.414,c,5);
    for(const s of sides)add(roller,s*.901,y,-.134,.057,.421,.421,grease,44);
  }
  add(roller,0,1.419,-.548,2.313,.146,.146,iron);
  box(0,1.503,-.348,1.57,.022,.436,paper,40);
  add(web,0,1.311,-.134,1.57,.428,.428,paper,40);
  box(0,.676,.177,1.57,.021,.649,paper,40);
  for(const s of sides){
    box(s*.922,.137,.671,.118,.458,.296,mill);
    box(s*1.039,.224,.759,.246,.278,.163,iron);
    box(s*1.047,.508,.727,.232,.072,.23,ochre);
  }
  box(0,.566,.666,2.132,.105,.523,steel,5);
  box(0,.671,.688,1.576,.025,.481,paper,40);
  box(0,.488,.923,1.576,.185,.023,paper,40);
  for(let j=0;j<3;j++)box(.503,.632-j*.046,.939,.427-j*.067,.016,.008,j===1?red:iron,40);
  // Operator's bar and a spoked adjuster on the right cheek.
  box(0,1.049,.345,2.222,.086,.093,ochre);
  for(let j=-3;j<=3;j++)box(.26*j,1.134,.344,.09,.007,.076,grease,44,-.34);
  add(tyre,1.018,.914,.533,.454,.454,.592,red,42);
  add(dial,1.018,.914,.444,.12,.12,.252,steel);
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3+k*.2;
    rod([1.018,.914,.533],[1.018+.203*Math.cos(a),.914+.203*Math.sin(a),.533],.032,red);
  }
  box(-1.048,.58,.67,.27,.358,.134,mill);
  box(-1.048,.938,.663,.386,.115,.277,ochre);
  buttons(t,-1.048,1.053,.668);
  box(-1.022,1.112,.419,.313,.111,.062,black);
  for(const j of [-1,0,1])box(-1.022+j*.086,1.144,.454,.062,.047,.025,[mint,ochre,red][j+1],45);
}

// Broadcast gallery. A tuning coil sits between two vented amplifier
// cabinets. Coaxial feed-throughs come over the porcelain insulators.
export function transmitter(t){
  const {box,add,rod,k}=t;
  box(0,0,0,2.828,.136,1.647,iron);
  box(0,.134,0,2.749,.14,1.552,blue);
  box(0,.274,-.57,2.636,1.19,.342,grease,44);
  for(let i=-4;i<=4;i++)box(i*.161,.432,-.752,.072,.816,.031,grey,5);
  box(0,.269,-.109,.941,.102,.927,steel);
  // Copper winding, upturned tail and ferrite core.
  add(post,0,.857,-.079,.328,1.036,.328,black,44);
  add(winding,0,0,0,1,1,1,copper);
  rod([0,.436,.219],[0,.436,.101],.052,copper);
  rod([0,1.316,.219],[0,1.467,.219],.052,copper);
  for(const y of [.403,1.36])add(post,0,y,-.079,.432,.077,.432,ivory,13);
  box(0,1.397,-.079,.894,.071,.792,grey);
  for(const s of sides){
    const x=.876*s;
    box(x,.242,0,.907,1.178,1.378,blue);
    box(x,1.418,0,.943,.058,1.438,steel,5);
    box(x,1.476,-.043,.751,.023,.974,grease,44);
    for(let j=-3;j<=3;j++)box(x,1.499,-.043+j*.13,.715,.029,.058,grey,5);
    // Backplane standoffs, copper bus and porcelain rib stack.
    const u=.379*s;
    for(let i=0;i<3;i++)add(post,u,1.49+i*.056,-.202,.163,.038,.163,ivory,13);
    add(post,u,1.552,-.202,.086,.166,.086,copper);
    rod([u,1.63,-.202],[u,1.63,-.571],.044,copper);
    rod([u,1.63,-.571],[u,1.456,-.571],.044,copper);
    box(x,.319,.701,.793,1.017,.048,iron);
    box(x,.879,.73,.726,.383,.034,grey);
    gauge(t,x,1.071,.765,.29,s===1?k:5-k);
    for(const i of sides){
      add(dial,x+.248*i,1.06,.772,.122,.122,.115,grease,44);
      add(dial,x+.248*i,1.06,.834,.081,.081,.021,steel);
      box(x+.341*i,.462,.747,.039,.247,.055,steel,5);
    }
    for(let j=0;j<4;j++)box(x,.417+j*.075,.731,.544,.04,.03,black,44);
    box(x,.755,.73,.661,.089,.037,black,44);
    for(let i=0;i<6;i++)box(x-.258+.104*i,.77,.754,.071,.06,.017,i>4?red:i>k?grey:mint,45);
    for(let i=0;i<5;i++)box(1.334*s,.693+.093*i,-.1,.034,.05,.874,grease,44);
  }
  rod([-.379,1.63,-.202],[.379,1.63,-.202],.053,copper);
  // Clear view through a guard that keeps hands away from the coil.
  for(const s of sides)box(s*.341,.273,.595,.053,.85,.051,steel,5);
  box(0,1.063,.595,.768,.067,.069,ochre);
  box(0,.296,.612,.74,.23,.065,iron);
  for(let j=-1;j<=1;j++)add(dial,j*.214,.41,.669,.115,.115,.091,j===1?red:grease);
}

const ball=new THREE.SphereGeometry(.5,8,6);
export function windingControls(t){
  const {box,add,rod,k}=t;
  const oxide='#8e3c28';
  // Twin pedestals and a treadle between them.
  for(const s of sides){
    const x=.711*s;
    box(x,0,0,.39,.083,.892,iron);
    box(x,.077,-.053,.311,.701,.685,oxide);
    box(x,.142,.291,.236,.514,.034,iron);
    for(let j=0;j<4;j++)box(x,.212+j*.072,.311,.165,.039,.017,black,44);
    box(x,.544,.329,.156,.034,.054,steel,5);
    box(.176*s,0,.188,.242,.033,.338,iron);
    box(.176*s,.033,.181,.164,.069,.218,black,44);
    for(let i=-1;i<=1;i++)box(.176*s,.102,.184+i*.057,.145,.015,.016,steel,5);
  }
  box(0,.266,-.33,1.423,.459,.113,iron);
  box(0,.708,0,1.904,.138,.879,oxide);
  box(0,.846,.021,1.884,.051,.813,grey,5);
  box(0,.894,-.244,1.799,.562,.359,oxide);
  box(0,1.445,-.218,1.857,.052,.446,iron);
  // Two face gauges flank an analogue cage-position repeater.
  for(const s of sides){
    const x=.569*s;
    box(x,.99,-.044,.557,.384,.046,grease,44);
    gauge(t,x,1.184,-.001,.334,s>0?k:4-k*.67);
    box(x,1.494,-.207,.428,.028,.271,grease,44);
    for(let j=-2;j<=2;j++)box(x,1.522,-.208+j*.053,.399,.012,.026,steel,5);
    // Enclosed detent slots and raked handles, one brake and one drive.
    box(x,.897,.219,.362,.079,.322,iron);
    box(x,.976,.204,.078,.02,.264,black,44);
    for(let j=-2;j<=2;j++)box(x+.096,.976,.207+j*.055,j===0?.083:.047,.014,.019,ivory,45);
    const z=.222+s*(.046+k*.008);
    rod([x,.979,.2],[x,1.22,z],.038,steel);
    add(ball,x,1.235,z,.118,.114,.118,s>0?red:black,44);
    add(dial,s*.821,.774,.447,.102,.102,.044,ochre);
  }
  box(0,.948,-.042,.478,.44,.051,black,44);
  for(let i=-2;i<=2;i++)box(.019,1.15+i*.068,-.012,.19,.012,.013,ivory,45);
  for(const s of sides){
    box(.147*s,.989,-.009,.033,.351,.019,steel,5);
    box(.147*s,1.12+s*(k-2.5)*.054,.009,.084,.093,.021,s===1?ochre:mint,45);
    for(let i=0;i<3;i++)add(post,s*.091,.924,.077+.1*i,.089,.056,.089,[mint,ochre,red][i],45);
  }
  box(0,1.494,-.198,.383,.068,.173,black,44);
  for(const s of sides)box(s*.087,1.558,-.198,.147,.02,.143,s<0?red:mint,45);
}
