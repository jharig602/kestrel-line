// Exchange Bank. The entablature follows the district sign. The actual
// doorway is half a bay to its east, so all columns land on solid piers.
import {THREE,matrixAt} from './surface.js';
import {sides,iron,box,envelope,wall,openings,eaveIce} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';

const limestone=['#c7b393','#cab99c','#c3b399','#c8b899','#baa98b'];
const cream='#e2d2b1',stone='#bba88d',slate='#5b605c',granite='#767b78';
const verdigris='#266658',bronze='#95703c',gilt='#cfab58',enamel='#16483e',glass='#476677';
const round=new THREE.CylinderGeometry(.5,.5,1,24);
const neck=new THREE.CylinderGeometry(.42,.5,1,24);
const seal=new THREE.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2);
const cube=new THREE.BoxGeometry();
const colour=c=>new THREE.Color(c).toArray();
const TAU=Math.PI*2;

// Fanlights rise into the blind masonry above the live panes.
function fan({trim,beam,point,side,turn},panes,u){
  const normal=turn?[side,0,0]:[0,0,side],forward=turn?side<0:side>0;
  const hub=point(u,1.934,.156);
  const p=(a,r,f)=>[u+r*Math.cos(a),1.934+r*Math.sin(a),f];
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    const outer=t=>point(...p(t,.549,.156));
    panes.quad(outer(forward?a:b),outer(forward?b:a),hub,hub,normal,
      [[0,0],[1,0],[.5,1],[.5,1]],colour(glass));
    panes.i.length-=3;
    beam(p(a,.63,.164),p(b,.63,.164),.171,limestone[(i+2)%5]);
    beam(p(a,.534,.189),p(b,.534,.189),.043,bronze);
    if(i%2===0)beam([u,1.917,.187],p(a,.517,.187),.024,bronze);
  }
  trim(u,2.458,.219,.183,.246,.111,cream);
  trim(u,1.869,.159,1.327,.109,.127,cream);
}

function masonry(map,q,{model,x,z,w,d},h){
  const {facade,panes}=model;
  for(const turn of [false,true])for(const side of sides){
    const face=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=face,L=turn?d:w;
    const courses=(u,width,base,n)=>{
      for(let i=0;i<n;i++){
        const length=1.455,begin=u-width/2;
        for(let j=i%2?-1:0;;j++){
          const v=(j+(i%2?.5:0))*length;
          const a=Math.max(0,v),b=Math.min(v+length,width);
          if(a>=width)break;
          if(b-a<.036)continue;
          trim(begin+(a+b)/2,base+i*.354,.078,b-a-.016,.336,.097,limestone[(3*i+j+5)%5]);
        }
      }
    };
    for(const {u,width,glass,door} of openings(map,q,turn,side)){
      if(door){
        for(const k of sides){
          trim(u+k*(width/2+.087),.032,.098,.151,2.006,.169,slate);
          trim(u+k*(width/2+.061),.193,.197,.034,1.69,.065,bronze);
        }
        trim(u,1.921,.133,width+.253,.146,.213,bronze);
        for(let i=-3;i<=3;i++)trim(u+i*.306,2.088,.122,.291,.372,.194,i?stone:cream);
        continue;
      }
      fill(facade,u,.011,.006,width,glass?.709:1.945,.098,slate);
      trim(u,.025,.084,width,.296,.154,granite);
      trim(u,.304,.102,width,.091,.192,cream);
      if(glass){
        trim(u,.393,.089,width,.283,.118,stone);
        trim(u,.637,.166,width+.379,.143,.296,cream);
        for(const k of sides){
          trim(u+k*.575,.726,.142,.14,1.196,.186,cream);
          trim(u+k*.526,.79,.221,.054,1.062,.048,bronze);
        }
        fan(face,panes,u);
      }else courses(u,width,.414,6);
    }
    fill(facade,0,1.91,-.048,L,h-1.91,.146,stone);
    courses(0,L,2.545,4);
    trim(0,2.736,.135,L+.324,.166,.16,cream);
    trim(0,3.872,.093,L+.214,.157,.186,granite);
    for(let j=0;j<L*3;j++)trim((j+.5)/3-L/2,4.011,.207,.17,.139,.203,cream);
    trim(0,4.132,.213,L+.666,.187,.361,stone);
    trim(0,4.294,.244,L+.819,.096,.356,cream);
    for(const k of sides)for(let i=0;i<11;i++){
      const r=i%2?.667:.448;
      trim(k*(L/2-r/2+.071),.034+i*.352,.144,r,.337,.184,limestone[(i+2)%5]);
    }
    if(turn||side<0)continue;
    // Cast night-deposit chute and brushed-brass pull on the west pier.
    trim(-5.019,.649,.174,.775,1.091,.147,slate);
    trim(-5.019,.701,.251,.68,.975,.093,bronze);
    trim(-5.019,1.337,.307,.561,.109,.051,iron);
    trim(-5.019,1.253,.327,.586,.096,.116,gilt);
    trim(-5.019,.811,.31,.294,.033,.097,gilt);
  }
}

