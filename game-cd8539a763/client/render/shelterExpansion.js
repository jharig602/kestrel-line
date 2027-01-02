// Higher Bivouac stages. Draw the original kit with originalLevels(levels),
// then call expansion(tools, levels) with the real orders in the same batch.
// The clamp keeps level-II targets, the III cable rig, double clothes rails
// and the corner's holdall intact when their owners move past those levels.
import {targetPoint} from '../../shared/camp.js';
import {offset} from './shelterPlan.js';
const sides=[-1,1],iron='#344149',black='#19252a',silver='#9ba9a8',brass='#d6a04d',
 copper='#bc6739',oak='#a57145',linen='#e9dfbe',red='#ad4134',green='#476452',
 blue='#45758a',glass='#25505a',cyan='#97f6e8',amber='#ffbe67';
const legacyThree=new Set(['gym','shelves','rack','crew','miner']);
export function originalLevels(levels){
 const out={...levels};
 for(const key of Object.keys(out)){
  if(key.startsWith('rn-')||legacyThree.has(key))out[key]=Math.min(3,out[key]);
  else if(Object.hasOwn(bays,key))out[key]=Math.min(2,out[key]);
 }
 return out;
}

// Local coordinates are at each floor mounting, on the open side of the
// existing equipment. The bath is on cedar boards and the range is in snow.
const bays={
 water:[-3.51,0,-3.82,waterworks],intel:[5.32,0,-3.62,exchange],
 recycler:[6.4,.03,-.31,crusher],pantry:[-3.2,0,-1.25,pantry],
 press:[9.36,.03,-3.63,press],sewing:[6.45,0,4.5,tailor],
 armory:[8.88,.03,-.3,machines],gym:[-11,.03,-2.51,rings],
 tub:[-10.93,-.11,-10.9,sauna],coach:[-5,-.46,-9.45,camera],
 range:[8.88,-.46,-13.68,range],
 // The rear bay is hidden by the two-metre rack from the cutaway camera.
 // Leave the lockbox clear and put the strongroom door on the apron.
 shelves:[8.82,0,6.944,bulk],
 infirmary:[-9.35,.025,2.54,monitor],stove:[-1.93,0,-1.28,oven],
 bench:[6.19,.03,-3.6,grinder],rack:[-11.22,0,6.99,outfitter],
 crew:[4.13,0,.75,mess],miner:[3.17,0,-1.19,cooling],
 radio:[2.72,0,-3.62,receiver]
};
export function expansion(tools,levels){
 for(const [id,[x,y,z,buildUpgrade]] of Object.entries(bays)){
  if(id==='range'&&levels.nativeYard)continue;
  const n=levels[id];
  if(n>(legacyThree.has(id)?3:2))buildUpgrade(offset(tools,x,y,z),n,tools,levels.grounds);
 }
 roughneck(tools,levels);
}
function dial({round,bar},x,y,z,r){
 round(x,y,z,r,r,.024,iron);
 round(x,y,z+.014,.85*r,.85*r,.016,linen);
 bar([x,y,z+.03],[x+r*.39,y+r*.59,z+.03],.013,red);
}
function handle({bar},x,y,z,w,c=silver){
 for(const i of sides)bar([x+i*w/2,y,z],[x+i*w/2,y,z+.045],.024,c);
 bar([x-w/2,y,z+.045],[x+w/2,y,z+.045],.03,c);
}
function vents({box},x,y,z,width,count=5){
 for(let i=0;i<count;i++)box(x,y+i*.051,z,width,.021,.017,black);
}
function table({box},x,z,w,d,y,c=oak){
 for(const s of sides)for(const k of sides)box(x+s*(w/2-.048),0,z+k*(d/2-.048),.065,y-.052,.065,iron);
 box(x,y-.052,z,w,.052,d,c);
}
function line({bar},points,d,c){
 for(let i=1;i<points.length;i++)bar(points[i-1],points[i],d,c);
}
function hoop(t,x,y,z,r,w,c,vertical=false){
 const path=[];
 for(let i=0;i<=16;i++){
  const a=i*Math.PI/8,h=r*Math.sin(a);
  path.push([x+r*Math.cos(a),vertical?y+h:y,vertical?z:z+h]);
 }
 line(t,path,w,c);
}

