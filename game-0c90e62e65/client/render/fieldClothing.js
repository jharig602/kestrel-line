// Cloth for non-player field roles. Garments are shaped around the same
// pelvis, shoulder and boot positions as the articulated player outfit.
import {THREE as T} from './surface.js';
import {tailor} from './operatorClothing.js';
const V=T.Vector3, tau=Math.PI*2;
const sides=[-1,1],span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const smooth=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi);
const tone=(c,k)=>new T.Color(c).multiplyScalar(k);
const blend=(c,a,t)=>new T.Color(c).lerp(new T.Color(a),t);
const web='#2e3330',iron='#565953',hide='#4b392e',brass='#9a8b68',sole='#212424';

// Adjacent sewn sections share their boundary rings. A stripe replaces
// the cloth between two rows so no coplanar triangles fight for depth.
function bands(fabric,rows,dye,strips){
  let index=0;
  for(const [i,j,colour] of strips){
    if(index<i)fabric(rows.slice(index,i+1),dye);
    fabric(rows.slice(i,j+1),colour);
    index=j;
  }
  if(index<rows.length-1)fabric(rows.slice(index),dye);
}

// The jacket belongs to the torso above the belt. Weight the skirt to
// the hips so a long coat can move with the stride without rotating up
// with the gun. Front openings follow each actual cloth ring.
export function fieldCoat(b,{coat,legs,trim,kind,cut,rig,bag,uniform,leader}){
  const {ring,fabric,panel}=tailor(b,([,y])=>[0,1,smooth(.875,1.108,y)]);
  const local=kind==='scav',guard=kind==='guard',long=cut==='long',parka=cut==='parka',
    bib=cut==='overalls',jumper=cut==='jumper',quilt=cut==='puffer',anorak=cut==='anorak';
  const seam=tone(coat,.47),binding=tone(coat,.7),pale=blend(coat,trim,.39);
  const base=long?.546:parka?.695:quilt?.798:jumper?.847:.835;
  const row=(h,w,d,i)=>ring(h,h>1.31?-.009:0,0,w,d,.0033,i*.91,20);
  const waist=long?.148:parka?.142:quilt?.157:.133;
  const bottom=[[.773,.074,.078],[.802,.118,.159],[.839,.132,.175],[.909,.122,.164]];
  const lining=leader&&(long||parka)?.89:1;
  fabric(bottom.map(([y,x,z],i)=>row(y,x*lining,z*lining,i)),legs);
  const foot=long?.218:parka?.212:quilt?.196:.181;
  const hem=[[base,waist-.018,foot-.013],[base+.009,waist,foot],
    [base+.025,waist+.004,foot+.004],[base+.04,waist,foot]];
  // The rail coat's two reflective tapes turn with the skirt. Stitch
  // into the fabric itself so no second hem can pass through a fold.
  const rail=leader==='switcher';
  if(rail)hem.push([.626,.151,.216],[.643,.155,.219],[.677,.155,.219],
    [.701,.153,.217],[.73,.153,.216],[.746,.151,.213]);
  if(long||parka)hem.push([.774,.149,.198],[.814,.15,.192]);
  const upper=[[.899,.136,.177],[.92,.132,.172],[.948,.127,.166],
    [.98,.132,.175],[1.014,.143,.171],[1.036,.138,.167],[1.058,.13,.171],
    [1.086,.137,.176],[1.119,.13,.171],[1.15,.133,.177],[1.189,.139,.191],
    [1.221,.139,.195],[1.265,.14,.199],[1.302,.136,.207],
    [1.331,.123,.213],[1.354,.113,.218],[1.378,.101,.21],[1.393,.09,.173],
    [1.407,.078,.132],[1.418,.061,.066]];
  const bottomRows=hem.map(([h,w,d],i)=>row(h,w,d,i).map(([x,y,z])=>{
    if(leader&&long){
      const fold=Math.max(0,Math.cos(Math.atan2(z,x)))**8;
      return [x+.004*Math.cos(z*53),y+fold*.114*(1-smooth(.546,.82,h)),z];
    }
    const split=long?Math.max(0,x/.15)**15:0;
    return [x+.006*Math.cos(z*53),y+split*(.162-.034*i),z];
  }));
  const trunk=upper.map(([h,w,d],i)=>row(h,w,d,i));
  let rows=[...bottomRows,...trunk];
  if(quilt){
    const padded=[];
    for(let j=0;j<6;j++){
      const y=.838+.085*j,r=rig?.126:.146;
      const half=rig?.164:.183;
      for(const [dh,fill] of [[0,0],[.01,.012],[.041,.023],[.068,.017],[.081,.002]]){
        const loft=fill*(rig?.32:1);
        padded.push(row(y+dh,r+loft,half+loft+j*.003,j).map(([x,h,z])=>
          [x,h+.011*Math.sin(z*22+j*.17),z]));
      }
    }
    rows=[...bottomRows,...padded,...trunk.slice(-5)];
  }
  const denim=blend(legs,'#324759',.33);
  const strips=bib?[[0,6,denim]]:[[0,2,jumper?seam:binding]];
  if(rail)strips.push([4,5,'#573724'],[5,6,'#e3dfbf'],[6,7,'#573724'],
    [7,8,'#d1c8aa'],[8,9,'#573724']);
  if(leader==='concierge'||leader==='registrar'){
    strips.splice(0,1,[0,1,'#1f2228'],[1,2,leader==='registrar'?'#44506b':'#c19a54']);
  }
  if(quilt)for(let i=4;i<34;i+=5)strips.push([i,i+1,binding]);
  if(jumper)for(const i of [6,8,10])strips.push([i,i+1,i===8?pale:seam]);
  bands(fabric,rows,coat,strips);
  for(const s of sides) {
    const a=s*2.31;
    panel(rows,a-.029,a+.029,.004,seam);
    if(!rig&&!quilt&&!bib){
      const c=s*.87;
      panel(trunk.slice(1,9),c-.29,c+.29,.012,binding);
      panel(trunk.slice(5,9),c-.30,c+.30,.016,coat);
      panel(trunk.slice(6,8),c-.254,c+.254,.019,seam);
    }
  }
  // Neck bands differ by cut. Close their upper edges into the neck.
  const collar=jumper?1.468:guard?1.451:1.429;
  const neck=[[1.369,.083,.106],[1.391,.11,.129],[1.414,.104,.113],
    [collar-.006,.095,.095],[collar,.089,.093],[collar-.008,.07,.074],[1.401,.056,.059]]
    .map(([h,x,z],i)=>row(h,x,z,i));
  const welt=jumper?seam:guard?'#292329':tone(coat,.46);
  const liner=parka?[[1,3,blend(brush,coat,.38)]]:[];
  bands(fabric,neck,guard?'#3b2524':jumper?coat:binding,[...liner,[3,4,welt]]);
  if(!bib&&!jumper&&!anorak){
    const start=long?1:0;
    const all=rows.slice(start);
    panel(all,-.129,.129,.01,binding);
    panel(all,-.035,.035,.012,quilt?'#403836':web,.65);
  }
  if(!local){
    const shoulder=guard?'#3a2628':uniform[2];
    panel(trunk.slice(13),.07,tau-.07,.006,shoulder);
    // Shaped duty belt with leather holster loops and recessed clasp.
    const belt=[.903,.912,.951,.958].map((h,j)=>ring(h,0,0,j===1||j===2?.144:.135,j===1||j===2?.18:.172));
    fabric(belt,guard?web:hide);
    for(const a of [-2.6,-1.58,-.85,.8,1.51,2.6])panel(belt,a-.083,a+.083,.008,iron);
    b.bone=0;
    b.box(.146,.93,0,.016,.044,.076,web);b.box(.157,.93,0,.008,.026,.052,brass);
    if(!rig)for(const s of sides){
      const c=.59*s;
      panel(trunk.slice(8,15),c-.397,c+.397,.016,shoulder);
      panel(trunk.slice(11,15),c-.409,c+.409,.022,coat);
    }
  }else if(parka){
    // Broad storm fly, deep hem, under-hood lining and twin dump pockets.
    panel(rows,-.247,.173,.016,coat);
    panel(rows,.116,.165,.022,seam);
    for(const s of sides){
      panel(rows.slice(1,10),s*.79-.37,s*.79+.37,.022,coat);
      panel(rows.slice(6,10),s*.79-.39,s*.79+.39,.03,binding);
    }
  }else if(quilt){
    for(const s of sides)panel(rows.slice(5,14),.95*s-.08,.95*s+.08,.013,seam);
    panel(rows.slice(29,37),.1,tau-.1,.004,blend(coat,web,.32));
  }else if(anorak){
    // Pullover, storm yoke and a single pleated pouch across the front.
    panel(trunk.slice(10,18),-.995,.995,.01,pale);
    panel(trunk.slice(11,13),-1.01,1.01,.016,trim);
    panel(trunk.slice(9,18),-.086,.086,.017,seam);
    if(!rig){
      panel(trunk.slice(1,10),-.793,.793,.021,binding);
      panel(trunk.slice(4,10),-.828,.828,.028,coat);
      panel(trunk.slice(7,9),-.74,.74,.031,web);
    }
  }else if(jumper){
    for(const j of [10,12])panel(trunk.slice(j,j+3),.007,tau-.007,.004,j===10?binding:pale);
    for(let i=0;i<24;i++)panel(bottomRows,i*tau/24-.035,i*tau/24+.035,.003,seam);
  }else if(bib){
    // Bib panel passes behind actual carried gear. Both suspenders wrap
    // over the shoulder and anchor in the back of the waistband.
    if(!rig){
      panel(trunk.slice(0,13),-.941,.941,.019,denim);
      panel(trunk.slice(6,12),-.54,.54,.027,tone(denim,.78));
      panel(trunk.slice(9,12),-.58,.58,.031,denim);
    }
    for(const s of sides){
      const strap=[[-.098,1.01,.126],[-.121,1.24,.113],[-.069,1.373,.115],
        [-.014,1.405,.12],[.049,1.395,.121],[.106,1.333,.104],[.126,1.22,.094]];
      const band=(hue,w,r)=>{
        const belt=strap.map(([x,y,z])=>span(4,t=>[x+r*Math.sign(x),y+.006+r,z*s+w*(.5-t)]));
        fabric(belt,hue,0,false);
      };
      band(denim,.043,.005);band(tone(denim,1.28),.03,.006);
      b.bone=1;b.box(.132,1.252,s*.093,.012,.035,.051,iron);b.box(.14,1.252,s*.093,.005,.021,.032,brass);
    }
  }else if(long){
    // Stitched double-breasted front, split hem, folded lapels and
    // button rows. Weight the lower fasteners to the pelvis.
    panel(rows.slice(1),-.69,.325,.015,binding);
    for(const s of sides){
      const lapel=[[1.109,.142,.009],[1.197,.154,.042],[1.294,.14,.089],
        [1.344,.117,.122],[1.403,.068,.099]].map(([h,x,z])=>span(6,t=>[
          x+.019*Math.sin(Math.PI*t),h+.021*t, s*z+(t-.5)*.065]));
      fabric(lapel,seam,0,false);
      for(const y of [.852,.948,1.044,1.14]){
        if(rig&&y>.884)continue;
        b.bone=y<1?0:1;
        b.bar([.12,y,s*.052],[.151,y,s*.052],.019,hide);
      }
    }
  }
}
const brush='#9b8a72';