function column(bits,x,z){
  const band=(y,d,t,c)=>bits.add(round,matrixAt(x,y+t/2,z,d,t,d),c);
  box(bits,x,.015,z,.764,.192,.744,granite);
  band(.201,.749,.113,stone);
  band(.312,.653,.086,cream);
  bits.add(neck,matrixAt(x,1.282,z,.532,1.788,.532),stone);
  // The highlights move around the tapered shaft with the sun.
  for(let i=0;i<14;i++){
    const a=i*TAU/14,cs=Math.cos(a),sn=Math.sin(a);
    bits.limb([x+.253*cs,.394,z+.253*sn],[x+.214*cs,2.18,z+.214*sn],.048,cream);
  }
  band(2.122,.536,.081,cream);
  band(2.201,.634,.096,stone);
  band(2.282,.71,.066,cream);
  box(bits,x,2.347,z,.746,.143,.748,stone);
}

function portico(model,x,z){
  const {bits}=model;
  for(const k of sides)for(const u of [2.039,4.129])column(bits,x+k*u,z+.681);
  box(bits,x,2.45,z+.546,9.397,.164,1.197,cream);
  box(bits,x,2.573,z+.55,9.507,.11,1.281,bronze);
  box(bits,x,2.665,z+.415,9.214,1.014,.777,stone);
  model.sign=['VALLEY BANK',x,2.692,z+.986,7.56,.88,'#18504a'];
  for(const k of sides){
    bits.add(seal,matrixAt(x+k*4.162,3.149,z+.844,.592,.592,.112),verdigris);
    bits.add(seal,matrixAt(x+k*4.162,3.149,z+.915,.409,.409,.065),gilt);
  }
  box(bits,x,3.627,z+.519,9.462,.135,1.248,cream);
  const incline=.358;
  // Use an exact triangular tympanum under the pitched coping.
  for(const f of [.083,.945]){
    const v=z+f;
    const order=f>.5?1:-1;
    const apex=[x,5.405,v];
    bits.quad([x-order*4.732,3.71,v],[x+order*4.732,3.71,v],apex,apex,
      [0,0,order],[[0,0],[1,0],[.5,1],[.5,1]],colour(limestone[1]));
    bits.i.length-=3;
  }
  for(const k of sides){
    const beam=(h,t,d,c)=>bits.add(cube,new THREE.Matrix4().makeRotationZ(-k*Math.atan(incline))
      .scale(new THREE.Vector3(5.233,t,d)).setPosition(x+k*2.407,h,z+.592),c);
    beam(4.528,.19,1.188,cream);
    beam(4.672,.113,1.292,verdigris);
    for(let j=0;j<13;j++){
      const u=.22+.335*j;
      box(bits,x+k*u,5.211-incline*u,z+.993,.179,.173,.16,stone);
    }
  }
  // Cast balance emblem with a central pivot, chains and curved pans.
  bits.add(seal,matrixAt(x,4.317,z+.948,1.174,1.174,.097),enamel);
  box(bits,x,3.835,z+1.031,.067,.939,.081,gilt);
  box(bits,x,3.818,z+1.033,.617,.07,.093,gilt);
  box(bits,x,4.542,z+1.029,1.69,.051,.091,gilt);
  bits.add(seal,matrixAt(x,4.57,z+1.093,.181,.181,.087),bronze);
  for(const k of sides){
    const a=x+.711*k;
    for(const s of sides)bits.limb([a,4.542,z+1.054],[a+s*.319,4.133,z+1.054],.024,bronze);
    for(let i=-3;i<3;i++){
      const p=j=>[a+j*.106,4.013+.119*(j/3)**2,z+1.056];
      bits.limb(p(i),p(i+1),.063,gilt);
    }
    box(bits,a,4.114,z+1.057,.691,.043,.087,gilt);
  }
  for(const k of sides)depositGrid(model,18,5,false,(u,v)=>{
    const a=k*4.812*(k>0?u:1-u);
    return {base:[x+a,5.566-incline*Math.abs(a),z-.035+v*1.271],depth:.124*(1-(2*v-1)**4)};
  });
}

