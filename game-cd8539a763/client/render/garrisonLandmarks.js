import {THREE as T,matrixAt} from './surface.js';
import {bronzeHawk} from './hawksgate.js';
import {roadLandmark} from './roadLandmarks.js';

const drum=new T.CylinderGeometry(.5,.5,1,24);
const wheel=new T.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const cone=new T.CylinderGeometry(.06,.5,1,24);
const pillar=new T.CylinderGeometry(.30,.5,1,4).rotateY(Math.PI/4);
const pair=[-1,1],steel='#525957',iron='#282e2d',tyre='#1f2121',rim='#a8a99b',
  brass='#bf9351',linen='#dbd5be',ice='#d1dce5',amber='#ffab36',glass='#263a40';

export function garrisonLandmark(b,m,winter){
  if(m.kind==='bronzeHawk'){bronzeHawk(b,m);return true;}
  if(!['surveyCoach','gateLorry','gateCistern','datumStone','fieldWard'].includes(m.kind))return false;
  const X=m.x+m.w/2,Z=m.y+m.h/2;
  const box=(x,y,z,w,h,d,c,a=0)=>b.box(X+x,y,Z+z,w,h,d,c,a);
  const rod=(x,y,z,u,v,w,t,c)=>b.limb([X+x,y,Z+z],[X+u,v,Z+w],t,c);
  const solid=(shape,x,y,z,w,h,d,c)=>b.add(shape,matrixAt(X+x,y,Z+z,w,h,d),c,.23);

  if(m.kind==='datumStone'){
    // Bronze survey dial set into a cut granite benchmark.
    box(0,0,0,.98,.19,.98,steel);
    box(0,.19,0,.87,.1,.87,'#a19784');
    solid(pillar,0,.65,0,1.04,.75,1.04,'#877b6f');
    solid(drum,0,1.04,0,.74,.084,.74,brass);
    solid(drum,0,1.086,0,.66,.017,.66,'#31544e');
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      box(.276*Math.sin(a),1.095,.276*Math.cos(a),.014,.012,i%4?.05:.099,i%8?brass:linen,a);
    }
    for(const s of pair){
      rod(0,1.12,.26*s,-.064,1.12,0,.031,s>0?rim:'#ec9165');
      rod(0,1.12,.26*s,.064,1.12,0,.031,s>0?rim:'#ec9165');
    }
    solid(drum,0,1.138,0,.087,.045,.087,'#b9fff1');
    return true;
  }
  if(m.kind==='gateCistern'){
    // Bolted water tank above the west gate. Cross-braces and a service ladder
    // leave daylight through the frame at the player's eye height.
    box(0,0,0,1.98,.21,1.98,steel);
    for(const s of pair){
      for(const t of pair){
        box(s*.68,.21,t*.68,.16,2.42,.16,iron);
        box(s*.68,.21,t*.68,.29,.22,.29,rim);
        rod(s*.68,.49,t*.68,-s*.68,2.5,t*.68,.067,steel);
        rod(s*.68,.49,t*.68,s*.68,2.5,-t*.68,.067,steel);
      }
      box(s*.185,.24,.941,.042,3.95,.048,brass);
    }
    for(let i=0;i<14;i++)box(0,.47+.273*i,.94,.42,.039,.061,rim);
    box(0,2.53,0,1.95,.15,1.84,iron);
    solid(drum,0,3.42,0,1.79,1.53,1.79,'#55706c');
    for(let j=0;j<4;j++){
      const y=2.74+j*.45;
      solid(drum,0,y,0,1.84,j===2?.148:.06,1.84,j===2?linen:steel);
      for(let i=0;i<16;i++)box(.918*Math.cos(i*Math.PI/8),y-.02,.918*Math.sin(i*Math.PI/8),.045,.04,.045,rim);
    }
    solid(cone,0,4.39,0,1.94,.45,1.94,winter?ice:'#795141');
    solid(drum,0,4.69,0,.21,.18,.21,iron);
    solid(drum,0,4.84,0,.157,.16,.157,'#ff4925');
    return true;
  }
  if(m.kind==='fieldWard'){
    // The same ambulance chassis as the field service carries folding
    // casualty litters in two brackets and a portable scene-light mast.
    roadLandmark(b,{...m,kind:'ambulance'},winter);
    for(const s of pair){
      for(const u of [-1.67,.11])box(u,1.955,s*.636,.09,.169,.182,iron);
      for(const t of pair)rod(-2.09,2.13,s*.636+t*.076,.52,2.13,s*.636+t*.076,.048,rim);
      box(-.79,2.089,s*.636,2.19,.089,.126,'#827354');
      for(const x of [-1.67,-.83,.11])box(x,2.077,s*.636,.064,.124,.209,iron);
    }
    solid(drum,.482,2.255,0,.091,.63,.091,rim);
    box(.482,2.532,0,.156,.16,.69,iron);
    for(const s of pair)box(.568,2.551,s*.171,.032,.12,.28,'#e0eff6');
    return true;
  }

  // Forward-control municipal chassis. The 5 m dropside has its own axle
  // spacing and cargo bed. No trailer extends beyond the five blocked tiles.
  const coach=m.kind==='surveyCoach',nose=m.w/2-.105,paint=coach?'#9f6331':'#515c49';
  box(0,.358,0,m.w-.24,.296,1.54,iron);
  for(const s of pair){
    box(nose*s,.43,0,.17,.164,1.84,steel);
    for(const x of [nose-.716,-nose+.855]){
      const z=s*.76;
      solid(wheel,x,.389,z,.778,.778,.26,tyre);
      solid(wheel,x,.389,s*.896,.531,.531,.051,iron);
      solid(wheel,x,.389,s*.922,.431,.431,.036,rim);
      solid(wheel,x,.389,s*.943,.235,.235,.052,steel);
      for(let j=0;j<8;j++)solid(wheel,x+.167*Math.cos(j*Math.PI/4),.389+.167*Math.sin(j*Math.PI/4),s*.944,.051,.051,.018,iron);
      box(x,.783,s*.818,.946,.071,.254,steel);
    }
  }
  const rear=coach?-nose:nose-1.52,mid=(rear+nose)/2,length=nose-rear;
  box(mid,.63,0,length,.65,1.7,paint);
  box(mid,1.26,0,length-.096,.815,1.648,glass);
  box(mid,2.048,0,length,.139,1.783,coach?linen:paint);
  if(winter)box(mid,2.184,0,length-.18,.026,1.645,ice);
  for(const s of pair){
    box(mid,1.143,s*.852,length,.084,.045,coach?linen:brass);
    for(let i=0;i<=(coach?8:2);i++){
      const x=rear+.065+i*(length-.13)/(coach?8:2);
      box(x,1.238,s*.819,.071,.846,.079,paint);
      if(i>0)box(x-.353,1.878,s*.83,.647,.036,.018,steel);
    }
    box(nose-.857,.976,.858*s,.209,.046,.032,iron);
    rod(nose-.092,1.62,.784*s,nose-.12,1.82,.942*s,.039,steel);
    box(nose-.122,1.666,.944*s,.083,.243,.083,iron);
    box(nose+.008,.818,.636*s,.074,.187,.31,iron);
    box(nose+.046,.843,.636*s,.031,.133,.245,'#ffe3b2');
    box(nose+.026,1.064,.739*s,.038,.081,.125,amber);
    box(-nose-.039,.662,.693*s,.058,.104,.21,'#b13321');
    rod(nose-.029,1.307,.712*s,nose-.022,1.647,.167*s,.023,iron);
  }
  box(nose-.043,1.27,0,.044,.807,.042,paint);
  box(nose,.713,0,.044,.427,.83,iron);
  for(let j=0;j<6;j++)box(nose+.026,.749+j*.067,0,.021,.021,.803,rim);
  box(nose+.09,.454,0,.015,.119,.422,linen);
  if(coach){
    // Mobile survey office with a triangulation target and roof transit.
    for(const s of pair){
      box(-1.19,2.185,s*.58,.103,.21,.12,steel);
      box(1.19,2.185,s*.58,.103,.21,.12,steel);
      box(0,2.379,s*.58,2.61,.063,.086,rim);
      for(let j=0;j<10;j++)box(-1.56+j*.226,2.443,s*.41,.226,.079,.098,j%2?linen:'#ac4528');
      solid(drum,2.44,2.298,.637*s,.18,.204,.18,amber);
    }
    for(let j=0;j<7;j++)box(-1.24+j*.406,2.343,0,.082,.044,1.31,steel);
    for(const x of [-1.06,-.44])box(x,2.385,0,.092,.068,.95,iron);
    solid(drum,.76,2.439,0,.603,.144,.603,iron);
    solid(drum,.76,2.603,0,.248,.25,.248,brass);
    solid(wheel,.76,2.77,0,.239,.239,.648,linen);
    solid(wheel,.76,2.77,.325,.186,.186,.04,glass);
    for(const s of pair)box(-2.19,2.187,.328*s,.796,.076,.522,steel);
    for(let i=0;i<5;i++)box(-2.451+i*.133,2.263,0,.042,.053,1.057,rim);
  }else{
    const bed=(rear-nose)/2-.033;
    box(bed,.65,0,3.17,.204,1.772,steel);
    for(let i=0;i<3;i++){
      const y=.858+.216*i;
      for(const s of pair)box(bed,y,s*.866,3.14,.187,.071,i===1?'#796443':'#675637');
      box(-nose,y,0,.058,.187,1.736,paint);
    }
    for(const s of pair)for(const x of [-2.34,-1.32,-.27,.768]){
      box(x,.741,s*.911,.076,.798,.053,paint);
      for(let i=0;i<3;i++)box(x,.95+.216*i,s*.945,.03,.031,.018,rim);
    }
    for(let i=0;i<3;i++)for(const s of pair){
      const x=-1.847+i*.982,z=.378*s,h=.652+.116*((i+s+1)%3);
      box(x,.853,z,.904,h,.697,i===1?'#635e49':'#7d795e');
      box(x,.853+h,z,.93,.048,.719,winter?ice:'#999275');
      for(const t of pair)box(x+t*.257,.85,z,.048,h+.066,.735,iron);
    }
    for(const x of [-2.327,-1.298,-.255,.761]){
      for(const s of pair){
        rod(x,1.48,.857*s,x,1.989,.823*s,.047,steel);
        rod(x,1.989,.823*s,x,2.163,.54*s,.047,steel);
      }
      box(x,2.14,0,.047,.047,1.103,steel);
    }
  }
  return true;
}
