// Head dimensions are in the skin's bind pose. +X is forward and Y
// vertical. Firm features sit on joint 2. The neck blends into joint 1.
import {THREE as T} from './surface.js';
import {tailor} from './operatorClothing.js';
import {operatorHead} from './operatorHead.js';
import {districtFace} from './districtFaces.js';

const sides=[-1,1],tau=Math.PI*2, smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
const span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const tone=(c,k)=>new T.Color(c).multiplyScalar(k);
const blend=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
const knit='#262a2a';

// Height, occiput, centre front, cheek width, nasal bridge and orbital
// relief. Denser samples near the centre preserve the wings of the nose.
const head=[
 [1.421,-.051,.061,.047,0,0],[1.437,-.055,.085,.049,0,0],
 [1.447,-.057,.098,.052,0,0],[1.456,-.059,.107,.056,0,0],
 [1.468,-.063,.109,.061,0,0],[1.478,-.065,.103,.064,0,0],
 [1.486,-.067,.106,.067,0,0],[1.494,-.068,.107,.069,0,0],
 [1.503,-.073,.106,.071,0,0],[1.513,-.077,.103,.073,.002,0],
 [1.52,-.081,.1,.074,.01,0],[1.524,-.084,.099,.075,.022,.002],
 [1.531,-.087,.099,.076,.032,.004],[1.539,-.09,.099,.077,.031,.006],
 [1.548,-.094,.1,.078,.021,.006],[1.557,-.098,.101,.079,.016,.001],
 [1.565,-.1,.101,.079,.014,-.0025],[1.574,-.102,.1,.079,.011,-.0025],
 [1.581,-.103,.104,.08,.009,-.002],[1.588,-.103,.108,.081,.006,.002],
 [1.596,-.102,.108,.081,.004,.001],[1.615,-.099,.104,.08,.001,0],
 [1.638,-.088,.093,.075,0,0],[1.658,-.072,.076,.064,0,0],
 [1.672,-.049,.057,.048,0,0],[1.681,-.027,.032,.028,0,0],
 [1.684,-.001,.005,.003,0,0]];
