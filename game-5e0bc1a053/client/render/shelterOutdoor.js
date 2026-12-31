import {lineX,lineY} from '../../shared/camp.js';
import {offset} from './shelterPlan.js';
const pair=[-1,1], tau=2*Math.PI, ink='#142028', iron='#33414a', zinc='#8c9c9f',
  chrome='#c1cccb', cedar='#99603b', pine='#cf955a', brass='#dba24b',
  paper='#f1e7cc', orange='#ee652b', mint='#79ffe0', frost='#cadae6';

export function outdoorKit(tools,{range=0,gym=0,tub=0,coach=0,grounds=false}) {
  // Unshaded albedo. Real shadows come from the same sun as the cabin.
  const kit={...tools,box:(x,y,z,w,h,d,c,a=0)=>tools.box(x,y,z,w,h,d,c,a,0)};
  drums(offset(kit,-2.84,0,3.92));
  lane(kit,range,grounds);
  training(offset(kit,-6.254,.49,-8.36),gym);
  bath(offset(kit,-3.341,.35,-17.32),tub);
  coaching(offset(kit,-5.952,0,-16.52),coach);
}

function pegs({box},x,z,w,d) {
  for(const a of pair)for(const b of pair) {
    const u=x+a*w,v=z+b*d;
    box(u,-.46,v,.059,.32,.059,cedar);
    box(u,-.195,v,.071,.068,.071,orange);
    box(u,-.232,v,.067,.032,.067,paper);
    box(u-a*.154,-.45,v,.26,.016,.038,brass);
    box(u,-.45,v-b*.12,.038,.016,.186,brass);
  }
}

function drums({box,tube,round}) {
  // Separate skid just west of the split-log pile. Ribbed, closed-head cans.
  const x=-5.56,z=4.8;
  for(const s of pair)box(x+s*.46,-.46,z,.126,.084,1.02,'#684536');
  for(let i=-2;i<=2;i++)box(x,-.376,z+i*.2,1.39,.054,.184,i%2?cedar:pine);
  for(const s of pair) {
    const u=x+s*.338,c=s<0?'#aa452c':'#50695f';
    tube(u,-.322,z,.289,.865,c);
    for(const y of [-.322,-.075,.236,.515])tube(u,y,z,.304,.032,y<-.1||y>.4?iron:c);
    tube(u,.547,z,.282,.009,zinc);
    tube(u,.556,z,.26,.007,c);
    tube(u+s*.143,.563,z-.086,.057,.024,ink);
    tube(u+s*.143,.587,z-.086,.044,.011,brass);
    tube(u-s*.153,.563,z+.108,.027,.02,zinc);
    box(u,.003,z+.287,.21,.146,.01,paper);
    box(u,.098,z+.294,.21,.046,.006,orange);
    for(let j=0;j<3;j++)box(u,.027+.021*j,z+.294,.139-.02*j,.01,.007,iron);
    round(u+.035,.569,z-.161,.181,.026,.065,frost,.21);
  }
}

// Enamel distance boards lie flat so they read from the Bivouac camera.
function marker({box},x,distance) {
  const z=6.398;
  box(x,-.46,z,.62,.078,.415,ink);
  box(x,-.382,z-.18,.58,.009,.027,brass);
  const paths={0:'abcdef',1:'bc',2:'abged',5:'afgcd'};
  for(const [i,n] of String(distance).split('').entries()) {
    const u=x+(i-.5)*.212;
    for(const [j,[dx,dz]] of [[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1],[0,0]].entries())
      if(paths[n].includes('abcdefg'[j]))
        box(u+.068*dx,-.382,z+.024+.064*dz,dx?.029:.128,.012,dx?.122:.029,paper);
  }
}

