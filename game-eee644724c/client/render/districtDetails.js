import {millSeat} from './millLandings.js';
import {relayFeeds} from './yardAprons.js';
// Building lettering shares a single atlas per district. Each face sits on
// its own lintel and follows the same ground height as the entrance.
import {THREE} from './surface.js';
const ox='#812f20',fir='#234c43',iron='#293844',brass='#805329',blue='#235275';
export const boards={
 mill:[['FERRY   •   DEPARTURES',148.52,1.63,124.51,3.34,.43,blue],
       ['06:15    09:30    12:45',148.52,1.14,124.51,3.34,.49,fir],
       ['15:00    18:30    21:00',148.52,.65,124.51,3.34,.49,fir]],
 blackpine:[['BLACKPINE',35,2,40.51,7.8,.94,fir],['SAW  HALL',178.5,1.92,39.52,8,.9,ox],['FIRE   •   AIR   BASE',58.5,1.95,59.5,7,.82,ox],['CANOE  HIRE',69.5,1.91,120.48,6.4,.83,fir],['SEED  BANK',179.5,2,126.48,6.4,.83,fir]],
 resort:[['KESTRELHORN',99,2.64,48.48,7.8,1.13,'#603522'],['LIFT   01',33,2,44.5,6,.82,blue],['WINTER   GARDEN',153,1.9,115.53,9.3,.89,fir],['SKI   RENTAL',157,1.9,83.5,6.4,.82,ox]],
 quarry:[], // Owned by the individual cutaways.
 relay:[], // Every building label now follows its cutaway.
 tunnels:[['NORTH   LINE',66,1.92,31.5,9.3,.91,brass],['PUMPS   03',99.5,1.91,63.48,6.4,.78,fir],['WINDING   ROOM',56.5,1.93,123.48,9,.82,ox],['REFUGE   B',158,1.89,120.5,7,.81,fir]]
};
const sides=[-1,1], steel='#526168', dark='#263039', amber='#f6b530', red='#b53a27', turquoise='#39747b', oak='#986337';
const bulb=new THREE.Color().setRGB(5,2.4,.65),warn=new THREE.Color().setRGB(6,.15,.04);
const tube=new THREE.CylinderGeometry(.5,.5,1,14);
function pipe(b,p,q,d,col){
 const a=new THREE.Vector3(...p),v=new THREE.Vector3(...q).sub(a),len=v.length();
 b.add(tube,new THREE.Matrix4().compose(a.addScaledVector(v,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),new THREE.Vector3(d,len,d)),col);
}
function line(b,p,q,d,col){
 pipe(b,p,q,d,col);
 const pt=t=>p.map((a,i)=>a+(q[i]-a)*t);
 for(const t of [.04,.51,.94])pipe(b,pt(t-.018),pt(t+.018),d*1.24,steel);
}
function rail(b,p,q,n,col=amber){
 const pt=(i,h)=>[p[0]+(q[0]-p[0])*i/n,h,p[1]+(q[1]-p[1])*i/n];
 for(const h of [.14,.55,1.04])b.limb(pt(0,h),pt(n,h),h===.14?.16:.075,h===.14?dark:col);
 for(let i=0;i<=n;i++){
  b.limb(pt(i,0),pt(i,1.08),.087,col);
  if(i%4===0)b.limb(pt(i,1.07),pt(i,1.22),.15,bulb);
 }
}
function mill(b,m){
 // Capstan drums, split hinges, guide shoes and warning lamps at the four spans.
 for(const span of m.land.spans)for(const s of sides){
  const [lo,hi,v,r]=span;
  const x=(lo+hi)/2,z=v+.5+(r+.36)*s;
  for(const t of sides){
   const {x:u,duplicate}=millSeat(m.land.spans,span,t),h=r>2?7.6:4.72;
   if(!duplicate){
    pipe(b,[u,h-.29,z-.54],[u,h-.29,z+.54],.79,steel);
    for(const a of sides)pipe(b,[u,h-.29,z+a*.52],[u,h-.29,z+a*.6],.94,amber);
   }
   b.box(x+t*.56,.18,z,1.04,.29,.44,amber);
   for(let j=0;j<4;j++)b.box(x+t*(.25+j*.21),.18,z,.092,.3,.45,dark);
  }
 }
 for(const s of sides){
  const x=76+s*1.55;
  b.box(x,-.65,28.5,.44,1.01,8.5,'#473529');
  for(const z of [24.5,32.5]){
   pipe(b,[x,-1,z],[x,.68,z],.5,oak);
   pipe(b,[x,.42,z],[x,.55,z],.54,steel);
   b.limb([x,.1,z],[x,2.18,28.5],.17,oak);
  }
  pipe(b,[x-.21,2.18,28.5],[x+.21,2.18,28.5],.78,red);
 }
 // Floating log booms below the saw shed.
 for(let i=0;i<7;i++){
  const x=54+i*.66;
  pipe(b,[x,-.14,119],[x-3,-.14,126+i%2],.64,i%2?oak:'#80502c');
 }
 for(const z of [120,125])b.limb([53.3-(z-120)*.4,.21,z],[58-(z-120)*.4,.21,z],.12,dark);
}
// The trail spans a buried twin culvert. Its exposed ends land on the
// two existing wet shelves. Do not lay water or rail across the trail.
export function streamCulvert(b){
 const barrel=new THREE.CylinderGeometry(.59,.59,.08,16).rotateX(Math.PI/2);
 for(const [x,z,s] of [[60,83.5,-1],[66.5,92.62,1]]){
   b.box(x,-.79,z-s*.84,2.73,1.14,1.01,'#766950');
   b.box(x,.337,z-s*.18,3.64,.203,.68,'#938875');
   b.box(x,.54,z-s*.16,3.82,.083,.75,'#b6ae99');
   for(const t of [-1,0,1])b.box(x+t*1.46,-.81,z-s*.18,.255,1.19,.64,'#726e61');
   for(const t of sides){
     const X=x+t*.73;
     b.add(barrel,new THREE.Matrix4().setPosition(X,-.24,z),'#142325');
     // Curved steel liner, rusted collar and projecting wing wall.
     for(let j=0;j<10;j++){
       const arc=(i,d)=>[X+.615*Math.cos(i*Math.PI/10),-.24+.615*Math.sin(i*Math.PI/10),z+s*d];
       b.limb(arc(j,.082),arc(j+1,.082),.12,'#555852',.38);
       b.limb(arc(j,.278),arc(j+1,.278),.084,'#995c32');
     }
     b.limb([x+t*1.52,.015,z],[x+t*1.87,-.127,z+s*.91],.29,'#777062',.68);
     b.box(x+t*1.48,.593,z,.116,.19,.098,dark);
     b.box(x+t*1.48,.685,z,.141,.07,.115,amber);
   }
   for(let i=-5;i<=5;i++)b.box(x+.24*i,.564,z,.046,.067,.6,steel);
 }
}
function forest(b){
 streamCulvert(b);
 // Recessed mooring cleats, worn edge runners and tyre fenders.
 const ring=new THREE.TorusGeometry(.264,.084,8,24);
 for(const s of sides){
   const x=86.5+1.43*s;
   for(const z of [123.63,126.59,129.39]){
     b.box(x,.112,z,.146,.028,.34,steel);
     b.box(x,.135,z,.082,.047,.139,dark);
     b.box(x,.159,z,.09,.048,.391,steel);
     // Chamfered horns, lashing and two retaining bolts for each cleat.
     for(const t of sides){
       pipe(b,[x,.185,z+.174*t],[x,.221,z+.223*t],.051,steel);
       pipe(b,[x,.133,z+.122*t],[x,.149,z+.122*t],.041,'#afadaa');
       pipe(b,[x,.13,z+.051*t],[x+s*.153,.156,z+.148*t],.024,'#b79d72');
     }
     const m=new THREE.Matrix4().makeRotationY(Math.PI*.5);
     m.setPosition(x+s*.136,-.095,z);
     const at=b.uv.length;b.add(ring,m,'#1d2225');b.finish(at,7);
   }
   b.box(x,.038,126.5,.117,.052,6.97,'#61452b');
   for(let j=0;j<8;j++){
     const z=123.435+.868*j;
     b.box(x,.091,z,.122,.024,.852,j%3?'#836143':'#a07a51');
     for(const t of sides)b.box(x,.115,z+t*.356,.037,.013,.034,steel);
   }
 }
 // Timber landing piles and a moored pair of boats out on the lake.
 for(const x of [85,87.6])for(const z of [121,124,127,130]){
  pipe(b,[x,-1,z],[x,.43,z],.28,oak);
  pipe(b,[x,.27,z],[x,.36,z],.3,steel);
 }
 const dockStart=b.uv.length;
 for(const x of [85.12,87.85])b.box(x,-.26,126.5,.19,.27,7,'#584539');
 for(const z of [120.15,122.84])b.box(82.5,-.26,z,11,.27,.18,'#584539');
 b.box(86.5,-.22,129.93,3,.23,.12,'#473b30');
 const planks=['#936f52','#a2876a','#897462','#a07b56','#926948','#a9805f','#7f6353'];
 for(let j=0;j<22;j++)b.box(86.5,-.065,123+(j+.5)*7/22,3,.106,.304,planks[(j*3+Math.floor(j/5))%7]);
 for(let j=0;j<33;j++)b.box(77+(j+.5)/3,-.065,121.5,.316,.106,3,planks[(j*3+Math.floor(j/5))%7]);
 for(let j=0;j<6;j++)b.box(80,-.065,118+(j+.5)/3,4,.106,.315,planks[(j*3+Math.floor(j/5))%7]);
 b.finish(dockStart,3);
 for(let j=0;j<22;j++)for(const s of sides){
   const z=123+(j+.5)*7/22;
   b.box(86.5+s*1.28,.042,z,.039,.006,.039,dark);
 }
 for(const t of sides){
  const x=86.3+t*2.34;
  // Timber ribs, coloured bow fairing, dry bag with two buckles.
  for(let j=-6;j<=6;j++){
    const u=j/8,v=127+u*2.48,w=.45*(1-u*u);
    b.box(x,-.054,v,w*2,.039,.051,'#b58a57');
    for(const s of sides)b.limb([x+s*w,-.052,v],[x+s*w*1.14,.094,v],.044,'#b58a57');
  }
  for(const s of sides){
    for(let j=0;j<7;j++){
      const u=.75+j*.032;
      b.box(x,.115+.15*u**4,127+s*u*2.48,1.03*(1-u*u),.045,.085,j===2?'#f5e4b6':t===1?'#a02515':'#0a5759');
    }
  }
  // Rolled dry sack, lid patch and two contrasting cinch buckles.
  const sack=t===1?'#465e48':'#cc691f';
  pipe(b,[x-.38,.206,126.59],[x+.141,.206,126.59],.369,sack);
  b.box(x-.114,.335,126.57,.438,.046,.211,sack,.12);
  b.box(x-.114,.378,126.59,.131,.014,.107,'#f2d399',.12);
  for(const a of sides){
   b.box(x-.118+.155*a,.335,126.59,.051,.062,.346,dark,.12);
   b.box(x-.118+.155*a,.395,126.615,.068,.022,.073,steel,.12);
   pipe(b,[x,.30,127+a*2.18],[x,.299,127+a*2.376],.056,steel);
  }

  // Loft the hull in continuous strips. Bow and stern turn up past the
  // waterline while the gunwales flare out above the keel.
  const hull=new THREE.Color(t===1?red:amber).toArray();
  const keel=hull.map(v=>v*.32);
  const point=(u,s,top)=>[x+s*(top?.548:.395)*(1-u*u),top?.09+.16*u**4:-.15+.15*u**4,127+u*2.48];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=-10;j<10;j++){
    const u=j/10,v=(j+1)/10;
    b.quad(point(u,-1,0),point(v,-1,0),point(v,1,0),point(u,1,0),[0,1,0],uv,keel);
    for(const s of sides){
      const [l,h]=s>0?[u,v]:[v,u],a=point(l,s,0),c=point(h,s,0),d=point(h,s,1),e=point(l,s,1);
      const n=new THREE.Vector3(s,-.37,.44*u).normalize();
      b.quad(a,e,d,c,n.toArray(),uv,keel,hull);
      b.quad(a,c,d,e,n.negate().toArray(),uv,keel,hull);
      b.limb(e,d,.074,t>0?'#bd3219':'#116768');b.limb([e[0],e[1]+.04,e[2]],[d[0],d[1]+.04,d[2]],.027,'#f2deb1');
    }
  }
  for(const u of [-.53,0,.53]){
    b.box(x,.043,127+u*2.48,1.06*(1-u*u),.066,.24,oak);
    for(const s of sides)b.box(x+s*.45*(1-u*u),.108,127+u*2.48,.032,.009,.032,steel);
  }
  b.limb([86.3+t*1.3,.4,124],[x,.1,124.67],.042,steel);
 }
}
function hotel(b){
 // Broken lift. Cable terminates at the stranded gondola's running gear.
 const p=t=>[14+14*t,6.3-3.08*t-3.8*t*(1-t),17+5.5*t];
 for(let i=0;i<16;i++)b.limb(p(i/16),p((i+1)/16),.086,dark);
 b.box(14,0,17,.26,6.34,.26,steel);b.box(14,6.14,17,2.76,.2,.23,red);
 for(const x of [95,103]){
  b.box(x,.08,47.11,.69,.73,.72,'#69574b');
  b.box(x,3.62,47.11,.59,.31,.6,oak);
  for(const s of sides)b.limb([x,2.8,47.12],[x+s,3.85,47.12],.135,oak);
 }
 for(let i=0;i<19;i++){
  const x=94.5+i*.5,h=3.85-.38*Math.sin(i*Math.PI/18);
  b.box(x,h,47.75,.09,3.98-h,.09,dark);b.box(x,h-.09,47.75,.125,.14,.125,bulb);
 }
}
function quarry(b){
 // Enclosed transfer at Crusher Head. A cantilever lands on the jaw
 // crusher rails. Keep the entire walking route open below the span.
 const belt=(t,h,s=0)=>[147.5+t*10+s*.41,3.61+t*2.7+h,39.5-t*4.5+s*.912];
 b.box(157.5,5.42,35.17,2.97,2.04,.62,dark);
 b.box(157.5,7.45,35.3,3.27,.17,.92,red);
 for(const s of sides){
   b.box(147.5,3,39.5+s*1.09,.38,.88,.26,steel);
   for(const h of [0,.82])b.limb(belt(0,h,s),belt(1,h,s),.14,red);
   b.limb(belt(0,.91,s),belt(1,.91,s),.068,amber);
   for(let j=0;j<12;j++){
     b.limb(belt(j/12,j%2*.82,s),belt((j+1)/12,(1-j%2)*.82,s),.094,steel);
   }
 }
 const a=belt(0,.18,-.87),c=belt(1,.18,-.87),d=belt(1,.18,.87),e=belt(0,.18,.87);
 const uv=[[0,0],[1,0],[1,1],[0,1]],colour=[.055,.043,.035];
 b.quad(a,e,d,c,[-.21,.97,.09],uv,colour);
 b.quad(a,c,d,e,[.21,-.97,-.09],uv,colour);
 for(let j=0;j<=12;j++){
   const t=j/12;
   b.limb(belt(t,0,-1),belt(t,0,1),.128,steel);
   if(j===12)continue;
   const [x,h,z]=belt((j+.5)/12,.16,.37*Math.sin(j*3.6));
   b.box(x,h,z,.52,.32+.13*Math.sin(j*5),.49,j%2?'#997d66':'#806450',j*.92);
 }

 // Pressure lines drop from below the haul road to the submerged intake.
 for(const x of [98,102,106]){
  line(b,[x,-.82,114],[x,-.82,108],1.24,turquoise);
  line(b,[x,-.82,108],[x,-3.1,106],1.24,turquoise);
  line(b,[x,-3.1,106],[x,-13.2,106],1.24,turquoise);
  for(const y of [-3.2,-7.5,-11]){
   b.box(x,y,108.4,1.82,.36,5.6,'#74422d');
   b.limb([x,y,106],[x,y-2,110],.25,steel);
  }
 }
 for(const x of [70,90,114,134]){
  b.box(x,-1.82,82.5,2.34,.48,8.4,'#665847');
  for(const s of sides)b.limb([x,-7,82.5+s*3],[x,-1.65,82.5-s*3],.36,steel);
 }
}
function relay(b){
 // Pair the strain reliefs on each disconnect. All vertical runs stay
 // inside existing rack footprints, with flush covers out on the road.
 for(const {path,side} of relayFeeds){
   const [x,z]=path.at(-1);
   const turn=side==='north';
   for(const s of sides){
     const X=x+(turn?s*.143:0),Z=z+(turn?0:s*.143);
     const cable=s>0?red:dark;
     pipe(b,[X,.018,Z],[X,.56,Z],.094,cable);
     pipe(b,[X,.56,Z],[X+(turn?0:.29),.72,Z+(turn?.29:0)],.094,cable);
     pipe(b,[X,.123,Z],[X,.205,Z],.138,steel);
   }
 }

 // Mast feeds into the broadcast hall and aviation obstruction lights.
 for(const j of [0,1,2]){
  const z=55+j*.59;
  line(b,[121,4.82,z],[128,4.82,z],.32,j?steel:red);
  line(b,[128,4.82,z],[128,8.8,z],.32,j?steel:red);
 }
 for(const s of sides)for(const t of sides)b.box(128+s*1.8,1.96,56+t*1.8,.17,.32,.17,warn);
}
function tunnels(b){
 // Follow both edges of the cable bypass without fencing its junctions.
 for(const s of sides){
  rail(b,[124,61.5+s*3.12],[133,61.5+s*3.12],6);
  rail(b,[139.8+s*1.65,61.8+s*2.06],[147+s*1.65,55.94+s*2.06],6);
  for(const [a,c] of [[88,121],[130,132],[143,153],[160,169]]){
   const z=88.5+s*2.35;
   rail(b,[a,z],[c,z],Math.ceil((c-a)/2.1),turquoise);
   line(b,[a,-.16,z],[c,-.16,z],.38,steel);
  }
  for(const [a,c] of [[12,40],[51,79],[89,115]]){
   const z=39.5+s*4.08;
   line(b,[a,2.81,z],[c,2.81,z],.28,red);
   line(b,[a,3.15,z],[c,3.15,z],.35,turquoise);
   for(let x=a;x<=c;x+=4){
    b.box(x,2.55,z,.14,.92,.61,steel);b.box(x,2.48,z,1,.11,.22,bulb);
    b.limb([x,1.41,z+s*.52],[x,2.76,z],.145,steel);
   }
  }
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,pt=(r,y)=>[158.5+r*Math.cos(a),y,42.5+r*Math.sin(a)];
  line(b,pt(2.2,.53),pt(3.1,.085),.34,turquoise);
 }
}
const scenes={mill,blackpine:forest,resort:hotel,quarry,relay,tunnels};
export function localWorks(b,m){scenes[m.id]?.(b,m)}
