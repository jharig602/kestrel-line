// Metres. Local +Z faces the cutaway. Each work order retains its own floor
// area in every state. Only powered screens, lamps and status lights emit.
const ink='#192228',black='#252d31',iron='#3e494d',steel='#829297',chrome='#c1c9c4',
  brass='#c69650',gold='#e8bd70',oak='#965e35',walnut='#71472f',canvas='#666f55',
  cream='#e6d8b8',red='#ae4831',blue='#30617a',green='#41635d',sides=[-1,1];
const stations=[
  ['press',10.51,-3.63,press],['sewing',7.57,4.52,sewing],['armory',10.42,-.31,armory],
  ['bench',7.69,-3.69,bench],['miner',4.28,-1.28,miner],['radio',1.23,-3.62,radio]
];

export function workshopKit(tools,levels){
  for(const [key,x,z,drawStation] of stations)drawStation(local(tools,x,z),levels[key]||0,tools);
}
function local(t,x,z){
  const pt=([a,b,c])=>[x+a,b,z+c];
  const move=f=>(a,b,c,...args)=>f(x+a,b,z+c,...args);
  const box=move(t.box),tube=move(t.tube),round=move(t.round),lit=move(t.lit),shine=move(t.shine);
  const bar=(a,b,...args)=>t.bar(pt(a),pt(b),...args);
  const bend=(path,w,c)=>{for(let i=1;i<path.length;i++)bar(path[i-1],path[i],w,c);};
  function hoop(a,b,c,r,w,col,side=false,n=16){
    const points=[];
    for(let i=0;i<=n;i++){
      const u=2*i*Math.PI/n,p=r*Math.cos(u),q=r*Math.sin(u);
      points.push(side?[a,b+q,c+p]:[a+p,b+q,c]);
    }
    bend(points,w,col);
  }
  // Corners have their own iron feet. Narrow edge bands cap the end grain.
  function top(w,d,frame,boards,brace=true){
    for(const s of sides){
      const x=s*(w/2-.093);
      for(const a of sides){
        const z=a*(d/2-.092);
        box(x,0,z,.098,.041,.098,iron);box(x,.115,z,.071,.595,.071,frame);
        box(x,.041,z,.081,.074,.081,steel);
        tube(x,.82,z,.013,.006,steel);
      }
      box(x,.192,0,.061,.076,d-.18,frame);
      box(x,.71,0,.105,.045,d-.066,frame);
      box(0,.63,s*(d/2-.093),w-.255,.099,.054,frame);
      if(brace)bar([x,.225,-d*.5+.13],[x,.673,d*.5-.126],.046,frame);
      box(s*(w/2-.015),.755,0,.03,.065,d,frame);
    }
    for(let i=0;i<5;i++){
      const z=(i-2)*d/5;
      box(0,.755,z,w-.06,.065,d/5-.003,boards[i%boards.length]);
      // End grain cuts, wear at the tool edge and interrupted amber fibres.
      for(const s of sides){
        const u=s*(w*.5-.068),v=z+d*(i%2?.038:-.026);
        box(u,.82,v,.076,.002,.009,walnut);
        box(u-s*.073,.82,v+.013,.112,.002,.004,'#ba8d63');
      }
    }
    for(let k=-2;k<=2;k++){
      box(k*w*.176,.82,d*.493,.136,.003,.007,k%2?'#c69a72':walnut);
      box(k*w*.176,.781,d*.5+.001,.124,.009,.003,k%2?'#95643c':'#774d2f');
    }
  }
  // Latches, lid lip, rubber feet and a folded steel handle.
  function chest(x,y,z,w,h,d,col){
    for(const a of sides)for(const b of sides)box(x+a*w*.38,y,z+b*d*.33,.078,.032,.072,ink);
    box(x,y+.032,z,w,h-.099,d,col);
    box(x,y+h-.067,z,w+.009,.019,d+.009,ink);
    box(x,y+h-.048,z,w+.016,.048,d+.016,col);
    for(const s of sides){
      const u=x+s*w*.33;
      box(u,y+h-.12,z+d*.5+.011,.07,.094,.022,steel);
      box(u,y+h-.068,z+d*.5+.026,.045,.032,.011,brass);
      box(x+s*.13,y+h,z,.041,.048,.066,iron);
      box(x+s*(w*.5+.008),y+h*.25,z,.016,h*.37,d+.01,iron);
    }
    box(x,y+h+.035,z,.245,.033,.049,ink);
  }
  function lamp(x,z,dx,h,y=.82){
    const a=[x,y+.054,z],b=[x-.33*dx,h+.19,z-.035],p=[x+dx,h,z+.14];
    tube(x,y,z,.095,.054,black);
    for(const s of sides){
      const step=([u,v,w])=>[u,v,w+s*.018];
      bend([step(a),step(b),step(p)],.022,steel);
    }
    for(const [u,v,w] of [a,b,p])round(u,v,w,.047,.047,.043,iron);
    tube(p[0],h-.126,p[2],.091,.101,green);
    tube(p[0],h-.17,p[2],.137,.055,green);
    lit(p[0],h-.183,p[2],.168,.019,.147,'#fff3cc');
    shine(p[0],h-.212,p[2],.39,'255,221,151');
  }
  return {box,tube,round,bar,bend,lit,shine,hoop,top,chest,lamp};
}