// The actual practice course runs east. Only its distances are compressed
// for the cutaway. Keep the stagger, ranges, ring ratios and plate tilt.
function lane({box,bar,round,tube,lit,shine},level,grounds){
 const x0=grounds?lineX:-3.36,z0=grounds?lineY:-11.15, ground=-.435;
 const breadth=grounds?9.8:3.12;
 const spread=[[10,[-5,0,5]],[25,[-7,2.5,7]],[50,[-2.5,4,7.5]]];
 const end=grounds?x0+(level?54:29):level?11.68:5.36;
 const steel=level>0,moving=level===2;
 const line=x0+.31;
 if(grounds){
  // Range furniture stays beyond the walking boundary and firing lanes.
  for(const [x,z] of [[-8.7,-22],[-9,-24],[-8.62,-26.4],[3,-9.75],[6.6,-9.75]]){
   for(const s of pair)box(x+s*.61,-.46,z,.14,.23,.83,iron);
   for(let j=0;j<4;j++)box(x,-.23,z-.36+j*.24,1.79,.12,.228,j%2?pine:cedar);
   for(const s of pair){
    box(x+s*.47,-.11,z,.78,.43,.58,'#4c5742');
    box(x+s*.47,.32,z,.811,.053,.611,'#71826a');
    box(x+s*.47,.11,z+.297,.19,.08,.03,paper);
   }
  }
  // Six staggered lanes and an uninterrupted aisle behind the line.
  for(let i=0;i<6;i++){
   const z=z0+(i-2.5)*1.75;
   box(x0-.43,-.46,z,2.39,.064,1.72,iron);
   for(let j=0;j<6;j++)box(x0-.43,-.396,z+(j-2.5)*.261,2.32,.019,.228,j%2?'#51616b':'#35424a');
   for(let k=0;k<5;k++)box(x0+.68,-.37,z+(k-2)*.32,.09,.018,.24,'#ffb941');
   box(x0-1.44,-.37,z,.12,.02,.56,paper);
  }
  // Lamps lead from the coach's shelter to the safe side of the mat.
  for(const [x,z] of [[-.08,-7.3],[-.08,-12.3],[-.08,-15.7],[-7.97,-20],[-7.97,-26],[-12.3,-15.2],[-12.75,8.82]]){
   tube(x,-.46,z,.087,1.52,iron);tube(x,.86,z,.108,.12,orange);
   lit(x,1.07,z,.24,.27,.24);box(x,1.34,z,.34,.067,.34,iron);shine(x,1.17,z,.79);
  }
  for(let j=0;j<3;j++)box(0,-.46,8.04+j*.359,1.93,.372-j*.113,.352,cedar);
  for(const z of [-8.8,-12,-15.2]){
   for(const s of pair)bar([-2,-.365,z-.31],[-2+s*.48,-.365,z+.08],.06,brass);
  }
  for(let i=0;i<6;i++){
   const x=1.72+i*1.31;
   for(let j=0;j<3;j++)box(x,-.46+j*.21,-7.25,1.28,.208,1.25,j===2?frost:'#6f503c');
   for(const a of pair)box(x+a*.32,.168,-7.25,.055,.017,1.27,iron);
  }
 }else{
 // Grated firing mat with a broken yellow toe line.
 box(-3.46,-.46,z0,1.66,.052,4.39,iron);
 for(let i=0;i<13;i++)box(-3.46,-.405,z0-2.02+i*.337,1.6,.016,.272,i%2?'#45545b':'#586268');
 for(let j=0;j<14;j++)box(line,-.383,z0+(j-6.5)*.286,.078,.021,.208,'#f4ac3c');
 }
 for(const side of pair){
  const z=z0+side*breadth;
  for(let x=grounds?x0+.88:-4.28;x<end-.27;x+=.876)box(x,ground,z,.481,.021,.067,'#bc6624');
  // Snow fencing beyond the edge lines. Lower on the near side for visibility.
  // The near fence ends at the bridge. Leave a real gate to the firing mat.
  const h=side<0?.95:.42,begin=grounds?x0+1.3:side<0?-5.16:-2.91;
  const finish=grounds?end:11.9,center=(begin+finish)/2,width=finish-begin;
  for(let j=0;j<3;j++)box(center,-.43+h*j/3,z+side*.34,width,h*.31,.14,j===2?'#88705b':'#58473c');
  for(let j=0;j<(grounds?width/1.86+1:10);j++){
   if(!grounds&&side>0&&!j)continue;
   const x=grounds?Math.min(end,begin+1.86*j):side>0&&j===1?-2.88:-5.06+1.86*j;
   box(x,-.46,z+side*.32,.131,h+.08,.196,cedar);
   box(x,h-.4,z+side*.32,.16,.047,.212,frost);
  }
  box(center,h-.44,z+side*.34,width,.062,.153,frost);
 }
 // Keep the rear backstop perpendicular to the direction of fire.
 for(let j=0;j<10;j++)box(end,-.46+j*.195,z0,.27,.189,2*breadth+.44,j%2?'#60402c':'#76503a');
 for(let j=0;j<5;j++)box(end+.19,-.46,z0+(j-2)*(breadth+.06)/2,.18,2.06,.164,iron);
 box(end,1.498,z0,.406,.095,2*breadth+.55,frost);
 if(!steel&&!grounds){
  // Material waiting behind the short backstop for the third distance.
  for(const z of [-12.97,-10.27]){
   for(const x of [7.1,9.54])box(x,-.46,z,.221,.162,1.083,'#533e2e');
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    box(8.28,-.298+j*.128,z-.386+i*.255,3.24,.12,.248,j%2?cedar:pine);
   }
   for(const x of [7.33,9.269]){
    box(x,-.31,z,.068,.549,1.052,iron);
    box(x,.239,z,.111,.022,1.082,iron);
   }
   box(8.28,.263,z,3.27,.055,1.066,frost);
  }
 }
 for(const [distance,offsets] of spread.slice(0,steel?3:2)){
  const x=x0+(grounds?1:.26)*distance;
  // Flat distance plates on the near side of each carriage track.
  marker({box:(u,y,z,w,h,d,c)=>box(x+(distance===50?-1.11:1.03)+1.42*(u-x),y+.036,(grounds?z0+8.77:-9.72)+(z-6.398)*1.42,w*1.42,h,d*1.42,c)},x,distance);
  if(moving){
   for(let j=0;j<(grounds?39:13);j++)box(x,-.46,z0-(grounds?8.17:2.566)+.43*j,.67,.073,.106,cedar);
   for(const s of pair)box(x+s*.164,-.386,z0,.067,.048,grounds?16.36:5.16,zinc);
   box(x,-.37,z0-2.45,.64,.26,.404,orange);
   for(let p=0;p<5;p++)box(x-.185+p*.091,-.109,z0-2.45,.048,.048,.31,iron);
   lit(x+.245,-.109,z0-2.45,.084,.025,.19,mint);
  }
  for(let i=0;i<5;i++){
   box(x+.76,ground,z0-2.43+i*.924,.054,.023,.47,'#e49942');
  }
  for(const offset of offsets){
   const z=z0+offset*(grounds?1:.316), y=moving?-.335:-.447;
   box(x,y,z,.62,.14,.4,'#3e464e');
   box(x,y+.036,z,.11,1.14,.11,steel?'#475762':'#945633');
   box(x,y+.49,z,.14,.2,.14,'#f4aa34');
   const radii=[64,59,44,29,21];
   for(const [i,c] of ['#272b30',steel?'#87c0d4':'#fff4cb','#1e2832','#fff0cc','#ef5522'].entries()){
    const r=.35*radii[i]/64;
    round(x,y+1.25+i*.013,z+i*.008,r,r,.014,c,0,-1.03);
   }
  }
 }
 if(grounds){
  for(const side of pair){
   const z=z0+side*8.56;
   for(let x=x0+3;x<end;x+=5){
    tube(x,-.46,z,.055,2.21,iron);
    box(x,1.66,z,.57,.25,.21,iron);
    lit(x,1.687,z+.12,.479,.141,.034,'#ffecd2');
    shine(x,1.73,z+.18,.71);
    box(x,-.46,z,1.37,.63,.83,'#6a5442');box(x,.17,z,1.43,.07,.88,frost);
   }
  }
  return;
 }
 // Low barricades leave a clear center aisle.
 for(const side of pair){
  box(-2.76,-.46,z0+side*1.531,.174,.893,.616,cedar);
  for(const x of [-3.64,.29,end-1.19]){
   box(x,-.455,z0+side*2.6,.903,.41,.508,'#715643');
   box(x,-.043,z0+side*2.6,.96,.047,.527,frost);
  }
  if(steel)tube(5.86,-.46,z0+side*2.06,.243,.638,'#964630');
 }
 for(const x of [-2.94,4.14,11.09]){
  tube(x,-.46,-14.29,.052,2.21,iron);
  box(x,1.66,-14.29,.57,.25,.21,iron);
  lit(x,1.687,-14.17,.479,.141,.034,'#ffecd2');
  shine(x,1.73,-14.11,.71);
 }
}

