// Landscape vehicles. Local +X points to the nose. Model in metres so
// access steps, tyres, plough and mirrors fit even in the rotated bay.
import {THREE} from './surface.js';
import {panelKit} from './coachwork.js';
import {stampCar,swept} from './compactBodies.js';
import {rim} from './longBodies.js';
import {wheel,lower,glazing} from './freightBody.js';

const paint=42,glass=43,rubber=44,lens=45,metal=5,canvas=4;
const seal='#11161b',iron='#394349',steel='#818d90',nickel='#bac4c3',white='#e5e2d2',red='#b91912',amber='#eb861e',pane='#132738';
const sides=[-1,1],span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const disc=new THREE.CylinderGeometry(.5,.5,1,24);
const build={car:tourer,truck:carrier,bus:shuttle,wagon:hopper,snowcat:groomer};
export function motorPool(b,addBox,X,Z,turn,type,colour){
  const start=b.p.length,k=panelKit(b,colour,1,0);
  k.trace=(a,d,c=seal,f=rubber)=>a.slice(1).forEach((p,i)=>k.line(a[i],p,d,c,f));
  k.block=(x,y,z,l,h,w,c,t=metal)=>k.box(x,y-h/2,z,l,h,w,c,t);
  build[type](k);
  for(let i=start;i<b.p.length;i+=3){
    const x=b.p[i],z=b.p[i+2],nx=b.n[i],nz=b.n[i+2];
    b.p[i]=X+(turn?-z:x);b.p[i+2]=Z+(turn?x:z);
    if(turn){b.n[i]=-nz;b.n[i+2]=nx}
  }
}

// Four-door backcountry tourer. A shallow basket sits above the drip
// rails, with the spare laid flat in a three-point wheel harness.
const trail={
  sections:[[-2.371,.73,.61],[-2.312,.892,.804],[-2.172,.965,.882],[-1.865,1.007,.934],[-1.473,1.023,.949],[-.991,.991,.928],[.339,.962,.941],[1.089,.956,.946],[1.534,.968,.957],[1.948,.92,.901],[2.205,.876,.813],[2.337,.795,.719],[2.39,.712,.573]],
  axles:[-1.488,1.432],r:.376,posts:[[-1.31,-1.235],[-.265,-.306]],doors:[-1.035,-.265,.986],
  rear:[-2.256,1.002,.834,.172,.061],start:[-1.826,1.597,.737,.097,.082],
  end:[.317,1.565,.704,-.081,.057],front:[1.15,.994,.851,-.173,.076],
  border:true,crown:.076,wheel:rim(8,.627,steel,false),roof:basket,face:tourerEnds
};
function tourer(k){stampCar(trail,2,k)}
function basket({sheet,roof,band,col,line,trace,part,block}){
  sheet(band(roof,0,1),col,paint);
  for(const s of sides){
    trace(span(9,u=>roof(u,.91*s)),.041);
    for(const x of [-1.38,-.21]){
      block(x,1.645,.555*s,.103,.156,.086,iron);
      block(x,1.729,.313*s,.074,.056,.76,steel);
    }
    trace([[-1.712,1.748,.571*s],[-1.632,1.889,.614*s],[.034,1.889,.614*s],[.183,1.758,.571*s]],.039);
    line([-1.712,1.748,.571*s],[.183,1.758,.571*s],.045,seal);
    for(const x of [-1.196,-.478])line([x,1.756,.591*s],[x,1.882,.61*s],.032,iron);
  }
  for(let i=0;i<=9;i++)block(-1.687+i*.205,1.765,0,.05,.037,1.165,iron);
  for(const x of [-1.629,.039])block(x,1.887,0,.042,.042,1.234,seal);
  const ring=(y,r)=>span(32,u=>[-.432+r*Math.cos(u*2*Math.PI),y,r*Math.sin(u*2*Math.PI)]);
  sheet([ring(1.798,.32),ring(1.828,.377),ring(1.968,.377),ring(2.003,.343),ring(2.012,.249)].reverse(),'#242726',rubber);
  part(disc,-.432,1.923,0,.505,.156,.505,steel,metal);
  part(disc,-.432,2.003,0,.41,.013,.41,iron,metal);
  for(let i=0;i<8;i++){
    const u=i*Math.PI/4;
    line([-.432,2.022,0],[-.432+.214*Math.cos(u),2.022,.214*Math.sin(u)],.041,steel,metal);
  }
  for(const [x,z] of [[-.829,.56],[-.829,-.56],[.103,0]]){
    trace([[-.432,2.06,0],[-.432+(x+.432)*.667,2.035,z*.596],[x,1.819,z]],.037,'#a98249',canvas);
  }
  block(-1.273,1.93,0,.558,.275,.924,'#58604e',paint);
  for(const s of sides)block(-1.273,1.964,.317*s,.581,.246,.054,seal,rubber);
}
function tourerEnds({sheet,block,trace,line,part,round}){
  block(2.379,.611,0,.072,.224,1.075,seal,rubber);
  for(let j=-2;j<=2;j++)block(2.417,.61+.044*j,0,.015,.011,1.024,steel);
  block(2.422,.619,0,.021,.074,.188,nickel);
  for(const s of sides){
    swept(sheet,[[2.415,.762,.504],[2.374,.811,.708],[2.212,.875,.853],[2.039,.902,.902]],s);
    trace([[-2.376,.729,.496*s],[-2.335,.834,.761*s],[-2.189,.909,.877*s],[-2.129,1.102,.858*s]],.103,red,lens);
    block(0,.254,.94*s,2.051,.089,.12,iron,rubber);
    for(const x of [-1.492,1.436])block(x-.427,.234,.858*s,.031,.26,.195,seal,rubber);
    part(round,2.302,.37,.595*s,.137,.107,.175,white,lens);
    line([2.334,.255,0],[2.269,.233,.665*s],.092,steel,metal);
  }
}

