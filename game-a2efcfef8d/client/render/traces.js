// Surface wear, baked into each floor's existing paint layer.
// All coordinates are in metres. No new textures or scene nodes at runtime.
import { MAT } from '../../shared/sim/materials.js';
import { makeRng } from '../../shared/core/rng.js';

export function traces(g,map,z,P,wall,at) {
  const f=map.floors[z], r=makeRng(f.w*13+z*33+75).next;
  g.save();g.scale(P,P);
  function debris(x,y,n,R,indoor=false) {
    for(let i=0;i<n;i++){
      const a=r()*6.283, d=(.34+r()*.74)*R;
      const u=x+d*Math.cos(a), v=y+d*Math.sin(a), w=.035+r()*.11;
      g.fillStyle=indoor ? ['#f1e3beaa','#b6ae9588','#36342b99'][i%3] :
        ['#ac653fb0','#d6bf869d','#343c3899','#817863ac'][i%4];
      g.fillRect(u,v,w,w*.74);
    }
  }
  for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){
    const m=wall(x,y), X=x+.5,Y=y+.5;
    if(m===MAT.TREE) {
      debris(X,Y,19,1.21);
    } else if(m===MAT.LOW || m===MAT.TALL || m===MAT.SNOWBANK){
      if(r()<.52)debris(X,Y,8,.88,['tile','wood'].includes(at(x,y)));
    }
    if(m!==MAT.OPEN || at(x,y)!=='road' || r()>.045)continue;
    // Sealed cracks and chips on the broken road.
    let u=X,v=Y;
    const a=r()*6.28;
    g.beginPath();g.moveTo(u,v);
    for(let j=0;j<10;j++) {
      const b=a+(r()-.5)*2.48;
      u+=Math.cos(b)*.22;v+=Math.sin(b)*.22;
      if(at(Math.floor(u),Math.floor(v))!=='road') break;
      g.lineTo(u,v);
      if(j===3){g.lineTo(u+Math.cos(a+1)*.38,v+Math.sin(a+1)*.38);g.moveTo(u,v)}
    }
    g.lineWidth=.093;g.strokeStyle='#baaa8745';g.stroke();
    g.lineWidth=.049;g.strokeStyle='#151a1cd1';g.stroke();
    debris(X,Y,6,.65);
  }
  for(const q of map.marks)if((q.z||0)===z){
    if(['bus','lorry','ambulance','tram','coach','loco','groomer','skidder','dumper'].includes(q.kind)){
      // Spilled cargo tags, windshield fragments and a scorched apron.
      for(let i=0;i<27;i++){
        const x=q.x+r()*q.w,y=q.y+q.h+(r()-.24)*1.24;
        if(wall(Math.floor(x),Math.floor(y)))continue;
        g.save();g.translate(x,y);g.rotate(r()*5);
        g.fillStyle=i%7===0?'#cbbda0ba':i%3?'#94ced68e':'#27201bdd';
        g.fillRect(0,0,.07+r()*.15,.055+r()*.08);g.restore();
      }
    }
  }
  g.restore();
}
