// Coordinates are in the parking bay, front towards +X. Each stamping
// specifies the belt, shoulder width, axle centres and glazing in metres.
// Share actual hardware (wheel tools, seals and lamps), not stretched shells.
const black='#13171a',bright='#adbdc3',smoke='#14202a',red='#b70910';
const sides=[-1,1],paint=42,glass=43,seal=44,lamp=45;
const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function along(rows,x){
  const i=rows.findIndex(a=>a[0]>=x);
  if(i<=0)return rows[i===0?0:rows.length-1];
  const a=rows[i-1],b=rows[i],t=(x-a[0])/(b[0]-a[0]);
  return a.map((v,k)=>v+t*(b[k]-v));
}
const estate={
  // Long cargo roof, tall rear lamp towers and squared-off tailgate.
  sections:[[-1.96,.74,.55],[-1.91,.843,.743],[-1.79,.921,.844],[-1.55,.944,.889],[-1,.93,.89],[.18,.894,.875],[.95,.883,.895],[1.33,.844,.89],[1.66,.785,.84],[1.83,.745,.76],[1.948,.711,.56]],
  axles:[-1.217,1.235],r:.306,spokes:5,posts:[[-1.09,-1.02],[-.254,-.326]],
  // [X, centre height, half width, sweep, edge fall]
  rear:[-1.874,.944,.805,.106,.065],start:[-1.59,1.416,.691,.083,.062],
  end:[.299,1.435,.659,-.118,.068],front:[1.03,.928,.814,-.15,.066],
  crown:.061,roof:touring,face:estateTrim
};
const fastback={
  // Low waist, raised rear haunches and a continuous raked backlight.
  sections:[[-1.94,.76,.588],[-1.9,.852,.707],[-1.788,.898,.811],[-1.42,.904,.899],[-1.176,.9,.91],[-.798,.861,.873],[.26,.819,.86],[.988,.811,.891],[1.294,.772,.903],[1.58,.706,.877],[1.84,.637,.766],[1.958,.561,.476]],
  axles:[-1.267,1.27],r:.315,spokes:7,posts:[[-.507,-.439]],
  rear:[-1.56,.935,.784,.208,.078],start:[-.729,1.317,.635,.053,.06],
  end:[.122,1.321,.62,-.121,.06],front:[.997,.868,.807,-.186,.084],
  crown:.047,roof:sport,face:sportTrim
};
const hatch={
  // Clipped overhangs, steep screen, rising side glass and contrasting cap.
  sections:[[-1.79,.707,.517],[-1.753,.818,.679],[-1.636,.956,.795],[-1.295,.975,.851],[-.66,.939,.832],[0,.902,.83],[.789,.857,.849],[1.14,.808,.868],[1.423,.749,.837],[1.689,.671,.718],[1.799,.589,.422]],
  axles:[-1.167,1.128],r:.294,spokes:4,posts:[[-1.054,-.91],[-.231,-.254]],
  rear:[-1.706,1.007,.785,.137,.124],start:[-1.336,1.423,.665,.13,.059],
  end:[.247,1.451,.625,-.154,.07],front:[1.074,.882,.772,-.173,.078],
  crown:.072,roof:city,face:cityTrim
};

export function compactBodies(style,tools){
  stampCar([fastback,hatch,estate,shortBed,utility,shuttle,patrol][style],style,tools);
}