function portrait(b,{skin,hair,face,helm,eye,ear,mask,cut,kind,leader,inspection}) {
  const fine=inspection && !leader;
  const {fabric}=tailor(b,([,y])=>[1,2,smooth(1.395,1.459,y)]);
  const exposed=!!leader&&!helm;
  // Individual jaw width and cheek profile for uncovered faces.
  const breadth=leader==='flint'?1.054:leader==='concierge'?.951:leader==='reed'?.976:1;
  const chin=leader==='forester'?1.09:leader==='registrar'?1.06:leader==='reed'?.914:1;
  const width=breadth*(.963+((face>>>5)%9)*.009);
  const jaw=chin*(fine ? .88+((face>>>11)%6)*.038 : .92+((face>>>11)%6)*.026);
  // Evaluate the same curved surface for the skin and the edges of
  // the eyelids, brows and lips. Interpolate across the original head
  // sections so headgear keeps its original fit.
  const section=y=>{
    let j=0;
    while(j<head.length-2 && head[j+1][0]<y)j++;
    const l=head[Math.max(j-1,0)],a=head[j],b=head[j+1],r=head[Math.min(j+2,head.length-1)];
    const span=b[0]-a[0],u=(y-a[0])/span;
    return a.map((v,k)=>v+(b[k]-v)*u*u*(3-2*u)+span*u*(1-u)*(
      (1-u)*(b[k]-l[k])/(b[0]-l[0])-u*(r[k]-a[k])/(r[0]-a[0])));
  };
  const bell=(x,r)=>Math.exp(-x*x/(r*r));
  const half=(y,r)=>r*width*(1+(jaw-1)*(1-smooth(1.462,1.532,y)));
  const bridgeSize=.9+.024*((face>>>13)%7);
  const structure=(y,z,front)=>{
    const d=Math.abs(z),cheek=d-.043;
    const crease=d-.017-(1.524-y)*.37;
    return front*(
      .010*bell(cheek,.031)*bell(y-1.539,.034)
      +.0036*bell(d-.049,.017)*bell(y-1.552,.018)
      +.001*bell(d-.032,.021)*bell(y-1.555,.011)
      -.0004*bell(d-.031,.02)*bell(y-1.564,.006)
      -.0019*bell(d-.039,.015)*bell(y-1.506,.013)
      +.007*bell(d-.038,.032)*bell(y-1.589,.016)
      +.0065*bell(d-.053,.03)*bell(y-1.566,.025)
      -.0025*bell(d-.033,.016)*bell(y-1.571,.009)
      +.0065*bell(d-.014,.006)*bell(y-1.525,.006)
      +.0042*bell(z,.005)*bell(y-1.523,.005)
      +.003*bell(d-.007,.006)*bell(y-1.516,.009)
      -.0018*bell(d-.018,.003)*bell(y-1.523,.005)
      -.0014*bell(crease,.0041)*bell(y-1.507,.017)
      +.003*bell(d-.014,.018)*bell(y-1.494,.019)
      -.0016*bell(z,.003)*bell(y-1.508,.009)
      +.0015*bell(z,.021)*bell(y-1.466,.008)
      +.0013*Math.sin(53*z)*bell(y-1.531,.06));
  };
  const feature=(row,a)=>{
    const [y,x0,x1,r,nose,relief]=row,cos=Math.cos(a),q=Math.sin(a);
    const z=fine ? q*half(y,r) : r*q*width*(1+(jaw-1)*(1-smooth(1.462,1.532,y)));
    const front=Math.max(0,cos);
    const orbit=Math.exp(-(((Math.abs(z)-.034)/.021)**2));
    const lift=.0007*Math.sin(a*2)*smooth(1.553,1.571,y)*(1-smooth(1.59,1.608,y));
    const bridge=fine ? nose*bridgeSize*front**(39+35*smooth(1.529,1.56,y))
      : nose*front**(y<1.54?48:75);
    const ala=(fine ? .006 : .011)*Math.exp(-(((Math.abs(z)-.013)/.006)**2)-((y-1.527)/.006)**2)*front;
    // The base of the nose needs its own local relief. A change to
    // the radius of an entire ring would put a ridge across the cheek.
    if(!fine)return [(x0+x1)*.5+(x1-x0)*.5*cos+bridge+ala+relief*orbit*front,y+lift,z];
    const middle=1-smooth(.016,.042,Math.abs(y-1.521));
    const chin=1-smooth(.006,.021,Math.abs(y-1.479));
    const base=x1+(.102-x1)*middle+(.106-x1)*.58*chin;
    const x=(x0+base)*.5+(base-x0)*.5*cos+bridge+ala+relief*orbit*front*(1-middle);
    return [x+structure(y,z,front),y,z];
  };
  const dense=fine ? head.slice(0,-1).flatMap((r,i)=>{
    const n=i<21 ? 4 : 2;
    return Array.from({length:n},(_,k)=>section(r[0]+(head[i+1][0]-r[0])*k/n));
  }).concat([head.at(-1)]) : head;
  const rows=dense.map(r=>span(fine?112:36,u=>feature(r,tau*u-.685*Math.sin(tau*u))));
  const start=b.p.length;
  fabric(rows,skin,2);
  // A beard follows the contour of the jaw, thinning to stubble along
  // the cheeks. Skin remains visible on the central lips and philtrum.
  const beard=leader==='forester'||leader==='flint'?1:leader==='concierge'?.18:leader==='reed'?.39:kind==='contractor'?.98:cut==='overalls'?.88:[.18,.83,.47,.96][face%4];
  const h=leader==='forester'?new T.Color('#44372d'):leader==='flint'?new T.Color('#713e28'):leader==='registrar'?new T.Color('#44362c'):cut==='overalls'?blend(hair,'#625548',.47):new T.Color(hair);
  for(let n=start;n<b.p.length;n+=3){
    const x=b.p[n],y=b.p[n+1],z=Math.abs(b.p[n+2]);
    const beardLine=fine ? 1.509+.017*Math.cos(z*79)+.019*smooth(.05,.074,z)+.002*Math.sin(z*337+face%11)
      : 1.509+.014*Math.cos(z*82)+.017*smooth(.05,.074,z);
    const whiskers=(1-smooth(beardLine-.008,beardLine+.002,y))*smooth(-.014,.031,x);
    const mustache=smooth(1.496,1.508,y)*(1-smooth(1.509,1.516,y))*(1-smooth(.016,.034,z));
    const aroundMouth=1-(1-smooth(.016,.028,z))*(1-smooth(.005,.011,Math.abs(y-1.493)));
    const temple=(1-smooth(.02,.055,x))*smooth(1.529,1.57,y);
    const hairline=smooth(1.59+.046*smooth(.016,.1,x),1.61+.044*smooth(.016,.1,x),y);
    const coverage=Math.max(temple*.9,hairline,beard*(fine && kind==='scav' ? .26+.19*((face>>>10)%4) : 1)*Math.max(whiskers*aroundMouth,mustache));
    const amount=coverage*(fine ? .83 : .95+.05*Math.sin(y*797+z*641));
    // Second UV component is the fibre density for the portrait shader.
    if(fine)b.uv[n/3*2+1]=coverage;
    const flush=.135*Math.exp(-(((y-1.542)/.019)**2+((z-.042)/.019)**2))*smooth(.04,.06,x);
    b.c[n+1]*=1-flush;
    b.c[n+2]*=1-flush*.44;
    b.c[n]+=(h.r-b.c[n])*amount;b.c[n+1]+=(h.g-b.c[n+1])*amount;b.c[n+2]+=(h.b-b.c[n+2])*amount;
  }
  if(fine){
    const surface=(y,z,relief=0)=>{
      const row=section(y);
      const x=feature(row,Math.asin(T.MathUtils.clamp(z/half(y,row[3]),-1,1)))[0];
      return [x+relief,y,z];
    };
    inspectionFeatures(fabric,surface,{skin,hair:h,face,ear,eye,mask,helm,cut});
    return;
  }
  if(exposed){
    // Closely cut sideburns join the upper ear to the hat. The occipital
    // hairline tapers behind the ears, leaving the nape visible.
    const locksAt=(i,r)=>span(40,t=>{
      const j=t*40,temple=1.21-.20*smooth(13,20,i);
      const a=temple+(tau-2*temple)*t;
      const [x,y,z]=feature(head[i],a);
      const depth=r+.0008*Math.cos(j*3.7)-(j===0||j===40?.002:0);
      const fade=1-smooth(13,19,i);
      const rise=.018*Math.sin(1.9*a)**2-.008*Math.cos(4*a);
      return [x+depth*Math.cos(a),y+.001*Math.sin(j*2.8)+fade*rise,z+depth*Math.sin(a)];
    });
    fabric([locksAt(13,.0008),locksAt(14,.003),locksAt(17,.004),locksAt(20,.005),locksAt(23,.002)],h,2,false);
    if(leader==='forester'||leader==='flint'){
      // Beard volume follows the jaw and recedes beside the mouth.
      const full=leader==='forester',hang=full?.021:.009;
      const beardRow=(i,depth,sag)=>span(36,t=>{
        const a=(t-.5)*3.45,[x,y,z]=feature(head[i],a);
        const w=(depth+.0014*Math.sin(t*157+i*.19))*(full?1:.65);
        return [x+Math.cos(a)*w,y-sag*(.7+.3*Math.cos(2*a))+.002*Math.sin(161*t),z+Math.sin(a)*w];
      });
      const jawRows=[beardRow(0,-.006,0),beardRow(0,.009,hang),beardRow(1,.018,hang*.75),beardRow(3,.016,hang*.23),beardRow(5,.009,0)];
      fabric(jawRows,tone(h,.8),2,false);
      for(const sign of sides){
        const curl=(t,sink)=>span(14,u=>{
          const k=sign>0?u:1-u,a=sign*(.25+1.32*k);
          const [x,y,z]=feature(head[5],a);
          const depth=(.009+.002*Math.sin(k*63))*(full?1:.65)-sink;
          const edge=.006+.065*k*k+.012*Math.sin(k*4.3)+.002*Math.sin(63*k);
          return [x+Math.cos(a)*depth,y+t*edge,z+Math.sin(a)*depth];
        });
        fabric([curl(-.26,0),curl(.9,0),curl(1,.003),curl(1.04,.011)],h,2,false);
        const moustache=(v,x)=>span(14,u=>{
          const k=sign>0?u:1-u;
          return [x-.012*k*k,1.507-.013*k*k+v*(1.18-k*.4),sign*(.001+.034*k)];
        });
        fabric([moustache(-.007,.11),moustache(-.004,.119),moustache(.003,.117),moustache(.005,.105)],tone(h,.96),2,false);
      }
    }
  }
  // A soft ear rim tapers toward the lobe. Keep it beneath the helmet.
  if(!ear&&!helm&&(exposed||cut!=='long'))for(const s of sides){
    const rim=(d,r)=>span(12,t=>{
      const a=tau*t*-s;
      return [.001+r*(.014*Math.cos(a)+.006*Math.sin(a)),1.543+.026*r*Math.sin(a),d*s];
    });
    fabric([rim(.066,1),rim(.082,1),rim(.087,.77),rim(.081,.54),rim(.08,.06)],skin,2);
  }
  if(!eye&&helm!=='helm-breaker')for(const s of sides){
    // Keep the cornea clear of the tear duct and cheek. Most of the
    // exposed globe faces forward, curving back beneath the outer lid.
    const lens=(t,r,advance=0)=>{
      const a=t*2-1,z=.033+.0158*a;
      const p=feature(head[17],Math.asin(z*s/(head[17][3]*width)));
      const globe=.1015-.0029*a-.0072*a*a;
      const x=p[0]+.001+(globe-p[0]-.001)*(1-a*a);
      return [x+advance,1.57+.00048*s+.00086*a+r*(1.031-a*a)**.78,s*z];
    };
    const narrow=leader==='reed'?.695:leader==='forester'?.72:leader==='flint'?.765:.819;
    const line=(r,d=0)=>span(14,t=>lens(s>0?t:1-t,exposed?r*narrow:r,d));
    fabric([line(-.004),line(0),line(.00415)],exposed?'#9e9383':'#cebeac',2,false);
    // Limbus, iris and pupil sit on the same arc. Match the operator's
    // coated optics material for the convex clear corneal highlight.
    const disk=(w,m,d,centre=.485,dy=.00055)=>span(10,t=>{
      const u=(2*t-1)*s;
      return lens(centre+u*w,dy+m*Math.sqrt(1.021-u*u),d);
    });
    const iris=exposed?['#674532','#5c4a37','#43504a','#663724'][face%4]:['#956342','#8b7053','#62746e','#8a5837'][face%4];
    fabric([disk(.192,-.0046,.0007),disk(.192,.0047,.0007)],'#382923',2,false);
    fabric([disk(.161,-.0042,.001),disk(.161,.0041,.001)],iris,2,false);
    fabric([disk(.085,-.0025,.0014),disk(.085,.00245,.0014)],'#221914',2,false);
    const glint=r=>disk(.04,r,.00165,.485-.068*s,.002);
    fabric([glint(-.0009),glint(.0011)],'#ece7db',3,false);
    fabric([line(-.01,-.007),line(-.0057,.0004),line(-.0039,.0006)],tone(skin,.94),2,false);
    fabric([line(.00382,.00169),line(.00521,.00166)],tone(hair,.45),2,false);
    fabric([line(.00515,.00169),line(.0088,.0019),line(.013,-.005)],tone(skin,.84),2,false);
    const brow=(dy,x)=>span(12,t=>{
      const f=s>0?t:1-t,z=.013+.046*f;
      const p=feature(head[19],Math.asin(s*z/(head[19][3]*width)));
      return [p[0]+x+.001,p[1]+dy*(1-.66*f)+.0037*Math.sin(4*f)-.0038,s*z];
    });
    if(exposed){
      fabric([line(.006,.0018),line(.009,.0019)],tone(skin,.63),2,false);
      fabric([brow(-.005,.001),brow(-.001,.0031),brow(.005,0)],tone(h,.54),2,false);
    }else fabric([brow(-.004,.001),brow(-.0006,.0028),brow(.004,0)],tone(hair,.58),2,false);
  }
  if(!mask) {
    const lip=(y,x,shape=0)=>span(16,t=>{
      const v=t*2-1;
      return [x-.0069*v*v,y+shape*(1-v*v)-.0019*v*v+.00046*Math.cos(7*v),v*.024];
    });
    const rose=blend(skin,'#8f4234',.28);
    fabric([lip(1.49,.104,-.007),lip(1.491,.11,-.003),lip(1.492,.109)],tone(rose,.85),2,false);
    fabric([lip(1.4916,.1102),lip(1.4927,.1104)],tone(rose,.26),2,false);
    fabric([lip(1.4926,.1101),lip(1.493,.111,.002),lip(1.494,.105,.005)],tone(rose,.78),2,false);
    for(const s of sides){
      const nostril=dy=>span(6,t=>[.119-.003*t,1.523+dy*(.15+Math.sin(t*Math.PI)),.011*s+.004*(2*t-1)]);
      fabric([nostril(-.001),nostril(.002)],tone(skin,.19),2,false);
    }
  }
}

