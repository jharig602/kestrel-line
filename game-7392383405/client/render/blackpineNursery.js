// Tree Nursery. A deep ridge ventilates six banks of glazed propagation
// lights. The frame is independent of the breakable windows at street level.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,box,wall,openings,slope,envelope,slate,eaveIce} from './blackpineJoinery.js';

const enamel='#327865',pine='#20483f',sash='#cfd8c5',copper='#9f6541';
const glass='#577585',slat=['#527363','#506953','#476856','#4e6e5a'];
const pipe=new THREE.CylinderGeometry(.5,.5,1,12);

function hatch({trim,beam},u,width){
  for(const k of sides){
    const a=u+k*(width/2+.089);
    trim(a,.015,.118,.164,2.159,.192,enamel);
    trim(a,.033,.196,.092,1.995,.086,sash);
    trim(a,.011,.143,.173,.338,.219,iron);
    beam([a,1.564,.171],[a,2.076,.758],.082,enamel);
    trim(a,1.994,.489,.101,.127,.83,enamel);
  }
  trim(u,1.906,.112,width+.397,.137,.197,sash);
  trim(u,2.064,.512,width+.606,.094,.994,pine);
  trim(u,2.037,1.009,width+.722,.145,.102,copper);
  for(let j=-3;j<=3;j++)trim(u+j*.393,2.127,.505,.048,.067,.993,zinc);
}

function nurseryWalls(map,q,{model,x,z,w,d},eave){
  const {facade,bits,panes}=model;
  for(const side of sides)for(const turn of [false,true]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {fill,trim}=f,length=turn?d:w;
    for(const {u,width,door,glass:window} of openings(map,q,turn,side)){
      if(door)hatch(f,u,width);
      else{
        fill(facade,u,.006,.021,width,.354,.192,'#95927f');
        trim(u,.335,.106,width,.074,.117,copper);
      }
      if(window){
        trim(u,.372,.065,width,.368,.118,pine);
        for(const k of sides)trim(u+k*(width/2+.047),.726,.118,.093,1.237,.144,sash);
        trim(u,.675,.092,width+.351,.129,.261,enamel);
        trim(u,.773,.197,width+.414,.034,.232,zinc);
        trim(u,1.923,.109,width+.314,.132,.243,sash);
      }
      const base=door||window?1.923:.396;
      fill(facade,u,base,.014,width,2.219-base,.142,slat[width%4]);
      for(let j=0;j<width*3;j++)trim(u-width/2+j/3+.081,base,.088,.049,2.219-base,.068,enamel);
    }
    trim(0,2.142,.017,length+.175,.145,.264,pine);
    // Continuous high-level sashes, with an independent opening rail.
    for(let i=0;i<length;i++){
      const u=i-length/2+.5;
      fill(panes,u,2.274,.053,1,.798,.058,glass);
      trim(u-.5,2.229,.094,.084,.886,.106,sash);
      trim(u,2.259,.091,.044,.837,.082,enamel);
    }
    trim(length/2,2.229,.094,.084,.886,.106,sash);
    trim(0,2.733,.103,length,.044,.077,sash);
    trim(0,3.041,.046,length+.252,eave-3.016,.197,enamel);
    for(const k of sides){
      trim(k*(length/2-.063),0,.079,.174,eave,.194,pine);
      trim(k*(length/2-.042),.363,.162,.064,eave-.453,.051,sash);
    }
    if(!turn)for(const k of sides){
      const a=k*(length/2-.439);
      bits.add(pipe,matrixAt(...f.point(a,(eave-.134)/2,.222),.133,eave-.291,.133),copper);
      f.beam([a,eave-.255,.222],[a,eave-.063,.516],.132,copper);
      for(const y of [.366,1.765,2.251])trim(a,y,.196,.168,.056,.232,iron);
    }
  }
  model.sign=['TREE    NURSERY',x+1,2.319,z+d/2+.347,3.64,.563,'#1d5548'];
}