// Shared construction tools, in metres. The caller supplies the complete
// longitudinal profile, axle data, roof and nose for each body.
export function stampCar(spec,style,tools){
  const {col,box,line,sheet,part,round,tyre}=tools;
  const {sections,axles,r,spokes,posts,rear,start,end,front,crown}=spec;
  const trace=(pts,d,c=black,k=seal)=>pts.slice(1).forEach((p,i)=>line(pts[i],p,d,c,k));
  const shell=(x,t)=>{
    const [,y,w]=along(sections,x),a=Math.abs(t);
    if(spec.deck&&x<spec.deck[0]&&a<.89)return [x,spec.deck[1],w*.964*t];
    return [x,y+.032-.027*t*t-.048*Math.pow(a,8),w*.964*t];
  };
  const xs=sections.map(a=>a[0]),well=r+.061;
  for(const x of axles)for(let j=-6;j<=6;j++)xs.push(x+well*Math.sin(j*Math.PI/12));
  xs.sort((a,b)=>a-b);
  box(0,.136,0,sections.at(-1)[0]-sections[0][0]-.39,.188,1.392,black);
  // Rolled rocker panel, tucked lower doors, flared arches, character
  // line and crowned upper fenders. Pinch back beneath each wheel lip.
  sheet(xs.map(x=>{
    const [,y,w]=along(sections,x),dx=Math.min(...axles.map(a=>Math.abs(a-x)));
    const sill=dx<=well+.000001?r+Math.sqrt(Math.max(0,well*well-dx*dx)):.208;
    const side=[[x,sill,w-.052],[x,sill+.021,w-.018],[x,sill+.049,w],
      [x,Math.max(sill+.053,y-.174),w-.01],[x,Math.max(sill+.054,y-.107),w+.003],shell(x,1)];
    return [...side.map(([a,b,z])=>[a,b,-z]),...[-.89,-.74,-.58,-.3,0,.3,.58,.74,.89].map(t=>shell(x,t)),...side.reverse()];
  }),col,paint);
  for(const s of sides){
    const x=sections[s<0?0:sections.length-1][0],top=range(12,u=>shell(x,2*u-1));
    const rows=[top,top.map(([,y,z])=>[x+s*.009,y-.106,z]),top.map(([,y,z])=>[x,.261,z*.96]),top.map(([,y,z])=>[x-s*.096,.179,z*.875])];
    sheet(s===1?rows:rows.reverse(),col,paint);
    box(x-s*.042,.223,0,.119,.1,.977,black);
    if(s===-1){
      box(x-.008,.488,0,.019,.026,.666,bright,5);
      box(x-.01,.58,0,.021,.052,.167,black);
      for(const d of sides)box(x-.014,.298,d*.43,.026,.032,.088,red,lamp);
    }
    box(x+s*.013,.33,0,.018,.12,.371,'#e0e2d4',5);
    box(x+s*.024,.382,0,.006,.033,.217,'#3a4043');
    for(const a of axles){
      const arc=(i,d)=>[a-(well+d)*Math.cos(i*Math.PI),r+(well+d)*Math.sin(i*Math.PI),s*(along(sections,a-well*Math.cos(i*Math.PI))[2]+.009)];
      const liner=range(12,i=>{
        const [x,y,z]=arc(i,-.005);
        return [[x,y,z],[x,y,s*.49],[x,.175,s*.49]];
      });
      sheet(s>0?liner:liner.reverse(),black,seal);
      const lip=[range(12,i=>arc(i,-.026)),range(12,i=>arc(i,.009))];
      sheet(s<0?lip:lip.reverse(),style===2?'#282b2d':col,style===2?seal:paint);
      const offset=along(sections,a)[2]-.013;
      const disk=(d,diam,w,c,k=seal)=>part(tyre,a,r,(offset+d)*s,diam*r,diam*r,w,c,k);
      if(spec.wheel){spec.wheel(disk,tools,a,r,offset,s);continue}
      disk(-.101,2,.206,'#191b1c');disk(.002,1.538,.012,'#343536');disk(.009,1.416,.014,bright,5);
      disk(.018,1.304,.012,'#1b1c1e');disk(.025,.986,.01,'#515459',5);
      for(let j=0;j<spokes;j++){
        const theta=j*2*Math.PI/spokes+.16;
        const pt=(u,v)=>[a+r*u*Math.cos(theta+v),r+r*u*Math.sin(theta+v),s*(offset+.042)];
        if(style===1)line(pt(.16,0),pt(.659,.14),.064,bright,5);
        else for(const dir of sides)line(pt(.14,0),pt(.667,.106*dir),.021,bright,5);
      }
      disk(.046,.384,.03,'#8c999e',5);disk(.064,.211,.008,black);
    }
    const inner=axles.map((a,i)=>a+(i?-1:1)*(well+.013));
    box((inner[0]+inner[1])*.5,.188,.831*s,inner[1]-inner[0],.066,.059,black);
    const door=(x,t)=>{const [,y,w]=along(sections,x);return [x,.251+t*(y-.331),s*(w+.002)]};
    for(const x of (spec.doors||[inner[0],posts.at(-1)[0],inner[1]])){
      trace([door(x,0),door(x,.79),door(x,.99)],.011);
      if(x!==(spec.doors?.at(-1)??inner[1])){const [u,h,z]=door(x+.146,.847);part(round,u,h,z,.17,.04,.046,bright,5)}
    }
    const seam=range(7,t=>shell(front[0]-.081+t*(sections.at(-1)[0]-front[0]-.078),s*(.71-.155*t)));
    trace(seam,.012,'#33393a');
  }
  // Parametric glass, so wipers, seals and demister wires stay on the curvature.
  const row=([x,y,w,bow,drop],t)=>[x+bow*t*t,y-drop*t*t,w*t];
  const loft=(a,b,bulge)=>(u,t)=>row(a,t).map((v,k)=>v*(1-u)+row(b,t)[k]*u+(k===1?4*u*(1-u)*bulge:0));
  const tail=loft(rear,start,.016),roof=loft(start,end,crown),screen=loft(end,front,.038);
  const band=(fn,u,v,h=0)=>range(4,i=>range(10,j=>{const [x,y,z]=fn(u+(v-u)*i,2*j-1);return [x,y+h,z]}));
  for(const fn of [tail,screen]){
    // Second UV island of finish 43 holds the windscreen, top to cowl.
    const pane=fn===screen?glass+.5:glass;
    if(spec.border){
      const sealBand=(a,z)=>sheet(band(fn,a,z),black,seal);
      sealBand(0,.046);sheet(band(fn,.046,.934),smoke,pane);sealBand(.934,1);
    }else sheet(band(fn,0,1),smoke,pane);
    for(const u of [0,1])trace(range(10,i=>fn(u,2*i-1)),.027);
  }
  if(style!==3)for(let i=1;i<=4;i++)trace(range(6,t=>tail(i*.165,1.77*t-.885)),.005,'#966246',5);
  for(const s of sides){
    const base=x=>[x,...along(sections,x).slice(1).map((a,k)=>k?s*(a-.044):a-.026)];
    const bottom=[tail(0,s),...posts.map(([x])=>base(x)),screen(1,s)];
    const top=[roof(0,s),...posts.map(([,x])=>roof((x-start[0])/(end[0]-start[0]),s)),roof(1,s)];
    const edge=[bottom,bottom.map((p,i)=>p.map((v,j)=>(v+top[i][j])/2+(j===2?s*.022:0))),top];
    edge[1][0]=tail(.5,s);edge[1][top.length-1]=screen(.5,s);
    sheet(s>0?edge:[...edge].reverse(),smoke,glass);
    trace(bottom,.029,style===1?black:bright,style===1?seal:5);
    for(let j=1;j<top.length-1;j++)trace(edge.map(a=>a[j]),j===top.length-2?.081:.058);
    trace(range(4,t=>tail(t,s)),style===0?.142:.107,col,paint);
    trace(range(4,t=>screen(t,s)),.057,col,paint);
    trace(range(6,t=>roof(t,s)),.051,style===1?black:col,style===1?seal:paint);
    trace(range(4,t=>screen(.823+.062*t,.41*s-.36+.66*t)),.017);
    const [x,y,z]=screen(.872,s);
    line([x,y,z],[x-.058,y+.017,s*.926],.048,black);
    part(round,x-.081,y+.049,s*.914,.158,.102,.159,style===0?black:col,style===0?seal:paint);
    part(round,x-.141,y+.05,s*.917,.058,.077,.132,bright,5);
  }
  const kit={...tools,trace,roof,tail,band,shell,screen,spec};
  spec.roof(kit);spec.face(kit);
}

