// Assigned exits only. Everything above ankle height stays beside the
// walking lane. Names, trigger circles, fees and schedules live in the map.
import {THREE,matrixAt} from './surface.js';

const rust='#954524',cream='#eee3c5',slate='#31414b',iron='#19242b',oak='#724327',zinc='#aebbb9',
  worn='#607172',brass='#c88d39',red='#ae3525',amber='#f3af35',pine='#305949',blue='#2c6180';
const routes={
  mall:{coach:['road',amber,'city'],ring:['arm',slate,'shunt'],forest:['trail',blue,'compass'],loop:['mail',red,'parcel'],service:['shaft',pine,'exhaust']},
  tram:{front:['road',red,'city'],west:['arm',amber,'shunt'],east:['arm',blue,'shunt'],steam:['shaft',rust,'exhaust']},
  garrison:{
    'g-north':['arm',red,'customs'],'g-south':['mail',brass,'parcel'],
    'g-west':['road',blue,'city'],'g-east':['arm',pine,'guard'],
    'g-survey':['trail',rust,'compass'],'g-toll':['trail',oak,'cache']
  },
  blackpine:{
    firetrail:['trail',rust,'axe'], ford:['ford',blue,'gauge'], trailhead:['trail',pine,'compass'],
    haul:['arm',amber,'haul'], resupply:['stop',pine,'radio'], outfitter:['stop',oak,'pack']
  },
  checkpoint:{
    'north-gate':['arm',red,'customs'], 'south-gate':['arm',blue,'guard'],
    'smuggler-cut':['trail',slate,'cache'], 'rail-siding':['rail',red,'siding'],
    cutoff:['mail',red,'post'], 'customs-lane':['arm',pine,'customs'], 'city-limit':['road',blue,'city']
  },
  freight:{
    west:['rail',rust,'line'], east:['arm',amber,'shunt'], union:['rail',blue,'coach'],
    north:['mail',brass,'parcel'], 'depot-gate':['rail',slate,'foundry'], slip:['dock',blue,'slipway']
  },
  mill:{
    paper:['road',pine,'paper'], steps:['trail',oak,'chapel'], barge:['dock',rust,'grain'],
    ash:['trail',slate,'ash'], bus:['stop',red,'bus'], skiff:['dock',pine,'skiff']
  },
  quarry:{cut:['survey',amber,'survey'],lift:['lift',amber,'hoist'],
    pass:['mine',red,'blast'],rail:['rail',amber,'skip'],slope:['mine',rust,'tailings'],truck:['arm',brass,'truck']},
  relay:{
    east:['alpine',pine,'tractor'],north:['alpine',red,'summit'],saddle:['alpine',amber,'col'],
    south:['stop',blue,'pack'],traverse:['alpine',blue,'traverse'],west:['flight',red,'rescue']
  },
  resort:{
    'coach-road':['stop',pine,'coach'],creek:['alpine',blue,'creek'],cutoff:['ski',red,'slalom'],
    'last-gondola':['ski',rust,'gondola'],piste:['ski',pine,'birch'],poacher:['alpine',slate,'poacher'],
    'ridge-path':['alpine',brass,'ridge']
  },
  tunnels:{
    'air-shaft':['shaft',amber,'exhaust'],airlock:['shaft',blue,'intake'],cutoff:['shaft',rust,'cable'],
    drift:['mine',blue,'drift'],'east-portal':['mine',amber,'east'],'old-drain':['shaft',pine,'drain'],
    'west-portal':['mine',red,'west']
  }
};
const barrel=new THREE.CylinderGeometry(.5,.5,1,12),disc=barrel.clone().rotateX(Math.PI/2);
const rim=new THREE.TorusGeometry(.415,.085,6,18),coil=rim.clone().rotateX(-Math.PI/2);
const both=[-1,1];

