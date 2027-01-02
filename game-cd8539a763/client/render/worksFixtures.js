// Coordinates are relative to the centre of the existing floor slot. Keep
// the working end of each tool visible above the front rail at raid zoom.
import {THREE as T} from './surface.js';
const pair=[-1,1],coal='#1a242c',iron='#364750',steel='#aebbb8',ivory='#f7edd0',
  red='#bb3e24',blue='#305681',gold='#efa932',teal='#28686a',mint='#95dfae',
  oak='#9a5c30',birch='#d49b5a',walnut='#553326',linen='#d3c5a9';
const can=new T.CylinderGeometry(.5,.5,1,10);
const face=can.clone().rotateX(Math.PI/2),shaft=can.clone().rotateZ(Math.PI/2);
const coil=new T.TorusGeometry(.424,.076,5,14);
const cushion=new T.SphereGeometry(.5,12,7);

function bench({box},paint,top){
  for(const s of pair){
    for(const t of pair)box(1.18*s,0,.63*t,.143,.94,.138,paint);
    box(s*1.18,.152,0,.168,.117,1.49,paint);
    box(0,.827,s*.657,2.61,.136,.122,paint);
  }
  box(0,.173,0,2.37,.092,1.21,walnut,6);
  box(0,.94,0,2.83,.114,1.765,top,top===steel?5:6);
}
function vise({box,add,rod},x,z,c){
  box(x,1.054,z,.48,.09,.39,iron);
  box(x,1.14,z,.38,.17,.34,c);
  for(const s of pair){
    box(x+s*.128,1.274,z,.094,.116,.305,c);
    box(x+s*.128,1.38,z,.101,.048,.33,steel,5);
  }
  add(shaft,x+.239,1.23,z,.218,.088,.088,iron);
  rod([x+.32,1.08,z-.09],[x+.32,1.38,z+.09],.036,steel);
}
function repair(t){
  const {box,rod,add}=t;
  bench(t,teal,steel);
  box(0,1.054,-.727,2.57,.953,.085,iron);
  box(0,1.758,-.673,2.36,.063,.062,steel,5);
  box(0,1.92,-.64,2.62,.12,.3,teal);
  box(0,1.882,-.53,1.97,.04,.07,ivory,45);
  for(let i=0;i<5;i++){
    const x=-.994+i*.243;
    rod([x,1.27+i*.064,-.61],[x,1.77,-.61],.055,steel);
    add(coil,x,1.762,-.61,.188,.188,.39,steel);
  }
  for(let i=0;i<3;i++){
    box(.65,.284+i*.21,0,1.071,.19,1.32,red);
    box(.65,.405+i*.21,.67,.86,.045,.06,steel,5);
  }
  vise(t,-.91,.491,blue);
  box(-.07,1.054,.209,.768,.017,.853,teal,44,-.086);
  // Split gearbox, shaft and inspection lid.
  add(can,-.111,1.154,.23,.49,.166,.49,iron);
  add(can,-.111,1.238,.23,.42,.018,.42,coal);
  add(can,-.111,1.312,.23,.119,.15,.119,steel);
  for(const s of pair){
    add(face,.714,1.377,-.176+s*.179,.678,.678,.047,red);
    box(.714,1.054,-.176+s*.179,.45,.106,.18,coal);
  }
  add(face,.714,1.377,-.176,.548,.329,.36,iron);
  add(face,.714,1.377,.044,.251,.251,.071,steel);
  rod([.714,1.376,.094],[.859,1.508,.094],.054,coal);
  rod([.859,1.508,.094],[.859,1.508,.26],.073,gold);
}
function skis(t){
  const {box,rod,add}=t;
  bench(t,blue,birch);
  for(const s of pair){
    const z=s*.366,paint=s>0?red:blue;
    for(const q of pair){
      box(q*.877,1.054,z,.15,.174,.391,iron);
      box(q*.877,1.213,z,.229,.071,.433,gold);
      box(q*.271,1.33,z,.168,.111,.187,coal);
      box(q*.22,1.406,z,.073,.065,.162,steel,5);
    }
    box(-.104,1.281,z,2.403,.069,.274,paint);
    box(-.27,1.349,z,1.99,.013,.057,ivory,45);
    for(let j=0;j<3;j++)box(-1.137+j*.089,1.35,z,.043,.012,.266,gold);
    for(const q of pair)rod([1.058,1.312,z+q*.058],[1.329,1.49,z+q*.058],.122,paint);
    box(1.335,1.477,z,.068,.073,.235,coal);
  }
  box(-.72,.265,0,.88,.438,1.035,blue);
  box(-.72,.675,0,.94,.104,1.106,coal);
  for(let i=0;i<3;i++)add(can,.026+.351*i,.494,.224,.277,.458,.277,[red,gold,teal][i]);
}
function trail(t){
  const {box,rod,add}=t;
  bench(t,walnut,birch);
  vise(t,.896,.529,red);
  // Chainsaw laid on its side, with a raised wrap handle.
  box(-.499,1.054,.33,.742,.405,.566,'#db6424');
  box(-.499,1.438,.33,.561,.072,.49,coal);
  for(let j=0;j<4;j++)box(-.67+j*.117,1.51,.33,.041,.014,.41,steel,5);
  for(const s of pair){
    box(-1.003,1.157,.33+.121*s,.391,.071,.067,coal);
    rod([-.347,1.28,.33+s*.303],[-.212,1.681,.33+s*.303],.072,coal);
  }
  box(-1.199,1.143,.33,.072,.113,.313,coal);
  rod([-.212,1.681,.027],[-.212,1.681,.633],.079,coal);
  box(.213,1.154,.335,.736,.193,.084,iron);
  box(.213,1.177,.335,.736,.147,.094,steel,5);
  add(face,.564,1.25,.335,.19,.19,.093,steel);
  for(const x of [-1.064,-.648]){
    add(can,x,1.37,-.539,.337,.631,.337,x<-1?red:gold);
    add(can,x,1.728,-.539,.139,.085,.139,coal);
  }
  for(let i=0;i<3;i++){
    const y=1.113+.122*i;
    box(.502,y-.059,-.523,1.525,.118,.502,i===1?oak:birch,6,.034*i);
    add(shaft,.076,.397+i*.205,.417-i*.033,1.943,.19,.19,oak);
  }
}
function plotter(t){
  const {box,add,rod}=t;
  for(const s of pair){
    box(s*1.103,0,0,.229,.136,1.69,iron);
    box(s*1.103,.108,-.201,.19,1.309,.411,teal);
    box(s*1.196,1.146,-.201,.391,.606,1.146,teal);
    box(s*1.196,1.74,-.201,.395,.076,1.16,iron);
    rod([s*1.103,.458,-.132],[s*1.103,.702,.714],.069,steel);
    box(s*.916,1.61,-.186,.106,.084,.461,coal);
  }
  box(0,.667,.378,2.346,.088,.786,iron);
  box(0,1.164,-.233,2.425,.209,.903,iron);
  add(shaft,0,1.544,-.534,2.13,.372,.372,linen);
  add(shaft,0,1.433,.172,2.172,.146,.146,coal);
  box(0,1.322,.31,1.832,.083,.474,ivory,45);
  box(0,.753,.506,1.832,.613,.064,ivory,45);
  box(0,.755,.665,1.832,.041,.293,linen,45);
  rod([-1.07,1.636,-.017],[1.07,1.636,-.017],.109,steel);
  box(-.461,1.393,-.041,.386,.363,.433,blue);
  box(-.461,1.715,-.041,.343,.071,.285,gold);
  for(let i=-2;i<=2;i++)box(i*.373,.786,.54,.013,.548,.011,'#96aeac',45);
  for(let i=0;i<4;i++)box(0,.847+i*.134,.54,1.76,.013,.011,'#96aeac',45);
  for(const s of pair){
    rod([-.746,1.29,.552],[s*.245,.903,.552],.029,teal);
    rod([s*.245,.903,.552],[.742,1.14,.552],.029,teal);
  }
  box(1.2,1.38,.392,.268,.177,.054,coal);
  box(1.2,1.422,.427,.201,.084,.026,mint,45);
}
function rack({box},colour,levels,w=2.82){
  for(const s of pair)for(const q of pair)
    box(s*(w/2-.055),0,q*.343,.085,levels.at(-1),.085,colour);
  for(const h of levels)box(0,h-.069,0,w,.069,.832,colour,colour===oak?6:5);
}
function tools(t){
  const {box,rod,add}=t;
  rack(t,iron,[.19,.758,2.018]);
  box(0,.758,-.312,2.644,1.201,.118,teal);
  for(let j=0;j<4;j++){
    const x=-.986+j*.659;
    box(x,.19,.011,.579,.373,.623,j%2?red:blue);
    box(x,.549,.011,.59,.093,.643,coal);
    box(x,.478,.349,.118,.119,.039,steel,5);
  }
  box(0,1.591,-.187,2.657,.069,.118,steel,5);
  for(let j=0;j<4;j++){
    const x=-1.103+.333*j;
    rod([x,.968+j*.108,.045],[x,1.635,.045],.08,j%2?red:birch);
    box(x,1.598,.045,.31-j*.031,.117,.178,steel,5);
    box(x,1.596,-.124,.078,.057,.241,coal);
  }
  for(let j=0;j<3;j++)add(coil,.708,1.366,-.104+.08*j,.836,.836,.611,j<2?coal:gold,44);
  box(.71,1.706,-.021,.097,.098,.484,steel,5);
  for(let j=0;j<3;j++){
    box(-.98+j*.433,.758,.197,.376,.182,.378,gold);
    box(-.98+j*.433,.925,.197,.295,.029,.283,coal,44);
  }
}
function samples(t){
  const {box,add}=t;
  rack(t,teal,[.185,.777,1.369,1.96]);
  const stone=['#8d6352','#b49a78','#65604e','#969582','#70524b'];
  for(let i=0;i<3;i++){
    const y=.185+i*.592;
    for(const s of pair){
      box(s*.659,y,.018,1.25,.094,.679,birch,6);
      box(s*.659,y+.036,.362,1.24,.143,.075,oak,6);
      box(s*.659,y+.071,.404,.331,.081,.018,ivory,45);
      for(let j=0;j<4;j++){
        const x=s*.659-.432+j*.281;
        add(can,x,y+.2,.087,.248,.212,.248,stone[(j+3*i+s+1)%5]);
        box(x,y+.189,.21,.111,.063,.022,linen,45);
        add(can,x,y+.339,.087,.253,.067,.253,j%2?gold:steel);
      }
    }
  }
}
function weigh(t){
  const {box}=t;
  rack(t,oak,[.193,.834,1.481,2.119]);
  for(let i=0;i<3;i++){
    const y=.193+.647*i;
    for(let j=0;j<3;j++){
      const x=(j-1)*.866;
      if(i===j){
        for(let k=0;k<4;k++){
          const u=x-.303+.2*k;
          box(u,y,.018,.177,.476,.571,[teal,red,walnut,blue][k],44);
          box(u,y+.297,.313,.124,.117,.024,ivory,45);
          box(u,y+.076,.319,.069,.062,.023,coal);
        }
      }else{
        box(x,y,0,.742,.414,.649,linen,44);
        box(x,y+.391,0,.797,.106,.694,birch,6);
        box(x,y+.21,.327,.32,.118,.036,ivory,45);
        box(x,y+.253,.348,.211,.035,.019,coal);
      }
    }
  }
}
function skates(t){
  const {box,rod}=t;
  rack(t,blue,[.171,.787,1.403,2.049],1.92);
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    if(i===1&&j===1)continue;
    const x=.587*i,y=.171+j*.616,colour=(i+j)%2?ivory:coal;
    box(x,y,.141,.464,.042,.039,steel,5);
    for(const s of pair)rod([x+s*.147,y+.036,.141],[x+s*.147,y+.122,.141],.041,steel);
    box(x,y+.107,.141,.469,.056,.26,iron);
    box(x,y+.159,.141,.47,.161,.261,colour,44);
    box(x-.101,y+.27,.141,.273,.208,.259,colour,44);
    box(x-.101,y+.45,.141,.291,.055,.271,j%2?gold:red);
    for(let k=0;k<2;k++)box(x-.057,y+.299+k*.069,.277,.173,.027,.024,colour===coal?ivory:blue);
  }
}
function sleigh({box,add,rod}){
  for(const s of pair){
    box(s*.716,0,0,.167,.129,.808,walnut,6);
    box(s*.716,.111,-.16,.126,1.727,.129,oak,6);
    rod([s*.716,.104,.306],[s*.716,.719,-.16],.091,birch);
    box(0,.419+s*.299,-.171,1.496,.125,.099,oak,6);
  }
  box(0,1.64,-.16,1.912,.167,.199,birch,6);
  for(const s of pair){
    const x=s*.478;
    rod([x,1.728,-.18],[x,1.728,.26],.067,iron);
    for(let j=0;j<2;j++)add(coil,x,1.16,.033+j*.113,.636,1.36,.81,j?walnut:red,44);
    for(let i=0;i<5;i++){
      const a=(i-2)*.532;
      add(cushion,x+.259*Math.sin(a),1.155-.574*Math.cos(a),.214,.132,.132,.132,gold);
    }
    box(x,1.477,.167,.403,.137,.184,walnut,44);
    box(x,1.495,.265,.123,.104,.026,gold);
  }
}
function bed({box,add},suite){
  const trim=suite?walnut:iron,cover=suite?'#963f32':'#416775';
  for(const s of pair){
    for(const q of pair)box(s*.878,0,q*.38,.105,.464,.111,trim);
    box(0,.197,s*.417,1.895,.215,.093,trim);
    box(s*.906,.38,0,.112,s===1?.382:.831,.911,trim);
    for(let i=-2;i<=2;i++)box(s*.914,.739,.167*i,.116,s===1?.048:.442,.129,suite?oak:steel,suite?6:5);
    add(cushion,-.569,.663,s*.191,.513,.213,.412,ivory,44);
  }
  box(0,.382,0,1.728,.231,.846,linen,44);
  box(.225,.59,0,1.261,.116,.901,cover,44);
  box(-.279,.705,0,.208,.069,.927,ivory,44);
  for(const s of pair){
    box(.218,.367,s*.437,1.253,.321,.06,cover,44);
    for(const x of [.392,.619])box(x,.356,s*.441,.056,.363,.063,suite?birch:ivory,44);
    box(s*.896,.733,-.416,.097,s===1?.069:.491,.106,trim);
  }
  for(const x of [.392,.619])box(x,.705,0,.056,.015,.898,suite?birch:ivory,44);
  if(suite){
    box(-.847,.721,0,.063,.417,.742,'#bd7c43',44);
    for(let i=-2;i<=2;i++)add(face,-.812,.983,.129*i,.056,.05,.053,gold);
    add(can,-.907,1.239,0,.109,.081,.109,gold);
  }else{
    add(shaft,.546,.797,0,.394,.179,.179,iron,44);
    box(.557,.718,0,.089,.161,.196,linen,44);
  }
}

