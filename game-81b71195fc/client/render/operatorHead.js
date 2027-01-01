// Operator equipment is part of the existing skinned mesh. The head
// faces +X. The neck fades into the chest joint as the operator looks up.
import {THREE as T,matrixAt} from './surface.js';
const sides=[-1,1],tau=2*Math.PI;
const span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const bead=new T.SphereGeometry(.5,8,5);
const tack=new T.SphereGeometry(.5,5,3);
const black='#12171b',edge='#343a3d',rubber='#202426',cord='#424640',brass='#9a8662';
function tools(b,neck){
  const ball=(x,y,z,w,h,d,c,kind=1)=>{
    b.kind=kind;b.add(Math.max(w,h,d)<.009?tack:bead,matrixAt(x,y,z,w,h,d),c);
  };
  // One indexed sweep per seam. Transport the section around each bend
  // so there are no open joints and no hidden cylinder caps.
  function sew(path,d,c,kind=1){
    const points=path.map(p=>new T.Vector3(...p));
    const loop=points[0].distanceToSquared(points.at(-1))<1e-12;
    const n=d<.005?5:8;
    const section=new T.Vector3();
    const rows=points.map((p,i)=>{
      const prev=points[i?i-1:loop?points.length-2:0];
      const next=points[i<points.length-1?i+1:loop?1:i];
      const tangent=next.clone().sub(prev).normalize();
      if(i===0)section.set(0,Math.abs(tangent.y)<.9?1:0,Math.abs(tangent.y)<.9?0:1);
      section.addScaledVector(tangent,-section.dot(tangent)).normalize();
      const up=section.clone().cross(tangent);
      return span(n,j=>p.clone().addScaledVector(section,d*.5*Math.cos(j*tau))
        .addScaledVector(up,d*.5*Math.sin(j*tau)).toArray());
    });
    if(loop)rows[rows.length-1]=rows[0];
    loft(rows,c,kind,true);
  }
  // Rows advance along a fitting. Weld the end normals of circular
  // sections, retaining actual edges between separate fabric panels.
  function loft(rows,colour,kind=1,loop=false,soft=false){
    const start=b.p.length/3,m=rows.length,n=rows[0].length;
    const diff=(a,z)=>new T.Vector3(a[0]-z[0],a[1]-z[1],a[2]-z[2]);
    const c=new T.Color(colour);
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const row=rows[i],p=row[j];
      const u=diff(rows[Math.min(i+1,m-1)][j],rows[Math.max(i-1,0)][j]);
      const v=diff(row[j<n-1?j+1:loop?1:j],row[j?j-1:loop?n-2:0]);
      const normal=u.cross(v).normalize();
      b.p.push(...p);b.n.push(...normal.toArray());b.c.push(c.r,c.g,c.b);b.uv.push(kind,0);
      b.hang(soft?[neck,b.bone,T.MathUtils.smoothstep(p[1],1.395,1.478)]:[b.bone]);
      if(i&&j){
        const a=start+i*n+j;
        b.i.push(a-n-1,a-1,a,a,a-n,a-n-1);
      }
    }
  }
  return {ball,sew,loft};
}