// Continuous lid rims wrap onto the cheek at both corners. The iris
// and pupil are clipped by the lid opening, including at the upper lash.
function inspectionFeatures(fabric,surface,{skin,hair,face,ear,eye,mask,helm,cut}){
  const strip=(rows,c,kind=2)=>fabric(rows,c,kind,false);
  const crease=tone(skin,.47);
  for(const s of sides){
    const ordered=(n,fn)=>span(n,u=>fn(s===1?u:1-u));
    if(!ear&&!helm&&cut!=='long'){
      const rim=(d,r)=>span(26,t=>{
        const a=tau*t*-s;
        const x=(.013+.003*Math.sin(a))*Math.cos(a)-.005*Math.sin(a);
        const arc=r*Math.sin(a);
        return [.004+r*x+(d-.07)*.26,1.544+.025*arc,(d-x*.42*r+.003*arc)*s];
      });
      fabric([rim(.061,.8),rim(.074,1),rim(.081,.97),rim(.084,.84),rim(.082,.73)],skin,2);
      fabric([rim(.082,.73),rim(.077,.5),rim(.076,.08)],tone(skin,.48),2);
      // The inner ridge ends above the lobe and forks at the top.
      const helix=(d,r)=>rim(d,r).slice(1,18).map(([x,y,z],i)=>
        [x-.002, y+.003, z-s*.004*(Math.abs(i-8)/8)**3]);
      strip([helix(.077,.62),helix(.081,.46),helix(.076,.31)],tone(skin,.82));
    }
    if(eye||helm==='helm-breaker')continue;
    const iris=['#51372a','#433727','#334544','#5b3826'][face%4];
    const lid=(t,v,d=0)=>{
      const a=t*2-1,z=.0325+.0149*a;
      const rise=(1.012-a*a)**.64;
      const y=1.5685+.00035*s+.00049*a+v*rise*(.83+.055*((face>>>7)%5));
      const bulge=.0044*(1-a*a)*(1-.31*Math.min(1,(v/.004)**2));
      return surface(y,s*z,bulge+d);
    };
    const line=(v,d)=>ordered(24,t=>lid(t,v,d));
    strip([line(-.0036,.0005),line(0,.0005),line(.0042,.0005)],'#978879',2.2);
    const disk=(w,dy,d,center=.49,offset=.0008)=>ordered(18,t=>{
      const u=2*t-1;
      return lid(center+u*w,T.MathUtils.clamp(offset+dy*Math.sqrt(1.002-u*u),-.0035,.0041),d);
    });
    for(const [w,r,d,c] of [[.187,.0055,.0007,'#302a25'],[.163,.0048,.00094,iris],[.086,.0026,.00116,'#171819']])
      strip([disk(w,-r,d),disk(w,0,d),disk(w,r,d)],c,2.2);
    const light=v=>disk(.03,v,.00145,.49-.059*s,.002);
    strip([light(-.00076),light(.00076)],'#f0ece5',3);
    strip([line(-.009,-.0025),line(-.005,.0006),line(-.00355,.001)],tone(skin,.9));
    strip([line(.00315,.00155),line(.0048,.00165)],tone(hair,.22));
    strip([line(.0048,.0015),line(.0068,.00135),line(.009,-.0015)],tone(skin,.84));
    strip([line(.0086,.00012),line(.0093,.00012)],crease);
    const brow=(r,d)=>ordered(24,t=>{
      const taper=Math.sqrt(.01+Math.sin(t*Math.PI))*(1.06-.44*t);
      const y=1.582+.0011*s+.005*Math.sin(t*3.7)-.002*t+r*taper;
      return surface(y,s*(.013+.045*t),d);
    });
    strip([brow(-.005,-.001),brow(-.003,.00052),brow(.0005,.0007),brow(.003,.0006),brow(.005,-.001)],blend(hair,skin,.42),2.4);
    for(let j=0;j<24;j++){
      const a=.013+j*.0018+.0004*Math.cos(13*j);
      const stroke=(w,d)=>span(4,t=>{
        const z=a+w+t*(.001+j*.00016);
        const u=(z-.013)/.045;
        const y=1.578+.0011*s+.005*Math.sin(u*3.7)+t*(.0075-.004*u);
        return surface(y,s*z,d+.00055*Math.sin(Math.PI*t));
      });
      strip([stroke(-.00052*s,.0007),stroke(0,.0014),stroke(.00052*s,.0007)],tone(hair,.81+.61*Math.sin(j*13)**2),2.4);
    }
  }
  if(mask)return;
  const lip=(h,d)=>span(32,t=>{
    const v=2*t-1,z=.024*v;
    const bow=h>0 ? .0013*Math.exp(-((Math.abs(v)-.27)**2)/.023) : 0;
    const y=1.492-.0022*v*v+.00045*v+.00044*Math.cos(v*8)+(h+bow)*(1.01-v*v);
    return surface(y,z,d*(1-v*v)+.00027);
  });
  const rose=blend(skin,'#813e37',.23);
  strip([lip(-.007,-.001),lip(-.004,.0031),lip(-.001,.0034)],tone(rose,.9));
  strip([lip(-.001,.0034),lip(0,.0037)],tone(rose,.23));
  strip([lip(0,.0037),lip(.002,.0039),lip(.0058,-.001)],tone(rose,.68));
  for(const s of sides){
    const nostril=d=>span(14,t=>{
      const u=2*t-1;
      return surface(1.5225+.0015*s*u+d*Math.sqrt(1.006-u*u),.011*s+.0045*u,.0012);
    });
    strip([nostril(-.0012),nostril(.0017)],tone(skin,.13));
  }
}