function gable(model,x,z,side,eave,run,pitch){
  const {fill,trim,beam}=wall(model,true,side,x,z);
  const peak=eave+run*pitch;
  // Fit the glazing in tapered strips under the rake. Mullion heights
  // follow the roof plane, so the apex and both heels remain closed.
  for(let j=-10;j<10;j++){
    const centre=(j+.5)*.568;
    const height=(run-Math.abs(centre)-.284)*pitch-.033;
    fill(model.panes,centre,eave,.015,.569,height,.081,glass);
    trim(j*.568,eave,.089,.07,(run-Math.abs(j*.568))*pitch-.036,.121,sash);
    trim(centre,eave,.089,.047,height+.106,.079,enamel);
  }
  trim(0,eave-.093,.068,run*2-.099,.172,.245,pine);
  for(let j=1;j<=4;j++){
    const h=.469*j;
    trim(0,eave+h,.105,2*(run-h/pitch),.052,.079,sash);
  }
  for(const k of sides){
    beam([0,peak-.117,.051],[k*run,eave-.117,.051],.251,enamel);
    beam([0,peak-.049,.514],[k*run,eave-.049,.514],.165,pine);
    beam([0,peak+.043,.559],[k*run,eave+.043,.559],.068,sash);
  }
  // Slatted fan outlet and rain brow over the door.
  trim(0,eave+.344,.157,1.748,1.374,.157,pine);
  for(let i=0;i<9;i++)trim(0,eave+.425+i*.141,.251,1.594,.077,.137,sash);
  trim(0,eave+1.707,.206,1.933,.069,.374,copper);
}

function roofLight(model,x,z,y,side,pitch,patches){
  const {bits,panes}=model,rate=-side*pitch;
  const width=5.876,length=3.993;
  const panel=(b,u,v,up,w,t,d,c)=>slope(b,x+u,y+rate*v+up,z+v,w,t,d,rate,c);
  panel(bits,0,0,.098,width+.217,.168,length+.186,enamel);
  const n=7,step=width/n;
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*step;
    panel(panes,u,0,.218,step-.033,.053,length,glass);
    panel(bits,u-step/2,0,.259,.066,.132,length+.179,sash);
    // Frost slides off these smooth lights before it leaves the slates.
    // Add separate bands from the retaining rail upwards. They share
    // the physical ice draw range and never enter the dry index buffer.
    const local=.124*Math.sin(x+z+i*8.47)**2;
    for(let j=0;j<7;j++){
      const band=length/7,v=side*(length/2-(j+.5)*band);
      const start=bits.i.length;
      panel(bits,u,v,.267,step-.056,.043,band+.001,'#bdc9cf');
      patches.push({threshold:.261+local+.096*j,indices:bits.i.splice(start)});
    }
  }
  panel(bits,width/2,0,.259,.066,.132,length+.179,sash);
  for(const s of sides){
    panel(bits,s*(width/2+.077),0,.212,.106,.193,length+.222,pine);
    panel(bits,0,s*length/2,.247,width+.323,.165,.156,enamel);
    for(let i=-2;i<=2;i++)panel(bits,i*1.385,s*length/2,.338,.123,.032,.187,copper);
  }
  for(const v of [-.992,0,.992])panel(bits,0,v,.285,width,.071,.062,sash);
}

export function blackpineNursery(map,{q}){
  const scene=envelope(q),{model,x,z,w,d}=scene,{bits,skin}=model;
  const span=w/2+.514,run=d/2+.492,eave=3.231,pitch=.411;
  nurseryWalls(map,q,scene,eave);
  slate(skin,{x,z,span,run,eave,pitch,tint:[.996,1,.876]});
  eaveIce(bits,x,z,span,run+.072,eave-.088);
  let offset=0;
  const patches=bits.iceRanges.map(({threshold,end})=>{
    const indices=bits.frozen.slice(offset,end);offset=end;
    return {threshold,indices};
  });
  for(const side of sides){
    gable(model,x+side*w/2,z,side,eave,run,pitch);
    const edge=z+side*run;
    box(bits,x,eave-.128,edge-side*.267,span*2,.127,.575,pine);
    box(bits,x,eave-.096,edge+side*.026,span*2,.143,.162,copper);
    for(let j=-9;j<=9;j++)box(bits,x+j*1.236,eave-.133,edge+.084*side,.069,.212,.146,zinc);
    for(const j of [-1,0,1])
      roofLight(model,x+j*7.143,z+side*2.924,eave+(run-2.924)*pitch,side,pitch,patches);
    slope(bits,x,eave+run*pitch+.043,z+side*.214,span*2,.141,.481,-side*pitch,pine);
    box(bits,x,eave+run*pitch+.103,z+side*.144,span*2,.079,.311,zinc);
  }
  bits.frozen=[];
  bits.iceRanges=patches.sort((a,b)=>a.threshold-b.threshold).map(({threshold,indices})=>{
    bits.frozen.push(...indices);
    return {threshold,end:bits.frozen.length};
  });
  return model;
}
