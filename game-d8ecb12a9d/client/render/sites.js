// Roadside equipment is baked with the other static fittings. Model in metres
// relative to the centre of each reserved footprint, +Z toward the camera.
import { THREE, matrixAt } from './surface.js';
const drum=new THREE.CylinderGeometry(.5,.5,1,14);
const axle=drum.clone().rotateX(Math.PI/2), pipe=drum.clone().rotateZ(Math.PI/2);
const oval=new THREE.SphereGeometry(.5,12,7);
const hoop=new THREE.TorusGeometry(.43,.07,5,16);
const coil=hoop.clone().rotateX(Math.PI/2);
// Joined turns of cable replace capped, overlapping cylinders. The flanges
// hide the ends. Two different amounts of cable remain on these reels.
const winding=new THREE.LatheGeometry(Array.from({length:11},(_,i)=>
  new THREE.Vector2(i%2?.5:.467,(i-5)*.136)),14).rotateX(Math.PI/2);
const eye=new THREE.CylinderGeometry(.5,.5,1,8).rotateX(Math.PI/2);
const pair=[-1,1], tyre='#1c2227',iron='#37434a',zinc='#929f9d',glass='#264355',
  tan='#a89065',gold='#e4a634',pine='#89603b',cream='#e5dfc8',red='#bc432c',
  olive='#596044',blue='#377590',teal='#2d786f',orange='#e66822';