export function exitFurniture(b,mapId,e) {
  const route=routes[mapId]?.[e.id];
  if(!route)return false;
  const [family,paint,detail]=route,r=e.radius,L=r*.68,Z=-r*.61;
  const lit=e.require?.fee?'#76d6ff':e.require?.after?'#ffd276':'#80ffbe';
  const box=(x,y,z,w,h,d,c,a=0,f=42)=>{
    const u=b.uv.length;
    b.box(e.x+x,y,e.y+z,w,h,d,c,a,.17);b.finish(u,f);
  };
  const add=(geo,x,y,z,w,h,d,c)=>b.add(geo,matrixAt(e.x+x,y,e.y+z,w,h,d),c,.14);
  const post=(x,y,z,d,h,c)=>add(barrel,x,y+h/2,z,d,h,d,c);
  const rod=(a,h,z,x,y,t,w,c)=>b.limb([e.x+a,h,e.y+z],[e.x+x,y,e.y+t],w,c);
  const board=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,51);
  const trail=['trail','ford','alpine','ski'].includes(family);
  const pier=family==='dock';
  // The existing bloom point sits at the top of the right lamp.
  function beacon(x,side){
    const y=pier?.075:0;
    if(!pier)box(x,0,Z,.344,.067,.32,trail?oak:iron);
    if(trail){
      board(x,y,Z,.18,.61,.186,side<0?'#775439':'#875f3d');
      box(x,.31,Z,.197,.127,.202,paint);
    }else{
      post(x,y,Z,.18,.58,iron);
      post(x,.18,Z,.19,.294,paint);
      for(const h of [.184,.396])post(x,h,Z,.194,.047,cream);
    }
    post(x,.554,Z,.257,.066,slate);
    post(x,.62,Z,.204,.197,lit);
    for(const t of both)for(const k of both)box(x+t*.077,.619,Z+k*.078,.018,.2,.018,iron);
    post(x,.819,Z,.261,.048,iron);post(x,.867,Z,.15,.018,lit);
  }
  function arrow(x,y,z,dir){
    box(x,y,z,.28,.047,.018,cream);
    for(const s of both)rod(x+.16*dir,y+.023,z,x+.064*dir,y+.023+s*.089,z,.044,cream);
  }
  function ticket(x,colour){
    const z=Z+.62;
    x-=Math.sign(x)*.32;
    box(x,0,z,.293,.58,.235,iron);
    box(x,.46,z,.412,.619,.346,colour);
    box(x,.521,z+.178,.318,.462,.025,slate);
    box(x,.864,z+.2,.255,.071,.016,lit);
    box(x,.63,z+.2,.215,.036,.018,iron);
    for(let i=0;i<3;i++)box(x-.086+i*.086,.746,z+.204,.049,.039,.02,zinc);
    box(x,1.08,z,.447,.053,.396,worn);
    box(x,1.134,z,.284,.021,.26,colour);
  }
  if(pier){
    const half=detail==='slipway'?1.14:1.37;
    for(const s of both){
      board(s*L,0,0,.352,.078,.448,oak);
      board(s*L,0,Z+.534,.46,.068,.496,oak);
    }
    for(let j=0;j<10;j++){
      const z=(j-4.5)*r*.179;
      board(0,0,z,half*2,.068,r*.169,[oak,'#926544','#825536','#846043'][j%4]);
      for(const s of both)post((half-.106)*s,.068,z,.045,.012,iron);
    }
    for(const s of both){
      board(s*L,0,Z,.344,.085,.34,oak);
      post(s*L,0,.06,.297,.31,iron);
      post(s*L,.31,.06,.404,.084,paint);
      for(let j=0;j<3;j++)add(coil,s*L,.157+j*.052,.06,.4,.28,.4,j%2?brass:cream);
    }
  }
  for(const s of both)beacon(s*L,s);
  if(['mine','shaft','flight','alpine','ski'].includes(family)){
    mountainRoute({box,board,post,add,rod,arrow,ticket,L,Z,lit,paint,detail,family});
  }else if(trail){
    const x=-L;
    board(x,.68,Z-.125,.107,.758,.104,oak);
    board(x,1.036,Z-.056,.733,.325,.083,paint);
    arrow(x,1.176,Z-.005,1);
    board(x,1.36,Z-.068,.802,.048,.177,oak);
    if(detail==='gauge'){
      board(L,0,Z+.428,.142,1.29,.095,cream);
      for(let j=0;j<8;j++)box(L+.018,.066+j*.151,Z+.482,j%2?.108:.062,.061,.022,red);
      for(let i=0;i<4;i++)board(0,0,(i-1.5)*.27,1.42,.044,.217,i%2?'#664738':'#725243');
    }else if(detail==='axe'){
      rod(L-.2,.067,Z+.29,L+.114,1.051,Z+.147,.068,'#b78146');
      box(L+.06,.94,Z+.16,.383,.161,.094,red);
      box(L-.13,.919,Z+.16,.071,.208,.11,zinc);
      post(L,.01,Z+.41,.362,.234,oak);post(L,.244,Z+.41,.348,.023,'#c9975c');
    }else if(detail==='compass'){
      board(L,0,Z+.48,.135,.79,.136,oak);
      box(L,.784,Z+.48,.549,.042,.493,slate);
      add(coil,L,.835,Z+.48,.417,.31,.417,brass);
      box(L,.838,Z+.48,.038,.029,.34,cream,.49);
    }else if(detail==='chapel'){
      for(let j=0;j<3;j++)box(0,0,.4-.36*j,1.55,.034+j*.02,.345,['#89827b','#a49b8b','#948b7e'][j]);
      box(L,0,Z+.464,.3,.469,.312,worn);
      box(L,.43,Z+.464,.094,.738,.103,oak);
      box(L,.89,Z+.464,.445,.106,.122,oak);
    }else{
      const colours=detail==='ash'?['#5c544e','#4b4540','#8b8373']:['#485341','#665a4a','#877962'];
      for(let j=0;j<3;j++)box(L,.167*j,Z+.47,.42-j*.087,.172,.369-.036*j,colours[j],j*.46);
      if(detail==='cache')add(coil,L,.543,Z+.47,.266,.29,.266,brass);
      else box(L,.504,Z+.47,.055,.588,.053,red);
    }
  }else if(pier){
    // A high-contrast life ring with a grab rope and four white bands.
    board(-L,0,Z-.15,.108,1.46,.116,oak);
    add(rim,-L,1.178,Z-.037,.642,.642,.706,'#ef531d');
    for(const s of both){
      box(-L+.266*s,1.122,Z-.038,.125,.109,.133,cream);
      box(-L,1.117+.265*s,Z-.038,.106,.125,.133,cream);
    }
    const x=L,z=Z+.534;
    if(detail==='skiff')ticket(L,paint);
    else if(detail==='grain'){
      for(const s of both)rod(x-.2,.165,z+s*.113,x+.2,.165,z+s*.113,.27,'#c19c6a');
      rod(x-.21,.406,z,x+.21,.406,z,.273,'#d6b888');
    }else{
      box(x,0,z,.443,.29,.405,slate);
      add(disc,x,.362,z,.325,.325,.353,brass);
      for(const s of both)add(disc,x,.362,z+s*.19,.403,.403,.038,iron);
      rod(x,.42,z+.24,x+.148,.56,z+.24,.043,zinc);
    }
  }else if(family==='rail'){
    // No new rail stubs across the walking path. A point lever and aspect
    // signal mark the platform without cutting through existing tracks.
    const z=Z+.765;
    post(-L,0,z,.108,1.391,slate);
    box(-L,1.062,z,.376,.774,.191,iron);
    for(let i=0;i<3;i++){
      add(disc,-L,1.196+i*.246,z+.112,.163,.163,.037,i===0?lit:i===1?'#784e17':'#862b1a');
      box(-L,1.28+i*.246,z+.162,.243,.034,.199,worn);
    }
    box(-L,1.827,z,.402,.043,.244,paint);
    if(detail==='coach')ticket(L,paint);
    else{
      box(L,0,z,.47,.112,.435,iron);
      add(disc,L,.205,z,.318,.318,.285,worn);
      rod(L,.21,z,L-.244,.784,z,.064,iron);
      add(disc,L-.244,.794,z,.232,.232,.115,paint);
      box(L-.244,.758,z+.064,.182,.071,.018,cream);
      if(detail==='foundry')for(const s of both)box(L+s*.167,.11,z+.208,.068,.14,.118,amber);
    }
  }else if(family==='lift'){
    for(const s of both){
      box(s*L,0,Z-.18,.172,2.249,.169,iron);
      box(s*L,.83,Z-.091,.126,1.333,.048,amber);
      for(let j=0;j<5;j++)box(s*L,1+j*.217,Z-.055,.13,.084,.026,slate);
    }
    box(0,2.131,Z-.166,L*2+.33,.22,.206,amber);
    for(let i=-3;i<=3;i++)box(i*.36,2.145,Z-.052,.154,.184,.024,iron);
    for(const s of both)add(disc,s*L,2.282,Z-.035,.372,.372,.143,slate);
    ticket(L,amber);
    for(const s of both)box(0,.003,s*.654,2,.023,.084,amber);
  }else if(family==='survey'){
    for(let j=0;j<3;j++){
      const t=j*2*Math.PI/3;
      rod(-L+.349*Math.cos(t),.03,Z+.41+.345*Math.sin(t),-L,1.152,Z+.41,.046,'#e77923');
    }
    box(-L,1.129,Z+.41,.283,.281,.266,amber);
    add(disc,-L,1.279,Z+.552,.161,.161,.055,iron);
    box(L,0,Z+.46,.103,1.548,.095,cream);
    for(let i=0;i<6;i++)box(L,i*.262,Z+.46,.112,.119,.105,red);
  }else {
    roadStop({box,post,add,rod,arrow,ticket,L,Z,lit,paint,detail,family});
  }
  return true;
}