// The manual press has a bolted cast base, two turned guides, sliding ram,
// open throat and a lever linked to the lower pivot.
function press(t,n){
  const {box,tube,round,bar,top,chest,bend,lit}=t;
  if(!n){
    chest(.09,0,-.076,.85,.35,.441,'#704435');
    for(const s of sides)box(.09+s*.31,.35,-.076,.04,.014,.435,steel);
    // The shipping braces and brass setting collars are still packed.
    for(let i=0;i<3;i++){
      const u=-.087+i*.171;
      tube(u,.35,-.203,.064,.039,iron);
      tube(u,.389,-.203,.043,.047,brass);
      tube(u,.436,-.203,.021,.005,ink);
    }
    for(let i=0;i<3;i++)box(-.56,.064*i,-.022,.185,.064,.598,i===1?walnut:oak);
    box(-.56,.192,-.03,.2,.011,.077,brass);
    box(.08,0,.26,1.24,.052,.103,iron);
    return;
  }
  top(1.48,.794,'#6e5037',[oak,'#b48050','#9d693e']);
  const x=-.093;
  box(x,.82,-.01,.619,.057,.477,iron);
  box(x,.877,-.017,.51,.055,.323,red);
  for(const s of sides){
    for(const k of sides)tube(x+s*.269,.877,k*.185,.021,.017,chrome);
    const u=x+s*.202;
    tube(u,.932,-.052,.058,.148,red);
    tube(u,1.08,-.052,.035,.34,chrome);
    tube(u,1.42,-.052,.056,.066,iron);
    tube(u,1.486,-.052,.071,.092,red);
    tube(u,1.578,-.052,.035,.032,steel);
  }
  box(x,1.466,-.052,.421,.112,.143,'#d46032');
  box(x,1.477,.024,.162,.068,.014,cream);
  for(let j=-1;j<=1;j++)box(x+j*.037,1.49,.033,.017,.04,.006,iron);
  tube(x,.932,-.052,.116,.046,black);
  tube(x,.978,-.052,.065,.183,steel);
  tube(x,1.161,-.052,.108,.03,iron);
  tube(x,1.331,-.052,.049,.136,chrome);
  tube(x,1.578,-.052,.082,.055,steel);
  box(.154,.932,.074,.091,.116,.188,red);
  round(.164,1.006,.122,.084,.084,.076,steel);
  round(.164,1.006,.189,.03,.03,.021,ink);
  for(const s of sides)box(x+.122*s,.884,.147,.095,.031,.014,'#f19952');
  bar([.147,1.01,.094],[.337,1.426,.262],.041,chrome);
  bar([.327,1.405,.257],[.37,1.505,.297],.061,black);
  round(.375,1.516,.302,.055,.06,.056,ink);
  // The sorting tray is separate from the lever's arc.
  if(n===1){
    box(.492,.82,-.116,.315,.065,.34,green);
    box(.492,.885,-.116,.323,.036,.351,canvas);
    box(.492,.921,-.116,.193,.008,.208,cream);
    return;
  }
  tube(x,1.633,-.052,.134,.046,ink);
  tube(x,1.679,-.052,.119,.209,blue);
  for(let j=0;j<4;j++)tube(x,1.7+j*.045,-.052,.126,.017,steel);
  tube(x,1.888,-.052,.128,.032,iron);
  box(.499,.82,-.113,.294,.29,.366,green);
  box(.499,1.11,-.113,.32,.024,.386,iron);
  for(let i=-2;i<=2;i++)box(.649,.879,-.112+i*.054,.011,.146,.026,ink);
  box(.498,.916,.072,.195,.079,.011,black);
  for(const s of sides)round(.496+s*.056,.954,.089,.026,.026,.017,s>0?red:chrome);
  lit(.499,1.018,.073,.109,.021,.014,'#a5e382');
  bend([[x,1.747,-.171],[.059,1.706,-.236],[.314,1.199,-.247],[.493,1.132,-.243]],.029,black);
  box(-.558,.82,.09,.286,.036,.548,iron);
  for(const a of sides)box(-.558+.138*a,.856,.09,.017,.076,.55,steel);
  for(let i=0;i<4;i++)box(-.558,.856,-.17+i*.171,.266,.052,.017,steel);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=-.558+(j-1)*.077,z=i*.167-.084;
    tube(u,.856,z,.027,.091,brass);tube(u,.947,z,.023,.012,gold);
  }
}