function training(k,level) {
  const {box,bar,round}=k,x=-2.767,z=6.046;
  if(!level) {
    pegs(k,x,z,1.159,1.105);
    // Survey blocks and a folded tape measure on the indoor mat.
    box(x,-.46,5.085,1.612,.103,.228,pine);
    for(const s of pair)box(x+s*.537,-.357,5.085,.065,.011,.228,iron);
    box(x+.29,-.357,5.09,.163,.131,.141,brass);
    box(x+.061,-.357,5.09,.295,.011,.035,chrome);
    return;
  }
  // Sprung deck with separate lifting mats and shuttle marks.
  for(const s of pair)box(x+s*.921,-.46,z,.176,.073,2.357,'#5e4536');
  for(let i=0;i<11;i++)box(x,-.387,z+(i-5)*.215,2.417,.067,.207,[cedar,pine,'#b87743'][i%3]);
  for(const s of pair) {
    box(x+s*.863,-.32,5.527,.651,.043,1.245,iron);
    box(x+s*.478,-.32,5.527,.047,.043,1.245,brass);
    for(let i=0;i<5;i++)box(x+s*1.09,-.32,6.267+i*.193,.146,.009,.063,paper);
  }
  const y=level>1?.72:-.046;
  if(level>1) {
    // Bolt-down squat stands with side gussets, safety pins and J-cups.
    for(const s of pair) {
      const u=x+s*.661;
      box(u,-.277,5.424,.152,.092,.931,ink);
      box(u,-.185,5.368,.096,1.989,.103,iron);
      bar([u,-.153,5.823],[u,.214,5.389],.064,zinc);
      for(let i=0;i<8;i++)box(u,.23+i*.165,5.425,.037,.045,.011,ink);
      box(u,.608,5.466,.14,.074,.213,orange);
      box(u,.682,5.562,.14,.083,.036,orange);
      for(const v of [5.018,5.837])box(u,-.185,v,.049,.021,.049,chrome);
      bar([u,1.395,5.368],[x+s*.386,1.756,5.368],.072,orange);
    }
    box(x,1.734,5.368,1.468,.084,.109,zinc);
    if(level===3) cable(k,x);
  }
  // Olympic shaft and chalked grip sections. At level one the bumper plates
  // rest on the floor. The upgraded bar rests in the two forward cups.
  bar([x-1.13,y,5.5],[x+1.13,y,5.5],.047,chrome);
  for(const s of pair) {
    box(x+s*.362,y-.027,5.5,.23,.054,.054,zinc);
    box(x+s*.547,y-.029,5.5,.028,.058,.058,paper);
    for(let j=0;j<(level>1?3:1);j++)
      round(x+s*(.842+j*.083),y,5.5,.058,.231,.233,[ink,'#98412a',ink][j]);
    const u=x+s*(level>1?1.059:.896);
    round(u,y,5.5,.023,.138,.138,orange);
    round(u+s*.017,y,5.5,.023,.065,.065,zinc);
  }
  rower(k,x,6.659);
}