export function site(b,f) {
  const {kind,w,h}=f, X=f.x+w/2,Z=f.y+h/2;
  const finish=(start,c)=>{
    const kind=c===glass?1:c===tyre?7:c===pine?6:c===zinc?5:
      [gold,red,blue,teal,orange].includes(c)?2:0;
    if(kind)b.finish(start,kind);
  };
  const box=(x,y,z,a,t,d,c,r=0)=>{
    const start=b.uv.length;
    b.box(X+x,y,Z+z,a,t,d,c,r,.32);
    finish(start,c);
    return b;
  };
  const rod=(x,y,z,u,v,q,t,c,d=t)=>b.limb([X+x,y,Z+z],[X+u,v,Z+q],t,c,d);
  const shape=(geo,x,y,z,a,t,d,c)=>{
    const start=b.uv.length;
    b.add(geo,matrixAt(X+x,y,Z+z,a,t,d),c,.29);
    finish(start,c);
    return b;
  };
  const can=(x,y,z,d,t,c)=>shape(drum,x,y+t/2,z,d,t,d,c);
  const wheel=(x,y,z,d,width=.17)=>{
    shape(axle,x,y,z,d,d,width,tyre);
    shape(axle,x,y,z,d*.59,d*.59,width+.021,zinc);
    shape(axle,x,y,z,d*.27,d*.27,width+.032,iron);
  };
  const legs=(a,d,y,c=iron)=>{
    for(const s of pair)for(const t of pair)box(s*(a/2-.07),0,t*(d/2-.07),.083,y,.083,c);
    box(0,y-.084,0,a,.084,d,c);
  };
  const truss=(x,y,z,a,d,t,c)=>{
    for(const s of pair)for(const u of pair)box(x+s*(a/2-.04),y,z+u*(d/2-.04),.078,t,.078,c);
    box(x,y+t,z,a,.086,d,c);
  };
  const stripe=(x,y,z,a,c)=>{
    box(x,y,z,a,.05,.23,cream);
    for(let i=-a/2+.14;i<a/2-.14;i+=.41)box(x+i,y+.051,z,.172,.017,.237,c,-.38);
  };
  const flasher=(x,y,z)=>{
    can(x,y,z,.218,.069,tyre);can(x,y+.069,z,.174,.13,orange);can(x,y+.199,z,.137,.028,'#ffd66e');
  };
  const cab=(x,y,a,d,t,c)=>{
    box(x,y,0,a,t,d,glass);
    truss(x,y,0,a+.017,d+.017,t,c);
    for(const s of pair){
      box(x,y,d*.5*s,.06,t,.034,iron);
      box(x,y+.08,d*.5*s,a,.036,.043,zinc);
      box(x+s*a/2,y+.23,0,.045,.037,d*.88,'#67939d');
    }
  };
  switch(kind) {
    case 'saloon': case 'tow': case 'pickup': case 'wreck': {
      const tow=kind==='tow', truck=kind==='pickup', burnt=kind==='wreck';
      const c=tow?gold:truck?teal:burnt?'#644132':'#8c4740', L=w/2;
      box(0,.292,0,w-.14,.438,1.65,burnt?iron:c);
      for(const s of pair){
        box((L-.093)*s,.31,0,.164,.134,1.72,burnt?tyre:zinc);
        for(const t of pair){
          const x=s*(L-.808), z=.838*t;
          if((burnt&&s===1)||(kind==='saloon'&&s===-1&&t===1)){
            shape(axle,x,.28,z,.323,.323,.216,'#884b29');
            box(x,0,z,.44,.192,.234,'#956841');
          }else wheel(x,.338,z,.675,.213);
        }
        box(L-.14,.553,.594*s,.12,.115,.359,burnt?iron:cream);
        box(.713,.774,.91*s,.186,.144,.136,iron);
        box(.11,.597,.832*s,.176,.037,.038,zinc);
      }
      box(L-.067,.493,0,.068,.183,.715,tyre);
      for(let i=-3;i<=3;i++)box(L-.028,.503,i*.091,.032,.136,.024,zinc);
      if(tow||truck){
        cab(.723,.729,1.52,1.49,.744,c);
        box(1.966,.729,0,.841,.181,1.595,c);
        box(-1.21,.728,0,2.239,.082,1.485,tyre);
        for(const s of pair)box(-1.212,.722,s*.781,2.319,.293,.104,c);
        if(tow){
          stripe(.697,1.56,0,1.39,orange);
          for(const s of pair){
            flasher(.698,1.62,s*.545);
            rod(-.24,.82,s*.575,-2.12,1.713,0,.165,iron);
            rod(-1.735,.83,s*.538,-1.83,1.546,s*.088,.095,gold);
          }
          rod(-2.12,1.71,0,-2.12,1.104,0,.034,zinc);
          shape(hoop,-2.12,1.049,0,.231,.231,.22,zinc);
          shape(axle,-.642,1.086,0,.482,.482,.851,iron);
        } else {
          for(let i=-2;i<=2;i++)shape(pipe,-1.19,.938,i*.26,2.275,.252,.25,i%2?pine:tan);
          for(const s of pair)box(-1.19+s*.653,1.072,0,.087,.035,1.608,gold);
        }
      }else{
        cab(-.258,.727,1.778,1.426,.551,burnt?tyre:c);
        for(const s of pair)rod(-.258+.875*s,1.269,0,-.258+1.217*s,.708,0,.113,burnt?tyre:glass,1.43);
        box(-1.617,.707,0,.583,.114,1.55,c);
        box(1.384,.715,0,.961,.054,1.36,tyre);
        for(let j=0;j<5;j++)box(1.42,.773,-.44+j*.22,.485,.086,.125,j%2?iron:zinc);
        if(!burnt){
          rod(.978,.787,0,1.491,1.724,0,.085,c,1.515);
          rod(1.718,.776,.599,1.39,1.511,.599,.023,zinc);
          box(1.052,.796,.283,.191,.125,.376,red);
        } else {
          for(let i=0;i<6;i++)box(-.875+i*.246,1.364,.15*Math.sin(i),.262,.019,.31+.38*(i%2),i%2?iron:'#713b26',i*.39);
          shape(coil,1.473,.905,0,.751,.72,.75,tyre);
        }
      }
      break;
    }
    case 'booth':
      box(0,0,0,1.916,.21,1.919,zinc);
      box(0,.21,0,1.81,.926,1.78,olive);
      cab(0,1.136,1.786,1.759,.814,olive);
      box(0,1.989,0,1.985,.119,1.99,iron);
      for(let j=-3;j<=3;j++)box(j*.266,2.106,0,.039,.054,1.912,'#657052');
      stripe(0,2.162,.718,1.86,red);
      box(0,2.168,-.164,.88,.065,.816,olive);
      for(let j=-2;j<=2;j++)box(0,2.231,-.164+j*.119,.652,.022,.06,tyre);
      flasher(-.762,2.16,-.679);
      box(0,1.058,.896,1.427,.073,.192,tan);
      for(const s of pair)box(.78*s,.238,.893,.091,.814,.06,cream);
      break;
    case 'latrine': {
      const shell=f.x%2?blue:teal;
      box(0,0,0,.981,.163,.98,tyre);
      box(0,.131,0,.935,1.783,.912,shell);
      box(0,.184,.451,.764,1.59,.048,'#20586b');
      for(const s of pair){
        box(s*.424,.151,.46,.046,1.714,.048,cream);
        for(let i=-2;i<=2;i++)box(s*.47,.205,.11*i,.043,1.414,.039,shell);
      }
      box(.243,.903,.484,.118,.073,.022,red);
      box(0,1.347,.481,.32,.26,.012,cream);
      for(let i=0;i<3;i++)box(0,1.627+i*.057,.471,.557,.036,.019,tyre);
      box(0,1.908,0,.995,.132,.998,cream);
      for(let i=-2;i<=2;i++)box(i*.159,2.039,0,.055,.027,.872,'#bac9c4');
      can(-.32,2.04,-.265,.15,.124,iron);
      break;
    }
    case 'concrete':
      for(const s of pair){
        box(.747*s,0,0,1.455,.281,.818,'#8f9085');
        box(.747*s,.271,0,1.455,.551,.437,'#b4b2a0');
        stripe(.747*s,.82,0,1.432,tyre);
        box(.747*s,.592,.228,.311,.119,.025,orange);
      }
      break;
    case 'bags':
      for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)for(const s of pair)
        box(i*.568+(j%2-.5)*.117,j*.219,s*.224,.558,.229,.432,(j+i)%2?tan:'#8d8056',.071*s);
      break;
    case 'tyres':
      for(const s of pair)for(let i=0;i<(s>0?3:5);i++){
        can(s*.446,i*.178,0,.786,.166,tyre);
        can(s*.446,i*.178+.166,0,.454,.012,iron);
      }
      break;
    case 'kiosk': // Ticket window and striped canvas blind
      box(0,0,0,1.851,.861,.873,teal);
      truss(0,.86,0,1.94,.91,1.073,red);
      box(0,.867,-.391,1.785,1.044,.062,iron);
      for(let i=-4;i<=4;i++)box(i*.211,2.019,0,.211,.064,.99,i%2?red:cream);
      for(const s of pair)box(s*.471,.872,0,.621,.472,.167,cream);
      break;
    case 'news':
      box(0,0,0,.77,1.017,.666,red);
      box(0,.43,.334,.653,.471,.032,glass);
      box(0,.47,.354,.531,.391,.017,cream);
      box(0,1.019,0,.84,.08,.76,cream);box(0,1.1,0,.613,.022,.11,tyre);
      break;
    case 'bike':
      for(const s of pair)shape(hoop,.617*s,.341,0,.669,.669,.538,tyre);
      for(const [x,y,u,v] of [[-.62,.34,-.24,.73],[-.62,.34,.09,.29],[-.24,.73,.09,.29],[.09,.29,.432,.761],[-.24,.73,.432,.761],[.62,.34,.406,.942]])
        rod(x,y,0,u,v,0,.053,red);
      box(-.246,.754,0,.255,.069,.157,tyre);box(.406,.931,0,.057,.056,.615,zinc);
      break;
    case 'refuse': case 'skip':
      box(0,0,0,w-.25,.749,h-.253,kind==='skip'?gold:teal);
      box(0,.743,0,w-.126,.09,h-.132,iron);
      for(let i=-2;i<=2;i++)for(const s of pair){
        if(kind==='skip')box(.47*i,.82,.382*s,.453,.14+.077*(i%2),.692,i%2?pine:zinc,.28*s);
        else shape(oval,.48*i,.869,.41*s,.622,.411+.182*Math.cos(i+s),.833,i%2?tyre:iron);
      }
      break;
    case 'fruit':
      legs(2.872,.854,.7,pine);
      for(let i=-2;i<=2;i++){
        box(i*.554,.703,0,.535,.13,.741,tan);
        for(const s of pair)for(let j=-1;j<=1;j++)shape(oval,i*.554+.104*s,.841,.203*j,.182,.176,.189,[red,gold,olive][(i+2)%3]);
      }
      break;
    // Freight and Millrace. Keep the lifting gear visibly different from
    // the ordinary cargo stacks surrounding it.
    case 'hoist': case 'forklift': {
      const port=kind==='hoist', x=port?-.574:-.302,c=port?orange:gold;
      box(x,.205,0,1.793,.537,1.418,c);
      box(x-.493,.73,0,.795,.45,1.31,c);
      for(const s of pair)for(const t of pair)wheel(x+s*.601,.351,t*.748,.693,.301);
      truss(x+.217,.738,0,1.151,1.256,1.31,iron);
      box(x,.926,0,.47,.147,.594,tyre);box(x-.16,1,0,.119,.573,.628,tyre);
      flasher(x-.198,2.135,-.376);
      for(const s of pair){
        box(x+.987,.13,s*.486,.127,2.314,.118,iron);
        box(x+1.066,.239,s*.318,.092,.947,.103,zinc);
        box(x+1.09+(port?.684:.303),.128,s*.318,port?1.37:.612,.113,.119,iron);
      }
      if(port){
        rod(x-.391,1.114,0,1.706,2.971,0,.19,orange);
        rod(.342,.733,0,1.19,2.546,0,.083,zinc);
        box(1.706,1.184,0,.036,1.783,.038,iron);
        shape(hoop,1.706,1.131,0,.328,.368,.35,gold);
      }else box(x+.99,2.326,0,.163,.121,1.171,iron);
      break;
    }
    case 'nets':
      legs(2.94,.812,.706,pine);
      for(let i=-8;i<=8;i++)box(i*.158,.713,0,.043,.035,.732,teal,.27);
      for(let i=-3;i<=3;i++)box(0,.756,i*.099,2.806,.036,.032,teal);
      for(let i=-4;i<=4;i++)shape(oval,i*.318,.816,.317,.179,.128,.132,i%2?cream:orange);
      break;
    case 'lobster':
      for(const s of pair)for(const t of pair){
        const x=.469*s,z=.469*t;
        box(x,0,z,.877,.212,.838,teal);
        truss(x,.198,z,.866,.844,.439,pine);
        for(let i=-2;i<=2;i++)box(x+.142*i,.135,z+.408,.046,.49,.045,iron);
        shape(coil,x,.735,z,.531,.56,.531,tyre);
      }
      break;
    case 'skiff': case 'kayak': {
      const small=kind==='kayak',d=small?.916:1.82;
      shape(oval,0,.402,0,3.965,.788,d,small?orange:blue);
      shape(oval,0,.619,0,small?1.113:3.213,.438,d*.755,small?tyre:pine);
      for(const s of pair)box(.69*s,.804,0,.214,.076,d*.784,small?tyre:tan);
      if(small)box(0,.884,0,3.385,.052,.053,cream,.156);
      else box(-1.764,.538,0,.382,.528,.491,iron);
      break;
    }
    case 'cart': case 'trolley':
      for(const s of pair)for(const t of pair)wheel(s*w*.325,.217,t*.371,.421,.127);
      box(0,.347,0,w-.067,.125,.921,kind==='cart'?pine:iron);
      for(const s of pair)box(.081-w/2,.46,.362*s,.065,.577,.068,zinc);
      box(.081-w/2,1.022,0,.091,.078,.784,iron);
      if(kind==='cart')for(const s of pair)box(.394*s,.472,0,.681,.372,.736,tan,.064*s);
      else for(const s of pair)box(0,.468,.408*s,2.86,.345,.052,gold);
      break;
    case 'buoys':
      for(const s of pair) {
        can(s*.461,0,0,.766,.27,iron);
        shape(oval,s*.461,.512,0,.769,.722,.769,s<0?red:teal);
        can(s*.461,.46,0,.772,.091,cream);
        shape(hoop,s*.461,.899,0,.179,.199,.195,zinc);
      }
      break;
    case 'bollards':
      box(0,0,0,1.951,.184,.841,iron);
      for(const s of pair){
        can(.534*s,.174,0,.435,.587,tyre);can(.534*s,.73,0,.623,.137,gold);
        for(let j=0;j<3;j++)shape(coil,.534*s,.246+j*.079,0,.593,.521,.593,tan);
      }
      break;
    case 'spools':
      for(const s of pair){
        const x=.72*s,d=s<0?1.19:.97;
        shape(winding,x,.674,0,d,d,1,s<0?tyre:'#8c4c34');
        for(const t of pair){
          shape(axle,x,.674,.724*t,1.348,1.348,.111,pine);
          shape(eye,x,.674,.795*t,.44,.44,.048,zinc);
          shape(eye,x,.674,.821*t,.238,.238,.028,tyre);
          // Board joins, contrasting inventory stripe and blocking at the feet.
          for(const side of pair){
            box(x+.317*side,.132,.782*t,.015,1.084,.012,'#4b3023');
            box(x+.408*side,0,.724*t,.246,.117,.181,tan);
          }
          box(x,.994,.783*t,.724,.101,.014,s<0?gold:teal);
          box(x+.167,1.012,.791*t,.283,.049,.009,cream);
        }
      }
      break;
    case 'reels':
      for(const s of pair){
        const x=.72*s;
        shape(axle,x,.682,0,1.287,1.287,1.435,cream);
        for(const t of pair)shape(axle,x,.682,.791*t,.319,.319,.109,tyre);
        for(const t of pair)shape(axle,x,.682,t*.45,1.304,1.304,.067,teal);
      }
      break;
    case 'pulp': case 'blocks':
      for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)
        box(j*w*.307,i*.264,0,w*.301,.251,h-.124,kind==='blocks'?zinc:i%2?cream:tan,.015*j);
      for(const s of pair)box(s*w*.275,.794,0,.081,.038,h-.09,kind==='blocks'?gold:blue);
      break;
    case 'valves': case 'pump':
      shape(pipe,0,.32,0,2.961,.519,.521,teal);
      for(const s of pair){
        shape(pipe,s*.992,.321,0,.086,.635,.636,zinc);
        can(s*.658,.509,0,.191,.396,iron);
        shape(coil,.658*s,.941,0,.551,.531,.551,red);
        box(.658*s,.927,0,.513,.058,.057,red);
      }
      if(kind==='pump'){
        shape(axle,0,.707,0,.84,.84,.71,blue);
        shape(axle,0,.707,0,.59,.59,.772,iron);
        for(let i=-2;i<=2;i++)box(i*.083,.528,.391,.028,.36,.019,zinc);
      }
      break;
    case 'spare':
      for(const s of pair){
        shape(hoop,s*.475,.47,0,.926,.926,.833,iron);
        for(let i=0;i<5;i++)rod(.475*s,.471,0,.475*s+.414*Math.cos(i*1.257),.471+.414*Math.sin(i*1.257),0,.066,zinc);
        shape(axle,.475*s,.471,0,.176,.176,.893,pine);
      }
      break;
    case 'saw':
      legs(2.774,.852,.754,pine);
      shape(axle,-.39,.753,0,.718,.718,.052,zinc);
      for(let i=0;i<12;i++)box(-.39+.356*Math.cos(i*.524),.728+.358*Math.sin(i*.524),0,.075,.073,.05,iron);
      box(.174,.759,-.237,2.616,.122,.232,tan);
      box(.753,.778,.214,.594,.224,.293,orange);
      break;
    case 'camp':
      can(0,0,0,1.542,.093,tyre);
      for(let i=0;i<12;i++)shape(oval,.779*Math.cos(.524*i),.125,.779*Math.sin(.524*i),.403,.25,.4,i%2?iron:zinc);
      for(const s of pair){
        box(0,.11,0,1.119,.163,.204,pine,s*.82);
        rod(.746*s,.091,0,0,1.14,0,.065,tan);
      }
      box(0,.599,0,.022,.511,.021,iron);can(0,.42,0,.468,.312,iron);can(0,.729,0,.498,.046,zinc);
      break;
    case 'coolbox':
      box(-.421,0,0,.937,.629,.735,blue);box(-.421,.629,0,.948,.117,.762,cream);
      for(const s of pair){can(.517,0,.211*s,.343,.463,olive);can(.517,.463,.211*s,.311,.083,zinc);}
      break;
    case 'hives':
      for(let i=-1;i<=1;i++){
        const x=i*.926;
        box(x,0,0,.666,.21,.594,pine);
        for(let j=0;j<3;j++)box(x,.21+j*.203,0,.729,.188,.651,[gold,teal,cream][(i+j+1)%3]);
        box(x,.82,0,.825,.077,.777,zinc);box(x,.23,.339,.449,.049,.111,tyre);
      }
      break;
    case 'sign':
      box(0,0,0,.152,1.691,.149,pine);
      for(const s of pair){box(0,1.103+s*.177,0,.916,.29,.124,olive,s*.47);box(.278*s,1.183+s*.177,.061,.136,.092,.076,cream,s*.47);}
      break;
    case 'station':
      legs(2.793,.87,.716,blue);
      for(const s of pair){
        box(0,.791,.159*s,2.566,.092,.147,s<0?gold:red);
        for(const t of pair)box(.291*t,.869,.159*s,.224,.134,.121,tyre);
        box(.852*s,.713,0,.135,.085,.821,zinc);
      }
      break;
    case 'snowmobile': case 'sled': case 'stretcher': {
      const motor=kind==='snowmobile',a=w-.181;
      for(const s of pair){
        box(0,.054,s*.361,a,.11,.105,iron);
        rod(a/2-.096,.088,s*.361,a/2+.031,.236,s*.361,.078,iron);
      }
      box(-.102,.164,0,a-.241,.18,.735,motor?red:orange);
      if(motor){
        box(-.358,.338,0,1.12,.316,.579,tyre);
        box(.601,.331,0,.863,.405,.712,red);
        rod(.676,.681,0,.355,1.029,0,.079,glass,.54);
        box(.126,.838,0,.11,.086,.866,tyre);
      }else {
        box(-.096,.346,0,a-.38,.073,.59,cream);
        for(const s of pair)box(s*.456,.419,0,.113,.041,.715,kind==='sled'?blue:teal);
        if(kind==='stretcher')box(-.659,.412,0,.265,.117,.472,teal);
      }
      break;
    }
    case 'bagsCart':
      box(0,.152,0,1.816,.126,.801,red);
      for(const s of pair){
        for(const t of pair)wheel(.721*s,.115,.34*t,.225,.099);
        box(.815*s,.26,0,.073,1.046,.075,gold);
        rod(.815*s,1.304,0,.395*s,1.595,0,.071,gold);
        box(.365*s,.28,0,.623,s<0?.663:.462,.598,s<0?blue:pine);
      }
      box(0,1.559,0,.849,.075,.076,gold);
      break;
    case 'grill': case 'iceCart':
      legs(1.871,.811,.728,kind==='grill'?tyre:blue);
      if(kind==='grill'){
        for(let i=-6;i<=6;i++)box(i*.124,.731,0,.046,.04,.716,zinc);
        box(0,.746,-.346,1.792,.519,.077,iron);
        for(const s of pair)can(s*.367,.782,0,.232,.037,pine);
      }else{
        box(0,.731,0,1.85,.217,.835,cream);box(0,.953,0,1.62,.032,.613,teal);
        for(const s of pair)wheel(s*.654,.31,0,.593,.822);
        can(.551,.978,0,.233,.35,red);
      }
      break;
    case 'skiRack': {
      for(const s of pair){
        box(.88*s,0,0,.154,.086,.797,iron);
        box(.88*s,.083,0,.133,1.024,.158,pine);
        rod(.88*s,.11,-.343,.88*s,.593,0,.079,pine);
        box(.88*s,1.104,0,.163,.044,.191,zinc);
      }
      box(0,.935,-.116,1.936,.112,.122,tan);
      box(0,.011,.235,1.69,.053,.237,pine);
      for(let i=0;i<8;i++){
        // Each pair has its own length, top sheet, edges and turned tips.
        const x=(i-3.5)*.193,H=[1.514,1.673,1.441,1.594][i>>1];
        const colour=[red,blue,cream,gold][i>>1],trim=(i>>1)===2?blue:cream;
        const at=(y,dz=0)=>[x,y,.246-.292*y+dz];
        rod(...at(.056),...at(H),.127,colour,.043);
        rod(...at(H),...at(H+.117,.095),.116,colour,.043);
        rod(...at(H+.117,.095),...at(H+.135,.119),.093,tyre,.042);
        for(const y of [H-.139,H-.088,.283])rod(...at(y,.024),...at(y+.028,.024),.129,trim,.01);
        rod(...at(.54,.032),...at(.872,.032),.081,tyre,.034);
        for(const y of [.551,.817]){
          box(x,y,at(y,.076)[2],.112,.068,.095,iron);
          box(x,y+.032,at(y,.119)[2],.083,.033,.026,zinc);
        }
      }
      break;
    }
    case 'chair':
      for(const s of pair)box(s*1.29,0,0,.112,1.173,.132,zinc);
      box(0,.376,0,2.71,.112,.702,iron);
      for(let i=-1;i<=1;i++){box(.811*i,.488,0,.786,.076,.617,red);box(.811*i,.556,-.271,.786,.512,.116,red);}
      box(0,.904,.327,2.807,.057,.058,zinc);
      break;
    case 'excavator': {
      const paint=f.breaker?red:gold;
      for(const s of pair){
        box(-1.146,.041,s*.914,3.531,.618,.609,tyre);
        for(let i=-5;i<=5;i++)box(-1.146+i*.308,.664,s*.914,.243,.079,.642,iron);
        for(let i=-3;i<=3;i++)wheel(-1.146+i*.452,.333,s*1.223,.431,.051);
      }
      can(-1.312,.599,0,1.921,.36,iron);
      box(-1.299,.95,0,3.015,.698,2.235,paint);
      box(-2.28,1.639,0,.911,.231,2.048,paint);
      for(let i=-3;i<=3;i++)box(-2.28,1.877,.148*i,.705,.023,.063,iron);
      box(-.738,1.64,-.613,1.475,1.239,.982,glass);
      truss(-.738,1.641,-.613,1.514,1.032,1.226,paint);
      flasher(-1.278,2.95,-.894);
      rod(-1.13,1.466,.447,.65,3.01,.447,.416,paint);
      rod(-.283,1.25,.447,.453,2.525,.447,.173,zinc);
      if(f.breaker){
        // Raised stick with a pointed rock hammer in place of a scoop.
        rod(.55,2.998,.447,2.30,2.92,.447,.342,paint);
        rod(2.30,2.92,.447,2.59,1.31,.447,.288,paint);
        rod(.453,2.81,.663,2.22,2.78,.663,.102,tyre);
        rod(2.48,2.8,.464,2.81,1.44,.464,.093,zinc);
        box(2.59,.45,.447,.516,.967,.671,iron);
        box(2.59,.61,.447,.59,.55,.747,gold);
        can(2.59,.018,.447,.192,.54,zinc);
        for(const s of pair)box(2.59,.52,.447+s*.285,.57,.081,.14,tyre);
      }else{
        rod(.55,2.998,.447,2.225,2.288,.447,.342,paint);
        rod(2.18,2.36,.447,2.591,.557,.447,.288,paint);
        rod(.453,2.81,.663,2.089,2.166,.663,.102,tyre);
        rod(2.377,2.175,.464,2.777,.715,.464,.093,zinc);
        box(2.353,.105,.446,1.021,.247,1.24,iron);
        box(2.748,.276,.446,.22,.439,1.244,iron);
        for(let i=-2;i<=2;i++)box(1.756,.083,.446+i*.246,.266,.13,.121,tan);
      }
      break;
    }
    case 'mixer':
      for(const s of pair)wheel(-.39,.214,.346*s,.424,.16);
      rod(-.64,.184,0,.681,.18,0,.11,iron);
      rod(-.411,.191,0,.089,.753,0,.158,gold);
      box(.639,0,0,.108,.687,.382,iron);
      shape(oval,.045,.823,0,1.314,.954,.926,orange);
      shape(pipe,.621,.824,0,.293,.629,.629,gold);
      shape(pipe,.771,.824,0,.029,.521,.521,tyre);
      shape(hoop,-.58,.727,.307,.469,.469,.479,iron);
      break;
    case 'basin':
      box(0,0,0,.731,.811,.714,teal);box(0,.807,0,.857,.133,.784,cream);
      shape(oval,0,.936,.052,.593,.073,.459,glass);
      can(0,.94,-.281,.084,.241,zinc);
      box(0,1.151,-.172,.071,.065,.26,zinc);
      break;
    case 'pipes':
      for(let i=0;i<5;i++){
        const y=i<3?.352:.914,z=i<3?(i-1)*.648:(i-3.5)*.648;
        shape(pipe,0,y,z,3.894,.641,.641,zinc);
        shape(pipe,0,y,z,3.902,.538,.538,tyre);
      }
      for(const s of pair)box(s*1.113,.017,0,.104,1.235,1.956,orange);
      break;
    case 'compactor':
      shape(axle,-.478,.402,0,.802,.802,.901,zinc);
      box(.379,.319,0,.942,.569,.782,gold);
      wheel(.624,.268,0,.528,.916);
      box(.142,.886,0,.499,.261,.656,tyre);
      rod(.202,.854,0,.874,1.216,0,.071,iron);box(.874,1.216,0,.063,.063,.635,iron);
      break;
    case 'wheelbarrow':
      wheel(-.646,.265,0,.512,.118);
      shape(oval,-.076,.581,0,1.231,.619,.793,orange);
      shape(oval,-.076,.738,0,1.059,.344,.653,pine);
      for(const s of pair){
        rod(-.683,.265,.093*s,.949,.73,.328*s,.057,iron);
        box(.298,0,s*.25,.064,.55,.064,zinc);
      }
      break;
    case 'tracks':
      for(const s of pair){
        box(0,.064,s*.461,2.817,.407,.769,tyre);
        for(let i=-5;i<=5;i++)box(i*.25,.469,.461*s,.169,.087,.815,iron);
        for(let i=-2;i<=2;i++)wheel(.469*i,.261,.862*s,.352,.092);
      }
      break;
    case 'antenna':
      can(0,0,0,1.39,.162,iron);can(0,.162,0,.249,.51,zinc);
      shape(oval,0,.738,0,1.834,.364,1.834,cream);
      shape(coil,0,.802,0,1.902,.729,1.902,zinc);
      for(const s of pair)rod(.737*s,.819,0,0,1.342,0,.053,iron);
      can(0,1.287,0,.195,.163,red);
      break;
    case 'battery':
      for(const s of pair)for(const t of pair){
        const x=.47*s,z=.22*t;
        box(x,0,z,.885,.626,.408,blue);
        box(x,.623,z,.898,.086,.425,tyre);
        for(const a of pair)can(x+.31*a,.707,z,.099,.072,a>0?red:zinc);
      }
      break;
    case 'wind':
      can(0,0,0,.738,.161,iron);can(0,.158,0,.084,1.814,zinc);
      for(let i=0;i<3;i++){
        const x=.346*Math.sin(i*2.094),z=.346*Math.cos(i*2.094);
        rod(0,1.932,0,x,1.932,z,.037,zinc);shape(oval,x,1.931,z,.229,.239,.233,orange);
      }
      break;
    case 'diesel':
      legs(2.439,1.232,.284,iron);
      shape(pipe,0,.826,0,2.734,1.235,1.235,olive);
      for(const s of pair)shape(pipe,s*.794,.826,0,.123,1.257,1.257,zinc);
      can(.573,1.439,0,.236,.093,red);
      box(0,.492,.637,.668,.419,.057,gold);
      break;
    case 'beacons':
      for(const s of pair){
        can(.488*s,0,0,.712,.414,iron);can(.488*s,.414,0,.489,.286,orange);
        can(.488*s,.703,0,.536,.071,zinc);flasher(.488*s,.774,0);
      }
      break;
    case 'hoses':
      for(let i=0;i<4;i++)shape(coil,-.459,.123+i*.131,0,.877,.897,.877,red);
      shape(axle,.463,.409,0,.783,.783,.651,teal);
      for(const s of pair)shape(axle,.463,.409,.334*s,.815,.815,.068,zinc);
      shape(axle,.463,.409,0,.198,.198,.858,iron);
      break;
    case 'bits':
      box(0,0,0,1.896,.233,.89,pine);
      for(let i=-3;i<=3;i++){
        const x=i*.242,y=.516+i*.063;
        can(x,.234,0,.195,y,iron);can(x,.229+y,0,.22,.126,gold);
        for(const s of pair)can(x+.057*s,.353+y,0,.069,.057,zinc);
      }
      break;
    case 'jacks':
      for(const s of pair){
        const x=.477*s;
        box(x,0,0,.691,.077,.611,gold);
        can(x,.076,0,.441,.501,iron);can(x,.572,0,.182,.388+s*.152,zinc);
        box(x,.952+s*.152,0,.698,.117,.538,gold);
      }
      break;
    case 'drill':
      legs(2.416,.716,.451);
      shape(pipe,-.583,.69,0,1.281,.584,.612,gold);
      shape(pipe,.704,.69,0,1.486,.174,.175,zinc);
      for(let i=0;i<7;i++)shape(pipe,.141+.184*i,.69,0,.081,.32,.32,iron);
      box(-.967,.941,0,.177,.352,.138,tyre);
      break;
    case 'masks':
      legs(1.886,.774,.672,olive);
      for(const s of pair){
        const x=.416*s;
        shape(oval,x,.839,0,.591,.513,.497,tyre);
        for(const t of pair)shape(oval,x+.119*t,.912,.188,.187,.167,.139,glass);
        shape(axle,x,.777,.278,.211,.211,.24,olive);
      }
      break;
  }
}