function roadStop({box,post,add,rod,arrow,ticket,L,Z,lit,paint,detail,family}){
  const z=Z+.748;
  if(family==='arm'){
    // Park the striped arm upright beside its gearbox.
    box(-L,0,z,.354,.78,.386,paint);
    box(-L,.693,z,.384,.228,.435,slate);
    add(disc,-L,.809,z+.21,.231,.231,.111,zinc);
    for(let i=0;i<6;i++)box(-L,.921+i*.194,z,.135,.194,.12,i%2?cream:red);
    box(-L,2.085,z,.147,.033,.135,iron);
    if(detail==='shunt'||detail==='haul'){
      for(let j=0;j<2;j++){
        const y=z+.541*j;
        box(L,0,y,.388,.067,.414,iron);
        for(let k=0;k<4;k++)post(L,.066+.127*k,y,.283-.06*k,.127,k===2?cream:'#d96122');
      }
      if(detail==='shunt')box(L,.565,z,.124,.095,.12,lit);
    }else ticket(L,paint);
    if(detail==='guard')box(L-.32,1.142,Z+.62,.058,.47,.058,iron);
    return;
  }
  if(family==='mail'){
    // Parcel collection hatch below the pickup schedule.
    box(-L,0,z,.57,.121,.469,iron);
    box(-L,.121,z,.525,1.061,.439,paint);
    box(-L,1.182,z,.571,.077,.481,slate);
    box(-L,.941,z+.228,.424,.072,.043,iron);
    box(-L,.996,z+.244,.451,.059,.091,cream);
    box(-L,.332,z+.228,.369,.401,.035,slate);
    box(-L,.486,z+.25,.197,.05,.043,zinc);
    if(detail==='parcel')ticket(L,paint);
    else{
      post(L,0,z,.09,1.157,slate);
      box(L,.975,z,.405,.46,.07,cream);
      for(let j=0;j<4;j++)box(L,1.04+j*.097,z+.039,j===3?.367:.253,.044,.019,j===3?red:iron);
    }
    return;
  }
  // Enamel road plates and boarding stops. Keep a low profile on the
  // camera side and leave both approaches clear.
  const x=-L;
  post(x,0,z,.088,1.486,zinc);
  if(family==='road'){
    box(x,1.12,z,.803,.454,.071,cream);
    box(x,1.152,z+.039,.744,.39,.015,paint);
    arrow(x,1.319,z+.061,detail==='city'?-1:1);
    box(L,0,z,.415,.67,.36,slate);
    box(L,.545,z,.429,.106,.368,paint);
    for(let i=0;i<4;i++)box(L,.373+i*.039,z+.193,.268,.019,.031,iron);
  }else{
    add(disc,x,1.396,z,.487,.487,.078,cream);
    add(disc,x,1.396,z+.045,.399,.399,.026,paint);
    box(x,1.27,z+.067,.066,.248,.023,cream);
    box(x,1.367,z+.067,.23,.058,.024,cream);
    if(detail==='pack')ticket(L,paint);
    else{
      box(L,.069,z,.382,.486,.341,paint);
      box(L,0,z,.404,.087,.373,iron);
      box(L,.553,z,.401,.071,.366,worn);
      if(detail==='radio'){
        box(L,.628,z,.325,.184,.249,slate);
        box(L,.679,z+.131,.166,.075,.022,lit);
        post(L+.119,.81,z,.028,.502,iron);
      }else{
        box(L,.181,z+.186,.295,.299,.017,cream);
        for(let i=0;i<3;i++)box(L,.239+i*.079,z+.206,.207,.026,.017,slate);
      }
    }
  }
}

