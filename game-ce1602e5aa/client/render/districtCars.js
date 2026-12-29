// Four-metre district cars. Local X points at the bonnet. Section rows
// give X, belt height and half-width. Glass rows add sweep and edge drop.
// Every body has separate roof hardware and lighting assemblies.
import {stampCar,swept} from './compactBodies.js';
const sides=[-1,1],black='#14181b',steel='#91a0a5',red='#c41b19',aluminium='#c1c9c9';
const paint=42,glass=43,rubber=44,lamp=45;
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const lifted=([x,y,z],d)=>[x,y+d,z];
const wagon={
  sections:[[-1.944,.771,.662],[-1.901,.858,.777],[-1.743,.918,.865],[-1.31,.914,.894],[-.78,.898,.864],[.204,.851,.849],[.984,.858,.883],[1.255,.842,.899],[1.584,.81,.861],[1.805,.739,.783],[1.934,.675,.613]],
  axles:[-1.217,1.232],r:.317,posts:[[-1.148,-1.048],[-.219,-.317]],
  rear:[-1.891,.948,.796,.155,.073],start:[-1.515,1.393,.661,.091,.06],
  end:[.219,1.43,.64,-.117,.069],front:[.998,.909,.807,-.145,.072],
  crown:.069,roof:wagonCap,face:touringNose,wheel:alloy(6,.79)
};
const coupe={
  sections:[[-1.938,.81,.529],[-1.884,.897,.703],[-1.717,.926,.845],[-1.243,.941,.922],[-.77,.855,.875],[-.228,.818,.832],[.402,.783,.829],[1.122,.796,.903],[1.328,.789,.911],[1.579,.742,.877],[1.827,.651,.762],[1.956,.587,.538]],
  axles:[-1.279,1.236],r:.318,posts:[[-.679,-.604]],doors:[-.884,.817],
  rear:[-1.498,.974,.789,.173,.075],start:[-.698,1.286,.574,.089,.081],
  end:[.073,1.283,.577,-.077,.068],front:[.874,.829,.772,-.154,.074],
  crown:.053,roof:coupeCanopy,face:coupeNose,wheel:alloy(5,.85,true)
};
const city={
  sections:[[-1.731,.729,.574],[-1.682,.837,.732],[-1.536,.931,.808],[-1.162,.961,.86],[-.562,.917,.824],[.33,.883,.84],[1.15,.845,.878],[1.308,.801,.857],[1.575,.749,.757],[1.755,.604,.454]],
  axles:[-1.119,1.066],r:.292,posts:[[-.496,-.423]],doors:[-.75,.685],
  rear:[-1.673,.99,.772,.165,.096],start:[-1.202,1.413,.669,.119,.081],
  end:[.255,1.439,.643,-.11,.061],front:[1.116,.887,.79,-.115,.069],
  crown:.083,roof:foldingTop,face:cityNose,wheel:alloy(8,.71)
};
const passengerVan={
  sections:[[-1.951,.841,.664],[-1.911,.967,.821],[-1.733,1.003,.888],[-1.294,1.017,.912],[-.643,.974,.903],[.581,.94,.895],[1.178,.896,.888],[1.426,.821,.873],[1.766,.78,.819],[1.948,.691,.643]],
  axles:[-1.308,1.233],r:.32,posts:[[-1.049,-1.013],[-.071,-.192],[.973,.68]],doors:[-.887,-.062,.813],
  rear:[-1.929,1.053,.846,.156,.089],start:[-1.691,1.59,.721,.073,.051],
  end:[.704,1.639,.693,-.114,.071],front:[1.468,.894,.847,-.134,.091],
  crown:.087,roof:vanCap,face:vanNose,wheel:alloy(7,.73)
};
const pickup={
  sections:[[-1.948,.891,.742],[-1.883,.968,.848],[-1.627,.967,.881],[-1.26,.962,.893],[-.762,.953,.868],[-.65,.951,.866],[-.568,.963,.874],[-.26,.937,.878],[.809,.942,.874],[1.294,.954,.9],[1.644,.921,.875],[1.821,.901,.835],[1.948,.839,.699]],
  axles:[-1.249,1.254],r:.345,posts:[[-.244,-.187]],doors:[-.244,.801],deck:[-.63,.57],
  rear:[-.623,1.009,.802,.08,.07],start:[-.539,1.507,.709,.055,.051],
  end:[.469,1.548,.664,-.085,.058],front:[1.114,.991,.834,-.121,.076],
  crown:.059,roof:stepside,face:truckNose,wheel:alloy(6,.67,true)
};
const police={
  sections:[[-1.952,.843,.646],[-1.89,.94,.776],[-1.74,.985,.871],[-1.324,.962,.917],[-.634,.938,.874],[.314,.918,.882],[1.19,.918,.903],[1.535,.866,.87],[1.774,.787,.804],[1.879,.737,.615]],
  axles:[-1.241,1.168],r:.334,posts:[[-1.031,-.964],[-.149,-.163]],
  rear:[-1.893,1.02,.82,.169,.081],start:[-1.474,1.462,.686,.087,.058],
  end:[.243,1.478,.654,-.104,.071],front:[1.091,.972,.828,-.135,.073],
  crown:.052,roof:policeRoof,face:policeNose,wheel:alloy(10,.704,true)
};
const fourByFour={
  sections:[[-1.956,.828,.674],[-1.908,.948,.796],[-1.744,1.07,.886],[-1.302,1.057,.918],[-.64,1.029,.898],[.379,1.046,.889],[1.152,1.047,.916],[1.652,1.016,.886],[1.84,.947,.818],[1.923,.897,.702]],
  axles:[-1.261,1.251],r:.371,posts:[[-1.143,-1.057],[-.229,-.294]],
  rear:[-1.901,1.12,.836,.128,.089],start:[-1.674,1.638,.731,.079,.055],
  end:[.563,1.66,.713,-.117,.064],front:[1.092,1.101,.85,-.119,.073],
  crown:.042,roof:trailRoof,face:trailNose,wheel:alloy(5,.675,true)
};
export function districtCars(style,tools){
  const spec=[coupe,city,wagon,pickup,fourByFour,passengerVan,police][style];
  stampCar({...spec,border:true},style,tools);
}