// The wagon's twin rails sit above the glass. Two distinct roof panes
// break at the centre reinforcement, leaving a solid cargo section.
function touring({sheet,band,roof,trace,col,line,box}){
  sheet(band(roof,0,.262),col,paint);
  sheet(band(roof,.262,.887),'#10191d',glass);
  sheet(band(roof,.887,1),col,paint);
  for(const t of [.262,.581,.887])trace(range(10,i=>roof(t,2*i-1)),t===.581?.041:.024);
  for(const s of sides){
    sheet(range(9,u=>[.83,1].map(t=>{const [x,y,z]=roof(u,s*t);return [x,y+.007,z]})).map(a=>s===1?a:a.reverse()),col,paint);
    const rail=u=>{const [x,h,z]=roof(u,.854*s);return [x,h+.071,z]};
    for(const t of [.063,.517,.938])line(roof(t,.854*s),rail(t),.054,black);
    trace(range(8,i=>rail(i*.875+.063)),.042,bright,5);
    trace(range(6,i=>roof(i,.812*s)),.024);
  }
  box(-1.59,1.374,0,.215,.043,1.268,col,paint);
  box(-1.702,1.372,0,.021,.026,.564,red,lamp);
}
// Hollow light units with a continuous wraparound lens. Bend the back
// into the wing so the housing never floats away at a corner.
export function swept(sheet,edge,s){
  const layers=[
    [-.061,-.082,-.045],[-.005,-.055,0],[.015,-.034,.013],
    [.019,.009,.017],[.011,.032,.009],[-.017,.047,-.014],[-.122,.018,-.082]
  ];
  const bands=[black,'#455865','#9aafbc','#e8f4fa','#adc5ca',black];
  const rows=layers.map(([dx,dy,dz])=>edge.map(([x,h,z],i)=>[x+dx,h+dy*(i===3?.46:1),(z+dz)*s]));
  for(let i=0;i<bands.length;i++){
    const pair=[rows[i],rows[i+1]];
    sheet(s<0?pair:pair.reverse(),bands[i],i>0&&i<5?lamp:seal);
  }
  for(const index of [0,3]){
    const pts=rows.map(a=>a[index]);
    const cap=[pts,pts.map(()=>edge[index].map((v,i)=>i===2?v*s:v))];
    sheet((s>0)===(index===0)?cap:cap.reverse(),black,seal);
  }
}
function estateTrim({sheet,box,line,tail,trace,part,round}){
  box(1.953,.502,0,.037,.172,.851,black);
  for(let i=0;i<4;i++)box(1.974,.521+.04*i,0,.014,.013,.793,bright,5);
  part(round,1.981,.588,0,.032,.096,.092,bright,5);
  for(const s of sides){
    swept(sheet,[[1.926,.647,.401],[1.851,.666,.654],[1.764,.691,.766],[1.603,.735,.822]],s);
    line([1.939,.339,.5*s],[1.865,.345,.69*s],.079,black);
    trace([[-1.951,.767,s*.446],[-1.926,.793,s*.677],[-1.872,.818,s*.777],[-1.758,.853,s*.821],...range(4,t=>tail(.045+.791*t,s)).map(([x,h,z])=>[x-.041,h,z+s*.04])],.087,red,lamp);
    line([-1.927,.779,s*.578],[-1.865,.809,s*.758],.033,'#f7e6d2',lamp);
  }
  line(tail(.162,-.57),tail(.221,.21),.025,black);
}
function sport({sheet,band,roof,trace,col}){
  sheet(band(roof,0,1),col,paint);
  for(const s of sides){
    trace(range(8,t=>roof(t,.88*s)),.019);
    trace(range(8,t=>roof(t,.82*s)),.021,col,paint);
  }
}
function sportTrim({sheet,box,line,trace,col,part,round,shell}){
  const wing=t=>[-1.87+.151*t*t,.922-.046*t*t,.772*t];
  for(const s of sides)line([-1.758,.815,s*.479],wing(.62*s),.056,black);
  trace(range(12,t=>wing(2*t-1)),.065,col,paint);
  trace(range(12,t=>[-1.946+.229*(2*t-1)**4,.791+.028*Math.sin(t*Math.PI),1.592*(t-.5)]),.054,red,lamp);
  for(const s of sides){
    swept(sheet,[[1.919,.547,.414],[1.836,.595,.653],[1.686,.667,.796],[1.516,.697,.839]],s);
    line([1.867,.312,.466*s],[1.773,.345,.737*s],.106,black);
    for(const x of [1.284,1.338,1.392])line(shell(x,s*.344),shell(x+.023,s*.542),.027,black);
    part(round,-1.894,.249,.521*s,.153,.084,.185,bright,5);
  }
  box(1.953,.281,0,.056,.255,.879,black);
  box(1.984,.489,0,.012,.022,.787,bright,5);
  box(1.987,.331,0,.021,.117,.391,'#e2e3d9',5);
}
function city({roof,sheet,band,trace,box,line}){
  sheet(band(roof,0,1),'#262b30',paint);
  for(const s of sides)trace(range(7,i=>roof(i,s*.841)),.019);
  box(-1.32,1.383,0,.227,.052,1.224,'#24262a',paint);
  box(-1.44,1.39,0,.025,.034,.433,red,lamp);
  line(roof(.212,0),[-1.212,1.668,0],.024,black);
}
function cityTrim({sheet,line,box,part,round,trace,tail}){
  for(const s of sides){
    // Large circular projector with a separate polished bezel.
    const lens=(r,depth)=>range(16,t=>{
      const u=r*Math.cos(t*Math.PI*2),v=r*Math.sin(t*Math.PI*2);
      return [1.711+depth-.397*u-.522*v,.674+v,.615*s+s*u];
    });
    const rings=[[.155,-.131],[.149,-.021],[.134,.015],[.12,.022],[.104,.018],[.094,.022],[.061,.034],[.003,.048]];
    const tints=[black,'#525c63',bright,'#f5f4de','#3c4b5b','#a3bacc','#dfedfa'];
    for(let i=0;i<tints.length;i++){
      const band=rings.slice(i,i+2).map(q=>lens(...q));
      sheet(s<0?band:band.reverse(),tints[i],i<2?seal:i===2?5:lamp);
    }
    line([1.73,.331,.47*s],[1.637,.331,.697*s],.066,black);
  }
  box(1.79,.249,0,.057,.248,.828,black);
  for(let i=-5;i<=5;i++)box(1.818,.276,i*.066,.017,.182,.019,'#42464b',5);
  box(1.838,.343,0,.012,.097,.373,'#e3dbce',5);
  line(tail(.2,.48),tail(.302,-.321),.034,black);
}

