// Original five-metre body stamps. Width is measured at the shoulders
// before attaching mirrors. Wheel centres and radii stay in world metres.
import {stampCar,swept} from './compactBodies.js';
const trim='#13181c',bright='#c2cacc',steel='#717f85',stop='#ca1617';
const paint=42,glass=43,rubber=44,lens=45;
const sides=[-1,1];
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const lift=([x,y,z],h)=>[x,y+h,z];

const sportWagon={
  sections:[[-2.38,.803,.617],[-2.331,.893,.771],[-2.194,.944,.858],[-1.902,.965,.892],[-1.432,.954,.911],[-.976,.919,.887],[-.158,.885,.859],[.762,.873,.878],[1.412,.875,.912],[1.762,.842,.897],[2.08,.766,.839],[2.284,.697,.743],[2.372,.659,.58]],
  axles:[-1.422,1.433],r:.331,posts:[[-1.341,-1.223],[-.287,-.395]],doors:[-1.013,-.287,1.014],
  rear:[-2.279,.996,.837,.174,.084],start:[-1.757,1.418,.702,.107,.069],
  end:[.286,1.468,.664,-.126,.071],front:[1.242,.918,.831,-.153,.074],
  crown:.062,wheel:rim(5,.734,'#b0b5b6',true),roof:estateRoof,face:estateEnds
};
const grandTourer={
  sections:[[-2.31,.753,.516],[-2.199,.899,.773],[-1.937,.961,.873],[-1.454,.942,.919],[-1.164,.898,.908],[-.716,.824,.871],[.018,.779,.84],[.744,.775,.865],[1.288,.799,.913],[1.519,.806,.92],[1.884,.743,.866],[2.077,.688,.813],[2.271,.61,.671],[2.343,.559,.431]],
  axles:[-1.418,1.428],r:.337,posts:[[-.762,-.673]],doors:[-1.001,1.009],
  rear:[-1.827,.992,.794,.24,.087],start:[-.787,1.278,.568,.117,.082],
  end:[.006,1.29,.601,-.092,.077],front:[.977,.829,.784,-.191,.082],
  crown:.063,wheel:rim(7,.816,'#727e84',true),roof:gtRoof,face:gtEnds
};
const liftback={
  sections:[[-2.126,.732,.546],[-2.076,.843,.734],[-1.956,.971,.824],[-1.611,1.002,.872],[-1.273,.958,.895],[-.616,.917,.85],[.415,.867,.854],[1.154,.836,.88],[1.356,.819,.896],[1.673,.769,.853],[1.94,.681,.737],[2.145,.543,.474]],
  axles:[-1.326,1.321],r:.313,posts:[[-1.191,-1.061],[-.263,-.327]],doors:[-.923,-.263,.923],
  rear:[-2.073,1.001,.798,.234,.069],start:[-1.413,1.432,.629,.122,.059],
  end:[.222,1.463,.627,-.146,.069],front:[1.229,.885,.812,-.166,.075],
  crown:.069,wheel:rim(5,.772,'#b2bcc2',false),roof:hatchRoof,face:hatchEnds
};
const familyVan={
  sections:[[-2.426,.79,.661],[-2.363,.948,.826],[-2.188,1.043,.897],[-1.661,1.017,.93],[-1.201,1.01,.914],[-.426,.998,.903],[.413,.952,.892],[1.268,.917,.911],[1.614,.885,.917],[1.957,.825,.879],[2.211,.753,.792],[2.401,.688,.629]],
  axles:[-1.556,1.523],r:.35,posts:[[-1.426,-1.277],[-.198,-.269],[1.069,.688]],doors:[-1.091,-.198,1.077],
  rear:[-2.371,1.071,.854,.184,.067],start:[-2.072,1.651,.753,.115,.06],
  end:[.734,1.689,.714,-.127,.073],front:[1.784,.936,.872,-.181,.076],
  crown:.075,wheel:rim(8,.696,'#bbc5c8',false),roof:vanRoof,face:vanEnds
};
const workTruck={
  sections:[[-2.446,.96,.714],[-2.367,1.01,.84],[-2.141,1.042,.897],[-1.6,1.047,.926],[-1.028,1.027,.899],[-.594,1.022,.894],[-.525,1.016,.878],[-.448,1.024,.881],[.284,.996,.898],[1.291,1.034,.916],[1.674,1.059,.928],[2.008,.99,.892],[2.277,.968,.851],[2.425,.904,.717]],
  axles:[-1.549,1.571],r:.378,posts:[[-.054,-.127]],doors:[-.069,1.11],deck:[-.493,.657],
  rear:[-.498,1.071,.852,.057,.076],start:[-.43,1.686,.735,.039,.073],
  end:[.669,1.707,.692,-.088,.068],front:[1.399,1.089,.877,-.12,.082],
  crown:.051,wheel:rim(6,.637,'#898b88',false),roof:workBed,face:truckEnds
};
const trailVehicle={
  sections:[[-2.131,.938,.659],[-2.097,1.022,.795],[-1.976,1.098,.896],[-1.442,1.079,.927],[-1.162,1.064,.911],[-.305,1.046,.896],[.541,1.035,.897],[1.474,1.061,.929],[1.801,1.037,.918],[2.133,.983,.898],[2.291,.961,.824],[2.397,.891,.711]],
  axles:[-1.366,1.519],r:.386,posts:[[-1.138,-1.053],[-.142,-.213]],doors:[-.91,-.142,1.058],
  rear:[-2.097,1.133,.869,.13,.069],start:[-1.866,1.683,.755,.079,.052],
  end:[.632,1.711,.723,-.126,.061],front:[1.336,1.112,.873,-.163,.069],
  crown:.063,wheel:rim(6,.703,'#9aa2a3',true),roof:trailRoof,face:trailEnds
};

