import {serviceAge,trailerRear,trailerFront} from './roadFilm.js';
import {swept} from './compactBodies.js';
// Full-size delivery van and a short-wheelbase cab-over tractor with
// a separate refrigerated trailer. All stations use the map's metre grid.
import {panelKit,park} from './coachwork.js';
import {THREE} from './surface.js';
const rubber=44,lens=45,paint=42,glass=43,metal=5;
const black='#141618',dark='#1d2125',steel='#798289',edge='#bac0bf',seal='#111517',white='#ebece7',red='#c71315',amber='#fa9b26';
const sides=[-1,1],span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const drum=new THREE.CylinderGeometry(.5,.5,1,18),tank=drum.clone().rotateZ(Math.PI/2);
export function freightBody(b,f,col){
  const start=b.p.length,isTractor=f.kind==='semi';
  const k=panelKit(b,col,isTractor?1.603:1.265);
  k.trace=(pts,d,c=dark,finish=rubber)=>pts.slice(1).forEach((p,i)=>k.line(pts[i],p,d,c,finish));
  if(isTractor)tractor(k,f);else panelVan(k,Math.max(f.w,f.h));
  // No arbitrary yaw. A trailer nose must never protrude past a bay
  // corner, even along the southern approach and in rotated rail lots.
  park(b,f,start,false,true);
}
export function wheel(k,x,r,z,s,duals=false){
  const {part,tyre,line,sheet}=k,w=duals?.433:.26;
  const roll=(d,diam,depth,c,t=rubber)=>part(tyre,x,r,s*(z+d),diam*r,diam*r,depth,c,t);
  const row=(u,d)=>span(20,t=>[x+r*u*Math.cos(2*Math.PI*t),r+r*u*Math.sin(2*Math.PI*t),s*(z+d)]);
  const side=[row(.74,-w),row(.956,-w),row(1,-w+.036),row(1,-.052),row(.947,-.008),row(.72,0)];
  sheet(s>0?side:side.reverse(),'#23272b',rubber);
  roll(-.06,1.48,.139,'#36393a');
  roll(.012,1.302,.028,edge,metal);roll(.029,1.103,.009,'#262b2c');
  roll(.036,.929,.012,steel,metal);roll(.071,.49,.097,edge,metal);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,at=d=>[x+r*d*Math.cos(a),r+r*d*Math.sin(a),s*(z+.049)];
    line(at(.433),at(.557),.031,edge,metal);
  }
}
// Lower panel, belt and flanged arch openings use the same longitudinal
// stations. The raised sill clears the tyre throughout its visible arc.
export function lower(k,stations,axles,r,base){
  const {sheet,col,box}=k;
  const xs=stations.map(v=>v[0]),radius=r+.058;
  const read=x=>{
    const m=stations.findIndex(p=>p[0]>=x);
    if(m<1)return stations[m===0?0:stations.length-1];
    const a=stations[m-1],b=stations[m],u=(x-a[0])/(b[0]-a[0]);
    return a.map((v,i)=>v+(b[i]-v)*u);
  };
  for(const x of axles)for(let i=0;i<=12;i++)xs.push(x-radius*Math.cos(Math.PI*i/12));
  const mesh=xs.sort((a,b)=>a-b).map(x=>{
    const [,h,w]=read(x),d=Math.min(...axles.map(a=>Math.abs(x-a)));
    const y=d<=radius+1e-6?r+Math.sqrt(Math.max(0,radius*radius-d*d)):base;
    const wall=[[x,y,w-.069],[x,y+.039,w],[x,Math.max(y+.055,h-.223),w-.013],[x,h-.078,w],[x,h,.957*w]];
    return [...wall.map(([a,b,z])=>[a,b,-z]),[x,h+.038,-w*.733],[x,h+.062,0],[x,h+.038,w*.733],...wall.reverse()];
  });
  sheet(mesh,col,paint);
  for(const s of sides){
    const [x,h,w]=stations[s<0?0:stations.length-1];
    box(x-.056*s,base,0,.124,h-base,w*1.89,col,paint);
    for(const axle of axles){
      const ring=span(12,t=>{
        const cos=Math.cos(Math.PI*t),sin=Math.sin(Math.PI*t);
        const x=axle-radius*cos,width=read(x)[2];
        return [[x,r+sin*radius,s*(width-.352)],[x,r+sin*radius,s*(width+.014)],
          [x-.047*cos,r+(radius+.049)*sin,s*(width+.021)]];
      });
      sheet(s<0?ring:ring.reverse(),dark,rubber);
    }
  }
}
// A swept windshield with real A-posts, dual wipers and a bonded black rim.
export function glazing(k,header,cowl,waterline){
  const {sheet,trace,col,line}=k;
  const point=(t,v)=>{
    const [x,h,w,b]=header.map((n,i)=>n+(cowl[i]-n)*t);
    return [x-b*v*v+.046*Math.sin(Math.PI*t),h-.029*v*v+.031*Math.sin(Math.PI*t),w*v];
  };
  const screen=span(6,u=>span(12,t=>point(u,t*2-1)));
  sheet(screen,'#142534',glass);
  trace(screen[0],.062,seal);trace(screen.at(-1),.062,seal);
  for(const s of sides){
    trace(span(6,t=>point(t,s)),.086,col,paint);
    const rows=span(5,t=>{
      const [x,h,z]=point(t,s);
      return [[waterline,h,z],[waterline+.172,h,z+s*.012],[x,h,z]];
    });
    sheet(s<0?rows:rows.reverse(),'#102634',glass);
    trace(rows.map(v=>v[0]),.083,seal);
    trace(rows.map(v=>v[1]),.038,seal);
    trace(rows[0],.076,col,paint);trace(rows[5],.046,seal);
    const blade=span(6,t=>{
      const [x,y,z]=point(.886-.12*t,s*.415-.397+.697*t);
      return [x+.028,y+.019,z];
    });
    trace(blade,.033,seal);line(point(.972,s*.437),blade[3],.027,dark);
  }
}
function plate(k,x,y){
  k.box(x,y,0,.038,.14,.515,'#e3dbc1',metal);
  for(let j=-3;j<=3;j++)k.box(x+.021*Math.sign(x),y+.04,j*.046,.013,.057,.024,dark);
}
function panelVan(k,length){
  const {sheet,line,trace,col,box,part,round}=k;
  const L=length*.5-.091,B=-L+.001,axle=L-1.069,rear=B+1.251;
  box(0,.239,0,length-.512,.218,1.617,dark);
  lower(k,[[B,1.293,.921],[B+.107,1.31,1.029],[rear,1.331,1.058],[0,1.288,1.031],[L-1.622,1.272,1.036],
    [axle,1.241,1.063],[L-.78,1.212,1.034],[L-.409,1.122,1.016],[L-.157,1.036,.943],[L,.956,.768]],[rear,axle],.383,.276);
  const cap=[[B+.013,2.218,.913],[B+.102,2.383,1.001],[B+.291,2.501,1.041],[B+.541,2.541,1.048],
    [L-2.568,2.547,1.027],[L-2.132,2.534,1.023],[L-1.829,2.506,1.014],[L-1.492,2.423,.99],[L-1.214,2.22,.942]];
  const shell=cap.map(([x,h,w])=>{
    const e=[[x,x>L-2.4?2.139:1.242,w],[x,2.155,w*.979],[x,h-.113,w*.944],[x,h-.036,w*.853],[x,h,w*.764]];
    if(x>L-1.34)e.splice(0,3,[x,2.07,w],[x,2.103,w*.971],[x,2.153,w*.916]);
    return [...e.map(([a,b,z])=>[a,b,-z]),[x,h+.03,0],...e.reverse()];
  });
  sheet(shell,col,paint);
  const cab=L-2.312;
  glazing(k,[L-1.256,2.171,.942,.142],[L-.638,1.234,1.014,.141],cab);
  // Sloping crown over the screen and a closed rear wall with inset doors.
  sheet([span(10,u=>[L-1.356,2.375-.111*(2*u-1)**2,.893*(2*u-1)]),
    span(10,u=>[L-1.251-.142*(2*u-1)**2,2.176-.033*(2*u-1)**2,.964*(2*u-1)])],col,paint);
  box(B+.11,1.248,0,.216,1.019,1.9,col,paint);
  for(let i=-3;i<=3;i++)box((B+L-1.491)*.5,2.546-.036*(i/3)**2,.194*i,length-2.639,.051,.058,col,paint);
  for(const s of sides){
    for(const a of [rear,axle])wheel(k,a,.383,1.054,s);
    box((B+cab)*.5,1.227,1.008*s,cab-B-.126,1.008,.061,col,paint);
    box(cab-.083,1.224,1.008*s,.234,.974,.071,col,paint);
    box((B+cab)*.5,1.089,1.051*s,cab-B-.33,.05,.039,steel,metal);
    line([cab,2.139,.966*s],[L-1.355,2.135,.967*s],.073,col,paint);
    // Beads, high recessed panel and sliding-door tracks.
    const inset=[[B+.221,1.48],[B+.281,1.375],[cab-.247,1.375],[cab-.194,1.445],[cab-.194,2.102],[B+.221,2.102],[B+.221,1.48]];
    trace(inset.map(([x,y])=>[x,y,1.044*s]),.018,steel,metal);
    for(const x of [cab-1.512,cab-.062,cab+.061])line([x,.509,1.049*s],[x,2.156,1.045*s],.018,seal);
    box(cab+.26,1.091,s*1.062,.196,.05,.043,seal);
    box(cab-.289,1.176,s*1.063,.182,.051,.041,seal);
    line([L-.941,1.423,1.003*s],[L-1.036,1.491,1.224*s],.086,black);
    part(round,L-1.048,1.586,1.231*s,.214,.324,.128,seal);
    box(B-.013,.561,s*.467,.042,1.616,.891,col,paint);
    box(B-.044,.634,s*.477,.031,1.462,.773,col,paint);
    box(B-.061,1.178,s*.146,.021,.077,.181,black);
    for(const y of [.751,1.841])box(B-.034,y,s*.893,.067,.088,.143,steel,metal);
    box(B+.086,.789,1.017*s,.146,.702,.067,red,lens);
    box(B+.08,1.191,1.026*s,.151,.121,.068,white,lens);
    swept(sheet,[[L+.016,.916,.486],[L-.026,.939,.731],[L-.174,1.008,.936],[L-.481,1.123,1.009]],s);
    line([L+.018,.861,.534*s],[L-.039,.89,.794*s],.053,amber,lens);
    line([L-.086,.724,.827*s],[L-.246,.714,.979*s],.065,col,paint);
    line([L-.169,.49,.776*s],[L-.378,.489,.94*s],.107,seal);
    box(0,.296,s*1.009,length-1.244,.159,.079,dark);
  }
  box(B+.029,2.2,0,.057,.076,.574,red,lens);
  box(B-.068,.532,0,.034,1.666,.019,black);
  box(B+.014,.298,0,.175,.203,1.996,dark);
  box(L,.491,0,.074,.367,1.034,dark);
  for(let i=0;i<4;i++)box(L+.036,.537+i*.083,0,.033,.022,.986,steel,metal);
  box(L-.009,.279,0,.146,.168,1.67,seal);
  plate(k,L+.062,.391);plate(k,B-.056,.732);
}

