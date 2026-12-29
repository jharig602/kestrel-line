// Work surfaces occupy only the low-cover footprints already on the map.
// Like the other fittings, all pieces join the floor's static props batch.
import { THREE, matrixAt } from './surface.js';
const reel=new THREE.CylinderGeometry(.5,.5,1,10).rotateX(Math.PI/2);
const pot=new THREE.CylinderGeometry(.45,.5,1,9);
const ink='#20292f',tin='#82959b',oak='#85462a',gold='#de9e41',ivory='#ddd4bd',sea='#327876',red='#9c3832';

export function workplace(b,f,map,box,top,k) {
  const {w,h,venue:id}=f;
  const cylinder=(u,y,v,r,t,c,side=false)=>b.add(side?reel:pot,
    matrixAt(f.x+w/2+u,y,f.y+h/2+v,r,side?r:t,side?t:r),c,.13);
  const book=(u,y,v,c)=>box(u,y,v,.32,.073,.42,c,.07);
  if(id==='bank'||id==='customs'||id==='payroll'||id==='registry'||id==='police'){
    // Teller positions with brass speaking grilles and ledger trays.
    top(id==='bank'?sea:oak,.8);
    box(0,0,0,w-.15,.71,.66,'#613e2b');
    box(0,.8,-.32,w-.08,.16,.11,ink);
    for(let j=0;j<w*3;j++){
      const u=(j+.5)/3-w*.5;
      if(Math.abs(u)>.4)box(u,.94,-.32,.038,.46,.04,gold);
    }
    box(0,1.36,-.32,w-.09,.06,.09,gold);
    book(-.43,.81,.09,ivory);book(.47,.81,.04,red);
    return true;
  }
  if(id==='ranger'||id==='dispatch'||id==='assay'||id==='office'||id==='hides'||id==='bridge'||id==='post'){
    if(k%3===1&&id!=='assay')return false;
    top(oak,.73);
    box(0,.73,0,1.53,.021,.77,'#dbcb99');
    for(let i=0;i<4;i++)box(i*.34-.5,.755,.09*Math.sin(i),.26,.015,.28,i%2?'#628877':'#809bbb',i*.14);
    box(-.77,.75,0,.11,.11,.78,ivory);
    box(.64,.76,.19,.45,.04,.05,'#c99732',-.25);
    if(id==='assay')for(let j=0;j<3;j++)cylinder((j-1)*.53,.89,-.12,.28,.24,j%2?ink:gold);
    return true;
  }
  if(id==='mail'||id==='parcels'||id==='luggage'||id==='sorting'||id==='records'||id==='vaulted'){
    if(id==='sorting'&&map==='mill')return false;
    top(tin,.48);
    box(0,.48,0,w-.06,.39,.59,ink);
    for(let i=0;i<w;i++){
      const x=i-w*.5+.5;
      box(x,.85,.01,.89,.1,.81,tin);
      box(x,.96,0,.6,.18+(i%2)*.1,.6,(i+k)%3===1?red:'#b98f5e');
      box(x,1.14+(i%2)*.1,0,.11,.017,.59,ivory);
    }
    return true;
  }
  if(id==='distillery'||id==='parts'||id==='boiler'||id==='pumps'||id==='pump-hall'||id==='compressor'){
    const copper=id==='distillery'||id==='boiler';
    box(0,0,0,w-.08,.2,h-.08,ink);
    for(let i=0;i<w;i++){
      const u=i-w/2+.5;
      cylinder(u,.58,0,.8,.81,copper?'#b86432':sea);
      cylinder(u,.8,0,.82,.07,tin);cylinder(u,1,0,.44,.15,ink);
      box(u,1.06,0,.12,.18,.15,red);
    }
    box(0,1.23,0,w-.85,.08,.13,copper?gold:tin);
    return true;
  }
  if(id==='mill'||id==='print'||id==='workshop'||id==='winch'||id==='batteries'){
    if(id==='print'&&map==='quarry')return false;
    box(0,0,0,w-.05,.36,h-.04,ink);
    for(let i=0;i<w;i++){
      const u=i-w*.5+.5;
      cylinder(u,.68,0,.8,h-.24,id==='mill'&&map==='mill'?ivory:id==='winch'?gold:tin,true);
      cylinder(u,.68,0,.26,h-.1,ink,true);
      box(u,.31,-h*.5+.07,.92,.49,.093,sea);
    }
    box(0,1.02,-h*.34,w-.16,.15,.095,gold);
    return true;
  }
  if(id==='bakehouse'||id==='tavern'||id==='union'||id==='festival'&&k%2===1){
    top('#a86e46',.76);
    box(0,.05,0,w-.24,.6,h-.22,oak);
    for(let j=0;j<w;j++) {
      const u=j-w/2+.5;
      if(id==='bakehouse') {
        box(u,.76,0,.8,.04,.79,ink);
        for(let i=-1;i<=1;i++)box(u+i*.235,.8,0,.19,.125,.67,i===0?'#d9934a':'#f4be76');
      } else {
        cylinder(u,.93,0,.45,.32,tin);cylinder(u,1.1,0,.4,.05,ink);
        cylinder(u+.31,.85,.25,.12,.2,ivory);
      }
    }
    return true;
  }
  if(id==='bazaar'||id==='bondhouse'||id==='stores-south') {
    top(oak,.62);
    for(let i=0;i<w;i++){
      const u=i-w/2+.5;
      box(u,.62,0,.95,.2,.85,'#644432');
      const c=[red,gold,sea,'#77904a'][(i+k)%4];
      for(const s of [-.19,.19])box(u+s,.81,0,.33,.14,.67,c);
    }
    return true;
  }
  if(id==='astronomy'||id==='weather'||id==='array'||id==='radio'||id==='broadcast'&&k%3===0){
    top(tin,.61);
    box(0,.61,0,w-.05,.22,.85,ink);
    for(const v of [-1,1]){
      cylinder(w*.3*v,.87,0,.67,.11,tin);
      cylinder(w*.3*v,.94,0,.47,.07,ink);
      cylinder(w*.3*v,.99,0,.13,.08,ivory);
      for(let i=0;i<3;i++)box(.16*v,.84,(i-1)*.19,.21,.09,.11,i===1?red:'#82cdba');
    }
    return true;
  }
  if(['pine','hare','stag','suite','flats','pension','lobby','lodge'].includes(id)){
    if(k===0&&f.kind==='bunk')return false;
    const fabric={pine:'#385749',hare:'#847557',stag:'#8d3931',suite:'#65394f',flats:'#485875',lobby:'#872e2a'}[id]||'#874c2a';
    box(0,.07,0,w-.04,.35,.88,oak);
    box(0,.39,-.34,w-.09,.56,.25,fabric);
    for(let i=0;i<w;i++)box(i-w/2+.5,.41,.09,.95,.17,.67,fabric);
    for(const sign of [-1,1])box(sign*(w/2-.14),.43,.04,.21,.32,.83,fabric);
    box(.33,.6,-.06,.37,.29,.29,ivory,.07);
    return true;
  }
  if(f.kind==='ward' && (k===2||k===4||id==='rinkaid')){
    box(0,0,0,w-.08,.69,.82,sea);box(0,.67,0,w-.02,.09,.87,ivory);
    box(.45,.76,0,.62,.32,.5,red);
    box(.45,1.09,0,.1,.02,.32,ivory);box(.45,1.09,0,.37,.02,.1,ivory);
    for(const u of [-.72,-.48,-.24])cylinder(u,.9,0,.15,.29,ivory);
    return true;
  }
  return false;
}

