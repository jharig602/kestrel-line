// Uncovered faces on named raid leaders. Local coordinates are
// millimetres, with the nose along +X. Everything rides the original rig.
import {THREE as T} from './surface.js';
import {tailor} from './operatorClothing.js';

const subjects={
  motorman:{hair:'#59392c',eyes:'#4b6857',breadth:1.04,jaw:1.08,chin:1,tip:4,wing:21,brow:-2,eye:33,open:3.6,mouth:29,smile:-1.32,age:.67,beard:.69},
  floorwalker:{hair:'#a09a8e',eyes:'#4b5a6d',breadth:.977,jaw:.924,chin:4,tip:7,wing:16,brow:3,eye:30,open:3.41,mouth:25,smile:-.61,age:1,beard:.07},
  concierge:{hair:'#503024',eyes:'#774125',breadth:.955,jaw:.945,chin:2,tip:1,wing:15,brow:5,eye:30,open:4.95,mouth:26,smile:1.05,age:.11,beard:.09},
  reed:{hair:'#49372a',eyes:'#486461',breadth:.962,jaw:.99,chin:-1,tip:9,wing:17,brow:2,eye:33,open:3.55,mouth:28,smile:-.5,age:.97,beard:.42},
  forester:{hair:'#372823',eyes:'#68462d',breadth:1.028,jaw:1.06,chin:-3,tip:1,wing:21,brow:-1,eye:34,open:4.1,mouth:30,smile:-2,age:.76,beard:.99},
  flint:{hair:'#763f2b',eyes:'#80532b',breadth:1.048,jaw:1.04,chin:3,tip:-2,wing:20,brow:2,eye:32,open:4.4,mouth:30,smile:.7,age:.28,beard:.87},
  provost:{hair:'#484944',eyes:'#47625e',breadth:1.008,jaw:1.02,chin:2,tip:6,wing:18,brow:-2,eye:32,open:3.8,mouth:26,smile:-1.7,age:.85,beard:.14},
  registrar:{hair:'#3b3029',eyes:'#444f45',breadth:1,jaw:1.06,chin:-1,tip:5,wing:17,brow:1,eye:31,open:3.95,mouth:24,smile:-2.5,age:.82,beard:.53}
};

// Y, occiput, sagittal plane, cheek radius, nose projection, bridge radius.
// Set the chin forward of the throat, with a recess below the lower lip.
const levels=[
 [1427,-38,39,27,0,12],[1432,-42,73,33,0,12],[1438,-44,95,45,0,12],
 [1445,-45,105,52,0,12],[1454,-45,109,55,0,12],[1463,-47,108,58,0,12],
 [1471,-49,105,60,0,12],[1478,-56,104,62,0,12],[1485,-62,106,65,0,12],
 [1493,-66,107,65,0,12],[1501,-71,107,65,0,12],[1510,-76,105,67,0,12],
 [1515,-78,104,68,1,7],[1519,-80,102,69,11,6],[1522,-81,101,70,18,10],
 [1526,-83,100,71,26,12],[1530,-85,100,72,30,12],[1535,-88,100,73,30,12],
 [1541,-91,100,75,25,11],[1549,-95,100,76,19,10],[1556,-99,100,76,15,9],
 [1562,-100,100,76,11,9],[1569,-102,101,77,8,9],[1576,-103,102,78,7,10],
 [1583,-103,106,79,5,10],[1590,-103,108,80,3,10],[1596,-103,108,80,1,11],
 [1604,-102,106,80,0,12],[1616,-99,103,79,0,12],[1638,-88,93,75,0,12],
 [1658,-72,76,64,0,12],[1672,-49,57,48,0,12],[1681,-27,32,28,0,12],[1684,-1,5,3,0,12]
];
const pi=Math.PI,abs=Math.abs,mix=(a,b,t)=>a+(b-a)*t;
const soft=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi);
const bell=(x,r)=>Math.exp(-(x*x)/(r*r));
const line=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const point=(x,y,z)=>[x*.001,y*.001,z*.001];
const scale=(c,f)=>new T.Color(c).multiplyScalar(f);
const tint=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
function section(y){
  let i=1;
  while(i<levels.length-1&&levels[i][0]<y)i++;
  const a=levels[i-1],b=levels[i],t=(y-a[0])/(b[0]-a[0]);
  return [y,...[1,2,3,4,5].map(k=>mix(a[k],b[k],t))];
}

