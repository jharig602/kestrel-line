// Accessories fitted to the named leaders. The models travel with the
// skeleton and retain the dye sent by the raid. Dimensions are in metres.
import {tailor} from './operatorClothing.js';
const gold='#c8a664',ink='#1f2228',seal='#734834',enamel='#d0c6a6',navy='#27314c';
const pair=[-1,1];
const surface=(kit,rows,n=28)=>rows.map(([y,rx,rz,x=0,w=.0008],i)=>kit.ring(y,x,0,rx,rz,w,i*.57,n));
function piping(kit,y,rx,rz,colour,x=0){
  kit.fabric(surface(kit,[[y-.003,rx-.002,rz-.002,x],[y,rx,rz,x],[y+.003,rx-.002,rz-.002,x]]),colour);
}
// The visor rolls down across the temples, with an exposed leather edge.
function bill(kit,projection,drop,edge){
  const lip=(t,h)=>Array.from({length:21},(_,j)=>{
    const a=(j-10)*.12;
    return [(.109+t*projection)*Math.cos(a)+.004,1.614-drop*t-.024*Math.sin(a)**2+h,(.09+.009*t)*Math.sin(a)];
  });
  kit.fabric([lip(0,0),lip(.56,.003),lip(1,0)],ink,1,false);
  kit.fabric([lip(1,0),lip(1,-.006)],edge,1,false);
  kit.fabric([lip(1,-.006),lip(.56,-.004),lip(0,-.006)],ink,1,false);
}
function serviceCap(b,kit){
  const rows=surface(kit,[[1.594,.108,.091],[1.6,.114,.093],[1.631,.116,.094],[1.64,.121,.099],
    [1.659,.134,.11,.007],[1.677,.144,.122,.012],[1.689,.144,.121,.012],[1.701,.129,.106,.011],
    [1.714,.073,.069],[1.71,.001,.001]]);
  for(let i=4;i<rows.length;i++)for(const p of rows[i])p[1]+=.17*p[0];
  kit.fabric(rows.slice(0,4),ink);
  kit.fabric(rows.slice(3,6),navy);
  kit.fabric(rows.slice(5,7),'#465069');
  kit.fabric(rows.slice(6),navy);
  bill(kit,.052,.006,'#5f4936');
  piping(kit,1.626,.12,.098,gold);
  for(const s of pair){
    b.bar([.125,1.657,0],[.123,1.675,.018*s],.006,gold);
    b.bar([.123,1.675,.018*s],[.125,1.681,0],.005,gold);
    b.bar([.02,1.619,.091*s],[.02,1.619,.099*s],.015,gold);
  }
}
function pillbox(b,kit,coat){
  const rows=surface(kit,[[1.603,.106,.086],[1.607,.113,.093],[1.627,.112,.095],
    [1.682,.109,.093,-.006],[1.696,.107,.092,-.007],[1.7,.105,.091,-.007],
    [1.707,.095,.083,-.007],[1.701,.034,.03,-.007],[1.702,.001,.001,-.007]]);
  for(const row of rows)for(const p of row)p[1]+=.12*p[2];
  kit.fabric(rows.slice(0,3),'#321c21');
  kit.fabric(rows.slice(2,5),coat);
  kit.fabric(rows.slice(4,6),gold,1);
  kit.fabric(rows.slice(5),coat);
  kit.panel(rows.slice(2,5),-.1,.1,.003,'#46222d');
  b.bar([.107,1.646,0],[.119,1.646,0],.023,gold);
  for(const s of pair)b.bar([.119,1.646,0],[.119,1.659,s*.011],.004,ink);
}
function dockCap(b,kit){
  const cloth='#30494b';
  const cap=surface(kit,[[1.586,.11,.091],[1.602,.114,.094],[1.644,.12,.093,-.005],
    [1.674,.112,.084,-.02],[1.687,.101,.074,-.023],[1.694,.067,.054,-.031],[1.696,.001,.001,-.039]]);
  kit.fabric(cap,cloth);
  for(const a of [-1.3,-.57,.57,1.3])kit.panel(cap.slice(1,6),a-.027,a+.027,.002,'#172e31');
  bill(kit,.043,.016,'#6e6251');
  const strap=surface(kit,[[1.598,.118,.098],[1.609,.119,.1],[1.623,.118,.099]]);
  kit.fabric(strap,seal);
  for(const s of pair)b.bar([.041,1.61,s*.089],[.041,1.61,s*.099],.012,gold);
}
function watchCap(kit){
  const knit=surface(kit,[[1.584,.108,.087],[1.591,.119,.096],[1.609,.118,.096],
    [1.626,.12,.097],[1.633,.113,.09],[1.658,.11,.088],[1.682,.096,.08,-.009],
    [1.701,.067,.055,-.021],[1.715,.031,.023,-.03],[1.718,.001,.001,-.031]],48);
  kit.fabric(knit,'#7b3527');
  for(let j=0;j<40;j++){
    const a=j*Math.PI/20;
    kit.panel(knit.slice(0,4),a-.042,a+.033,.002,'#9f4731');
  }
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    kit.panel(knit.slice(5,9),a-.032,a+.035,.002,'#5a3026');
  }
  kit.panel(knit.slice(1,4),.27,.57,.005,'#ae834c');
}
export function districtHead(b,id,helm,coat,ear){
  const kit=tailor(b,()=>[2]);
  if(!helm){
    if(id==='registrar')serviceCap(b,kit);
    if(id==='motorman'){
      const rows=surface(kit,[[1.591,.104,.094],[1.608,.114,.096],[1.638,.116,.099],
        [1.654,.13,.112],[1.681,.136,.113],[1.693,.127,.109],[1.705,.002,.002]]);
      kit.fabric(rows.slice(0,3),ink);
      kit.fabric(rows.slice(2),'#243544');
      bill(kit,.044,.012,'#554436');
      piping(kit,1.627,.117,.098,gold);
      // Winged wheel badge of the old municipal line.
      b.bar([.124,1.655,0],[.134,1.655,0],.029,gold);
      for(const sign of pair)for(let k=0;k<2;k++)
        b.bar([.126,1.65+k*.009,.009*sign],[.119,1.658+k*.009,.037*sign],.005,gold);
    }
    if(id==='concierge')pillbox(b,kit,coat);
    if(id==='reed')dockCap(b,kit);
    if(id==='flint')watchCap(kit);
  }else if(id==='echo'&&!ear){
    // Single ear radio, a sprung mic boom and a coiled wire retainer.
    b.bar([0,1.567,.079],[0,1.567,.108],.092,'#332f29');
    b.bar([0,1.567,.103],[0,1.567,.142],.086,ink);
    b.bar([0,1.567,.142],[0,1.567,.15],.061,'#42626c');
    for(const s of pair){
      b.bar([.014*s,1.638,.097],[.039*s,1.569,.139],.008,'#625d52');
      b.bar([.036*s,1.569,.129],[.036*s,1.569,.146],.015,gold);
    }
    b.bar([0,1.567,.148],[0,1.567,.154],.035,'#203d45');
    for(const j of [-1,0,1])b.box(0,1.567+j*.008,.155,.022,.003,.002,ink);
    b.bar([.012,1.568,.146],[.079,1.487,.117],.009,ink);
    b.bar([.079,1.487,.117],[.139,1.487,.042],.008,ink);
    b.bar([.139,1.487,.042],[.14,1.487,.01],.018,'#34383e');
    const point=t=>[-.044-.009*Math.cos(t*10*Math.PI),1.555+.059*t,.119+.009*Math.sin(t*10*Math.PI)];
    b.bar([-.039,1.555,.117],point(0),.005,ink);
    for(let i=0;i<32;i++)b.bar(point(i/32),point((i+1)/32),.004,'#858978');
    b.bar(point(1),[-.047,1.627,.092],.006,ink);
  }else if(id==='assay'){
    // Raised gold heat screen. The tinted plates stop above the eyes.
    for(const s of pair)b.bar([.014,1.651,s*.117],[.014,1.651,s*.153],.052,seal);
    const shield=(h,x)=>Array.from({length:19},(_,j)=>{
      const t=(j-9)*.135;
      return [x*Math.cos(t),h-.024*t*t,.161*Math.sin(t)];
    });
    kit.fabric([shield(1.668,.192),shield(1.678,.194)],ink,1,false);
    kit.fabric([shield(1.678,.194),shield(1.754,.173)],'#b27a36',3,false);
    kit.fabric([shield(1.754,.173),shield(1.764,.168)],'#483f38',1,false);
    for(const sign of pair){
      const a=[.032,1.653,sign*.148],c=[.066,1.69,sign*.152];
      b.bar(a,c,.028,'#5e513c');
      b.bar([.014,1.651,sign*.153],[.014,1.651,sign*.162],.033,gold);
      b.bar([.014,1.651,sign*.162],[.014,1.651,sign*.165],.015,ink);
      b.bar([.071,1.638,sign*.152],[.061,1.72,sign*.152],.012,ink);
    }
    const edge=shield(1.749,.177);
    for(let j=1;j<edge.length;j++)b.bar(edge[j-1],edge[j],.006,gold);
  }
}
function tabs(b,trim,field){
  for(const s of pair){
    b.box(0,1.38,s*.189,.099,.025,.117,field);
    b.box(.002,1.392,s*.191,.082,.01,.103,trim);
    for(const h of [.165,.207])b.bar([-.032,1.397,s*h],[.038,1.397,s*h],.009,gold);
    b.bar([0,1.392,.14*s],[0,1.406,.14*s],.014,gold);
  }
}
function keyRing(b){
  const key=(a)=>[.057, .824+.029*Math.cos(a),.23+.029*Math.sin(a)];
  for(let i=0;i<12;i++)b.bar(key(i*Math.PI/6),key((i+1)*Math.PI/6),.005,gold);
  b.bar([.054,.906,.2],[.056,.853,.23],.013,seal);
  for(const i of [-1,0,1]){
    const start=key(Math.PI-i*.53),end=[.059,.729+.011*i,.23+.032*i];
    b.bar(start,end,.008,i===1?enamel:gold);
    for(const y of [0,.011])b.bar([end[0],end[1]+y,end[2]],[.071,end[1]+y,end[2]],.007,gold);
  }
}
// Box pleats with eased corners, two folded returns and a turned rim.
function caseWall(kit,x,h,z,w,t,d,dye){
  const rows=[[0,.73],[.07,.97],[.16,1],[.49,1.03],[.92,1],[1,.96],[.982,.77]];
  const edge=v=>Math.sign(v)*Math.pow(Math.abs(v),.46);
  const wall=rows.map(([q,r],j)=>kit.ring(h+q*t,0,0,1,1,0,0,20).map(([u,y,v])=>
    [x+edge(u)*r*w/2,y+.0016*Math.cos(u*7+j),z+edge(v)*r*d/2]));
  kit.fabric(wall.slice(0,5),dye);
  kit.fabric(wall.slice(4),'#35271f');
  return wall;
}
function stampPouch(b,hips){
  caseWall(hips,-.018,.753,.207,.162,.132,.061,seal);
  const flap=caseWall(hips,-.018,.815,.211,.169,.065,.073,'#473128');
  hips.panel(flap.slice(1,5),1.414,1.724,.009,seal);
  b.box(-.018,.881,.211,.144,.009,.051,seal);
  b.bar([-.018,.833,.245],[-.018,.833,.255],.02,gold);
  for(let j=0;j<3;j++){
    const x=-.071+j*.051;
    b.bar([x,.877,.217],[x,.917,.217],.016,'#372724');
    b.bar([x,.917,.217],[x,.934,.217],.038,j===1?'#852d26':ink);
  }
}
export function districtDress(b,id,coat,torso,hips){
  b.bone=1;
  if(id==='registrar'||id==='concierge'){
    const clerk=id==='registrar';
    tabs(b,clerk?navy:'#842433',ink);
    const rows=surface(torso,[[1.329,.139,.192],[1.35,.143,.186],[1.397,.11,.143],[1.435,.092,.107],[1.441,.094,.105],[1.439,.073,.081]]);
    torso.fabric(rows.slice(0,4),clerk?'#1c2234':'#4b1627');
    torso.fabric(rows.slice(3,5),gold,1);
    torso.fabric(rows.slice(4),ink);
    b.bone=0;
    // The bound lower edge follows the original folded coat. Sew
    // the fasteners to the two sides of its walking vent.
    for(const s of pair){
      for(const y of [.606,.683,.756])b.bar([.126,y,s*.078],[.147,y,s*.078],.017,gold);
    }
    if(clerk)stampPouch(b,hips);else keyRing(b);
  }else if(id==='reed'){
    // Roll of oiled canvas with a baggy rain collar and a tied draw cord.
    const collar=surface(torso,[[1.301,.137,.238],[1.327,.149,.244],[1.38,.141,.217],[1.412,.132,.168],
      [1.428,.12,.151],[1.432,.121,.144],[1.442,.116,.121],[1.414,.08,.088]]);
    torso.fabric(collar.slice(0,3),'#214744');
    torso.fabric(collar.slice(2,5),coat);
    torso.fabric(collar.slice(4,6),'#a5b3a4');
    torso.fabric(collar.slice(5),'#143633');
    for(const s of pair){
      b.bar([.114,1.427,.039*s],[.16,1.349,.066*s],.007,enamel);
      b.bar([.16,1.349,.066*s],[.155,1.32,.06*s],.009,seal);
    }
    b.bone=0;
    b.box(-.01,.822,.176,.177,.132,.031,'#3c3128');
    for(const x of [-.068,.047]){
      b.bar([x,.849,.182],[x,.929,.159],.027,seal);
      b.bar([x,.876,.17],[x,.876,.198],.012,gold);
    }
    caseWall(hips,-.011,.716,.201,.179,.071,.071,'#554733');
    for(let j=0;j<3;j++){
      const x=-.069+j*.058;
      b.bar([x,.73,.2],[x,.876,.2],.05,'#5d5b3e');
      b.bar([x,.867,.2],[x,.899,.2],.029,'#342f21');
      b.bar([x,.764,.2],[x,.791,.2],.054,'#aa894a');
    }
  }else if(id==='flint'){
    const r=surface(torso,[[1.325,.133,.182],[1.362,.146,.191],[1.395,.151,.179],
      [1.416,.136,.16],[1.445,.121,.134],[1.453,.104,.126],[1.44,.079,.093]]);
    for(let j=0;j<r.length;j++)for(const p of r[j])p[1]+=.127*p[2];
    torso.fabric(r.slice(0,3),'#442d23');torso.fabric(r.slice(2,5),'#825338');torso.fabric(r.slice(4),'#cfab83');
    b.bone=0;
    caseWall(hips,0,.738,.208,.195,.134,.051,seal);
    for(let j=0;j<5;j++){
      const x=-.074+.037*j;
      b.bar([x,.762,.235],[x,.859,.235],.032,'#733429');
      b.bar([x,.852,.235],[x,.869,.235],.034,gold);
    }
    caseWall(hips,0,.793,.223,.204,.044,.067,'#392c28');
    for(const x of [-.094,.094])b.bar([x,.813,.233],[x,.813,.255],.012,gold);
  }else if(id==='echo'){
    // Receiver over the shoulder, a curved flexible whip and tally bars.
    b.box(-.091,1.34,.191,.08,.113,.043,'#3c3b32');
    caseWall(torso,-.094,1.249,.235,.109,.183,.071,'#29343a');
    b.box(-.094,1.429,.231,.085,.017,.046,'#333d40');
    b.box(-.094,1.357,.271,.084,.125,.012,'#455862');
    for(let i=0;i<6;i++)b.box(-.094,1.319+.009*i,.278,.06,.004,.006,ink);
    b.box(-.094,1.39,.279,.061,.027,.007,ink);
    b.box(-.094,1.391,.284,.05,.018,.004,'#788977');
    for(const x of [-.128,-.063])b.bar([x,1.404,.274],[x,1.404,.28],.009,gold);
    const link=t=>[-.099-.087*t*t,1.423+.421*t,.23+.027*t];
    b.bar(link(0),link(.18),.023,ink);
    for(let i=1;i<8;i++)b.bar(link(i/8),link((i+1)/8),.008,ink);
    b.bar(link(.964),link(1),.012,'#907338');
    b.bar([-.051,1.423,.228],[-.051,1.452,.228],.025,seal);
  }else if(id==='assay'){
    const apron=surface(hips,[[.463,.162,.228],[.475,.166,.231],[.505,.166,.227],[.646,.157,.224],
      [.751,.148,.211],[.881,.159,.205]]);
    hips.panel(apron,-1.16,1.16,.012,'#75442c');
    hips.panel(apron.slice(1,3),-1.18,1.18,.015,'#4e3228');
    b.bone=0;
    for(const s of pair){
      b.bar([.089,.475,s*.195],[.089,.882,s*.181],.012,'#56362a');
      for(const h of [.51,.833])b.bar([.101,h,s*.171],[.11,h,s*.181],.016,gold);
    }
    caseWall(hips,.169,.668,0,.074,.118,.222,'#53362b');
    for(const z of [-.066,0,.066]){
      b.bar([.171,.762,z],[.17,.836,z],.033,'#767d70');
      b.bar([.17,.831,z],[.17,.851,z],.036,'#40362f');
      const loop=[[.672,.014],[.68,.024],[.734,.023],[.745,.025],[.751,.02]]
        .map(([y,r])=>hips.ring(y,.202,z,r*.65,r,.001,0,12));
      hips.fabric(loop,'#663c29');
      b.bar([.217,.739,z],[.222,.739,z],.012,gold);
    }
  }
}