// Height, occiput, brow or jaw, half-width, nose projection. The chin
// retreats to the throat below the jaw instead of joining a round neck.
const form=[
  [1.373,-.079,.078,.076,0],[1.412,-.088,.092,.082,0],[1.432,-.076,.088,.075,0],
  [1.448,-.069,.087,.068,.003],[1.459,-.066,.104,.065,.004],[1.474,-.071,.114,.067,.004],
  [1.492,-.077,.113,.073,.006],[1.512,-.085,.109,.079,.009],[1.531,-.092,.105,.083,.019],
  [1.544,-.097,.105,.085,.029],[1.552,-.099,.108,.086,.022],[1.571,-.102,.105,.086,.009],
  [1.593,-.102,.11,.087,.003],[1.613,-.097,.107,.086,0],[1.635,-.09,.099,.081,0],
  [1.655,-.074,.083,.071,0],[1.673,-.05,.062,.052,0],[1.682,-.023,.031,.029,0],
  [1.685,.001,.006,.004,0],[1.6852,.003,.0032,.0001,0]
];
function knit([h,back,front,w,nose],a){
  const q=Math.cos(a),r=Math.sin(a),centre=(front+back)*.5;
  const cheek=Math.max(0,1-Math.abs(h-1.531)/.07);
  const seam=Math.sin(7*a+118*h)*.0014*cheek;
  return [centre+(front-centre+seam)*q+nose*Math.max(0,q)**28,h,(w+seam+.003*q*cheek)*r];
}
function hood({loft,sew,ball},skin,eye,mask,inspection){
  const around=(r,n=40)=>span(n,u=>knit(r,tau*u));
  const intermediate=(i,t)=>form[i].map((v,k)=>v+(form[i+1][k]-v)*t);
  const rows=inspection?form.flatMap((r,i)=>i===form.length-1?[r]:[r,intermediate(i,.5)]):form;
  loft(rows.map(r=>around(r,inspection?72:40)),'#262e2b',inspection ? .12 : 0,true,true);
  if(inspection){
    // Short, overlapping gathers form under the jaw as the head turns.
    for(const side of sides)for(const i of [2,3,4]){
      const fold=span(5,t=>span(26,j=>{
        const u=side>0?j:1-j,a=side*(.45+1.79*u);
        const [x,y,z]=knit(intermediate(i,t),a);
        const d=.004*Math.sin(t*Math.PI)*Math.sin(u*Math.PI)-.0018;
        return [x+d*Math.cos(a),y+.002*Math.sin(4*u+i),z+d*Math.sin(a)];
      }));
      loft(fold,'#333b38',.12);
    }
  }
  for(const s of sides){
    const path=form.slice(6,-1).map(row=>knit(row,s*1.01));
    sew(path,.0024,'#515951',0);
    sew(form.slice(11,-1).map(row=>knit(row,s*2.3)),.0025,'#171f20',0);
  }
  if(!mask){
    // Bound edge of the nose and mouth reinforcement, with vent holes.
    const edgeAt=(i,v)=>{
      const [x,y,z]=knit(form[i],v*(.43+.06*(i-5)));
      return [x+.0025,y,z];
    };
    const face=form.slice(5,11).map((_,j)=>span(18,t=>edgeAt(j+5,t*2-1)));
    loft(face,inspection?'#373e3c':'#252d2a',inspection ? .12 : 0);
    if(inspection){
      for(const s of sides){
        const seam=face.map(r=>r[s<0?1:17]);
        sew(seam,.00165,'#707260',0);
        for(let i=0;i<seam.length-1;i++)for(let j=0;j<3;j++){
          const point=t=>seam[i].map((x,k)=>x+(seam[i+1][k]-x)*t+(k===0 ? .0009 : 0));
          sew([point(j/3),point((j+.5)/3)],.00087,'#a3a18e',0);
        }
      }
    }
    for(const s of sides)sew(face.map(r=>r[s<0?0:18]),.0031,'#141d1c',0);
    sew(face[0],.0031,'#171c1b',0);
    for(let row=0;row<3;row++)for(let j=-3;j<=3;j++){
      const [x,y,z]=edgeAt(row+6,j*.14);
      if(inspection){
        const rim=(r,d)=>span(12,t=>[x+d,y+r*Math.cos(t*tau),z-r*Math.sin(t*tau)]);
        loft([rim(.0034,-.001),rim(.00275,.001),rim(.002,.0012)],'#505756',1,true);
        loft([rim(.002,.0012),rim(.0018,.00045),rim(.0001,.00036)],'#0a0b0c',0,true);
      }else ball(x+.0002,y,z,.0038,.0039,.0039,black);
    }
    // Flatlock seam follows the actual chin curve and joins at centre.
    sew(span(18,u=>{
      const [x,y,z]=knit(form[5],(2*u-1)*1.12);
      return [x+.003,y-.001+.003*Math.abs(u*2-1),z];
    }),.0033,cord,0);
  }
  if(eye){
    for(const s of sides){
      ball(.103,1.572,.034*s,.021,.026,.054,skin,2);
      ball(.114,1.574,.033*s,.006,.008,.024,'#413123',2);
    }
  }
}

