import { THREE,matrixAt } from './surface.js';

const dial=new THREE.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2);
const coal='#151d21',rim='#566365',casework='#677456',brass='#e8ae50',ivory='#dcd9bd';
// A separate wall-mounted two-way set with a handset and coiled lead.
// Local +Z points into the room. Keep the walking cell and doorway clear.
export function dispatchRadio(b,r){
  const X=r.at.x,Z=r.at.y-.5;
  const point=(x,y,z)=>[X+x,y,Z+z];
  const box=(x,y,z,w,h,d,c)=>{
    const start=b.uv.length;
    b.box(...point(x,y,z),w,h,d,c,0,.2);
    b.finish(start,42);
  };
  const line=(u,v,w,c)=>b.limb(point(...u),point(...v),w,c);
  const knob=(x,y,z,d,c)=>b.add(dial,matrixAt(...point(x,y,z),d,d,.047),c,.17);
  box(0,.79,.024,.93,.8,.09,coal);
  box(.057,.85,.126,.729,.69,.212,casework);
  box(.057,.896,.233,.666,.592,.025,coal);
  box(.057,1.516,.126,.777,.037,.251,brass);
  // Ribbed loudspeaker, illuminated frequency scale, selectors and PTT.
  for(let i=0;i<6;i++)box(-.126,1.189+i*.046,.248,.216,.021,.025,rim);
  box(.192,1.245,.25,.324,.192,.024,'#34504c');
  box(.192,1.272,.265,.281,.139,.013,new THREE.Color(.23,1.8,1.42));
  for(let i=0;i<8;i++)box(.078+i*.032,1.272,.276,.009,i%2?.035:.058,.009,coal);
  box(.238,1.267,.282,.018,.146,.009,'#be3922');
  for(const x of [-.14,.258]){
    knob(x,1.033,.257,.172,rim);knob(x,1.033,.288,.133,coal);
    box(x,1.041,.315,.024,.048,.01,ivory);
  }
  for(const x of [.016,.091])knob(x,1.041,.257,.052,x<.05?'#fd622c':ivory);
  // Rubberised receiver with oversized end caps and a curled hanging cord.
  box(-.361,.977,.164,.108,.442,.131,coal);
  for(const y of [.885,1.322]){
    box(-.361,y,.136,.192,.151,.219,rim);
    box(-.361,y+.014,.23,.166,.136,.078,coal);
  }
  box(-.417,1.114,.186,.037,.128,.095,'#dc672b');
  let p=[-.37,.9,.18];
  for(let j=1;j<=34;j++){
    const t=j/34,q=[-.37+.344*t+.02*Math.sin(2.6*j),.9-.332*Math.sin(Math.PI*t),.18+.02*Math.cos(2.6*j)];
    line(p,q,.024,coal);p=q;
  }
  box(.312,1.55,.119,.083,.126,.083,coal);
  line([.312,1.64,.119],[.371,2.182,.119],.03,rim);
  box(.371,2.15,.119,.048,.072,.048,brass);
  for(let i=0;i<5;i++)box(-.167+.064*i,1.547,.113,.036,.022,.148,coal);
}