// Cab-over supply truck. The fabric follows five steel hoops and pulls
// down at each tie, leaving an open tail with visible stowed equipment.
function carrier(k){
  const {block,col,line,trace,part,round,sheet}=k;
  block(0,.508,0,4.634,.216,1.488,iron);
  const axles=[-1.463,1.516];
  lower(k,[[.554,1.309,.97],[.67,1.352,1.032],[1.329,1.323,1.045],[1.917,1.277,1.035],[2.253,1.237,.963],[2.353,1.187,.791]],[axles[1]],.459,.424);
  glazing(k,[2.098,2.227,.925,.133],[2.357,1.32,1.023,.143],.655);
  block(.618,1.802,0,.139,1.107,1.971,col,paint);
  roofShell(k,[[.521,2.231,.911],[.592,2.36,.993],[.828,2.401,1.012],[1.823,2.401,1.012],[2.018,2.343,1.002],[2.141,2.23,.954]],2.179,col);
  for(let i=-3;i<=3;i++)block(1.304,2.423,i*.203,1.094,.041,.062,col,paint);
  block(1.321,2.459,0,.751,.037,.77,seal,rubber);
  block(1.308,2.48,0,.724,.054,.733,'#666d61',paint);
  block(2.347,.912,0,.135,.428,1.391,seal,rubber);
  for(let i=-2;i<=2;i++)block(2.419,.912+i*.071,0,.025,.033,1.283,iron);
  block(2.37,.51,0,.18,.189,1.968,steel);
  block(2.391,1.145,0,.043,.046,1.341,nickel);
  block(2.464,.535,0,.025,.128,.437,white);
  block(-.937,1.036,0,2.912,.161,2.111,'#544841',canvas);
  block(-2.353,.791,0,.118,.277,2.125,iron);
  for(const s of sides){
    for(const x of axles)wheel(k,x,.459,1.019,s,x<0);
    trace([[-2.093,.42,s*1.055],[-1.907,.884,s*1.055],[-1.746,.972,s*1.055],[-1.163,.972,s*1.055],[-1.021,.884,s*1.055],[-.845,.42,s*1.055]],.088,iron);
    block(-.284,.617,.866*s,.941,.438,.381,steel);
    for(const x of [-.568,-.026])block(x,.614,.886*s,.051,.475,.399,iron);
    block(.816,.473,1.056*s,.414,.076,.275,iron);
    block(.827,1.176,1.048*s,.164,.043,.033,seal,rubber);
    line([2.018,2.054,.992*s],[1.991,1.952,1.248*s],.047,iron,metal);
    line([2.031,1.483,1.023*s],[1.999,1.563,1.248*s],.044,iron,metal);
    block(1.992,1.768,1.241*s,.115,.423,.176,seal,rubber);
    block(1.923,1.79,1.241*s,.026,.337,.136,nickel);
    block(2.344,.848,.859*s,.124,.216,.349,iron);
    for(const dz of [-.076,.076])part(round,2.405,.85,(.853+dz)*s,.084,.138,.14,white,lens);
    block(2.314,1.073,.897*s,.107,.065,.206,amber,lens);
    block(-2.423,.811,.912*s,.043,.096,.248,red,lens);
    block(-.946,1.328,1.039*s,2.881,.466,.096,col,paint);
    for(const y of [1.168,1.311,1.449])block(-.949,y,1.09*s,2.842,.029,.023,iron);
    for(let j=0;j<5;j++)block(-2.313+.678*j,1.32,1.106*s,.064,.49,.037,steel);
  }
  for(const z of [-.546,.483]){
    block(-1.831,1.45,z,.863,.665,.893,'#826642',canvas);
    for(const y of [1.201,1.704])block(-2.276,y,z,.057,.103,.93,'#ab8a5c',canvas);
    for(const dz of [-.32,.32])block(-2.308,1.452,z+dz,.041,.668,.052,steel);
  }
  const cover=(u,v)=>{
    const a=Math.abs(v),wave=Math.sin(4*Math.PI*u)**2;
    const arch=Math.min(a/.599,1)*1.571,drop=Math.max(0,a-.599)*2.045;
    const fold=.016*Math.sin(12*Math.PI*u+v*3)+.007*Math.sin(39*u+v*9);
    const h=2.284+.454*Math.cos(arch)-drop-wave*(.085-.048*a)+fold;
    return [-2.374+2.775*u,h,Math.sign(v)*(1.093*Math.sin(arch)-.046*wave+fold+.047*drop)];
  };
  sheet(span(40,u=>span(32,v=>cover(u,v*2-1))),'#687052',canvas);
  const lining=(u,t)=>{
    const [x,y,z]=cover(u,t);
    return [x,y-.016,z*.985];
  };
  sheet(span(20,u=>span(20,v=>lining(u,1-2*v))),'#494e39',canvas);
  sheet(span(6,j=>span(24,v=>{
    const [x,y,z]=cover(1,2*v-1);
    return [x-.011,1.111+(y-1.111)*j,z];
  })).reverse(),'#5b6044',canvas);
  for(let i=0;i<=4;i++){
    trace(span(24,v=>cover(i/4,v*2-1)),i===0||i===4?.048:.025,'#464936',canvas);
    if(i<4)trace(span(24,v=>cover((i+.53)/4,v*2-1)),.048,'#49442d',canvas);
  }
  for(const s of sides){
    trace(span(40,u=>cover(u,s)),.047,'#444636',canvas);
    for(let i=0;i<8;i++)for(const d of [0,1])line(cover((i+d)/8,s),[-2.374+2.775*(i+.5)/8,1.187,1.125*s],.019,'#c1b390',canvas);
  }
}
function roofShell({sheet},stations,base,c){
  sheet(stations.map(([x,h,w])=>{
    const side=[[x,base,w],[x,h-.065,w*.983],[x,h-.027,w*.925],[x,h,w*.813]];
    return [...side.map(([a,b,z])=>[a,b,-z]),[x,h+.027,0],...side.reverse()];
  }),c,paint);
}

