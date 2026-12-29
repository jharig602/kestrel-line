// Tow equipment and wrecks use their surveyed footprint. Geometry and
// normals are changed locally before parking and before the shadow pass.
import {stampCar,swept} from './compactBodies.js';
const paint=42,glass=43,rubber=44,lamp=45,metal=5,oxide=15;
const black='#191d1e',steel='#858c88',polished='#c5c9c3',red='#c72618',amber='#fc9418',rust='#823b24';
const sides=[-1,1],span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const wrecker={
  sections:[[-2.272,.749,.704],[-2.184,.827,.825],[-1.899,.891,.889],[-1.536,.925,.917],[-1,.914,.901],[-.434,.918,.884],[-.353,.993,.894],[.545,1.026,.901],[1.276,1.047,.919],[1.617,1.065,.925],[2.029,1.01,.9],[2.314,.969,.831],[2.416,.914,.707]],
  axles:[-1.491,1.556],r:.386,spokes:8,posts:[[-.013,-.052]],doors:[-.013,1.089],
  rear:[-.403,1.082,.843,.073,.068],start:[-.327,1.688,.736,.058,.061],
  end:[.729,1.747,.709,-.104,.074],front:[1.402,1.111,.864,-.142,.075],
  crown:.054,roof:boom,face:recoveryCab
};
const wagon={
  sections:[[-1.936,.818,.681],[-1.856,.902,.813],[-1.693,.968,.877],[-1.289,.942,.91],[-.665,.903,.874],[.249,.881,.872],[1.206,.902,.894],[1.43,.887,.89],[1.673,.827,.868],[1.813,.757,.761],[1.916,.69,.591]],
  axles:[-1.265,1.194],r:.322,spokes:6,posts:[[-1.085,-1.008],[-.218,-.301]],
  rear:[-1.878,1,.82,.139,.103],start:[-1.581,1.477,.714,.062,.061],
  end:[.342,1.469,.665,-.082,.072],front:[1.095,.955,.832,-.149,.076],
  crown:.053,roof:crushedRoof,face:estateImpact
};
const coupe={
  sections:[[-1.922,.758,.61],[-1.868,.848,.745],[-1.695,.91,.831],[-1.311,.925,.917],[-.714,.861,.873],[.348,.788,.839],[1.171,.814,.902],[1.396,.775,.908],[1.727,.673,.825],[1.861,.61,.743],[1.943,.579,.502]],
  axles:[-1.255,1.239],r:.314,spokes:5,posts:[[-.581,-.467]],doors:[-.85,.827],
  rear:[-1.544,.959,.778,.19,.079],start:[-.831,1.275,.647,.162,.057],
  end:[.109,1.31,.604,-.094,.078],front:[1.006,.847,.791,-.165,.067],
  crown:.056,roof:scorchedRoof,face:burnedEngine
};
const compact={
  sections:[[-1.81,.779,.568],[-1.732,.869,.712],[-1.574,.937,.824],[-1.189,.931,.892],[-.304,.88,.855],[.421,.858,.851],[1.174,.813,.866],[1.462,.764,.848],[1.667,.701,.714],[1.775,.603,.491]],
  axles:[-1.176,1.123],r:.299,spokes:4,posts:[[-.947,-.861],[-.134,-.231]],
  rear:[-1.747,.97,.758,.124,.071],start:[-1.339,1.384,.653,.116,.046],
  end:[.321,1.437,.633,-.126,.062],front:[1.117,.888,.804,-.136,.071],
  crown:.065,roof:foldedHatch,face:rearImpact
};
export function salvage(b,begin,style,kit){
  const specs=[coupe,compact,wagon,wrecker];
  stampCar({...specs[style],border:true},style,kit);
  if(style!==3)damage(b,begin,style);
}

