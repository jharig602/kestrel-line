// Issue uniform in the character's bind pose, measured in metres. Each
// panel shares the character's skinned vertex buffers and shadow pass.
import { THREE as T } from './surface.js';
const V=T.Vector3, tau=Math.PI*2, sides=[-1,1];
const smooth=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi);
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const tone=(c,k)=>new T.Color(c).multiplyScalar(k);
const rubber='#202221', trim='#827c64';
export function tailor(body,weights) {
  // Use smooth section normals around the round parts, and retain a
  // deliberate edge on flaps, panels and bands. Wind from hem to neck.
  function fabric(rows,colour,kind=0,round=true) {
    const start=body.p.length/3, n=rows[0].length;
    const c=new T.Color(colour),u=new V(),v=new V(),tmp=new V();
    for (let i=0;i<rows.length;i++) for(let j=0;j<n;j++) {
      const row=rows[i],p=row[j];
      u.fromArray(rows[Math.min(i+1,rows.length-1)][j]).sub(tmp.fromArray(rows[Math.max(0,i-1)][j]));
      v.fromArray(row[j<n-1?j+1:round?1:j]).sub(tmp.fromArray(row[j?j-1:round?n-2:j]));
      u.cross(v).normalize();
      body.p.push(...p);body.n.push(u.x,u.y,u.z);
      body.c.push(c.r,c.g,c.b);body.uv.push(kind,0);body.hang(weights(p));
      if(i && j){
        const k=start+i*n+j;
        body.i.push(k-n-1,k-1,k,k,k-n,k-n-1);
      }
    }
  }
  function ring(y,x,z,rx,rz,wrinkle=0,phase=0,n=24) {
    return span(n,t=>{
      const a=t*tau;
      const w=wrinkle*(.65*Math.sin(a*5+phase)+.35*Math.sin(a*8-phase));
      return [x+(rx+w)*Math.cos(a),y+wrinkle*Math.sin(2*a+phase),z+(rz+w)*Math.sin(a)];
    });
  }
  // A tailored panel can use a subset of the underlying loops. The
  // border slopes back into the cloth. Offset is in metres.
  function panel(rows,a0,a1,thickness,colour,kind=0) {
    const count=rows[0].length-1;
    const cuts=span(Math.max(2,Math.ceil((a1-a0)*count/tau)),t=>a0+(a1-a0)*t);
    const points=rows.map((row,i)=>cuts.map((a,j)=>{
      const f=(1+a/tau)%1*count,k=Math.floor(f);
      const p=new V().fromArray(row[k]).lerp(new V().fromArray(row[k+1]),f-k);
      const d=(i===0||i===rows.length-1||!j||j===cuts.length-1) ? .001 : thickness;
      return [p.x+d*Math.cos(a),p.y,p.z+d*Math.sin(a)];
    }));
    fabric(points,colour,kind,false);
  }
  return {fabric,ring,panel};
}

