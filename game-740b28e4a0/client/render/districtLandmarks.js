// Seeded landmarks with equipment tied to their solid pads. Millrace rotates
// both the press and the reels as a complete batch after construction.
import {THREE as T,matrixAt} from './surface.js';
const pair=[-1,1],coal='#1b242a',iron='#404a50',steel='#839297',zinc='#b5bfbc',
 red='#b63825',rust='#873f27',ivory='#eee3c9',snow='#dcebf5',gold='#eba539',amber='#df7a20',
 oak='#845032',blue='#2c6279',glass='#183746',teal='#296563',warm='#ffdc88';
const face=new T.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const axle=new T.CylinderGeometry(.5,.5,1,20).rotateZ(Math.PI/2);
const hex=new T.CylinderGeometry(.5,.5,1,6),lump=new T.DodecahedronGeometry(.5);
const cap=new T.CylinderGeometry(.19,.5,1,18);
const dome=new T.SphereGeometry(1.891,27,11,0,2*Math.PI,0,Math.PI/2);
const radomeJoints=new T.IcosahedronGeometry(1.904,1).attributes.position;
const {sin,cos,PI}=Math;
function circle(n,fn){
  for(let j=0;j<n;j++){const a=j*2*PI/n;fn(cos(a),sin(a),j,a)}
}

// The actual waterwheel is rendered with the river structures. Reuse its
// complete local geometry in the landmark editor and in the bounds tests.
export function millWheel(b,x,z){
  const h=2.335;
  const p=(j,r,v)=>[x+v,h+r*cos(j*PI/12),z+r*sin(j*PI/12)];
  for(const s of pair){
    const X=x+s*.811;
    b.box(X,0,z,.363,.285,2.36,iron);
    for(const t of pair){
      b.limb([X,.188,z+1.034*t],[X,h,z],.191,oak);
      b.box(X,.174,z+t*1.021,.339,.269,.351,steel);
    }
    b.box(X,h-.256,z,.293,.476,.607,iron);
    b.add(axle,matrixAt(X,h,z,.335,.408,.408),gold);
    for(let j=0;j<24;j++){
      for(const r of [1.852,2.184])b.limb(p(j,r,.55*s),p(j+1,r,.55*s),.109,r===1.852?rust:red);
      if(j%2===0)b.limb(p(j,.199,.55*s),p(j,2.138,.55*s),.144,j%4?oak:rust);
      b.limb(p(j,2.137,.569*s),p(j,2.137,.688*s),.093,ivory);
    }
    b.add(axle,matrixAt(x+s*.534,h,z,.203,.626,.626),iron);
  }
  b.add(axle,matrixAt(x,h,z,1.89,.265,.265),coal);
  for(let j=0;j<24;j++){
    b.limb(p(j,2.035,-.562),p(j,2.035,.562),.309,j%4?'#af4124':'#d57838');
    b.limb(p(j+.247,2.166,-.577),p(j+.247,2.166,.577),.098,j%3?red:rust);
  }
}