// Floor-mounted water heater. The coiled copper tubing winds up the
// reservoir and returns to the charcoal column at the next stage.
function waterworks(t,n){
 const {tube,bar,round,box}=t;
 tube(0,0,0,.274,.09,iron);tube(0,.09,0,.211,1.014,blue);
 round(0,1.104,0,.211,.116,.211,blue);tube(0,1.2,0,.087,.129,brass);
 const coil=[];
 for(let i=0;i<=42;i++){
  const a=i*Math.PI/6;
  coil.push([.236*Math.cos(a),.343+.016*i,.236*Math.sin(a)]);
 }
 line(t,coil,.049,copper);
 if(n>=4){
  bar([-.271,1.298,0],[.283,1.298,0],.049,copper);
  tube(-.273,.329,0,.055,.993,black);
  for(const y of [.347,.833,1.172])tube(-.273,y,0,.063,.044,silver);
  tube(.286,.462,0,.051,.857,silver);round(.286,.426,0,.084,.099,.089,brass);
 }
 if(n===5){
  box(0,0,.288,.58,.064,.229,iron);
  for(const s of sides){
   tube(s*.179,.064,.307,.084,.263,green);
   tube(s*.179,.327,.307,.094,.058,brass);
   line(t,[[s*.179,.385,.307],[s*.179,.536,.307],[s*.117,.536,.166]],.046,silver);
  }
  tube(0,1.329,0,.029,.249,silver);dial(t,0,1.568,.016,.16);
 }
}
function exchange(t,n){
 const {box,bar,lit,round}=t;
 for(const s of sides)box(s*.308,0,-.228,.049,2.129,.073,oak);
 box(0,1.261,-.201,.759,.868,.057,oak);
 box(0,1.303,-.166,.682,.786,.017,linen);
 const pins=[[-.206,1.776],[-.072,1.459],[.183,1.796],[.028,1.969],[-.206,1.776]];
 for(const [i,[x,y]] of pins.entries()){
  if(i<pins.length-1){
   box(x,y-.099,-.153,.132,.188,.014,i%2?green:blue);
   round(x,y,-.123,.026,.026,.026,red);
  }
  if(i)bar([...pins[i-1],-.128],[x,y,-.128],.017,red);
 }
 if(n>=4){
  box(0,.119,0,.651,.767,.496,iron);
  for(const s of sides){
   box(s*.149,.24,.247,.27,.541,.049,green);
   for(let i=0;i<3;i++)lit(s*.161,.309+i*.155,.275,.104,.041,.014,i===2?amber:cyan);
   line(t,[[s*.242,.673,.29],[s*.264,.411,.366],[s*.072,.243,.279]],.022,copper);
  }
 }
 if(n===5){
  box(0,.886,.014,.632,.077,.479,black);
  bar([-.272,1.077,.054],[.272,1.077,.054],.047,black);
  for(let i=-2;i<=2;i++){
   const x=i*.104;
   bar([x-.047,1.077,.054],[x+.047,1.077,.054],.198,i%2?brass:silver);
   box(x,1.149,.054,.059,.039,.058,black);
  }
  for(const s of sides)box(s*.277,.952,.054,.038,.174,.179,oak);
 }
}
function crusher(t,n){
 const {box,tube,bar,lit}=t;
 table(t,0,0,.694,.596,.817,silver);
 box(-.214,.817,0,.193,.051,.508,iron);
 box(-.214,.868,-.178,.086,.205,.082,red);
 bar([-.214,1.026,-.201],[-.214,1.192,.213],.064,iron);
 for(let i=-1;i<=1;i++)box(.114,.817,.171*i,.303,.081,.141,i===1?copper:green);
 if(n>=4){
  box(.104,.893,0,.306,.079,.576,black);
  for(let i=-2;i<=2;i++)box(.104,.972,i*.107,.299,.025,.044,silver);
  for(const s of sides)box(.106+s*.179,.958,-.154,.053,.689,.073,brass);
  box(.106,1.61,-.056,.441,.108,.349,iron);
  tube(.106,1.13,0,.059,.48,silver);tube(.106,1.04,0,.106,.096,black);
  tube(.106,1.718,0,.134,.23,red);tube(.106,1.948,0,.157,.045,iron);
 }
 if(n===5){
  tube(0,0,0,.222,.741,iron);
  for(const y of [.032,.562])tube(0,y,0,.246,.077,copper);
  box(0,.179,.225,.368,.315,.098,black);lit(0,.208,.279,.294,.217,.016,amber);
  for(let i=-2;i<=2;i++)box(.061*i,.202,.29,.023,.229,.028,iron);
 }
}
function pantry(t,n){
 const {box,round,tube,bar}=t;
 box(0,0,0,.72,.369,.573,'#865137');
 round(0,.421,0,.377,.359,.286,'#b7623e');
 round(0,.433,.242,.209,.173,.062,black);box(0,.332,.315,.466,.044,.19,oak);
 round(0,.424,.305,.166,.049,.081,brass);
 if(n>=4){
  for(const s of sides){
   const x=s*.218;
   tube(x,0,.557,.177,.437,oak);
   for(const y of [.038,.348])tube(x,y,.557,.184,.043,iron);
   tube(x,.437,.557,.16,.024,'#80502d');
  }
  for(const s of sides)box(s*.307,.4,0,.063,.996,.056,oak);
  box(0,.766,0,.652,.062,.41,oak);tube(0,.828,0,.188,.257,red);
  tube(0,1.085,0,.204,.036,iron);box(0,1.347,0,.723,.072,.117,oak);
  tube(0,1.121,0,.04,.409,silver);bar([-.199,1.531,0],[.199,1.531,0],.054,black);
 }
 if(n===5){
  // Recessed, open cold store with crates, ice and a raised plank hatch.
  box(-.81,.034,.636,.742,.096,.609,black);
  for(const s of sides)box(-.81+s*.348,.13,.636,.046,.146,.611,oak);
  for(let i=-1;i<=1;i++){
   const x=-.81+.208*i;
   box(x,.13,.636,.183,.148,.471,green);
   for(const s of sides)round(x,.278,.636+s*.096,.076,.043,.082,s<0?red:linen);
   box(x,.127,.354,.202,.521,.051,oak);
  }
  for(const s of sides)box(-.81+s*.237,.154,.388,.04,.457,.039,iron);
 }
}
function press(t,n){
 const {box,tube,bar,lit}=t;
 table(t,0,0,.628,.637,.788,blue);
 for(const s of sides){
  const x=s*.14;
  tube(x,.788,.122,.109,.063,iron);tube(x,.851,.122,.071,.158,brass);
  tube(x,1.009,.122,.083,.049,silver);
 }
 if(n>=4){
  tube(-.14,.788,-.146,.124,.264,copper);lit(-.14,1.052,-.146,.144,.028,.144,amber);
  box(.142,.788,-.142,.168,.223,.21,iron);
  bar([.142,.964,-.27],[.142,.964,-.049],.114,silver);
 }
 if(n===5){
  for(const s of sides)tube(s*.264,.788,0,.031,.641,silver);
  tube(0,1.384,0,.301,.082,red);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   tube(.181*Math.cos(a),1.466,.181*Math.sin(a),.058,.102,brass);
  }
  bar([.252,1.416,0],[.25,1.801,.276],.041,black);
  tube(.25,1.764,.276,.055,.102,red);
 }
}
function tailor(t,n){
 const {box,tube,bar}=t;
 table(t,0,0,.717,.781,.817);
 box(0,.817,.13,.532,.017,.382,green);
 for(let i=0;i<4;i++)bar([-.201+.057*i,.838,.044],[-.136+.057*i,.838,.207],.017,silver);
 tube(.147,.834,.154,.073,.124,red);
 if(n>=4){
  box(0,.817,-.155,.568,.079,.248,iron);
  box(.18,.896,-.158,.132,.316,.186,green);
  box(0,1.202,-.158,.491,.111,.182,blue);
  box(-.187,1.081,-.158,.067,.151,.113,silver);
  bar([-.187,1.093,-.158],[-.201,.904,-.117],.026,iron);
  tube(.173,1.312,-.128,.043,.13,linen);
 }
 if(n===5){
  for(const s of sides)tube(s*.303,.817,-.302,.022,1.18,iron);
  bar([-.321,1.975,-.302],[.321,1.975,-.302],.046,silver);
  for(let i=-1;i<=1;i++){
   box(i*.181,1.933,-.268,.047,.062,.034,brass);
   box(i*.181,1.561+i*.052,-.253,.162,.402-i*.052,.022,i===1?linen:oak);
   box(i*.181,1.666,-.232,.092,.179,.022,i===1?blue:linen);
  }
 }
}
function machines(t,n){
 const {box,tube,bar}=t;
 table(t,0,0,1.087,.794,.803,silver);
 for(const s of sides)box(s*.361,.803,.164,.188,.26,.291,green);
 bar([-.34,.975,.169],[.312,.975,.169],.071,silver);
 bar([-.274,.975,.169],[-.14,.975,.169],.167,iron);
 box(.021,.803,.236,.138,.188,.129,black);
 if(n>=4){
  box(0,.803,-.197,.891,.098,.217,iron);box(.346,.901,-.201,.164,.521,.162,blue);
  box(.226,1.414,-.201,.406,.13,.165,blue);tube(.108,1.104,-.196,.045,.315,silver);
  for(const s of sides)box(s*.278,.901,-.182,.065,.138,.132,brass);
  bar([-.353,1.028,-.182],[.276,1.028,-.182],.046,silver);
 }
 if(n===5){
  tube(-.175,-.03,.763,.292,.873,iron);
  for(const h of [.058,.684])tube(-.175,h,.763,.302,.059,brass);
  tube(-.175,.843,.763,.255,.017,black);
  tube(-.175,.86,.763,.154,.035,red);tube(-.175,.895,.763,.104,.006,black);
 }
}
function rings(t,n){
 const {tube,box,bar}=t;
 for(const s of sides){
  box(s*.396,0,0,.098,.059,.631,iron);
  tube(s*.396,.059,0,.036,2.123,silver);
  bar([s*.396,1.843,0],[s*.172,2.127,0],.038,iron);
  bar([s*.205,2.133,0],[s*.205,1.384,0],.032,black);
  hoop(t,s*.205,1.266,0,.121,.034,brass,true);
 }
 bar([-.436,2.133,0],[.436,2.133,0],.065,iron);
 bar([0,2.133,0],[0,.263,0],.057,linen);
 for(let j=0;j<5;j++)tube(0,.263+j*.321,0,.047,.067,oak);
 if(n===5){
  box(0,0,.741,.81,.044,1.43,green);
  for(const i of sides){
   box(i*.294,.044,.741,.042,.017,1.43,linen);
   box(i*.212,.044,.965,.05,.068,.607,iron);
   tube(i*.212,.112,1.171,.025,.716,red);
  }
  box(0,.112,.965,.488,.069,.356,iron);
  tube(0,.181,.965,.029,.342,silver);
  for(let j=0;j<3;j++)tube(0,.181+j*.07,.965,.171,.067,j===1?red:black);
 }
}
function sauna(t,n){
 const {box,tube,round}=t;
 table(t,.46,1.229,1.65,.48,.413);
 for(let i=-1;i<=1;i++)box(.46,.413,1.229+i*.16,1.65,.042,.143,'#cc985e');
 tube(.981,.455,1.223,.185,.214,iron);
 for(let i=-1;i<=1;i++)for(const j of sides)round(.981+i*.112,.679,1.223+.065*j,.064,.064,.061,i===j?black:silver);
 if(n>=4){
  tube(0,0,0,.492,.731,oak);
  for(const h of [.088,.579])tube(0,h,0,.506,.06,iron);
  tube(0,.731,0,.505,.058,'#d29359');
  tube(0,.789,0,.448,.008,glass);
  for(let i=0;i<7;i++)round(.22*Math.cos(i),.797,.22*Math.sin(i),.05,.013,.033,'#83c4bf');
 }
 if(n===5){
  for(const h of [.193,.393,.651])tube(0,h,0,.499,.066,copper);
  hoop(t,0,.802,0,.481,.068,copper);
  // Return over the filter to a second copper lip on the existing bath.
  line(t,[[.342,.802,-.342],[.342,.994,-.342],[1.406,.994,-.248]],.054,copper);
  hoop(t,2.129,.994,.06,.783,.059,copper);
  for(const s of sides)tube(2.129+s*.711,.954,.4,.034,.048,brass);
  line(t,[[-.371,.687,.288],[-.371,1.181,.288],[-.158,1.181,.18],[-.158,1.09,.18]],.065,copper);
  tube(-.371,1.194,.288,.104,.041,brass);
  for(const j of sides)box(.46,.425,1.229+j*.239,1.667,.064,.035,copper);
 }
}
function camera({tube,bar,box,lit,round},n,world){
 for(const i of [-1,0,1])bar([i*.392,0,i===0?-.312:.232],[0,1.169,0],.052,silver);
 tube(0,1.121,0,.066,.247,iron);box(0,1.368,0,.314,.223,.417,blue);
 bar([.148,1.481,0],[.271,1.481,0],.176,black);
 box(.021,1.436,.215,.044,.044,.035,red);
 if(n>=4){
  box(0,1.591,0,.514,.188,.282,iron);
  for(const s of sides){
   round(s*.158,1.871,0,.149,.149,.083,silver);
   round(s*.158,1.871,.084,.052,.052,.024,black);
  }
  bar([.243,1.694,0],[.407,1.694,0],.151,black);
  lit(.405,1.652,0,.023,.086,.086,amber);
 }
 if(n===5)for(const x of [-1.78,.74,2.02,4.94,7.7,10.91]){
  world.tube(x,-.46,-13.98,.049,1.87,iron);
  world.box(x,1.369,-13.914,.203,.161,.211,silver);
  world.lit(x,1.401,-13.807,.135,.084,.023,cyan);
 }
}
function range(t,n,world,grounds){
 const {box,bar,round}=t;
 for(const i of sides){
  box(i*.734,0,0,.195,.141,.371,iron);box(i*.734,.141,0,.102,1.167,.106,oak);
 }
 box(0,1.196,0,1.62,.12,.155,iron);
 box(.436,.803,0,.563,.41,.261,red);
 vents(t,.436,.871,.137,.436);
 bar([.676,.991,0],[.736,.991,0],.167,silver);
 if(n>=4){
  for(const i of sides){
   round(i*.705,.733,.048,.196,.196,.088,iron);
   round(i*.705,.733,.131,.106,.106,.047,brass);
   box(0,.711+i*.184,.047,1.427,.049,.145,black);
  }
  box(0,1.316,0,.113,.332,.104,oak);
  dial(t,0,1.658,0,.299);
 }
 if(n===5)for(const [d,offsets] of [[10,[-5,0,5]],[25,[-7,2.5,7]],[50,[-2.5,4,7.5]]]){
  const x=grounds?targetPoint(d,0)[0]:-3.36+.26*d;
  for(const delta of offsets){
   const z=grounds?targetPoint(d,delta)[1]:-11.15+delta*.316;
   line(world,[[x+.401,-.46,z],[x+.401,1.372,z],[x,1.372,z]],.042,iron);
   world.box(x,1.312,z,.336,.123,.173,black);
   world.lit(x,1.332,z+.082,.279,.084,.041,amber);
  }
 }
}
function bulk(t,n){
 const {box,bar,round}=t;
 for(const s of sides){
  box(s*.791,0,.251,.086,2.046,.123,iron);
  bar([s*.791,1.749,.251],[s*.51,2.065,.251],.066,brass);
  box(s*.791,0,0,.113,.082,.66,silver);
 }
 box(0,2.046,.251,1.721,.203,.216,brass);
 box(.367,1.907,.251,.449,.382,.295,red);
 for(let i=0;i<5;i++)box(-.574+i*.126,2.062,.361,.056,.171,.019,black);
 for(const s of sides)bar([.367+.084*s,1.941,.251],[.367,1.346,.251],.027,black);
 round(.367,1.346,.251,.082,.082,.062,silver);
 line(t,[[.367,1.316,.251],[.367,1.13,.251],[.271,1.119,.251],[.238,1.188,.251]],.045,brass);
 if(n===5){
  box(0,0,-.157,1.423,1.812,.371,iron);
  box(0,.089,.031,1.272,1.632,.055,silver);
  round(0,.909,.072,.523,.523,.061,black);
  round(0,.909,.102,.443,.443,.067,green);
  hoop(t,0,.909,.201,.299,.048,brass,true);
  for(let j=0;j<3;j++){
   const x=.299*Math.cos(j*Math.PI/3),y=.299*Math.sin(j*Math.PI/3);
   bar([x,.909+y,.201],[-x,.909-y,.201],.044,silver);
   box(-.643,.29+.534*j,.072,.117,.196,.074,brass);
  }
  round(0,.909,.175,.094,.094,.061,iron);
 }
}
function monitor(t,n){
 const {box,tube,bar,round,lit}=t;
 for(const s of sides)for(const k of sides)round(s*.274,.063,k*.208,.052,.063,.033,black);
 box(0,.114,0,.619,.061,.514,silver);box(0,.175,0,.538,.597,.42,linen);
 for(let i=0;i<3;i++)handle(t,0,.29+i*.176,.21,.253,blue);
 box(0,.772,0,.627,.056,.527,blue);
 box(0,.828,.095,.631,.067,1.41,silver);
 box(0,.895,.095,.581,.072,1.39,'#95c4bb');
 round(0,1.014,-.382,.24,.053,.139,linen);
 for(const s of sides)bar([.301*s,.981,-.552],[.301*s,.981,.693],.033,iron);
 if(n>=4){
  tube(-.28,.828,-.12,.023,.814,silver);
  bar([-.28,1.629,-.12],[.046,1.629,-.12],.029,silver);
  box(-.079,1.295,-.12,.186,.334,.091,red);
  box(-.079,1.428,-.073,.139,.127,.018,linen);
  box(-.079,1.443,-.062,.032,.097,.009,red);
  box(-.079,1.477,-.061,.103,.031,.009,red);
  tube(-.079,1.247,-.12,.032,.052,blue);
  bar([-.079,1.249,-.12],[-.255,1.184,-.164],.021,linen);
  bar([-.255,1.184,-.164],[-.252,.887,-.17],.021,linen);
  tube(.179,0,-.464,.129,.688,blue);round(.179,.688,-.464,.129,.116,.129,blue);
  tube(.179,.804,-.464,.043,.065,brass);dial(t,.179,.769,-.362,.058);
 }
 if(n===5){
  tube(-.269,.885,.582,.025,.654,silver);
  box(-.039,1.279,.581,.472,.357,.254,linen);box(-.039,1.331,.708,.393,.249,.021,glass);
  for(let i=0;i<7;i++)lit(-.193+i*.051,i===3?1.393:1.437,.721,.038,i===3?.133:.026,.009,cyan);
  tube(.278,.828,-.15,.036,.998,silver);
  bar([.278,1.819,-.15],[.041,1.878,.053],.042,iron);
  tube(.041,1.825,.053,.177,.097,linen);
  lit(.041,1.808,.053,.234,.023,.227,cyan);
 }
}
function oven({box,bar,tube,lit},n){
 for(const i of sides)for(const s of sides)box(i*.293,0,s*.22,.068,.175,.069,iron);
 box(0,.175,0,.726,.591,.562,red);
 box(0,.244,.282,.624,.339,.039,black);lit(0,.28,.303,.502,.085,.014,amber);
 for(let j=-2;j<=2;j++)box(j*.093,.271,.317,.024,.282,.018,iron);
 bar([-.266,.643,.327],[.266,.643,.327],.043,silver);
 for(const i of sides)box(i*.235,.621,.302,.04,.049,.051,silver);
 box(0,.766,0,.786,.062,.592,iron);
 tube(0,.828,0,.234,.039,black);tube(0,.867,0,.178,.011,iron);
 for(const j of sides)for(let i=0;i<5;i++)box(j*.359,.194+i*.113,0,.046,.098,.563,i%2?red:copper);
 if(n>=4){
  box(.703,.651,0,.63,.182,.521,silver);box(.703,.833,0,.526,.012,.411,glass);
  tube(.703,0,0,.066,.651,iron);
  for(const s of sides)tube(.703+s*.212,0,-.216,.029,.681,copper);
  for(const s of sides)bar([.703+s*.212,.85,-.216],[.703,.85,-.216],.052,copper);
  line({bar},[[.703,.833,-.216],[.703,1.107,-.216],[.703,1.107,0],[.703,1.052,0]],.044,copper);
 }
 if(n===5){
  tube(0,.878,0,.215,.189,copper);tube(0,1.067,0,.223,.044,silver);tube(0,1.111,0,.057,.057,black);
  for(const i of sides)box(i*.251,1.006,0,.106,.04,.067,black);
  for(const i of sides)box(i*.352,.828,-.24,.036,.782,.05,silver);
  for(let i=0;i<4;i++)box(0,1.61+i*.06,0,.81-i*.137,.06,.586-i*.122,copper);
 }
}
function grinder(t,n){
 const {box,bar,round,lit}=t;
 box(0,0,0,.382,.073,.523,iron);box(0,.073,0,.278,.74,.351,blue);
 box(0,.813,0,.369,.076,.52,silver);vents(t,0,.441,.181,.176);
 box(0,.889,0,.173,.245,.183,iron);
 bar([-.149,1.133,0],[.149,1.133,0],.204,green);
 for(const s of sides){
  round(.14*s,1.133,0,.037,.172,.172,s<0?silver:copper);
  box(s*.14,.961,.185,.094,.025,.127,brass);
 }
 t.tube(0,.889,-.217,.039,.774,silver);
 box(0,1.551,-.093,.246,.159,.386,blue);
 t.tube(0,1.471,.013,.06,.08,iron);t.tube(0,1.344,.013,.019,.127,silver);
 if(n>=4){
  box(0,.689,.367,.366,.198,.313,copper);
  box(0,.887,.367,.309,.009,.256,glass);
  for(const s of sides)bar([s*.123,1.029,.217],[s*.123,.896,.477],.032,brass);
 }
 if(n===5){
  box(0,1.71,0,.359,.066,.578,linen);
  for(const s of sides)round(s*.084,1.798,.158,.073,.021,.075,cyan);
  line(t,[[-.122,1.776,-.201],[-.122,2.017,-.201],[0,2.104,.104]],.024,iron);
  t.tube(0,2.027,.104,.114,.088,blue);lit(0,2.012,.104,.162,.021,.162,cyan);
 }
}
function outfitter(t,n){
 const {box,tube,round,bar}=t;
 table(t,-.093,0,.406,.443,.466);
 for(const i of sides)box(-.093+i*.163,.423,-.184,.063,.558,.064,oak);
 box(-.093,.742,-.184,.396,.209,.054,green);
 tube(.31,0,0,.146,.073,iron);tube(.31,.073,0,.046,.521,iron);
 round(.31,.593,.063,.083,.059,.197,brass);
 if(n===5){
  tube(.656,0,0,.179,.088,iron);tube(.656,.088,0,.034,1.746,oak);
  round(.656,1.852,0,.061,.073,.061,brass);
  box(.656,.541,.072,.369,1.047,.191,green);
  box(.656,1.548,.072,.232,.125,.215,linen);
  for(const s of sides){
   bar([.656+s*.129,1.511,.072],[.656+s*.294,.873,.072],.159,green);
   bar([.656+s*.104,1.614,.187],[.656,1.348,.187],.054,oak);
  }
  for(let j=0;j<4;j++)round(.656,.852+j*.141,.17,.024,.024,.024,brass);
 }
}
function mess(t,n){
 const {box,tube,lit}=t;
 for(let j=0;j<3;j++){
  const y=.387*j;
  box(0,y,0,.583,.327,.553,j===1?green:blue);
  box(0,y+.327,0,.611,.06,.573,iron);
  for(const s of sides)box(s*.186,y+.231,.286,.055,.118,.038,brass);
  handle(t,0,y+.151,.281,.168);
 }
 tube(0,0,.657,.23,.587,iron);tube(0,.587,.657,.252,.058,black);
 box(0,.117,.868,.299,.262,.064,black);lit(0,.198,.903,.218,.113,.036,amber);
 tube(0,.645,.454,.065,1.289,iron);
 if(n===5){
  table(t,0,2.098,.707,.984,.819);
  for(const s of sides){
   table(t,s*.517,2.098,.278,.867,.459);
   for(const k of sides){
    tube(.194*s,.819,2.098+k*.292,.113,.027,linen);
    tube(.241*s,.819,2.098+k*.082,.055,.113,blue);
   }
  }
 }
}
function cooling(t,n){
 const {box,tube,lit,bar}=t;
 box(0,0,0,.564,.079,.77,iron);box(0,.079,0,.529,.989,.717,blue);
 vents(t,0,.22,.362,.386,9);
 for(const s of sides)tube(s*.218,.123,.351,.029,.909,copper);
 box(0,1.068,0,.574,.054,.774,silver);
 tube(0,1.122,0,.226,.047,black);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  box(.116*Math.cos(a),1.169,.116*Math.sin(a),.187,.018,.057,silver,-a+.38);
 }
 tube(0,1.188,0,.057,.016,brass);
 if(n===5){
  for(const s of sides)tube(s*.214,1.122,-.278,.054,.504,iron);
  bar([-.214,1.6,-.278],[.214,1.6,-.278],.053,copper);
  box(0,1.273,-.263,.407,.265,.123,black);lit(0,1.312,-.197,.309,.162,.016,cyan);
  tube(0,1.603,-.259,.082,.604,silver);
  box(0,2.207,-.226,.503,.144,.292,blue);
  for(const j of [-1,0,1])t.round(j*.142,2.359,-.226,.112,j?.061:.099,.137,'#e4fbff');
 }
}
function receiver(t,n,world){
 const x=1.11,z=-5.37;
 // Forked bracket straddles the old red warning light.
 for(const s of sides)world.tube(x+s*.076,3.171,z,.014,.255,iron);
 world.box(x,3.426,z,.191,.046,.079,iron);
 world.tube(x,3.472,z,.046,1.025,silver);
 world.lit(x-.001,4.497,z,.122,.117,.122,amber);
 for(let j=0;j<3;j++){
  const r=.588-.124*j,y=3.68+.286*j;
  world.bar([x-r,y,z],[x+r,y,z],.047,iron);
 }
 if(n>=4){
  world.bar([x,3.646,z],[x,3.646,z+.251],.063,silver);
  world.round(x,3.646,z+.246,.472,.472,.112,linen);
  world.round(x,3.646,z+.319,.382,.382,.056,silver);
  for(const i of sides)world.bar([x+.299*i,3.646,z+.339],[x,3.646,z+.639],.037,iron);
  world.round(x,3.646,z+.639,.085,.085,.097,brass);
 }
 if(n!==5)return;
 const {box,round,lit}=t;
 box(0,0,0,.612,.632,.503,oak);vents(t,0,.126,.253,.476,7);
 box(0,.632,0,.627,.088,.538,iron);
 box(0,.72,-.086,.641,.618,.341,silver);
 for(const s of sides){
  round(.151*s,1.138,.096,.139,.139,.052,black);
  round(.151*s,1.138,.127,.119,.119,.035,linen);
  round(.151*s,1.138,.167,.042,.042,.022,iron);
 }
 box(0,.72,.192,.604,.189,.166,black);
 for(let j=-2;j<=2;j++)box(j*.104,.909,.192,.084,.028,.111,j===1?red:linen);
 lit(0,.803,.274,.401,.041,.011,amber);
 box(0,1.338,-.06,.596,.284,.357,green);
 for(const s of sides)dial(t,s*.145,1.479,.119,.101);
}