export function issueJacket(body,coat,shell,legs,rig,inspection=false) {
  const {ring,fabric,panel}=tailor(body,([,y])=>[0,1,smooth(.90,1.10,y)]);
  const panelDye=tone(coat,.63);
  fabric([[.765,.064,.082],[.787,.092,.147],[.831,.121,.173],[.907,.13,.174],
    [.965,.117,.15]].map(([y,x,z])=>ring(y,-.013,0,x,z)),legs);
  const rows=[
    [.844,.111,.156],[.853,.128,.178],[.863,.133,.18],[.877,.131,.178],
    [.899,.135,.177],[.916,.131,.168],[.941,.121,.16],[.97,.122,.158],
    [.985,.127,.16],[1.002,.134,.164],[1.021,.129,.164],[1.043,.132,.166],
    [1.074,.127,.168],[1.105,.124,.173],[1.146,.13,.179],[1.185,.134,.19],
    [1.221,.137,.196],[1.255,.137,.2],[1.29,.133,.205],[1.31,.131,.209],
    [1.336,.122,.218],[1.359,.111,.217],[1.376,.098,.207],[1.391,.09,.171],
    [1.406,.078,.119],[1.416,.065,.072]
  ].map(([y,x,z],i)=>ring(y,y>1.31?-.009:0,0,x,z,i>7&&i<14 ? .008 : .003,i*.74,32));
  fabric(rows,coat);
  if(shell.hawk){
    // Storm flap with a sloped seam across the centre, and twin cuffed
    // shoulder panels. Clear the space taken by the carrier.
    if(!rig)for(let j=6;j<19;j++){
      const a=.055+(j-6)*.024;
      panel(rows.slice(j,j+2),a-.18,a+.014,.012,shell.panel);
      panel(rows.slice(j,j+2),a-.04,a+.01,.014,'#939790');
    }
    for(const s of sides)panel(rows.slice(18,23),s*1.5-.34,s*1.5+.34,.009,shell.panel);
  }
  // Reinforced yoke and two upper-panel seams.
  panel(rows.slice(19),.015,tau-.015,.004,panelDye);
  panel(rows.slice(1,4),.01,tau-.01,.003,panelDye);
  for (const s of sides) {
    const rear=Math.PI+s*.83;
    panel(rows.slice(7,22),rear-.044,rear+.044,.005,panelDye);
    panel(rows.slice(16,23),s*1.03-.052,s*1.03+.052,.006,panelDye);
  }
  if(!rig) {
    for(const side of sides) {
      const c=side*.58;
      panel(rows.slice(13,19),c-.365,c+.365,.013,tone(coat,.93));
      panel(rows.slice(16,20),c-.385,c+.385,.018,panelDye);
      panel(rows.slice(17,20),c-.20,c+.2,.019,shadeTab(shell.tab));
      panel(rows.slice(14,17),c-.032,c+.032,.016,panelDye);
      const clasp=side*.105;
      body.bone=1;
      body.box(.126,1.254,clasp,.016,.009,.018,'#524e43',-side*.58);
      panel(rows.slice(7,13),side*.82-.056,side*.82+.056,.008,shell.panel);
    }
    panel(rows.slice(1),-.104,.104,.007,shell.panel);
    panel(rows.slice(3,25),-.034,.034,.009,'#716950',1);
    body.bone=1;
    if(!inspection){
      body.box(.129,1.34,0,.013,.023,.018,trim);
      body.box(.137,1.317,0,.008,.036,.012,'#3a3930');
    }
  }
  // A standing collar, folded inwards under the head. The edges split
  // in front, preserving room for the microphone and the jaw.
  const collar=[[1.369,.101,.114],[1.39,.112,.122],[1.409,.105,.114],
    [1.438,.105,.11],[1.444,.104,.109],[1.449,.096,.105],[1.449,.083,.086],[1.413,.077,.078]]
    .map(([y,x,z])=>span(inspection?64:28,t=>{
      const a=.035+t*(tau-.07);
      const height=y+(shell.hawk?.021*smooth(1.39,1.44,y):0);
      const rumple=inspection ? .0023*Math.sin(5*a+63*y)+.0015*Math.cos(9*a+32*y) : 0;
      return [(x+rumple)*Math.cos(a),height-.023*Math.max(0,Math.cos(a))**4+rumple,(z+rumple)*Math.sin(a)];
    }));
  fabric(collar.slice(0,4),tone(coat,.55),0,false);
  fabric(collar.slice(3,6),'#4a463b',0,false);
  fabric(collar.slice(5),'#252f2a',0,false);
  if(inspection){
    // Bind the folded collar and sew two lines of thread into the lip.
    const edging=(f,d)=>collar[3].map((p,i)=>p.map((v,k)=>v+(collar[4][i][k]-v)*f+(k===1?0:v*d)));
    for(const t of [.14,.69])fabric([edging(t,.006),edging(t+.18,.006)],tone(shell.tab,.44),0,false);
    const end=collar.at(-1).length-1;
    for(const j of [0,end]){
      const edge=collar.slice(0,7).map(row=>[row[j],row[j?end-1:1]].sort((a,b)=>a[2]-b[2]));
      fabric(edge.map(([a,b])=>[a,[a[0]+.002,a[1],.54*a[2]+.46*b[2]],b]),panelDye,0,false);
    }
    // Follow the sloping placket up to the collar. The slider, tooth
    // rows and pull share its contour and the body joint beneath it.
    const teeth=rows.slice(10,24).map(row=>row[0]);
    body.bone=1;
    for(let j=0;j<teeth.length-1;j++){
      const a=teeth[j],b=teeth[j+1],count=Math.ceil((b[1]-a[1])/.0053);
      for(let k=0;k<count;k++){
        const f=k/count;
        body.box(a[0]+(b[0]-a[0])*f+.009,a[1]+(b[1]-a[1])*f,(k%2-.5)*.003,.004,.0027,.006,'#85795d');
      }
    }
    const [x,y]=teeth.at(-2);
    body.box(x+.013,y,0,.012,.019,.015,'#534f44');
    body.box(x+.019,y+.002,0,.006,.013,.006,trim);
    for(const s of sides)body.bar([x+.022,y+.006,0],[x+.029,y-.024,s*.005],.0035,'#948668');
    body.bar([x+.029,y-.024,-.005],[x+.029,y-.024,.005],.004,'#948668');
    body.bar([x+.029,y-.020,0],[x+.037,y-.053,.006],.007,'#292b26');
  }
  const belt=[.914,.919,.957,.962].map((y,i)=>ring(y,0,0,i===1||i===2 ? .141 : .134,i===1||i===2 ? .178 : .171));
  fabric(belt,'#433d31');
  for(const a of [-2.43,-1.44,-.71,.71,1.44,2.43])panel(belt,a-.087,a+.087,.006,trim);
  body.bone=0;
  body.box(.144,.937,0,.021,.047,.084,'#282c2a');
  body.box(.156,.937,0,.008,.032,.049,trim);
  body.box(.161,.937,0,.004,.019,.031,'#3b403b');
}
function shadeTab(dye){return tone(dye,.56);}