// Short wheelbase passenger shuttle, curb-side folding doors and a
// separate driver's window. The roof plant sits aft of the escape hatch.
function shuttle(k){
  const {block,col,line,trace,part,sheet}=k;
  const axles=[-1.533,1.524];
  lower(k,[[-2.383,1.108,.852],[-2.327,1.168,.964],[-2.111,1.193,1.031],[-1.6,1.184,1.057],[.96,1.181,1.049],[1.927,1.168,1.034],[2.259,1.133,.998],[2.366,1.089,.869]],axles,.362,.278);
  block(0,.331,0,4.583,.189,1.582,iron);
  roofShell(k,[[-2.389,2.208,.889],[-2.319,2.336,.989],[-2.069,2.423,1.021],[1.734,2.425,1.017],[2.022,2.389,1.002],[2.232,2.222,.927]],2.129,white);
  glazing(k,[2.189,2.19,.917,.139],[2.382,1.184,.988,.129],1.101);
  block(2.254,2.079,0,.091,.206,1.35,seal,rubber);
  for(let j=0;j<4;j++)block(2.303,2.073,-.474+j*.272,.017,.069,.202,'#d8ac56',lens);
  block(-2.319,1.669,0,.106,1.068,1.783,white,paint);
  block(-2.384,1.714,0,.037,.805,1.609,pane,glass);
  line([-2.418,1.318,0],[-2.42,1.669,.47],.028,seal);
  for(const s of sides){
    for(const x of axles)wheel(k,x,.362,1.035,s);
    const posts=s===1?[-2.248,-1.453,-.687,.269,1.12]:[-2.248,-1.398,-.552,.297,1.12];
    const point=(x,t)=>[x,1.164+t*1.025,s*(1.036-.048*t*t-.091*Math.max(0,-x-1.9))];
    for(let i=1;i<posts.length;i++){
      if(i===3&&s===1)continue;
      const a=posts[i-1],b=posts[i],rows=span(5,t=>[point(a,t),point(b,t)]);
      sheet(s>0?rows:rows.reverse(),pane,glass);
      for(const x of [a,b])trace(span(5,t=>point(x,t)),.069,seal);
      line(point(a,.728),point(b,.728),.031,iron);
    }
    block(-2.292,1.68,s*.938,.143,1.134,.155,white,paint);
    for(const [x,l] of s===1?[[-1.469,1.556],[1.113,1.662]]:[[-.154,4.204]]){
      block(x,1.141,1.046*s,l,.096,.042,white,paint);
      block(x,1.021,1.049*s,l,.042,.04,'#baa16a',paint);
    }
    block(-.479,2.147,1.006*s,3.517,.087,.074,white,paint);
    block(2.061,1.837,1.201*s,.146,.356,.152,iron,rubber);
    line([2.048,2.106,.98*s],[2.076,2.029,1.211*s],.053,seal);
    block(-2.383,.883,.854*s,.073,.386,.128,red,lens);
    block(2.339,.811,.777*s,.106,.147,.367,white,lens);
    block(2.333,.933,.882*s,.091,.068,.153,amber,lens);
    block(2.094,2.331,.716*s,.119,.062,.174,amber,lens);
  }
  block(-.209,1.25,1.071,1.017,1.866,.071,seal,rubber);
  for(const x of [-.444,.021]){
    block(x,1.372,1.116,.409,1.426,.039,pane,glass);
    block(x,.831,1.148,.411,.061,.049,iron);
    block(x-.178,1.401,1.152,.028,1.375,.034,nickel);
  }
  block(-.203,.285,1.104,1.088,.082,.258,steel);
  block(2.369,.73,0,.067,.262,1.092,seal,rubber);
  for(const y of [.657,.728,.799])block(2.414,y,0,.025,.022,1.07,nickel);
  for(const s of sides)block(2.379*s,.416,0,.141,.158,1.888,iron);
  for(const z of [-.829,.829])block(-.065,2.419,z,4.128,.046,.044,steel);
  block(.743,2.457,0,1.048,.076,1.25,iron);
  block(.743,2.503,0,.975,.041,1.165,'#324853',glass);
  block(.743,2.528,0,.045,.035,1.174,steel);
  roofShell(k,[[-1.863,2.523,.568],[-1.757,2.624,.631],[-.689,2.635,.631],[-.468,2.554,.594],[-.351,2.47,.546]],2.429,'#cfcdc2');
  part(disc,-1.308,2.662,0,.738,.029,.738,seal,rubber);
  for(let i=-4;i<=4;i++)block(-1.308+i*.078,2.693,0,.024,.027,2*Math.sqrt(.136-i*i*.006084),steel);
  for(let j=0;j<5;j++)block(-.867+j*.061,2.667,0,.033,.042,.898,iron);
}

