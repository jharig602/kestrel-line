import {depositGrid} from './roofDeposits.js';
// Scale, mounting and light response come from the same building cutaway
// as the street. Fixtures never participate in pathfinding or bullet traces.
import {THREE,matrixAt} from './surface.js';
import {box,slope,sides} from './blackpineJoinery.js';
import {shop,turned,iron,oak,cream,brass} from './arcadeJoinery.js';
import {valleySheet} from './valleySheet.js';

const ruby='#90372c',sage='#476655',creamBrick='#c3aa88',black='#282d30',grey='#616d72',tin='#969693';
const loop=new THREE.TorusGeometry(.5,.128,8,22);
function letterCase(a,u,wide){
  const {put}=a,n=Math.round(wide/.333),step=(wide-.101)/n;
  put(u,.222,.186,wide,1.552,.181,iron);
  for(let j=0;j<n;j++)for(let k=0;k<5;k++){
    const x=u+(j-(n-1)/2)*step,y=.259+k*.298;
    const finish=[ruby,'#853329','#ab4937','#8b372e'][(j*3+k)%4];
    put(x,y,.306,step-.017,.283,.055,finish);
    put(x,y+.172,.338,.121,.058,.016,brass);
    put(x,y+.185,.349,.092,.032,.008,cream);
    put(x+.051,y+.073,.343,.028,.029,.023,black);
  }
  put(u,1.767,.211,wide+.082,.071,.421,grey);
}
export function parcelOffice(map,{q}){
  const a=shop(map,q,4.653,'#905544','#732b25',creamBrick,'brick');
  const {model,x,z,w,d,h,put,pane,F,sign}=a,{bits}=model;
  letterCase(a,-6,2.55);letterCase(a,5.365,3.34);
  // Two parcel drawers at the counter with a returned canvas hood.
  put(-2,.264,.174,2.46,1.629,.249,'#5e392a');
  for(const s of sides){
    const u=-2+.591*s;
    pane(u,1.114,.337,1.053,.661,.044);
    put(u,.463,.368,1.034,.481,.153,ruby);
    put(u,.664,.491,.811,.099,.072,black);
    put(u,.733,.51,.898,.064,.127,brass);
    put(u,1.329,.415,1.069,.041,.069,oak);
  }
  put(-2,1,.439,2.544,.088,.525,oak);
  sign('PARCEL OFFICE',2.97,.61,7.78,.726,ruby);
  for(let i=-4;i<=4;i++){
    const u=1.52*i;
    pane(u,3.527,.114,1.384,.586,.066);
    put(u,3.49,.171,.056,.674,.064,creamBrick);
    put(u,3.78,.166,1.399,.045,.066,creamBrick);
  }
  slope(bits,x+.46,2.368,F+.739,4.956,.146,1.462,-.211,'#5d7371');
  // The sloping canvas sheds snow at the drip line. The raised surface
  // starts just beneath the fabric and follows the slope into the wall.
  depositGrid(model,27,10,false,(u,v)=>{
    const X=x+.46+(u-.5)*4.91,V=(v-.5)*1.439;
    return {base:[X,2.427-.211*V,F+.739+V],depth:(.104-.041*v)*(.94+.06*Math.cos(7*X+v))};
  });
  for(const s of sides){
    const cx=x+.46+s*2.241;
    bits.limb([cx,2.356,F+1.377],[cx,2.832,F+.16],.069,iron);
    turned(bits,cx,2.229,F+1.352,.174,.129,brass);
  }
  // A longitudinal raised monitor sheds to both gutters. Narrow glass
  // lights beneath its zinc cap are separated by square cast iron posts.
  const run=d*.5+.247;
  model.steel=true;
  for(const s of sides){
    const edge=z+s*run,base=z+s*1.21;
    if(s<0)valleySheet(model,x,w/2+.271,edge,base,h,h+1.391,h,'#777873','#955646',grey);
    else valleySheet(model,x,w/2+.271,base,edge,h+1.391,h,h,'#87776b','#955646',grey);
    box(bits,x,h+1.249,base,w+.055,.257,.14,iron);
    box(bits,x+s*(w*.5-.023),h+1.275,z,.185,1.097,2.461,ruby);
    for(let i=-6;i<=6;i++){
      box(model.panes,x+i*1.14,h+1.464,base,1.083,.764,.123,'#51717a');
      box(bits,x+.558+i*1.14,h+1.453,base,.063,.849,.192,iron);
    }
    slope(model.skin,x,h+2.459,z+s*.695,w+.604,.122,1.416,-s*.246,grey);
    for(let i=-10;i<=10;i++)slope(bits,x+i*.738,h+2.541,z+s*.695,.057,.081,1.403,-s*.246,tin);
  }
  box(bits,x,h+2.611,z,w+.663,.125,.144,tin);
  depositGrid(model,73,18,false,(u,v)=>{
    const X=x+(u-.5)*(w+.568),V=(v-.5)*2.758;
    const y=h+2.459+.246*(.695-Math.abs(V))+.045;
    return {base:[X,y,z+V],depth:.153+.027*Math.cos(X*5.7+V*1.3)-.018*Math.abs(V)};
  });
  return model;
}