// Five independent cubbies clamped to the back lip of the Weasel bench. Each can be built
// without its neighbours. Maintain a continuous lip when they all arrive.
function roughneck(tools,levels){
 const tracks=['rn-pockets','rn-legs','rn-search','rn-patch','rn-face'];
 for(const [j,id] of tracks.entries()){
  const n=levels[id];
  if(!(n>=4))continue;
  const t=offset(tools,-7.1+(j-2)*.397,.17,6.897);
  const {box,tube,round,bar,lit}=t;
  for(const i of sides){
   box(i*.161,.502,-.155,.047,.454,.034,iron);
   bar([i*.161,.883,-.155],[i*.161,.956,.024],.024,iron);
  }
  box(0,.956,0,.391,.065,.346,oak);
  if(id==='rn-pockets'){
   box(0,1.021,0,.314,.293,.211,green);
   for(const s of sides){
    box(s*.079,1.04,.127,.139,.166,.062,oak);
    box(s*.079,1.152,.144,.146,.043,.048,linen);
   }
   if(n===5)for(const i of [-1,0,1]){
    tube(i*.106,1.314,0,.049,.231,i===0?red:linen);tube(i*.106,1.545,0,.055,.032,iron);
    tube(i*.106,1.577,0,.021,.027,brass);
   }
  }else if(id==='rn-legs'){
   for(const s of sides){
    const x=s*.086;
    tube(x,1.021,0,.076,.233,blue);tube(x,1.254,0,.048,.043,silver);
    tube(x,1.297,0,.051,.026,brass);
   }
   if(n===5){
    for(const i of sides)bar([i*.157,1.021,-.115],[i*.157,1.469,-.115],.041,copper);
    bar([-.157,1.469,-.115],[.157,1.469,-.115],.049,copper);dial(t,0,1.469,-.104,.149);
    box(0,1.621,-.114,.073,.044,.051,brass);
   }
  }else if(id==='rn-search'){
   box(0,1.021,0,.271,.189,.193,blue);
   for(const s of sides){
    bar([s*.067,1.104,.089],[s*.067,1.104,.158],.102,black);
    round(s*.067,1.104,.158,.041,.041,.014,cyan);
   }
   if(n===5){
    box(0,1.21,0,.304,.243,.108,iron);lit(0,1.241,.061,.25,.179,.017,cyan);
    bar([-.121,1.45,0],[-.121,1.58,0],.019,silver);
   }
  }else if(id==='rn-patch'){
   box(0,1.021,0,.336,.174,.241,red);
   for(const i of sides)box(0,1.111-(i<0?.063:.019),.122,i<0?.042:.129,i<0?.128:.038,.018,linen);
   if(n===5)for(const i of [-1,0,1]){
    tube(i*.104,1.195,0,.051,.228,linen);tube(i*.104,1.423,0,.05,.047,red);
    tube(i*.104,1.26,0,.053,.048,blue);
   }
  }else{
   box(0,1.021,0,.319,.173,.197,oak);
   for(const i of sides){
    tube(i*.091,1.194,0,.053,.123,copper);
    tube(i*.091,1.317,0,.022,.056,brass);
    box(i*.091,1.227,.052,.067,.054,.012,linen);
   }
   if(n===5){
    for(const s of sides)tube(s*.141,1.194,-.078,.016,.335,brass);
    box(0,1.493,-.078,.348,.044,.104,oak);
    box(0,1.537,-.078,.318,.043,.144,brass);dial(t,0,1.45,-.07,.134);
   }
  }
 }
}