// Narrow cover pieces that do not form full furniture islands.
export function counter(b,x,y,place,n) {
  if(!place)return false;
  const {type,tone,trim,id}=place;
  const box=(u,h,v,w,t,d,c)=>b.box(x+.5+u,h,y+.5+v,w,t,d,c,0,.13);
  if(type==='medical'||id==='kitchen'||id==='auction'){
    box(0,0,0,.95,.72,.9,tone);box(0,.72,0,.99,.08,.96,ivory);
    for(let j=-1;j<=1;j++){
      box(.23*j,.8,.04,.18,n>.5?.25:.18,.43,type==='medical'?(j?ivory:red):tin);
      box(.23*j,n>.5?1.05:.98,.04,.09,.04,.15,trim);
    }
    return true;
  }
  if(type==='lab'||type==='works'){
    box(0,0,0,.97,.77,.92,ink);box(0,.68,0,.99,.12,.97,tone);
    for(const u of [-.31,0,.31])box(u,.79,0,.19,.088,.68,type==='lab'?trim:tin);
    return true;
  }
  if(type==='market'||type==='sports'||type==='lodging'){
    box(0,0,0,.94,.74,.86,oak);box(0,.72,0,.99,.13,.93,tone);
    for(let j=0;j<2;j++)box((j-.5)*.54,.85,0,.07,.02,.93,trim);
    return true;
  }
  return false;
}