// Twin-outlet mine wagon. Wheel treads run on the gallery's ±0.86 m
// rails. A pair of manual drop gates sits between the two axles.
function hopper({col,block,part,tyre,sheet,line,trace}){
  const rust='#773d27',zinc='#969993',safety='#eaba56';
  block(0,.695,0,4.471,.174,2.144,iron);
  for(const s of sides){
    block(2.362*s,.612,0,.229,.183,.256,iron);
    block(2.456*s,.63,0,.058,.238,.312,steel);
    block(0,.732,1.073*s,4.482,.192,.114,col,paint);
    block(0,.641,1.106*s,4.485,.038,.14,rust);
    const x=s*1.638;
    part(tyre,x,.319,0,.162,.162,1.919,iron);
    for(const d of sides){
      for(const [r,z,l,c] of [[.319,.86,.145,steel],[.292,.916,.051,iron],[.227,.95,.045,rust],[.126,1.014,.149,steel]]){
        part(tyre,x,.319,z*d,r*2,r*2,l,c,metal);
      }
      for(let j=0;j<3;j++)trace([[x-.488,.603,1.048*d],[x,.428+j*.038,1.048*d],[x+.488,.603,1.048*d]],.038,iron,metal);
      block(x,.362,d*1.074,.249,.195,.169,'#5a5142');
      block(x+.341*s,.736,d*1.148,.214,.084,.021,safety,lens);
    }
    const port=s*.528;
    sheet([[-.481,.811],[-.288,.228],[.288,.228],[.481,.811]].map(([a,h])=>[[port+a,h,-.689],[port+a,h,.689]]),rust,metal);
    block(port,.241,0,.687,.085,1.449,iron);
    block(port,.385,.776,.391,.148,.121,steel);
  }
  const stations=[[-2.015,1.494],[-1.376,.883],[-1.158,.787],[1.158,.787],[1.376,.883],[2.015,1.494]];
  sheet(stations.map(([x,h])=>[[x,h,-.894],[x,h+.152,-1.104],[x,2.049,-1.104],[x,2.101,-1.092],[x,2.334,-.439],[x,2.349,0],[x,2.334,.439],[x,2.101,1.092],[x,2.049,1.104],[x,h+.152,1.104],[x,h,.894]]),col,paint);
  for(const s of sides){
    const chute=span(4,t=>span(4,v=>[s*(1.158+.857*t),.787+.707*t,(v*2-1)*.907]));
    sheet(s>0?chute.reverse():chute,iron,metal);
    block(1.985*s,1.819,0,.078,.603,2.178,col,paint);
    block(1.982*s,2.198,0,.081,.262,1.223,col,paint);
    for(const d of sides){
      line([2.015*s,1.499,d*1.033],[1.306*s,.771,d*1.033],.126,iron,metal);
      line([2.164*s,.758,d*1.012],[2.002*s,2.093,d*1.012],.079,steel,metal);
    }
    for(let i=-3;i<=3;i++){
      const x=.64*i,bottom=Math.max(.816,Math.abs(x)-.434);
      block(x,(bottom+2.074)/2,1.138*s,.091,2.074-bottom,.102,col,paint);
      line([x,2.116,1.112*s],[x,2.36,.447*s],.032,zinc,metal);
    }
    block(0,2.103,s*1.111,4.125,.077,.112,iron);
    block(.323,1.742,1.132*s,.399,.287,.033,white);
    for(let i=0;i<3;i++)block(.281,1.704+i*.068,1.153*s,.234,.019,.019,iron);
    block(-.923,1.662,1.132*s,.524,.076,.026,safety,lens);
    for(let j=0;j<4;j++)block(0,2.402,s*(.686+j*.086),4.199,.042,.062,steel);
    for(const x of [-1.937,-.646,.646,1.937]){
      line([x,2.181,s*.958],[x,2.394,s*.958],.052,iron,metal);
      block(x,2.37,.819*s,.056,.039,.383,iron);
    }
  }
  for(const x of [-1.276,0,1.276]){
    part(disc,x,2.372,0,.846,.106,.846,iron,metal);
    part(disc,x,2.447,0,.804,.057,.804,zinc,metal);
    part(disc,x,2.478,0,.699,.025,.699,'#696e6b',metal);
    block(x,2.52,0,.104,.078,.963,iron);
    block(x,2.501,.471,.274,.139,.094,steel);
    block(x,2.523,-.509,.124,.118,.213,safety);
  }
  for(const z of [-.967,-.487])line([2.254,.622,z],[2.254,2.586,z],.051,safety,metal);
  for(let j=0;j<8;j++)block(2.253,.571+j*.268,-.727,.042,.044,.521,steel);
  const crank=t=>[2.225,1.354+.239*Math.sin(t*Math.PI*2),.365+.239*Math.cos(t*Math.PI*2)];
  trace(span(18,crank),.046,'#bd5429',paint);
  for(let j=0;j<5;j++)line(crank(j/5),[2.22,1.354,.365],.034,rust,metal);
  line([2.253,1.354,.365],[1.834,1.354,.365],.092,iron,metal);
}