export function motorPool(map,{q}){
  const a=shop(map,q,4.185,'#747f78','#36504a',creamBrick,'ribbed');
  const {model,x,z,h,w,d,F,put,pane,sign}=a,{bits}=model;
  // Ribbed steel doors stay closed on the two solid bays. A distinct
  // human-scale entrance sits between them on the existing walkable tiles.
  for(const [u,L] of [[-2.51,3.69],[4,4.69]]){
    put(u,.018,.169,L,3.383,.195,black);
    for(let i=0;i<13;i++){
      const y=.056+i*.239;
      if(i===7){
        const n=5;
        for(let j=0;j<n;j++)pane(u+(j-2)*(L-.18)/n,y,.285,(L-.18)/n-.069,.2,.068,'#618084');
      }else put(u,y,.28,L-.181,.222,.079,i%4===1?'#627168':'#6c796f');
    }
    for(const s of sides){
      put(u+s*(L*.5-.076),.035,.319,.159,3.31,.181,iron);
      for(let j=0;j<5;j++)put(u+s*(L*.5-.076),.224+j*.617,.43,.159,.232,.043,'#bb9135');
    }
    put(u,3.184,.301,L+.046,.235,.31,'#3f4b48');
    put(u,.646,.382,.368,.069,.092,black);
  }
  for(let j=0;j<3;j++){
    const u=-7.61+.745*j;
    bits.add(loop,matrixAt(x+u,1.202,F+.401,.579,.579,1.134),black);
    put(u,1.151,.279,.068,.087,.329,tin);
    put(u,1.123,.472,.14,.161,.058,grey);
  }
  sign('MOTOR POOL',2.613,.581,2.21,.534,sage);
  // A shallow barrel roof, transverse seam straps and an exhaust bank.
  const radius=6.82,span=d/2+.263,limit=Math.asin(span/radius),center=h-Math.sqrt(radius**2-span**2);
  const point=t=>[center+radius*Math.cos(t),z+radius*Math.sin(t)];
  model.steel=true;
  for(let i=-8;i<8;i++){
    const [y0,z0]=point(limit*i/8),[y1,z1]=point(limit*(i+1)/8);
    const pitch=(y1-y0)/(z1-z0),mid=(y0+y1)/2,v=(z0+z1)/2;
    slope(model.skin,x,mid,v,w+.523,.115,z1-z0+.019,pitch,i%4?'#60716e':'#526961');
    for(let j=-5;j<=5;j++)slope(bits,x+j*1.66,mid+.082,v,.065,.098,z1-z0+.031,pitch,tin);
    for(const s of sides){
      const cx=x+s*(w/2-.031);
      box(model.facade,cx,h-.07,v,.17,mid-h+.137,z1-z0+.012,sage);
      slope(bits,cx,h+(mid-h)-.05,v,.537,.297,z1-z0+.025,pitch,iron);
    }
  }
  depositGrid(model,57,31,false,(u,v)=>{
    const theta=limit*(v*2-1),[y,T]=point(theta);
    return {base:[x+(u-.5)*(w+.516),y+.013,T],depth:.093+.135*Math.cos(theta*1.85)+.017*Math.sin(28*u+14*v)};
  });
  for(const j of [-1,0,1]){
    const u=x+5.73+j*1.18,y=center+radius;
    turned(bits,u,y-.143,z,.739,.215,iron);
    turned(bits,u,y+.059,z,.502,.451,tin);
    turned(bits,u,y+.499,z,.609,.111,black);
    turned(bits,u,y+.604,z,.782,.14,grey);
    model.vents.push([u,y+.74,z]);
  }
  return model;
}
