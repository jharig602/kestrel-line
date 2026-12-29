// The two-storey ranger office and map room. The lookout is roof equipment,
// separate from the two playable floors. All parts lift with shelter 2.
import {FLOOR_H,THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,brass,box,envelope,wall,openings,slate,eaveIce} from './blackpineJoinery.js';

const green='#255143',brown='#6c4228',cream='#eddab6',copper='#8c5235';
const fir=['#a56940','#ae7647','#986238','#9c6033','#a86a38'];
const stone=['#867968','#867962','#a49685','#736957','#7c7468'];
const flue=new THREE.CylinderGeometry(.5,.5,1,14);

function casing(f,u,width,h,L,top){
  const {trim}=f;
  trim(u,h+.665,.16,width+.16,.112,.278,cream);
  trim(u,h+1.912,.123,width+.18,.134,.247,cream);
  for(const k of sides)if(Math.abs(u+k*width/2)<L/2){
    const a=u+k*(width/2+.06);
    trim(a,h+.747,.13,.112,1.213,.159,cream);
    if(top){
      trim(a+k*.24,h+.741,.143,.363,1.217,.093,green);
      for(let i=0;i<7;i++)trim(a+k*.24,h+.78+i*.174,.194,.351,.083,.038,'#376153');
      for(const v of [.833,1.737])trim(a+k*.24,h+v,.214,.324,.069,.045,iron);
    }
  }
  if(top){
    trim(u,h+.748,.149,.048,1.223,.076,cream);
    trim(u,h+1.411,.159,width,.058,.074,cream);
  }
}

function rangerWalls(map,q,{model,x,z,w,d},h){
  const {bits,facade,panes}=model,upstairs={w:map.w,floors:[map.floors[1]]};
  for(const side of sides)for(const turn of [true,false]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill,beam}=f,L=turn?d:w;
    for(const {u,width,door,glass} of openings(map,q,turn,side)){
      if(door){
        for(const k of sides){
          const a=u+k*(width/2+.112);
          trim(a,.019,.152,.221,2.188,.235,brown);
          trim(a,.03,.184,.246,.441,.264,stone[0]);
          beam([a,1.502,.187],[a,2.031,turn||side<0?.716:.381],.105,brown);
          trim(a,1.583,.296,.104,.116,.059,brass);
        }
        trim(u,1.938,.136,width+.538,.164,.285,green);
        // The original BLACKPINE board spans the southern entrance.
        if(turn||side<0){
          trim(u,2.09,.419,width+.821,.131,.92,green);
          trim(u,2.089,.904,width+.861,.061,.067,cream);
        }
      }else{
        for(let j=0;j<width*2;j++)for(let row=0;row<2;row++){
          const a=u-width/2+(j+.5)/2;
          trim(a,.019+row*.251,.066,.491,.246,.211,stone[(j+row*3+width)%5]);
        }
        trim(u,.513,.083,width,.067,.251,brown);
        if(glass)casing(f,u,width,0,L,false);
      }
      const lo=glass||door?1.927:.552;
      fill(facade,u,lo,.041,width,2.246-lo,.163,green);
      for(let i=0;i<width*3;i++)trim(u-width/2+(i+.5)/3,lo,.128,.051,2.246-lo,.062,'#406044');
      if(glass)trim(u,.556,.069,width,.12,.14,green);
    }
    // Casing follows the upstairs windows, including the two south
    // corner panes. No invented opening across the stairs or landings.
    for(const {u,width,glass} of openings(upstairs,q,turn,side)){
      const pitch=(h-FLOOR_H)/10;
      for(let j=0;j<10;j++){
        const base=j*pitch;
        if(glass&&base+pitch>.75&&base<1.919)continue;
        fill(facade,u,FLOOR_H+base,.033,width,pitch+.003,.118,fir[(j+width)%5]);
        trim(u,FLOOR_H+base,.093,width,.045,.044,fir[(j+width+2)%5]);
      }
      if(glass){
        fill(panes,u,FLOOR_H+.674,.075,width,1.327,.069,'#445f72');
        casing(f,u,width,FLOOR_H,L,true);
      }
    }
    for(const k of sides){
      const a=k*(L/2-.136);
      // The south-end window wraps. Place its corner post beyond the glass.
      if(turn?k<0:side<0)trim(a,.017,.132,.269,h-.022,.247,brown);
      beam([a,h-.748,.231],[a,h-.11,.741],.133,brown);
    }
    trim(0,FLOOR_H-.141,.128,L+.339,.203,.224,brown);
    trim(0,FLOOR_H+.033,.172,L+.382,.067,.218,cream);
    trim(0,h-.193,.122,L+.272,.199,.221,green);
    for(let i=0;i<L;i++)trim(i+.5-L/2,h-.198,.384,.085,.124,.715,brown);
  }
  for(const k of sides){
    box(bits,x+k*(w/2+.068),.017,z+d/2+.068,.169,h-.021,.167,brown);
    box(bits,x+k*3.716,1.951,z+d/2+.223,.168,1.031,.221,brown);
  }
}

