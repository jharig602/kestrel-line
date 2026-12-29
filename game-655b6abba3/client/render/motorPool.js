// Field vehicles share the surveyed footprint of the old landscape pieces.
// Axis +X is the driver's end. Rotate the complete mesh and normals together.
import {THREE,matrixAt} from './surface.js';
import {coachwork} from './coachwork.js';
const side=[-1,1],tyre='#181c20',iron='#374147',chrome='#b9c0bb',pane='#112737',cream='#eee0c7';
const wheel=new THREE.CylinderGeometry(.5,.5,1,22).rotateX(Math.PI/2);
const disc=new THREE.CylinderGeometry(.5,.5,1,20),unit=new THREE.BoxGeometry();
export function motorPool(b,addBox,X,Z,turn,type,paint){
  const start=b.p.length,tracked=type==='snowcat',bus=type==='bus',wagon=type==='wagon';
  if(type==='car'){
    // Wide touring variant. Keep the selected district colours. Scale the
    // normal by the inverse transpose when fitting this larger footprint.
    coachwork(b,{x:X-2,y:Z-1,w:4,h:2,kind:'tourer',livery:paint});
    const sx=1.24,sy=1.13,sz=1.173;
    for(let i=start;i<b.p.length;i+=3){
      const x=(b.p[i]-X)*sx,z=(b.p[i+2]-Z)*sz;
      const nx=b.n[i]/sx,ny=b.n[i+1]/sy,nz=b.n[i+2]/sz,l=Math.hypot(nx,ny,nz)||1;
      b.p[i]=X+(turn?-z:x);b.p[i+1]*=sy;b.p[i+2]=Z+(turn?x:z);
      b.n[i]=(turn?-nz:nx)/l;b.n[i+1]=ny/l;b.n[i+2]=(turn?nx:nz)/l;
    }
    return;
  }
  const tag=(geo,m,col,k)=>{
    const a=b.uv.length;b.add(geo,m,col,.24);b.finish(a,k);
  };
  const box=(x,y,z,w,h,d,col,k=42,r=0)=>tag(unit,new THREE.Matrix4().makeRotationZ(r).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z),col,k);
  const rod=(p,q,w,col,k=5)=>{const a=b.uv.length;b.limb(p,q,w,col);b.finish(a,k)};
  const roll=(x,y,z,r,d,c,k=44)=>tag(wheel,matrixAt(x,y,z,r,r,d),c,k);
  function axle(x,y,z,r){
    roll(x,y,z,r,.281,tyre);
    const s=Math.sign(z);
    roll(x,y,z+s*.146,.672*r,.041,chrome,5);
    roll(x,y,z+s*.17,.512*r,.038,iron);
    roll(x,y,z+s*.188,.23*r,.032,chrome,5);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      roll(x+.178*r*Math.cos(a),y+.178*r*Math.sin(a),z+s*.197,.055*r,.018,chrome,5);
    }
  }
  box(0,.486,0,6.21,.241,2.19,tyre,44);
  for(const s of side){
    if(tracked){
      box(-.259,.424,s*1.074,4.76,.771,.644,tyre,44);
      for(let i=-2;i<=2;i++)axle(-.259+1.174*i,.431,1.243*s,.803);
      for(let j=-10;j<=10;j++)for(const y of [.031,.843])box(-.259+j*.233,y+.006,1.076*s,.108,.06,.744,iron,5);
      for(const t of side)for(let i=-3;i<=3;i++){
        const a=i*Math.PI/7;
        box(-.259+2.35*t+.399*Math.cos(a)*t,.43+.39*Math.sin(a),s*1.076,.083,.118,.744,iron,5,t*a);
      }
    }else{
      for(const x of wagon?[-2.52,-1.58,1.58,2.52]:bus?[-2.12,2.07]:[-2.38,-1.24,2.14]){
        const d=wagon?.725:1.062;
        axle(x,d*.5,1.241*s,d);
        if(!wagon)for(let i=0;i<9;i++){
          const a=(i+.5)*Math.PI/9;
          box(x+.561*Math.cos(a),.532+.561*Math.sin(a),s*1.293,.214,.078,.213,tyre,44,a-Math.PI/2);
        }
      }
    }
  }
  if(wagon){
    box(0,.697,0,6.84,.18,2.827,iron);
    box(0,1.582,0,6.63,1.61,2.57,paint);
    for(const s of side){
      for(let i=-6;i<=6;i++)box(i*.515,1.559,s*1.312,.065,1.556,.074,iron);
      box(.353,1.541,s*1.36,2.16,1.431,.061,paint,28);
      for(const t of side){
        box(.353+t*1.091,1.53,s*1.402,.079,1.519,.078,iron);
        box(.347,1.55+t*.746,s*1.413,6.194,.082,.068,iron);
        box(-.447,1.521+t*.176,s*1.412,.127,.055,.117,chrome,5);
      }
      rod([-.45,1.336,s*1.465],[-.45,1.73,s*1.465],.04,chrome);
      box(2.252,1.608,s*1.349,.737,.38,.062,cream,40);
      for(const t of side)box(2.055*t,.457,s*1.412,1.299,.16,.112,iron);
    }
    for(let j=-5;j<=5;j++){
      const t=j*.244,a=-Math.atan(t*.234);
      const m=new THREE.Matrix4().makeRotationX(-a).scale(new THREE.Vector3(6.827,.131,.264)).setPosition(0,2.553-.12*t*t,t);
      tag(unit,m,'#687375',22);
    }
    for(let i=-4;i<=4;i++)for(const t of side)rod([i*.78,2.64,0],[i*.78,2.425,t*1.314],.061,iron);
  }else{
    const floor=tracked?.88:.56,belt=tracked?1.48:bus?1.366:1.428;
    const nose=tracked?2.23:3.319,tail=bus?-3.33:tracked?-.651:.869;
    const rise=bus?1.22:1.012,roof=belt+rise,top=nose-(tracked?.5:.389);
    const center=(tail+top)*.5,len=top-tail;
    box((nose-3.31)*.5,(floor+belt)*.5,0,nose+3.31,belt-floor,2.496,paint);
    box(center,belt+rise*.5,0,len,rise,2.322,pane,43);
    const rake=Math.atan((nose-top)/rise);
    box((nose+top)*.5,belt+rise*.5,0,.07,Math.hypot(nose-top,rise),2.31,pane,43,rake);
    box(center,roof+.032,0,len+.173,.165,2.475,bus?cream:paint);
    for(const s of side){
      const p=[top,roof,s*1.166],q=[nose,belt,s*1.166],r=[top,belt,s*1.166];
      b.quad(...(s>0?[r,q,p,p]:[r,p,q,q]),[0,0,s],[[172,0],[173,0],[173,1],[172,1]],[.012,.03,.05]);
      rod(q,p,.124,paint,42);
      box(center+.166,belt+.015,s*1.17,len+.39,.085,.097,iron);
      for(let i=0;i<=(bus?6:1);i++){
        box(tail+.056+i*(len-.136)/(bus?6:1),belt+rise*.507,s*1.173,.098,rise,.106,bus?cream:paint);
      }
      box(nose-.572,belt+.49,s*1.402,.154,.363,.12,iron,44);
      box(nose-.537,belt+.642,s*1.289,.085,.064,.237,iron);
      rod([nose+.027,belt+.025,s*.998],[nose-.146,belt+.514,s*.13],.03,tyre,44);
      box(nose+.045,belt-.196,s*.917,.111,.164,.432,'#ffe1a6',45);
      box(-3.314,belt-.246,s*1.051,.117,.319,.167,'#d20e0c',45);
      box(nose-.378,roof+.144,s*.928,.141,.083,.205,'#f29816',45);
    }
    box(nose+.034,belt-.234,0,.085,.341,1.18,tyre,44);
    for(let i=-1;i<=1;i++)box(nose+.085,belt-.235+i*.107,0,.026,.019,1.173,chrome,5);
    box(nose,.627,0,.152,.207,2.601,iron);
    if(bus){
      for(const s of side){
        box(0,1.183,1.256*s,6.62,.139,.042,cream);
        for(const x of [-.765,.294]){
          box(x,1.381,1.243*s,.091,1.964,.148,iron);
          box(x+.087,1.637,1.299*s,.033,1.283,.047,chrome,5);
        }
        box(-.236,1.462,1.266*s,.977,1.73,.066,pane,43);
        box(-.23,1.417,1.314*s,.063,1.734,.06,iron);
        box(-.23,.513,1.271*s,1.194,.103,.27,iron);
        box(1.745*s,roof+.186,0,1.41,.219,1.553,cream);
        for(let j=-1;j<=1;j+=2){
          const x=1.745*s+.333*j;
          tag(disc,matrixAt(x,roof+.303,0,.599,.03,.599),tyre,44);
          for(let k=-2;k<=2;k++)box(x+.1*k,roof+.33,0,.031,.03,.507,chrome,5);
        }
      }
      box(top+.068,roof-.136,0,.211,.306,1.933,tyre,44,rake);
      for(let i=-6;i<=6;i++)box(top+.178,roof-.106,i*.126,.043,.069,.061,'#fd9a16',45);
    }else if(tracked){
      box(-1.891,belt+.134,0,2.579,.26,2.133,iron);
      for(let i=-6;i<=6;i++)box(-1.884+i*.169,belt+.295,0,.063,.082,1.893,chrome,5);
      box(.511,roof+.204,0,.316,.151,1.442,'#ff9110',45);
      for(const s of side){
        rod([2.092,.927,s*.758],[3.037,.341,s*.992],.133,chrome);
        rod([2.22,1.13,s*.786],[3.091,.756,s*.972],.076,iron);
      }
      for(let j=0;j<6;j++){
        const a=(j-2.5)*.202;
        box(3.068+.68*(1-Math.cos(a)),.554+.782*Math.sin(a),0,.119,.21,2.967,j?'#b64220':iron,42,-a);
      }
    }else{
      // Taut canvas over seven bows, with stitched seams and a laced skirt.
      box(-1.28,1.775,0,3.982,.75,2.332,'#525e46',4);
      for(let j=-6;j<=6;j++){
        const a=j*Math.PI/16,y=2.125+.62*Math.cos(a),z=1.239*Math.sin(a);
        const m=new THREE.Matrix4().makeRotationX(Math.atan(.5*Math.tan(a))).scale(new THREE.Vector3(4.026,.113,.256)).setPosition(-1.28,y,z);
        tag(unit,m,'#657454',4);
      }
      for(let j=-3;j<=3;j++){
        const x=-1.28+j*.636;
        for(const s of side){
          rod([x,2.779,0],[x,2.63,s*.878],.061,iron);
          rod([x,2.63,s*.878],[x,2.362,s*1.187],.063,iron);
          rod([x,2.362,s*1.187],[x,1.243,s*1.218],.068,iron);
          rod([x,1.61,s*1.215],[x+.232,1.259,s*1.26],.031,cream);
        }
      }
      tag(disc,matrixAt(.755,2.069,-1.09,.141,1.668,.141),iron,5);
      box(1.79,roof+.139,0,.858,.097,1.031,iron);
    }
  }
  for(let i=start;i<b.p.length;i+=3){
    // Every field bay is five by three metres. Uniform fitting keeps
    // the running gear circular and the plough inside the collision grid.
    const x=.716*b.p[i],z=.716*b.p[i+2],nx=b.n[i],nz=b.n[i+2];
    b.p[i+1]*=.716;
    b.p[i]=X+(turn?-z:x);b.p[i+2]=Z+(turn?x:z);
    if(turn){b.n[i]=-nz;b.n[i+2]=nx}
  }
}