function recoveryCab({box,line,trace,part,round,col}){
  box(2.405,.47,0,.061,.411,1.124,black);
  for(let i=-4;i<=4;i++)box(2.44,.492,i*.116,.023,.345,.044,steel,metal);
  box(2.453,.645,0,.031,.048,1.139,polished,metal);
  box(2.412,.26,0,.142,.181,1.508,steel,metal);
  for(const s of sides){
    const cluster=[[2.419,.75,.558*s],[2.374,.773,.751*s],[2.212,.873,.86*s]];
    trace(cluster,.128,black);
    trace(cluster.map(([x,y,z])=>[x+.027,y+.034,z]),.081,'#d2d6cd',lamp);
    line([2.436,.687,.577*s],[2.387,.711,.757*s],.034,amber,lamp);
    box(.17,.197,.917*s,1.851,.104,.114,black);
    box(.17,.301,.923*s,1.813,.023,.096,steel,metal);
    box(.541,.593,.906*s,.96,.151,.027,'#423a30',paint);
    for(let i=0;i<3;i++)line([.189+i*.186,.606,.931*s],[.292+i*.186,.732,.931*s],.04,'#f6cf78',paint);
    part(round,1.093,1.128,.875*s,.113,.117,.09,col,paint);
  }
}
function boom({box,line,part,tyre,sheet,roof,band,trace,col}){
  sheet(band(roof,0,1),col,paint);
  for(let j=-2;j<=2;j++)trace(span(7,t=>roof(.11+.64*t,j*.308)),.027,col,paint);
  // A hydraulic twin-ram boom pivots in the raised headboard behind the cab.
  box(-1.354,.908,0,1.803,.064,1.542,'#474e52',metal);
  box(-.535,.968,0,.163,.74,1.415,black);
  box(-.516,1.702,0,.197,.072,1.596,steel,metal);
  box(-.506,1.776,0,.246,.074,1.621,black);
  for(const s of sides){
    box(-1.333,.824,.742*s,1.727,.279,.237,col,paint);
    box(-1.343,1.094,.741*s,1.728,.038,.239,steel,metal);
    box(-.758,.502,.899*s,.521,.382,.053,'#4e5656',metal);
    box(-.757,.514,.928*s,.471,.329,.018,col,paint);
    box(-.766,.752,.946*s,.108,.042,.016,black);
    line([-.566,1.753,s*.672],[-1.443,1.078,s*.659],.062,col,paint);
    box(-.512,1.85,.53*s,.233,.137,.536,amber,lamp);
    for(let i=0;i<3;i++)box(-.517,1.881,s*(.32+.18*i),.243,.066,.051,'#ffe0a1',lamp);
    line([-.729,1.127,s*.361],[-2.062,1.882,s*.118],.133,col,paint);
    line([-1.719,1.686,s*.186],[-2.231,1.974,s*.083],.088,'#555c60',metal);
    line([-1.641,1.018,s*.317],[-1.471,1.342,s*.267],.122,black);
    line([-1.471,1.342,s*.267],[-1.317,1.506,s*.237],.069,polished,metal);
    box(-2.231,.455,.656*s,.099,.211,.244,black);
    box(-2.296,.494,.67*s,.039,.136,.188,red,lamp);
    box(-2.27,.291,.714*s,.123,.074,.192,steel,metal);
    box(-2.312,.761,.637*s,.151,.081,.081,amber,lamp);
    box(-2.369,.244,.54*s,.233,.127,.103,col,paint);
  }
  const spool=(x,h,w,r,c)=>part(tyre,x,h,0,r,r,w,c,metal);
  spool(-.846,1.223,.846,.312,'#4b555a');
  for(let j=-4;j<=4;j++)part(tyre,-.846,1.223,j*.056,.336,.336,.029,steel,metal);
  spool(-2.228,1.973,.322,.218,black);
  line([-.848,1.389,0],[-2.234,2.069,0],.029,steel,metal);
  line([-2.327,1.993,0],[-2.327,1.299,0],.029,steel,metal);
  trace([[-2.324,1.328,0],[-2.398,1.238,0],[-2.389,1.139,0],[-2.279,1.105,0],[-2.239,1.197,0]],.049,polished,metal);
  box(-2.16,.271,0,.461,.143,.212,black);
  box(-2.374,.287,0,.109,.129,1.407,'#4a5358',metal);
}