export function issueSleeve(body,base,S,E,H,side,coat,shell,portrait=false) {
  const shoulder=new V(...S), elbow=new V(...E), wrist=new V(...H);
  const upper=elbow.clone().sub(shoulder), lower=wrist.clone().sub(elbow);
  const u=upper.clone().normalize(), v=lower.clone().normalize();
  const cross=u.clone().cross(v).normalize();
  const line=wrist.clone().sub(shoulder).normalize();
  const {fabric}=tailor(body,p=>{
    const pt=new V(...p),d=pt.distanceTo(shoulder);
    if(d<.128)return [1,base,smooth(.03,.128,d)];
    return [base,base+1,smooth(-.055,.055,pt.sub(elbow).dot(line))];
  });
  // Round the shoulder and keep the elbow a continuous bend. The
  // section rotates gradually from the upper arm into the forearm.
  function row(f,r,w=0,phase=0,bend=smooth(.76,1.24,f)){
    const center=f<=1 ? shoulder.clone().addScaledVector(upper,f) : elbow.clone().addScaledVector(lower,f-1);
    const axis=u.clone().lerp(v,bend).normalize();
    const along=cross.clone().cross(axis);
    return span(portrait?28:16,t=>{
      const a=t*tau;
      // A flattened sleeve cap merges into the yoke. Ease the fabric
      // into the elbow and let the seam follow the bent arm.
      const cap=portrait ? 1-smooth(.04,.28,f) : 0;
      const d=r*(1-cap*.11)+w*Math.cos(a*3+phase);
      return center.clone().addScaledVector(cross,Math.cos(a)*d).addScaledVector(along,Math.sin(a)*d)
        .addScaledVector(axis,w*Math.sin(a*2+phase)).toArray();
    });
  }
  const rows=[[-.215,.009],[-.169,.052],[-.097,.073],[0,.084],[.085,.087],[.19,.084],
    [.265,.079],[.31,.081],[.395,.074],[.49,.072],[.59,.069],[.66,.066],[.724,.073],
    [.77,.068],[.829,.063],[.885,.069],[.945,.066],[1,.067],[1.054,.067],[1.119,.064],
    [1.158,.059],[1.213,.063],[1.28,.061],[1.358,.058],[1.435,.056],[1.51,.059],
    [1.562,.052],[1.62,.057],[1.68,.05],[1.72,.047],[1.75,.039]]
    .map(([f,r],i)=>row(f,r,i>9 ? .004 : .001,side*i*1.32));
  fabric(rows,coat);
  // Binding follows the slope of the deltoid instead of floating at a
  // fixed chest-space height. Endpoints turn into the adjoining fabric.
  fabric([row(-.217,.007),row(-.169,.055),row(-.097,.076),row(0,.087),
    row(.085,.09),row(.18,.087),row(.2,.083)],shell.panel);
  fabric([row(.135,.089),row(.153,.089)],tone(coat,.8));
  if(portrait){
    // Double topstitching along the outside and a gusset at the elbow.
    const seam=(f,r,angle,width)=>span(3,j=>{
      const axis=u.clone().lerp(v,smooth(.76,1.24,f)).normalize();
      const origin=f<=1?shoulder.clone().addScaledVector(upper,f):elbow.clone().addScaledVector(lower,f-1);
      const theta=angle+(j-.5)*width;
      return origin.addScaledVector(cross,r*Math.cos(theta)).addScaledVector(cross.clone().cross(axis),r*Math.sin(theta)).toArray();
    });
    const a=Math.atan2(side*cross.clone().cross(u).z,side*cross.z);
    for(const offset of [-.047,.047]){
      fabric([[.38,.082],[.49,.079],[.57,.074],[.66,.072],[.72,.077],[.78,.072],[.83,.069]]
        .map(([f,r])=>seam(f,r,a+offset,.028)),tone(coat,1.45),0,false);
    }
    for(const f of [.84,1.11,1.35]){
      const r=f<1?.069:f<1.2?.066:.06;
      fabric([row(f-.052,r-.006),row(f,r+.003,.004,side),row(f+.025,r-.003)],tone(coat,.91));
    }
  }
  const a=Math.atan2(side*cross.clone().cross(u).z,side*cross.z);
  function badge(f0,f1,r,w,dye,wing=0){
    fabric(span(4,i=>span(6,j=>{
      const f=f0+(f1-f0)*i+wing*(1-Math.abs(2*j-1)),t=a+(j-.5)*w;
      const d=r+.004*Math.sin(Math.PI*i)*Math.sin(Math.PI*j);
      return shoulder.clone().addScaledVector(upper,f).addScaledVector(cross,Math.cos(t)*d)
        .addScaledVector(cross.clone().cross(u),Math.sin(t)*d).toArray();
    })),dye,0,false);
  }
  badge(.19,.371,.084,1.015,tone(coat,.45));
  if(shell.hawk){
    badge(.212,.241,.089,.86,'#b1c4ca',.052);
    badge(.273,.3,.089,.62,shell.tab,.043);
  }else{
    badge(.231,.266,.088,.83,shadeTab(shell.tab));
    badge(.269,.323,.088,.61,shell.panel);
  }
  fabric([row(.36,.076),row(.38,.08),row(.516,.077),row(.535,.071)],tone(coat,.48));
  fabric([row(.395,.081),row(.432,.081)],shell.tab);
  fabric([row(1.565,.052),row(1.578,.058),row(1.619,.058),row(1.645,.051)],shell.panel);
}