export function longBodies(style,tools){
  const spec=[grandTourer,liftback,sportWagon,workTruck,trailVehicle,familyVan][style];
  stampCar({...spec,border:true},style,tools);
}

// Roll the tread into the sidewall with a continuous shoulder instead
// of a square cylinder. The rim lip, rotor and hub have separate finishes.
export function rim(n,ratio,finish,fork){
  return (disk,{sheet,line},x,r,offset,s)=>{
    const ring=(a,d)=>span(24,t=>[x+a*r*Math.cos(t*2*Math.PI),r+a*r*Math.sin(t*2*Math.PI),s*(offset+d)]);
    const casing=[ring(.75,-.202),ring(.941,-.198),ring(1,-.157),ring(1,-.039),
      ring(.973,-.005),ring(.87,.018),ring(ratio,.017)];
    sheet(s>0?casing:casing.reverse(),'#282929',rubber);
    const lip=[ring(ratio,.022),ring(ratio*.945,.032),ring(ratio*.883,.011)];
    sheet(s>0?lip:lip.reverse(),bright,5);
    disk(-.041,ratio*1.92,.069,'#1b1e1f');
    disk(-.003,ratio*1.41,.012,'#52575a',5);
    for(let i=0;i<n;i++){
      const angle=2*Math.PI*(i+.154)/n;
      const p=(a,phi)=>[x+r*a*ratio*Math.cos(angle+phi),r+r*a*ratio*Math.sin(angle+phi),s*(offset+.021+a*.006)];
      if(fork){
        line(p(.155,0),p(.481,0),.038,finish,5);
        for(const dir of sides)line(p(.425,0),p(.924,.134*dir),.022,finish,5);
      }else line(p(.104,0),p(.93,.11),.046,finish,5);
    }
    disk(.039,.374,.026,finish,5);disk(.055,.204,.01,'#374247',5);
  };
}

