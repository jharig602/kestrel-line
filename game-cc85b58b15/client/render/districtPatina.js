import {clipRoads,roadLayout} from './roadLayout.js';
// Baked once with the existing floor. Follow actual door cuts, long road
// segments and room edges, including the upper and below-ground floors.
const trim={
  garrison:'#8e3b46',
  checkpoint:'#d49949',freight:'#ffb634',mill:'#c25a31',blackpine:'#588876',
  quarry:'#e4a53d',resort:'#b53c38',relay:'#d85335',tunnels:'#37a7ac'
};
export function districtPatina(g,map,z,P,random){
  if(!map.land)return;
  const color=trim[map.id],snow=map.id==='relay'||map.id==='resort';
  const industrial=['freight','quarry','tunnels','relay'].includes(map.id);
  g.save();g.scale(P,P);g.setLineDash([]);
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function ring(x,y,r,w,c){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  // Scuffed skirting and a fine inlaid border in finished rooms.
  for(const q of map.zones){
    if((q.z||0)!==z||q.openAir)continue;
    const w=q.x1-q.x0-1,h=q.y1-q.y0-1;
    if(w<4||h<4)continue;
    g.save();g.translate(q.x0+1,q.y0+1);
    for(let i=0;i<3;i++){
      const d=.08+i*.18;g.strokeStyle=['#0d11143d','#23191120','#1d1a180e'][i];
      g.lineWidth=.2;g.strokeRect(d,d,w-2*d,h-2*d);
    }
    if(!industrial&&['wood','tile','carpet'].includes(q.surface)){
      g.strokeStyle='#d0a3636b';g.lineWidth=.065;g.strokeRect(.39,.39,w-.78,h-.78);
      for(const x of [.55,w-.55])for(const y of [.55,h-.55])ring(x,y,.19,.077,'#dcb2718a');
    }
    g.restore();
  }
  if(z){g.restore();return}
  g.save();clipRoads(g,map);
  for(const {points,r,kind} of roadLayout(map)){
    const gallery=kind==='gallery';
    if(!gallery&&!['road','trail','rail'].includes(kind))continue;
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[u,v]=points[j],len=Math.hypot(u-x,v-y);
      if(len<8)continue;
      g.save();g.translate(x+.5,y+.5);g.rotate(Math.atan2(v-y,u-x));
      // Short plate joins and fasteners on the rails, concrete joints
      // in the galleries, gravel seams and rain cuts along the verges.
      // A pair of broken wheel paths leads to a slotted drain near the
      // shoulder. Vary the patch length without advancing the scenery RNG.
      if(kind==='road'&&len>14&&r>=2){
        const verge=r-.34,side=Math.sin(x*17+y*31)>.0?1:-1;
        const lane=side*r*.51;
        for(const wheel of [-.64,.64]){
          const track=lane+wheel;
          g.strokeStyle='#151a2021';g.lineWidth=.24;
          g.beginPath();g.moveTo(3,track);
          g.quadraticCurveTo(len*.53,track+.17*side,len-3,track-.04*side);
          g.stroke();
        }
        const k=len*(.46+.14*Math.sin(x+y));
        const strip=side*verge;
        for(let i=-2;i<=2;i++){
          const size=1.03+.32*Math.cos(u+i*1.4);
          rect(k+1.32*i,strip-.125,size,.25,'#242d3873');
          rect(k+1.32*i,strip-.055,size,.055,'#c8bcaf61');
        }
        g.strokeStyle='#15181cb5';g.lineWidth=.087;g.beginPath();
        for(let i=0;i<=10;i++){
          const t=side*(.8+.2*i),j=k+.14*Math.sin(x+i*2.04);
          if(i)g.lineTo(j,Math.min(r-.43,Math.abs(t))*side);
          else g.moveTo(j,t);
        }
        g.stroke();
      }
      if(kind==='rail'){
        for(let k=1.45;k<len-1;k+=5.8)for(const side of [-1,1]){
          rect(k-.22,side*.72-.118,.44,.236,'#3e332dea');
          for(const d of [-.13,.13])ring(k+d,side*.72,.038,.028,'#c7ae8996');
        }
        g.restore();continue;
      }
      for(let k=2;k<len-1.5;k+=gallery?3.2:4.6){
        if(gallery){
          rect(k,-r+.31,.037,2*r-.62,'#13181f80');
          rect(k+.042,-r+.31,.022,2*r-.62,'#b8b49848');
        }else for(const s of [-1,1]){
          const band=kind==='trail'?.186:.081;
          g.save();g.translate(k,s*(r-.29));g.rotate(.07*Math.sin(k+x));
          for(let j=0;j<11;j++){
            const t=Math.sin(2.8*j+k+y);
            rect(.29*j,band*t,.16+.08*t,.041+.027*t,j%3?'#271f1c77':'#c4aa7956');
          }
          g.restore();
        }
      }
      for(let k=4;k<len-3;k+=7+random()*6){
        const sign=random()<.5?-1:1,side=sign*(r-.43);
        g.save();g.translate(k,side);
        if(kind==='trail'){
          // Bark chips, cones or loose grit pushed out to the edge of the trail.
          for(let t=0;t<43;t++){
            g.save();g.translate((random()-.5)*5,(random()-.5)*1.25);
            g.rotate(random()*5);rect(0,0,.05+random()*.21,.077,t%3?'#36251969':snow?'#d9e4edaf':'#e1b9728c');g.restore();
          }
        }else if(gallery){
          rect(-1,-.13,2,.26,'#152931ce');rect(-.96,-.05,1.92,.1,color);
          for(const a of [-1,1])rect(a*.76,-.12,.105,.24,'#ebe6bb');
        }else{
          if(random()<.48){
            rect(-.69,-.34,1.38,.68,'#29252080');rect(-.58,-.26,1.16,.52,'#818482db');
            for(let t=-4;t<=4;t++)rect(t*.12-.044,-.2,.083,.4,'#12191eff');
          }else{
            ring(0,0,.45,.17,'#3934329e');ring(0,0,.395,.075,'#a7a59bad');
            for(let t=-2;t<=2;t++)rect(-.27,t*.11,.54,.065,'#17191cb0');
          }
          // Short tar repairs and double tyre sweeps, never over a junction.
          const d=-side*.72;
          g.strokeStyle='#120e112e';g.lineWidth=.16;
          for(const offset of [-.57,.57]){
            g.beginPath();g.moveTo(-3,d+offset);g.quadraticCurveTo(0,d+offset,2.8,d+.3*sign+offset);g.stroke();
          }
        }
        g.restore();
      }
      g.restore();
    }
  }
  g.restore();
  for(const {x,y,k} of map.land.entries||[]){
    const q=map.zones.find(v=>v.id===k);
    if(!q)continue;
    const a=y===q.y1?0:y===q.y0?Math.PI:x===q.x0?Math.PI/2:-Math.PI/2;
    g.save();g.translate(x+.5,y+.5);g.rotate(a);
    if(industrial){
      rect(-.93,-.35,1.86,.7,'#182328df');
      for(let j=-4;j<=4;j++)rect(j*.2-.05,-.29,.1,.58,'#65757cee');
      for(const s of [-1,1]){
        rect(-.96,s*.42-.062,1.92,.124,color);
        for(let i=0;i<5;i++)rect(-.9+i*.4,s*.42-.062,.16,.124,'#24262add');
      }
    }else{
      rect(-.84,-.64,1.68,1.39,'#211d17c7');
      rect(-.76,-.55,1.52,1.2,color+'bf');
      for(let t=-3;t<=3;t++)rect(-.71,.04+t*.14,1.42,.082,'#211b18a3');
      for(const s of [-1,1])rect(s*.61,-.51,.055,1.08,'#f4d699bc');
    }
    // Old, partial boot impressions never react to player motion.
    for(let j=0;j<6;j++){
      g.save();g.translate((j%2?.14:-.14)+.12*Math.sin(j),.95+.46*j);
      g.rotate((j%2?.13:-.13)+.27*Math.sin(j));
      for(let t=0;t<4;t++)rect(-.076,t*.075,.152,.055,snow?'#52688469':'#261c114d');
      g.restore();
    }
    g.restore();
  }
  g.restore();
}
