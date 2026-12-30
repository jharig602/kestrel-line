// Left luggage on the passenger platform. Keyed metal lockers and a
// barrel vault with a daylight strip running the full length of the room.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {sideIce} from './harborEaves.js';
import {faces,disk,iron,cream,tin,sunshade} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {depositGrid} from './roofDeposits.js';

const slate='#394750',caseGreen='#426457',putty='#bbad92',ochre='#ba8e4b';
function lockers({x,z,d,model},{trim},u,n){
  for(let j=0;j<n;j++)for(let k=0;k<2;k++){
    const X=u+(j-(n-1)/2)*.777,Y=.172+k*.84;
    trim(X,Y,.158,.768,.839,.203,iron);
    trim(X,Y+.048,.267,.681,.733,.067,(j+k)%3?caseGreen:'#506c61');
    trim(X-.077,Y+.438,.304,.356,.154,.031,ochre);
    trim(X-.077,Y+.461,.327,.301,.104,.021,cream);
    for(let i=0;i<3;i++)trim(X-.05,Y+.138+.066*i,.313,.423,.027,.053,iron);
    disk(model.bits,x+X+.226,Y+.388,z+d/2+.328,.101,.052,tin);
    trim(X+.224,Y+.371,.358,.021,.046,.018,iron);
  }
}
function vault({x,z,w,d,model},h){
  const {skin,bits,facade,panes}=model,A=w/2+.338,D=d+.766;
  model.steel=true;
  const y=t=>h+.112+2.242*(1-(t/A)**2);
  const unit=new THREE.BoxGeometry();
  for(let i=0;i<24;i++){
    const a=A*(i/12-1),b=A*((i+1)/12-1),mid=(a+b)/2;
    const low=y(a),high=y(b),Y=(low+high)/2,l=Math.hypot(b-a,high-low);
    const strip=i>=9&&i<15;
    const panel=(builder,dy,v,span,t,depth,c)=>builder.add(unit,
      new THREE.Matrix4().makeRotationZ(Math.atan2(high-low,b-a))
        .scale(new THREE.Vector3(span,t,depth)).setPosition(x+mid,Y+dy,v),c);
    panel(skin,0,z,l+.012,.117,D,strip?slate:'#757f79');
    if(strip)for(let j=-3;j<=3;j++){
      const Z=z+j*1.887;
      panel(panes,.134,Z,l-.026,.087,1.763,'#587782');
      panel(bits,.117,Z+.915,l+.018,.153,.098,slate);
    }
    for(const s of sides){
      const Z=z+s*(d/2+.071),start=facade.p.length;
      box(facade,x+mid,h-.18,Z,b-a,Y-h+.18,.147,putty);
      for(let k=start;k<facade.p.length;k+=3)
        if(facade.p[k+1]>h)facade.p[k+1]=y(facade.p[k]-x)-.048;
      const V=z+s*(D/2-.046);
      bits.limb([x+a,low,V],[x+b,high,V],.215,caseGreen);
    }
    if(i%2===0)box(bits,x+a,low+.019,z,.061,strip?.182:.092,D-.051,tin);
  }
  for(const s of sides)box(bits,x+s*A,h-.034,z,.251,.283,D+.041,slate);
  depositGrid(model,72,48,false,(u,v)=>{
    const U=A*(u*2-1),strip=Math.abs(U)<A*.25;
    return {base:[x+U,y(U)+(strip?.129:.037),z+D*(v-.5)],depth:.163+.05*Math.sin(7*u+13*v)**2};
  });
  sideIce(bits,x,z,A,D/2,h+.022);
}
export function harborLuggage(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,h=3.571,F=z+d/2;
  faces(map,p,a,h,'#b3997b',caseGreen,slate,f=>{
    const {trim,front,L}=f;
    trim(0,1.999,.107,L,.167,.23,caseGreen);
    trim(0,3.272,.169,L+.089,.134,.236,ochre);
    if(front){
      lockers(a,f,-4,3);
      lockers(a,f,2.5,2);
    }else for(let k=0;k<4;k++)light(model,f,(k-1.5)*L/4,2.413,L/4-.334,.683,3,1,caseGreen,'#576366');
  });
  board(a,'LEFT LUGGAGE',2.611,.437,6.739,.657,caseGreen);
  sunshade(model,x+.5,F,2.289,8.452,1.224,slate,ochre);
  vault(a,h);
  return model;
}
