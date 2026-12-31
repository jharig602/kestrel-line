// The local x axis runs along the machinery. Millrace turns the complete
// assembly including its fittings after construction.
import {THREE as T,matrixAt} from './surface.js';
const pair=[-1,1],iron='#384347',steel='#869492',bright='#c4c9bf',oxide='#93432d',
 yellow='#e8a232',red='#be3926',coal='#20252a',bronze='#c88e3e',pine='#875537',
 ivory='#f1e3bd',snow='#dfeafa',glass='#274653',green='#276d67';
const drumFace=new T.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const section=new T.BoxGeometry(),eye=new T.TorusGeometry(.405,.095,8,24);
const flare=new T.CylinderGeometry(.29,.5,1,20);
const {sin,cos,PI}=Math;
function circle(n,fn){
  for(let i=0;i<n;i++){const a=2*PI*i/n;fn(cos(a),sin(a),i,a)}
}
export function tradeLandmark(b,kind,X,Z,winter,{box,tube,drum,ball,rod}){
  const face=(x,y,z,d,t,c)=>b.add(drumFace,matrixAt(X+x,y,Z+z,d,d,t),c);
  const taper=(x,y,z,d,h,c)=>b.add(flare,matrixAt(X+x,y+h/2,Z+z,d,h,d),c);
  const ring=(x,y,z,d,c,turn=0)=>b.add(eye,matrixAt(X+x,y,Z+z,d,d,d,turn),c);
  function tilt(x,y,z,w,h,d,c,rx,rz=0){
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz));
    b.add(section,m.scale(new T.Vector3(w,h,d)).setPosition(X+x,y,Z+z),c);
  }
  function bolts(x,y,z,r,n,d=.08){
    circle(n,(u,v)=>tube(x+r*u,y,z+r*v,d,.05,bright));
  }
  // Dedicated tops and controls here replace the generic industrial cap.
  switch(kind){
    case 'anchor':{
      box(0,0,0,3.92,.42,2.84,'#596269');
      for(let i=-3;i<=3;i++)box(.54*i,.42,0,.524,.096,2.79,winter?snow:'#90887b');
      for(const s of pair){
        box(-1.09,.51,.6*s,.46,.25,.3,iron);
        rod([-.16,.51,.4*s],[.76,2.17,0],.126,iron);
        rod([1.01,.51,.4*s],[.76,2.17,0],.126,steel);
        for(const x of [-1.73,1.72])tube(x,.513,1.14*s,.16,.09,steel);
      }
      rod([-1.06,.8,0],[1.27,2.66,0],.359,'#58362b');
      rod([-1.13,.954,0],[1.18,2.79,0],.067,'#986145');
      ring(1.39,2.81,0,.97,'#663b2a');
      for(const s of pair){
        rod([-1.07,.8,0],[-1.45,.97,.92*s],.34,oxide);
        rod([-1.45,.97,.92*s],[-1.24,1.48,1.016*s],.35,'#603c31');
        tilt(-1.094,1.725,1.012*s,.474,.773,.447,oxide,0,-.51);
        tilt(-.85,2.116,1.012*s,.216,.343,.351,'#ad6b44',0,-.51);
        face(-1.07,.821,.74*s,.32,.12,iron);
      }
      for(let i=0;i<7;i++)ring(-.625+.293*i,.686,1.21,.35,i%2?steel:iron,i%2?.71:-.71);
      break;
    }
    case 'auger':{
      // Impeller, discharge stack and the two opposed screw flights.
      for(const x of [-.659,1.038])for(const s of pair){
        face(x,.52,.787*s,1.04,.31,coal);
        face(x,.52,.942*s,.58,.062,yellow);
        face(x,.52,.974*s,.25,.034,iron);
        circle(16,(u,v,i,a)=>tilt(x+.496*u,.52+.496*v,.787*s,.037,.108,.355,'#373833',0,a));
        box(x,1.05,.76*s,1.124,.067,.394,yellow);
      }
      box(.284,.424,0,2.907,.732,1.452,yellow);
      box(.73,1.143,0,1.545,1.094,1.422,glass);
      for(const s of pair){
        for(const x of [-.043,.826,1.479])box(x,1.128,.704*s,.066,1.124,.069,yellow);
        box(.767,1.285,.717*s,1.53,.1,.055,iron);
        box(.38,.267,.811*s,.517,.102,.305,steel);
        box(-.097,1.743,.878*s,.111,.24,.113,coal);
        rod([0,1.924,.714*s],[-.097,1.886,.878*s],.041,iron);
      }
      box(.718,2.202,0,1.774,.128,1.654,yellow);
      if(winter)box(.653,2.33,0,1.587,.054,1.524,snow);
      box(.714,2.378,0,.671,.086,.623,iron);
      for(let i=-2;i<=2;i++)box(.714+.115*i,2.46,0,.043,.022,.528,steel);
      tube(1.351,2.32,.518,.238,.239,'#ff7912');
      box(-1.232,.14,0,.135,1.042,1.927,red);
      face(-1.572,.571,0,.146,1.95,iron);
      for(const s of pair){
        box(-1.541,.093,.927*s,.803,1.03,.093,red);
        face(-1.572,.571,.963*s,.271,.071,yellow);
        for(let i=0;i<30;i++){
          const tip=j=>[-1.572+.339*cos(j*.45),.571+.339*sin(j*.45),s*(.023+.0283*j)];
          rod(tip(i),tip(i+1),.106,i%10===0?bright:oxide);
        }
      }
      box(-1.59,1.096,0,.754,.107,1.951,red);
      box(-1.918,1.19,0,.073,.043,1.87,ivory);
      tube(-.696,1.151,0,.407,.897,oxide);
      tilt(-.696,2.031,.211,.482,.315,.847,red,-.27);
      tilt(-.696,2.144,.622,.401,.238,.029,coal,-.27);
      break;
    }
    case 'awning':{
      // A pitched canvas roof with scalloped ends and a rolled-up panel
      // over the ice trays. The open bay lets fish show from overhead.
      for(const s of pair){
        for(const x of [-2.29,2.29]){
          box(x,0,1.254*s,.114,2.281,.114,pine);
          rod([x,1.62,1.254*s],[x,2.64,0],.092,pine);
        }
        box(0,2.203,1.274*s,4.834,.098,.102,pine);
      }
      box(0,2.659,0,4.927,.094,.096,pine);
      for(let i=0;i<10;i++){
        const x=-2.232+i*.496,c=i%2?green:'#dec791';
        for(const s of pair){
          if(s===1&&i>=3&&i<=6){drum(x,2.728,.189,.503,.246,c);continue}
          tilt(x,2.48,.71*s,.496,.057,1.513,c,.327*s);
          box(x,2.042,1.42*s,.496,.221,.081,c);
          ball(x,2.06,1.42*s,.493,.243,.093,c);
        }
      }
      for(let i=-1;i<=1;i++)for(const s of pair){
        const x=1.452*i,z=.663*s;
        box(x,0,z,1.414,.899,1.201,pine);
        box(x,.876,z,1.419,.148,1.22,'#ba8a53');
        box(x,1.019,z,1.269,.049,1.081,'#cee3e1');
        for(let j=-1;j<=1;j++){
          ball(x,1.122,z+.31*j,.837,.166,.221,j?'#6b8b8e':'#cd8065');
          ball(x+.366,1.13,z+.31*j,.048,.042,.048,coal);
          for(const t of pair)box(x-.438,1.091,z+.31*j+.047*t,.183,.059,.072,steel,t*-.55);
        }
      }
      break;
    }
    case 'bank':{
      for(const x of pair){
        tube(x,0,0,1.958,.23,iron);
        tube(x,.202,0,1.845,2.021,'#3a6868');
        for(const y of [.24,1.086,2.19])tube(x,y,0,1.933,.096,steel);
        tube(x,2.27,0,1.846,.062,'#203e40');
        tube(x,2.316,0,1.653,.033,'#528485');
        // Rotating rake bridge with an offset drive and handrails.
        box(x,2.352,0,.335,.108,1.873,bronze);
        for(const s of pair){
          box(x+.173*s,2.745,0,.042,.052,1.821,bronze);
          for(let j=-1;j<=1;j++)tube(x+.173*s,2.416,.882*j,.042,.369,steel);
        }
        tube(x,2.458,0,.373,.444,iron);tube(x,2.9,0,.313,.09,yellow);
        for(let j=-1;j<=1;j++)box(x+.07*j,2.991,0,.029,.024,.193,coal);
        tube(x,0,1.133,.16,1.857,oxide);
        rod([x,1.84,1.135],[x,1.84,.796],.183,oxide);
        face(x,1.836,1.206,.339,.068,red);
      }
      rod([-1,1.22,1.147],[1,1.22,1.147],.126,steel);
      break;
    }
    case 'beacon':{
      tube(0,0,0,2.914,.273,iron);bolts(0,.266,0,1.289,12,.123);
      for(const s of pair)for(const t of pair){
        rod([.882*s,.245,.882*t],[.437*s,2.74,.437*t],.141,red);
        rod([.882*s,.245,.882*t],[-.437*s,2.74,.437*t],.055,steel);
      }
      box(0,.264,0,.915,.997,.788,green);
      tube(0,2.642,0,2.013,.19,red);bolts(0,2.82,0,.874,12);
      tube(0,2.824,0,1.28,1.284,'#ffb352');
      for(let i=0;i<7;i++)tube(0,2.885+.187*i,0,1.386,.061,'#ff692f');
      circle(8,(u,v)=>tube(.732*u,2.778,.732*v,.069,1.355,coal));
      tube(0,4.069,0,1.797,.142,red);taper(0,4.203,0,1.56,.298,winter?snow:oxide);
      tube(0,4.499,0,.469,.1,iron);tube(0,4.583,0,.062,.534,steel);
      break;
    }
    case 'bell':
    case 'belfry':{
      const chapel=kind==='belfry',depth=chapel?.64:0;
      if(chapel)box(0,0,0,1.821,.329,1.816,steel);
      for(const s of pair){
        const x=.764*s;
        for(const z of chapel?[-depth,depth]:[0]){
          box(x,0,z,.421,.334,.671,iron);box(x,.327,z,.156,1.752,.152,pine);
          rod([x,1.48,z],[.36*s,2.036,z],.104,pine);
          box(x,1.827,z,.189,.112,.186,oxide);
        }
        if(chapel)box(x,2.019,0,.187,.16,1.728,pine);
      }
      box(0,1.993,0,1.908,.187,.283,pine);
      tube(0,1.644,0,.177,.412,iron);tube(0,1.609,0,.394,.139,bronze);
      taper(0,1.133,0,.787,.496,bronze);taper(0,.974,0,.946,.182,'#e6ae49');
      for(const y of [.939,1.038])tube(0,y,0,.96,.059,'#f6ca75');
      tube(0,.766,0,.069,.257,coal);ball(0,.759,0,.185,.217,.185,iron);
      rod([0,.751,0],[.67,.516,.086],.03,ivory);
      if(chapel){
        box(0,2.123,0,1.939,.159,1.939,oxide);
        for(const s of pair){
          tilt(.424*s,2.747,0,1.36,.123,1.933,winter?snow:iron,0,-.8*s);
          for(let j=-2;j<=2;j++)tilt(.424*s,2.804,.411*j,1.36,.05,.049,steel,0,-.8*s);
        }
        rod([0,3.233,0],[0,3.873,0],.073,bronze);
        rod([-.194,3.68,0],[.194,3.68,0],.063,bronze);
      }else{
        box(0,2.153,0,1.964,.091,.428,red);
        for(let j=-2;j<=2;j++)box(.389*j,2.245,0,.163,.013,.376,ivory,.32);
        ring(-.757,1.39,.155,.276,bronze);
      }
      break;
    }
    case 'cable':
    case 'bobbin':{
      const single=kind==='cable',span=single?1.681:.742;
      for(const x of single?[0]:[-.976,.976]){
        drum(x,.964,0,2*span,1.546,coal);
        const turns=single?27:13,step=2*span/turns;
        for(let i=0;i<turns;i++)drum(x-span+step*(i+.5),.964,0,.839*step,1.602,single?(i%4?oxide:'#ad673e'):(i%4?'#465058':'#566169'));
        for(const s of pair){
          const u=x+s*span;
          drum(u,.964,0,.165,1.928,single?green:'#b88d5d');
          drum(u+s*.083,.964,0,.028,1.772,single?'#174744':pine);
          drum(u+s*.115,.964,0,.097,.526,steel);
          drum(u+s*.167,.964,0,.017,.285,coal);
          circle(10,(a,d,i)=>{
            const p=r=>[u+s*.107,.964+a*r,d*r];
            rod(p(.214),p(.853),.072,single?'#518577':'#cdab78');
            drum(u+s*.155,.964+a*.771,d*.771,.046,.093,i%2?iron:bright);
          });
          box(x+s*span*.68,0,0,.149,.137,1.89,pine);
          for(const t of pair)box(x+s*span*.68,.124,.714*t,.184,.397,.236,bronze);
        }
        for(const j of pair)drum(x+j*span*.532,.964,0,.079,1.63,single?ivory:yellow);
      }
      break;
    }
    case 'borer':{
      box(.566,.28,0,2.614,.818,1.44,yellow);
      for(const s of pair){
        box(.583,0,.801*s,2.62,.526,.279,coal);
        for(let j=0;j<13;j++){
          box(-.626+.201*j,.516,.805*s,.161,.055,.322,iron);
          if(j%3===0)face(-.626+.201*j,.26,.934*s,.354,.053,steel);
        }
        rod([1.455,.92,.614*s],[-.69,1.142,.588*s],.182,iron);
        rod([.774,1.261,.597*s],[-.613,1.318,.476*s],.078,bright);
      }
      box(.911,1.076,0,1.538,.511,1.01,oxide);
      box(.914,1.563,0,1.354,.057,.888,iron);
      for(let i=-4;i<=4;i++)box(.914+.136*i,1.617,0,.059,.037,.794,steel);
      drum(-.27,.983,0,.905,.931,iron);
      for(let i=0;i<4;i++){
        const x=-.815-.292*i,r=.857-.168*i;
        drum(x,.96,0,.323,r*2,i%2?steel:'#5b6161');
        circle(13,(u,v,j)=>{
          const p=a=>[x,.96+a*u,a*v];
          rod(p(r*.939),p(r+.074),.095,j%3?bright:bronze);
        });
      }
      drum(-1.884,.96,0,.202,.319,bronze);
      break;
    }
    case 'canoes':{
      for(const x of [-1.37,1.37]){
        box(x,0,0,.252,.143,1.937,iron);
        box(x,.118,0,.124,1.935,.124,pine);
        for(const h of [.148,.828,1.508])box(x,h,0,.136,.093,1.91,'#b4875a');
      }
      for(let j=0;j<3;j++)for(const s of pair){
        const z=.51*s,y=.203+.68*j,c=[red,yellow,green][j];
        // Build each hull in narrowing sections. The tips sweep upwards
        // and separate gunwales frame exposed ribs and two slatted seats.
        for(let i=-9;i<=9;i++){
          const x=i*.251,t=i/9,w=.398-.354*t*t,h=y+.161*t**4;
          box(x,h,z,.268,.117,w*1.769,c);
          for(const d of pair){
            const a=d*.305*t;
            box(x,h+.091,z+d*w*.875,.286,.235,.074,c,a);
            box(x,h+.317,z+d*w*.875,.282,.052,.086,'#ce9e62',a);
          }
          if(i%2===0)box(x,h+.118,z,.057,.044,w*1.754,pine);
          if(Math.abs(i)===4)box(x,h+.232,z,.226,.048,w*1.859,'#d3ae76');
        }
        box(0,y+.251,z,.103,.053,.722,pine);
      }
      break;
    }
    case 'capstan':{
      tube(0,0,0,2.939,.267,iron);bolts(0,.264,0,1.339,16,.105);
      tube(0,.267,0,2.386,.183,oxide);tube(0,.435,0,1.662,1.034,coal);
      for(let i=0;i<8;i++)tube(0,.446+.124*i,0,1.886,.11,i%2?'#866142':'#b18855');
      tube(0,1.427,0,2.443,.147,oxide);tube(0,1.568,0,2.204,.052,iron);
      circle(10,(u,v)=>{
        rod([.391*u,1.62,.391*v],[1.181*u,1.62,1.181*v],.113,'#bc5830');
        tube(.961*u,1.661,.961*v,.091,.058,bronze);
      });
      tube(0,1.616,0,1.025,.139,steel);bolts(0,1.75,0,.428,8);
      tube(0,1.75,0,.575,.184,coal);tube(0,1.919,0,.369,.051,bronze);
      rod([-.88,.632,0],[-1.32,.19,.937],.107,'#b18855');
      break;
    }
    case 'chimney':{
      box(0,0,0,2.892,1.04,2.892,'#6b4132');
      box(0,1,0,2.989,.166,2.989,steel);
      for(let i=0;i<10;i++){
        const d=2.316-.103*i,y=1.153+i*.465;
        tube(0,y,0,d,.468,i%3===2?'#ddc593':i%2?'#a24d39':'#843527');
        tube(0,y+.352,0,d+.052,.054,iron);
      }
      tube(0,5.795,0,1.718,.22,iron);tube(0,6.01,0,1.462,.026,'#111519');
      bolts(0,6.009,0,.799,14,.066);
      for(const s of pair)rod([.249*s,1.15,1.188],[.249*s,5.84,.76],.061,iron);
      for(let i=0;i<16;i++)box(0,1.348+.286*i,1.17-.026*i,.547,.052,.076,steel);
      circle(12,(u,v,i,a)=>{
        const p=(h,b)=>[1.071*cos(b),h,1.071*sin(b)];
        rod(p(4.913,a),p(5.567,a),.041,bronze);
        rod(p(5.558,a),p(5.558,a+PI/6),.048,bronze);
        rod([u*.645,4.706,v*.645],p(4.923,a),.066,iron);
      });
      break;
    }
    case 'clock':{
      tube(0,0,0,.873,.15,iron);bolts(0,.142,0,.354,8,.064);
      taper(0,.143,0,.481,.302,green);tube(0,.435,0,.197,1.062,iron);
      for(const h of [.413,1.213,1.36])tube(0,h,0,.299,.09,bronze);
      face(0,1.841,0,.99,.384,green);
      for(const s of pair){
        face(0,1.841,.192*s,.963,.078,bronze);
        face(0,1.841,.235*s,.864,.022,ivory);
        circle(12,(u,v,i)=>{
          const p=r=>[r*u,1.841+r*v,.25*s];
          rod(p(i%3?.324:.284),p(.404),i%3?.032:.049,coal);
        });
        rod([0,1.841,.27*s],[-.083*s,2.144,.27*s],.048,coal);
        rod([0,1.841,.269*s],[.213*s,1.9,.269*s],.067,coal);
        face(0,1.841,.291*s,.096,.038,red);
      }
      tube(0,2.307,0,.195,.067,iron);ball(0,2.406,0,.14,.156,.14,bronze);
      break;
    }
    case 'core':{
      for(const x of [-1.668,0,1.668]){
        box(x,0,0,.198,.204,2.899,pine);
        for(const s of pair)box(x,.122,s*1.346,.151,1.259,.144,iron);
      }
      for(let i=0;i<4;i++)for(let j=0;j<5-i;j++){
        const z=(j-2+i*.5)*.491,h=.45+.433*i;
        drum(0,h,z,3.781,.493,['#a26248','#7a7464','#bd9870','#7b4934'][(i+j)%4]);
        for(const s of pair){
          drum(1.84*s,h,z,.108,.503,ivory);
          drum(1.9*s,h,z,.02,.346,'#927965');
          drum(1.618*s,h,z,.093,.51,i%2?yellow:red);
        }
        for(let k=0;k<3;k++)drum(-1.121+k*.825+.281*sin(2*i+j+k),h,z,.034+.084*Math.abs(sin(j*3+k)),.5,k===1?iron:'#d7c3a2');
      }
      for(const x of [-1.246,1.246]){
        box(x,1.986,0,.119,.042,.761,green);
        for(const s of pair)rod([x,1.997,.33*s],[x,.18,1.427*s],.111,green);
        box(x,2.022,0,.176,.047,.187,steel);
      }
      break;
    }
    case 'coreborer':{
      box(0,0,0,2.786,.237,2.725,iron);tube(0,.235,0,1.411,.184,steel);
      tube(0,.419,0,1.126,.044,coal);tube(0,.441,0,.391,3.112,bright);
      for(const s of pair){
        box(.874*s,.205,-.32,.176,3.992,.26,yellow);
        rod([1.114*s,.223,1.142],[.869*s,2.889,-.321],.133,oxide);
        box(.873*s,.441,-.142,.097,3.345,.099,bright);
        for(let i=0;i<7;i++)box(.869*s,.723+i*.401,-.121,.173,.074,.079,iron);
      }
      box(0,4.051,-.308,2.13,.239,.582,yellow);
      box(0,3.192,-.106,1.76,.551,.724,oxide);
      tube(0,3.722,.086,.597,.566,iron);tube(0,4.273,.086,.484,.17,steel);
      for(let i=0;i<28;i++){
        const p=j=>[.262*cos(.765*j),.535+.09*j,.262*sin(.765*j)];
        rod(p(i),p(i+1),.159,bronze);
      }
      box(0,.21,-.97,1.448,.95,.643,green);
      for(let j=-3;j<=3;j++)box(.169*j,1.15,-.97,.087,.049,.521,steel);
      break;
    }
    case 'crusher':{
      box(0,0,0,4.821,.374,2.814,iron);
      for(const s of pair){
        box(s*1.529,.368,0,1.342,1.484,2.018,oxide);
        tilt(1.085*s,1.936,0,.28,2.385,2.141,steel,0,-.42*s);
        for(let j=-5;j<=5;j++)tilt(.927*s,1.985,j*.183,.118,2.291,.116,j%2?iron:bright,0,-.42*s);
        box(0,.375,s*1.092,3.822,2.584,.172,oxide);
        box(0,2.935,s*1.099,3.926,.145,.224,yellow);
        for(let j=-2;j<=2;j++)box(j*.76,.549,s*1.187,.103,2.253,.108,bronze);
        face(1.721,1.468,1.287*s,1.528,.172,coal);
        face(1.721,1.468,1.38*s,1.33,.059,iron);
        circle(8,(u,v)=>rod([1.721,1.468,1.427*s],[1.721+.674*u,1.468+.674*v,1.427*s],.09,yellow));
        face(1.721,1.468,1.427*s,.457,.116,steel);
      }
      box(0,.364,0,1.721,.342,2.065,coal);
      for(let j=0;j<12;j++)ball(.421*sin(j*4),.766+.13*cos(j),.741*cos(j*7),.412,.418,.374,j%2?'#786856':'#a28b77');
      break;
    }
    case 'davit':{
      tube(-1,0,0,1.788,.38,iron);bolts(-1,.375,0,.756,14,.114);
      tube(-1,.373,0,.925,.254,steel);tube(-1,.612,0,.513,2.733,bronze);
      for(const s of pair){
        rod([-1,1.447,.233*s],[1.547,3.573,.143*s],.151,yellow);
        rod([-1,3.258,.233*s],[1.547,3.573,.143*s],.109,iron);
        face(-1,1.643,.35*s,.653,.116,oxide);
        face(-1,1.643,.422*s,.237,.091,steel);
        rod([1.548,3.578,.067*s],[1.548,1.405,.067*s],.038,coal);
        rod([1.533,1.43,0],[1.333,.914,.957*s],.048,bright);
      }
      for(let j=0;j<5;j++){
        const x=-.902+.488*j;
        rod([x,3.275+.122*(x+1),0],[x+.339,1.454+.835*(x+1.339),0],.079,oxide);
      }
      face(1.548,3.56,0,.539,.357,oxide);
      face(1.548,3.56,0,.239,.413,steel);
      ring(1.546,1.382,0,.394,bronze);
      for(let i=-3;i<=3;i++)box(1.217,0,i*.331,1.394,.908,.32,pine);
      for(const z of [-.895,.895])box(1.217,.899,z,1.448,.093,.11,iron);
      break;
    }
    default:return false;
  }
  return true;
}