// Snow groomer. The belt follows two end drums and the lower road
// wheels. Cleats follow the belt tangent even around the return arcs.
function runningGear(k,s){
  const {part,tyre,block,sheet,line}=k;
  const left=-1.876,right=1.123,r=.387,h=.428;
  const path=[];
  for(let j=0;j<17;j++)path.push([left+(right-left)*j/17,h+r,0,1]);
  for(let j=0;j<7;j++){
    const a=j*Math.PI/7;
    path.push([right+r*Math.sin(a),h+r*Math.cos(a),Math.sin(a),Math.cos(a)]);
  }
  for(let j=0;j<17;j++)path.push([right-(right-left)*j/17,h-r,0,-1]);
  for(let j=0;j<7;j++){
    const a=j*Math.PI/7;
    path.push([left-r*Math.sin(a),h-r*Math.cos(a),-Math.sin(a),-Math.cos(a)]);
  }
  const band=[...path,path[0]].map(([x,y,nx,ny])=>[[x-nx*.058,y-ny*.058,.672*s],[x,y,.672*s],[x,y,1.291*s],[x-nx*.058,y-ny*.058,1.291*s]]);
  sheet(s>0?band:band.reverse(),seal,rubber);
  for(const [x,y,nx,ny] of path){
    const a=x+.019*nx,b=y+.019*ny;
    // The square edge lands exactly on the ground at the lower run.
    block(a,b,.985*s,.044,.044,.734,'#606664');
    line([x,y,.705*s],[x,y,1.276*s],.082,iron,metal);
  }
  for(let i=0;i<6;i++){
    const x=left+.6*i;
    for(const [d,w,z,c,m] of [[.653,.413,1.015,seal,rubber],[.519,.051,1.213,iron,metal],[.437,.031,1.248,steel,metal],[.297,.033,1.265,'#424946',metal],[.127,.071,1.285,'#aa6729',paint]]){
      part(tyre,x,h,z*s,d,d,w,c,m);
    }
    if(!i||i===5)for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      part(tyre,x+.191*Math.cos(a),h+.191*Math.sin(a),s*1.272,.037,.037,.022,seal);
    }
  }
}
function groomer(k){
  const {line,trace,part,round,block,sheet,col}=k;
  block(-.369,.696,0,3.702,.468,1.632,iron);
  block(-.342,.927,0,3.83,.117,2.41,col,paint);
  block(-1.282,1.122,0,1.823,.308,1.682,col,paint);
  // Recessed engine bay with paired cooling fans and protective slats.
  for(const s of sides){
    runningGear(k,s);
    part(disc,-1.248,1.282,.396*s,.717,.035,.717,seal,rubber);
    part(disc,-1.248,1.314,.396*s,.211,.043,.211,iron,metal);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      line([-1.248,1.308,.396*s],[-1.248+.312*Math.cos(a),1.308,.396*s+.312*Math.sin(a)],.058,iron,metal);
    }
    for(let j=-4;j<=4;j++)block(-1.248+j*.081,1.348,.396*s,.026,.03,.725,steel);
    block(-1.31,1.096,s*1.043,1.79,.075,.287,iron);
    for(let j=-3;j<=3;j++)block(-1.31+j*.218,1.15,s*1.05,.031,.057,.298,steel);
    block(-2.213,1.117,.671*s,.087,.118,.223,red,lens);
    line([-2.115,1.163,s*.875],[-2.115,1.464,s*.875],.047,steel,metal);
    line([-2.115,1.464,s*.875],[-.483,1.464,s*.875],.051,steel,metal);
  }
  block(.463,1.25,0,1.794,.526,1.979,col,paint);
  block(-.412,1.928,0,.091,.949,1.854,pane,glass);
  glazing(k,[1.304,2.346,.923,.129],[1.489,1.502,.981,.108],-.425);
  roofShell(k,[[-.511,2.311,.926],[-.452,2.408,1.011],[-.291,2.463,1.02],[1.038,2.448,1.015],[1.251,2.42,.989],[1.393,2.325,.944]],2.306,col);
  block(.44,2.479,0,.828,.066,1.182,seal,rubber);
  block(.44,2.519,0,.734,.031,1.075,'#26363e',glass);
  block(1.095,2.498,0,.127,.117,1.685,iron);
  for(let i=-6;i<=6;i++)block(1.164,2.499,i*.119,.031,.072,.096,white,lens);
  for(const s of sides){
    block(-.328,2.416,.77*s,.213,.158,.173,iron);
    part(disc,-.329,2.554,.77*s,.154,.162,.154,amber,lens);
    block(.143,1.314,s*.997,.19,.051,.032,seal,rubber);
    line([.984,1.494,.98*s],[.931,2.349,.939*s],.057,seal);
    line([1.176,2.235,.941*s],[1.114,2.193,1.217*s],.052,iron);
    block(1.127,2.054,1.214*s,.133,.347,.159,seal,rubber);
    block(1.375,1.272,s*.757,.093,.182,.383,iron);
    for(const u of [.681,.83])part(round,1.423,1.277,s*u,.051,.143,.133,white,lens);
    line([1.186,.568,.501*s],[2.097,.347,.848*s],.123,steel,metal);
    line([1.319,.91,.43*s],[1.917,.811,.66*s],.111,'#923e1e',paint);
    line([1.895,.811,.66*s],[2.106,.751,.732*s],.064,nickel,metal);
    trace([[1.369,.79,s*.517],[1.599,.674,s*.592],[1.937,.648,s*.653],[2.127,.795,s*.689]],.038,seal);
  }
  // Compound-curved mouldboard with rolled corners and a hardened
  // replaceable cutting edge. Both ends are inside the three-metre bay.
  const blade=(u,t)=>[2.093+.178*(2*u-1)**2+.168*t*t,.081+.975*u+.067*t*t,1.457*t];
  const rows=span(12,u=>span(22,j=>blade(u,2*j-1)));
  sheet(rows,'#b6421d',paint);sheet([...rows].reverse(),'#8c381d',paint);
  trace(rows[0],.097,steel,metal);trace(rows.at(-1),.076,iron,metal);
  for(let i=-3;i<=3;i++){
    trace(span(8,u=>{const [x,y,z]=blade(u,i*.317);return [x-.04,y,z]}),.074,iron,metal);
  }
}
