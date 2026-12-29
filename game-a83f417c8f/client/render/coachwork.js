import {salvage} from './salvage.js';
import {longBodies} from './longBodies.js';
import {districtCars} from './districtCars.js';
import {compactBodies} from './compactBodies.js';
// Longitudinal stations in metres. The local +X axis runs toward the grille.
// Keep every variant in its original parking bay, including both mirrors.
import {THREE,matrixAt} from './surface.js';
const tyre=new THREE.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const round=new THREE.SphereGeometry(.5,12,8);
const sides=[-1,1],rubber='#101319',chrome='#bdc8c9',glass='#071827';
const paints=['#e6dfcd','#115894','#bc291e','#3c796b','#ecc284','#803332','#285783','#c0d0c5','#c8591e'];
const paint=42,windowPane=43,seal=44,lens=45;
export function bodyStyle(f){
  const tow=f.kind==='tow',wreck=f.kind==='wreck',truck=tow||(f.body??f.kind)==='pickup';
  const seed=(f.x*137+f.y*31+f.x*f.y*7+Math.floor(f.x/3)*29+Math.floor(f.y/4)*13)>>>0;
  const patrol=f.body==='patrol';
  const style=truck?3:patrol?2:f.body==='suv'?4:f.body==='minivan'?5:(seed^(seed>>>5))%3;
  const name=tow?'recovery':truck?'open bed':patrol?'patrol wagon':['fastback','hatchback','estate',null,'SUV','minivan'][style];
  return {truck,tow,wreck,seed,patrol,style,name};
}
export function coachwork(b,f){
  const {truck,tow,wreck,seed,patrol,style}=bodyStyle(f);
  const suv=style===4,van=style===5,estate=style===2||suv,hatch=style===1;
  const col=f.livery??(wreck?'#87432d':patrol?'#e6ebe6':tow?'#ef9c1a':paints[(seed>>>2)%paints.length]);
  const L=truck?2.43:1.95, belt=truck?1.03:suv?1.002:van?.96:estate?.91:hatch?.875:.81;
  const [rear,back,front,cowl,roof]=[[-1.46,-.76,.25,1.05,1.37],[-1.76,-1.29,.27,1.15,1.52],[-1.81,-1.49,.39,1.1,1.62],[-.48,-.36,.79,1.43,1.73],
    [-1.84,-1.59,.46,1.055,1.766],[-1.81,-1.72,.625,1.366,1.854]][style];
  const begin=b.p.length;
  const tools=panelKit(b,col,belt);
  const {box,part,line,sheet}=tools;
  if(tow||wreck){
    salvage(b,begin,style,tools);
    return park(b,f,begin,truck,true);
  }
  if(f.kind==='pickup'){
    // Long-bay vehicles are built in full-size metres, including wheels.
    longBodies(style,{col,box,line,part,sheet,tyre,round});
    return park(b,f,begin,truck,true);
  }
  if(f.kind==='sedan'||f.kind==='saloon'){
    const build=f.kind==='sedan'?compactBodies:districtCars;
    build(patrol?6:style,{col,box,line,part,sheet,tyre,round});
    return park(b,f,begin,false);
  }
  const r=truck?.384:suv?.381:estate?.348:.315,axles=[-L+.66,L-.7];
  // Taper in both plan and side elevation. Arch cutouts follow each tyre.
  const stations=[[-L,.61,-.15],[-L+.055,.739,-.068],[-L+.17,.825,-.012],[-L+.25,.853,0]];
  for(const axle of axles)for(let j=-4;j<=4;j++){
    const t=Math.sin(j*Math.PI/8);
    stations.push([axle+(r+.058)*t,.857+.033*(1-t*t),.021*(1-t*t),r+(r+.047)*Math.cos(j*Math.PI/8)]);
  }
  stations.push([-.08,.851,0],[L-.275,.846,-.052],[L-.14,.799,-.09],[L-.051,.703,-.16],[L,.545,-.24]);
  stations.sort((a,b)=>a[0]-b[0]);
  box(0,.203,0,2*L-.31,.165,1.45,rubber);
  sheet(stations.map(([x,w,dy,lo=.245])=>{
    const h=belt+dy;
    const edge=[[x,lo,.968*w],[x,lo+.035,w],[x,Math.max(lo+.043,h-.128),w],[x,h-.048,.967*w],[x,h,.883*w],[x,h+.016,.67*w]];
    return [...edge.map(([a,b,z])=>[a,b,-z]),[x,h+.026,0],...edge.reverse()];
  }),col,paint);
  for(const s of sides){
    box(s*(L-.056),.303,0,.113,belt-.52,1.26,col,paint);
    part(round,s*(L-.107),.357,0,.297,.242,1.56,patrol?'#152c42':rubber,seal);
    box(s*(L+.009),.355,0,.026,.118,.464,'#ffe8ac',5);
    box(s*(L+.024),.388,0,.008,.047,.265,rubber);
  }
  const cross=(x,h,w,bow=0,drop=.052)=>[-1,-.93,-.72,-.38,0,.38,.72,.93,1].map(t=>[x+bow*t*t,h-drop*t*t,w*t]);
  const A=cross(rear,belt+.047,.805,.097),B=cross(back,roof-.046,.641,.056),C=cross(front,roof-.042,.637,-.083),D=cross(cowl,belt+.051,.806,-.124);
  const middle=(a,b)=>a.map((p,i)=>p.map((x,j)=>(x+b[i][j])*.5+(j===1?.036:0)));
  sheet([A,middle(A,B),B],glass,windowPane);
  sheet([B,cross(back+.15,roof+.006,.657,.008),cross((front+back)/2,roof+.037,.668),cross(front-.14,roof,.649,-.011),C],col,paint);
  sheet([C,middle(C,D),D],glass,windowPane);
  for(const row of [A,B,C,D])for(let j=0;j<8;j++)line(row[j],row[j+1],.023,rubber);
  if(!truck)for(let j=1;j<=4;j++){
    const t=j/5,x=rear+(back-rear)*t,y=belt+.061+(roof-belt-.093)*t+.028*Math.sin(t*Math.PI);
    for(const s of sides)line([x,y,0],[x+.063,y-.043,s*(.74-.15*t)],.009,'#976444');
  }
  for(const s of sides){
    const j=s>0?8:0,a=A[j],d=D[j],c=C[j],e=B[j],mid=middle(C,D)[j];
    const post=truck?-.115:(front+back)/2-.042;
    const rim=[[a,[post,belt+.003,.823*s],d],[e,[post-.045,roof-.05,.668*s],c]];
    if(s<0)rim.reverse();
    sheet(rim,glass,windowPane);
    line(a,e,estate?.129:.096,col,paint);line(e,c,.054,col,paint);
    line(c,mid,.058,col,paint);line(mid,d,.063,col,paint);
    line([post,belt,.828*s],[post-.045,roof-.038,.674*s],.083,rubber);
    line(a,d,.031,chrome,5);
    if(estate)line([-1.04,belt,.82*s],[-1.05,roof-.065,.66*s],.059,rubber);
    const mirror=d[0]-.136;
    line([mirror,belt+.047,s*.8],[mirror-.044,belt+.106,.926*s],.047,rubber);
    part(round,mirror-.056,belt+.132,.924*s,.178,.125,.142,col,paint);
    part(round,mirror-.116,belt+.132,.926*s,.056,.092,.116,chrome,5);
    const x1=axles[0]+r+.07,x2=axles[1]-r-.07;
    box((x1+x2)/2,.246,.836*s,x2-x1,.072,.071,rubber);
    if(patrol)box(0,.466,s*.86,1.76,.212,.032,'#12365f',paint);
    for(const x of truck?[rear,.86]:[x1,post,x2]){
      line([x,.325,.859*s],[x,belt-.077,.856*s],.016,rubber);
      if(x<x2-.01)box(x+.146,belt-.12,s*.87,.157,.029,.034,chrome,5);
    }
    for(const x of axles){
      const at=i=>[x+(r+.047)*Math.cos(i*Math.PI/10),r+(r+.047)*Math.sin(i*Math.PI/10),s*.871];
      for(let i=0;i<10;i++)line(at(i),at(i+1),truck||estate?.054:.033,rubber);
      const wheel=(z,d,w,c,k=seal)=>part(tyre,x,r,z*s,d,d,w,c,k);
      wheel(.796,r*2,.231,rubber);wheel(.91,1.46*r,.02,'#282d2f');
      wheel(.918,1.24*r,.021,chrome,5);wheel(.929,1.01*r,.013,rubber);
      wheel(.941,.43*r,.021,chrome,5);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        line([x,r,.944*s],[x+Math.cos(a)*r*.53,r+Math.sin(a)*r*.53,.94*s],.038,chrome,5);
      }
    }
    // Swept light clusters wrap up over the wings so the two ends are
    // identifiable from the raid camera, even on the northbound cars.
    for(const end of sides){
      const front=end>0,clr=front?'#e7e2bb':'#d80707';
      const cluster=(i,dy,dz,thickness,c,k)=>{
        const at=b.uv.length;
        b.box(end*(L-.107-i*.035),belt+dy-(front?.061:0),s*dz,thickness,.116,.149,c,-s*end*.39,0);
        b.finish(at,k);
      };
      for(let i=0;i<3;i++){
        const z=.48+i*.126;
        cluster(i,-.145,z,.168,rubber,seal);
        cluster(i,-.131,z,.148,i===2?'#ff7812':clr,lens);
        cluster(i,-.125,z,.031,front?'#fffcf1':'#ff4731',lens);
      }
    }
    line([cowl-.093,belt+.142,.347*s+.227],[cowl-.225,belt+.244,.347*s-.32],.025,rubber);
    line([cowl-.06,belt+.043,.57*s],[L-.438,belt+.031,.49*s],.014,rubber);
    line([L-.438,belt+.031,.49*s],[L-.244,belt-.008,.46*s],.014,rubber);
    if(!truck)line([-L+.22,belt+.019,s*.59],[-L+.21,belt+.027,0],.017,rubber);
    line([back+.065,roof-.014,s*.555],[(front+back)/2,roof+.005,s*.575],.016,rubber);
    line([(front+back)/2,roof+.005,s*.575],[front-.118,roof-.031,s*.555],.016,rubber);
    if(suv){
      box(0,.307,s*.877,1.627,.091,.093,rubber);
      box(0,.416,s*.874,1.614,.027,.051,chrome,5);
      box(-1.63,roof-.093,s*.293,.276,.053,.582,col,paint);
    }
    if(van){
      box(-.71,belt-.162,s*.881,1.426,.041,.037,rubber);
      line([-.91,belt,.838*s],[-.97,roof-.076,.662*s],.067,rubber);
      box(.044,belt-.133,.882*s,.136,.048,.039,chrome,5);
    }
    if(estate){
      for(const x of [back+.24,front-.25])box(x,roof-.044,s*.574,.16,.122,.068,rubber);
      box((front+back)/2,roof+.071,s*.574,front-back-.24,.052,.065,chrome,5);
    }
  }
  box(L-.008,belt-.274,0,.051,.161,.829,rubber);
  for(let i=0;i<3;i++)box(L+.022,belt-.254+i*.05,0,.014,.012,.781,chrome,5);
  part(round,L+.033,belt-.211,0,.029,.084,.099,chrome,5);
  if(patrol){
    box(-.25,roof+.037,0,.32,.083,1.37,rubber);
    for(const s of sides){
      box(-.25,roof+.122,.46*s,.278,.101,.443,s>0?'#1752fc':'#eb1511',lens);
      box(-.25,roof+.123,.112*s,.26,.092,.214,'#eee8cf',5);
    }
  }else if(truck){
    box(-1.435,belt+.027,0,1.86,.055,1.54,rubber);
    for(let i=-4;i<=4;i++)box(-1.45,belt+.082,i*.142,1.72,.024,.044,'#404449');
    for(const s of sides)box(-1.418,belt-.036,s*.788,1.85,.188,.101,col,paint);
    box(-L+.097,belt,0,.094,.145,1.61,col,paint);
    if(tow){
      for(const s of sides){
        line([-.69,belt+.097,s*.52],[-2.26,1.83,s*.08],.136,col,paint);
        line([-1.92,belt+.082,s*.48],[-1.25,1.37,s*.36],.089,chrome,5);
      }
      line([-2.26,1.83,0],[-2.26,1.18,0],.045,rubber);
      box(.17,roof+.04,0,.18,.112,1.09,'#f88015',lens);
    }else{
      box(-.946,belt+.074,.08,.65,.32,1.13,'#77573b',6);
      for(const s of sides)box(-.946,belt+.073,s*.37,.665,.34,.051,'#ce9d5e');
    }
  }else if(wreck){
    // Fold the passenger-side wing around the axle and buckle the bonnet.
    // Reflect the same displacement in the attached lamp and bumper.
    for(let i=begin;i<b.p.length;i+=3){
      const u=b.p[i],h=b.p[i+1],v=b.p[i+2];
      if(u<1.09)continue;
      const t=(u-1.09)/.92,impact=Math.max(0,(v+.68)/1.58);
      b.p[i]-=.33*t*impact;
      b.p[i+1]+=.104*impact*Math.sin(t*10.3)-.193*t*impact;
      b.p[i+2]-=.083*impact*t;
      const soot=1-.59*impact;
      for(let j=0;j<3;j++)b.c[i+j]*=soot;
    }
    box(1.36,belt+.053,0,.665,.087,1.16,'#242220');
    for(let k=0;k<6;k++)box(1.41,belt+.154,(k-2.5)*.093,.35,.094,.071,'#6d6056',5);
    for(const s of sides){
      line([1.15,belt+.175,s*.29],[1.51,belt+.156,s*.447],.071,rubber);
      line([1.51,belt+.156,s*.447],[1.632,belt+.18,s*.19],.048,chrome,5);
    }
    const hoodStart=b.uv.length;
    b.add(new THREE.BoxGeometry(),new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.185,-.054,.77))
      .scale(new THREE.Vector3(.71,.042,1.29)).setPosition(1.32,belt+.41,.017),'#795041',.44);
    b.finish(hoodStart,15);
    // Interpolate fracture lines directly on the windshield.
    const hit=(u,v)=>{
      const x=C[4][0]*(1-u)+D[4][0]*u-v*v*(.083+.041*u);
      const h=C[4][1]*(1-u)+D[4][1]*u+.074*Math.min(u,1-u)-.052*v*v;
      return [x+.012,h+.01,v*(.637+.169*u)];
    };
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,du=Math.cos(a),dv=Math.sin(a),p=hit(.42+.115*du,.353+.137*dv);
      line(hit(.42,.35),p,.015,'#b1c0bb',5);
      line(p,hit(.42+.31*du,.35+.47*dv),.009,'#99a6a7',5);
    }
  }else if(hatch){
    box(back+.49,roof+.028,0,.743,.026,.994,glass,windowPane);
  }
  park(b,f,begin,truck);
}
export function park(b,f,begin,truck,nativeSize=false){
  const angle=(f.h>f.w?Math.PI/2:0)+(f.rev?Math.PI:0),c=Math.cos(angle),s=Math.sin(angle);
  const length=Math.max(f.w,f.h);
  const sx=nativeSize?1:truck&&length===4?.805:!truck&&length===5?1.19:1;
  const sy=sx<1?.92:sx>1?1.052:1;
  for(let i=begin;i<b.p.length;i+=3){
    if(sx!==1){
      b.p[i]*=sx;b.p[i+1]*=sy;b.p[i+2]*=Math.min(1,sy);
      const a=b.n[i]/sx,h=b.n[i+1]/sy,t=b.n[i+2]/Math.min(1,sy),l=Math.hypot(a,h,t)||1;
      b.n[i]=a/l;b.n[i+1]=h/l;b.n[i+2]=t/l;
    }
    const x=b.p[i],z=b.p[i+2],nx=b.n[i],nz=b.n[i+2];
    b.p[i]=f.x+f.w/2+c*x+s*z;b.p[i+2]=f.y+f.h/2-s*x+c*z;
    b.n[i]=c*nx+s*nz;b.n[i+2]=-s*nx+c*nz;
  }
}

