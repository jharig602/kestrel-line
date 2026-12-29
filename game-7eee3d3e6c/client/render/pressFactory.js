// Print Works. All four floors have real windows. Only the solid masonry
// between them receives the recessed brick panels and letterpress relief.
import {THREE,matrixAt} from './surface.js';
import {sides,box,envelope,brass,slope} from './blackpineJoinery.js';
import {faces,tin,iron,cream,can,disk,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {depositGrid} from './roofDeposits.js';
const brick='#8e4835',clay='#9f4c34',rust='#733526',slate='#3f4b54',navy='#223343',glass='#576674';
const roll=new THREE.CylinderGeometry(.5,.5,1,18);
function relief(bits,x,z,y){
  // Cast printing rollers and the emerging printed sheet.
  box(bits,x,y+.053,z+.201,3.386,1.932,.283,navy);
  box(bits,x,y+.182,z+.331,3.118,1.682,.142,cream);
  box(bits,x,y+.273,z+.412,2.937,1.516,.119,rust);
  for(const k of sides){
    const u=x+k*.971;
    box(bits,u,y+.44,z+.568,.183,1.156,.246,slate);
    disk(bits,u,y+1.278,z+.741,.364,.177,brass);
    for(const r of [.724,1.284]){
      const a=x+.411*k;
      bits.add(roll,new THREE.Matrix4().makeRotationZ(Math.PI/2)
        .scale(new THREE.Vector3(.365,.825,.365)).setPosition(a,y+r,z+.699),iron);
    }
  }
  slope(bits,x,y+.606,z+.904,1.416,.061,.757,-.599,cream);
  for(let i=0;i<4;i++)slope(bits,x,y+.561-.056*i,z+1.03+.091*i,1.101-i*.074,.032,.035,-.599,navy);
}
function chimney(model,u,v,h){
  const {bits}=model;
  const R=t=>1.398-.69*t;
  for(let j=0;j<35;j++){
    const a=R(j/35),b=R((j+1)/35),y=h+.431*j;
    const shell=new THREE.CylinderGeometry(b,a,.433,20,1,true);
    bits.add(shell,matrixAt(u,y+.215,v,1,1,1),j%5?brick:rust);
    can(bits,u,y,v,a*2+.024,.042,'#b47e5d');
    if(j%4===1)can(bits,u,y+.069,v,a*2+.108,.091,iron);
    if(j>4){
      const t=Math.PI*.363,c=Math.sin(t),s=Math.cos(t);
      const point=k=>[u+(a+.157)*c+k*s,y+.129,v+(a+.157)*s-k*c];
      bits.limb(point(-.251),point(.251),.044,tin);
      if(j%3===0)bits.limb([u+a*c-.086*c,y+.115,v+a*s-.086*s],point(0),.079,iron);
    }
  }
  for(const k of sides){
    const q=Math.PI*.363,c=Math.sin(q),s=Math.cos(q);
    const at=t=>[u+(R(t)+.157)*c+k*.228*s,h+15.085*t,v+(R(t)+.157)*s-k*.228*c];
    bits.limb(at(.138),at(1),.077,tin);
  }
  can(bits,u,h+15.039,v,1.768,.331,clay);
  can(bits,u,h+15.285,v,1.912,.193,cream);
  can(bits,u,h+15.376,v,1.396,.034,iron);
  model.vents.push([u,h+15.441,v]);
  depositGrid(model,4,25,true,(a,b)=>{
    const r=.699+.244*a;
    return {base:[u+r*Math.cos(b*2*Math.PI),h+15.376,v+r*Math.sin(b*2*Math.PI)],depth:.128*(.45+.55*a)};
  });
}
function roofPlant({model,x,z,w,d},h){
  const {bits,panes}=model;
  const span=w/2+.331,run=d/2+.482,band=run*2/3;
  // The original three roof runs are retained, but the middle now has a
  // full-length ventilated monitor over the press aisle.
  for(let j=0;j<3;j++){
    const mid=z+(j-1)*band,peak=h+(j===1?2.312:1.572);
    for(const k of sides){
      const lo=mid+Math.min(0,k*band/2),hi=mid+Math.max(0,k*band/2);
      valleySheet(model,x,span,lo,hi,k>0?peak:h,k>0?h:peak,h,
        j===1?'#495560':'#606f75',brick,navy);
    }
    box(bits,x,peak-.055,mid,span*2+.074,.133,.278,iron);
    if(j===1)continue;
    for(const k of sides){
      const u=x+k*5.688,v=mid+1.482,pitch=-1.572/(band/2);
      const y=peak+pitch*1.482;
      slope(bits,u,y+.057,v,7.932,.118,2.108,pitch,navy);
      slope(panes,u,y+.16,v,7.756,.096,1.878,pitch,glass);
      slope(bits,u,y+.228,v,7.878,.068,.085,pitch,tin);
      for(let i=-4;i<=4;i++)slope(bits,u+i*.967,y+.216,v,.099,.117,2.013,pitch,iron);
      frost(model,u,y+.216,v,7.781,1.911,.109,pitch);
    }
  }
  const top=h+2.271;
  box(bits,x,top-.784,z,19.102,1.891,2.102,navy);
  for(const k of sides){
    const v=z+k*1.107;
    for(let i=0;i<6;i++)slope(bits,x,top+.076+i*.158,v,18.832,.063,.204,-.541*k,tin);
    for(let i=-6;i<=6;i++)box(bits,x+i*1.568,top-.515,v,.092,1.608,.209,rust);
    slope(bits,x,top+1.201,z+k*.671,19.573,.138,1.381,-k*.239,clay);
    frost(model,x,top+1.268,z+k*.671,19.573,1.381,.165,-k*.239);
  }
  box(bits,x,top+1.328,z,19.715,.165,.211,iron);
  chimney(model,x-w*.31,z-d*.24,h);
  gutters({model,x,z},span,run,h,slate);
}
export function pressFactory(map,p){
  const scene=envelope(p.q),{x,z,d,model}=scene,h=9.634;
  const {bits,panes}=model,edge=z+d/2;
  faces(map,p,scene,h,brick,navy,cream,face=>{
    const {L,front,trim,bays,level,y,fill}=face;
    for(const {u,width,glass:window,door} of bays){
      if(door)continue;
      if(window){
        trim(u,y+1.875,.139,1.412,.125,.233,clay);
        trim(u,y+1.95,.177,.202,.128,.183,cream);
        continue;
      }
      for(const k of sides)trim(u+k*(width/2-.177),y+.053,.158,.302,2.149,.251,rust);
      if(width<3)continue;
      if(front&&level===1&&u===1){relief(bits,x+u,edge,y);continue;}
      if(front&&!level&&width===5){
        trim(u,.13,.137,4.317,1.829,.143,navy);
        for(let i=-2;i<=2;i++){
          const v=u+i*.799;
          trim(v,.328,.236,.734,1.426,.117,i%2?cream:'#d8bfa2');
          trim(v,1.467,.303,.646,.214,.051,i%2?rust:slate);
          for(let k=0;k<5;k++)trim(v,.514+k*.179,.296,.582-.04*(k%3),.047,.059,iron);
        }
      }else{
        const span=width-.924;
        trim(u,y+.307,.074,span,1.437,.063,clay);
        if(width>3){
          fill(panes,u,y+.701,.131,span-.34,1.028,.076,glass);
          for(let i=-2;i<=2;i++)trim(u+i*(span-.292)/4,y+.621,.179,.074,1.148,.115,slate);
          trim(u,y+1.214,.165,span-.179,.066,.117,slate);
          trim(u,y+.595,.153,span-.102,.087,.212,cream);
        }
      }
    }
    trim(0,y+2.062,.156,L+.221,.151,.266,iron);
    if(level===3){
      trim(0,h-.647,.141,L+.28,.314,.288,rust);
      trim(0,h-.303,.164,L+.397,.224,.364,cream);
      for(let j=0;j<L;j++)trim(j+.5-L/2,h-.538,.286,.363,.282,.277,clay);
    }
  });
  slope(bits,x+.5,2.231,edge+.582,3.06,.161,1.262,-.163,iron);
  frost(model,x+.5,2.317,edge+.582,3.056,1.258,.122,-.163);
  // Enamel lettering over the top cornice, clear of the working windows
  // and the cast iron roller motif above the entrance.
  for(const u of [-4.62,-2.31,0,2.31,4.62])
    box(bits,x+u,8.984,edge+.31,.129,.494,.39,iron);
  model.sign=['CORDON   PRINT   WORKS',x,8.93,edge+.721,10.94,.664,'#54271d'];
  roofPlant(scene,h);
  return model;
}