function cable({box,bar,round},x) {
  const z=5.041;
  box(x,-.32,z,.624,.105,.319,iron);
  for(const s of pair) {
    box(x+s*.24,-.215,z,.062,2.204,.094,brass);
    box(x+s*.128,-.215,z,.024,1.274,.024,chrome);
    bar([x+s*.24,1.985,z],[x+s*.24,1.781,5.368],.054,zinc);
  }
  for(let j=0;j<9;j++)box(x,-.215+j*.077,z,.383,.069,.202,ink);
  box(x+.035,.116,z+.13,.13,.042,.084,orange);
  box(x,1.989,5.33,.209,.09,.745,iron);
  for(const v of [z,5.615]) {
    round(x,1.924,v,.057,.095,.095,ink);
    round(x+.054,1.924,v,.014,.045,.045,chrome);
    bar([x,.478+(v===z?0:.91),v],[x,1.925,v],.019,chrome);
  }
  box(x,1.347,5.615,.774,.046,.046,zinc);
  for(const s of pair)
    bar([x+s*.379,1.377,5.615],[x+s*.545,1.282,5.615],.065,ink);
}

function rower({box,round,bar,lit},x,z) {
  const u=x+.723;
  for(const v of [x-.882,u]) {
    box(v,-.32,z,.084,.077,.626,iron);
    box(v,-.243,z,.066,.246,.129,zinc);
    for(const s of pair)box(v,-.32,z+s*.291,.101,.088,.084,ink);
  }
  box(x-.174,-.043,z,1.55,.104,.132,zinc);
  box(x-.174,.061,z,1.55,.016,.093,chrome);
  box(x-.476,.077,z,.202,.064,.151,iron);
  round(x-.476,.151,z,.168,.071,.219,ink);
  for(const s of pair) {
    const v=z+s*.149;
    bar([x+.211,-.144,v],[x+.34,.174,v],.072,ink,.148);
    box(x+.277,.015,v,.119,.053,.16,orange);
  }
  // Flywheel shroud, inset fan grille, damper dial and split-time monitor.
  round(u,.072,z,.278,.278,.136,'#c75429');
  round(u,.072,z+.101,.219,.219,.068,ink);
  for(let i=0;i<10;i++) {
    const a=tau*i/10;
    bar([u,.072,z+.169],[u+.211*Math.cos(a),.072+.211*Math.sin(a),z+.119],.019,zinc);
  }
  round(u,.072,z+.17,.067,.067,.024,brass);
  bar([u,.217,z],[x+.435,.48,z],.038,iron);
  box(x+.435,.454,z,.124,.068,.216,ink);
  lit(x+.435,.522,z,.081,.008,.163,'#91d6c1');
  box(x+.311,.193,z,.042,.046,.418,iron);
  bar([x+.31,.209,z],[u,.129,z],.023,zinc);
}

