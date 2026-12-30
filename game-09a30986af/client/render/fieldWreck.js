// Additional running gear for the short commercial vehicle bays. Treads
// are radial in the plane of the wheel and never protrude below the tyre.
import {THREE as T,matrixAt} from './surface.js';
const wheel=new T.CylinderGeometry(.5,.5,1,24).rotateX(Math.PI/2);
const slab=new T.BoxGeometry();
const metal='#8d9592',chrome='#c0c8c6',coal='#1b2024',iron='#414849',rubber='#26272a',
  amber='#e4a431',red='#c2382c',paint='#306956',glass='#213a48',ivory='#f1e3bc';
const sides=[-1,1];
export function vehicleParts(b,x0,z0,{box,rod,tube,drum,ball}){
  const emit=(g,m,c,k)=>{
    const q=b.uv.length;b.add(g,m,c,.27);b.finish(q,k);
  };
  const disk=(x,y,z,d,t,c,k=5)=>emit(wheel,matrixAt(x0+x,y,z0+z,d,d,t),c,k);
  function tilt(x,y,z,w,h,d,c,rx,ry,rz,k=5){
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));
    emit(slab,m.scale(new T.Vector3(w,h,d)).setPosition(x0+x,y,z0+z),c,k);
  }
  function axle(x,r,track,w){
    disk(x,r,0,.16,2*track,iron);
    for(const s of sides){
      const z=(track+w*.5)*s;
      disk(x,r,track*s,r*2,w,coal,44);
      disk(x,r,z,1.681*r,.023,rubber,44);
      disk(x,r,z+.018*s,1.277*r,.037,metal);
      disk(x,r,z+.039*s,.986*r,.025,coal);
      disk(x,r,z+.053*s,.787*r,.029,iron);
      disk(x,r,z+.068*s,.383*r,.037,chrome);
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12,u=Math.cos(a),v=Math.sin(a);
        tilt(x+.956*r*u,r+.956*r*v,track*s,.077*r,.128*r,w+.021,'#383a39',0,0,a,44);
        if(j%4===0)disk(x+.31*r*u,r+.31*r*v,z+.073*s,.077*r,.024,chrome);
      }
    }
  }
  function nose(x,h,span){
    box(x,h,0,.089,.362,span*.615,coal);
    for(let i=0;i<4;i++)box(x-.046,h+.04+i*.081,0,.037,.025,span*.572,metal);
    box(x-.022,h-.186,0,.126,.167,span,metal);
    box(x-.086,h-.16,0,.021,.106,.398,'#e0b35c');
    for(const s of sides){
      box(x,h+.117,s*.407*span,.105,.128,.133*span,ivory);
      box(x,h+.255,s*.407*span,.095,.043,.114*span,amber);
    }
  }
  function louvers(x,y,z,w,d,count){
    box(x,y,z,w,.051,d,coal);
    for(let i=0;i<count;i++)box(x+w*((i+.5)/count-.5),y+.05,z,w*.442/count,.035,d*.929,metal);
  }
  function dumper(){
    box(0,.523,0,5.649,.525,2.122,iron);
    for(const x of [-2,.693,1.931])axle(x,.549,1.187,.394);
    box(-2,.982,0,1.657,.533,2.221,amber);
    box(-2,1.492,0,1.683,.616,2.237,glass);
    box(-2,2.09,0,1.754,.16,2.303,amber);
    box(-2.855,1.492,0,.042,.625,.045,coal);
    for(const s of sides){
      rod([-2.862,1.508,.13*s],[-2.863,1.664,.722*s],.036,iron);
      box(-2.037,1.049,1.231*s,1.606,.098,.373,amber);
      box(-2.61,1.638,1.343*s,.115,.311,.12,coal);
      rod([-2.605,1.973,1.086*s],[-2.611,1.899,1.344*s],.048,metal);
      for(let j=0;j<4;j++)box(-1.142,.303+j*.215,1.221*s,.426,.075,.324,chrome);
      for(const x of [-1.341,-.948])box(x,.259,1.321*s,.054,1.31,.051,amber);
      box(-1.142,1.527,1.321*s,.431,.067,.055,amber);
    }
    nose(-2.872,1.093,2.248);
    louvers(-2,2.251,0,.649,1.342,6);
    tube(-2.616,2.244,.762,.203,.099,coal);tube(-2.616,2.332,.762,.178,.138,'#ff7216');
    box(-1.175,1.227,0,.153,.927,1.571,amber);
    // A ribbed tipping body with a dark floor beneath the ore.
    box(.995,1.09,0,3.72,1.337,2.538,'#614b3c');
    for(const s of sides){
      box(.987,1.104,1.276*s,3.781,1.376,.145,'#af6523');
      box(.987,2.433,1.279*s,3.82,.125,.239,amber);
      box(.987,1.142,1.306*s,3.82,.131,.225,amber);
      for(let i=0;i<7;i++){
        const x=-.681+.549*i;
        tilt(x,1.822,1.367*s,.124,1.317,.096,'#d18727',0,0,-.163,42);
        box(x,1.167,1.425*s,.232,.067,.019,i%2?red:ivory);
      }
      box(2.852,.892,1.043*s,.081,.175,.379,red);
      disk(2.64,1.281,1.395*s,.224,.15,iron);
      rod([-.699,.671,.988*s],[.402,1.16,1.183*s],.125,chrome);
    }
    box(-.922,1.109,0,.149,1.59,2.646,amber);
    box(-1.089,2.61,0,.573,.092,2.627,amber);
    box(2.829,1.142,0,.143,1.352,2.626,'#bd7226');
    for(let j=-2;j<=2;j++)box(2.905,1.212,.477*j,.065,1.251,.077,amber);
  }
  function flatbed(winter){
    for(const x of [-1.602,.996,1.801])axle(x,.354,.784,.239);
    box(0,.416,0,4.782,.304,1.473,iron);
    box(-1.594,.674,0,1.485,.477,1.685,paint);
    box(-1.594,1.14,0,1.497,.564,1.677,glass);
    box(-1.601,1.688,0,1.614,.134,1.774,paint);
    box(-2.346,1.128,0,.049,.565,.046,coal);
    nose(-2.372,.732,1.599);
    if(winter)box(-1.557,1.814,0,1.362,.059,1.553,'#d5dfdf');
    louvers(-1.562,winter?1.87:1.82,0,.592,.765,6);
    box(.79,.681,0,3.245,.113,1.793,'#796351');
    for(const s of sides){
      for(const x of [-2.286,-1.326,-.929])box(x,1.125,.831*s,.077,.594,.067,paint);
      rod([-2.373,1.15,.042*s],[-2.377,1.31,.573*s],.023,coal);
      rod([-2.175,1.67,.813*s],[-2.199,1.576,.936*s],.034,chrome);
      box(-2.21,1.386,.935*s,.137,.231,.096,iron);
      box(-1.226,.993,.859*s,.215,.051,.05,coal);
      box(-1.65,.694,.819*s,1.201,.063,.279,paint);
      box(-.93,.336,.817*s,.378,.114,.239,chrome);
      box(-.236,.316,.754*s,.784,.384,.253,metal);
      for(const x of [-.483,.018])box(x,.31,.87*s,.059,.402,.041,coal);
      box(.784,.652,.908*s,3.292,.139,.076,paint);
      for(let i=0;i<8;i++)box(-.654+i*.405,.686,.948*s,.228,.054,.016,i%2?ivory:red);
      for(const x of [-.687,.694,2.195])box(x,.726,.865*s,.064,.929,.076,iron);
      box(2.397,.516,.644*s,.115,.148,.322,red);
    }
    // Log ends vary in length and carry pale growth rings and painted IDs.
    for(let i=0;i<3;i++)for(let j=0;j<4-(i%2);j++){
      const z=(j-1.5+.5*(i%2))*.386,h=.986+.333*i,end=2.312+.061*Math.sin(i*7+j*5);
      drum((end-.735)*.5,h,z,end+.735,.391,['#6a4634','#855532','#5b402f'][(j+i)%3]);
      drum(end+.01,h,z,.026,.33,'#d8a86c');
      drum(end+.023,h,z,.011,.234,'#aa7241');
      drum(end+.03,h,z,.013,.195,'#d3a76e');
      drum(end+.043,h+.021,z-.034,.021,.057,(i+j)%2?red:iron);
      for(let k=0;k<4;k++){
        const x=-.504+k*.767+.074*Math.cos(j*4+k);
        box(x,h+.187,z,.39+.107*Math.cos(k+j),.017,.036,k%2?'#93623d':'#523424');
      }
    }
    for(const x of [-.327,1.754]){
      box(x,1.846,0,.117,.049,1.672,'#f39b27');
      for(const s of sides){
        box(x,.716,.807*s,.114,1.154,.053,'#e98c29');
        box(x,1.014,.836*s,.164,.176,.057,iron);
        box(x,1.057,.872*s,.091,.057,.028,chrome);
      }
    }
  }
  function groomer(winter){
    for(const s of sides){
      box(0,.013,.728*s,2.304,.534,.452,coal);
      for(let j=-7;j<=7;j++){
        box(j*.153,0,.731*s,.082,.042,.512,iron);
        box(j*.153,.534,.731*s,.082,.052,.512,metal);
      }
      for(let j=-2;j<=2;j++){
        disk(.437*j,.283,.941*s,.402,.046,iron);
        disk(.437*j,.283,.962*s,.304,.034,rubber);
        disk(.437*j,.283,.978*s,.196,.037,metal);
      }
      rod([-.695,.473,.433*s],[-1.27,.321,.585*s],.115,metal);
      rod([-.717,.748,.47*s],[-1.341,.545,.573*s],.073,chrome);
      box(-1.318,.052,.896*s,.266,.734,.092,amber);
    }
    box(.043,.449,0,2.027,.523,1.183,red);
    box(-.312,.943,0,1.047,.712,1.091,glass);
    box(-.334,1.603,0,1.164,.117,1.258,red);
    box(-.849,.996,0,.047,.642,.052,iron);
    box(.711,.939,0,.887,.219,1.107,'#9d2e26');
    louvers(.727,1.152,0,.629,.897,7);
    for(const s of sides){
      box(-.298,.806,.599*s,1.335,.097,.153,iron);
      box(-.336,1.547,.602*s,1.067,.086,.109,red);
      rod([-.87,1.005,.072*s],[-.87,1.147,.463*s],.022,coal);
      box(-.71,1.237,.727*s,.103,.223,.089,iron);
      rod([-.723,1.469,.542*s],[-.709,1.408,.733*s],.039,metal);
      box(1.161,.893,.416*s,.062,.113,.169,ivory);
    }
    box(-.278,1.717,0,.764,.066,.774,winter?'#dbe3e7':red);
    box(-.629,1.78,0,.169,.084,.714,iron);
    for(const s of sides)box(-.629,1.858,.237*s,.146,.096,.198,'#ff8015');
    tilt(-1.346,.445,0,.129,.749,1.828,amber,0,0,.128,42);
    box(-1.346,.012,0,.145,.134,1.867,metal);
    for(let i=-4;i<=4;i++)box(-1.394,.789,i*.182,.115,.068,.091,i%2?coal:ivory);
    // Rear comb has visible individual teeth, hinged clear of the tracks.
    box(1.256,.16,0,.166,.178,1.857,red);
    for(let i=-8;i<=8;i++)tilt(1.382,.148,i*.102,.213,.059,.049,iron,0,0,-.549);
    for(const s of sides)rod([.964,.67,.362*s],[1.28,.266,.494*s],.096,metal);
  }
  function crash(){
    const olive='#576844',dull='#444e36';
    for(const s of sides){
      box(-1.167,0,.638*s,1.952,.086,.097,coal);
      rod([-2.121,.048,.638*s],[-2.336,.167,.638*s],.084,coal);
      for(const x of [-1.771,-.521])rod([x,.053,.638*s],[x,.481,.408*s],.075,iron);
      box(-.631,.512,.672*s,.876,.621,.062,dull);
      box(-.631,.813,.708*s,.704,.341,.041,glass);
      box(-.739,.794,.741*s,.042,.382,.039,olive);
      box(-.392,.731,.718*s,.143,.035,.038,metal);
      rod([-1.712,.651,.576*s],[-1.487,1.363,.403*s],.052,olive);
      rod([-2.276,.941,.136*s],[-1.491,1.349,.376*s],.032,iron);
      ball(-2.076,.642,.348*s,.156,.123,.14,s===1?red:ivory);
      box(-.734,1.334,.329*s,.821,.226,.257,dull);
      drum(-.297,1.452,.327*s,.334,.198,metal);
      drum(-.124,1.452,.327*s,.03,.139,coal);
      for(let i=0;i<5;i++)box(-1.049+.08*i,1.554,.325*s,.042,.024,.172,iron);
      box(1.903,1.1,.399*s,.228,.042,.37,olive);
    }
    box(2.179,1.667,.098,.329,.124,.107,ivory);
    disk(2.156,1.312,.19,.218,.161,iron);
    for(let i=0;i<3;i++){
      const a=i*2.094+.369,dx=Math.cos(a),dy=Math.sin(a),r=i===0?.328:.493;
      tilt(2.156+dx*r*.5,1.312+dy*r*.5,.284,r,.065,.038,coal,0,0,a);
      tilt(2.156+dx*(r-.038),1.312+dy*(r-.038),.285,.062,.069,.044,ivory,0,0,a);
    }
    for(const x of [1.268,1.493])box(x,.924,.067,.094,.285,.301,'#dc6827');
    // Buckled blades. One torn section rests on the ground by the boom.
    tube(-1.025,1.395,0,.261,.374,iron);tube(-1.025,1.744,0,.473,.142,metal);
    tube(-1.025,1.871,0,.279,.081,coal);
    tilt(.106,1.818,.269,2.341,.063,.171,iron,0,-.233,-.043);
    tilt(1.658,1.356,.647,1.281,.065,.181,coal,0,-.229,-.703);
    tilt(2.066,1.004,.753,.155,.068,.183,amber,0,-.229,-.703);
    tilt(-1.594,1.651,-.161,1.239,.06,.182,iron,0,-.255,.319);
    tilt(-1.198,1.722,.421,.921,.067,.174,coal,0,1.96,.207);
    box(1.214,0,-.671,2.069,.051,.186,iron,.146);
    box(2.121,.05,-.804,.154,.014,.179,amber,.146);
  }
  return {dumper,flatbed,groomer,crash};
}