export function districtLandmark(b,kind,X,Z,winter,{box,tube,drum,rod,ball}){
  const mesh=(g,x,y,z,w,h,d,c,a=0)=>b.add(g,matrixAt(X+x,y,Z+z,w,h,d,a),c,.23);
  const disc=(x,y,z,d,t,c)=>mesh(face,x,y,z,d,d,t,c);
  const bolt=(x,y,z,d,c=zinc)=>mesh(hex,x,y+.023,z,d,.046,d,c);
  function bolts(x,y,z,r,n,d=.084,c=zinc){
    circle(n,(u,v)=>bolt(x+u*r,y,z+v*r,d,c));
  }
  function lamp(x,y,z,c){
    tube(x,y,z,.235,.063,coal);tube(x,y+.063,z,.187,.189,c);tube(x,y+.252,z,.211,.036,iron);
  }
  function vent(x,y,z,w,d,n){
    box(x,y,z,w,.038,d,coal);
    for(let i=0;i<n;i++)box(x+w*((i+.5)/n-.5),y+.036,z,w*.42/n,.052,d*.93,steel);
  }
  function wheels(list,r){
    for(const x of list){
      disc(x,r,0,r*.54,1.486,iron);
      for(const s of pair){
        disc(x,r,.76*s,r*2,.221,coal);disc(x,r,.831*s,r*1.76,.105,steel);
        disc(x,r,.884*s,r*1.34,.029,iron);disc(x,r,.902*s,r*.64,.074,gold);
      }
    }
  }
  switch(kind){
    case 'paddle':millWheel(b,X,Z);break;
    case 'kilns':{
      for(const s of pair){
        const x=s*1.176;
        tube(x,0,0,1.932,.237,iron);tube(x,.226,0,1.844,1.201,s<0?'#744238':'#6a4c3c');
        for(const h of [.318,1.133,1.409])tube(x,h,0,1.901,.066,coal);
        mesh(cap,x,1.643,0,1.841,.345,1.841,rust);
        tube(x,1.806,0,.624,.091,iron);tube(x,1.897,0,.388,.601,coal);
        tube(x,2.463,0,.458,.099,steel);tube(x,2.561,0,.343,.016,'#141718');
        circle(10,(u,v)=>rod([x+.345*u,1.831,.345*v],[x+.89*u,1.507,.89*v],.049,iron));
        box(x,.134,.881,.842,.896,.127,iron);box(x,.237,.941,.663,.611,.064,coal);
        for(let i=-2;i<=2;i++)box(x+i*.109,.283,.977,.04,.381,.037,i%2?rust:amber);
        box(x,.714,.974,.455,.046,.042,zinc);
        for(const y of [.389,.765])box(x-.34,y,.96,.157,.064,.06,steel);
      }
      break;
    }
    case 'kiosk':{
      box(0,0,0,1.876,.147,1.72,iron);
      box(0,.147,0,1.695,.979,1.557,red);
      box(0,1.119,0,1.627,.914,1.491,glass);
      for(const s of pair){
        for(const t of pair)box(.78*s,1.062,.74*t,.132,1.036,.122,'#cf6335');
        box(s*.846,.779,0,.052,.156,1.541,ivory);
        box(s*.44,.282,.779,.668,.39,.044,rust);
        for(let j=0;j<4;j++)box(s*.44,.317+j*.074,.803,.524,.038,.03,iron);
      }
      box(0,1.094,.864,1.793,.098,.24,steel);box(-.414,1.19,.83,.31,.195,.162,coal);
      box(0,1.975,0,1.926,.234,1.884,gold);box(0,2.203,0,1.97,.102,1.937,winter?snow:ivory);
      box(0,2.014,.951,1.54,.131,.041,coal);
      for(let j=-2;j<=2;j++)box(j*.27,2.041,.978,.194,.069,.019,warm);
      vent(-.24,2.305,-.221,.94,.694,7);lamp(.66,2.305,.669,amber);
      break;
    }
    case 'liftcage':{
      box(0,0,0,2.952,.21,2.952,iron);
      for(let j=-4;j<=4;j++)box(.308*j,.207,0,.299,.081,2.724,j%2?oak:'#99643f');
      for(const s of pair){
        for(const t of pair){
          box(s*1.313,.174,t*1.312,.209,2.799,.214,iron);
          box(s*1.313,.326,t*1.312,.232,.433,.243,gold);
        }
        for(let j=-3;j<=3;j++)box(s*1.324,.273,j*.329,.121,2.604,.089,steel);
        for(const h of [.359,1.126,2.678])box(0,h,s*1.369,2.772,.119,.111,rust);
        for(const t of pair)rod([t*1.243,.447,s*1.339],[-t*1.243,2.708,s*1.339],.082,amber);
        box(1.326*s,2.803,0,.173,.235,2.84,gold);
        box(0,2.803,1.323*s,2.828,.235,.186,gold);
      }
      for(let j=-4;j<=4;j++)box(j*.28,2.84,0,.083,.117,2.654,iron);
      for(const x of [-.841,.841]){
        box(x,2.941,0,.177,.319,2.711,iron);
        drum(x,3.385,0,.205,.71,gold);
      }
      drum(0,3.385,0,1.729,.482,coal);
      for(let i=-4;i<=4;i++)drum(i*.153,3.385,0,.067,.517,steel);
      break;
    }
    case 'loco':{
      // The existing fleet kit carries the engine fans and gallery rails.
      wheels([-1.75,-.983,.978,1.723],.274);
      box(0,.361,0,4.817,.314,1.833,iron);box(.61,.669,0,3.419,.735,1.21,'#bb7525');
      box(-1.637,.665,0,1.376,.556,1.719,'#c78a2a');
      box(-1.637,1.218,0,1.337,.581,1.653,glass);
      box(-1.651,1.776,0,1.493,.124,1.842,'#a76f23');
      for(const s of pair){
        box(-1.643,1.186,.824*s,.095,.614,.074,gold);
        for(const t of pair)box(-1.638+.61*t,1.184,.809*s,.121,.605,.12,gold);
        box(-1.683,.854,.866*s,.457,.059,.051,ivory);
        box(0,.529,.911*s,4.686,.049,.045,red);
        for(let j=0;j<5;j++){
          box(-.534+j*.59,.751,s*.607,.476,.534,.046,coal);
          for(let q=0;q<4;q++)box(-.534+j*.59,.814+q*.113,s*.634,.426,.039,.032,iron);
        }
        box(2.369,.821,.461*s,.138,.204,.237,warm);
        rod([-1.686,.296,s*.927],[-1.014,.296,s*.927],.063,zinc);
      }
      box(1.978,1.382,0,.364,.357,.375,iron);tube(1.978,1.719,0,.268,.187,coal);
      for(let j=-3;j<=3;j++)box(2.415,.394,j*.244,.085,.233,.225,j%2?coal:gold);
      break;
    }
    case 'marquee':{
      tube(0,0,0,2.463,.184,iron);tube(0,.177,0,2.282,.84,'#722835');
      tube(0,.951,0,2.558,.169,'#bd8849');tube(0,1.12,0,2.192,1.153,glass);
      circle(10,(u,v,i,a)=>{
        box(1.082*u,1.086,1.082*v,.107,1.204,.106,gold,-a);
        box(1.121*u,.218,1.121*v,.065,.694,.072,'#c18d59',-a);
      });
      tube(0,2.222,0,2.919,.343,'#922938');tube(0,2.229,0,2.951,.054,gold);
      tube(0,2.562,0,2.883,.094,winter?snow:ivory);
      circle(28,(u,v)=>mesh(hex,1.381*u,2.62,1.381*v,.117,.118,.117,warm));
      for(const s of pair){
        box(.682*s,2.651,0,.973,1.014,.234,'#752a34');
        for(let j=0;j<4;j++)box(.68*s,2.776+.224*j,.134,.73-.118*j,.102,.076,warm);
        box(.682*s,3.655,0,1.011,.074,.28,gold);
      }
      disc(0,3.178,0,.883,.327,'#b33433');disc(0,3.178,.171,.733,.059,gold);
      for(let j=-1;j<=1;j++)box(j*.156,2.98,.212,.076,.402,.058,red);
      break;
    }
    case 'medevac':{
      for(const s of pair){
        rod([-1.984,.052,s*.565],[.581,.052,s*.565],.104,coal);
        rod([-1.984,.052,s*.565],[-2.169,.213,s*.565],.082,coal);
        for(const x of [-1.461,.206])rod([x,.059,s*.565],[x,.635,s*.398],.085,iron);
      }
      ball(-.698,.936,0,3.196,1.521,1.767,ivory);
      ball(-1.687,1.102,0,1.32,1.102,1.586,glass);
      rod([-2.33,1.106,0],[-1.582,1.679,0],.08,ivory);
      for(const s of pair){
        box(-.56,.639,.8*s,1.174,.548,.103,ivory);
        box(-.799,1.154,.73*s,.537,.269,.105,glass);
        box(-.499,.805,.87*s,1.277,.116,.07,red);
        box(-.188,.676,.921*s,.418,.427,.082,ivory);
        box(-.188,.832,.967*s,.333,.099,.038,red);box(-.188,.72,.967*s,.095,.32,.038,red);
        drum(-.305,1.614,.306*s,.841,.364,iron);
        drum(.117,1.614,.306*s,.08,.223,coal);
      }
      rod([.236,.994,0],[2.265,1.341,0],.257,red);
      box(2.172,1.241,0,.364,.849,.156,ivory);box(2.172,1.909,0,.377,.146,.163,red);
      box(1.806,1.284,0,.274,.092,1.024,red);disc(2.179,1.611,.152,.148,.211,iron);
      for(const s of pair)rod([2.179,1.611,.28],[2.179+.243*s,1.611+.246*s,.28],.065,coal);
      tube(-.454,1.568,0,.193,.493,iron);tube(-.454,2.051,0,.383,.106,coal);
      for(const s of pair){
        const a=.363*s;
        box(-.454,2.058,0,4.011,.073,.121,coal,a);
        for(const t of pair)box(-.454+t*1.872*cos(a),2.058,-t*1.872*sin(a),.159,.082,.128,gold,a);
      }
      tube(-.454,2.145,0,.231,.068,red);
      break;
    }
    case 'muckcart':{
      wheels([-1.509,1.509],.399);
      box(0,.573,0,4.709,.288,1.849,coal);
      for(let i=0;i<4;i++)box(0,.856+.231*i,0,3.472+i*.41,.242,1.239+i*.202,i%2?'#894c2d':'#9e6334');
      for(const s of pair){
        box(0,1.776,s*.898,4.809,.149,.137,steel);
        box(s*2.326,1.772,0,.17,.146,1.815,iron);
        for(const x of [-1.543,0,1.543])rod([x,.75,.637*s],[x,1.793,.925*s],.113,iron);
      }
      for(let i=0;i<21;i++){
        const z=.477*(Math.floor(i/7)-1);
        mesh(lump,(i%7-3)*.627,1.792+.13*sin(i*9)+.227*(1-Math.abs(2*z)),z,.701,.539,.584,i%3?iron:'#6b6258',i*.68);
      }
      break;
    }
    case 'press':{
      box(0,0,0,3.937,.282,2.823,iron);
      box(0,.273,0,3.624,.557,2.632,teal);
      box(0,.83,0,2.83,.161,2.419,steel);
      for(const s of pair){
        for(const t of pair){
          const x=1.617*s,z=1.081*t;
          tube(x,.646,z,.411,.45,coal);tube(x,1.094,z,.238,2.131,zinc);
          tube(x,3.267,z,.377,.117,iron);bolt(x,3.383,z,.213);
        }
        box(s*1.727,.754,0,.316,1.899,.744,red);
        box(s*1.865,1.577,0,.178,.644,.604,coal);
        for(let j=-1;j<=1;j++)drum(s*1.93,1.914,.159*j,.078,.102,j===1?red:gold);
      }
      for(let j=-3;j<=3;j++)box(0,.986,j*.289,2.615,.229,.262,j%2?'#753821':iron,j*.022);
      box(0,1.236,0,2.884,.292,2.455,gold);
      tube(0,1.524,0,.858,1.291,zinc);tube(0,2.115,0,1.221,.782,iron);
      box(0,2.815,0,3.858,.469,2.624,red);tube(0,3.281,0,1.338,.132,iron);
      bolts(0,3.408,0,.545,10);tube(0,3.406,0,.569,.127,steel);
      for(const s of pair){
        vent(s*1.193,3.284,0,.702,1.429,5);
        for(let j=-5;j<=5;j++)box(j*.317,2.919,s*1.322,.259,.17,.054,j%2?gold:coal);
      }
      break;
    }
    case 'punchclock':{
      box(0,0,0,1.781,.196,1.442,iron);
      box(0,.184,0,1.481,.256,1.108,zinc);
      box(0,.432,0,1.418,1.784,.881,teal);
      for(const s of pair){
        disc(0,1.548,.445*s,1.145,.128,gold);disc(0,1.548,.52*s,1.003,.037,ivory);
        circle(12,(u,v,j)=>{
          disc(.419*u,1.548+.419*v,.548*s,j%3?.043:.08,.026,coal);
        });
        rod([0,1.548,.568*s],[s*.246,1.719,.568*s],.063,coal);
        rod([0,1.548,.569*s],[-s*.15,1.903,.569*s],.049,coal);
        box(0,.648,.475*s,.873,.232,.132,iron);box(0,.746,.55*s,.681,.047,.035,coal);
        box(.085,.672,.625*s,.288,.084,.194,ivory);
        for(let i=0;i<5;i++)box(.724*s,.686+i*.222,0,.091,.141,.712,'#947451');
      }
      box(0,2.217,0,1.694,.141,1.283,winter?snow:steel);
      vent(-.233,2.352,0,.852,.624,6);lamp(.54,2.352,0,amber);break;
    }
    case 'pylon':{
      box(0,0,0,1.678,.236,1.692,steel);
      tube(0,.233,0,.942,.127,iron);bolts(0,.36,0,.367,8,.103);
      tube(0,.353,0,.364,2.559,red);
      for(const y of [.746,1.44,2.182])tube(0,y,0,.381,.243,ivory);
      box(0,2.87,0,1.923,.183,.432,iron);
      for(const s of pair){
        rod([0,2.26,0],[.731*s,2.924,0],.092,steel);
        disc(.688*s,2.813,0,.549,.493,coal);
        for(const t of pair)disc(.688*s,2.813,.254*t,.33,.054,zinc);
        box(-.38,.213,s*.206,.052,2.775,.064,iron);
      }
      for(let j=0;j<9;j++)box(-.381,.476+j*.267,0,.055,.047,.442,gold);
      rod([.71,2.79,.108],[.604,1.463,.288],.068,iron);
      rod([.604,1.463,.288],[.805,.881,.296],.067,iron);
      box(.626,.768,.254,.592,.097,1.104,gold);
      for(let j=-2;j<=2;j++)box(.588,.862,.26+j*.208,.463,.067,.184,coal);
      box(.397,.897,.254,.081,.468,1.097,gold);
      rod([-.66,2.554,.081],[-.587,2.146,.346],.046,coal);
      rod([-.587,2.146,.346],[-.809,1.893,.476],.044,coal);
      break;
    }
    case 'radome':{
      tube(0,0,0,3.957,.217,iron);tube(0,.207,0,3.579,1.157,'#4d6474');
      tube(0,1.107,0,3.786,.174,gold);tube(0,1.272,0,3.915,.175,iron);
      mesh(dome,0,1.431,0,1,1,1,winter?'#cedae9':'#cecfca');
      // Great-circle ribs stay on the skin instead of cutting straight
      // through the dome. Emit only one of each pair of shared edges.
      const v=radomeJoints;
      for(let j=0;j<v.count;j+=3)for(let q=0;q<3;q++){
        const a=new T.Vector3().fromBufferAttribute(v,j+q);
        const d=new T.Vector3().fromBufferAttribute(v,j+(q+1)%3);
        if(a.y<0||d.y<0||(a.x-d.x||a.y-d.y||a.z-d.z)>0)continue;
        const p=t=>{const r=a.clone().lerp(d,t).setLength(1.904);return [r.x,r.y+1.431,r.z]};
        for(let i=0;i<2;i++)rod(p(i/2),p((i+1)/2),.038,'#88999c');
      }
      circle(12,(u,v,j,a)=>box(u*1.761,.206,v*1.761,.112,.91,.194,iron,-a));
      box(0,.15,1.747,.751,.883,.231,coal);box(0,.196,1.888,.553,.774,.072,steel);
      tube(0,3.253,0,.433,.146,iron);lamp(0,3.398,0,red);break;
    }
    case 'reels':{
      for(const s of pair)box(0,0,.641*s,4.889,.165,.256,oak);
      for(const [x,y] of [[-1.478,.878],[0,.878],[1.478,.878],[-.739,2.132],[.739,2.132]]){
        disc(x,y,0,1.428,1.755,x>0?'#d5c5a7':'#ceb384');
        for(const s of pair){
          disc(x,y,s*.885,1.35,.038,ivory);disc(x,y,s*.908,.488,.041,'#9c7645');
          disc(x,y,s*.937,.305,.039,coal);disc(x,y,s*.549,1.443,.098,teal);
          box(x+.308,y+.238,s*.923,.213,.124,.037,gold);
        }
        box(x+.037,y+.713,0,.202,.022,.297,'#f0e3ce');
      }
      for(const s of pair)box(s*2.262,.143,0,.211,.401,1.593,oak);
      break;
    }
    case 'rotor':{
      // Top of the rotating shaft clears the fixed slip ring in the gallery.
      tube(0,0,0,4.957,.554,iron);tube(0,.546,0,4.7,.207,amber);
      tube(0,.75,0,4.424,.37,coal);tube(0,1.1,0,4.189,.159,iron);
      circle(18,(u,v,j,a)=>{
        box(1.463*u,1.213,1.463*v,1.296,.84,.202,j%2?'#607f86':'#3d6269',.304-a);
        box(1.457*u,2.049,1.457*v,1.232,.072,.147,j%2?zinc:steel,.304-a);
        box(1.917*u,1.281,1.917*v,.184,.765,.316,'#ae672f',-a);
        bolt(2.275*u,.75,2.275*v,.108);
      });
      tube(0,1.211,0,1.659,.921,rust);tube(0,2.118,0,1.814,.189,gold);
      tube(0,2.302,0,1.439,.196,iron);tube(0,2.488,0,.784,.228,teal);
      bolts(0,2.494,0,.603,12);break;
    }
    case 'scanner':{
      box(0,0,0,4.957,.318,1.936,iron);
      for(let j=-5;j<=5;j++)box(j*.286,.315,0,.216,.046,1.588,j%2?steel:zinc);
      for(const s of pair){
        const x=2.044*s;
        box(x,.287,0,.831,.468,1.889,coal);
        box(x,.666,0,.718,2.531,1.667,amber);
        for(const t of pair){
          box(x,.688,.821*t,.572,2.387,.112,iron);
          for(let j=0;j<5;j++)box(x,.813+j*.441,.889*t,.522,.195,.036,gold);
          box(0,2.949,.833*t,3.943,.139,.125,zinc);
        }
        box(x*.812,.721,0,.086,1.951,.218,'#83e3df');
      }
      box(0,2.86,0,4.875,.552,1.603,blue);box(0,3.396,0,4.917,.114,1.726,winter?snow:steel);
      box(0,2.664,0,3.393,.231,.644,coal);
      for(const s of pair){
        lamp(s*2.131,3.508,0,amber);
        vent(s*1.207,3.51,0,1.113,1.106,7);
      }
      box(0,3.508,0,.843,.16,1.512,blue);box(0,3.664,0,.441,.055,1.454,ivory);break;
    }
    case 'scope':{
      tube(0,0,0,4.889,.317,iron);tube(0,.31,0,4.25,.244,steel);tube(0,.55,0,3.567,.281,coal);
      tube(0,.828,0,2.749,.574,iron);bolts(0,.549,0,1.979,24,.107);
      for(const s of pair){
        const z=s*1.224;
        box(0,1.369,z,1.178,1.416,.413,zinc);
        rod([.758,.865,z],[.261,2.708,z],.152,steel);
        rod([-.758,.865,z],[-.261,2.708,z],.152,steel);
        disc(0,2.776,z,1.187,.749,amber);disc(0,2.776,z*1.313,.781,.11,iron);
        disc(0,2.776,z*1.358,.312,.098,zinc);
      }
      const angle=.407;
      const part=(x,l,r,c)=>{
        const m=new T.Matrix4().makeRotationZ(angle);
        m.scale(new T.Vector3(l,r,r)).setPosition(X+x*cos(angle),2.787+x*sin(angle),Z);
        b.add(axle,m,c,.171);
      };
      part(0,3.819,1.66,'#bdc8cd');part(-1.86,.487,1.813,iron);
      for(const s of pair)part(s*1.184,.128,1.761,steel);
      part(1.831,.586,1.934,iron);part(2.12,.039,1.749,coal);part(2.144,.037,1.53,blue);
      part(.017,.627,1.93,'#596875');part(-2.129,.13,.557,coal);
      for(const s of pair)rod([-.958,3.064,.704*s],[1.052,3.908,.637*s],.071,red);
      break;
    }
    case 'score':{
      box(0,0,0,5.931,.329,1.963,iron);box(0,.298,0,5.786,.182,1.774,steel);
      for(const s of pair){
        box(2.403*s,.437,0,.367,2.476,.487,blue);
        box(2.403*s,.473,0,.897,.371,1.494,zinc);
        for(const t of pair)rod([2.405*s,.686,.699*t],[2.402*s,1.714,0],.113,iron);
      }
      box(0,1.711,0,5.811,2.361,.532,coal);
      box(0,4.049,0,5.952,.143,.877,winter?snow:zinc);
      for(const s of pair){
        for(const t of pair){
          const x=1.544*t*s,c=t<0?'#ff9d53':'#91e2fe';
          box(x,1.779,.271*s,2.359,2.117,.031,'#0c1b25');
          box(x,3.792,.312*s,1.873,.099,.067,c);
          for(const segment of t<0?'02346':'25'){
            const j=+segment;
            box(x+s*[0,-.44,.44,0,-.44,.44,0][j],3.513-[0,.701,.701,.792,1.5,1.5,1.589][j],
              .327*s,j%3?.125:.929,j%3?.632:.123,.073,c);
          }
        }
        for(const y of [2.381,2.988])box(0,y,.293*s,.174,.174,.087,warm);
      }
      for(let j=-2;j<=2;j++)box(j*.838,4.183,0,.732,.07,.526,j%2?iron:steel);
      break;
    }
    case 'shaft':{
      // Keep the whole winding tower on its former four-by-three solid
      // island. The low raised curb makes the boundary readable from above.
      box(0,0,0,3.984,.201,2.979,'#737777');
      box(0,.196,0,3.764,.122,2.796,iron);
      box(0,.316,0,2.478,.078,1.935,coal);
      for(const s of pair){
        for(const t of pair){
          box(s*1.521,.317,t*1.039,.522,.288,.551,steel);
          rod([s*1.521,.549,t*1.039],[s*.761,3.957,t*.56],.205,rust);
          rod([s*1.521,.602,t*1.039],[-s*.748,3.631,t*.593],.092,iron);
        }
        box(s*1.802,.314,0,.115,.153,2.673,gold);
        for(let j=-5;j<=5;j++)box(j*.318,.316,s*1.247,.297,.089,.215,j%2?gold:coal);
        rod([.482*s,.372,0],[.482*s,4.419,0],.048,zinc);
        box(.479*s,3.796,0,.235,.257,1.726,iron);
        drum(.482*s,4.404,0,.239,.995,gold);drum(.482*s,4.404,0,.262,.793,iron);
      }
      for(let j=-4;j<=4;j++)box(j*.247,.395,0,.076,.056,1.787,steel);
      box(0,3.752,0,2.469,.236,1.675,red);
      drum(0,4.402,0,1.685,.285,steel);
      for(const s of pair){
        box(s*.811,3.947,0,.185,.489,.567,rust);
        box(0,3.969,s*.794,2.435,.432,.061,iron);
        for(let j=-4;j<=4;j++)box(.246*j,4.092,s*.836,.16,.135,.036,j%2?gold:coal);
      }
      lamp(-.982,3.976,.38,amber);break;
    }
    default:return false;
  }
  return true;
}