// Teal cast treadle with a pierced handwheel, presser foot, spool guide
// and shuttle. A belt motor replaces the foot linkage on the second order.
function sewing(t,n){
  const {box,bar,tube,round,hoop,top,chest,bend,lamp}=t;
  const teal='#27716e',mint='#4a9690';
  if(!n){
    chest(-.18,0,0,.735,.271,.458,'#77503c');
    for(let j=0;j<3;j++)box(-.218,.271+j*.042,.131,.437,.042,.147,j%2?canvas:cream,.082);
    for(const s of sides){
      tube(.423,0,.131*s,.122,.319,s===1?teal:'#b18062');
      tube(.423,.319,.131*s,.059,.01,oak);tube(.423,.329,.131*s,.034,.004,ink);
    }
    return;
  }
  top(1.414,.737,iron,['#b08354','#bf8d59','#d1a16b'],false);
  box(-.094,.82,.012,.883,.051,.46,teal);
  box(-.248,.871,.046,.442,.011,.299,steel);
  for(const s of sides)box(-.227+s*.051,.882,.034,.016,.006,.096,ink);
  box(.202,.871,-.018,.205,.436,.235,teal);
  round(.201,1.282,-.016,.122,.11,.14,teal);
  box(-.065,1.211,-.019,.569,.161,.238,teal);
  round(-.341,1.283,-.018,.122,.091,.128,teal);
  box(-.341,1.09,-.018,.142,.173,.201,mint);
  box(-.344,1.144,.088,.124,.04,.016,brass);
  tube(-.351,.902,.026,.012,.188,chrome);
  box(-.342,.89,.049,.064,.016,.103,chrome);
  round(-.245,1.306,.111,.037,.037,.027,brass);
  box(-.066,1.258,.104,.237,.036,.015,cream);
  round(.205,1.218,.114,.064,.064,.02,iron);
  round(.205,1.218,.132,.047,.047,.017,cream);
  box(.211,1.226,.149,.011,.03,.005,ink);
  for(let i=0;i<4;i++)box(.209,1.091+i*.019,.102,.105,.009,.014,ink);
  for(let j=0;j<5;j++)box(-.13+j*.032,1.264,.114,.013,.022,.006,teal);
  bar([.29,1.232,-.021],[.412,1.232,-.021],.059,steel);
  hoop(.386,1.232,-.021,.153,.029,iron,true);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    bar([.386,1.232,-.021],[.386,1.232+.153*Math.sin(a),-.021+.153*Math.cos(a)],.021,steel);
  }
  // Thread stand behind the wheel, with enough space for the running belt.
  tube(.49,.82,-.246,.079,.028,iron);
  tube(.49,.848,-.246,.013,.713,chrome);
  for(const y of [.88,1.098])tube(.49,y,-.246,.073,.026,oak);
  tube(.49,.906,-.246,.064,.192,red);
  bar([.49,1.561,-.246],[.32,1.561,-.246],.02,chrome);
  bend([[.49,1.12,-.246],[.321,1.556,-.246],[-.278,1.4,-.029],[-.246,1.32,.132],[-.352,.909,.05]],.0065,cream);
  box(-.075,.186,.057,.406,.035,.219,iron);
  for(let i=-3;i<=3;i++)box(-.075+i*.051,.221,.057,.019,.009,.19,steel);
  bar([-.613,.201,.057],[.613,.201,.057],.038,steel);
  if(n===1){
    bar([.248,.194,.057],[.338,.523,-.078],.032,steel);
    hoop(.377,.505,-.05,.196,.033,iron,true);
    bar([.377,.505,-.05],[.54,.505,-.05],.041,steel);
    bar([.54,.505,-.05],[.54,.749,-.05],.052,iron);
    for(let i=0;i<5;i++)bar([.377,.505,-.05],[.377,.505+.195*Math.cos(i*1.2566),-.05+.195*Math.sin(i*1.2566)],.024,steel);
    for(const s of sides)bar([.377,.505,-.05+s*.192],[.377,.711,-.05+s*.166],.016,black);
    bar([.315,.501,-.083],[.379,.505,-.05],.053,iron);
    return;
  }
  for(const s of sides)box(.343+s*.122,.702,-.045,.048,.053,.15,iron);
  box(.343,.493,-.045,.36,.209,.287,green);
  bend([[.118,.211,.056],[.13,.359,.044],[.234,.495,.047]],.012,black);
  for(let i=0;i<6;i++)box(.224+i*.043,.526,.103,.015,.095,.012,ink);
  for(const s of sides)bar([.381,.86,-.021+s*.147],[.381,1.234,-.021+s*.153],.016,black);
  box(-.216,.883,.219,.383,.019,.32,canvas);
  box(-.216,.416,.384,.383,.486,.023,canvas);
  for(const x of [-.371,-.058]){
    box(x,.903,.216,.024,.006,.308,cream);
    box(x,.419,.399,.024,.48,.008,cream);
  }
  for(const [i,c] of [cream,'#91533c',green].entries()){
    const z=-.025+i*.147;
    tube(.547,.82,z,.071,.324,c);tube(.547,1.144,z,.031,.008,walnut);tube(.547,1.152,z,.021,.003,ink);
  }
  lamp(-.562,-.247,.291,1.696);
}

