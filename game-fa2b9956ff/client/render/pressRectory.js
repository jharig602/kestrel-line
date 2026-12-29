// Old Rectory. Rubble masonry, a pointed hood over the door and two
// stepped sandstone chimney stacks at the ends of the high slate ridge.
import {THREE} from './surface.js';
import {box,envelope,sides,slate,slope} from './blackpineJoinery.js';
import {faces,cream,glass,iron,brick,can,disk,gutters,frost} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
const stone='#a59178',rust='#8c4632',oak='#654534',cap='#464b58',lead='#756b65';
const block=new THREE.BoxGeometry();
function entrance(model,x,z){
  const {bits,panes}=model;
  disk(bits,x,3.364,z+.122,1.258,.196,oak);
  disk(panes,x,3.364,z+.241,1.097,.122,glass);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2,u=x+.215*Math.cos(a),h=3.364+.215*Math.sin(a);
    disk(bits,u,h,z+.302,.459,.086,cream);
    disk(panes,u,h,z+.351,.341,.055,glass);
  }
  disk(bits,x,3.364,z+.409,.222,.081,stone);
  for(const k of sides){
    const u=x+k*1.191;
    box(bits,u,.059,z+.234,.285,2.051,.372,stone);
    box(bits,u,.093,z+.299,.381,.312,.439,cream);
    box(bits,u,1.886,z+.311,.358,.246,.417,cream);
    let last=[u,2.071,z+.319];
    for(let j=1;j<=9;j++){
      const t=j/9,p=[x+k*1.191*(1-t*t),2.071+1.946*t,z+.319];
      bits.limb(last,p,.214,j%2?cream:stone,.217);
      last=p;
    }
    const pitch=.814;
    const mat=new THREE.Matrix4().makeRotationZ(-k*Math.atan(pitch))
      .scale(new THREE.Vector3(1.937,.156,1.482)).setPosition(x+k*.728,3.662,z+.658);
    bits.add(block,mat,cap);
    bits.limb([x+k*1.464,2.991,z+1.412],[x,4.176,z+1.412],.135,oak);
    bits.limb([u,2.083,z+.198],[u,3.134,z+1.139],.133,oak);
  }
  box(bits,x,4.172,z+.669,.193,.177,1.601,lead);
  depositGrid(model,24,11,false,(u,v)=>{
    const a=(2*u-1)*1.442;
    return {base:[x+a,4.328-.814*Math.abs(a),z+v*1.391],depth:.103+.035*Math.sin(5*a+4*v)};
  });
}
function pots(model,u,z,y){
  const {bits}=model;
  box(bits,u,y-1.364,z,1.481,2.961,.773,stone);
  for(let j=0;j<11;j++){
    const h=y-.693+.192*j;
    box(bits,u,h,z,j>8?1.671:1.512,.164,.836,j%3?rust:brick);
    for(const k of sides)box(bits,u+k*.342,h,z+.424,.032,.156,.032,stone);
  }
  box(bits,u,y+1.46,z,1.789,.188,1.015,cream);
  frost(model,u,y+1.64,z,1.789,1.002,.16);
  for(const k of sides){
    const v=u+k*.388;
    can(bits,v,y+1.956,z,.461,.653,brick);
    can(bits,v,y+2.244,z,.559,.139,rust);
    can(bits,v,y+2.314,z,.357,.022,iron);
    model.vents.push([v,y+2.354,z]);
  }
}
export function pressRectory(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene;
  const h=3.617,span=w/2+.372,run=d/2+.413,pitch=.679;
  const {bits,facade}=model;
  faces(map,p,scene,h,stone,oak,cream,({trim,bays,L})=>{
    for(const {u,width,door,glass} of bays){
      if(door)continue;
      if(glass){
        for(let k=-2;k<=2;k++)trim(u+k*.255,1.916,.187,.226,.238-.032*Math.abs(k),.197,k?stone:cream);
        trim(u,.609,.12,width+.364,.123,.357,cream);
      }else for(let j=0;j<7;j++){
        const a=width/(j%2?width+1:width);
        for(let i=0;i<(j%2?width+1:width);i++){
          const v=u-width/2+(i+.5)*a;
          const c=['#b59f82','#a48e75','#b29778','#a18768'][(i+3*j)%4];
          trim(v,.211+j*.244,.093,a-.022,.222,.077,c);
        }
      }
    }
    for(let j=0;j<L;j++)trim(j+.5-L/2,2.213,.077,.952,.921,.095,j%2?'#b29c80':'#bca587');
    trim(0,3.239,.114,L+.122,.294,.242,oak);
    for(const k of sides)for(let j=0;j<9;j++)trim(k*(L/2-.139),.082+j*.354,.125,j%2?.284:.409,.331,.266,cream);
  });
  entrance(model,x+.5,z+d/2);
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:false,tint:new THREE.Color('#54566b').toArray()});
  depositGrid(model,47,45,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run;
    return {base:[x+a,h+pitch*(run-Math.abs(b))-.016,z+b],depth:.201+.04*Math.cos(a*2+b*3)};
  });
  for(const s of sides){
    const edge=x+s*w/2;
    for(const k of sides){
      const start=facade.p.length;
      box(facade,edge,h-.18,z+k*run/2,.138,run*pitch+.185,run,stone);
      for(let i=start;i<facade.p.length;i+=3)if(facade.p[i+1]>h)
        facade.p[i+1]=h+pitch*(run-Math.abs(facade.p[i+2]-z));
      slope(bits,edge+s*.167,h+run*pitch/2-.095,z+k*run/2,.414,.247,run+.067,-k*pitch,cream);
      for(let j=0;j<6;j++){
        const v=z+k*(.302+j*.631);
        box(bits,edge+s*.119,h+(run-.302-j*.631)*pitch-.267,v,.456,.319,.651,stone);
      }
    }
    pots(model,x+s*4.574,z,h+run*pitch);
  }
  box(bits,x,h+run*pitch-.077,z,span*2+.119,.172,.269,lead);
  gutters(scene,span,run,h,cap);
  return model;
}