// Cut a curved opening into a roof and retain body-coloured cant rails.
// A pane is flush with the adjacent metal even on the most crowned roofs.
function glazed(k,u,v,width,tint,divider=0,roofPaint=k.col){
  const {roof,sheet,trace,band}=k;
  sheet(band(roof,0,u),roofPaint,paint);
  sheet(band(roof,v,1),roofPaint,paint);
  const point=(t,z)=>roof(u+t*(v-u),z);
  const rim=span(8,t=>Math.sqrt(1-.173*Math.pow(t*2-1,8))*width);
  const pane=span(8,t=>span(10,j=>point(t,(2*j-1)*rim[Math.round(t*8)])));
  sheet(pane,tint,glass);
  for(const s of sides){
    const strip=rim.map((w,i)=>span(3,t=>point(i/8,s*(w+(1-w)*t))));
    trace(strip.map(r=>r[0]),.021,trim);
    sheet(s===1?strip:strip.map(row=>row.reverse()),roofPaint,paint);
    trace(span(9,t=>roof(t,.94*s)),.015,trim);
  }
  for(const row of [pane[0],pane.at(-1)])trace(row,.025,trim);
  if(divider)trace(span(10,t=>point(divider,width*(2*t-1))),.039,trim);
}
function runners({roof,trace,line},width,height,start,end){
  for(const s of sides){
    const foot=t=>roof(start+(end-start)*t,width*s);
    const arc=span(10,t=>lift(foot(t),.017+height*Math.min(1,t*9,(1-t)*9)));
    trace(arc,.057,trim);trace(arc.map(p=>lift(p,.025)),.028,bright,5);
    for(const i of [1,5,9])line(foot(.1*i),arc[i],.069,trim);
  }
}
function spoiler({roof,sheet,col,trace},extension){
  const edge=span(10,t=>roof(0,2*t-1));
  const tip=edge.map(([x,y,z])=>[x-extension+.073*z*z,y+.015,z*1.04]);
  const underside=tip.map(p=>lift(p,-.052));
  sheet([underside,tip,edge],col,paint);
  trace(underside,.021,trim);
  trace(tip.slice(3,8).map(p=>lift(p,-.028)),.026,stop,lens);
}
function estateRoof(k){
  glazed(k,.201,.892,.762,'#182e3c',.435);
  runners(k,.845,.058,.049,.936);
  spoiler(k,.227);
  const {tail,line,box,trace}=k;
  line(tail(.11,.053),tail(.195,-.686),.029,trim);
  for(const s of sides){
    box(.015,.216,s*.869,1.983,.071,.059,'#23292e');
    trace([[-.98,.296,.892*s],[-.362,.274,.876*s],[.561,.266,.887*s],[1.021,.306,.911*s]],.023,steel,5);
  }
}
function gtRoof(k){
  const {sheet,roof,col,tail,trace,box,shell}=k;
  // Glass flows from the rear screen over the roof. Keep two wide
  // painted gutters and sculpt the buttresses onto the raised haunches.
  sheet(k.band(roof,0,1),'#132632',glass);
  for(const s of sides){
    const rail=span(8,t=>[.748,.838,.941,1].map(a=>lift(roof(t,a*s),.009)));
    sheet(s>0?rail:rail.map(row=>row.reverse()),col,paint);
    trace(rail.map(a=>a[s>0?0:3]),.019,trim);
    const side=span(9,t=>{
      const [x,h,z]=tail(t,s);
      return [[x,h+.017,z],[x-.062,h+.024,z+s*.056],[x-.115,h-.049,z+s*.101]];
    });
    sheet(s>0?side:side.map(r=>r.reverse()),col,paint);
    box(0,.207,.854*s,1.967,.069,.078,'#222529');
    // Paired hood vents set into the sloping sheet metal.
    const slit=span(5,t=>[.207,.316,.453].map(a=>lift(shell(1.287+.518*t,a*s),.013)));
    sheet(s>0?slit:slit.map(row=>row.reverse()),'#252a2d',rubber);
    for(let i=1;i<=4;i++)trace(slit[i].map(p=>lift(p,.008)),.021,steel,5);
  }
  trace(span(16,t=>[-2.147+.216*(2*t-1)**2,.958-.026*(2*t-1)**2,1.551*(t-.5)]),.059,col,paint);
}
function hatchRoof(k){
  const {line,tail,roof,trace,box}=k;
  const top=k.col==='#e8e7dd'||k.col==='#e3e7ea'?'#292e32':'#aea99c';
  glazed(k,.389,.886,.745,'#182e33',0,top);
  spoiler({...k,col:top},.206);
  line(tail(.12,-.474),tail(.215,.319),.024,trim);
  line(roof(.105,0),[-1.386,1.684,0],.018,trim);
  for(const s of sides){
    trace(span(5,t=>roof(.083+t*.286,.559*s)),.017,steel,5);
    box(.01,.201,.838*s,1.788,.064,.061,trim);
  }
}
function vanRoof(k){
  const {roof,trace,box,line,tail}=k;
  glazed(k,.623,.898,.738,'#142735');
  runners(k,.858,.051,.064,.868);
  for(let j=-2;j<=2;j++)trace(span(7,t=>lift(roof(.073+.476*t,j*.296),.009)),.028,k.col,paint);
  for(const s of sides){
    // Sinking window sill on each sliding side door and exposed rail.
    trace([[-2.087,.826,s*.901],[-1.683,.814,s*.919],[-1.062,.799,s*.921],[-.467,.782,s*.905]],.047,trim);
    trace([[-2.087,.851,s*.905],[-1.683,.839,s*.925],[-1.062,.824,s*.927],[-.467,.807,s*.912]],.018,bright,5);
    box(-.36,.758,.917*s,.157,.033,.028,bright,5);
    box(-.017,.196,s*.896,2.109,.082,.072,'#323537');
    box(-.531,.268,s*.91,1.059,.023,.047,steel,5);
  }
  spoiler(k,.168);
  line(tail(.174,.421),tail(.249,-.312),.027,trim);
}
function workBed(k){
  const {roof,trace,sheet,band,col,line,box}=k;
  sheet(band(roof,0,1),col,paint);
  for(let j=-2;j<=2;j++)trace(span(7,t=>roof(.099+t*.673,j*.288)),.027,col,paint);
  box(-.479,1.611,0,.071,.053,.398,stop,lens);
  // Load box below the belt. Wheel tubs and side rails surround a
  // restrained stack of sawn boards with separate end grain.
  box(-1.439,.641,0,1.802,.044,1.531,'#505455',paint);
  for(let i=-6;i<=6;i++)box(-1.44,.684,i*.109,1.761,.027,.043,'#727677',5);
  for(const s of sides){
    box(-1.469,.658,.781*s,1.84,.367,.077,'#52575b',paint);
    box(-1.464,.989,.818*s,1.821,.075,.123,trim);
    box(-1.561,.689,.633*s,.839,.203,.201,'#565d62',paint);
    line([-.559,.271,.888*s],[-.555,1.005,.887*s],.026,trim);
    box(.227,.197,s*.906,1.718,.085,.093,trim);
    box(.219,.271,s*.922,1.612,.028,.079,steel,5);
    for(const x of [-2.283,-.651])box(x,1.065,.824*s,.087,.017,.069,steel,5);
  }
  for(let layer=0;layer<3;layer++)for(let i=0;i<4;i++){
    const z=-.314+i*.176,y=.709+layer*.063,x=-1.445+.026*Math.sin(i*17+layer);
    box(x,y,z,1.617,.062,.165,['#ad8150','#c39761','#b48d60','#d1ac75'][(i+layer)%4],6);
    box(x-.812,y,z,.011,.059,.162,'#8c6537',6);
  }
  for(const x of [-1.983,-.891]){
    box(x,.9,-.05,.051,.019,.702,'#df8135',4);
    for(const s of sides)line([x,.908,-.05+.348*s],[x,.716,-.05+.452*s],.038,'#d0762d',4);
  }
  box(-2.378,.626,0,.112,.387,1.522,col,paint);
  box(-2.382,1.008,0,.11,.053,1.607,trim);
  box(-2.434,.852,0,.021,.055,.312,trim);
  box(-2.414,.246,0,.131,.093,1.578,'#737a7e',5);
}
function trailRoof(k){
  const {box,line,part,tyre,sheet,trace,roof}=k;
  glazed(k,.652,.906,.737,'#182833');
  runners(k,.847,.077,.054,.948);
  for(const s of sides){
    box(.064,.246,.928*s,1.964,.113,.125,trim);
    box(.064,.356,.932*s,1.956,.021,.109,steel,5);
    for(const x of [-1.366,1.519])trace(span(16,t=>[x-.445*Math.cos(Math.PI*t),.386+.446*Math.sin(Math.PI*t),.911*s]),.096,'#282c2f');
    trace(span(7,t=>lift(roof(.086+.48*t,s*.415),.007)),.025,k.col,paint);
  }
  for(const t of [.23,.554]){
    const [x,h]=roof(t,0);
    box(x,h+.041,0,.083,.047,1.366,trim);
    for(const s of sides)line(roof(t,.846*s),[x,h+.059,.627*s],.065,trim);
  }
  // The spare is fixed to the tailgate, normal to the rear glass.
  const centre=-2.284;
  box(-2.158,.521,0,.123,.553,.546,trim);
  const circle=(x,r)=>span(26,t=>[centre+x,.841+r*Math.sin(2*Math.PI*t),r*Math.cos(2*Math.PI*t)]);
  const ring=(profile,c,f)=>sheet(profile.map(([x,r])=>circle(x,r)),c,f);
  ring([[.115,.265],[.119,.357],[.083,.394],[-.087,.394],[-.138,.355],[-.144,.277]],'#303338',rubber);
  ring([[-.144,.28],[-.154,.264],[-.131,.237],[-.125,.005]],steel,5);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    part(tyre,-2.423,.84+.169*Math.sin(a),.166*Math.cos(a),.054,.087,.081,trim);
  }
  box(-2.431,.778,0,.061,.128,.134,bright,5);
}

