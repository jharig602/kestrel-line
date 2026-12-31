// Fixed outdoor machinery, water and mountain landmarks. Coordinates are
// relative to the collision centre, before Millrace's quarter turn.
import {THREE as T,matrixAt} from './surface.js';
const pair=[-1,1],ink='#18242a',iron='#485458',zinc='#a2afaf',cream='#ebe2c9',gold='#db972b',
  snow='#e3eef6',red='#b23521',pine='#825734',marine='#27637a',ice='#90cbe1',frost='#bae5f3';
const spike=new T.ConeGeometry(.5,1,7),drop=spike.clone().rotateX(Math.PI),
  stone=new T.DodecahedronGeometry(.5),rim=new T.TorusGeometry(.468,.032,6,24).rotateX(Math.PI/2);
const {sin,cos,PI}=Math;
function circle(n,draw){
  for(let j=0;j<n;j++){const a=2*j*PI/n;draw(cos(a),sin(a),j,a);}
}
export function fieldLandmark(b,k,X,Z,winter,{box,tube,drum,rod}){
  const mesh=(g,x,y,z,w,h,d,c,a=0)=>b.add(g,matrixAt(X+x,y,Z+z,w,h,d,a),c,.21);
  switch(k){
    case 'fan':{
      // Pitch the blades back behind the wire cage. The former fan case
      // started a half-height above its drum, leaving a gap under the body.
      box(0,0,0,1.91,.19,2.96,ink);
      box(0,.16,0,1.61,2.84,2.93,'#384d53');
      drum(0,1.55,0,1.673,2.69,ink);
      for(const s of pair){
        for(const z of pair)box(s*.842,.202,z*1.388,.16,2.79,.124,gold);
        circle(9,(u,v,i,a)=>{
          const c=i%2?zinc:'#87999b';
          rod([s*.87,1.55+.21*u,.21*v],[s*.835,1.55+1.16*cos(a+.31),1.16*sin(a+.31)],.108,c);
          rod([s*.85,1.55+.49*u,.49*v],[s*.838,1.55+1.14*cos(a+.15),1.14*sin(a+.15)],.111,c);
        });
        for(let j=-4;j<=4;j++){
          const h=Math.sqrt(1.3**2-(j*.276)**2);
          rod([s*.963,1.55-h,j*.276],[s*.963,1.55+h,j*.276],.037,iron);
        }
      }
      drum(0,1.55,0,1.936,.593,gold);drum(0,1.55,0,1.99,.294,iron);
      for(const s of pair){
        box(0,3,s*.682,1.345,.043,1.09,ink);
        for(let j=-3;j<=3;j++)box(j*.181,3.043,s*.682,.074,.072,1.012,zinc);
      }
      break;
    }
    case 'float':{
      // Launch trolley, tied-down outboard and throw line.
      for(const x of [-1.12,1.12]){
        box(x,0,0,.243,.25,1.574,pine);box(x,.24,0,.18,.153,1.745,iron);
      }
      box(0,.29,0,3.4,.332,1.515,ink);
      for(const s of pair){
        drum(-.121,.645,s*.683,3.384,.568,'#d76026');
        for(const x of [-1.373,-.427,.628,1.331]){
          drum(x,.645,s*.683,.108,.588,ink);
          box(x,.92,s*.683,.127,.046,.136,cream);
        }
        rod([1.51,.645,s*.69],[1.677,.66,0],.5,'#da6228');
        for(const x of [-1.36,-.34,.68]){
          rod([x,.951,s*.683],[x+.407,.823,s*.814],.036,cream);
          rod([x+.407,.823,s*.814],[x+.932,.951,s*.683],.036,cream);
        }
      }
      for(const x of [-.732,.488])box(x,.7,0,.298,.086,1.18,'#b68955');
      box(-1.58,.469,0,.16,.517,.86,iron);box(-1.672,.835,0,.523,.677,.572,ink);
      box(-1.672,1.267,0,.529,.083,.587,red);box(-1.672,1.507,0,.352,.04,.27,zinc);
      rod([-1.46,1.14,0],[-.906,.975,.206],.077,iron);
      mesh(rim,.978,.68,0,.65,.73,.65,cream);mesh(rim,.978,.734,0,.588,.74,.588,gold);
      break;
    }
    case 'fountain':{
      tube(0,0,0,2.94,.196,'#696f72');tube(0,.193,0,2.746,.219,'#898e8b');
      tube(0,.412,0,2.623,.071,ice);
      circle(22,(u,v,j,a)=>{
        box(1.344*u,.38,1.344*v,.225,.193,.366,j%3?'#aaa99f':'#999b96',-a);
        if(j%3===0)box(.942*u,.48,.942*v,.416,.01,.028,frost,.27-a);
      });
      tube(0,.474,0,.782,.126,zinc);tube(0,.6,0,.436,.557,'#858783');
      for(const h of [.698,1.018])tube(0,h,0,.515,.068,cream);
      tube(0,1.15,0,1.29,.127,'#8a908e');tube(0,1.273,0,1.211,.073,frost);
      circle(15,(u,v,j)=>{
        const h=.252+((j*7)%11)*.046;
        mesh(drop,u*.58,1.306-h/2,v*.58,.173,h,.173,j%3?frost:ice,j);
      });
      for(let j=0;j<5;j++){
        const h=.59+.381*cos(j);
        mesh(spike,sin(j)*.156,1.326+h/2,cos(j)*.134,.271,h,.337,j%2?ice:snow,j);
      }
      break;
    }
    case 'fuelrack':{
      box(0,0,0,1.916,.188,1.79,iron);
      for(const s of pair){
        const x=s*.449;
        tube(x,.188,0,.811,.966,'#18777f');
        for(const h of [.222,.544,.88,1.129])tube(x,h,0,.842,.045,ink);
        tube(x,1.154,0,.751,.041,winter?snow:zinc);
        tube(x,1.192,.216,.168,.089,red);
        box(s*.879,.15,0,.091,1.118,1.633,iron);
        for(const t of pair)box(s*.859,.189,.761*t,.133,1.176,.116,gold);
        rod([x,1.26,.216],[x,1.302,.634],.06,iron);
        rod([x,1.302,.634],[x,.79,.691],.08,ink);
        box(x,.524,.414,.26,.211,.043,cream);
        box(x,.574,.439,.132,.101,.013,red);
      }
      rod([-.85,.77,.697],[.85,.77,.697],.096,gold);
      box(0,.175,-.758,1.755,1.142,.083,iron);
      box(0,.357,.694,.205,.616,.215,ink);
      box(0,.845,.808,.264,.244,.068,zinc);
      break;
    }
    case 'gauge':{
      tube(0,0,0,1.848,.384,iron);tube(0,.38,0,1.483,.201,zinc);
      circle(10,(u,v)=>tube(.651*u,.572,.651*v,.082,.079,ink));
      box(0,.529,0,.754,2.841,.293,cream);
      for(let i=0;i<12;i++)box(-.102,.736+i*.218,.146,i%2?.259:.465,.079,.069,red);
      for(const s of pair){
        box(.379*s,.552,0,.066,2.86,.342,iron);
        rod([s*.62,.589,-.18],[s*.296,1.669,-.079],.083,iron);
      }
      box(.22,1.249,.172,.077,1.986,.055,ink);box(.22,1.638,.189,.25,.135,.104,gold);
      box(0,3.354,0,.944,.12,.509,marine);
      tube(0,3.471,0,.419,.302,'#73eac9');tube(0,3.772,0,.51,.093,ink);
      for(const s of pair)box(.207*s,3.468,0,.044,.328,.057,iron);
      break;
    }
    case 'gondola':{
      // Retired cabin on two steel storage trestles.
      for(const s of pair){
        box(s*1.229,0,0,.423,.129,2.694,ink);
        for(const t of pair)box(s*1.229,.118,t*.94,.248,.429,.248,iron);
        box(s*1.229,.529,0,.274,.151,2.58,zinc);
      }
      box(0,.658,0,3.711,.204,2.619,ink);
      box(0,.823,0,3.833,.651,2.733,red);
      box(0,1.376,0,3.851,.079,2.745,cream);
      box(0,1.452,0,3.765,.904,2.666,'#19384b');
      for(const s of pair){
        for(const x of [-1.79,-.614,0,.614,1.79]){
          box(x,1.458,s*1.337,.099,.918,.091,red);
          if(Math.abs(x)<1)box(x,.84,s*1.377,.056,.635,.047,ink);
        }
        for(const x of [-1.234,1.234]){
          box(x,2.167,s*1.342,.975,.083,.026,'#477088');
          box(x,1.099,s*1.378,.279,.076,.041,cream);
        }
        box(s*1.911,1.45,0,.095,.937,.098,red);
        box(s*1.953,1.81,0,.058,.148,1.425,iron);
        rod([s*1.028,2.509,0],[s*.184,3.395,0],.147,iron);
      }
      box(0,2.341,0,3.966,.163,2.863,red);
      box(0,2.487,0,3.882,.064,2.767,winter?snow:cream);
      for(const s of pair)box(0,2.55,.953*s,3.219,.077,.115,zinc);
      drum(0,3.39,0,1.179,.271,ink);
      for(const s of pair)drum(s*.44,3.396,0,.09,.399,zinc);
      break;
    }
    case 'hide':{
      box(0,0,0,2.711,1.342,1.769,'#43382d');
      for(const s of pair){
        for(let i=-5;i<=5;i++)box(i*.247,0,.896*s,.233,1.363,.108,i%2?pine:'#6c5037');
        box(0,1.31,s*.889,2.858,.097,.184,'#b78e62');
        for(const x of [-1.291,0,1.291])box(x,1.375,s*.864,.114,.677,.115,pine);
        rod([-1.314,.124,s*.951],[1.314,1.25,s*.951],.078,'#59412d');
      }
      box(0,2.016,0,2.855,.111,1.864,ink);
      for(let i=-4;i<=4;i++){
        box(i*.327,2.104,0,.33,.065,1.958,i%3?'#435543':'#526045');
        box(i*.327+.14,2.165,0,.041,.031,1.93,iron);
      }
      // Rolled canvas at the shooting slot and a loose branch screen.
      drum(-.636,1.911,.869,1.118,.196,'#938260');
      for(const x of [-1.013,-.231])drum(x,1.911,.869,.059,.215,ink);
      for(let i=0;i<8;i++)mesh(stone,-1.22+i*.334,2.198,.47*sin(i*7),.366,.137,.587,i%2?'#7e7642':'#596134',i*.72);
      break;
    }
    case 'hopper':{
      for(const s of pair){
        for(const t of pair){
          box(s*1.494,0,t*1.026,.498,.139,.447,zinc);
          box(s*1.494,.135,t*1.026,.158,2.894,.175,iron);
          rod([s*1.493,.293,t*1.026],[s*.574,1.474,t*.476],.101,iron);
        }
        box(0,.411,s*.432,1.488,.157,.114,gold);
        box(0,2.888,s*1.351,3.756,.171,.121,gold);
      }
      box(0,.508,0,1.112,.504,.859,ink);
      for(let j=0;j<6;j++)box(0,.975+.328*j,0,1.305+.454*j,.331,.987+.314*j,j===4?'#ad682e':'#85442f');
      box(0,2.949,0,3.465,.052,2.399,ink);
      for(const s of pair){
        box(s*1.822,2.897,0,.126,.245,2.811,iron);
        box(0,2.993,s*1.276,3.671,.149,.128,iron);
        for(let j=-1;j<=1;j++)rod([.431*j,1,s*.51],[1.176*j,2.954,1.345*s],.102,'#bc7951');
      }
      for(let j=-3;j<=3;j++)box(j*.441,3.063,0,.071,.094,2.603,zinc);
      for(let j=-1;j<=1;j++)box(0,3.051,j*.734,3.693,.078,.072,iron);
      for(let j=0;j<8;j++)box(1.785,.254+j*.355,0,.197,.054,.603,gold);
      for(const s of pair)box(1.829,.12,s*.316,.058,2.933,.063,iron);
      break;
    }
    case 'icefall':{
      tube(0,0,0,1.922,.131,'#5185a2');
      for(let j=0;j<13;j++){
        const a=j*2.4,d=.057+j*.052,h=2.417-d*1.986+.173*(j%3);
        const x=d*cos(a),z=d*sin(a),w=.481-.011*j;
        mesh(stone,x,h*.347,z,w,h*.706,w,'#437c9a',a);
        mesh(spike,x,.133+h*.46,z,w,h*.92,w,[ice,frost,'#65b3d2'][j%3],a);
        mesh(stone,x,h*.682,z,w*.831,.128,w*.891,snow,a);
        mesh(drop,x,h*.51,z+.094,w*.356,h*.343,.115,frost,a);
      }
      circle(10,(u,v,i)=>mesh(stone,u*.745,.132,v*.745,.353,.256,.322,i%2?snow:ice,i));
      break;
    }
    case 'kiln':{
      box(0,0,0,2.93,.164,1.95,iron);
      box(0,.156,0,2.78,1.509,1.72,'#442f29');
      for(let j=0;j<6;j++){
        for(const s of pair){
          const tiles=j%2?6:5;
          for(let i=0;i<tiles;i++)box((i-(tiles-1)/2)*2.807/tiles,.174+j*.245,s*.854,
            2.807/tiles-.018,.223,.083,['#9c5739','#864831','#724032'][(i+j)%3]);
        }
      }
      box(0,.281,.895,1.355,1.077,.113,ink);
      box(0,.49,.951,.984,.627,.047,'#8d2812');
      for(let j=-2;j<=2;j++)box(j*.197,.503,.976,.079,.307+.198*cos(j*2),.036,gold);
      for(let j=-2;j<=2;j++)box(j*.197+.086,.481,.991,.048,.686,.017,ink);
      box(0,1.643,0,2.874,.119,1.912,iron);
      for(let j=0;j<14;j++)mesh(stone,.073+(j%5)*.256,1.823,Math.floor(j/5)*.463-.464,.37,.324,.498,j%3?zinc:'#676e69',j);
      tube(-.692,1.752,0,.58,1.769,iron);
      for(const h of [1.801,2.469,3.313])tube(-.692,h,0,.651,.085,zinc);
      tube(-.692,3.499,0,.751,.151,ink);
      tube(-.692,3.648,0,.805,.071,winter?snow:iron);
      break;
    }
    default:return false;
  }
  return true;
}
