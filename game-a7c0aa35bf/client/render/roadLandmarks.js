import {THREE as T,matrixAt} from './surface.js';

const boxMesh=new T.BoxGeometry(),axle=new T.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const lamp=new T.CylinderGeometry(.5,.5,1,12),debris=new T.IcosahedronGeometry(.5,0);
const pair=[-1,1],black='#14181a',glass='#213037',tin='#777d79',chrome='#acb3ad',
 white='#dedbd1',red='#b02e16',gold='#d28a2c',blue='#11448a',rubber='#212225';
const curve=new T.Shape();
curve.moveTo(-.5,-.38);
for(const [x,y,a,c,d,e] of [[-.5,.38,-.5,.5,-.38,.5],[.38,.5,.5,.5,.5,.38],[.5,-.38,.5,-.5,.38,-.5],[-.38,-.5,-.5,-.5,-.5,-.38]]){
  curve.lineTo(x,y);curve.quadraticCurveTo(a,c,d,e);
}
const shell=new T.ExtrudeGeometry(curve,{depth:.94,bevelSize:.027,bevelThickness:.03,bevelSegments:2,curveSegments:3}).translate(0,0,-.47).scale(.944,.944,1);
export function roadLandmark(b,m,winter){
  const first=b.p.length;
  const emit=(g,x,y,z,w,h,d,c,k=42,rz=0,rx=0)=>{
    const start=b.uv.length;
    const mat=rz||rx?new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz)).scale(new T.Vector3(w,h,d)).setPosition(x,y,z):matrixAt(x,y,z,w,h,d);
    b.add(g,mat,c,.21);b.finish(start,k);
  };
  const box=(...args)=>emit(boxMesh,...args);
  const hull=(...args)=>emit(shell,...args);
  const rod=(a,d,t,c,k=5)=>{const u=b.uv.length;b.limb(a,d,t,c);b.finish(u,k)};
  const transform=(from,angle,x,z,roll=false)=>{
    const c=Math.cos(angle),s=Math.sin(angle);
    for(let i=from;i<b.p.length;i+=3)for(const v of [b.p,b.n]){
      const j=i+(roll?1:0),a=v[j],d=v[i+2];
      v[j]=a*c+d*s+(v===b.p?x:0);
      v[i+2]=-a*s+d*c+(v===b.p?z:0);
    }
  };
  function wheels(x,r,track,width,burnt=false){
    emit(axle,x,r,0,.14,.14,track*2,black,5);
    for(const s of pair){
      const f=track+width*.5;
      const disk=(scale,offset,thick,c,k=5)=>emit(axle,x,r,s*(f+offset),2*r*scale,2*r*scale,thick,c,k);
      disk(1,-width*.5,width,rubber,44);disk(.85,0,.013,'#333533',44);
      disk(.64,.007,.024,burnt?'#8a5b45':chrome);disk(.52,.02,.019,black);
      disk(.41,.03,.022,burnt?'#643925':tin);disk(.19,.051,.04,black);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        emit(axle,x+Math.cos(a)*r*.31,r+Math.sin(a)*r*.31,s*(f+.045),.027,.027,.018,chrome,5);
      }
      for(let i=0;i<21;i++){
        const a=i*Math.PI*2/21;
        box(x+Math.cos(a)*r*.97,r+Math.sin(a)*r*.97,s*track,.016,.042,width+.007,'#353637',44,a);
      }
    }
  }
  function wind(x,y,w,h,slope){
    hull(x,y,0,.065,h,w,glass,43,slope);
    box(x-.034,y,0,.033,h,.029,black,44,slope);
    for(const s of pair){
      rod([x-.105,y-h*.42,s*.042],[x-.077,y-h*.23,s*w*.36],.017,black);
      rod([x-.074,y-h*.245,s*w*.19],[x-.079,y-h*.20,s*w*.44],.023,black);
    }
  }
  function nose(x,y,w){
    hull(x,y,0,.11,.32,w*.61,black,44);
    for(let i=-2;i<=2;i++)box(x-.058,y+.056*i,0,.026,.014,w*.56,tin,5);
    hull(x-.03,y-.205,0,.125,.11,w,chrome,5);
    box(x-.098,y-.2,0,.014,.078,.24,'#fce28c',40);
    for(const s of pair){
      hull(x-.02,y,s*w*.404,.116,.125,w*.158,'#fff6c6',45);
      box(x-.077,y+.075,s*w*.41,.019,.036,.142,gold,45);
    }
  }
  if(m.kind==='lorry'){
    // Trailer and tractor pivot independently about the fifth wheel.
    hull(.52,.48,0,3.75,.22,1.17,black,5);
    for(const x of [-.83,1.43,2.055])wheels(x,.285,.591,.26);
    hull(.845,1.32,0,3.12,1.41,1.58,'#275562',47);
    for(const s of pair){
      for(let i=0;i<24;i++)box(-.628+.129*i,1.32,.801*s,.044,1.32,.02,'#336070',47);
      for(const y of [.658,1.99])box(.84,y,.823*s,3.19,.075,.06,tin,5);
      for(let i=0;i<14;i++)box(-.59+.215*i,.659,.856*s,.179,.048,.013,i%2?red:white,45);
      for(let i=0;i<3;i++)box(-.13+i*.36,1.32,.836*s,.213,1.32,.02,i===2?'#ce8730':'#aeae98',46,-.39);
      for(const x of [-.68,2.37])box(x,1.34,s*.823,.082,1.37,.06,chrome,5);
      box(1.76,.615,s*.62,1.31,.052,.38,black,44);
      box(2.369,.36,s*.6,.038,.47,.34,black,44);
      for(const z of [.13,.61])box(2.44,1.32,z*s,.044,1.31,.032,tin,5);
      box(2.447,.54,s*.648,.034,.104,.24,red,45);
      hull(.34,.394,.655*s,1.02,.372,.235,tin,5);
      for(const x of [-.014,.681])box(x,.391,.78*s,.071,.34,.036,black,44);
    }
    // Rain channels, a sag in the trailer roof and locking bars.
    box(.835,2.023,0,3.11,.025,1.556,'#49646a',47);
    for(const side of pair){
      box(.846,2.057,.751*side,3.119,.047,.055,tin,5);
      box(-.151,2.063,.735*side,.16,.04,.125,'#814527',15);
      box(2.446,1.713,side*.72,.045,.192,.068,red,45);
    }
    for(let j=0;j<20;j++)box(-.591+.15*j,2.03,0,.06,.032,1.47,'#336070',47);
    for(const x of [-.51,2.235])box(x,2.05,0,.049,.03,1.61,tin,5);
    const cab=b.p.length;
    hull(.04,.77,0,1.014,.81,1.217,'#ea8222');
    hull(.115,1.286,0,.87,.639,1.19,glass,43);
    hull(.445,1.356,0,.281,.94,1.23,gold);
    wind(-.347,1.317,1.18,.566,-.168);
    hull(.097,1.673,0,.976,.185,1.265,gold);
    hull(.197,1.79,0,.69,.159,1.08,'#d48b32',46,.105);
    nose(-.461,.728,1.175);
    for(const s of pair){
      box(-.33,1.331,.596*s,.059,.599,.042,gold,42,-.17);
      box(.205,1.211,.613*s,.036,.79,.031,black,44);
      box(.19,.946,.622*s,.144,.039,.021,black);
      box(-.06,.559,.636*s,.68,.056,.09,black);
      box(.382,.302,.604*s,.28,.066,.191,tin,5);
      rod([-.24,1.54,.58*s],[-.335,1.47,.773*s],.035,black);
      hull(-.323,1.34,.774*s,.119,.252,.089,black,44);
      emit(lamp,.28,1.922,.375*s,.117,.137,.117,'#ff8612',45);
      emit(lamp,.553,1.148,.624*s,.092,1.441,.092,tin,5);
    }
    wheels(-.109,.271,.536,.181);
    // The torn wind deflector exposes the cab's roof vent.
    hull(.177,1.893,0,.37,.055,.46,black,44,.08);
    hull(.176,1.921,0,.311,.052,.395,tin,50,.08);
    transform(cab,.76,-1.617,.043);
    for(let i=-1;i<2;i++)rod([-.99,1.08,.27*i],[-.72,.856,.21*i],.046,i?black:red);
  }else if(m.kind==='ambulance'){
    hull(0,.437,0,4.52,.23,1.42,black,5);
    for(const x of [-1.53,1.59])wheels(x,.349,.696,.25);
    hull(-.761,1.217,0,3.03,1.44,1.729,white,46);
    hull(1.462,.759,0,1.79,.55,1.511,white);
    hull(1.146,1.302,0,.875,.67,1.494,glass,43);
    wind(1.631,1.335,1.451,.691,.454);
    hull(1.269,1.69,0,1.137,.118,1.575,white,46);
    hull(2.021,1.011,0,.682,.127,1.512,white,46,-.099);
    const grille=b.p.length;nose(-2.335,.747,1.461);transform(grille,Math.PI,0,0);
    for(const s of pair){
      box(1.631,1.341,.749*s,.06,.74,.037,white,42,.45);
      hull(.828,1.29,.749*s,.169,.75,.039,white);
      box(1.228,.864,.779*s,.963,.148,.022,red);
      box(1.037,.983,.783*s,.153,.034,.025,black);
      rod([1.55,1.104,.721*s],[1.59,1.249,.894*s],.046,black);
      hull(1.594,1.265,.904*s,.126,.169,.077,tin,5);
      for(const x of [-1.97,-1.19,-.41,.37]){
        box(x,1.211,.868*s,.605,1.06,.027,tin,5);
        box(x,1.207,.885*s,.57,1.02,.024,white,46);
        box(x+.159,1.411,.901*s,.125,.064,.019,black);
      }
      for(let i=0;i<12;i++)for(let j=0;j<2;j++)
        box(-2.115+.238*i,.814+j*.185,.914*s,.237,.186,.017,(i+j)%2?red:'#e1ed44');
      box(-.752,1.78,.9*s,2.891,.091,.048,red);
      box(-.715,1.952,.681*s,2.842,.046,.102,red);
      for(const x of [-2.073,.49])hull(x,1.982,.71*s,.27,.083,.128,s>0?blue:red,45);
      hull(1.255,1.82,.348*s,.236,.137,.661,s>0?blue:red,45);
      for(let i=0;i<6;i++)box(-2.287,.74+.169*i,.39*s,.03,.122,.68,i%2?red:'#efed54',42,0,-s*.28);
      hull(-2.304,1.464,.377*s,.06,.351,.549,glass,43);
    }
    // Flush roof rails and a recessed stretcher loading door.
    for(const side of pair){
      box(-.751,1.945,side*.81,2.76,.049,.035,tin,5);
      box(-1.801,1.95,side*.519,.716,.04,.041,tin,5);
      box(1.988,1.098,side*.577,.553,.022,.037,tin,5,-.101);
      box(.69,1.269,side*.781,.028,.801,.028,black,44);
      for(let j=0;j<3;j++)box(.05+.163*j,1.953,.388*side,.068,.045,.28,tin,50);
    }
    for(let i=-1;i<=1;i++){
      const start=b.p.length;
      box(0,1.957+.009*i,0,1.26,.017,.293,blue);
      transform(start,i*Math.PI/3,-.562,0);
    }
    box(-.562,1.985,0,.787,.018,.046,white);
    for(let i=0;i<11;i++)rod([-.875+i*.06,2,.067*Math.sin(i)],[-.815+i*.06,2,.067*Math.sin(i+1)],.024,white);
    hull(-1.799,2,0,.531,.139,.883,chrome,5);
    for(let i=-3;i<=3;i++)box(-1.795+.057*i,2.074,0,.031,.021,.697,black,33);
  }else{
    const bus=m.kind==='bus',body=bus?'#d68929':'#127983',edge=bus?'#633c28':'#8cddd1';
    hull(0,.626,0,5.78,.633,1.571,body,bus?48:42);
    hull(0,.462,0,5.71,.243,1.611,black,44);
    for(const x of [-1.931,1.829])wheels(x,.332,.701,.254,bus);
    box(0,.936,0,5.673,.044,1.547,'#362f2b',16);
    for(const s of pair){
      box(0,.867,s*.796,5.643,.084,.041,bus?black:white);
      box(0,.76,s*.8,5.613,.034,.028,bus?tin:'#a5e4db');
      box(0,.265,.427*s,5.313,.241,.122,black,5);
      for(let i=0;i<9;i++){
        const x=-2.445+i*.609,fire=bus&&i>2;
        const col=fire?'#43342f':body;
        if((!fire||i===8)&&(bus||s===1||(i!==2&&i!==7)))hull(x,1.301,s*.749,.566,.61,.082,fire?black:glass,fire?48:49);
        if(!fire&&(bus||s===1||(i!==2&&i!==7))){
          box(x,1.394,s*.798,.566,.023,.025,tin,5);
          box(x-.187,1.282,s*.8,.023,.56,.015,black);
        }
        const buckled=fire?.104*Math.sin(i*6.72):0;
        box(x-.297,1.311,s*.766,.062,.773,.074,col,42,buckled);
        if(fire){
          box(x,.689,s*.797,.602,.368,.047,i===3||i===8?'#8b4725':'#393330',48);
          for(let j=0;j<3;j++)box(x-.17+j*.17,.81,s*.828,.058,.204+.181*Math.sin(x+j),.017,'#282525',15);
        }
        const seat=fire?'#382d28':'#527c89';
        hull(x,1.021,s*.455,.35,.134,.426,seat,fire?48:53);
        hull(x+.161,1.229,s*.455,.081,.43,.426,seat,fire?48:53,-.139);
        if(fire)rod([x+.09,1.421,s*.243],[x+.11,1.457,s*.652],.035,tin);
      }
      for(let j=0;j<7;j++)box(2.434,.553+j*.04,s*.829,.522,.022,.02,black,33);
      box(-2.88,.762,.56*s,.096,.113,.256,'#f6e6be',45);
      box(2.883,.706,.619*s,.063,.31,.119,red,45);
    }
    wind(-2.818,1.29,1.483,.762,-.136);
    hull(2.784,1.318,0,.156,.843,1.537,body);
    hull(2.861,1.346,0,.082,.501,1.361,bus?black:glass,43);
    hull(-2.893,.501,0,.122,.137,1.643,tin,5);
    box(-2.889,.777,0,.059,.273,.677,black,33);
    if(bus){
      hull(-1.878,1.727,0,2.02,.213,1.631,'#a48251',46);
      hull(2.475,1.668,0,.816,.171,1.615,'#543a32',48,-.085);
      for(let i=0;i<7;i++){
        const x=-.94+.493*i;
        if(i===4)continue;
        for(const s of pair){
          const h=1.689-.198*Math.sin(i*2.33);
          rod([x,1.556,s*.753],[x+.095,1.762,s*.592],.06,'#6b5447');
          rod([x+.095,1.762,s*.592],[x+.092,h,0],.049,'#503b35');
        }
      }
      for(let i=-2;i<=2;i++)box(-1.909,1.84,.231*i,1.836,.022,.029,'#613f32',48);
      hull(-2.22,1.86,0,.622,.091,.871,black,33);
      // Sheet metal peeled back by heat. Direction and curvature vary
      // along the torn edge instead of leaving a straight cut in the roof.
      for(const side of pair)for(let j=0;j<9;j++){
        const a=Math.sin(j*1.763+side),x=-.821+.349*j;
        const drop=.128+.132*a;
        if(j<2||j>5)box(x,1.666-drop,side*(.62-.1*a),.402,.045,.487+.186*a,'#594335',48,.19*a,side*(.43+.42*a));
        rod([x-.119,1.599,side*.709],[x+.107,1.31+drop,side*.56],.024,'#754c32',48);
        if(j===2||j===4)box(x,1.31,.783*side,.301,.159,.025,glass,49,.27*a);
      }
      // Small coals sit on the floor under the existing particle emitter.
      for(let i=0;i<43;i++){
        const x=.91+.65*Math.sin(i*2.4),z=.56*Math.cos(i*3.7);
        const c=i%4?new T.Color().setRGB(.66+.87*Math.cos(i)**2,.08+.116*Math.sin(i)**2,.009):black;
        emit(debris,x,1.041+.115*Math.cos(i),z,.23,.066+.134*Math.sin(i)**2,.19,c,i%4?45:48,i);
      }
    }else{
      hull(0,1.725,0,5.723,.194,1.613,white,46);
      for(const x of [-1.515,1.448]){
        hull(x,1.864,0,1.447,.147,1.015,tin,50);
        for(let i=-5;i<=5;i++)box(x+i*.095,1.942,0,.051,.028,.857,black,33);
      }
      for(const s of pair){
        box(0,.518,s*.824,2.793,.138,.022,edge);
        for(let i=0;i<3;i++)box(-1.03+.31*i,.681,.838*s,.147,.523,.021,white,42,-.63);
        box(0,1.68,s*.81,5.582,.068,.05,body);
      }
      box(0,.242,0,3.341,.16,.334,tin,5);
      for(let i=-4;i<=4;i++)box(i*.425,.224,0,.087,.093,1.22,black,5);
      for(let i=0;i<7;i++)rod([-.82,1.332,-.821],[-.82+.247*Math.cos(i*2.37),1.332+.272*Math.sin(i*2.37),-.822],.014,chrome);
      // The fallen coach exposes hub wells, scraped paint and two
      // empty window bays. Only the narrow lower sill retains packed snow.
      for(let j=0;j<7;j++){
        const x=-2.584+j*.748;
        box(x,1.827,.65,.581,.015,.042,tin,5);
        box(x,1.825,-.688,.585,.016,.043,tin,5);
      }
      box(.03,1.848,0,1.024,.127,.737,black,44);
      box(.03,1.914,0,.928,.019,.64,glass,49);
      for(let j=0;j<13;j++){
        const x=-.976+.117*j;
        box(x,1.832,.537-.068*Math.sin(j),.414,.018,.013+.053*Math.sin(j)**2,'#825537',48,0,-.29);
      }
      if(winter)for(let i=0;i<34;i++){
        const x=-2.641+i*.158,t=Math.sin(i*2.263);
        if(t<-.61)continue;
        emit(debris,x,1.69+.022*t,-.815,.343,.048+.069*(t+1),.056+.029*t,'#c9d5dc',11,.24*t);
      }
      transform(first,-Math.PI/2,.866,-.978,true);
    }
  }
  // Long commercial bodies share short collision bays. Set the track width
  // for each type, preserving wheel circles and road contact.
  const scale=m.kind==='lorry'?.9:m.kind==='bus'?.915:m.kind==='ambulance'?.956:.972;
  for(let i=first;i<b.p.length;i+=3){
    b.p[i+2]*=scale;
    b.n[i+2]/=scale;
    const length=Math.hypot(b.n[i],b.n[i+1],b.n[i+2])||1;
    for(let j=0;j<3;j++)b.n[i+j]/=length;
  }
  transform(first,0,m.x+m.w*.5,m.y+m.h*.5);
}