export function fieldSleeve(b,base,S,E,H,s,{cut,coat,kind,uniform,trim,leader,rig}){
  const start=new V(...S),elbow=new V(...E),end=new V(...H);
  const upper=elbow.clone().sub(start),lower=end.clone().sub(elbow);
  const u=upper.clone().normalize(),v=lower.clone().normalize(),cross=u.clone().cross(v).normalize();
  const axis=end.clone().sub(start).normalize();
  const {fabric}=tailor(b,p=>{
    const pt=new V(...p),d=pt.distanceTo(start);
    if(d<.128)return [1,base,smooth(.023,.128,d)];
    return [base,base+1,smooth(-.048,.048,pt.sub(elbow).dot(axis))];
  });
  const guard=kind==='guard',local=kind==='scav',padded=cut==='puffer';
  const paddedGuard=leader&&rig==='rig-revetment';
  function ring(f,r){
    const c=f<=1?start.clone().addScaledVector(upper,f):elbow.clone().addScaledVector(lower,f-1);
    const dir=u.clone().lerp(v,smooth(.77,1.23,f)).normalize();
    const across=cross.clone().cross(dir);
    return span(12,t=>{
      const a=t*tau,d=r+.0032*Math.sin(4*a+f*32);
      const p=c.clone().addScaledVector(cross,d*Math.cos(a)).addScaledVector(across,d*Math.sin(a))
        .addScaledVector(dir,.0037*Math.sin(3*a+f*41)).toArray();
      if(paddedGuard){
        // The rigid three-piece shoulder tapers toward the neck. Tuck
        // the quilted sleeve under its lip, easing back out below it.
        const q=smooth(1.19,1.27,p[1]),top=smooth(1.27,1.382,p[1]);
        p[2]=s*Math.min(s*p[2],.334-q*(.075+.043*top));
      }
      return p;
    });
  }
  const rows=[[-.216,.009],[-.156,.051],[-.079,.077],[.012,.087],[.15,.084],
    [.243,.078],[.351,.081],[.476,.073],[.561,.068],[.644,.074],[.726,.067],
    [.791,.071],[.883,.064],[.978,.068],[1.03,.064],[1.117,.059],[1.204,.066],
    [1.263,.058],[1.351,.062],[1.443,.055],[1.504,.061],[1.583,.052],[1.665,.052],[1.742,.041]];
  const rings=rows.map(([f,r],j)=>{
    const radius=r+(padded&&j>2&&j<22?(j%3===0?.021:.008):cut==='parka'?.006:0);
    return ring(f,paddedGuard?radius*(.67+.33*smooth(.19,.49,f)):radius);
  });
  const dye=cut==='overalls'?blend(coat,trim,.3):coat;
  const strips=[];
  if(!local){
    strips.push([0,4,uniform[2]],guard?[10,15,'#402629']:[11,14,uniform[2]]);
    if(!paddedGuard)fabric([ring(.21,.086),ring(.238,.087)],guard?'#251f20':uniform[3]);
  }else if(cut==='anorak'||cut==='jumper'){
    for(const j of cut==='anorak'?[6]:[5,7])strips.push([j,j+1,blend(coat,trim,.61)]);
  }else if(padded){
    for(const j of [4,7,10,13,16,19])strips.push([j,j+1,tone(coat,.68)]);
  }
  if(local&&!leader){
    // Replace any quilt seam beneath the braid before stitching in order.
    for(let j=strips.length-1;j>=0;j--)if(strips[j][0]<12&&strips[j][1]>8)strips.splice(j,1);
    strips.push([8,11,'#8a492f'],[11,12,'#dbba85']);
    strips.sort((a,b)=>a[0]-b[0]);
  }
  bands(fabric,rings,dye,strips);
  if(leader==='switcher'){
    // Two bands turn around the actual arm, including the cloth folds.
    for(const i of [5,8])fabric(rings.slice(i,i+2).map((_,j)=>ring(rows[i+j][0],rows[i+j][1]+.003)),'#e3dfbf');
  }else if(leader==='warden'){
    for(const [f,r] of [[.41,.079],[.49,.077],[1.33,.065],[1.43,.061]]){
      fabric([ring(f-.02,r),ring(f,r+.005),ring(f+.035,r+.004),ring(f+.045,r)],'#383736');
    }
  }else if(leader==='forester'){
    const leather=[ring(1.28,.067),ring(1.31,.07),ring(1.43,.061),ring(1.59,.058)];
    fabric(leather,'#583e29');
    fabric([ring(1.47,.063),ring(1.5,.064),ring(1.53,.062)],'#32261f');
  }
  const cuff=[ring(1.557,.057),ring(1.574,.061),ring(1.662,.058),ring(1.69,.052)];
  fabric(cuff,guard?web:tone(coat,.53));
}