// Keep fractures on the compound curvature. Each branch follows the
// same displacement as the pane and its surrounding window frame.
function broken({line},pane,u,v,scale){
  const spot=(a,b)=>{
    const [x,y,z]=pane(Math.max(.027,Math.min(.963,a)),Math.max(-.972,Math.min(.972,b)));
    return [x+.008*(pane(.5,0)[0]<0?-1:1),y+.017,z];
  };
  for(let j=0;j<9;j++){
    const a=2*Math.PI*j/9+.052*Math.sin(j*18),d=scale*(.216+.13*Math.sin(2.1*j));
    const dx=d*Math.cos(a),dz=d*Math.sin(a);
    const elbow=spot(u+dx*.65,v+dz);
    line(spot(u,v),elbow,.012,'#b5c5c3',metal);
    line(elbow,spot(u+dx*1.22+.032,v+dz*1.72),.009,'#afbcbd',metal);
    if(j%2)line(elbow,spot(u+dx*.97-.06,v+dz+.067),.007,'#788282',metal);
  }
}
function crushedRoof(k){
  const {sheet,roof,tail,line,trace,col,box,screen}=k;
  const skin=span(13,t=>span(14,j=>{
    const [x,h,z]=roof(t,2*j-1);
    return [x,h+.067*Math.sin(21*t+8*j)*Math.sin(t*Math.PI)*Math.sin(j*Math.PI),z];
  }));
  sheet(skin,col,oxide);
  for(const i of [4,7,8])trace(skin[i].slice(3,12),.013,i===8?steel:black,metal);
  for(const s of sides){
    trace(span(13,t=>{const [x,y,z]=roof(.038+.903*t,s*.807);return[x,y+.057,z]}),.057,steel,metal);
    for(const t of [.119,.437,.852]){
      const a=roof(t,s*.807);
      line(a,[a[0],a[1]+.06,a[2]],.043,black);
    }
    box(-1.777,.817,s*.821,.169,.166,.081,red,lamp);
  }
  for(const u of [.346,.596])trace(span(10,t=>{
    const [x,y,z]=roof(u+.062*Math.sin(8*t),1.77*t-.885);return [x,y+.028,z];
  }),.032,'#6a4a3a',oxide);
  broken(k,screen,.387,.292,1.01);broken(k,tail,.51,-.303,.873);
}
function estateImpact({box,line,trace,shell,sheet}){
  // Bonnet has been pushed into an accordion over the passenger wing.
  sheet(span(11,t=>span(10,j=>{
    const [x,h,z]=shell(1.032+.762*t,(2*j-1)*.774);
    return [x,h+.041+.204*Math.abs(Math.sin(t*10.2+j*1.7))**5*(j+.31),z];
  })),'#683b26',oxide);
  trace([[1.112,.958,.723],[1.33,1.032,.722],[1.51,.894,.751],[1.722,.88,.674],[1.783,.965,.648]],.056,steel,metal);
  box(1.798,.647,.581,.192,.191,.383,black);
  line([1.889,.784,.423],[1.812,.883,.733],.055,steel,metal);
  box(1.853,.448,0,.143,.243,.787,black);
  for(let i=0;i<5;i++)box(1.931,.473+.042*i,0,.022,.02,.719,steel,metal);
  trace([[1.89,.312,-.744],[1.954,.32,-.163],[1.889,.408,.35],[1.789,.511,.751]],.082,steel,metal);
  line([1.885,.654,-.422],[1.727,.793,-.812],.101,'#dacba2',lamp);
  line([1.746,.659,.427],[1.67,.716,.832],.069,black);
}
function scorchedRoof(k){
  const {roof,trace,tail,screen,line,sheet}=k;
  sheet(span(7,t=>span(8,j=>roof(t,j*2-1))),'#403335',oxide);
  for(const s of sides){
    trace(span(8,t=>roof(t,s*.856)),.027,'#73706b',metal);
    line([-1.917,.724,s*.389],[-1.779,.815,s*.792],.068,'#6b1916',lamp);
    line([-1.762,.789,s*.801],[-1.612,.828,s*.857],.031,steel,metal);
  }
  broken(k,screen,.693,-.249,1.16);broken(k,tail,.338,.431,.912);
}
function burnedEngine({box,line,sheet,trace,part,round}){
  box(1.412,.841,0,.805,.061,1.321,'#282324',rubber);
  box(1.457,.889,.078,.409,.131,.633,'#454644',metal);
  for(let j=-3;j<=3;j++){
    const z=j*.089+.049;
    line([1.317,1.017,z],[1.585,1.014,z],.036,'#82766a',metal);
  }
  for(const s of sides){
    trace([[1.356,.938,.219*s],[1.326,1.062,.423*s],[1.54,.966,.561*s],[1.71,.924,.531*s]],.054,'#6c5848',oxide);
    part(round,1.754,.946,.469*s,.13,.152,.14,'#353438',metal);
    line([1.869,.541,s*.474],[1.679,.665,s*.777],.112,black);
  }
  // Two separate torn steel skins, attached to the scuttle along X=1.02.
  const flap=span(7,t=>span(12,j=>{
    const v=j*2-1;
    return [1.019+.422*t+.09*t*v, .901+.606*t-.149*v*v*t+.052*t*Math.cos(6*v),.679*v];
  }));
  sheet(flap,'#5c3929',oxide);sheet([...flap].reverse(),'#312d2b',metal);
  for(const n of [1,6,11])trace(flap.map(row=>row[n]),.043,'#756255',metal);
  for(let i=-4;i<=4;i++)box(1.941,.313,i*.086,.042,.177,.027,'#614838',metal);
  trace([[1.617,1.03,-.368],[1.778,.992,-.388],[1.831,.944,-.174],[1.745,.934,-.029]],.028,'#b57427',oxide);
  box(1.933,.288,0,.064,.249,.872,'#242325',rubber);
}
function foldedHatch(k){
  const {roof,line,tail,sheet,box,trace,screen}=k;
  sheet(span(10,t=>span(10,j=>roof(t,2*j-1))),'#8b4d32',paint);
  // Failed liftgate hinge and bent spoiler with the rear bumper hanging.
  trace([[-1.564,1.309,-.583],[-1.547,1.521,-.311],[-1.436,1.55,.172],[-1.294,1.363,.672]],.107,rust,oxide);
  line(tail(.061,.598),tail(.634,.521),.041,steel,metal);
  for(const s of sides)box(-1.667,.696,s*.751,.112,.231,.104,red,lamp);
  trace([[-1.713,.919,-.567],[-1.685,.771,-.14],[-1.72,.896,.151],[-1.706,.661,.677]],.087,black);
  line([-1.711,.96,.712],[-1.659,1.191,.691],.085,steel,metal);
  broken(k,tail,.393,.072,1.49);broken(k,screen,.563,-.559,.74);
}
function rearImpact({box,sheet,line,trace}){
  for(const s of sides)swept(sheet,[[1.749,.594,.432],[1.665,.659,.672],[1.551,.711,.775],[1.393,.77,.823]],s);
  box(1.761,.318,0,.056,.208,.759,black);
  trace([[-1.755,.432,-.719],[-1.948,.242,-.389],[-1.879,.164,.268],[-1.702,.397,.746]],.087,'#3c3430',metal);
  for(let i=-2;i<=2;i++)line([-1.809,.458,i*.177],[-1.771,.834,i*.193],.041,'#332c29',metal);
}