export function panelKit(b,col,belt){
  function box(x,y,z,l,h,w,c,k=seal){
    const at=b.uv.length;b.box(x,y,z,l,h,w,c,0,.18);b.finish(at,k);
  }
  function part(geo,x,y,z,l,h,w,c,k=seal){
    const at=b.uv.length;b.add(geo,matrixAt(x,y,z,l,h,w),c,.22);b.finish(at,k);
  }
  function line(a,q,d,c,k=seal){
    const at=b.uv.length;b.limb(a,q,d,c);b.finish(at,k);
  }
  // Smooth the cross sections within each panel and split the normals at
  // shut lines. The centre of the windscreen projects ahead of the A posts.
  function sheet(rows,c,k){
    const rgb=new THREE.Color(c),m=rows.length,n=rows[0].length,start=b.p.length/3;
    const diff=(a,b)=>new THREE.Vector3(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const row=rows[i],p=row[j],u=diff(rows[Math.min(i+1,m-1)][j],rows[Math.max(i-1,0)][j]);
      const v=diff(row[Math.min(j+1,n-1)],row[Math.max(j-1,0)]);
      const normal=v.cross(u).normalize(),s=.58+.42*Math.min(1,p[1]/belt);
      b.p.push(...p);b.n.push(normal.x,normal.y,normal.z);
      b.c.push(rgb.r*s,rgb.g*s,rgb.b*s);b.uv.push(k*4+i/(m-1),j/(n-1));
      if(i&&j){const a=start+i*n+j;b.i.push(a-n-1,a-n,a,a,a-1,a-n-1)}
    }
  }
  return {box,part,line,sheet,col,tyre,round};
}