export function fieldLeg(b,base,z,s,{kind,cut,legs,uniform,face,leader},foot,customBoot=false){
  const local=kind==='scav',guard=kind==='guard',work=cut==='overalls';
  const {fabric,ring,panel}=tailor(b,([,y])=>y>.75?[base,0,smooth(.769,.911,y)]:
    [base+1,base,smooth(.39,.529,y)]);
  const cloth=work?blend(legs,'#324759',.33):legs;
  const cuff=work?.252:guard?.248:.2;
  const fit=work?1.061:local?.964:1;
  const covered=leader&&(cut==='long'||cut==='parka');
  const rows=[[.167,.056,.052],[.19,.068,.066],[.205,.074,.073],[.219,.07,.068],
    [.231,.078,.071],[.249,.069,.069],[.273,.077,.074],[.3,.075,.067],[.33,.079,.07],
    [.356,.08,.072],[.382,.071,.067],[.402,.074,.068],[.427,.068,.067],
    [.46,.071,.064],[.482,.074,.068],[.502,.069,.071],[.52,.078,.074],[.543,.074,.073],
    [.581,.08,.077],[.61,.088,.081],[.66,.09,.084],[.726,.096,.086],[.772,.101,.087],
    [.819,.111,.092],[.854,.105,.09],[.891,.088,.081]].map(([y,x,d],i)=>{
      // Compress the thigh lining at the seat so the trousers stay
      // tucked inside the fitted skirt and the outside pocket is hidden.
      const f=covered?fit*(1-.19*smooth(.67,.807,y)):fit;
      return ring(y,.012*Math.sin((y-.137)*4.9),z,x*f,d*f,.0048,.8*i+s,14);
    });
  fabric(rows,cloth);
  const outer=s*Math.PI*.5;
  panel(rows.slice(2,24),outer-.05,outer+.05,.0041,tone(cloth,.63));
  if(!local||work){
    const pocket=local?tone(cloth,.73):guard?'#30282a':uniform[2];
    if(!covered){
      panel(rows.slice(17,23),outer-.819,outer+.819,.026,pocket);
      panel(rows.slice(20,24),outer-.848,outer+.848,.028,tone(cloth,1.04));
    }
    panel(rows.slice(10,18),-1.04,1.04,.016,pocket);
    if(!local){
      for(const h of [.428,.456,.484]){
        const a=span(8,t=>{
          const v=2*t-1;return [.107-.029*v*v,h-.005*v*v,z+v*.049];
        });
        fabric([a,a.map(([x,y,z])=>[x-.002,y+.01,z])],tone(pocket,1.51),.58,false);
      }
    }
  }else if((face+s+1)%3===0){
    panel(rows.slice(10,17),-.73,.991,.009,tone(cloth,.66));
  }
  if(customBoot)return;
  // A shaped last carries the toe, instep, heel and attached sole.
  const colour=foot?.c||(local?[hide,'#38322f','#4b4841'][face%3]:guard?'#282425':'#463f33');
  const boot=tailor(b,([,y])=>[base+2,base+1,smooth(.084,.168,y)]);
  const shell=[[.005,.044,.124,.054],[.016,.044,.131,.062],[.034,.044,.129,.062],
    [.041,.044,.13,.061],[.048,.045,.128,.06],[.066,.045,.126,.061],
    [.084,.037,.116,.058],[.099,.024,.093,.058],[.112,.012,.077,.057],
    [.13,.003,.065,.057],[.157,.001,.065,.056],[.168,.001,.059,.057],
    [cuff-.01,0,.062,.055],[cuff+.005,0,.065,.061],[cuff+.016,0,.056,.052]]
    .map(([h,x,r,w])=>span(16,u=>{
      const a=u*tau,c=Math.cos(a),v=Math.sin(a);
      return [x+r*Math.sign(c)*Math.abs(c)**.69,h,z+s*.004+w*Math.sign(v)*Math.abs(v)**.72*(1+.089*c)];
    }));
  boot.fabric(shell.slice(0,4),sole,.59);
  boot.fabric(shell.slice(3,5),tone(colour,1.41),.6);
  boot.fabric(shell.slice(4),colour,.67);
  boot.panel(shell.slice(4,10),-.915,.915,.008,tone(colour,.61),.59);
  boot.panel(shell.slice(6,13),-.602,.602,.006,tone(colour,1.35),.63);
  b.bone=base+2;
  for(const [x,y] of [[.133,.095],[.108,.106],[.088,.119],[.071,.133]]){
    b.bar([x-.014,y+.006,z-.029],[x+.006,y-.003,z+.03],.0059,iron);
    b.bar([x+.006,y-.003,z-.029],[x-.014,y+.006,z+.03],.0059,iron);
  }
}