export function issueTrousers(body,base,z,side,legs,pockets,custom=false) {
  const {fabric,ring,panel}=tailor(body,([,y])=>y>.775
    ? [base,0,smooth(.775,.92,y)]
    : [base+1,base,smooth(.381,.526,y)]);
  const rows=[
    [.167,.053,.055],[.184,.068,.07],[.2,.075,.074],[.213,.071,.073],
    [.228,.078,.077],[.249,.068,.069],[.27,.073,.07],[.28,.067,.065],
    [.308,.074,.07],[.339,.079,.073],[.357,.074,.072],[.377,.078,.07],
    [.395,.073,.069],[.415,.071,.068],[.448,.074,.068],[.47,.073,.069],
    [.493,.077,.073],[.514,.072,.071],[.529,.079,.074],[.547,.082,.076],
    [.573,.08,.076],[.597,.086,.079],[.624,.09,.082],[.66,.093,.085],
    [.692,.096,.086],[.713,.097,.087],[.731,.096,.086],[.749,.101,.088],
    [.776,.104,.09],[.813,.108,.092],[.846,.106,.091],[.882,.099,.087],[.901,.075,.06]
  ].map(([y,x,w],i)=>{
    const cx=.011*Math.sin(9*(y-.3))-.01*Math.exp(-((y-.326)**2)/.003);
    return ring(y,cx,z,x,w,i<11||i>15&&i<23 ? .005 : .002,i*1.874+side,20);
  });
  fabric(rows,legs);
  const outside=side*Math.PI/2;
  panel(rows.slice(2,-1),outside-.065,outside+.065,.004,tone(legs,.65));
  // Bellows pocket, overlapping flap and a small woven pull tab.
  if(!custom){
    panel(rows.slice(20,27),outside-.868,outside+.868,.027,pockets.panel);
    panel(rows.slice(23,28),outside-.877,outside+.877,.032,tone(legs,1.2));
    panel(rows.slice(22,26),outside-.115,outside+.115,.034,shadeTab(pockets.tab));
  }
  panel(rows.slice(11,19),-1.025,1.025,.016,pockets.panel);
  if(custom)return;
  const knee=(height,radius,angle=.77)=>span(12,t=>{
    const a=(t-.5)*angle*2;
    return [.012+radius*Math.cos(a),height+.005*Math.cos(a*2),z+radius*.95*Math.sin(a)];
  });
  fabric([knee(.385,.067,.65),knee(.399,.095),knee(.445,.099),knee(.494,.096),
    knee(.507,.067,.65)],tone(legs,.46),0,false);
  for (const h of [.416,.445,.474]) {
    const ribs=[-.009,-.005,.005,.009].map((dy,i)=>knee(h+dy,i===0||i===3 ? .093 : .103,.68)
      .map(([x,y,Z],j)=>[x-(j===0||j===12 ? .014 : 0),y,Z]));
    fabric(ribs,tone(legs,.81),0,false);
  }
  fabric([ring(.245,0,z,.077,.076),ring(.251,0,z,.08,.078),
    ring(.271,0,z,.08,.078),ring(.274,0,z,.074,.073)],pockets.panel);
}