// Raised crown, band, and a cloth bill that curves across the brow.
function cap({ring,fabric,panel},dye,edging,brim,inspection){
  const rows=[[1.594,.116,.091],[1.598,.121,.096],[1.617,.119,.096],
    [1.636,.115,.096],[1.658,.103,.091],[1.675,.089,.081],
    [1.69,.062,.061],[1.696,.035,.038],[1.698,.002,.002]]
    .map(([y,x,w],i)=>ring(y,.001,0,x,w,inspection ? .0011 : .0021,i*.32,inspection?56:20));
  fabric(rows.slice(2),dye);
  if(inspection){
    fabric([[1.694,.009],[1.697,.0095],[1.700,.007],[1.701,.0002]].map(([y,r])=>ring(y,0,0,r,r,0,0,20)),edging);
  }
  fabric(rows.slice(0,3),edging);
  for(const a of [-.91,.91,2.17,4.11])panel(rows.slice(2,-1),a-.018,a+.018,.0028,tone(dye,.68));
  if(brim){
    const bill=(f,h)=>span(18,t=>{
      const v=t*2-1;
      return [.086+.088*f-(.045+.011*f)*v*v,1.608+h-.014*v*v+(inspection ? .002 : -.009)*f,v*.082];
    });
    if(inspection){
      for(const f of [.76,.83,.90,.97])
        fabric([bill(f,.0016),bill(f+.012,.0016)],tone(dye,1.3),0,false);
      for(const a of [-1.38,-.67,0,.67,1.38])
        panel(rows.slice(2,-1),a-.012,a+.012,.0027,tone(dye,.59));
    }
    fabric([bill(0,-.005),bill(.6,-.005),bill(1,-.005),bill(1,.001),bill(.63,.001),bill(0,.001)],edging,0,false);
  }else{
    const cuff=[[1.591,.111,.094],[1.594,.124,.105],[1.608,.125,.104],
      [1.624,.124,.102],[1.63,.115,.097]].map(([y,x,z])=>ring(y,0,0,x,z,.001,1,20));
    fabric(cuff.slice(1),tone(dye,.88));fabric(cuff.slice(0,2),edging);
    for(let i=0;i<36;i++){
      const a=i*tau/36;
      panel(cuff.slice(1,4),a-.021,a+.021,.003,tone(dye,.64));
    }
  }
}
// Overlapping swept locks. Each strip emerges from the scalp, tapers
// above the ear and runs towards the part. Use a separate hair finish.
function croppedHair({fabric},hair,face){
  const part=face%2?1:-1;
  const tuft=(a,t,offset=0)=>{
    const q=Math.cos(a),v=Math.sin(a);
    const hairline=1.619-.064*(1-q)*.5+.009*v*v+.007*Math.sin(3*a+.4)+.003*Math.cos(11*a);
    const h=Math.sin(t*1.51);
    const theta=a+part*t*.83;
    const depth=1+.022*Math.cos(19*a+t*6)+offset;
    const f=Math.cos(Math.PI*t*.5)*depth*(1-.018*(1-t)**4);
    return [-.004+.113*f*Math.cos(theta)-.008*h,
      hairline+(1.694-hairline)*h+.01*q*Math.sin(t*Math.PI),
      .094*f*Math.sin(theta)+part*.009*h];
  };
  const shade=tone(hair,.7);
  const scalp=span(14,t=>span(72,k=>tuft(tau*k,t)));
  const roots=span(72,k=>tuft(tau*k,0,-.21));
  fabric([roots,...scalp],shade,2.4);
  for(let i=0;i<98;i++){
    const a=tau*i/98,phase=Math.sin(271*i+face%73);
    const lock=span(10,t=>span(4,u=>{
      const v=t*(.87+.126*phase);
      const angle=a+(.095+.022*phase)*(u-.5)*(.05+.95*smooth(0,.18,t))*(1-.56*t)+.047*Math.sin(5*v+phase);
      const [x,y,z]=tuft(angle,v,(.037+.018*phase)*Math.sin(u*Math.PI)-.014);
      const tip=(1-t)**5,fringe=Math.max(0,Math.cos(a));
      const loose=Math.max(0,Math.sin(a*part*2+.7))*fringe;
      return [x-.011*tip*Math.cos(a)+.009*loose,y-tip*(.004+.007*phase+.02*loose)+.002*Math.sin(3*u),
        z-.006*tip*Math.sin(a)-part*.016*loose*tip];
    }));
    fabric(lock,tone(hair,.79+.3*phase),2.4,false);
  }
}