function bath(k,level) {
  const {box,tube,bar,round,shine}=k,x=-5.46,z=6.48;
  if(!level) {
    pegs(k,x,z,.779,.752);
    // A capped supply line and an open survey circle in the snow.
    for(let i=0;i<16;i++) {
      const a=i*tau/16;
      box(x+.846*Math.sin(a),-.452,z+.846*Math.cos(a),.248,.016,.032,pine,a);
    }
    tube(x-.972,-.46,z,.057,.216,iron);
    tube(x-.972,-.244,z,.075,.044,orange);
    return;
  }
  // Recessed surface below the coping. Staves extend above the waterline.
  tube(x,-.46,z,.833,.814,'#71402c');
  for(const y of [-.32,.124,.296])tube(x,y,z,.907,.054,iron);
  for(let i=0;i<24;i++) {
    const a=i*tau/24;
    box(x+.832*Math.sin(a),-.46,z+.832*Math.cos(a),.218,.89,.089,
      ['#ac6738','#bf7746','#8d512f','#bd6c3b','#bc8051'][i%5],a);
    box(x+.831*Math.sin(a),.43,z+.831*Math.cos(a),.218,.064,.174,
      i%4?'#e5ab6a':'#d9995b',a);
    if(i%3===0)round(x+.828*Math.sin(a),.494,z+.828*Math.cos(a),.019,.009,.019,iron);
  }
  tube(x,.354,z,.832,.023,level===2?'#32a8b3':'#328593');
  for(let i=0;i<17;i++) {
    const a=i*2.4,r=.154+(i%7)*.075;
    round(x+r*Math.sin(a),.377,z+r*Math.cos(a),.124,.006,.019,i%3?'#61c6cf':'#b1e2de',a);
  }
  // Slatted stairs and a continuous handrail with brass socket flanges.
  for(const s of pair) {
    box(x+s*.333,-.46,z+1.163,.085,.131,.493,cedar);
    box(x+s*.333,-.329,z+1.036,.085,.19,.242,cedar);
  }
  for(let i=0;i<4;i++)box(x,i<2?-.139:-.329,z+.984+.122*i,.82,.049,.111,i%2?pine:cedar);
  for(const [v,y] of [[.984,-.09],[1.35,-.28]]) {
    tube(x+.331,y,z+v,.057,.029,brass);
    tube(x+.331,y+.029,z+v,.025,.808,chrome);
  }
  bar([x+.331,.748,z+.984],[x+.331,.558,z+1.35],.054,chrome);
  shine(x,.69,z,.72,'54,174,205');
  if(level===2)pump(k,x,z);
}

function pump({box,tube,round,bar,lit},x,z) {
  // Outboard filter pot and motor on feet, with separate supply and return.
  const u=x-1.277;
  box(u,-.46,z,.574,.114,.916,iron);
  tube(u,-.346,z-.193,.216,.766,'#467279');
  for(const y of [-.276,.273,.391])tube(u,y,z-.193,.226,.036,zinc);
  tube(u,.427,z-.193,.171,.05,ink);
  tube(u,.477,z-.193,.078,.047,brass);
  box(u,-.346,z+.213,.422,.414,.312,'#436a6f');
  for(let j=0;j<5;j++)box(u-.162+.081*j,.068,z+.213,.052,.055,.302,iron);
  box(u,.123,z+.215,.261,.097,.229,ink);
  lit(u,.22,z+.244,.155,.009,.048,mint);
  round(u,.134,z+.384,.093,.094,.031,ink);
  round(u,.134,z+.408,.076,.077,.013,paper);
  bar([u,.134,z+.421],[u+.042,.171,z+.421],.013,orange);
  for(const s of pair) {
    const v=z+s*.181;
    box(x-.986,s<0?.195:-.092,v,.22,.091,.091,chrome);
    box(x-.936,s<0?.174:-.113,v,.069,.133,.133,brass);
    for(let i=0;i<6;i++)
      round(x-.493+.084*Math.cos(i),.389,v+.073*Math.sin(i),.051,.022,.041,i%2?frost:'#97e0df');
  }
}

