// Blackpine shelter 12. A low hip roof wraps a glazed daylight monitor over
// the common room. The external trusses are cantilevered clear of the doors.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,brass,box,envelope,wall,openings,slate,eaveIce} from './blackpineJoinery.js';

const bark='#684532',cream='#e5d7b6',fir='#24574f',bronze='#876142';
const boards=['#a5714b','#a96336','#9a6436','#b57744','#a76c40'];
const round=new THREE.CylinderGeometry(.5,.5,1,10);

function portico({trim,beam,turn,point},bits,u,width){
  const shed=1.76,rise=.517,roofY=2.306;
  for(const k of sides){
    const post=u+k*(width/2+.161);
    trim(post,.023,.098,.266,2.22,.282,bark);
    trim(post,.012,.101,.294,.532,.31,'#827765');
    trim(post,.533,.093,.31,.112,.314,bronze);
    trim(post,1.97,.677,.169,.196,1.343,bark);
    beam([post,1.345,.202],[post,2.008,1.09],.172,bark);
    for(const h of [.618,1.37,1.93])trim(post,h,.244,.085,.082,.059,brass);
    beam([u+k*shed,roofY-.137,1.323],[u,roofY+rise*shed-.137,1.323],.183,cream);
    beam([u+k*.916,2.146,1.323],[u,roofY+rise*shed-.143,1.323],.103,bark);
    // Sheet metal folds turn with the entrance on each of the four walls.
    const sheet=(v,at,w,d,t,c)=>{
      const p=point(u+k*shed/2,roofY+rise*shed/2+v,at);
      const m=turn?new THREE.Matrix4().makeRotationX(k*Math.atan(rise)):
        new THREE.Matrix4().makeRotationZ(-k*Math.atan(rise));
      const span=w*Math.hypot(1,rise);
      bits.add(unit,m.scale(new THREE.Vector3(turn?d:span,t,turn?span:d)).setPosition(...p),c);
    };
    sheet(0,.122,shed,2.65,.13,fir);
    for(let j=-2;j<=2;j++)sheet(.082,.16+j*.618,shed,.049,.057,zinc);
  }
  trim(u,2.086,1.295,3.482,.157,.186,bark);
  trim(u,2.189,1.302,.134,.911,.135,cream);
  trim(u,roofY+rise*shed-.046,.174,.14,.166,2.673,bronze);
  trim(u,2.043,1.402,.288,.262,.064,iron);
  trim(u,2.103,1.436,.166,.153,.029,brass);
}
const unit=new THREE.BoxGeometry();

function walls(map,q,{model,x,z,w,d},h){
  const {facade,bits}=model;
  for(const side of sides)for(const turn of [false,true]){
    const f=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill,beam}=f,length=turn?d:w;
    for(const {u,width,door,glass} of openings(map,q,turn,side)){
      if(door)portico(f,bits,u,width);
      else{
        const n=width*2;
        for(let i=0;i<n;i++){
          const a=u-width/2+(i+.5)/2;
          trim(a,.005,.037,.498,.369,.194,['#8b8075','#938979','#787369'][(i+width)%3]);
        }
        trim(u,.368,.096,width,.096,.202,bronze);
      }
      for(const [lo,hi] of door?[[1.92,h]]:glass?[[.46,.728],[1.908,h]]:[[.46,h]]){
        for(let i=0;i<width*4;i++){
          const v=u-width/2+(i+.5)/4;
          fill(facade,v,lo,.022,.25,hi-lo,.141,boards[(i+width+(turn?3:0))%5]);
          if(i%2)trim(v-.125,lo,.099,.061,hi-lo,.064,bark);
        }
      }
      if(glass){
        for(const k of sides){
          trim(u+k*(width/2+.069),.708,.129,.137,1.239,.158,cream);
          trim(u+k*(width/2+.154),.743,.084,.061,1.173,.116,fir);
        }
        trim(u,.623,.121,width+.392,.131,.302,cream);
        trim(u,.749,.177,width+.417,.028,.341,zinc);
        trim(u,1.906,.132,width+.289,.116,.211,cream);
        trim(u,2.015,.152,width+.471,.085,.267,fir);
      }
    }
    trim(0,h-.303,.101,length+.24,.306,.156,fir);
    trim(0,h-.288,.194,length+.28,.047,.072,cream);
    for(const k of sides){
      const u=k*(length/2-.103);
      trim(u,.067,.069,.252,h-.095,.232,fir);
      trim(u,.43,.18,.082,h-.525,.078,cream);
      beam([u,1.846,.151],[u,h-.075,.642],.128,bark);
      trim(k*(length/2-.265),.079,.19,.118,h-.336,.119,zinc);
      for(const y of [.282,1.772,2.213])trim(k*(length/2-.265),y,.17,.173,.066,.216,iron);
    }
  }
}

