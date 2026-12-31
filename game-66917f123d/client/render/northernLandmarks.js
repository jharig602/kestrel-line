// Small machinery, trail objects and transport. All mounting points are
// expressed relative to the centre of the physical obstacle.
import {THREE as T,matrixAt} from './surface.js';
const iron='#434b4d',coal='#192025',steel='#899594',nickel='#c0c8c3',cream='#eadabb',
 gold='#dfa337',red='#a33427',snow='#dae6e9',blue='#305873',glass='#193b47',
 pine='#816044',bark='#4e3527',oak='#ab7345',green='#4f633e';
const both=[-1,1];
const tyre=new T.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2);
const puck=new T.CylinderGeometry(.5,.5,1,16);
const cap=new T.ConeGeometry(.5,1,16);
const plate=new T.BoxGeometry(1,1,1);

// Engine 217 is short enough for a six-by-two siding. The mainline
// locomotives use a separate full gauge frame in railPort.
export function engine217(b,X,Z){
  const box=(x,y,z,w,h,d,c)=>b.box(X+x,y,Z+z,w,h,d,c);
  const rod=(x,y,z,u,v,r,w,c)=>b.limb([X+x,y,Z+z],[X+u,v,Z+r],w,c);
  const wheel=(x,y,z,d,l,c)=>b.add(tyre,matrixAt(x+X,y,z+Z,d,d,l),c);
  const post=(x,y,z,d,h,c)=>b.add(puck,matrixAt(x+X,y+h/2,z+Z,d,h,d),c);
  box(0,.367,0,5.85,.42,1.741,iron);
  box(0,.745,0,5.895,.123,1.926,coal);
  box(.716,.863,0,3.857,1.124,1.261,red);
  box(.716,1.98,0,3.882,.089,1.301,'#76362c');
  box(-1.763,.846,0,1.892,1.866,1.763,red);
  box(-1.763,1.758,0,1.927,.674,1.795,glass);
  box(-1.763,2.663,0,2.085,.146,1.932,steel);
  for(const s of both){
    for(const x of [-2.19,-1.369,1.37,2.19]){
      wheel(x,.377,s*.806,.754,.154,coal);
      wheel(x,.377,s*.874,.571,.069,steel);
      wheel(x,.377,s*.917,.33,.043,iron);
      wheel(x,.377,s*.954,.177,.05,red);
    }
    for(const x of [-1.78,1.78])box(x,.343,s*.95,1.053,.083,.036,nickel);
    for(const x of [-2.63,-1.847,-.92])box(x,1.742,s*.901,.088,.726,.068,red);
    box(-1.757,1.541,s*.885,1.91,.098,.052,cream);
    box(.733,1.567,s*.637,3.811,.099,.031,cream);
    for(let j=0;j<7;j++)box(1.193+j*.202,1.057,s*.657,.12,.384,.056,coal);
    for(let j=0;j<4;j++)box(-.567+j*1.063,.858,s*.888,.056,.827,.055,gold);
    box(1.028,1.644,s*.888,3.261,.052,.064,gold);
    box(2.777,.856,s*.543,.121,.424,.337,red);
    box(2.84,1.095,s*.543,.057,.145,.233,'#ffdc8b');
    for(let j=-2;j<=2;j++)box(2.865*s,.45,j*.32,.142,.176,.175,j%2?gold:coal);
  }
  for(const x of [.493,1.802]){
    post(x,2.055,0,.908,.071,steel);post(x,2.11,0,.823,.041,coal);
    for(let j=-2;j<=2;j++)box(x,2.15,j*.129,.759-.048*j*j,.029,.043,steel);
  }
  post(-.398,2.051,0,.352,.465,iron);post(-.398,2.492,0,.426,.108,steel);
  post(-.398,2.6,0,.285,.01,coal);
  // Painted roster digits on the cab roof, readable from the raid camera.
  box(-1.763,2.81,0,1.683,.035,.967,red);
  for(const z of [-.352,0,.352])box(-2.26,2.848,z,.357,.018,.081,cream);
  box(-2.112,2.848,-.168,.077,.018,.352,cream);
  box(-2.401,2.848,.17,.077,.018,.358,cream);
  box(-1.799,2.848,0,.093,.018,.761,cream);
  box(-1.326,2.848,-.352,.39,.018,.081,cream);
  rod(-1.159,2.86,-.334,-1.413,2.86,.374,.084,cream);
}