function coaching(k,level) {
  const {box,round,bar,lit,shine}=k,x=.981,z=5.373;
  if(!level) {
    pegs(k,1.03,5.78,.489,.463);
    box(x,-.46,z,.284,.163,.186,iron);
    box(x,-.297,z,.306,.043,.213,brass);
    box(x,-.254,z,.126,.007,.039,ink);
    return;
  }
  const powered=level===2;
  for(const s of pair) {
    const u=x+s*.482;
    box(u,-.46,z,.137,.081,.575,iron);
    box(u,-.379,z,.085,1.636,.096,powered?zinc:cedar);
    bar([u,-.379,z+.252],[u,.184,z+.031],.048,iron);
  }
  box(x,.294,z+.088,1.197,.954,.089,powered?ink:'#694334');
  if(!powered) {
    // Clip-on scorecard, ring diagram and movable round markers.
    box(x,.351,z+.137,1.096,.84,.024,'#d9bc84');
    box(x-.258,.398,z+.152,.482,.714,.015,paper);
    for(let i=0;i<6;i++)box(x-.253,.452+i*.112,z+.162,.392,.019,.006,iron);
    box(x-.258,1.078,z+.17,.232,.078,.031,zinc);
    for(const [j,c] of [ink,paper,orange].entries())
      round(x+.277,.827,z+.156+j*.015,.221-j*.077,.221-j*.077,.013,c);
    for(const s of pair)round(x+.28+s*.107,.49,z+.162,.047,.048,.018,s<0?orange:iron);
    box(x,1.248,z+.073,1.262,.048,.221,pine);
  } else {
    // Sealed electronics, sun hood, cycle graph and second time display.
    box(x,-.46,z,.659,.383,.398,'#43585f');
    box(x,-.077,z,.688,.048,.422,ink);
    for(const s of pair)box(x+s*.225,-.297,z+.205,.083,.162,.016,brass);
    bar([x+.192,-.029,z],[x+.192,.309,z],.036,ink);
    box(x,.29,z+.142,1.212,1.076,.122,ink);
    box(x,.38,z+.209,1.077,.869,.014,'#113441');
    for(const s of pair)box(x+s*.575,.341,z+.258,.053,.979,.137,iron);
    box(x,1.366,z+.148,1.266,.064,.374,zinc);
    lit(x,.493,z+.22,.942,.018,.012,'#509b97');
    for(let i=0;i<8;i++)
      lit(x-.409+i*.116,.525,z+.223,.072,.092+((i*3)%7)*.052,.014,i===2?'#ffa853':mint);
    for(const s of pair)lit(x+s*.239,1.04,z+.223,.37,.073,.014,s<0?mint:'#ffb359');
    shine(x,.913,z+.237,.38,'42,199,229');
  }
  // Three splayed legs clear the score board footing. Scope points downrange.
  const u=.963,v=6.29;
  for(const [du,dv] of [[-.33,.267],[.36,.241],[-.048,-.329]]) {
    bar([u,.329,v],[u+du,-.41,v+dv],.044,zinc);
    box(u+du,-.46,v+dv,.083,.062,.084,ink);
  }
  box(u,.307,v,.146,.127,.14,iron);
  const a=1.889;
  for(const [t,w,c] of [[-.245,.073,ink],[-.152,.083,zinc],[-.068,.106,iron],
    [.026,.116,'#647665'],[.113,.126,iron],[.203,.152,'#647665'],[.284,.163,ink],[.331,.123,'#4297ad']])
    round(u+t*Math.sin(a),.49,v+t*Math.cos(a),w,w,.082,c,a);
}

// A visitor may not have built the same stations. Paint only the occupied
// equipment over their lodge, without granting upgrades or rebuilding it.
export function guestEquipment(tools,id){
  if(id==='tub')bath(offset(tools,5.46,.35,-6.48),1);
  else rower(offset(tools,0,.49,0),0,0);
}