// Apply a continuous displacement to all connected panels. Rebuild
// normals from the local Jacobian, keeping separate seams and smoothing.
const sat=t=>Math.min(1,Math.max(0,t));
function bent(style,x,y,z){
  const upper=sat((y-.373)/.77),hood=sat((x-.993)/.927);
  if(style===2){
    const crush=upper*sat(1.11-Math.abs(x+.54)*1.06)*(.82+z*.33);
    const hit=hood*sat(.561+.66*z)*sat((y-.058)*3.86);
    return [x-.391*hit+.092*crush,y-.411*crush+.078*hit*Math.sin(13*x),z-.116*hit+.049*crush];
  }
  if(style===0){
    const hit=hood*sat(1-z*.32)*sat((y-.09)*3.5);
    return [x-.148*hit,y-.212*hit-.036*upper*Math.cos(3*z),z+.046*hit];
  }
  const dent=sat((-x-.893)/.91)*sat((y-.075)*3.6);
  const pinch=dent*sat(1.113-Math.abs(z)*.868);
  return [x+pinch*.503+.092*dent*Math.sin(y*14),y-.21*pinch*upper+.057*Math.sin(11*z)*dent,z-.059*dent];
}
function damage(b,begin,style){
  for(let i=begin;i<b.p.length;i+=3){
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2],p=bent(style,x,y,z),d=.0001;
    const diff=q=>q.map((v,k)=>(v-p[k])/d);
    const a=diff(bent(style,x+d,y,z)),h=diff(bent(style,x,y+d,z)),c=diff(bent(style,x,y,z+d));
    const n=[0,1,2].map(j=>{
      const u=(j+1)%3,v=(j+2)%3;
      return b.n[i]*(h[u]*c[v]-h[v]*c[u])+b.n[i+1]*(c[u]*a[v]-c[v]*a[u])+b.n[i+2]*(a[u]*h[v]-a[v]*h[u]);
    });
    const length=Math.hypot(...n)||1;
    const flat=style===2?1.194:style===1?-1.176:1.239;
    if(z>.6&&Math.abs(x-flat)<.319&&y<.655){
      p[1]*=.833;
      p[2]-=.074*sat(y/.537);
    }
    const k=2*i/3,finish=Math.floor((b.uv[k]+.25)/4);
    const heat=style===0?sat((x+.537)*.825)*sat(y*1.51):0;
    const flakes=sat(.49+.294*Math.sin(x*18+y*11)+.23*Math.cos(z*14-x*4));
    for(let j=0;j<3;j++){
      b.p[i+j]=p[j];b.n[i+j]=n[j]/length;
      if(finish===paint||finish===oxide)b.c[i+j]=b.c[i+j]*(1-.91*heat)*(.34+.74*flakes)+.008*heat+.022*(1-flakes);
    }
  }
}