// A split cradle leaves the central workpiece visible. The separate top
// rail carries a full-length oiled stock and barrel at the last level.
function armory(t,n){
  const {box,tube,round,bar,top,chest,lamp}=t;
  if(!n){
    chest(.081,0,-.095,1.313,.249,.405,'#374d44');
    for(let i=0;i<2;i++)box(.081,.249+i*.03,-.208,1.13,.03,.103,i?walnut:oak);
    chest(-.339,0,.255,.596,.238,.233,blue);
    return;
  }
  top(1.657,.918,iron,[walnut,'#865634','#95643b']);
  box(-.047,.82,.054,1.369,.018,.57,'#3b524c');
  box(0,.82,-.395,1.486,.671,.069,'#354b55');
  for(const s of sides)box(s*.772,.82,-.384,.057,.703,.095,iron);
  // Tool holders in folded sheet, rods, brass brushes and a slotted parts bin.
  box(0,1.17,-.341,1.44,.054,.047,steel);
  for(let i=0;i<6;i++){
    const u=-.633+i*.104,h=.231+(i%3)*.053;
    box(u,1.065,-.289,.048,.159,.056,i%2?walnut:brass);
    tube(u,1.224,-.289,.012,h-.122,chrome);
    tube(u,1.102+h,-.289,.019,.042,i%2?brass:ink);
  }
  for(const s of sides)box(.33+s*.224,1.05,-.288,.046,.181,.124,iron);
  box(.334,1.126,-.223,.712,.035,.037,steel);
  box(.181,1.111,-.178,.216,.087,.061,walnut);
  // Machined base, leadscrew, leather jaw pads and removable upper.
  tube(-.209,.838,.081,.197,.052,black);
  box(-.211,.89,.084,.41,.138,.29,blue);
  box(.078,.945,.084,.165,.052,.198,steel);
  for(const s of sides){
    box(-.222+s*.147,1.028,.083,.104,.155,.291,blue);
    box(-.222+s*.113,1.183,.083,.158,.052,.308,chrome);
    box(-.222+s*.054,1.218,.083,.035,.059,.307,walnut);
  }
  box(-.222,1.212,.08,.073,.074,.41,iron);
  for(let i=0;i<4;i++)box(-.222,1.287,-.074+.047*i,.069,.011,.024,steel);
  box(-.205,.925,.236,.195,.052,.018,brass);
  for(const s of sides)round(-.206+s*.074,.951,.246,.011,.011,.008,iron);
  bar([.135,.972,.082],[.222,.972,.082],.052,chrome);
  bar([.197,.872,.039],[.197,1.085,.128],.021,steel);
  round(.197,1.085,.128,.025,.025,.025,black);
  box(.435,.838,.171,.318,.038,.324,iron);
  for(let i=0;i<3;i++)box(.435,.876,.063+i*.104,.301,.038,.029,steel);
  tube(-.584,.838,.015,.071,.17,'#985639');
  tube(-.584,1.008,.015,.049,.051,brass);
  tube(-.584,1.059,.015,.013,.062,chrome);
  if(n===2){
    box(0,1.491,-.395,1.486,.377,.069,ink);
    for(const s of sides){
      box(s*.517,1.491,-.311,.105,.144,.17,iron);
      box(s*.517,1.626,-.278,.089,.044,.099,brass);
    }
    box(-.472,1.67,-.281,.237,.104,.098,walnut);
    box(-.645,1.579,-.282,.111,.195,.109,oak);
    box(-.219,1.671,-.281,.271,.101,.116,iron);
    bar([-.187,1.704,-.28],[-.271,1.543,-.28],.067,oak);
    box(.054,1.679,-.28,.276,.078,.095,oak);
    bar([.171,1.726,-.28],[.704,1.726,-.28],.048,steel);
    box(.645,1.746,-.28,.039,.053,.031,iron);
    lamp(.567,-.116,-.316,1.676,.838);
  }
}