function parapet({model,x,z,w,d},h){
  const {bits,skin}=model;
  model.steel=true;
  // Zinc deck laid in falls to the edge drains.
  for(const k of sides){
    const p=(u,v)=>[x+u,h+.134*(1-v),z+k*v*d/2];
    for(let i=0;i<18;i++){
      const a=(i/18-.5)*w*k,b=a+w*k/18;
      skin.quad(p(a,1),p(b,1),p(b,0),p(a,0),[0,.9997,k*.02436],
        [[.2,0],[.2,0],[2,0],[2,0]],colour(i%3?'#706e62':'#77786e'));
    }
  }
  for(const k of sides)for(const turn of [false,true]){
    const {trim}=wall(model,turn,k,x+(turn?k*w/2:0),z+(turn?0:k*d/2));
    const L=turn?d:w;
    trim(0,h-.081,.013,L+.168,.406,.322,stone);
    trim(0,h+.299,.013,L+.336,.114,.451,verdigris);
    for(const t of sides){
      trim(t*(L/2-.235),h-.049,.017,.697,.624,.528,cream);
      trim(t*(L/2-.239),h+.524,.015,.784,.104,.667,granite);
    }
  }
  depositGrid(model,42,36,false,(u,v)=>{
    const a=(u-.5)*(w-.279),b=(v-.5)*(d-.283);
    const edge=Math.min(w/2-Math.abs(a),d/2-Math.abs(b));
    const rim=Math.exp(-Math.abs(Math.hypot(a,b)-3.94)*2.7);
    return {base:[x+a,h+.102-.268*Math.abs(b)/d,z+b],depth:.164+.114*Math.exp(-edge)+rim*.119+.026*Math.sin(a*2+b)};
  });
  eaveIce(bits,x,z,w/2,d/2+.382,h-.069);
}

function dome(model,x,z,h){
  const {bits,panes}=model;
  const band=(y,d,t,c)=>bits.add(round,matrixAt(x,h+y,z,d,t,d),c);
  band(.224,8.126,.412,granite);
  band(.469,8.289,.131,cream);
  band(.557,7.614,.211,verdigris);
  panes.add(round,matrixAt(x,h+1.218,z,7.25,1.247,7.25),glass);
  band(1.853,7.816,.175,stone);
  band(1.986,7.961,.102,bronze);
  const point=(a,r,y)=>[x+Math.cos(a)*r,h+y,z+Math.sin(a)*r];
  for(let i=0;i<24;i++){
    const a=TAU*i/24;
    bits.limb(point(a,3.652,.654),point(a,3.652,1.851),.191,cream);
    bits.limb(point(a+TAU/48,3.616,.694),point(a+TAU/48,3.616,1.806),.041,bronze);
  }
  // Radial copper sheets sweep continuously into a narrow glazed oculus.
  const p=(a,t,y=0)=>point(a,3.946*Math.cos(t),2.025+2.849*Math.sin(t)+y);
  const end=1.392;
  const patina=['#398174','#3d8273','#316e63','#36776e','#497f71'];
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    for(let j=0;j<12;j++){
      const lo=j*end/12,hi=(j+1)*end/12;
      const n=(lo+hi)/2;
      for(let k=0;k<3;k++){
        const start=a+k*TAU/72,stop=start+TAU/72,b=(start+stop)/2;
        const normal=new THREE.Vector3(2.849*Math.cos(b)*Math.cos(n),3.946*Math.sin(n),2.849*Math.sin(b)*Math.cos(n)).normalize();
        bits.quad(p(start,lo),p(start,hi),p(stop,hi),p(stop,lo),normal.toArray(),
          [[0,j/12],[0,(j+1)/12],[1,(j+1)/12],[1,j/12]],colour(patina[(i*7+Math.floor(j/5))%5]));
      }
      bits.limb(p(a,lo,.018),p(a,hi,.018),.069,verdigris);
    }
  }
  band(4.864,1.595,.152,bronze);
  panes.add(round,matrixAt(x,h+5.121,z,1.244,.431,1.244),glass);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    bits.limb(point(a,.639,4.932),point(a,.639,5.351),.061,bronze);
  }
  band(5.379,1.485,.134,verdigris);
  band(5.522,.294,.28,bronze);
  bits.add(new THREE.SphereGeometry(.193,12,8),matrixAt(x,h+5.762,z,1,1,1),gilt);
  // Snow sheds from the steep shoulders first. Sweep from the oculus
  // to the eave with upward normals at every stage of the thaw.
  depositGrid(model,18,72,true,(u,v)=>{
    const a=v*TAU,t=end*(1-u),r=Math.cos(t);
    const depth=(.264+.024*Math.cos(24*a)+.033*Math.sin(3*a+5*t))*(1-r**4);
    return {base:p(a,t,-.043-.071*r*r),depth};
  });
}

export function valleyBank(map,{q}){
  const scene=envelope(q),{x,z,model}=scene,h=4.419;
  masonry(map,q,scene,h);
  portico(model,x,z+scene.d/2);
  parapet(scene,h);
  dome(model,x,z-.348,h+.056);
  return model;
}