// The eaves and metal hip caps are independent of the snow-bearing slate.
function hip(model,x,z,span,run,h,pitch,tint){
  const {skin,bits}=model;
  slate(skin,{x,z,span,run,eave:h,pitch,tint,hip:true});
  const ridge=h+pitch*run,end=span-run;
  if(end>0)box(bits,x,ridge-.023,z,2*end+.13,.123,.176,copper);
  for(const k of sides){
    for(const j of sides)bits.limb([x+k*span,h+.059,z+j*run],[x+k*end,ridge+.057,z],.146,copper);
    box(bits,x,h-.156,z+k*(run-.368),span*2,.149,.764,green);
    box(bits,x+k*(span-.368),h-.156,z,.764,.149,2*run-1.528,green);
    box(bits,x,h-.164,z+k*(run+.045),span*2+.114,.109,.109,cream);
    box(bits,x+k*(span+.045),h-.164,z,.109,.109,2*run+.115,cream);
  }
  return ridge;
}

function lookout(model,x,z,h){
  const {skin,bits,panes}=model;
  box(bits,x,h-1.188,z,3.837,1.143,3.837,green);
  box(bits,x,h-.183,z,5.43,.194,5.43,brown);
  // Weather the exposed platform with the roof's snow shader.
  const at=(i,j)=>[x+2.699*i,h+.022,z+2.699*j];
  skin.quad(at(-1,1),at(1,1),at(1,-1),at(-1,-1),[0,1,0],
    [[.79,0],[.79,0],[.79,0],[.79,0]],[1.44,.976,.742]);
  for(const turn of [true,false])for(const k of sides){
    const {trim,fill,beam}=wall(model,turn,k,x+(turn?k*1.789:0),z+(turn?0:k*1.789));
    trim(0,h-.033,0,3.606,.531,.192,green);
    trim(0,h+.441,.03,3.731,.088,.237,cream);
    for(let i=-2;i<=2;i++){
      trim(i*.895,h+.428,.014,.112,1.51,.161,brown);
      trim(i*1.309,h-.036,.84,.081,1.025,.083,green);
    }
    for(let i=-2;i<2;i++){
      const u=(i+.5)*.895;
      fill(panes,u,h+.477,-.034,.866,1.358,.074,'#47636e');
      trim(u,h+1.462,.032,.849,.046,.071,cream);
      trim(u,h+.511,.024,.043,1.361,.042,cream);
    }
    for(const y of [.519,.972])trim(0,h+y,.84,5.281,.061,.072,y>.9?cream:green);
    trim(0,h+1.787,0,3.728,.127,.257,green);
    for(const side of sides)beam([side*1.726,h-1.014,.08],[side*2.515,h-.133,.759],.134,brown);
  }
  const top=hip(model,x,z,2.198,2.198,h+1.947,.395,[.578,1.04,.788]);
  // Three crossed directors on the lookout radio aerial.
  bits.add(flue,matrixAt(x,top+.713,z,.091,1.572,.091),iron);
  for(let i=-1;i<=1;i++){
    const v=z+i*.366;
    bits.limb([x-.643-i*.134,top+1.488,v],[x+.643+i*.134,top+1.488,v],.038,zinc);
  }
  box(bits,x,top+1.421,z,.067,.067,1.056,iron);
}

function chimney(bits,x,z,h){
  box(bits,x,h-.636,z,1.21,.751,1.183,iron);
  for(let i=0;i<9;i++){
    const y=h+.069+.18*i;
    for(const k of sides){
      const offset=k*.26;
      box(bits,x+(i%2?0:offset),y,z+(i%2?offset:0),i%2?1.027:.514,.176,i%2?.514:1.027,
        stone[(i+3+k)%5]);
    }
  }
  box(bits,x,h+1.684,z,1.235,.139,1.215,'#b4a892');
  for(const k of sides){
    const u=x+k*.244;
    bits.add(flue,matrixAt(u,h+1.982,z,.311,.349,.311),copper);
    bits.add(flue,matrixAt(u,h+2.169,z,.359,.063,.359),iron);
    bits.add(flue,matrixAt(u,h+2.205,z,.215,.019,.215),'#232324');
  }
}

export function blackpineRanger(map,{q,count}){
  const scene=envelope(q),{model,x,z,w,d}=scene;
  const h=count*FLOOR_H+.161,span=w/2+.731,run=d/2+.731,pitch=.326;
  rangerWalls(map,q,scene,h);
  const ridge=hip(model,x,z,span,run,h,pitch,[1.046,.928,.852]);
  lookout(model,x,z,ridge+.304);
  for(const k of sides)chimney(model.bits,x+k*7.174,z-1.162,h+pitch*(span-7.174)+.183);
  eaveIce(model.bits,x,z,span,run+.076,h-.112);
  return model;
}