// Mountain rescue, winter trails and underground egress. Keep the right
// light clear and mount route-specific hardware beside the entry lane.
function mountainRoute({box,board,post,add,rod,arrow,ticket,L,Z,lit,paint,detail,family}){
  const z=Z+.715,ice='#d9e6e5',orange='#e76124';
  function stake(x,h){
    box(x,0,z,.114,h,.108,cream);
    for(let j=0;j<4;j++)box(x,h-.17-j*.268,z,.12,.119,.114,paint);
    box(x,h,z,.141,.048,.133,slate);
  }
  function winding(x,h,colour){
    box(x,0,z,.411,h,.37,slate);
    add(disc,x,h+.175,z,.375,.375,.25,colour);
    for(const s of both)add(disc,x,h+.175,z+.138*s,.46,.46,.045,iron);
    add(disc,x,h+.175,z+.175,.145,.145,.046,zinc);
    rod(x,h+.175,z+.204,x+.126,h+.305,z+.204,.043,cream);
  }
  if(family==='flight'){
    // Rescue pad and a fabric windsock sloping away from its mouth.
    add(coil,0,.023,0,2.26,.132,2.26,cream);
    for(const s of both)box(s*.334,.017,0,.155,.023,1.079,cream);
    box(0,.017,0,.583,.024,.15,cream);
    post(-L,0,z,.086,2.026,zinc);
    for(let i=0;i<5;i++){
      const d=.31-i*.036;
      add(disc,-L,1.927-i*.074,z+.217*i,d,d,.26,i%2?cream:orange);
    }
    box(L,0,z,.545,.596,.432,red);
    box(L,.596,z,.57,.082,.456,cream);
    box(L,.223,z+.222,.355,.104,.021,cream);box(L,.095,z+.222,.104,.355,.021,cream);
    return;
  }
  if(family==='mine'){
    const timber=detail==='drift', overhead=['west','east','drift'].includes(detail);
    for(const s of both){
      const x=s*L;
      box(x,0,z,.392,.178,.387,slate);
      board(x,.147,z,.213,overhead?2.048:1.422,.227,timber?oak:iron);
      for(let j=0;j<4;j++)box(x,.223+j*.255,z,.222,.11,.24,j%2?paint:cream);
      box(x,1.341,z+.143,.259,.234,.072,paint);
      box(x,1.383,z+.187,.162,.131,.032,lit);
    }
    if(overhead){
      board(0,2.104,z,2*L+.391,.23,.322,timber?'#a67a47':slate);
      for(let j=-3;j<=3;j++)box(j*.234,2.125,z+.168,.132,.184,.018,j%2?cream:paint);
      for(const s of both)box(s*L,2.098,z,.292,.265,.355,iron);
      if(timber)for(let i=0;i<4;i++)board(0,.001,z-.58+i*.413,L*1.43,.031,.17,oak);
      else for(const s of both)box(0,.004,s*.39,L*1.32,.018,.09,paint);
    }else{
      // Blasting pennants or the reflective boards down the haul slope.
      for(const s of both){
        box(s*L,1.562,z,.06,.53,.061,zinc);
        if(detail==='blast'){
          for(let j=0;j<5;j++)box(s*(L-.044-j*.081),1.755+j*.032,z,.083,.335-j*.064,.035,orange);
        }else{
          box(s*L,1.659,z,.509,.366,.08,paint);
          arrow(s*L,1.813,z+.059,-s);
        }
      }
      if(detail==='blast')for(const s of both)box(s*L,.002,z+.386,.448,.023,.131,orange);
    }
    return;
  }
  if(family==='shaft'){
    if(detail==='cable'){
      winding(-L,.463,brass);
      for(const s of both){
        rod(-L+s*.154,.735,z,-L+s*.154,2.133,z,.053,zinc);
        post(L+s*.128,0,z-.388,.076,2.21,slate);
      }
      add(disc,-L,2.108,z,.396,.396,.167,iron);
      add(rim,-L,2.108,z+.088,.355,.355,.245,orange);
      ticket(L,paint);
    }else{
      const drain=detail==='drain',x=-L;
      box(x,0,z,.686,.73,.468,slate);
      box(x,.669,z,.746,.782,.493,paint);
      add(disc,x,1.071,z+.269,.646,.646,.078,iron);
      if(drain){
        add(rim,x,1.071,z+.337,.593,.593,.401,red);ticket(L,paint);
        for(let j=-4;j<=4;j++)box(0,.002,j*.134,1.267,.036,.088,worn);
      }else{
        stake(L,detail==='intake'?1.636:1.959);
        for(let j=-1;j<=1;j++)box(L,1.22+j*.221,z+.087,.278,.084,.087,paint);
      }
      const count=drain?4:7;
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count;
        rod(x,1.071,z+.336,x+.266*Math.sin(a),1.071+.266*Math.cos(a),z+.336,drain?.038:.093,drain?red:zinc);
      }
      add(disc,x,1.071,z+.382,.151,.151,.073,brass);
      box(x,1.451,z,.78,.058,.555,worn);
      for(let j=-2;j<=2;j++)box(x+.123*j,1.509,z,.046,.023,.38,iron);
    }
    return;
  }
  const x=-L;
  // Enamel alpine direction sign with separate snow cap and route blaze.
  board(x,0,z,.126,1.587,.117,oak);
  board(x,1.053,z+.077,.714,.341,.088,paint);
  board(x,1.397,z+.074,.738,.058,.135,ice);
  arrow(x,1.202,z+.129,detail==='traverse'||detail==='ridge'?-1:1);
  if(family==='ski'){
    if(detail==='gondola'){
      ticket(L,paint);
      post(x,1.515,z,.064,.61,iron);
      add(disc,x,2.023,z,.572,.572,.095,cream);
      box(x,1.865,z+.061,.352,.292,.055,red);
      box(x,1.997,z+.092,.288,.118,.024,iron);
    }else{
      for(const s of both){
        const a=L+.115*s,h=detail==='birch'?1.492:1.712;
        board(a,0,z,.138,h,.087,s<0?paint:orange);
        box(a,.562,z+.065,.097,.318,.093,iron);
        rod(a,h-.049,z,a,h+.14,z+.113,.087,cream);
      }
      board(L,0,z,.459,.156,.271,slate);
    }
  }else if(detail==='poacher')ticket(L,slate);
  else if(detail==='tractor'){
    post(L,0,z,.099,.677,iron);
    add(rim,L,.792,z,.685,.685,1.098,iron);
    for(const s of both)rod(L,.792,z,L+s*.237,.792,z,.052,zinc);
    rod(L,.792,z,L,.555,z,.052,zinc);
  }else if(detail==='ridge'||detail==='summit'){
    for(let j=0;j<4;j++)box(L,j*.157,z,.498-.076*j,.159,.418-.043*j,j%2?worn:slate,j*.45);
    post(L,.615,z,.057,1.15,zinc);
    box(L-.182,1.457,z,.362,.233,.031,paint);
    if(detail==='summit')box(L-.194,1.547,z,.337,.047,.046,cream);
  }else{
    stake(L,detail==='col'?2.043:1.68);
    if(detail==='creek'){
      for(let j=0;j<5;j++)board(0,.001,j*.274-.576,1.574,.038,.244,j%2?oak:'#9a7958');
      for(const s of both)board(s*.718,.04,0,.083,.038,1.366,ice);
    }else if(detail==='traverse'){
      post(L,0,z+.785,.093,.744,iron);
      rod(L,.711,z,L,.594,z+.414,.043,brass);
      rod(L,.594,z+.414,L,.711,z+.785,.043,brass);
    }else add(disc,L,1.801,z+.083,.326,.326,.052,orange);
  }
}