function tractor(k,f){
  const {box,line,sheet,trace,part,round,col}=k;
  // Low frame rails pivot below the insulated trailer floor. Keep a
  // daylight gap between tractor and box, including the hose connections.
  box(2.719,.53,0,4.112,.276,1.427,dark);
  box(1.29,.819,0,1.156,.183,1.071,seal);
  lower(k,[[2.651,1.68,1.106],[2.887,1.69,1.233],[3.547,1.697,1.271],[4.184,1.663,1.283],
    [4.551,1.61,1.246],[4.784,1.562,1.139],[4.891,1.472,.961]],[3.948],.478,.385);
  // Sculpted sleeper, screen visor and full-height air deflector.
  const fairing=[[2.632,3.332,1.149],[2.843,3.394,1.233],[3.21,3.375,1.244],
    [3.617,3.243,1.243],[4.029,3.088,1.216],[4.297,2.934,1.182],[4.448,2.809,1.135]];
  sheet(fairing.map(([x,h,w])=>{
    const edge=[[x,2.562,w],[x,h-.171,w*.996],[x,h-.051,w*.957],[x,h,w*.789]];
    return [...edge.map(([a,b,z])=>[a,b,-z]),[x,h+.041,0],...edge.reverse()];
  }),col,paint);
  box(3.056,1.64,0,.869,1.036,2.391,col,paint);
  box(2.688,2.568,0,.134,.753,2.333,col,paint);
  box(4.411,2.563,0,.128,.244,2.25,col,paint);
  glazing(k,[4.431,2.614,1.121,.087],[4.826,1.694,1.177,.155],3.501);
  box(4.456,2.611,0,.206,.083,2.376,seal);
  box(4.449,2.686,0,.193,.071,2.353,col,paint);
  for(let j=-2;j<=2;j++){
    box(4.54,2.701,.456*j,.068,.061,.146,amber,lens);
    box(4.891,.814+.132*j,0,.093,.066,1.411,steel,metal);
  }
  box(4.863,.508,0,.094,.922,1.573,dark);
  box(4.911,1.177,0,.048,.047,1.472,edge,metal);
  part(round,4.931,1.213,0,.077,.191,.19,edge,metal);
  box(4.86,.302,0,.151,.215,2.151,col,paint);
  plate(k,4.943,.389);
  for(const s of sides){
    wheel(k,3.948,.478,1.265,s);
    wheel(k,1.377,.464,1.262,s,true);
    const at=(u,d)=>[1.377+d*Math.cos(Math.PI*u),.464+d*Math.sin(Math.PI*u),s*1.279];
    const mud=[span(15,u=>at(u,.51)),span(15,u=>at(u,.568))];
    sheet(s>0?mud:mud.reverse(),dark,rubber);
    box(3.069,.337,s*1.037,.834,.513,.397,dark);
    for(let i=0;i<3;i++)box(3.062,.336+i*.169,s*1.218,.737,.046,.191,steel,metal);
    box(3.52,1.043,1.257*s,.036,1.47,.034,seal);
    box(3.726,1.475,1.269*s,.236,.054,.053,edge,metal);
    box(3.045,2.013,1.207*s,.457,.403,.063,seal);
    box(3.046,2.033,1.246*s,.405,.362,.031,'#132431',glass);
    // Steps, fuel tank straps, rear heat shields and external mirror brackets.
    part(tank,2.218,.678,1.013*s,.767,.479,.47,steel,metal);
    for(const x of [2.019,2.421])part(tank,x,.678,1.013*s,.074,.498,.488,dark,rubber);
    part(drum,2.413,1.966,.996*s,.178,2.588,.178,steel,metal);
    part(drum,2.413,3.269,.996*s,.158,.029,.158,black);
    part(drum,2.413,1.801,.996*s,.241,1.224,.243,steel,metal);
    for(const h of [1.31,2.211])part(drum,2.413,h,.996*s,.25,.048,.25,seal);
    for(const h of [1.909,2.414])line([4.477,h,s*1.141],[4.443,h,s*1.401],.048,black);
    box(4.447,1.838,1.391*s,.163,.668,.159,dark);
    box(4.366,1.911,1.391*s,.029,.537,.129,steel,metal);
    trace([[4.908,.819,.796*s],[4.854,.862,1.091*s],[4.632,.958,1.219*s]],.136,white,lens);
    line([4.91,.652,.829*s],[4.827,.702,1.086*s],.068,amber,lens);
    trace(span(11,t=>[1.798+.837*t,1.874+.518*t-.641*Math.sin(t*Math.PI),s*(.248+.117*Math.sin(t*5))]),.038,s>0?'#914a2d':'#354c60',rubber);
    trace(fairing.map(([x,h,w])=>[x,h+.005,s*w*.794]),.038,col,paint);
  }
  trailer(k,f);
}

