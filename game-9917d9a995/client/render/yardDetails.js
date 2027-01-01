import {THREE,matrixAt} from './surface.js';

const pair=[-1,1],steel='#939c99',dark='#2c3538',rubber='#161e20',brass='#cc9250';
const paper='#e9dcbb',paint='#e5a431',red='#b23821';
const cap=new THREE.CylinderGeometry(.5,.5,1,10);
const drumStripe=new THREE.CylinderGeometry(.5,.5,1,14);
const end=cap.clone().rotateX(Math.PI/2),barrel=cap.clone().rotateZ(Math.PI/2);
const rim=new THREE.TorusGeometry(.483,.017,4,16);
const band=rim.clone().rotateY(Math.PI/2);
const wheel=new THREE.TorusGeometry(.45,.05,5,12).rotateX(Math.PI/2);

// Local coordinates, before the equipment batch is turned and fitted.
export function yardDetails(b,kind,f,breaker=false){
 const solid=(geo,x,y,z,w,h,d,c)=>b.add(geo,matrixAt(x,y,z,w,h,d),c,.27);
 const label=(x,y,z)=>{
   b.box(x,y,z,.234,.012,.275,paper);
   b.box(x,y+.012,z-.086,.19,.009,.041,red);
   for(const dx of [-.069,-.027,.004,.06])b.box(x+dx,y+.012,z+.04,.019,.009,.094,dark);
 };
 switch(kind){
 case 'valves':
   // Paired cast valve bodies and upstream gauges behind the handwheels.
   for(const s of pair){
     const x=s*.658;
     b.box(s*1.177,0,0,.272,.153,.793,steel);
     solid(barrel,s*1.391,.32,0,.096,.612,.612,dark);
     solid(barrel,s*1.483,.32,0,.019,.407,.407,brass);
     solid(barrel,s*1.493,.32,0,.01,.324,.324,rubber);
     solid(barrel,x,.32,0,.419,.608,.608,'#326774');
     for(const q of pair)solid(barrel,x+q*.203,.32,0,.055,.634,.634,steel);
     solid(cap,x,.614,0,.346,.202,.346,dark);
     solid(cap,x,.709,0,.394,.065,.394,brass);
     solid(cap,x,.825,0,.089,.183,.089,steel);
     solid(cap,x,.967,0,.118,.089,.118,brass);
     b.box(x,.923,0,.056,.059,.492,red);
     solid(cap,.219*s,.823,-.119,.062,.62,.062,brass);
     solid(end,.219*s,1.14,-.108,.352,.352,.131,dark);
     solid(end,.219*s,1.14,-.033,.284,.284,.036,paper);
     b.limb([.219*s,1.14,0],[.287*s,1.218,0],.021,red);
     solid(end,.219*s,1.14,0,.055,.055,.041,rubber);
     for(let i=0;i<6;i++){
       const a=i*Math.PI/3;
       solid(barrel,s*1.435,.32+.249*Math.sin(a),.249*Math.cos(a),.055,.055,.055,steel);
     }
   }
   b.box(0,.202,.246,.569,.221,.063,dark);
   for(let i=-2;i<=2;i++)b.box(.105*i,.266,.284,.067,.105,.019,i===2?red:paint);
   break;
 case 'pump':
   // Saddle blocks carry the line above the skid. The fan grille is on +Z.
   for(const s of pair){
     b.box(0,0,s*.339,2.774,.076,.102,dark);
     b.box(s*1.207,.058,0,.206,.113,.812,steel);
     solid(barrel,s*1.392,.32,0,.093,.586,.586,dark);
     solid(barrel,s*1.485,.32,0,.026,.416,.416,brass);
     solid(barrel,s*1.496,.32,0,.013,.336,.336,rubber);
     solid(cap,s*.658,.791,0,.067,.34,.067,brass);
     solid(cap,s*.658,.69,0,.238,.088,.238,steel);
     solid(cap,s*.658,.978,0,.127,.084,.127,brass);
     b.box(s*.658,.928,0,.055,.054,.497,red);
     solid(rim,0,.707,s*.354,.783,.783,.9,steel);
     for(let j=0;j<6;j++){
       const a=j*Math.PI/3;
       solid(end,.343*Math.cos(a),.707+.343*Math.sin(a),s*.369,.052,.052,.046,brass);
     }
   }
   solid(end,0,.707,-.391,.374,.374,.065,steel);
   solid(end,0,.707,-.43,.192,.192,.055,dark);
   b.box(0,1.088,0,.327,.121,.392,dark);
   b.box(0,1.209,0,.359,.03,.417,'#377590');
   label(0,1.239,0);
   break;
 case 'excavator':
   // Steps, maintenance rail, fuel lid and numbered engine cover.
   for(const s of pair){
     b.box(-.489,.844,s*1.138,.607,.086,.174,steel);
     b.box(-.489,.761,s*1.201,.608,.043,.067,dark);
     for(const x of [-2.646,-1.928])b.box(x,1.613,s*.881,.057,.677,.059,paint);
     b.box(-2.29,2.243,s*.881,.774,.061,.062,paint);
   }
   solid(cap,-2.318,1.923,.651,.264,.133,.264,dark);
   for(let j=0;j<3;j++)b.box(-.918+j*.158,3.018,-.629,.088,.036,.441,j===(f.x+f.y)%3?paint:steel);
   b.box(-1.478,1.95,-.615,.047,.32,.721,dark);
   for(let j=-2;j<=2;j++)b.box(-1.506,1.973,-.623+j*.119,.017,.239,.062,paint);
   // Glazed cab and service hatch are behind the raised boom.
   for(const s of pair){
     b.box(-.749,1.811,-.613+s*.497,1.417,.047,.044,steel);
     b.box(-.964,1.698,-.613+s*.507,.062,1.16,.048,dark);
     b.box(-.407,1.847,-.613+s*.514,.147,.039,.049,paper);
     b.box(-2.814,1.151,s*.762,.064,.153,.417,red);
     b.box(-2.571,.061,s*.914,.338,.191,.647,dark);
     b.box(-1.146,.001,s*.914,3.325,.051,.601,rubber);
     for(let j=-3;j<=3;j++)
       solid(end,-1.146+j*.452,.333,s*1.279,.121,.121,.035,brass);
   }
   b.box(-.737,2.953,-.592,.776,.049,.598,dark);
   for(let j=-2;j<=2;j++)b.box(-.737,3.002,-.592+j*.104,.7,.022,.049,steel);
   for(const [x,y] of [[-.934,1.629],[.597,2.967],breaker?[2.30,2.92]:[2.202,2.282],[2.565,breaker?1.31:.597]]){
     solid(end,x,y,.447,.311,.311,.485,dark);
     solid(end,x,y,.447,.173,.173,.52,steel);
   }
   for(const s of pair){
     b.limb([-.71,1.753,.447+s*.208],[.633,3.123,.447+s*.208],.044,rubber);
     const pivot=[2.24,breaker?3.06:2.393,.447+s*.208];
     b.limb([.633,3.123,.447+s*.208],pivot,.044,rubber);
     b.limb(pivot,[2.531,breaker?1.49:.811,.447+s*.208],.044,rubber);
   }
   for(const s of pair){
     b.box(-1.333,1.103,1.137*s,1.486,.372,.043,dark);
     for(let i=-4;i<=4;i++)b.box(-1.333+i*.159,1.141,1.168*s,.107,.293,.027,paint);
     b.box(.218,1.201,.974*s,.065,.128,.229,red);
   }
   b.box(-2.803,1.247,0,.083,.113,1.035,paper);
   for(let i=-2;i<=2;i++)b.box(-2.855,1.246,.202*i,.026,.122,.089,dark);
   break;
 case 'hoist':
   for(const s of pair){
     b.box(-1.017,.778,s*.657,.622,.318,.045,dark);
     for(let i=-2;i<=2;i++)b.box(-1.017+i*.114,.796,s*.689,.059,.267,.032,paint);
     b.box(-.871,.611,s*.774,.517,.057,.167,steel);
     solid(end,-.963,1.145,s*.14,.303,.303,.072,steel);
     b.limb([.392,.787,s*.278],[.389,2.284,s*.278],.059,dark);
     b.box(.389,2.263,s*.398,.064,.059,.347,steel);
   }
   b.box(-1.467,.833,0,.048,.246,.531,dark);
   for(let i=0;i<4;i++)b.box(-1.496,.847+i*.057,0,.015,.024,.473,steel);
   b.box(-.574,1.179,.114,.336,.028,.763,dark);
   for(let j=-2;j<=2;j++)b.box(-.357,2.133,j*.216,.89,.019,.116,dark);
   for(const s of pair){
     b.box(-1.466,.821,.391*s,.038,.164,.293,red);
     b.box(.466,.411,.486*s,.034,1.919,.044,steel);
     b.limb([-.855,1.349,.121*s],[1.632,3.083,.121*s],.047,rubber);
     b.limb([1.631,3.078,.114*s],[1.699,2.745,.064*s],.043,dark);
   }
   solid(end,1.697,2.966,0,.344,.344,.258,steel);
   solid(end,1.697,2.966,0,.208,.208,.295,dark);
   b.box(1.706,1.348,0,.264,.212,.232,paint);
   for(const s of pair)b.box(1.706,1.361,.12*s,.081,.19,.014,dark);
   break;
 case 'drill':
   for(const s of pair){
     b.box(.031,.149,s*.288,2.268,.077,.061,dark);
     b.box(-.68,.894,s*.211,.644,.119,.077,steel);
     b.limb([-.954,.937,s*.211],[-.841,1.145,s*.211],.049,dark);
     b.limb([-.424,.937,s*.211],[-.523,1.145,s*.211],.049,dark);
     b.box(-.681,1.118,s*.211,.367,.056,.054,rubber);
   }
   for(const x of [.233,.947]){
     b.box(x,.452,0,.083,.121,.338,steel);
     b.box(x,.167,0,.079,.216,.649,dark);
   }
   for(const s of pair){
     b.box(-.601,.573,.299*s,.846,.257,.043,dark);
     for(let j=-3;j<=3;j++)b.box(-.663+.087*j,.603,.323*s,.037,.195,.019,steel);
     b.box(-.671,.453,.318*s,1.109,.061,.082,paint);
     b.box(.617,.451,.188*s,.918,.204,.072,steel);
     b.box(.639,.538,.233*s,.247,.083,.023,red);
   }
   for(const x of [-1.121,-.184])solid(barrel,x,.69,0,.066,.643,.651,steel);
   solid(barrel,-1.223,.693,0,.049,.472,.472,rubber);
   solid(cap,-.965,1.318,0,.167,.066,.167,red);
   b.limb([-.935,1.126,.037],[-.333,1.038,.15],.056,dark);
   b.limb([-.333,1.038,.15],[-.266,.853,.147],.056,dark);
   break;
 case 'pulp':
   // Creased layers compressed against corner boards under two bale wires.
   for(const s of pair){
     for(const t of pair)b.box(.55*s,.002,.953*t,.074,.802,.036,'#2a4d60');
     b.box(.55*s,.831,.66*s,.108,.021,.17,steel);
     for(let tier=0;tier<3;tier++){
       const y=tier*.264;
       for(let j=-1;j<=1;j++){
         const x=j*.614;
         b.box(x,y+.064,.94*s,.532,.026,.021,'#b09a73');
         b.box(x,y+.169,.941*s,.528,.019,.018,paper);
         b.box(x,y+.236,.923*s,.587,.028,.071,'#c1ae85');
       }
       b.box(.912*s,y+.148,0,.023,.033,1.78,'#8d7e5c');
     }
     label(0,.779,.41*s);
   }
   break;
 case 'pallet':
   for(const s of pair){
     b.box(.45*s,.205,0,.789,.016,1.587,'#83603d');
     b.box(.45*s,.939,0,.104,.018,1.633,'#d4b180');
     for(const t of pair){
       b.box(.45*s,.25,.818*t,.104,.69,.016,'#d4b180');
       b.box(.6*s,.961,.76*t,.097,.023,.099,steel);
       b.box(.858*s,.21,.79*t,.061,.74,.063,'#795839');
     }
     label(.249*s,.941,.381*s);
     b.box(.656*s,.56,.828*s,.25,.204,.015,paper);
     b.box(.656*s,.71,.836*s,.215,.032,.014,dark);
   }
   break;
 case 'drums':
   for(const s of pair){
     const x=.44*s;
     solid(cap,x,.931,0,.692,.019,.692,s<0?'#964024':'#306669');
     for(const t of pair){
       const d=t<0?.141:.083;
       solid(cap,x+.182*t,.952,.121*t,d,.033,d,steel);
       solid(cap,x+.182*t,.969,.121*t,d*.72,.017,d*.72,t<0?dark:red);
     }
     solid(drumStripe,x,.426,0,.771,.138,.771,s<0?paper:paint);
     b.box(x,.33,.38,.232,.19,.026,paper);
     b.box(x,.375,.396,.138,.099,.014,red);
   }
   break;
 case 'forklift':
   // Recesses on the guard, forward work lamps, paired lift rails and ram.
   for(let j=-2;j<=2;j++)b.box(-.031,2.134,j*.211,.871,.017,.129,dark);
   for(const s of pair){
     for(const t of pair){
       const x=-.302+t*.601;
       solid(end,x,.351,s*.921,.112,.033,.112,brass);
       for(let j=0;j<5;j++){
         const theta=2*Math.PI*j/5;
         b.box(x+.143*Math.cos(theta),.331+.143*Math.sin(theta),.911*s,.04,.04,.027,dark);
       }
     }
     b.box(.492,1.981,s*.487,.13,.134,.186,dark);
     b.box(.558,2.009,s*.487,.019,.083,.131,paper);
     b.box(.749,.407,.487*s,.025,1.9,.049,steel);
     b.box(-1.195,.903,s*.498,.048,.149,.193,red);
     b.limb([.68,.37,s*.136],[.68,2.321,s*.136],.039,rubber);
   }
   b.limb([.654,.479,0],[.654,1.521,0],.154,paint);
   b.limb([.654,1.52,0],[.654,2.34,0],.078,steel);
   b.limb([.304,.762,0],[.094,1.365,0],.047,dark);
   solid(wheel,.094,1.365,0,.379,.38,.379,rubber);
   b.box(.094,1.35,0,.036,.029,.341,rubber);
   b.box(.766,2.33,0,.018,.112,1.112,paint);
   for(let i=-2;i<=2;i++)b.box(.779,2.33,i*.201,.014,.115,.079,dark);
   for(let i=-2;i<=2;i++)b.box(-1.19,.823+i*.049,0,.042,.024,.592,dark);
   break;
 case 'reels':
   for(const s of pair){
     const x=.72*s;
     for(const t of pair){
       const z=.723*t;
       solid(rim,x,.682,z,1.125,1.125,.74,'#b4a17e');
       solid(rim,x,.682,z,.68,.68,.57,'#cab894');
       solid(end,x,.682,.777*t,.375,.375,.098,brass);
       solid(end,x,.682,.849*t,.241,.241,.021,rubber);
       b.box(x+.471*t,.002,0,.171,.292,1.546,'#896940');
       b.box(x,1.325,.45*t,.133,.034,.084,steel);
     }
     label(x,1.323,.113*s);
   }
   break;
 case 'compactor':
   for(const s of pair){
     b.box(.396,.467,.392*s,.801,.315,.039,dark);
     for(let i=0;i<6;i++)b.box(.091+.119*i,.505,.418*s,.059,.232,.037,steel);
     b.box(.179,.772,.416*s,.406,.069,.024,red);
     b.limb([-.117,.442,.491*s],[.123,.762,.398*s],.068,paint);
     b.box(-.543,.782,.391*s,.631,.045,.071,steel);
     solid(end,.621,.268,.485*s,.217,.217,.059,brass);
   }
   b.box(-.573,.815,0,.286,.052,.938,paint);
   for(let j=-2;j<=2;j++)b.box(-.572,.867,j*.182,.297,.013,.071,dark);
   b.box(.879,.482,0,.068,.257,.556,red);
   for(const s of pair){
     solid(end,-.478,.402,.456*s,.667,.667,.039,dark);
     solid(end,-.478,.402,.484*s,.49,.49,.039,paint);
     b.box(-.237,.352,.509*s,.661,.139,.054,paint);
     solid(end,-.478,.402,.549*s,.165,.165,.048,steel);
     b.box(.873,1.206,.237*s,.092,.089,.228,rubber);
   }
   for(let j=-2;j<=2;j++)b.box(.102,1.144,j*.094,.279,.019,.04,steel);
   solid(cap,.515,.92,.152,.148,.069,.148,red);
   b.box(.652,.886,-.153,.25,.016,.146,paper);
   break;
 case 'diesel':
   b.box(0,.492,-.628,.665,.424,.086,dark);
   for(const s of pair){
     solid(barrel,1.381*s,.83,0,.067,.479,.479,dark);
     solid(barrel,1.417*s,.83,0,.067,.329,.329,steel);
     solid(barrel,1.456*s,.83,0,.062,.175,.175,brass);
     b.box(s*1.123,.276,0,.168,.139,1.113,dark);
     b.box(s*.967,.751,.581,.151,.425,.051,steel);
     b.box(s*.967,.817,.612,.077,.321,.019,red);
     b.box(s*.967,1.034,.615,.081,.11,.019,brass);
     b.box(s*.791,1.443,0,.091,.062,.437,steel);
   }
   solid(cap,.573,1.545,0,.297,.059,.297,dark);
   for(let j=-2;j<=2;j++)b.box(.573+j*.049,1.574,0,.029,.019,.164,steel);
   for(const s of pair){
     solid(band,1.364*s,.826,0,.72,1.16,1.16,steel);
     b.box(0,.509,.67*s,.62,.349,.028,paper);
     b.box(0,.511,.689*s,.62,.078,.023,red);
     for(let j=-1;j<=1;j++)b.box(j*.135,.651,.689*s,.082,.139,.02,dark);
   }
   b.box(-.266,1.384,0,.396,.285,.353,red);
   solid(end,-.266,1.539,.18,.221,.221,.051,dark);
   solid(end,-.266,1.539,.209,.18,.18,.024,paper);
   b.limb([-.27,1.53,.224],[-.216,1.584,.224],.018,dark);
   for(const s of pair){
     const shoulder=[-.28+s*.194,1.403,.457];
     b.limb([-.27+s*.139,1.514,.157],shoulder,.054,rubber);
     b.limb(shoulder,[-.29+s*.23,1.07,.671],.054,rubber);
   }
   b.limb([-.52,1.07,.671],[-.31,.944,.702],.053,rubber);
   b.limb([-.31,.944,.702],[-.06,1.07,.671],.053,rubber);
   break;
 case 'hoses':
   for(const s of pair){
     solid(end,.463,.409,s*.373,.642,.642,.024,'#19565e');
     solid(end,.463,.409,s*.394,.284,.284,.061,brass);
     b.box(.463,.382,.431*s,.56,.057,.036,steel);
     b.box(-.459,.056,.367*s,.092,.535,.126,'#92734f');
   }
   for(let i=-2;i<=2;i++)solid(rim,.463,.409,i*.116,.818,.818,2.25,dark);
   b.limb([-.753,.523,.123],[-.665,.611,.313],.111,red);
   b.limb([-.665,.611,.313],[-.591,.65,.432],.142,brass);
   b.limb([-.591,.65,.432],[-.563,.667,.477],.104,dark);
   break;
 case 'skip':
   for(const s of pair){
     b.box(0,.756,s*.926,2.87,.112,.067,paint);
     b.box(s*1.408,.756,0,.068,.112,1.84,paint);
     for(let j=-2;j<=2;j++)b.box(j*.578,.048,s*.889,.106,.695,.089,'#cd8222');
     for(const t of pair){
       b.box(t*1.244,.488,s*.941,.296,.158,.027,paper);
       b.box(t*1.244,.492,s*.958,.142,.154,.019,red);
     }
     solid(barrel,.139*s,1.026,.373*s,1.175,.216,.216,'#6c7770');
     solid(barrel,.73*s,1.026,.373*s,.023,.156,.156,dark);
   }
   b.box(-.38,1.117,.024,1.804,.053,.194,'#9c7042',-.59);
   break;
 case 'pipes':
   for(const s of pair){
     b.box(s*1.113,1.235,0,.116,.043,1.956,paint);
     b.box(s*1.113,1.279,.117,.156,.04,.212,steel);
     for(let j=-1;j<=1;j++)solid(band,1.901*s,.352,j*.648,1.74,.703,.703,'#775544');
     for(const t of pair){
       solid(band,1.89*s,.914,t*.324,1.95,.703,.703,'#855d3f');
       b.box(s*1.113,.014,.942*t,.256,.187,.104,'#aa774c');
     }
   }
   label(-.45,1.235,.324);
   break;
 case 'sled':
   // Folded blanket, two buckled straps and a head bolster.
   b.box(.113,.419,0,.499,.072,.511,'#705035');
   for(const s of pair){
     b.box(.102,.484,.198*s,.572,.043,.074,dark);
     b.box(.16,.527,.198*s,.107,.028,.083,brass);
   }
   for(let j=-1;j<=1;j++)b.box(-.931,.581,j*.134,.349,.022,.041,steel);
   b.box(.776,.419,0,.307,.029,.334,paper);
   for(const s of pair)b.box(.776,.449,.071*s,.217,.019,.063,red,.415*s);
   for(const s of pair)b.box(-.038,0,s*.361,2.713,.056,.082,dark);
   for(const s of pair){
     b.box(-.114,.341,s*.34,2.419,.052,.039,steel);
     for(const t of pair){
       b.box(.456*t,.195,.362*s,.115,.226,.032,'#2a4d62');
       b.box(.456*t,.456,.22*s,.133,.024,.086,steel);
     }
     b.limb([1.037,.352,.312*s],[1.364,.403,.109*s],.036,brass);
     b.box(-.844,.416,.156*s,.41,.037,.069,'#a78760');
   }
   b.box(1.366,.381,0,.056,.053,.269,dark);
   b.box(-.927,.441,0,.362,.139,.446,'#355368');
   b.box(-.928,.456,0,.088,.135,.458,brass);
   break;
 case 'mixer':
   solid(band,.048,.823,0,1.76,1.023,.987,dark);
   solid(band,.774,.824,0,.98,.62,.62,steel);
   solid(barrel,.789,.824,0,.036,.426,.426,rubber);
   for(const s of pair){
     b.limb([-.1,.203,.351*s],[-.013,.807,.492*s],.073,paint);
     solid(end,0,.823,.49*s,.182,.182,.099,steel);
     b.box(1.41*s,.16,0,.069,1.459,1.878,'#385561');
     for(const t of pair){
       b.box(1.41*s,1.602,.46*t,.086,.029,.912,'#385561');
       label(1.655*s,1.599,.277*t);
       for(let j=0;j<6;j++)b.box(1.944*s,.257+j*.24,.463*t,.023,.046,.615,'#934e35');
     }
   }
   break;
 }
}