// Maintenance bay. Wrenches are cut out at both jaws. The hammer and
// pliers have their own pegs instead of a row of identical tool markers.
function bench(t,n){
  const {box,tube,round,bar,bend,top,lamp,chest}=t;
  if(!n){
    chest(-.56,0,.031,1,.471,.719,'#8b5035');
    chest(.67,0,.041,.856,.375,.604,'#435254');
    for(let i=0;i<4;i++)box(-.55,.472+i*.046,-.174,.904,.046,.213,i%2?oak:walnut);
    for(const s of sides)box(-.56+.31*s,.656,-.174,.041,.015,.228,steel);
    return;
  }
  top(2.54,1.036,'#67422f',['#b98250','#92643b','#c48e5d']);
  box(-.074,.82,-.453,2.232,1.022,.081,'#70543b');
  for(const s of sides){
    box(-.074+1.143*s,.82,-.448,.054,1.101,.098,walnut);
    box(-.074,1.308+s*.488,-.394,2.252,.06,.047,iron);
  }
  for(let i=0;i<16;i++)for(const y of [1.073,1.701])
    box(-1.068+i*.13,y,-.405,.026,.026,.018,ink);
  box(-.407,1.442,-.371,1.364,.05,.044,steel);
  for(const x of [-1.029,-.42,.21])box(x,1.428,-.393,.046,.08,.05,iron);
  for(const x of [-.194,.092])bar([x,1.461,-.37],[x,1.461,-.317],.029,iron);
  for(let i=0;i<4;i++){
    const x=-.95+i*.158,b=1.094+i*.058;
    tube(x,b,-.331,.024,1.527-b,chrome);
    for(const s of sides){
      bar([x,b+.027,-.331],[x+.042*s,b-.059,-.331],.027,steel);
      bar([x,1.501,-.331],[x+.047*s,1.592,-.331],.028,chrome);
    }
    round(x,1.466,-.351,.021,.021,.036,ink);
  }
  for(const s of sides){
    bend([[-.194+.041*s,1.609,-.313],[-.194-.048*s,1.438,-.313],[-.194-.064*s,1.374,-.313]],.035,steel);
    bar([-.194-.064*s,1.389,-.313],[-.194-.073*s,1.18,-.313],.049,red);
  }
  round(-.194,1.498,-.307,.033,.033,.027,brass);
  box(.093,1.061,-.315,.048,.485,.062,oak);
  box(.052,1.546,-.312,.2,.092,.088,steel);
  box(.19,1.544,-.312,.077,.101,.114,iron);
  for(let i=0;i<3;i++){
    const x=.321+i*.198;
    box(x,1.22,-.345,.181,.129,.146,i%2?blue:green);
    box(x,1.311,-.264,.183,.035,.027,steel);
    box(x,1.242,-.265,.091,.04,.021,cream);
  }
  // Rubber service mat, square and a dismantled linkage on the work surface.
  box(-.277,.82,.103,1.211,.019,.69,'#365b54');
  for(const s of sides){
    box(-.277,.839,.105+.301*s,1.113,.005,.015,'#93a598');
    box(-.277+.549*s,.839,.104,.014,.005,.598,'#93a598');
  }
  box(-.48,.84,.302,.643,.017,.058,steel);
  box(-.763,.84,.16,.078,.017,.258,chrome);
  for(let i=0;i<9;i++)box(-.68+i*.058,.857,.301,.012,.006,i%2?.02:.042,ink);
  bar([-.572,.874,.044],[.011,.874,.239],.052,iron);
  for(const [x,z] of [[-.572,.044],[.011,.239]]){
    tube(x,.839,z,.076,.063,steel);tube(x,.902,z,.039,.009,black);
  }
  if(n===1){
    chest(.725,.82,.089,.641,.25,.482,red);
    return;
  }
  // Pull-out tool chest under the left half, with separate lock and handles.
  box(-.527,.074,.041,.943,.54,.617,'#8e3026');
  for(let i=0;i<3;i++){
    const y=.11+i*.164;
    box(-.527,y,.363,.909,.143,.065,red);
    box(-.527,y+.088,.405,.746,.03,.024,chrome);
    box(-.527,y+.071,.422,.451,.017,.014,black);
  }
  for(const s of sides)for(const k of sides)tube(-.527+s*.36,0,.04+k*.212,.047,.074,ink);
  lamp(-1.047,-.133,.478,1.729);
  // Column drill with a fluted head, quill, feed wheel and movable table.
  box(.77,.82,.097,.523,.061,.565,iron);
  tube(.765,.881,-.079,.091,.869,steel);
  box(.765,1.072,.124,.431,.056,.412,steel);
  box(.766,1.553,.389,.194,.098,.024,black);
  for(const s of sides)round(.766+.048*s,1.602,.409,.032,.032,.021,s<0?red:'#80ae83');
  box(.766,1.688,.387,.166,.04,.021,cream);
  for(let i=0;i<3;i++)box(.646+i*.12,1.128,.167,.035,.011,.25,iron);
  box(.766,1.524,.067,.371,.229,.622,blue);
  box(.766,1.753,.067,.391,.048,.631,iron);
  for(let i=0;i<5;i++)box(.756,1.801,-.115+i*.061,.249,.013,.017,steel);
  tube(.765,1.42,.205,.078,.105,chrome);
  tube(.765,1.347,.205,.064,.073,iron);
  tube(.765,1.233,.205,.017,.114,steel);
  round(.955,1.608,.077,.048,.076,.076,iron);
  bar([.978,1.609,.075],[1.149,1.361,.202],.031,chrome);
  round(1.151,1.361,.203,.048,.048,.048,red);
}