// Short bays have their own sheet metal. The van's windshield runs into
// the bonnet. The pickup trades rear seats for a full-depth lined box.
const shuttle={
  sections:[[-1.97,.842,.694],[-1.92,.946,.791],[-1.788,1.012,.892],[-1.47,1.011,.907],[-.46,.977,.91],[.521,.932,.902],[1.203,.853,.895],[1.546,.789,.864],[1.815,.712,.799],[1.944,.666,.617]],
  axles:[-1.279,1.208],r:.308,spokes:6,posts:[[-1.185,-1.145],[-.046,-.134],[.924,.648]],doors:[-.86,-.021,.815],
  rear:[-1.952,1.046,.842,.129,.064],start:[-1.78,1.625,.738,.087,.073],
  end:[.647,1.635,.689,-.115,.092],front:[1.459,.873,.833,-.112,.086],
  crown:.059,roof:pressedRoof,face:shuttleTrim
};
const shortBed={
  sections:[[-1.968,.93,.729],[-1.891,.959,.828],[-1.674,.967,.878],[-1.343,.97,.899],[-.635,.961,.879],[-.485,.952,.87],[.609,.977,.879],[1.281,.979,.899],[1.778,.926,.85],[1.929,.878,.761],[1.955,.87,.695]],
  axles:[-1.291,1.244],r:.347,spokes:6,posts:[[-.146,-.152]],doors:[-.165,.799],
  rear:[-.435,1.023,.812,.035,.062],start:[-.396,1.547,.731,.036,.053],
  end:[.485,1.568,.697,-.071,.067],front:[1.048,1.026,.818,-.118,.073],
  crown:.038,roof:truckCab,face:boxTrim
};
const patrol={
  sections:[[-1.959,.817,.617],[-1.888,.899,.759],[-1.686,.99,.874],[-1.341,.991,.919],[-.426,.949,.877],[.297,.928,.886],[.911,.938,.896],[1.253,.908,.913],[1.687,.843,.867],[1.824,.821,.776],[1.87,.789,.633]],
  axles:[-1.246,1.156],r:.333,spokes:5,posts:[[-1.143,-1.021],[-.174,-.207]],
  rear:[-1.871,1.001,.823,.143,.084],start:[-1.407,1.513,.699,.068,.065],
  end:[.352,1.543,.66,-.091,.066],front:[1.099,.97,.823,-.124,.072],
  crown:.046,roof:lightBar,face:interceptor
};
const utility={
  sections:[[-1.962,.939,.647],[-1.908,1.002,.77],[-1.788,1.073,.882],[-1.375,1.043,.931],[-.57,1.014,.889],[.431,1.01,.883],[1.226,1.002,.928],[1.691,.942,.904],[1.886,.874,.808],[1.954,.832,.676]],
  axles:[-1.23,1.251],r:.372,spokes:5,posts:[[-1.013,-.936],[-.217,-.269]],
  rear:[-1.878,1.116,.845,.149,.067],start:[-1.573,1.602,.743,.108,.039],
  end:[.467,1.628,.697,-.108,.051],front:[1.074,1.056,.842,-.109,.075],
  crown:.056,roof:rack,face:trailTrim
};
function pressedRoof({roof,band,sheet,col,trace,box,line}){
  sheet(band(roof,0,1),col,paint);
  for(let i=-3;i<=3;i++){
    const rib=range(9,t=>roof(.082+.544*t,i*.224));
    trace(rib,.027,col,paint);
  }
  for(const s of sides){
    trace(range(8,t=>roof(t,.844*s)),.021);
    line([-.655,.842,s*.908],[-1.768,.883,s*.902],.042,black);
    line([-.655,.857,s*.927],[-1.765,.895,s*.921],.017,bright,5);
    box(-.193,.769,s*.917,.134,.038,.027,bright,5);
    // Large rear wrap lenses down each corner of the liftgate.
    line([-1.938,.713,.772*s],[-1.891,.974,.821*s],.119,red,lamp);
    line([-1.891,.974,.821*s],[-1.729,1.433,.799*s],.11,red,lamp);
    line([-1.933,.866,.804*s],[-1.927,.927,.811*s],.094,'#e7d4c4',lamp);
    box(-1.454,1.616,.593*s,.375,.036,.067,col,paint);
  }
  box(-1.796,1.598,0,.191,.039,1.252,col,paint);
  box(-1.896,1.591,0,.023,.041,.61,red,lamp);
}
function shuttleTrim({sheet,box,tail,line,part,round}){
  for(const s of sides){
    swept(sheet,[[1.914,.641,.416],[1.833,.694,.676],[1.742,.733,.776],[1.464,.789,.824]],s);
    line([1.941,.604,.38*s],[1.785,.729,.757*s],.031,bright,5);
    part(round,1.879,.389,.652*s,.08,.145,.183,black);
    part(round,1.912,.375,.661*s,.04,.057,.096,'#e0d9b7',lamp);
  }
  box(1.947,.467,0,.052,.161,.885,black);
  for(let i=0;i<3;i++)box(1.975,.49+.051*i,0,.011,.014,.824,bright,5);
  line(tail(.138,.011),tail(.202,-.78),.032,black);
}
function truckCab({roof,band,sheet,col,trace,box,line}){
  sheet(band(roof,0,1),col,paint);
  for(let j=-2;j<=2;j++)trace(range(5,i=>roof(.079+.671*i,j*.298)),.022,col,paint);
  box(-.444,1.47,0,.061,.044,.396,red,lamp);
  // Floor above the compact chassis, rolled bed rails, exposed wheel
  // tubs, tie-down holes and a separate stamped tailgate.
  box(-1.203,1.006,0,1.471,.027,1.54,'#41454a',paint);
  for(let i=-6;i<=6;i++)box(-1.183,1.032,i*.105,1.298,.031,.047,'#737a7c',5);
  for(const s of sides){
    box(-1.208,.878,s*.794,1.441,.274,.111,col,paint);
    box(-1.195,1.149,s*.795,1.481,.039,.119,black);
    box(-1.222,1.022,s*.634,.632,.12,.186,'#555d62',paint);
    box(-1.21,.237,s*.893,.535,.121,.091,black);
    line([-.518,.318,s*.876],[-.51,.939,s*.874],.02,black);
    for(const x of [-1.796,-.593])box(x,1.191,s*.796,.092,.009,.039,bright,5);
  }
  box(-1.902,.907,0,.123,.24,1.52,col,paint);
  box(-1.918,1.142,0,.092,.036,1.61,black);
  box(-1.966,.991,0,.023,.067,.343,black);
}
function boxTrim({sheet,box,line,part,round,shell}){
  box(1.952,.486,0,.052,.352,1.075,black);
  for(let j=-4;j<=4;j++)box(1.983,.527,j*.107,.012,.261,.019,bright,5);
  for(const s of sides){
    line([1.944,.809,0],[1.916,.823,.664*s],.039,bright,5);
    swept(sheet,[[1.962,.765,.512],[1.945,.793,.688],[1.901,.824,.784],[1.646,.89,.859]],s);
    line([1.963,.662,.561*s],[1.932,.678,.743*s],.043,'#f9a038',lamp);
    line([-1.912,.681,.785*s],[-1.923,1.116,.78*s],.109,red,lamp);
    line(shell(1.086,.429*s),shell(1.772,.324*s),.039,'#53575a',5);
  }
  part(round,1.982,.665,0,.029,.113,.176,'#284563',5);
}
function lightBar({box,roof,band,sheet,col,line,part,round}){
  sheet(band(roof,0,1),col,paint);
  box(-.187,1.614,0,.239,.042,1.404,black);
  for(const s of sides){
    const tint=s===1?'#0b50db':'#df1b11';
    box(-.186,1.655,.381*s,.224,.068,.596,tint,lamp);
    box(-.191,1.657,.09*s,.232,.064,.164,'#e5e7d7',lamp);
    for(let i=0;i<4;i++)box(-.186,1.657,(.228+.116*i)*s,.23,.072,.018,'#e7eef1',5);
    line([-.16,1.481,s*.682],[-.16,1.626,s*.588],.058,black);
    box(.003,.55,s*.893,1.512,.206,.041,'#0b2948',paint);
    box(.003,.75,s*.894,1.512,.025,.043,'#dcad58',5);
    part(round,.293,.654,s*.927,.164,.15,.019,'#edc068',5);
    line([-.623,.551,s*.919],[-.301,.748,s*.919],.044,'#e6ebe6',paint);
  }
  line(roof(.163,.399),[-1.243,1.928,.282],.013,black);
  box(-.798,1.586,-.168,.226,.051,.271,black);
}
function interceptor({sheet,box,line,part,round,tail}){
  box(1.861,.48,0,.063,.268,.962,black);
  for(const s of sides){
    swept(sheet,[[1.855,.715,.416],[1.808,.751,.69],[1.709,.782,.809],[1.499,.828,.854]],s);
    box(1.917,.23,s*.432,.144,.605,.062,black);
    box(1.922,.526,s*.219,.035,.066,.228,s>0?'#1752fc':'#eb1511',lamp);
    line([-1.932,.772,.447*s],[-1.902,.824,.729*s],.112,red,lamp);
    line([-1.902,.824,.729*s],[-1.692,.889,.858*s],.105,red,lamp);
    part(round,.819,1.13,s*.791,.144,.168,.154,black);
    part(round,.88,1.133,s*.799,.051,.134,.131,'#e5e6de',5);
  }
  for(const h of [.306,.734])line([1.951,h,-.477],[1.951,h,.477],.048,black);
  line(tail(.172,0),tail(.281,.736),.029,black);
}
function rack({sheet,roof,band,trace,col,box,line}){
  sheet(band(roof,0,1),col,paint);
  for(const s of sides){
    for(const t of [.062,.449,.92]){
      const [x,y,z]=roof(t,s*.808);
      box(x,y-.01,z,.146,1.787-y,.095,black);
    }
    box(-.551,1.769,.592*s,1.886,.047,.075,'#4b555b',5);
    trace(range(6,t=>roof(t,.73*s)),.023);
    box(.013,.177,s*.913,1.582,.083,.127,black);
    box(.013,.256,s*.928,1.582,.024,.086,'#7d8486',5);
    for(const a of [-1.23,1.251]){
      trace(range(14,t=>[a+.442*Math.cos(t*Math.PI),.372+.44*Math.sin(t*Math.PI),.924*s]),.071,'#222527');
    }
  }
  for(const x of [-1.231,.141]){
    box(x,1.806,0,.096,.046,1.297,black);
    for(const s of sides)box(x,1.792,s*.598,.138,.064,.118,black);
  }
  box(-1.56,1.568,0,.214,.063,1.319,col,paint);
}
function trailTrim({sheet,box,line,part,round,tail}){
  box(1.947,.452,0,.061,.349,1.093,black);
  for(let i=-3;i<=3;i++)box(1.982,.483,i*.137,.017,.299,.055,bright,5);
  box(1.923,.276,0,.118,.141,1.312,black);
  box(1.98,.241,0,.03,.107,.822,'#707674',5);
  for(const s of sides){
    swept(sheet,[[1.956,.755,.543],[1.938,.783,.683],[1.863,.822,.81],[1.661,.884,.894]],s);
    line([1.953,.69,.576*s],[1.918,.723,.755*s],.031,'#e18d29',lamp);
    part(round,1.916,.404,.693*s,.089,.084,.093,bright,5);
    line([-1.937,.812,.496*s],[-1.924,.845,.754*s],.083,red,lamp);
    line([-1.917,.73,.745*s],[-1.745,1.171,.854*s],.131,red,lamp);
    line([-1.912,.853,.761*s],[-1.877,.948,.8*s],.114,'#ebefe5',lamp);
  }
  line(tail(.218,.202),tail(.312,-.6),.032,black);
}