// Dished rims, machined lip, hub and separately lit brake backing.
function alloy(n,ratio,dark=false){
  return (disk,{line},x,r,offset,s)=>{
    disk(-.1,2,.215,'#1a1c1f');
    disk(.004,1.86,.025,'#292c2d');
    disk(.021,ratio*2,.026,steel,5);
    disk(.032,ratio*1.844,.019,'#191b1c');
    disk(.042,ratio*1.43,.008,'#414544',5);
    for(let j=0;j<n;j++){
      const a=(j+.185)*Math.PI*2/n;
      const p=(u,theta)=>[x+r*ratio*u*Math.cos(a+theta),r+r*ratio*u*Math.sin(a+theta),s*(offset+.049+.008*u)];
      line(p(.092,0),p(.883,.07),n>7?.028:.039,dark?'#697173':aluminium,5);
      if(n===5)line(p(.411,.026),p(.886,-.169),.021,steel,5);
    }
    disk(.058,.331,.023,aluminium,5);disk(.073,.187,.011,'#303438');
  };
}

// End treatments follow the station curves. The lamp sockets and trim
// extend onto the quarter panels so they read from above.
function grille({box,part,round},x,w,y,h,n,vertical=false){
  box(x,y,0,.036,h,w,black);
  for(let j=0;j<n;j++){
    const t=(j+1)/(n+1);
    if(vertical)box(x+.023,y+.012,(t-.5)*w,.011,h-.024,.017,steel,5);
    else box(x+.022,y+t*h,0,.014,.012,w-.035,steel,5);
  }
  part(round,x+.034,y+h*.5,0,.021,.078,.107,aluminium,5);
}
function valance({box,line},x,h,span){
  box(x,h,0,.067,.078,span,'#25282c');
  for(const s of sides)line([x,h+.038,span*.48*s],[x-.14,h+.091,span*.652*s],.061,black);
}
function rearLights({trace},s,pts){
  const edge=pts.map(([x,y,z])=>[x,y,s*z]);
  trace(edge,.084,'#691114',lamp);
  trace(edge.map(([x,y,z])=>[x-.013,y+.042,z+.017*s]),.051,red,lamp);
  const [a,b]=edge;
  if(Math.abs(a[2]-b[2])>.13)trace([[a[0]-.037,a[1]+.021,a[2]],[b[0]-.034,b[1]+.021,b[2]]],.025,'#ffdbbc',lamp);
}
function touringNose(k){
  const {sheet,line,box,tail}=k;
  grille(k,1.941,.933,.49,.163,4);valance(k,1.927,.211,1.116);
  for(const s of sides){
    swept(sheet,[[1.936,.631,.438],[1.871,.69,.695],[1.727,.742,.799],[1.504,.797,.838]],s);
    rearLights(k,s,[[-1.945,.696,.406],[-1.921,.741,.728],[-1.816,.784,.83],[-1.551,.834,.874]]);
    line([1.932,.342,.54*s],[1.824,.378,.735*s],.053,steel,5);
    box(.027,.246,.858*s,1.644,.059,.054,black);
    box(-1.7,.267,s*.551,.496,.073,.13,'#444e52',5);
  }
  line(tail(.149,.44),tail(.219,-.233),.023,black);
}
function coupeNose(k){
  const {trace,box,sheet,part,round,shell}=k;
  grille(k,1.945,.883,.307,.229,9,true);valance(k,1.949,.179,1.121);
  trace(curve(18,u=>[-1.942+.226*(2*u-1)**4,.784+.02*Math.sin(u*Math.PI),1.675*(u-.5)]),.056,red,lamp);
  for(const s of sides){
    swept(sheet,[[1.921,.593,.509],[1.835,.645,.713],[1.673,.723,.805],[1.432,.771,.864]],s);
    trace(curve(7,t=>lifted(shell(1.017+t*.639,s*(.372+.126*t)),.002)),.016,'#35393d');
    box(.012,.19,s*.847,1.753,.087,.048,black);
    for(const z of [.478,.588]){
      part(round,-1.901,.254,z*s,.161,.118,.111,steel,5);
      part(round,-1.942,.254,z*s,.089,.077,.073,black);
    }
    rearLights(k,s,[[-1.903,.787,.635],[-1.773,.819,.804],[-1.572,.877,.875]]);
  }
}
function cityNose(k){
  const {sheet,part,round,line,tail}=k;
  grille(k,1.743,.739,.363,.184,2);valance(k,1.713,.207,.923);
  for(const s of sides){
    swept(sheet,[[1.721,.617,.365],[1.632,.682,.574],[1.501,.754,.753],[1.241,.819,.823]],s);
    part(round,1.604,.414,.707*s,.132,.14,.152,black);
    part(round,1.664,.411,.713*s,.054,.095,.094,'#e1d8c5',lamp);
    rearLights(k,s,[[-1.683,.806,.653],[-1.554,.886,.804],[-1.431,1.142,.741],[-1.241,1.32,.659]]);
    line([-1.696,.796,s*.661],[-1.597,.862,s*.776],.029,'#eacab9',lamp);
  }
  line(tail(.154,0),tail(.245,.709),.025,black);
}
function vanNose(k){
  const {sheet,line,tail,box}=k;
  grille(k,1.946,1.043,.48,.177,3);valance(k,1.914,.224,1.216);
  for(const s of sides){
    swept(sheet,[[1.949,.66,.49],[1.874,.719,.711],[1.733,.786,.809],[1.463,.819,.827]],s);
    line([1.941,.613,.432*s],[1.785,.728,.766*s],.032,aluminium,5);
    rearLights(k,s,[[-1.946,.806,.536],[-1.906,.85,.791],[-1.84,1.016,.852],[-1.681,1.419,.743]]);
    line([-1.915,1.042,.847*s],[-1.861,1.13,.83*s],.046,'#d9d6cc',lamp);
    box(-.875,.826,.905*s,1.43,.039,.033,black);
    box(-.862,.849,.91*s,1.414,.014,.024,steel,5);
    box(-.227,.772,.917*s,.152,.04,.024,aluminium,5);
  }
  line(tail(.162,.035),tail(.254,-.728),.028,black);
}
// Stacked work-truck reflectors and a recessed indicator in a cast bezel.
function workLamp(k,s,x,y,w){
  const {line,part,round}=k;
  const local=(t,h,d=0)=>[x-.111*t+d,y+.076*t+h,s*(w+t*.287)];
  line(local(0,0),local(1,0),.174,'#2e3438');
  for(const t of [.229,.68]){
    const [a,b,z]=local(t,.017,.088);
    part(round,a,b,z,.048,.118,.126,'#cad9e4',lamp);
    part(round,a+.018,b+.006,z,.037,.066,.073,steel,5);
  }
  line(local(.032,-.057,.086),local(.902,-.057,.086),.026,'#f0a14b',lamp);
}
function truckNose(k){
  const {box,shell,trace}=k;
  grille(k,1.949,1.095,.49,.294,3);valance(k,1.946,.271,1.248);
  for(const s of sides){
    workLamp(k,s,1.894,.757,.522);
    box(1.962,.815,.591*s,.035,.031,.17,steel,5);
    trace(curve(7,t=>lifted(shell(1.06+t*.788,s*(.45-.117*t)),.011)),.022,steel,5);
    box(-1.89,.649,s*.776,.117,.311,.124,red,lamp);
    box(-1.926,.727,s*.775,.079,.054,.126,'#e9e1cc',lamp);
  }
}
function policeNose(k){
  const {sheet,box,line,round,part}=k;
  grille(k,1.871,.922,.483,.203,4);valance(k,1.858,.228,1.191);
  for(const s of sides){
    swept(sheet,[[1.883,.697,.432],[1.784,.746,.726],[1.653,.781,.804],[1.492,.838,.824]],s);
    line([1.925,.238,s*.404],[1.947,.842,s*.404],.07,black);
    line([1.948,.774,.405*s],[1.807,.691,.723*s],.042,black);
    box(1.909,.532,s*.223,.069,.079,.233,s>0?'#1342be':'#be1512',lamp);
    part(round,.802,1.121,s*.813,.128,.135,.119,black);
    part(round,.854,1.124,s*.813,.06,.094,.084,aluminium,5);
    rearLights(k,s,[[-1.945,.831,.41],[-1.911,.873,.71],[-1.801,.904,.836],[-1.521,.909,.872]]);
  }
  for(const y of [.296,.752])line([1.957,y,-.428],[1.957,y,.428],.043,black);
}
function trailNose(k){
  const {sheet,line,box,tail,trace}=k;
  grille(k,1.924,1.051,.501,.328,7,true);valance(k,1.931,.267,1.285);
  for(const s of sides){
    workLamp(k,s,1.884,.804,.534);
    line([1.956,.697,s*.518],[1.894,.736,s*.785],.057,black);
    line([1.946,.871,s*.52],[1.832,.948,s*.816],.04,aluminium,5);
    rearLights(k,s,[[-1.947,.733,.528],[-1.897,.785,.799],[-1.76,.836,.857],[-1.74,1.062,.858]]);
    line([-1.956,.702,.578*s],[-1.918,.747,.763*s],.046,'#cf6321',lamp);
    for(const a of [-1.261,1.251])trace(curve(12,t=>[a-.44*Math.cos(t*Math.PI),.371+.44*Math.sin(t*Math.PI),.905*s]),.079,'#303435');
    box(.004,.209,s*.919,1.628,.118,.134,'#24292a');
    box(.013,.317,s*.918,1.601,.023,.134,steel,5);
  }
  line(tail(.196,-.667),tail(.287,.146),.031,black);
}