function softCover(b,kit,look){
  const {ring,fabric,panel}=kit;
  const {kind,hat,hair,cut,coat}=look;
  const civilian=kind==='scav';
  const wool=adopt=>blend(hat,adopt,.5);
  if(!civilian||cut==='anorak'||cut==='overalls'){
    const dye=civilian?wool(coat):kind==='guard'?'#482629':coat;
    cap(kit,dye,tone(dye,.51),!civilian||cut==='overalls',look.inspection);
    return;
  }
  if(cut==='jumper'){
    if(look.inspection)return croppedHair(kit,hair,look.face);
    // Uneven hairline, swept to one side and shorter at the temple.
    const rows=[[1.6,.116,.089],[1.626,.114,.092],[1.648,.109,.089],
      [1.668,.097,.084],[1.688,.067,.071],[1.693,.044,.049],[1.695,.004,.004]].map(([y,x,z],i)=>
      ring(y,-.004,0,x,z,.003,i*.42,28).map(([x,y,z],j)=>{
        const q=.5-.5*Math.cos(j*tau/28);
        return [x,y+(i?0:-.089*q-.004*Math.sin(4*j)+.011*Math.sin(.65*j)),z+i*.0014];
      }));
    fabric(rows,hair,.23);
    for(let j=0;j<10;j++){
      const a=.64*j;panel(rows.slice(0,-1),a,a+.23,.0039,tone(hair,1.14),.31);
    }
    return;
  }
  if(cut==='parka'){
    // Arch over the temples. The rear is continuous with the collar.
    const arch=(x,y,z,h)=>span(28,t=>{
      const a=-tau*t;
      return [x+.004*Math.sin(4*a),y+h*Math.cos(a),z*Math.sin(a)];
    });
    const cowl=[arch(-.143,1.554,.014,.025),arch(-.125,1.562,.087,.132),
      arch(-.077,1.566,.119,.157),arch(-.018,1.57,.127,.166),
      arch(.049,1.574,.119,.152),arch(.077,1.569,.11,.137)];
    fabric(cowl,coat);
    fabric([cowl[5],arch(.093,1.568,.111,.137),arch(.101,1.569,.096,.124),
      arch(.082,1.569,.079,.104),arch(.034,1.57,.071,.095)],'#928571');
    return;
  }
  cap(kit,wool(coat),tone(coat,.51),false,look.inspection);
  if(cut==='long')for(const side of sides){
    const flap=(h,d,r)=>span(10,t=>{
      const v=(1-2*t)*side;
      return [.051*v-.005,h+.015*v*v,(d-r*v*v)*side];
    });
    const outside=[flap(1.475,.081,.018),flap(1.498,.099,.014),flap(1.571,.101,.011),
      flap(1.61,.091,.012)];
    const inside=[flap(1.475,.081,.018),flap(1.49,.074,.016),flap(1.567,.073,.014),flap(1.61,.091,.012)];
    const lining=blend(hair,coat,.31);
    fabric(outside,tone(coat,.64),0,false);
    for(const j of [0,10]){
      const rim=outside.slice(1,3).map((row,i)=>[row[j],inside[i+1][j]]);
      fabric(j?rim.reverse():rim,lining,0,false);
    }
    fabric(inside.reverse(),lining,0,false);
  }
}