// Flush grilles, with an inset centre and rounded corners in plan.
function grille({sheet,trace,part,round},x,y,w,h,n,bottom){
  const slit=(u,t)=>[x-.06*t**4,y+h*u,w*t*(1+bottom*(u-.5))];
  const mesh=span(5,u=>span(12,t=>slit(u,2*t-1)));
  sheet([...mesh].reverse(),trim,rubber);
  for(const row of [mesh[0],mesh[5]])trace(row,.018,steel,5);
  for(let i=1;i<=n;i++){
    const row=span(8,t=>slit(i/(n+1),1.9*t-.95));
    trace(row.map(([a,b,c])=>[a+.008,b,c]),.011,steel,5);
  }
  part(round,x+.021,y+h*.521,0,.028,.079,.112,bright,5);
}
function rear({trace},s,edge,width=.086){
  const path=edge.map(([x,y,z])=>[x,y,z*s]);
  trace(path,width,'#771616',lens);
  trace(path.map(([x,y,z])=>[x-.012,y+width*.481,z+.012*s]),width*.51,stop,lens);
}
function estateEnds(k){
  const {sheet,line,box,trace,shell}=k;
  grille(k,2.389,.431,.471,.194,4,.308);
  for(const s of sides){
    swept(sheet,[[2.374,.625,.446],[2.293,.677,.676],[2.165,.737,.798],[1.978,.791,.854]],s);
    line([2.375,.349,.473*s],[2.282,.396,.737*s],.096,trim);
    line([2.38,.366,.493*s],[2.259,.409,.736*s],.031,bright,5);
    trace(span(8,t=>lift(shell(1.213+t*.936,(.395+.107*t)*s),.004)),.018,k.col,paint);
    rear(k,s,[[-2.376,.772,.384],[-2.343,.809,.712],[-2.229,.841,.85],[-1.946,.899,.891]]);
    line([-2.376,.739,.432*s],[-2.365,.768,.644*s],.026,'#e6d6b8',lens);
    box(-2.284,.226,.519*s,.23,.069,.178,steel,5);
  }
}
function gtEnds(k){
  const {sheet,trace,line,part,round}=k;
  grille(k,2.364,.274,.414,.242,3,-.273);
  trace(span(16,t=>[-2.319+.242*(2*t-1)**4,.727+.097*(2*t-1)**2,1.554*(t-.5)]),.041,stop,lens);
  for(const s of sides){
    swept(sheet,[[2.326,.566,.401],[2.218,.643,.677],[2.019,.713,.827],[1.794,.77,.879]],s);
    line([2.301,.317,.49*s],[2.114,.412,.758*s],.108,trim);
    rear(k,s,[[-2.203,.801,.638],[-2.154,.834,.774],[-1.904,.888,.866]],.063);
    for(const z of [.482,.591]){
      part(round,-2.241,.258,z*s,.216,.124,.117,steel,5);
      part(round,-2.297,.255,z*s,.147,.086,.093,trim);
    }
  }
}
function hatchEnds(k){
  const {sheet,line,part,round}=k;
  grille(k,2.161,.263,.399,.254,3,-.33);
  for(const s of sides){
    swept(sheet,[[2.123,.531,.407],[1.982,.662,.68],[1.771,.731,.81],[1.512,.805,.861]],s);
    part(round,1.972,.407,s*.71,.133,.127,.157,trim);
    part(round,2.013,.413,s*.719,.082,.084,.106,'#ead5a7',lens);
    rear(k,s,[[-2.12,.721,.479],[-2.045,.83,.746],[-1.845,.951,.808],[-1.684,1.163,.725]],.112);
    line([-2.079,.802,.656*s],[-2.014,.89,.772*s],.041,bright,5);
  }
}
function vanEnds(k){
  const {sheet,line,box}=k;
  grille(k,2.423,.469,.491,.176,3,-.154);
  for(const s of sides){
    swept(sheet,[[2.401,.654,.484],[2.297,.72,.739],[2.106,.772,.833],[1.828,.856,.882]],s);
    line([2.39,.321,.557*s],[2.287,.427,.759*s],.088,trim);
    line([2.429,.332,.574*s],[2.318,.438,.756*s],.026,bright,5);
    rear(k,s,[[-2.412,.706,.622],[-2.345,.865,.81],[-2.202,1.004,.872],[-1.997,1.485,.721]],.108);
    line([-2.358,.866,.832*s],[-2.293,.957,.87*s],.061,'#f5dac1',lens);
    box(-2.371,.326,.426*s,.098,.041,.151,stop,lens);
  }
}
// Project a stacked lens onto the convex corner of a wing. Taper at
// the outer corner and tuck the housing back inside the sheet metal.
function surround({sheet},s,edge,pickup){
  const colours=pickup?[trim,steel,'#d3dce3','#d08a37',trim]:
    [trim,'#35393d','#262a2e',steel,trim];
  const levels=[[-.092,.116],[-.003,.103],[.013,.082],[.012,-.039],[0,-.074],[-.079,-.113]];
  const rows=levels.map(([d,h])=>edge.map(([x,y,z],i)=>{
    const t=i/(edge.length-1);
    return [x+d*(1-.65*t),y+h*(1-.422*t),s*(z+d*t)];
  }));
  for(let i=0;i<colours.length;i++){
    const pair=[rows[i],rows[i+1]];
    sheet(s>0?pair:pair.reverse(),colours[i],pickup&&i>=2&&i<=3?lens:i===1?5:rubber);
  }
}
function truckEnds(k){
  const {box,line,trace,shell}=k;
  box(2.421,.49,0,.047,.387,1.178,trim);
  for(let i=-5;i<=5;i++)box(2.453,.538,i*.099,.024,.292,.026,steel,5);
  box(2.441,.666,0,.072,.066,1.171,bright,5);
  box(2.42,.258,0,.103,.132,1.411,steel,5);
  for(const s of sides){
    surround(k,s,[[2.436,.764,.536],[2.428,.779,.681],[2.378,.812,.79],[2.257,.846,.855],[2.088,.895,.873]],true);
    line([2.439,.814,s*.566],[2.433,.835,s*.683],.023,bright,5);
    trace(span(6,t=>lift(shell(1.324+t*.872,(.41-.081*t)*s),.008)),.034,k.col,paint);
    line([-2.428,.656,.791*s],[-2.384,.968,.804*s],.117,stop,lens);
    line([-2.459,.741,.791*s],[-2.454,.812,.802*s],.065,'#e6e2cc',lens);
  }
}
function trailEnds(k){
  const {box,part,round,line,trace,shell}=k;
  grille(k,2.423,.488,.514,.344,5,0);
  box(2.391,.277,0,.12,.141,1.424,trim);
  box(2.452,.227,0,.066,.118,.746,steel,5);
  for(const s of sides){
    surround(k,s,[[2.41,.73,.501],[2.398,.745,.681],[2.324,.791,.794],[2.17,.853,.874]],false);
    for(const z of [.586,.749]){
      const x=2.418-(z-.586)*.28,y=.738+(z-.586)*.285;
      part(round,x,y,s*z,.075,.145,.14,bright,5);
      part(round,x+.02,y,s*z,.063,.11,.109,'#acbfcc',lens);
    }
    trace(span(8,t=>lift(shell(1.292+t*.889,(.591-.109*t)*s),.008)),.029,k.col,paint);
    rear(k,s,[[-2.131,.738,.547],[-2.085,.802,.758],[-1.976,.944,.903],[-1.929,1.111,.862]],.114);
    line([-2.16,.724,.556*s],[-2.117,.777,.759*s],.035,'#eb923b',lens);
  }
}