function hips(model,x,z,span,run,eave,pitch,tint,cap){
  const {skin,bits}=model;
  slate(skin,{x,z,span,run,eave,pitch,tint,hip:true});
  const ridge=eave+pitch*run,end=span-run;
  box(bits,x,ridge-.025,z,end*2+.165,.151,.19,cap);
  for(const k of sides){
    // The eave boards meet the wall behind the gutter on all four slopes.
    box(bits,x,eave-.097,z+k*(run-.37),span*2,.094,.744,bark);
    box(bits,x+k*(span-.37),eave-.097,z,.744,.094,run*2-1.488,bark);
    box(bits,x,eave-.185,z+k*(run-.079),span*2,.191,.195,fir);
    box(bits,x+k*(span-.079),eave-.185,z,.195,.191,run*2,fir);
    box(bits,x,eave-.111,z+k*(run+.039),span*2+.12,.112,.123,zinc);
    box(bits,x+k*(span+.039),eave-.111,z,.123,.112,run*2+.117,zinc);
    for(const side of sides){
      bits.limb([x+k*span,eave+.04,z+side*run],[x+k*end,ridge+.052,z],.176,cap);
    }
  }
}
function monitor(model,x,z,h){
  const {bits,panes}=model;
  for(const turn of [true,false])for(const side of sides){
    const length=turn?1.844:5.454,n=turn?2:6;
    const {trim,fill}=wall(model,turn,side,x+(turn?side*2.727:0),z+(turn?0:side*.922));
    trim(0,h-.455,-.077,length,.563,.163,fir);
    trim(0,h-.173,.062,length+.19,.114,.212,bronze);
    trim(0,h+.051,.063,length+.192,.112,.205,cream);
    for(let i=0;i<n;i++){
      const span=length/n,u=-length/2+span*(i+.5);
      fill(panes,u,h+.161,0,span,.804,.096,i===1&&side>0?new THREE.Color().setRGB(2.71,1,.19):'#475966');
      trim(u,h+.162,.062,.046,.815,.069,cream);
      trim(u,h+.654,.064,span,.042,.066,cream);
    }
    for(let i=0;i<=n;i++)trim((i/n-.5)*length,h+.13,.041,.104,.933,.183,bark);
    trim(0,h+.933,.062,length+.276,.152,.244,fir);
  }
  hips(model,x,z,3.12,1.285,h+1.148,.362,[1.12,.936,.847],bronze);
}
function flue(bits,x,z,y){
  box(bits,x,y-.12,z,.971,.38,.845,bronze);
  box(bits,x,y+.184,z,1.06,.133,.961,iron);
  for(const k of sides){
    const a=x+k*.227;
    bits.add(round,matrixAt(a,y+.871,z,.294,1.21,.294),zinc);
    for(const h of [.323,.994,1.407])bits.add(round,matrixAt(a,y+h,z,.331,.08,.331),iron);
    bits.add(round,matrixAt(a,y+1.496,z,.413,.085,.413),zinc);
  }
}

export function blackpineLodge(map,{q}){
  const scene=envelope(q),{x,z,w,d,model}=scene;
  const eave=2.684,span=w/2+.704,run=d/2+.704,pitch=.342;
  walls(map,q,scene,eave);
  hips(model,x,z,span,run,eave,pitch,[.832,.925,1.064],'#78665a');
  monitor(model,x,z,eave+run*pitch);
  flue(model.bits,x-4.85,z+1.039,eave+(span-4.85)*pitch);
  eaveIce(model.bits,x,z,span,run+.076,eave-.081);
  return model;
}