export function fieldHead(b,look){
  const {kind,helm,mask,skin}=look;
  const soldier=kind!=='scav';
  const saved=b.kind;
  if(soldier&&helm){
    // Reuse the operator's fitted under-helmet equipment. Breaker and
    // helmets with their own optical parts retain the original exclusions.
    const start=b.uv.length;
    // Echo wears a single helmet radio. Reserve the two-ear default
    // and its microphone for actors without that radio.
    operatorHead(b,1,look.leader==='echo'?{...look,ear:true}:look);
    if(kind==='guard'){
      const cool=new T.Color('#36525c');
      for(let i=start;i<b.uv.length;i+=2)if(b.uv[i]===3){
        const j=i/2*3;b.c[j]=cool.r;b.c[j+1]=cool.g;b.c[j+2]=cool.b;
      }
    }
  }else{
    const kit=tailor(b,()=>[2]);
    const neck=tailor(b,([,y])=>[1,2,smooth(1.386,1.469,y)]);
    neck.fabric([[1.363,.07],[1.424,.062],[1.473,.057],[1.504,.061]].map(([y,r])=>neck.ring(y,-.01,0,r,r*.94)),skin,2);
    if(!look.leader||helm||!districtFace(b,look))portrait(b,look);
    if(!helm&&!look.leader&&mask?.id!=='wear-drift-hood')softCover(b,kit,look);
    if((kind==='guard'||look.cut==='parka')&&!mask) {
      // Pulled-up neck tube sits below the eyes and passes over the
      // bridge of the nose. It tucks into the storm collar.
      const rows=[[1.393,.098,.094],[1.437,.111,.102],[1.472,.119,.093],
        [1.497,.125,.089],[1.515,.128,.088],[1.529,.127,.087],[1.537,.123,.086]]
        .map(([y,x,z],i)=>kit.ring(y,.005,0,x,z,.002,i,24).map(([x,y,z])=>[
          x+.013*Math.max(0,x/.12)**8,y+.009*Math.max(0,x/.12)**6,z]));
      const gaiter=kind==='guard'?knit:blend(look.coat,'#524b43',.71);
      kit.fabric(rows.slice(0,-1),gaiter);kit.fabric(rows.slice(-2),tone(gaiter,1.44));
    }
  }
  b.kind=saved;
}