function miner(t,n){
  const {box,tube,bar,bend,chest,lit,shine}=t;
  if(!n){
    chest(-.039,0,-.381,1.023,.47,.607,'#3d5060');
    for(const s of sides)box(-.039+s*.338,.47,-.379,.04,.014,.604,steel);
    chest(-.145,0,.393,.81,.314,.441,green);
    // A cable reel and loose tail identify the future power bay.
    tube(.458,0,.435,.162,.034,oak);tube(.458,.034,.435,.131,.237,black);
    tube(.458,.271,.435,.162,.034,oak);tube(.458,.305,.435,.041,.006,iron);
    bend([[.419,.052,.561],[.332,.023,.673],[-.222,.017,.672]],.03,black);
    return;
  }
  const fan=(x,y,z,r)=>{
    tube(x,y,z,r,.031,ink);
    for(let j=0;j<7;j++){
      const a=2*Math.PI*j/7;
      box(x+.55*r*Math.cos(a),y+.031,z+.55*r*Math.sin(a),r*.65,.018,r*.255,steel,-a+.37);
    }
    tube(x,y+.05,z,r*.21,.021,black);
    tube(x,y+.071,z,r*.103,.007,brass);
  };
  for(const s of sides)for(const k of sides){
    const x=s*.568,z=k*.681;
    box(x,0,z,.107,.053,.107,black);
    box(x,.053,z,.053,1.653,.053,steel);
  }
  for(const s of sides){
    box(s*.566,1.661,0,.062,.054,1.421,iron);
    box(0,1.662,s*.68,1.081,.053,.062,iron);
    bar([s*.559,.108,-.678],[s*.559,1.641,.68],.033,iron);
  }
  bend([[-.516,.124,-.646],[-.647,.059,-.749],[-.657,.033,-.397],[-.644,.031,.378],[-.493,.033,.565]],.031,ink);
  for(let i=0;i<n;i++){
    const y=.086+i*.526;
    box(0,y,0,1.129,.059,1.355,iron);
    box(0,y+.059,-.043,.965,.121,1.082,'#254b4a');
    box(.006,y+.077,.562,.961,.315,.145,black);
    for(let j=-2;j<=2;j++){
      const x=.186*j;
      box(x,y+.18,-.054,.141,.171,.963,'#465962');
      box(x,y+.351,-.064,.145,.039,.938,steel);
      for(let k=-1;k<=1;k++)box(x+k*.039,y+.39,-.09,.014,.017,.812,iron);
      // Copper heat pipes and a small group of status indicators on the intake.
      bend([[x-.042,y+.343,.406],[x-.042,y+.416,.479],[x+.034,y+.416,.479],
        [x+.034,y+.324,.515]],.026,'#c87a49');
      for(const k of [-1,0,1])box(x+.04*k,y+.136,.64,.018,.167,.024,iron);
      lit(x,y+.339,.642,.057,.017,.017,j===2?'#ffc55d':'#50ecd3');
    }
    bend([[.506,y+.081,.514],[.518,y+.431,.338],[.508,y+.439,-.536],[.347,y+.346,-.543]],.031,'#b95535');
  }
  shine(0,.506+(n-1)*.526,.713,.41,'60,208,216');
  if(n<2)return;
  // Two axial fans bolt to the top frame. At III the insulated riser
  // starts above the rear fan and clears the snow cap over the east wall.
  for(const s of sides){
    box(0,1.715,s*.337,1.109,.047,.651,iron);
    fan(-.229,1.762,s*.337,.28);
    for(let j=-2;j<=2;j++)box(.302,1.762,s*.337+j*.117,.379,.025,.042,steel);
  }
  if(n<3)return;
  box(.264,1.79,-.302,.491,.19,.5,'#576672');
  let bottom=1.98;
  for(const y of [2.07,2.261,2.397]){
    box(.264,bottom,-.302,.403,y-bottom,.405,'#8c9aa2');
    box(.264,y,-.302,.428,.046,.427,iron);
    bottom=y+.046;
  }
  box(.264,bottom,-.302,.403,2.51-bottom,.405,'#8c9aa2');
  let start=.4655;
  for(const x of [.516,.891,1.3,1.555]){
    const len=x-.021-start;
    box(start+len/2,2.206,-.302,len,.302,.407,'#84949e');
    box(x,2.185,-.302,.042,.344,.44,steel);
    start=x+.021;
  }
  box(1.593,2.192,-.302,.033,.331,.425,iron);
  for(let i=0;i<5;i++)box(1.629,2.225+i*.057,-.302,.041,.019,.388,black);
}


