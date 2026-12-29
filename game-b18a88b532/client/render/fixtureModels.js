// All housings batch into the floor's regular shadow pass. Only glass
// goes to the optional insert builder. No baked shadows or point lights.
import {THREE as T,matrixAt} from './surface.js';

const gun='#293235',iron='#424e52',steel='#819094',bronze='#946833',brass='#c7a871';
const cream='#d4d1b7',pine='#1e413b',red='#9b3c23',amber='#d79131',sides=[-1,1];
const post=new T.CylinderGeometry(.5,.5,1,8);
const tapered=new T.CylinderGeometry(.315,.5,1,8);
const lid=new T.CylinderGeometry(.125,.5,1,6);
const diffuser=new T.CylinderGeometry(.475,.406,1,6);
const hood=new T.CylinderGeometry(.239,.5,1,12);

export function buildFixture(b,l,lenses=b){
  // The gantry, lintel and span assemblies retain their own lamps.
  if(l.fixture==='existing')return;
  const {x,y,up:h,dx,dy,fixture}=l;
  const angle=Math.atan2(dx,dy),glass=new T.Color().setRGB(...l.colour);
  const point=(a,v,d)=>[x+dy*a+dx*d,h+v,y-dx*a+dy*d];
  const put=(a,v,d,w,t,r,c,target=b)=>target.box(...point(a,v-t*.5,d),w,t,r,c,angle,0);
  const lens=(a,v,d,w,t,r)=>put(a,v,d,w,t,r,glass,lenses);
  const pipe=(g,v,d,w,t,c,target=b)=>target.add(g,matrixAt(...point(0,v,d),w,t,w,angle),c);
  const beam=(a,c,w,paint)=>b.limb(point(...a),point(...c),w,paint);
  if(fixture==='pipe-lens'){
    // A 4 mm emitting face on the existing gallery pipe bracket.
    lens(0,0,0,.567,.116,.004);
    return;
  }
  if(fixture==='mooring'){
    pipe(post,-.182,0,.194,.259,gun);
    pipe(post,-.108,0,.238,.042,bronze);
    pipe(diffuser,0,0,.169,.183,glass,lenses);
    pipe(post,.109,0,.235,.054,gun);
    for(const s of sides)for(const t of sides)put(s*.068,0,t*.069,.024,.19,.026,steel);
    return;
  }
  if(l.kind==='street'){
    const reach=Math.hypot(x-l.baseX,y-l.baseY);
    const classic=fixture==='coach',forest=fixture==='shepherd',colour=classic?pine:forest?bronze:iron;
    pipe(post,.089-h,-reach,.395,.212,'#898478');
    pipe(post,.243-h,-reach,.304,.099,gun);
    const shaft=h-(classic?.576:forest?.192:.34);
    pipe(tapered,.272-h+shaft/2,-reach,forest?.206:.181,shaft,colour);
    pipe(post,.464-h,-reach,.239,.396,colour);
    for(const v of [.321,.641])pipe(post,v-h,-reach,.256,.039,steel);
    if(classic){
      pipe(post,-.293,0,.169,.16,pine);
      pipe(lid,-.206,0,.351,.107,bronze);
      pipe(diffuser,0,0,.377,.346,glass,lenses);
      for(const s of sides)for(const t of sides)
        beam([s*.087,-.166,t*.106],[s*.148,.17,t*.137],.027,pine);
      pipe(post,.167,0,.454,.052,bronze);
      pipe(lid,.271,0,.51,.166,pine);
      pipe(post,.386,0,.062,.102,brass);
    }else if(forest){
      // The neck hooks over a spun enamel shade.
      pipe(post,.105,-reach,.147,.185,iron);
      const elbow=t=>[0,.194+.222*Math.sin(Math.PI*t),-reach*(1-t)];
      for(let i=0;i<6;i++)beam(elbow(i/6),elbow((i+1)/6),.055,iron);
      pipe(hood,.139,0,.551,.17,pine);
      pipe(post,.056,0,.564,.028,cream);
      pipe(diffuser,-.005,0,.247,.144,glass,lenses);
    }else{
      const industrial=fixture==='flood';
      for(const v of [-.211,-.572])pipe(post,v,-reach,.181,.095,steel);
      beam([0,-.109,-reach],[0,.119,-reach*.48],.083,steel);
      beam([0,.119,-reach*.49],[0,.119,0],.078,steel);
      beam([0,-.561,-reach],[0,.11,-reach*.36],.051,iron);
      put(0,-.924,-reach+.066,.18,.31,.097,iron);
      put(0,-.922,-reach+.12,.116,.161,.021,amber);
      if(industrial){
        put(0,.129,0,1.145,.087,.135,gun);
        for(const s of sides){
          const u=s*.31;
          put(u,.081,0,.559,.133,.466,steel);
          put(u,.041,.04,.541,.084,.441,gun);
          lens(u,-.011,.05,.464,.039,.35);
          for(const t of [-1,0,1])put(u+t*.128,.16,0,.031,.064,.361,iron);
        }
      }else{
        put(0,.1,-.093,.386,.142,.817,iron);
        put(0,.067,.084,.342,.115,.681,steel);
        put(0,.021,.04,.393,.047,.606,gun);
        lens(0,-.014,.04,.31,.061,.512);
        for(const s of sides)put(s*.079,.182,-.156,.033,.038,.399,steel);
      }
    }
    return;
  }

  const reach=l.kind==='porch'||fixture==='pack'?.393:.181;
  const bracket=(w,t,depth,c)=>put(0,0,(depth-reach)/2,w,t,depth+reach+.021,c);
  if(fixture==='lantern'){
    bracket(.118,.352,-.207,iron);
    beam([0,.141,-.271],[0,.205,0],.044,bronze);
    pipe(lid,.171,0,.389,.108,pine);
    pipe(post,.118,0,.336,.023,brass);
    pipe(diffuser,0,0,.233,.219,glass,lenses);
    pipe(post,-.137,0,.272,.058,pine);
    for(const s of sides)put(s*.108,0,.057,.024,.223,.024,bronze);
  }else if(fixture==='pack'){
    bracket(.142,.218,-.084,iron);
    put(0,.044,-.07,.482,.233,.191,gun);
    put(0,.142,-.029,.532,.055,.281,steel);
    lens(0,-.015,.031,.435,.158,.091);
    put(0,-.111,.017,.476,.046,.173,iron);
    for(const s of sides)put(s*.167,-.013,.086,.018,.183,.027,iron);
  }else if(fixture==='cage'){
    bracket(.345,.202,-.053,iron);
    put(0,0,-.051,.496,.237,.072,gun);
    lens(0,0,.002,.423,.163,.081);
    for(const i of [-2,-1,0,1,2])put(i*.098,0,.056,.014,.184,.015,steel);
    for(const s of sides)put(0,s*.099,.018,.457,.026,.121,iron);
    put(-.216,0,.018,.028,.148,.091,red);
  }else if(fixture==='strip'){
    bracket(.696,.126,-.049,steel);
    put(0,.067,-.011,.824,.052,.186,cream);
    for(const k of sides){
      lens(0,k*.028,.013,.742,.038,.064);
      put(.39*k,0,0,.043,.141,.123,gun);
    }
  }else if(fixture==='shade'){
    bracket(.081,.117,-.038,bronze);
    pipe(hood,.056,0,.274,.138,bronze);
    pipe(post,-.018,0,.288,.028,brass);
    pipe(diffuser,-.061,0,.131,.086,glass,lenses);
  }else{
    bracket(.138,.281,-.039,bronze);
    put(0,0,-.035,.246,.264,.076,iron);
    lens(0,0,.011,.195,.227,.104);
    for(const s of sides)put(0,s*.119,.018,.221,.033,.126,brass);
  }
}