export function districtFace(body,{leader:id,skin,eye,mask,ear,helm}){
  const p=Object.hasOwn(subjects,id)&&subjects[id];
  if(!p||eye||mask||ear||helm)return false;
  const {fabric}=tailor(body,([,y])=>[1,2,soft(1.394,1.458,y)]);
  const driver=id==='motorman', supervisor=id==='floorwalker';
  const reed=id==='reed',flint=id==='flint',concierge=id==='concierge',forester=id==='forester',clerk=id==='registrar',provost=id==='provost';
  const stubble=driver?4:forester?15:flint?8:clerk?1:0;
  const pigment=new T.Color(skin),hair=new T.Color(p.hair),sideburn=tint(hair,'#aba395',supervisor?.94:driver?.4:provost?.72:reed?.26:clerk?.16:.02);
  const width=(r,y)=>r*mix(p.jaw,p.breadth,soft(1459,1537,y));
  const mouthY=z=>1494+p.smile*(z/p.mouth)**2+.45*Math.sin(z*.15);
  const whiskers=(y,z)=>{
    const edge=(flint?1508:1512)+31*soft(26,70,z)+2.2*Math.sin(.88*z)+1.5*Math.sin(z*.49);
    const gap=soft(5,13,abs(y-mouthY(z)))+soft(p.mouth-6,p.mouth+3,z);
    const upper=bell(y-1508,7)*bell(z,19);
    return Math.min(1,Math.max(upper,(1-soft(edge-8,edge+3,y))*Math.min(gap,1)));
  };
  function plane(row,a){
    const [y0,back,front,r,nose,bridge]=row;
    const c=Math.cos(a),f=Math.max(0,c),z0=width(r,y0)*Math.sin(a),q=abs(z0),s=Math.sign(z0);
    const age=p.age,cheek=bell(q-44,21);
    const under=1-soft(1436,1522,y0);
    const tilt=.39*Math.sin(z0*.064)*bell(y0-1565,26);
    const beard=whiskers(y0,q)*soft(.03,.59,c);
    const tooth=1+.016*Math.sin(a*33)+.009*Math.sin(a*17);
    const depth=stubble*beard*tooth;
    const y=y0+under*(6+p.chin+18*soft(.46,2.14,abs(a)))+tilt-depth*bell(y0-1443,26);
    const z=z0+depth*.43*Math.sin(a);
    // Malar arch, hollow below it, brow ridge and orbital socket.
    const cheekbone=(6+age*1.7)*cheek*bell(y0-1543,19);
    const hollow=(supervisor?5:reed?5.4:provost?4.7:clerk?3.5:1.6)*bell(q-52,18)*bell(y0-1501,23);
    const socket=(3.45+age*1.24)*bell(q-p.eye,19)*bell(y0-1567,13);
    const ridge=(4.5+age)*bell(q-29,23)*bell(y0-1584,7.5);
    const chin=(2.3-(reed?1.13:.53)*bell(q,6))*bell(q,28)*bell(y0-1456,12);
    // Curving line between the cheek pad and the mouth, and the
    // twin ridges above the cupid’s bow.
    const crease=(1+age*2.6)*bell(q-p.wing-2-(1521-y0)*.47,4.5)*bell(y0-1505,20);
    const muzzle=3.7*bell(q-13,15)*bell(y0-1497,15);
    const philtrum=(.9*bell(q-5,2.9)-.8*bell(q,3))*bell(y0-1511,8);
    const proj=(nose+p.tip*bell(y0-1533,12))*bell(q,bridge*p.wing/18);
    const ala=16.1*bell(y0-1526,7.4)*bell(q-p.wing*.86,5.9);
    const septum=4*bell(q,4)*bell(y0-1519,4);
    const x=mix(back,front,(1+c)*.5)+f*(cheekbone-hollow-socket+ridge+chin-crease+muzzle+philtrum+proj+ala+septum+depth*.65);
    return [x,y,z];
  }
  function at(y,z){
    const r=section(y);
    return plane(r,Math.asin(z/width(r[3],y)));
  }
  const depthAt=(y,z)=>at(y,z)[0];
  function piece(rows,colour,finish=2,round=false,colours=null){
    const start=body.c.length;
    fabric(rows,colour,finish,round);
    if(!colours)return;
    let j=start;
    for(let i=0;i<rows.length;i++)for(let k=0;k<rows[i].length;k++){
      const c=colours(rows[i][k],i,k);
      body.c[j++]=c.r;body.c[j++]=c.g;body.c[j++]=c.b;
    }
  }
  const grid=levels.map(row=>line(60,t=>{
    const a=(2*t-1)*pi;
    return point(...plane(row,a-.635*Math.sin(a)));
  }));
  piece(grid,skin,2,true,([mx,my,mz])=>{
    const x=mx*1000,y=my*1000,z=abs(mz*1000),front=soft(10,60,x);
    const blush=(.20*bell(z-43,21)*bell(y-1538,17)+.16*bell(z,18)*bell(y-1529,13))*front;
    const c=tint(pigment,scale(pigment,1.15),blush);
    c.g*=1-blush;c.b*=1-.63*blush;
    const shade=bell(z-p.eye,16)*bell(y-1558,9)*p.age*front;
    c.g*=1-.21*shade;c.b*=1-.13*shade;
    const growth=whiskers(y,z);
    const fuzz=p.beard*growth*soft(-22,24,x);
    const fleck=.5+.5*Math.sin(z*.715+y*.17+12*Math.sin(.02*y));
    const beardColour=tint(hair,'#baa48b',(forester?.056:clerk?.032:reed?.06:.012)*fleck**3);
    c.lerp(beardColour,Math.min(.99,fuzz*(1.13+.135*Math.sin(z*1.32+y*.13))));
    const fade=soft(1531,1581,y)*(1-soft(19,59,x));
    const freckle=Math.abs(Math.sin(x*7.81+y*2.79+z*.96));
    c.multiplyScalar(.959+freckle*.067);
    if(reed&&x>50&&z>27&&z<58&&y>1512&&y<1570&&freckle>.972)c.lerp(hair,.16);
    return c.lerp(sideburn,fade*.84);
  });
  for(const s of [-1,1]){
    const lidWidth=concierge?14.7:reed?15.85:15.6;
    const focus=p.eye+(reed?1.2:clerk?-.7:.2);
    const middle=1566+(flint?1:0)+.61*s;
    const shape=z=>(z-focus)/lidWidth;
    const opening=z=>Math.max(0,1-shape(z)**2)**.73;
    const baseline=z=>middle+(concierge?1.98:reed?-.53:1.2)*shape(z);
    const sclera=z=>{
      const corner=depthAt(baseline(z),s*z);
      return mix(corner+1,97.5-.32*(z-focus)-.018*(z-focus)**2,Math.max(0,1-shape(z)**2)**.64);
    };
    const lid=(f,offset,wrap=0,extra=0)=>line(20,t=>{
      const z=focus+s*(t*2-1)*lidWidth;
      const y=baseline(z)+(f+extra*shape(z))*opening(z);
      const x=mix(sclera(z),depthAt(y,s*z),wrap)+offset;
      return point(x,y,s*z);
    });
    const lower=-p.open*.84,upper=p.open+(concierge?-.58:flint?-.64:reed?.35:-.34);
    piece([lid(lower,.15),lid(0,.4),lid(upper,.2)],'#cebaa7',2,false,([,,z],i)=>{
      const near=shape(z*1000*s);
      return tint('#c9c2b3','#9a665c',Math.min(1,.62*near**4+.18*abs(i-1)));
    });
    const disc=(r,d,c,x0=0,y0=.42,finish=2)=>{
      const layer=h=>line(14,t=>{
        const k=(2*t-1)*s,z=focus+x0+k*r-(clerk?1.1:.48);
        const lo=lower*opening(z)+.28,hi=upper*opening(z)-.25;
        const dz=h*r*Math.sqrt(1.014-k*k);
        const y=baseline(z)+Math.max(lo,Math.min(hi,y0+dz));
        return point(sclera(z)+d-.012*dz*dz,y,z*s);
      });
      piece([layer(-1),layer(1)],c,finish);
    };
    disc(5.86,1.1,'#322823');disc(5.22,1.5,p.eyes);disc(2.56,1.81,'#171619');
    disc(1.24,2.69,'#fff6ec',1.45*s,1.13,3);
    // The eyelids fold continuously back into the brow and cheek.
    // Pin their outside rows beneath the surface at the canthi.
    const eyeTone=tint(pigment,scale('#78372a',concierge?1:reed?.85:.38),.26);
    piece([lid(lower-12,-1.4,1),lid(lower-6,.49,.97),lid(lower-2,.64,.54),lid(lower,1.6)],pigment,2,false,
      (_,i)=>tint(pigment,eyeTone,i/3));
    piece([lid(lower-.9,1.85),lid(lower,1.83)],scale(eyeTone,.76));
    piece([lid(upper-.3,2.01),lid(upper+1.4,1.94)],scale(hair,.46));
    piece([lid(upper+1.4,1.93),lid(upper+3.9,1.33,.54),lid(upper+6,1.05,.84)],scale(eyeTone,.83));
    piece([lid(upper+6,1.05,.84),lid(upper+7,.94,.77)],scale(eyeTone,.68));
    piece([lid(upper+7,.94,.77),lid(upper+11,1.33,.9),lid(upper+16,-2,1)],skin);
    if(p.age>.59)piece([lid(lower-8,.15,1),lid(lower-6.6,.51,1)],scale(eyeTone,.81));
    const brow=(h,project)=>line(18,t=>{
      const q=s>0?t:1-t,z=12+46*q;
      const ridge=1579+p.brow+Math.sin(q*pi)*(provost?2.6:4.8)+q*(concierge?-1.1:3.1)-4.75*q**5+1.17*s*soft(.16,.55,q);
      const y=ridge+h*(1+Math.sin(q*pi)*.25-q*.86)+1.05*s+.47*Math.sin(q*48);
      return point(depthAt(y,z*s)+project,y,z*s);
    });
    const wide=concierge?4.2:reed?4.45:5.4;
    piece([brow(-wide,.67),brow(-1,2),brow(wide*.73,1.6),brow(wide,.3)],hair,2,false,(_,i,j)=>
      tint(hair,pigment,[.26,.005,.015,.33][i]+.055*Math.sin(j*41)));
    for(let j=0;j<11;j++){
      const z=14+j*1.7;
      const h=1579+p.brow+3*Math.sin(j*.18)+s;
      const shaft=(z,y)=>point(depthAt(y,s*z)+2.1,y,z*s);
      const tip=shaft(z+1.4+j*.25,h+4);
      const a=shaft(z,h-2),d=shaft(z+.56,h-2);
      piece(s>0?[[a,d],[tip,shaft(z+1.6+j*.25,h+4)]]:[[d,a],[shaft(z+1.6+j*.25,h+4),tip]],sideburn);
    }
    if(p.age>.59){
      // Two fine folds radiate from the eye socket toward the temple.
      for(const dy of [-4,1.5]){
        const fold=h=>line(8,t=>{
          const q=s>0?t:1-t,z=p.eye+15+13*q,y=middle+dy*(1+1.4*q)-1.3*Math.sin(q*pi)+h;
          return point(depthAt(y,s*z)+.72*Math.sin(pi*q),y,s*z);
        });
        piece([fold(-.53),fold(.53)],scale(eyeTone,.68));
        piece([fold(.53),fold(1.5)],pigment);
      }
    }
    // A shallow bowl inside the outer ear rim, with a separate lobe.
    const rim=(w,d)=>line(20,t=>{
      const a=-s*2*pi*t,u=Math.cos(a),v=Math.sin(a);
      return point(3+w*(14*u-4*v+1.5*Math.cos(2*a)),1540+w*28*v,(d+4*v-6*u)*s);
    });
    piece([rim(.76,59),rim(1,71),rim(.94,80),rim(.78,84),rim(.65,80),rim(.37,78),rim(.07,76)],skin,2,true,(_,i)=>
      tint(pigment,scale(eyeTone,.68),[.4,.3,.11,.2,.39,.61,.77][i]));
    const anti=(f,d)=>line(11,t=>{
      const a=(s>0?t:1-t)*3.9-.81;
      return point(2+f*7*Math.cos(a),1545-f*14*Math.sin(a),s*(d-5*f*Math.cos(a)-2*f*Math.sin(a)));
    });
    piece([anti(1.2,79),anti(.91,84),anti(.57,80)],eyeTone,2);
    // Nasal wing with a dark oval aperture and a fleshy lower rim.
    const nostril=(dh,d)=>line(9,t=>{
      const u=(2*t-1)*s,z=s*p.wing*(.59+.299*u);
      const y=1521.4+u*.94+dh*(1.05-u*u);
      return point(depthAt(y,z)+d,y,z);
    });
    piece([nostril(-1.69,1.2),nostril(.1,1.65),nostril(1.81,1.45)],scale(eyeTone,.16));
    piece([nostril(1.65,1.48),nostril(3.99,1.63),nostril(6,-.8)],eyeTone);
  }
  const lip=(height,offset)=>line(24,t=>{
    const a=2*t-1,z=a*p.mouth*1.08;
    const arch=1.08-a*a,cupid=height>0?.8*bell(abs(z)-6,4)-.66*bell(z,3):0;
    const y=mouthY(z)+height*arch*(flint?1.22:reed?.99:1.13)+cupid;
    const x=depthAt(y,z)+offset*arch*.8+.69;
    return point(x,y,z);
  });
  const vermilion=tint(pigment,'#a84940',concierge?.47:flint?.31:forester?.25:.44);
  piece([lip(-7.3,-.95),lip(-5.2,3.14),lip(-2.7,4.5),lip(-.89,3.68)],vermilion);
  piece([lip(-.89,3.7),lip(.82,3.6)],scale(vermilion,.20));
  piece([lip(.82,3.6),lip(3.34,4.3),lip(6.1,1.8),lip(7.2,-.43)],scale(vermilion,.85));

  // Clip the nape and temple into the head beneath the cap. The longer
  // cuts turn over the ear. Streaks of grey run along the locks.
  function lock(h,d){
    return line(58,t=>{
      const cut=supervisor?1.32:driver?.98:concierge?1.25:reed?1.145:1.06;
      const start=cut-.22*soft(.3,.84,h)+.047*Math.sin(h*18);
      const a=mix(start,2*pi-start,t);
      const waviness=1.8*Math.sin(t*218)+1.1*Math.sin(t*347);
      const base=1510+(concierge?13:reed?-6:0)+21*bell(abs(a-pi)-pi/2,.23)+10*Math.cos(a)**2;
      const y=mix(base,supervisor?1667:1622,h)+waviness;
      const [x,,z]=plane(section(y),a);
      const r=d*(reed?2.01:1.45)+.91*Math.sin(6.4*a+h*3)-4*(1-soft(0,.025,Math.min(t,1-t)));
      return point(x+r*Math.cos(a),y,z+r*Math.sin(a));
    });
  }
  piece([lock(0,-2),lock(.08,1.3),lock(.25,3.9),lock(.42,4.5),lock(.69,4.7),lock(.92,3.8),lock(1,-1)],hair,2,false,(_,i,j)=>
    tint(scale(hair,1.19+.36*Math.cos(j*2.47+i*.2)),sideburn,(.55+.40*Math.cos(j*2.52+i*.15))*(1-i*.12)));
  // Fine locks at each temple soften the edge over the ear.
  for(const s of [-1,1])for(let j=0;j<17;j++){
    const a=(concierge?1.275:reed?1.18:1.12)+j*.019;
    const bottom=1516+(concierge?24:reed?-1:9)+9*Math.cos(j*.49)+3*Math.sin(j*21);
    const stroke=(y,w,h)=>[-1,1].map(q=>{
      const angle=a*s+q*w-s*soft(1542,1587,y)*.048;
      const [x,,z]=plane(section(y),angle);
      return point(x+h*Math.cos(angle),y,z+h*Math.sin(angle));
    });
    const strand=tint(scale(sideburn,.93+.29*Math.sin(8.7*j)),pigment,.17);
    piece([stroke(bottom,.001,-.34),stroke(bottom+13,.009,2.7),stroke(bottom+28,.014,5.6),
      stroke(bottom+38,.004,2.1)],strand);
  }
  // Short strokes follow the jaw curve and break up the cut beard.
  if(forester||flint||clerk||driver){
    for(let j=0;j<66;j++){
      const a=(j/65-.5)*2.46,t=j*.045;
      const h=1478+21*Math.cos(9*j)+10*Math.sin(t);
      const r=section(h),z=width(r[3],h)*Math.sin(a);
      if(abs(h-1494)<14&&abs(z)<29)continue;
      const l=clerk?1.2+.76*Math.cos(j):2.7+2.4*Math.cos(j*2.42)**2;
      const edge=(y,w,k)=>[-1,1].map(s=>{
        const [x,pY,pZ]=plane(section(y),a+w*s-.0007*(h-y));
        return point(x+k*Math.cos(a),pY,pZ+k*Math.sin(a));
      });
      const strand=clerk?tint(hair,pigment,.32):tint(hair,'#b8ae99',forester?.07*Math.cos(j*32)**4:.014);
      piece([edge(h-l,.0008,-.15),edge(h,.006,.87),edge(h+l,.0008,-.25)],strand);
    }
  }
  // The Provost keeps a narrow silver moustache over a clean jaw.
  if(forester||flint||clerk||provost||driver||supervisor){
    for(const s of [-1,1]){
      const moustache=(k,depth)=>line(18,t=>{
        const f=s>0?t:1-t,z=(.72+f*(provost?25:clerk?27:32))*s;
        const y=supervisor?1509-9*f*f-k*(11.6-2*f)+.62*Math.cos(f*63):provost?1507-5*f*f-k*(7.1-2*f)+.42*Math.cos(f*63):1509-(clerk?12:13)*f*f-k*(10.5-3.4*f)+.79*Math.cos(f*63);
        return point(depthAt(y,z)+depth+.5*Math.sin(f*77),y,z);
      });
      piece([moustache(1,-2),moustache(.85,5.3),moustache(.47,6.7),moustache(.1,5.2),moustache(-.52,-1.35)],hair,2,false,
        (_,i,j)=>scale(supervisor?'#d5cfc2':provost?tint(hair,sideburn,.55+.22*Math.cos(j*7)):hair,.89+.18*Math.sin(j*27.4-i*.42)));
    }
  }
  if(supervisor){
    // Wire rims, temple arms and a raised saddle bridge. Leave the cornea
    // exposed so the existing glint follows the eyes through the frames.
    for(const side of [-1,1]){
      const ring=(r,d)=>line(24,t=>{
        const a=side*t*pi*2,z=side*(31+r*Math.sin(a));
        return point(118+d-abs(z)*.16,1564+Math.cos(a)*r*.84,z);
      });
      piece([ring(21,0),ring(21,2),ring(22,3),ring(23,1),ring(23,-1)],'#a67e43',2,true);
      const temple=y=>[point(109,y,54*side),point(88,y,73*side),point(9,y+1,81*side),point(-19,y-4,80*side)];
      piece([temple(1564),temple(1566)],'#86602e');
    }
    const bridge=y=>line(12,t=>point(117+9*Math.sin(t*pi),y+6*Math.sin(t*pi),t*20-10));
    piece([bridge(1564),bridge(1567)],'#ca9e59');
  }
  return true;
}