function trailer(k,f){
  const {box,part,round,col,line}=k;
  const skin=['#e3e4da','#d2cab0','#8d3023','#e5ad36','#547186'][(f.x+f.y)%5];
  const a=trailerRear,b=trailerFront,x=(a+b)/2,len=b-a;
  box(x,1.047,0,len,2.204,2.493,skin,paint);
  box(x,.961,0,len+.032,.124,2.534,steel,metal);
  // A shallow arched skin over the insulated box. Sample either side of
  // the rolled joints, with the outer edges tucked under the gutters.
  box(x,3.238,0,len+.024,.092,2.518,'#cdcac0',paint);
  const stations=[a-.009];
  for(let i=0;i<8;i++)for(const u of [0,.18,.79])stations.push(a+len*(i+u)/8);
  stations.push(b,b+.009);
  k.sheet(stations.map(u=>[-1.233,-1.08,-.79,0,.79,1.08,1.233].map(z=>
    [u,u<a||u>b?3.323:3.35-.014*(z/1.233)**2,z])), '#cdcac0',paint);
  const age=serviceAge(f),side=age>.58?1:-1;
  for(let i=1;i<=7;i++)box(a+len*i/8,3.345,0,.039,.024,2.466,'#a3a79f',metal);
  box(-4.07+.9*age,3.34,-.611*side,.745,.014,.574,'#adafa9',metal);
  box(-.71-.81*age,3.34,.675*side,.527,.014,.744,'#c1bfb2',metal);
  // Front evaporator and roof fan grille.
  box(1.952,2.121,0,.343,1.202,1.556,white,paint);
  box(1.051,3.344,0,1.121,.148,1.625,white,paint);
  for(const s of sides){
    part(drum,1.049,3.501,s*.379,.653,.029,.653,dark);
    for(let j=-3;j<=3;j++){
      const r=Math.sqrt(.105-.0078*j*j);
      box(1.049+j*.088,3.525,s*.379,.025,.021,r*2,steel,metal);
    }
    box(x,3.297,1.244*s,len,.099,.072,steel,metal);
    box(x,3.153,1.254*s,len,.105,.049,col,paint);
    box(x,1.106,s*1.263,len,.087,.049,edge,metal);
    for(let j=0;j<10;j++){
      box(a+.079+(len-.158)*j/9,1.203,1.251*s,.032,1.949,.029,'#96998e',metal);
      box(a+.372+.654*j,1.109,1.291*s,.325,.069,.022,red,lens);
    }
    for(let j=0;j<=4;j++)box(a+.221+1.56*j,1.233,s*1.285,.109,.056,.027,amber,lens);
    box(-4.871,1.151,.616*s,.049,2.067,1.171,skin,paint);
    for(const z of [.184,.894])box(-4.914,1.173,s*z,.046,2.056,.042,steel,metal);
    for(const h of [1.426,2.114,2.931])box(-4.91,h,s*1.111,.047,.057,.199,edge,metal);
    box(-4.94,1.663,s*.336,.066,.052,.403,steel,metal);
    box(-4.842,.762,.937*s,.164,.169,.426,black);
    for(const z of [.849,1.027])part(round,-4.931,.84,z*s,.059,.122,.146,red,lens);
    for(const axle of [-4.025,-2.986])wheel(k,axle,.454,1.247,s,true);
    box(-4.56,.116,s*1.018,.048,.811,.502,seal);
    box(-.488,.353,s*.946,.179,.611,.183,steel,metal);
    box(-.488,.301,s*.946,.336,.079,.286,dark);
    line([-.48,.489,.94*s],[-1.118,.946,.94*s],.061,steel,metal);
    for(const u of [-2.204,-.783])box(u,.476,1.071*s,.072,.481,.062,dark);
    for(const h of [.48,.736])box(-1.457,h,1.127*s,1.83,.098,.067,edge,metal);
  }
  box(-4.861,.299,0,.134,.126,2.379,steel,metal);
  box(-4.903,1.134,0,.027,2.125,.024,seal);
  plate(k,-4.922,1.278);
}