export function issueBoot(body,base,z,side,sole,cut='feet-issue') {
  const mountain=cut==='feet-mountain', foundry=cut==='feet-mill', deck=cut==='feet-ferry';
  const {fabric,panel}=tailor(body,([,y])=>[base+2,base+1,smooth(.079,.17,y)]);
  // A wider ball and asymmetric toe, a drawn-in waist and a rounded
  // heel. The undercut arch lifts the midsole off the ground.
  function shoe(y,back,front,width,arch=0) {
    return span(24,t=>{
      const a=t*tau, q=Math.cos(a), s=Math.sin(a);
      const x=(front+back+(front-back)*Math.sign(q)*Math.abs(q)**.96)/2;
      const w=width*(1+.075*q-.17*Math.exp(-((x-.022)**2)/.0008));
      const lift=arch*Math.exp(-((x-.024)**2)/.00072)+.006*Math.max(0,q)**6;
      return [x,y+lift,z+w*Math.sign(s)*Math.abs(s)**.79-side*.007*Math.max(0,q)**3];
    });
  }
  const tread=[shoe(.006,-.078,.176,.056,.014),shoe(.014,-.08,.18,.06,.011),
    shoe(.023,-.08,.18,.061,.007),shoe(.027,-.079,.179,.06,.006)];
  fabric([shoe(.009,.04,.041,.001),tread[0]],rubber,1);
  fabric(tread,'#171918',1);
  fabric([tread[3],shoe(.031,-.08,.18,.061,.006),shoe(.035,-.077,.178,.059,.005)],
    deck ? sole.tab : '#393732',1);
  body.bone=base+2;
  for(const [x,w] of [[-.062,.045],[-.044,.077],[-.026,.086],[.067,.087],
    [.087,.098],[.107,.1],[.127,.088],[.147,.069],[.163,.042]])
    body.box(x,.007,z,.014,.014,w,rubber);

  // Follow the instep from the toe spring into a padded ankle. Each
  // successive row also supplies the actual surface for the laces.
  const upper=[shoe(.032,-.077,.177,.059,.005),shoe(.044,-.076,.175,.059),
    shoe(.054,-.075,.169,.058),shoe(.064,-.074,.155,.058),shoe(.072,-.073,.138,.057),
    shoe(.081,-.072,.117,.056),shoe(.092,-.07,.098,.055),shoe(.105,-.068,.084,.054),
    shoe(.119,-.066,.075,.053),shoe(.134,-.064,.068,.054),shoe(.15,-.063,.062,.055),
    shoe(.166,-.065,.059,.057),shoe(.194,-.064,.056,.058)];
  fabric(upper,sole.panel,.69);
  const guard=foundry ? sole.tab : mountain ? rubber : tone(sole.panel,.76);
  // Curved cap, stitched heel counter and two quarters. Reuse the upper
  // profile so trims cannot protrude as rectangular blocks on smaller cuts.
  panel(upper.slice(0,foundry||mountain?6:5),-1.18,1.18,.0026,guard,.72);
  panel(upper.slice(0,9),2.35,3.93,.0035,guard,.76);
  for (const s of sides) {
    const angle=s*1.83;
    panel(upper.slice(1,10),angle-.71,angle+.71,.002,tone(sole.panel,1.21),.67);
    panel(upper.slice(2,9),angle-.54,angle-.46,.0035,tone(sole.tab,.27),.5);
  }
  fabric([shoe(.151,-.064,.062,.056),shoe(.159,-.068,.064,.06),
    shoe(.18,-.069,.062,.061),shoe(.19,-.065,.057,.059)],deck||sole.pattern ? sole.tab : rubber,.56);

  const rows=upper.slice(5,11);
  panel(rows,-.5,.5,.003,tone(sole.panel,.64),.54);
  // Along the front of each ring the sign of the lateral offset
  // selects the facing. Matching vertices keep the brass eyelets seated.
  const at=(row,s)=>row[s>0?2:22];
  for(const s of sides) {
    panel(rows,s*.54-.24,s*.54+.24,.004,tone(sole.panel,1.34),.58);
    for(const row of rows) {
      const [x,y,Z]=at(row,s);
      const loop=(r,d)=>span(6,t=>[x+d-.52*r*Math.cos(t*tau),y+r*Math.cos(t*tau),Z+r*Math.sin(t*tau)]);
      fabric([loop(.0048,.002),loop(.004,.005),loop(.002,.005)],'#706550',1);
    }
    for(let i=1;i<rows.length;i++){
      const a=at(rows[i-1],-s),b=at(rows[i],s);
      const sections=span(6,t=>{
        const zAt=a[2]+(b[2]-a[2])*t;
        const bow=Math.sin(t*Math.PI);
        // Interpolate the tongue height between eyelet rows.
        const rise=(rows[i-1][0][0]-a[0])*(1-t)+(rows[i][0][0]-b[0])*t;
        const x=a[0]+(b[0]-a[0])*t+.005+(rise+.002+s*.002)*bow;
        return span(5,j=>[x+.0021*Math.cos(j*tau),
          a[1]+(b[1]-a[1])*t-.0021*s*Math.sin(j*tau),zAt]);
      });
      fabric(sections,tone(sole.tab,.35),.45);
    }
  }
}

export function parkaSkirt(body,coat,shell){
  const {ring,fabric,panel}=tailor(body,([,y])=>[0,1,smooth(.9,1.1,y)]);
  const rows=[[.702,.142,.205],[.713,.15,.214],[.731,.149,.212],[.742,.15,.213],
    [.756,.149,.212],[.792,.149,.211],[.833,.151,.208],[.855,.15,.207],
    [.868,.148,.206],[.884,.146,.2],[.901,.138,.184],[.932,.12,.165]]
    .map(([y,x,z],i)=>ring(y,-.003,0,x,z,.004,i*.52,36));
  fabric(rows,coat);
  panel(rows.slice(0,3),.01,tau-.01,.003,tone(coat,.54));
  panel(rows,-.086,.086,.006,shell.panel);
  for(const angle of [-.71,.71]){
    panel(rows.slice(3,9),angle-.43,angle+.43,.015,tone(coat,.84));
    panel(rows.slice(6,10),angle-.46,angle+.46,.022,shell.panel);
    panel(rows.slice(5,9),angle-.06,angle+.06,.024,shadeTab(shell.tab));
  }
}