export function northernLandmark(b,kind,X,Z,winter,{box,tube,rod,drum,ball}){
  const panel=(x,y,z,w,h,d,c,angle)=>b.add(plate,new T.Matrix4().makeRotationX(angle)
    .scale(new T.Vector3(w,h,d)).setPosition(X+x,y,Z+z),c);
  function rolling(x,z,d,w){
    const s=Math.sign(z),axle=(depth,r,t,c)=>b.add(tyre,matrixAt(X+x,d/2,Z+z+s*depth,d*r,d*r,t),c);
    axle(0,1,w,coal);axle(w*.5,.635,.049,steel);
    axle(w*.5+.035,.514,.047,gold);axle(w*.5+.065,.214,.049,iron);
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      const px=x+Math.cos(a)*d*.473,py=d*.5+Math.sin(a)*d*.473;
      rod([px,py,z-w*.5],[px,py,z+w*.5],d*.066,'#303334');
    }
  }
  switch(kind){
    case 'shunter':engine217(b,X,Z);break;
    case 'skidder':{
      for(const x of [-1.281,1.265])for(const s of both)rolling(x,s*1.185,1.274,.41);
      box(0,.568,0,4.12,.764,1.965,'#cf8c28');
      box(-.69,1.314,0,1.63,1.017,1.808,glass);
      box(-.69,2.31,0,1.86,.14,2,'#e9b445');
      box(2.22,.09,0,.22,1.19,2.79,'#76533a');
      box(2.28,.079,0,.285,.121,2.827,steel);
      for(const s of both){
        rod([.2,1.05,s*.8],[2.21,.5,s*.8],.17,'#d79028');
        box(.974,1.314,s*.651,1.473,.105,.158,gold);
        for(let j=0;j<4;j++)box(-1.341+.294*j,1.367,s*.896,.048,.845,.08,iron);
        box(-.083,.315,s*1.117,.81,.077,.323,iron);
        for(const x of [-.393,.198])box(x,.328,s*1.08,.065,.544,.081,steel);
      }
      box(.99,1.338,0,1.361,.038,1.048,coal);
      for(let i=0;i<7;i++)box(.436+i*.19,1.363,0,.069,.046,1.025,steel);
      tube(1.68,1.315,-.53,.135,.926,iron);
      tube(1.68,2.241,-.53,.201,.045,coal);
      break;
    }
    case 'silo':{
      for(const s of both)for(const t of both){
        box(s*.911,0,t*.911,.369,.126,.369,iron);
        box(s*.911,.113,t*.911,.166,1.364,.166,steel);
        rod([s*.909,.197,t*.909],[s*.261,.907,t*.262],.086,iron);
      }
      tube(0,.829,0,2.681,2.196,'#a6ac9c');
      tube(0,.451,0,.457,.531,iron);
      box(0,.42,0,.766,.13,.588,gold);
      for(let i=0;i<5;i++)tube(0,.85+i*.53,0,2.75,.061,iron);
      b.add(cap,matrixAt(X,3.347,Z,2.932,.718,2.932),red);
      for(let i=0;i<10;i++){
        const a=Math.PI*i/5;
        rod([0,3.705,0],[1.424*Math.cos(a),3.031,1.424*Math.sin(a)],.041,'#763931');
      }
      tube(0,3.602,0,.485,.149,iron);tube(0,3.751,0,.52,.048,nickel);
      for(const s of both)box(s*.272,0,1.397,.058,3.34,.058,gold);
      for(let i=0;i<11;i++)box(0,.186+i*.284,1.409,.585,.053,.066,steel);
      break;
    }
    case 'windfall':{
      // Broken root fan, twig stubs, cambium and endgrain cut rings.
      for(let i=0;i<3;i++){
        const z=(i-1)*.604;
        drum(.143,.318,z,4.504,.636,i%2?pine:bark);
        drum(.143,.318,z,4.527,.504,'#be925e');
        drum(.143,.318,z,4.535,.346,'#ac7142');
        drum(.143,.318,z,4.542,.257,'#dbad72');
        for(const x of [-1.872,-.31,1.349])drum(x,.318,z,.091,.636,bark);
      }
      drum(-.01,.88,0,4.321,.669,pine);drum(-.01,.88,0,4.344,.537,'#d4a268');
      for(let i=0;i<9;i++){
        const u=Math.sin(i*2.48),v=Math.cos(i*2.48);
        rod([-1.971,.706,0],[-2.249,1.213+u*.89,v*.83],.176,bark);
        rod([-2.249,1.213+u*.89,v*.83],[-2.39,1.369+u*.886,v*.866],.067,oak);
      }
      for(const s of both)rod([.433,.954,0],[.573,1.425,s*.487],.138,bark);
      break;
    }
    case 'tent':{
      box(0,0,0,3.834,1.236,2.721,'#657143');
      box(0,0,0,3.923,.146,2.8,'#383b2b');
      box(0,1.21,0,3.833,.479,1.434,green);
      for(const s of both){
        panel(0,1.649,s*.714,3.947,.092,1.664,'#82875b',s*.561);
        for(const x of [-1.81,-.814,.814,1.81]){
          rod([x,2.138,0],[x,1.244,s*1.421],.059,'#535b39');
          box(x,0,s*1.359,.066,1.28,.08,bark);
        }
        for(const x of [-1.331,1.331]){
          box(x,.438,s*1.363,.713,.516,.031,coal);
          box(x,.671,s*1.395,.661,.042,.038,pine);
          box(x,.859,s*1.407,.753,.106,.114,oak);
        }
        box(1.916*s,1.222,0,.094,.873,.098,pine);
        for(let i=0;i<5;i++)box(1.9*s,1.202+i*.172,0,.082,.177,2.429-i*.487,green);
      }
      box(0,0,1.375,1.394,1.228,.049,'#272e24');
      drum(0,1.204,1.381,1.512,.19,pine);
      for(const s of both)rod([s*.614,.066,1.423],[s*.359,1.151,1.421],.112,green);
      box(.812,.858,1.412,.154,.247,.139,'#ffda91');
      break;
    }
    case 'shrine':{
      box(0,0,0,.971,.174,.942,iron);
      box(0,.168,0,.864,.366,.777,'#979895');
      box(0,.516,-.072,.709,.792,.508,red);
      box(0,.59,.189,.47,.562,.055,'#efae53');
      box(0,.653,.222,.038,.407,.03,bark);
      box(0,.904,.222,.233,.047,.031,bark);
      for(const s of both){
        box(s*.312,.519,.2,.076,.732,.073,bark);
        for(let j=0;j<6;j++)box(s*(.385-.068*j),1.257+.069*j,-.026,.182,.084,.817,j%2?'#772724':'#883032');
      }
      box(0,1.677,-.026,.12,.058,.84,gold);
      for(const x of [-.309,-.112,.113,.312]){
        tube(x,.532,.303,.079,.144,cream);
        ball(x,.703,.303,.056,.085,.058,'#ffba4c');
      }
      break;
    }
    case 'stand':{
      for(const s of both){
        for(const t of both){
          box(.706*s,0,.706*t,.221,.106,.221,iron);
          rod([.706*s,.072,.706*t],[.614*s,1.417,.614*t],.127,bark);
          rod([.706*s,.316,.706*t],[.614*s,1.227,-.614*t],.072,pine);
          box(.737*s,1.442,.66*t,.084,1.202,.084,bark);
        }
        box(s*.249,0,.854,.071,1.443,.087,pine);
        box(s*.756,1.432,0,.097,.54,1.51,pine);
        panel(0,2.722,.371*s,1.841,.104,.846,green,s*.24);
      }
      for(let k=0;k<6;k++)box(0,.156+k*.223,.867,.541,.065,.082,oak);
      box(0,1.322,0,1.702,.15,1.618,oak);
      box(0,1.433,-.721,1.626,.749,.129,pine);
      box(0,1.638,-.423,1.387,.108,.42,'#aa734e');
      for(let j=-3;j<=3;j++)box(j*.234,1.48,-.739,.036,.73,.13,bark);
      box(0,2.79,0,1.845,.117,.08,iron);
      break;
    }
    case 'windmill':{
      tube(0,0,0,2.834,.358,iron);tube(0,.341,0,2.491,.186,steel);
      tube(0,.52,0,.819,.154,coal);tube(0,.662,0,.38,3.137,cream);
      for(let i=0;i<10;i++)tube(.328*Math.cos(.628*i),.667,.328*Math.sin(.628*i),.062,.054,steel);
      for(let i=0;i<4;i++)tube(0,.868+i*.787,0,.409,.066,steel);
      box(0,3.522,0,.575,.531,1.34,snow);
      for(let i=0;i<4;i++)box(0,4.048,-.432+i*.134,.442,.045,.072,steel);
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3+.281,u=Math.cos(a),v=Math.sin(a);
        const pt=(r,t)=>[r*u+t*v,3.781+r*v-t*u,.728];
        rod(pt(.115,0),pt(.885,.111),.213,cream);
        rod(pt(.793,.111),pt(1.361,.018),.144,snow);
        rod(pt(1.232,.034),pt(1.36,.018),.151,red);
      }
      ball(0,3.781,.765,.487,.487,.457,red);
      break;
    }
    case 'sleigh':{
      for(const s of both){
        const z=.74*s;
        box(-.203,0,z,3.427,.089,.14,steel);
        box(-.203,.085,z,3.429,.145,.149,bark);
        rod([1.456,.119,z],[1.873,.568,z],.137,oak);
        rod([1.862,.568,z],[1.728,.758,z],.117,gold);
        for(const x of [-1.419,-.098,1.018])box(x,.217,z,.17,1.014,.174,pine);
        for(let i=0;i<3;i++)box(-.212,.728+.19*i,z,3.218,.176,.177,red);
        box(-.212,1.258,z,3.237,.08,.185,gold);
      }
      box(-.192,.566,0,3.414,.191,1.633,bark);box(-1.797,.664,0,.155,.994,1.683,red);
      for(const x of [-1.2,-.48,.254])for(const z of [-.326,.326]){
        ball(x,1.082,z,.783,.711,.742,z<0?'#aa8b68':'#978568');
        tube(x,1.351,z,.188,.184,pine);
        tube(x,1.471,z,.22,.051,cream);
        box(x+.141,1.387,z,.2,.052,.138,cream);
      }
      box(1.099,1.284,0,.633,.134,1.674,winter?snow:oak);
      break;
    }
    case 'tram':{
      for(const x of [-2.6,-1.8,1.8,2.6])for(const s of both)rolling(x,s*1.176,.705,.261);
      box(0,.477,0,7.874,.285,2.82,iron);
      box(0,.751,0,7.72,1.18,2.72,'#8b3932');
      box(0,1.902,0,7.63,1.021,2.664,glass);
      box(0,2.883,0,7.941,.237,2.938,winter?snow:cream);
      for(const s of both){
        const z=s*1.352;
        for(const x of [-3.74,-2.75,-1.65,-.55,.55,1.65,2.75,3.74])box(x,1.867,z,.12,1.044,.1,cream);
        for(const y of [1.428,1.834,2.677])box(0,y,z,7.68,.096,.135,cream);
        for(const x of [-3.21,3.21]){
          box(x,.854,z,.794,1.913,.141,pine);
          box(x,1.733,s*1.427,.572,.763,.037,glass);
          box(x,.831,s*1.443,.059,1.842,.038,cream);
          box(x,.724,z,.998,.103,.259,coal);
        }
        for(const u of both)box(s*3.884,1.173,u*.856,.163,.267,.29,'#ffe7aa');
        box(s*2.614,3.111,0,1.235,.162,1.34,iron);
        for(let j=-3;j<=3;j++)box(s*2.614+j*.144,3.26,0,.052,.057,1.21,steel);
        rod([1.1,3.101,s*.547],[-.851,3.544,s*.547],.078,coal);
        rod([-.851,3.544,s*.547],[.477,4.052,s*.547],.076,coal);
      }
      box(.477,4.023,0,.119,.131,2.074,iron);
      break;
    }
    default:return false;
  }
  return true;
}