// Trim follows the actual crown. The perimeter is proud of the glass,
// with no flat overlays intersecting the roof at the windscreen.
function roofSkin({sheet,band,roof,trace,col},finish=col){
  sheet(band(roof,0,1),finish,paint);
  for(const s of sides)trace(curve(9,t=>roof(t,s*.863)),.016,'#353a3e');
}
function crossBars({box,roof,line},a,b,height){
  for(const u of [a,b]){
    const x=roof(u,0)[0];
    for(const s of sides)line(roof(u,s*.834),[x,height,s*.591],.074,black);
    box(x,height-.01,0,.082,.038,1.327,black);
    box(x,height+.019,0,.061,.014,1.157,steel,5);
  }
}
function wagonCap(k){
  const {sheet,trace,box,roof,col}=k;
  roofSkin(k);crossBars(k,.207,.803,1.519);
  for(const s of sides)trace(curve(8,t=>lifted(roof(.042+t*.897,s*.833),.032)),.041,steel,5);
  // Low-profile two-piece roof box with a rounded nose and inset seam.
  const stations=[[-1.538,.196,.041],[-1.466,.343,.132],[-1.312,.395,.208],[-.965,.423,.232],[-.612,.425,.214],[-.216,.401,.177],[.109,.352,.124],[.289,.271,.078],[.387,.102,.035]];
  const lid=stations.map(([x,w,h])=>curve(10,t=>[x,1.628+h*Math.sin(Math.PI*t)**.66,-w*Math.cos(Math.PI*t)]));
  sheet(lid,'#43494e',paint);
  sheet(stations.map(([x,w])=>curve(8,t=>[x,1.634-.084*Math.sin(Math.PI*t)**.32,-w*Math.cos(Math.PI*t)]).reverse()),black,rubber);
  for(const s of sides){
    trace(stations.map(([x,w])=>[x,1.628,s*w]),.028,black);
    box(-.424,1.628,s*.421,.091,.041,.021,aluminium,5);
    const cap=lid[s<0?0:lid.length-1];
    const edge=cap.map(([x,y,z])=>[x,1.581,z]);
    sheet(s>0?[cap,edge]:[edge,cap],'#31373b',paint);
  }
  box(-1.504,1.358,0,.178,.044,1.273,col,paint);
  box(-1.601,1.369,0,.023,.026,.551,red,lamp);
}
function coupeCanopy(k){
  const {sheet,band,roof,trace,col,box}=k;
  sheet(band(roof,0,.104),col,paint);
  sheet(band(roof,.104,.905),'#14232e',glass);
  sheet(band(roof,.905,1),col,paint);
  for(const s of sides){
    const rim=curve(8,t=>[.806,.903,1].map(u=>lifted(roof(t,u*s),.006)));
    sheet(s===1?rim:rim.map(a=>a.reverse()),col,paint);
    trace(curve(9,t=>lifted(roof(t,.805*s),.007)),.018,black);
    box(-1.71,.891,s*.523,.112,.089,.071,black);
  }
  trace(curve(14,t=>[-1.804+.166*(2*t-1)**2,.988-.037*(2*t-1)**2,1.562*(t-.5)]),.076,'#32373a',paint);
}
function foldingTop(k){
  const {sheet,roof,trace,box,col}=k;
  roofSkin(k,'#26282b');
  for(const s of sides){
    trace(curve(8,t=>lifted(roof(.182+.743*t,s*.768),.015)),.036,aluminium,5);
    trace(curve(8,t=>lifted(roof(.182+.743*t,s*.716),.011)),.025,black);
  }
  const cloth=curve(16,t=>curve(8,j=>lifted(roof(.191+.718*t,j*1.392-.696),.016+.033*(1-t)**2*(1-Math.cos(t*10*Math.PI)))));
  sheet(cloth,'#928d82',4);
  for(const i of [2,6,10,14])trace(cloth[i],.013,'#3f4445',4);
  box(-1.217,1.381,0,.204,.051,1.228,col,paint);
  box(-1.332,1.403,0,.036,.021,.457,red,lamp);
}
function vanCap(k){
  const {roof,trace,box,line}=k;
  roofSkin(k);
  for(let i=-2;i<=2;i++)trace(curve(9,t=>lifted(roof(.052+.647*t,i*.314),.008)),.026,k.col,paint);
  crossBars(k,.159,.783,1.766);
  // The sole Freight Yard minivan carries a secured aluminium ladder.
  for(const z of [-.054,.429]){
    box(-.485,1.809,z,2.735,.086,.047,aluminium,5);
    box(-.602,1.901,z+(z<0?.061:-.061),2.37,.063,.043,steel,5);
    for(const x of [-1.834,.87])box(x,1.809,z,.066,.091,.056,black);
  }
  for(let i=0;i<10;i++){
    box(-1.729+i*.272,1.858,.187,.051,.031,.477,steel,5);
    if(i<9)box(-1.686+i*.272,1.916,.187,.047,.024,.347,aluminium,5);
  }
  for(const x of [-1.307,.16]){
    box(x,1.969,.187,.067,.021,.532,'#bd631f',paint);
    for(const s of sides)line([x,1.973,.187+.26*s],[x,1.787,.187+.301*s],.047,'#cf742a',paint);
  }
}
function stepside(k){
  const {box,line,trace,roof,col}=k;
  roofSkin(k);
  for(let j=-2;j<=2;j++)trace(curve(6,t=>lifted(roof(.12+.59*t,j*.326),.009)),.022,col,paint);
  box(-.594,1.449,0,.067,.041,.434,red,lamp);
  box(-1.269,.557,0,1.291,.042,1.488,'#45484b',paint);
  for(let i=-6;i<=6;i++)box(-1.247,.597,i*.106,1.206,.031,.044,'#818687',5);
  for(const s of sides){
    box(-1.283,.578,s*.753,1.342,.374,.059,'#4c565e',paint);
    box(-1.284,.934,s*.792,1.344,.068,.119,black);
    box(-1.265,.6,s*.618,.718,.192,.192,'#666d75',paint);
    box(-.514,.26,.873*s,.139,.127,.035,black);
    line([-.619,.271,s*.875],[-.604,.962,s*.88],.027,black);
    line([-.644,1.163,.659*s],[-.971,.971,.684*s],.058,steel,5);
    box(-.656,.972,.661*s,.049,.311,.051,steel,5);
    for(const x of [-1.791,-.922])box(x,1.002,s*.792,.074,.015,.061,steel,5);
  }
  box(-.655,1.245,0,.054,.041,1.356,steel,5);
  box(-1.888,.552,0,.124,.395,1.488,col,paint);
  box(-1.897,.939,0,.111,.049,1.564,black);
  box(-1.948,.783,0,.015,.055,.268,black);
  box(-1.929,.238,0,.109,.097,1.527,steel,5);
}
function policeRoof(k){
  const {box,roof,line,part,round,trace}=k;
  roofSkin(k);
  for(const s of sides){
    const tint=s>0?'#0e53d7':'#d42320';
    box(-.195,1.541,.362*s,.252,.052,.748,black);
    box(-.177,1.589,.348*s,.204,.079,.664,tint,lamp);
    for(let i=0;i<5;i++)box(-.176,1.621,(.094+.134*i)*s,.223,.052,.055,i===0?'#e8e9e6':tint,lamp);
    line([-.181,1.443,s*.642],[-.195,1.569,s*.551],.069,black);
    part(round,-.192,1.618,s*.671,.212,.089,.153,tint,lamp);
    box(0,.563,s*.888,1.618,.178,.042,'#13345b',paint);
    box(0,.742,s*.889,1.617,.018,.042,'#bca668',5);
    part(round,.291,.659,s*.918,.151,.148,.026,'#d3ae6b',5);
    trace(curve(6,t=>roof(t,s*.736)),.024);
    line([-.919,1.505,s*.355],[-1.036,1.766,s*.399],.016,black);
  }
  box(-1.33,1.473,0,.253,.05,.284,black);
  box(-1.481,1.417,0,.169,.052,1.204,'#143251',paint);
}
function trailRoof(k){
  const {box,line,roof,trace,part,round}=k;
  roofSkin(k);crossBars(k,.166,.811,1.752);
  for(const s of sides){
    trace(curve(8,t=>lifted(roof(.028+.89*t,s*.818),.042)),.059,black);
    box(-.606,1.806,.576*s,1.722,.065,.062,steel,5);
    line([-1.409,1.868,.577*s],[-1.309,1.953,.577*s],.035,black);
    line([-1.309,1.953,.577*s],[.217,1.953,.577*s],.034,black);
    for(const x of [-1.311,-.545,.212])box(x,1.839,s*.577,.036,.114,.037,black);
    part(round,.259,1.877,.397*s,.114,.148,.164,black);
    part(round,.299,1.871,.397*s,.072,.107,.123,steel,5);
  }
  for(let i=0;i<8;i++)box(-1.393+i*.222,1.797,0,.064,.041,1.16,'#57616b',5);
  for(const x of [-1.311,.212])box(x,1.937,0,.037,.035,1.165,black);
}