function desk({box},paint){
  for(const s of pair){
    box(.829,0,s*.313,.105,.76,.112,paint);
    box(0,.633,s*.326,1.781,.131,.112,paint);
  }
  box(-.595,0,0,.637,.763,.76,paint);
  for(let j=0;j<3;j++){
    box(-.595,.057+.213*j,.394,.558,.188,.067,walnut,6);
    box(-.595,.161+.213*j,.434,.249,.037,.035,steel,5);
  }
  box(0,.748,0,1.932,.095,.891,oak,6);
}
function signal(t,panel){
  const {box,rod,add}=t;
  desk(t,teal);
  if(panel){
    // Passing loop with two diverging switches, route lamps and a lever bank.
    box(0,.843,-.263,1.836,1.004,.303,teal);
    box(0,.979,-.103,1.721,.766,.057,coal);
    for(const y of [1.193,1.532])box(0,y,-.066,1.552,.039,.022,ivory,45);
    for(const s of pair){
      rod([s*.562,1.208,-.054],[s*.184,1.548,-.054],.042,ivory);
      for(const y of [1.212,1.552])add(face,s*.651,y,-.033,.089,.089,.065,(y>1.4)===(s>0)?mint:red,45);
    }
    box(0,.843,.183,1.49,.171,.38,iron);
    for(let i=0;i<6;i++){
      const x=-.602+i*.242,z=i%3?.344:.072;
      rod([x,1,.211],[x,1.252,z],.051,steel);
      add(cushion,x,1.257,z,.141,.097,.106,[red,blue,gold][i%3]);
    }
  }else{
    box(-.463,.843,-.194,.846,.633,.347,iron);
    for(const s of pair){
      const x=-.464+s*.2;
      add(face,x,1.237,.007,.316,.316,.088,coal);
      add(face,x,1.237,.058,.256,.256,.034,ivory,45);
      rod([x,1.237,.079],[x+s*.079,1.313,.079],.022,red);
      box(x,.843,.25,.333,.118,.309,teal);
      add(can,x,.99,.25,.146,.083,.146,s>0?gold:red);
    }
    box(.464,.843,.01,.676,.033,.671,linen,45,-.074);
    for(let i=0;i<5;i++)box(.46,.877,-.146+.093*i,.523,.011,.016,teal,45);
    box(.616,.895,.05,.032,.031,.46,red,42,.267);
  }
}
function mail(t){
  const {box}=t;
  desk(t,oak);
  box(0,.843,-.375,1.799,.854,.073,walnut,6);
  for(let j=0;j<3;j++)box(0,1.082+j*.275,-.213,1.851,.057,.385,birch,6);
  for(let i=-2;i<=2;i++){
    const x=i*.433;
    box(x,.843,-.21,.046,.801,.354,oak,6);
    if(i<2)for(let j=0;j<3;j++){
      const y=.843+j*.28;
      if(j!==i)box(x+.216,y,-.156,.338,.081+.03*((j+i+2)%3),.277,j%2?linen:ivory,45);
      box(x+.216,1.095+j*.275,-.013,.138,.034,.022,j===i?red:ivory,45);
    }
  }
  box(-.507,.843,.203,.573,.191,.303,linen,45,-.062);
  box(-.509,1.034,.203,.042,.013,.34,red);
  box(.209,.843,.213,.506,.019,.273,ivory,45,.154);
  box(.348,.862,.124,.089,.014,.063,blue);
  box(.689,.843,.223,.26,.156,.264,teal);
  box(.689,.999,.223,.308,.112,.313,coal);
}
function watch(t){
  const {box,add,rod}=t;
  desk(t,iron);
  box(-.226,.843,-.227,1.192,.122,.355,iron);
  box(-.226,.96,-.227,.157,.268,.182,steel);
  box(-.226,1.09,-.227,1.21,.697,.177,coal);
  for(const s of pair)for(const q of pair){
    const x=-.226+s*.286,y=1.433+.153*q;
    box(x,y-.135,-.133,.536,.27,.033,'#397475');
    box(x,y+.028,-.11,.499,.037,.016,mint,45);
    rod([x-.115,y-.107,-.104],[x+.039,y+.018,-.104],.028,iron);
    box(x+.132,y-.108,-.103,.126,.129,.02,iron);
  }
  box(-.226,.843,.199,.932,.061,.313,coal);
  for(let i=0;i<3;i++)box(-.226,.905,.097+i*.104,.846,.021,.059,steel,5);
  box(.654,.843,-.119,.41,.522,.57,teal);
  box(.654,1.165,.177,.329,.124,.03,coal);
  add(face,.654,1.007,.203,.174,.174,.107,gold);
  rod([.753,1.349,-.299],[.815,1.812,-.286],.034,iron);
}
export const worksFixtures={
  'Repair bay workbench':repair,'Service tool rack':tools,
  'Signal cabin panel':t=>signal(t,true),'Signal desk':t=>signal(t,false),
  'Skate rental rack':skates,'Ski tuning bench':skis,'Sleigh equipment stand':sleigh,
  'Staff bed':t=>bed(t,false),'Suite bed':t=>bed(t,true),
  'Survey plotter':plotter,'Test sample rack':samples,'Trail repair bench':trail,
  'Undeliverable mail desk':mail,'Watch desk':watch,'Weigh office shelves':weigh
};