// The receiver faces the listener. Controls protrude from the panel, with
// the signal monitor set back below the window to clear the timber sill.
function radio(t,n,world){
  const {box,tube,round,bar,bend,top,chest,lit,shine}=t;
  top(2.24,.923,iron,['#744f39','#976644','#885e3b']);
  if(!n){
    chest(.243,.82,-.071,1.057,.351,.534,green);
    box(-.694,.82,.023,.452,.035,.54,walnut,.08);
    box(-.688,.855,.019,.411,.014,.497,cream,.08);
    for(let i=0;i<4;i++)box(-.699+i*.006,.869,-.099+i*.073,.273,.005,.012,steel,.08);
    box(-.695,.869,-.205,.196,.016,.048,iron,.08);
    return;
  }
  const receiver=(y,col)=>{
    box(-.562,y,-.102,.887,.335,.504,col);
    box(-.562,y+.028,.159,.82,.281,.031,ink);
    for(const s of sides){
      box(-.562+s*.411,y+.023,.171,.038,.295,.051,steel);
      for(const v of [.067,.269])bar([-.562+s*.41,y+v,.181],[-.562+s*.41,y+v,.232],.024,iron);
      box(-.562+s*.41,y+.061,.23,.024,.217,.024,iron);
    }
    lit(-.658,y+.182,.18,.38,.084,.015,'#b9e398');
    for(let j=-4;j<=4;j++)box(-.658+j*.039,y+.232,.192,.009,j%2?.016:.033,.012,green);
    box(-.588,y+.183,.193,.013,.078,.013,red);
    round(-.302,y+.172,.191,.089,.089,.044,steel);
    round(-.302,y+.172,.222,.069,.069,.041,iron);
    box(-.302,y+.193,.261,.013,.034,.008,cream);
    for(let j=0;j<4;j++)round(-.845+j*.108,y+.097,.194,.033,.033,.024,j===3?red:steel);
    for(let j=0;j<8;j++)box(-.859+j*.081,y+.335,-.119,.038,.009,.243,iron);
  };
  receiver(.82,'#58695e');
  if(n===2)receiver(1.164,'#456071');
  // Tuning trace, keyboard, gooseneck mic and its coiled lead.
  box(.381,.82,-.201,.397,.047,.263,iron);
  box(.381,.867,-.239,.104,.108,.1,steel);
  box(.381,.975,-.206,.794,.536,.127,ink);
  lit(.381,1.019,-.138,.704,.449,.014,'#133d41');
  for(let j=-6;j<=6;j++){
    const v=.381+.051*j,h=.062+.105*Math.cos(j*1.77)**2+(j===1?.143:0);
    lit(v,1.065,-.124,.03,h,.013,j===1?'#ffcb75':'#66dec4');
    lit(v,1.398,-.124,.014,.017,.011,'#80c49c');
  }
  shine(.382,1.24,-.089,.56,'86,206,194');
  box(.35,.82,.249,.76,.062,.294,black);
  for(let i=0;i<3;i++)for(let j=0;j<10;j++)
    box(.041+j*.068,.882,.169+i*.076,.055,.018,.051,i===1&&j===9?red:i===0?steel:iron);
  tube(.933,.82,.036,.111,.039,iron);
  bend([[.933,.859,.036],[.933,1.148,.036],[.905,1.265,.118]],.024,chrome);
  round(.895,1.304,.141,.078,.116,.078,iron);
  box(.499,1.007,-.138,.08,.013,.018,steel);
  for(let i=0;i<4;i++)box(.893,1.252+i*.032,.214,.091,.013,.013,steel);
  bend([[.928,.832,-.045],[1.045,.831,-.136],[1.022,.831,-.327],[.308,.831,-.378],[-.193,.831,-.344]],.02,ink);
  if(n!==2)return;
  // Separate mast behind the north wall, west of the prize sign.
  const x=1.11,z=-5.37;
  world.tube(x,-.46,z,.145,.31,iron);
  world.tube(x,-.15,z,.061,3.422,steel);
  for(const h of [1.01,2.64,3.108])world.tube(x,h,z,.079,.063,iron);
  for(const s of sides){
    world.bar([x,1.532,z],[x+.49*s,-.373,z-.111],.018,iron);
    world.tube(x+.49*s,-.46,z-.111,.043,.196,steel);
  }
  for(let i=0;i<3;i++)world.box(x,2.744+i*.187,z,1.27-.21*i,.03,.046,chrome);
  world.lit(x,3.272,z,.075,.113,.075,'#fc4b32');
  world.shine(x,3.349,z,.39,'255,68,42');
}