function visor({loft,sew,ball},helm,inspection){
  // One double-curved amber lens. The lower edge rises over the bridge
  // and the temple ends wrap back to meet the elastic.
  const at=(v,t,offset=0)=>{
    const a=Math.abs(v),u=a**6;
    const lo=1.543+.024*Math.exp(-35*v*v)+.011*u;
    const hi=1.606-.009*u-.004*a*a;
    const reach=helm&&helm!=='helm-liner'?.011:0;
    return [.143+reach-.052*v*v-.023*u+.006*Math.sin(Math.PI*t)+offset,lo+(hi-lo)*t-.57*reach,v*.094];
  };
  const strip=(lo,hi,x,c,kind)=>loft(span(inspection?14:5,t=>span(inspection?72:32,j=>at(2*j-1,lo+(hi-lo)*t,x))),c,kind);
  strip(-.11,1.135,-.011,black,1);
  strip(.025,.953,0,'#925023',3);
  if(inspection){
    // The clearcoat ends inside the rubber seal. A narrow polished
    // chamfer returns light around the bottom of the lens.
    strip(.018,.041,.00025,'#836442',1);
    strip(.939,.966,.00025,'#5e4635',1);
    for(const s of sides)for(const j of [.5,.63,.76,.89]){
      const [x,y,z]=at(s*j,1,.005);
      sew([[x,y,z],[x-.003,y+.004,z]],.0023,black);
    }
  }
  for(const t of [0,1]){
    const lip=span(36,j=>at(2*j-1,t,.001));
    sew(lip,.009,black);sew(span(34,j=>at(2*j-1,t,.005)),.0026,edge);
    const rim=span(3,u=>span(32,j=>at(2*j-1,t+(t?1:-1)*u*.11,-u*.013)));
    loft(t?rim:rim.reverse(),rubber);
    // Return the rubber seal to the forehead and cheeks. It tapers
    // inwards at the temples where the hood turns behind the hinges.
    const foam=span(3,u=>span(32,j=>{
      const v=2*j-1,[x,y,z]=at(v,t+(t?1:-1)*.095,-.012);
      return [x+(.099-.061*v*v-x)*u,y+(t?-1:1)*u*.004,z*(1-u*.19)];
    }));
    loft(t?foam:foam.reverse(),black);
  }
  for(const s of sides){
    sew(span(6,u=>at(s,u)),.013,black);
    sew(span(6,u=>at(.96*s,u,.002)),.005,edge);
    ball(.072,1.572,s*.095,.042,.047,.014,black);
    ball(.077,1.576,s*.102,.012,.012,.004,brass);
    sew([[.068,1.588,s*.096],[.035,1.589,s*.1],[-.03,1.598,s*.087]],.016,edge);
    for(let i=0;i<6;i++)ball(...at((.24+i*.099)*s,1.013,.005),.004,.0028,.006,black);
  }
  loft(span(3,t=>span(28,i=>{
    const a=1.012+4.259*i;return [.006+.109*Math.cos(a),1.585+t*.024,.088*Math.sin(a)];
  })),rubber);
}
function comms({loft,sew,ball},helmet,mask,inspection){
  if(!helmet){
    // Sprung band follows the skull down to two independent yokes.
    const band=(u,d,x)=>[x-.013,1.567+(.119+d)*Math.cos(u),(.093+d)*Math.sin(u)];
    // Inner cheek of the cushion penetrates the hood by a few mm at
    // the crown. The spring, piping and retaining loops lie on top.
    const arc=(d,w)=>span(28,i=>span(4,j=>band((i-.5)*2.51,d+.002*Math.sin(Math.PI*j),w*(2*j-1))));
    const cushion=[[-.018,-.021],[-.003,-.024],[.003,-.021],[.005,-.018],
      [.005,.018],[.003,.021],[-.003,.024],[-.018,.021],[-.018,-.021]];
    loft(span(28,i=>cushion.map(([d,x])=>band((i-.5)*2.51,d,x))),rubber,1,true);
    loft(arc(.006,.02),'#484d3d',0);
    for(const s of sides)sew(span(24,i=>band((i-.5)*2.51,.006,.019*s)),.0035,black);
    if(inspection){
      for(let i=-1;i<=1;i++){
        const theta=i*.315;
        loft(span(4,t=>span(6,u=>band(theta+.063*(t-.5),.0068+.0015*Math.sin(u*Math.PI),.043*(u-.5)))),'#252b27',0);
      }
    }else for(let i=-1;i<=1;i++)sew([
      band(i*.315,-.002,-.024),band(i*.315,.008,-.021),band(i*.315,.009,0),
      band(i*.315,.008,.021),band(i*.315,-.002,.024)],.0045,black);
  }
  for(const s of sides){
    const pad=(z,w,h)=>span(22,u=>{
      const a=tau*u*-s;return [-.014+w*Math.cos(a)+.006*Math.sin(a),1.553+h*Math.sin(a),z*s];
    });
    loft([pad(.077,.035,.046),pad(.092,.048,.061),pad(.1,.048,.061),pad(.105,.044,.058)],black,1,true);
    loft([pad(.103,.046,.059),pad(.119,.043,.054),pad(.127,.033,.047),pad(.133,.022,.027),pad(.134,.001,.001)],'#505646',1,true);
    sew(pad(.12,.042,.054),.0025,edge);
    if(inspection)sew(pad(.095,.0485,.0615),.0027,'#474947');
    const mount=helmet?1.631:1.61;
    ball(-.013,mount,s*.104,.05,.024,.027,edge);
    for(const d of sides){
      const x=-.014+d*.04;
      sew([[-.013+d*.012,mount,s*.104],[x,1.588,s*.119],[x,1.555,s*.12]],.0051,edge);
      ball(x,1.555,s*.119,.013,.014,.012,black);
      ball(x,1.555,s*.125,.006,.006,.003,'#878476');
    }
    for(let j=-1;j<=1;j++)sew([[-.031,1.568+j*.006,s*.133],[-.005,1.568+j*.006,s*.133]],.0024,black);
    if(!inspection)ball(-.01,1.537,s*.133,.022,.016,.006,black);
    if(inspection){
      sew(pad(.104,.046,.058),.0031,'#303334');
      sew(pad(.122,.041,.052),.0028,'#292c26');
      // Recessed yoke fasteners and knurled volume wheel.
      for(const d of sides){
        const x=-.014+d*.04;
        sew([[x-.002,1.554,s*.1264],[x+.002,1.556,s*.1264]],.0012,black);
      }
      const dial=(z,r)=>span(36,t=>{
        const a=tau*t*-s,radius=r+.00055*Math.cos(17*a);
        return [-.013+radius*Math.cos(a),1.537+radius*Math.sin(a),z*s];
      });
      loft([dial(.13,.011),dial(.136,.011),dial(.138,.009),dial(.138,.0008)],edge,1,true);
      sew([[-.012,1.541,s*.1387],[-.009,1.544,s*.1387]],.0016,'#bbb699');
    }
  }
  ball(.004,1.536,.135,.023,.023,.01,edge);
  // Swing the boom around the outside of an equipped filter canister.
  const arm=span(13,t=>[.007+(mask ? .177 : .143)*Math.sin(t*1.53),
    1.536-.037*Math.sin(t*1.75),.136-(mask ? .055 : .111)*t*t]);
  sew(arm,.0057,black);
  sew(arm.slice(1,4),.009,edge);
  if(inspection){
    const foam=(z,d)=>span(28,t=>[(mask ? .185 : .151)+d*Math.cos(-tau*t),1.499+d*Math.sin(-tau*t),(mask ? .08 : .024)+z]);
    loft([foam(-.019,.0001),foam(-.018,.007),foam(-.013,.011),foam(.01,.0115),foam(.016,.009),foam(.017,.002)],'#272929',.12,true);
    sew(foam(.011,.011),.0016,black);
  }else ball(mask ? .185 : .151,1.499,mask ? .08 : .024,.021,.022,.038,'#232424',0);
}
export function operatorHead(body,neck,{skin,ear,eye,mask,helm,custom,inspection}){
  const k=tools(body,neck),old=body.kind;
  hood(k,skin,eye||helm==='helm-breaker'||custom,mask,inspection);
  if(!custom&&!eye&&helm!=='helm-breaker')visor(k,helm,inspection);
  if(!custom&&!ear&&helm!=='helm-breaker')comms(k,helm,mask,inspection);
  body.kind=old;
}
