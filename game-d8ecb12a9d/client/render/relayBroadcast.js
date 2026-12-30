import {relayFeeds} from './yardAprons.js';
// Summit Relay. A four-storey broadcast hall with its original external
// mast connection. The two rooftop dishes track different azimuths.
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,faces,frost,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {deck,reflector,yagi} from './relayHardware.js';

const oxide='#9d4231',chalk='#c1c0b4',slate='#414d57',cream='#dbd5c0';
function transmissionRoof(a,h){
  const {x,z,model}=a,b=model.bits,H=deck(a,h,-.741,1.326,chalk,'#52606a','#657078',[42,9]);
  for(const s of sides){
    const X=x+s*9.891;
    box(b,X,H-.764,z,7.642,1.009,8.204,slate);
    box(b,X,H+.198,z,7.894,.231,8.423,tin);
    frost(model,X,H+.439,z,7.821,8.354,.196);
    reflector(b,X,H+.422,z,3.58,s<0?-.63:.382,s<0?.563:.737,oxide);
    for(const k of sides){
      const U=X+k*3.613;
      for(let i=-2;i<=2;i++)box(b,U,H+.407,z+i*1.878,.087,.996,.104,oxide);
      box(b,U,H+1.343,z,.133,.11,7.67,cream);
    }
  }
  yagi(b,x+16.145,H-.593,z-6.257);
  // Air handlers connect to a single duct along the north service run.
  box(b,x,H-.991,z-6.777,16.377,.794,.914,iron);
  for(const i of [-1.5,-.5,.5,1.5]){
    const X=x+i*3.863,V=z-6.711;
    box(b,X,H-1.087,V,3.017,1.589,3.527,slate);
    for(let j=0;j<4;j++)box(b,X,H-.231+j*.161,V+1.789,2.743,.077,.141,tin);
    box(b,X,H+.483,V,3.171,.162,3.687,tin);
    can(b,X,H+.837,V,1.956,.424,iron);
    can(b,X,H+1.094,V,2.136,.127,oxide);
    model.vents.push([X,H+1.164,V]);
  }
}
export function relayBroadcast(map,p){
  const a=envelope(p.q),{model,x,z,w}=a,b=model.bits,h=10.687;
  faces(map,p,a,h,chalk,slate,tin,f=>{
    const {level,y,L,front,bays,trim}=f;
    for(const {u,width,door,glass} of bays)if(!door&&!glass&&width>=2){
      const U=u-width/2+.291;
      trim(U,y+.023,.119,.342,2.123,.217,slate);
      if(width>3)trim(u+width/2-.28,y+.077,.105,.192,1.873,.194,cream);
    }
    trim(0,y+2.019,.108,L+.182,.171,.216,oxide);
    if(level!==3)return;
    const count=L>30?11:7;
    for(let j=0;j<count;j++){
      const U=L*((j+.5)/count-.5);
      if(front&&Math.abs(U)<7)continue;
      light(model,f,U,9.202,L/count-.372,.966,4,1,slate,'#54727d');
    }
    trim(0,10.358,.123,L+.193,.141,.279,oxide);
  });
  // The existing three horizontal cables end at the east wall, 2 m south
  // of the centreline. Keep the delivery plate below the second-floor sill.
  box(b,x+w/2+.107,4.549,z+2.59,.411,.543,2.014,slate);
  for(const j of [-1,0,1])box(b,x+w/2+.338,4.606,z+2.59+j*.59,.257,.427,.451,j===-1?oxide:tin);
  // Wall-mounted isolators align with the two below-grade cable ducts.
  for(const {path:[[X,Z]],van} of relayFeeds){
    if(van)continue;
    for(const k of sides){
      box(b,X+k*.132,0,Z,.086,.994,.089,k>0?oxide:iron);
      box(b,X+k*.132,.279,Z,.121,.08,.129,tin);
    }
    box(b,X,.781,Z,.748,.912,.28,slate);
    box(b,X,1.659,Z,.857,.097,.392,tin);
    box(b,X,.83,Z+.144,.62,.711,.071,oxide);
    box(b,X,1.282,Z+.193,.425,.149,.055,cream);
    box(b,X,.992,Z+.208,.083,.263,.079,iron);
  }
  board(a,'SUMMIT   RELAY',9.173,.47,12,1.06,'#812f20');
  transmissionRoof(a,h);
  return model;
}
