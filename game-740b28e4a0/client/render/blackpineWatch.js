// Blackpine's Fire Watch office. The weather cab is a piece of rooftop
// equipment. It folds away with the one-storey roof, deck and aerial.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,box,envelope,wall,openings,slope,eaveIce} from './blackpineJoinery.js';
import {roofing} from './blackpineRoofSteel.js';
import {depositGrid} from './roofDeposits.js';

const fir='#225748',sage='#376857',brass='#d6ab5e',bark='#5c3622',ash='#b78a54';
const enamel='#e6dfc4',oxide='#a64426',grey='#525651',glass='#445e6c';
const cedar=['#996339','#a06a40','#955c31','#9a6039','#a76b38'];
const cylinder=new THREE.CylinderGeometry(.5,.5,1,14);
const drum=new THREE.CylinderGeometry(.5,.5,1,8).rotateY(Math.PI/8);
const cup=new THREE.SphereGeometry(.5,10,6,0,Math.PI);
const step=Math.PI/4;

function entry({trim,beam,turn},u,width,adjacent){
  for(const k of sides){
    const v=u+k*(width/2+(adjacent(k)?0:.087)),t=adjacent(k)?.071:.162;
    trim(v,.011,.091,t,2.198,.184,bark);
    trim(v,.073,.188,t*.88,1.926,.062,enamel);
    trim(v,.027,.195,t,.307,.092,iron);
    if(!turn)beam([v,1.633,.21],[v,2.126,.855],.065,ash);
  }
  trim(u,1.92,.133,width+.322,.151,.174,bark);
  if(!turn){
    // Retain the lamp over the first leaf of the double door.
    const v=u-(width-1)/2;
    trim(v,2.025,.49,1.124,.096,.13,'#ffdfa3');
    trim(v,2.122,.503,1.331,.088,.23,iron);
    trim(u,2.14,.497,width+.646,.131,.962,fir);
    trim(u,2.103,.942,width+.679,.172,.113,ash);
  }
}

function siding(map,q,{model,x,z,w,d},h){
  const {facade}=model;
  for(const side of sides)for(const turn of [false,true]){
    const {fill,trim,beam}=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const L=turn?d:w,bays=openings(map,q,turn,side);
    const planks=(u,width,start,n)=>{
      fill(facade,u,start,.012,width,n*.173,.083,bark);
      for(let j=0;j<n;j++){
        const colour=cedar[(width+j*3+(turn?1:0))%5];
        trim(u,start+j*.173,.079,width,.166,.076,colour);
        trim(u,start+j*.173,.116,width,.021,.036,ash);
      }
    };
    for(const [i,{u,width,door,glass}] of bays.entries()){
      if(door){
        entry({trim,beam,turn},u,width,k=>bays[i+k]?.glass);
        continue;
      }
      fill(facade,u,.008,.041,width,.331,.127,'#887f71');
      trim(u,.308,.104,width,.106,.127,fir);
      planks(u,width,.412,glass?2:9);
      if(!glass)continue;
      trim(u,.689,.132,width,.113,.209,enamel);
      trim(u,1.808,.126,width,.132,.183,enamel);
      for(const k of sides){
        if(bays[i+k]?.door)continue;
        const a=u+k*(width/2+.045);
        trim(a,.703,.091,.089,1.236,.132,enamel);
        // The south corner glass wraps onto the return elevation.
        if(Math.abs(a)>L/2-.48)continue;
        trim(a+k*.204,.749,.143,.324,1.127,.056,fir);
        for(let j=-1;j<=1;j++)trim(a+k*.204+j*.099,.759,.169,.079,1.101,.037,sage);
        for(const y of [.873,1.657])trim(a+k*.201,y,.198,.339,.081,.048,fir);
      }
    }
    planks(0,L,1.949,8);
    trim(0,1.929,.129,L+.168,.097,.178,bark);
    trim(0,h-.211,.107,L+.328,.201,.21,fir);
    for(const k of sides){
      const clear=!(k<0?bays[0]:bays.at(-1)).glass;
      trim(k*(L/2-.128),clear?.013:1.938,.124,.261,h-(clear?.013:1.938),.165,bark);
      trim(k*(L/2-.111),clear?.112:2.007,.208,.116,h-(clear?.126:2.026),.093,ash);
    }
    if(turn||side<0)continue;
    for(const k of sides)trim(.5+2.095*k,2.227,.176,.104,.927,.269,bark);
    // Crossed axes on the fire patrol's red station plaque.
    {
      const u=4.253;
      trim(u,.591,.157,1.414,1.258,.098,brass);
      trim(u,.632,.189,1.329,1.174,.094,oxide);
      for(const k of sides){
        beam([u-k*.373,.785,.261],[u+k*.38,1.627,.261],.064,enamel);
        beam([u+k*.504,1.439,.263],[u+k*.184,1.697,.263],.131,brass);
      }
    }
  }
  model.sign=['FIRE    WATCH',x+.5,2.336,z+d/2+.379,4.992,.684,'#244e3c'];
}

function officeRoof({model,x,z,w,d},h){
  const {bits,facade,panes}=model,span=w/2+.596,run=d/2+.671;
  const ridge=z-.884,peak=h+1.969;
  const at=v=>peak-(peak-h)*Math.abs(v-ridge)/(run+(v>ridge?.884:-.884));
  for(const side of sides){
    const a=side>0?ridge:z-run,b=side>0?z+run:ridge;
    const pitch=(at(b)-at(a))/(b-a);
    roofing(model,x,span,a,b,at(a),at(b),[.646,1.062,.708]);
    box(bits,x,h-.162,z+side*(run-.302),2*span,.158,.696,fir);
    box(bits,x,h-.173,z+side*run,2*span+.185,.187,.142,zinc);
    for(let j=-9;j<=9;j++)slope(bits,x+j*.812,h-.091+Math.abs(pitch)*.318,z+side*(run-.374),
      .112,.176,.806,pitch,ash);
    for(const k of sides){
      const edge=x+k*w/2;
      const base=facade.p.length;
      box(facade,edge,h-.176,(a+b)/2,.161,peak-h+.156,b-a,bark);
      for(let j=base;j<facade.p.length;j+=3)if(facade.p[j+1]>h)facade.p[j+1]=at(facade.p[j+2])-.085;
      for(let j=0;j<20;j++){
        const v=a+(b-a)*(j+.5)/20;
        box(bits,edge+k*.096,h-.029,v,.079,at(v)-h+.022-Math.abs(pitch)*(b-a)/40,(b-a)/20-.012,cedar[j%5]);
      }
      slope(bits,edge+k*.279,(h+peak)/2-.137,(a+b)/2,.681,.242,b-a+.042,pitch,fir);
      slope(bits,edge+k*.605,(h+peak)/2-.012,(a+b)/2,.078,.087,b-a+.042,pitch,enamel);
    }
    const {fill,trim}=wall(model,true,side,x+side*w/2,z);
    fill(panes,-.713,h+.186,.191,2.406,.757,.107,glass);
    for(let j=-2;j<=2;j++)trim(-.713+j*.604,h+.117,.247,.063,.908,.107,fir);
    for(const y of [h+.107,h+.911])trim(-.713,y,.224,2.577,.115,.139,enamel);
  }
  box(bits,x,peak-.034,ridge,2*span+.152,.149,.232,zinc);
  eaveIce(bits,x,z,span,run+.045,h-.086);
  return {at,peak,ridge};
}

function instrument(bits,x,y,z){
  const rod=(h,t,d,c)=>bits.add(cylinder,matrixAt(x,y+h,z,d,t,d),c);
  rod(.052,.124,.41,iron);
  rod(.598,1.117,.067,tin);
  rod(1.149,.133,.117,oxide);
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3,u=x+.416*Math.cos(a),v=z+.416*Math.sin(a);
    bits.limb([x,y+1.141,z],[u,y+1.141,v],.027,iron);
    bits.add(cup,new THREE.Matrix4().makeRotationY(-a)
      .scale(new THREE.Vector3(.227,.227,.232)).setPosition(u,y+1.141,v),iron);
  }
}
const tin='#bbc2c1';

function lookout(model,x,z,peak,at){
  const {bits,panes,skin}=model,y=peak+1.213;
  for(const k of sides)for(const l of sides){
    const u=x+1.284*k,v=z+1.284*l,h=at(v);
    box(bits,u,h-.164,v,.423,.426,.421,iron);
    box(bits,u,h+.121,v,.229,y-h,.229,bark);
    bits.limb([u,h+.164,v],[x-1.284*k,y-.131,v],.094,ash);
    bits.limb([u,h+.164,v],[u,y-.131,z-1.284*l],.094,ash);
  }
  // The handrails extend above the east edge of the deck. Leave a gate
  // in the railing at the head of the access ladder.
  for(const k of sides){
    box(bits,x+2.877,at(z+.296*k)-.122,z+k*.296,.079,y-at(z+.296*k)+1.192,.076,zinc);
    box(bits,x+2.877,at(z+.296*k)-.094,z+k*.296,.213,.154,.231,iron);
    box(bits,x+2.794,y-.092,z+k*.296,.313,.094,.112,iron);
  }
  for(let i=0;i<5;i++)box(bits,x+2.917,peak+.104+.267*i,z,.084,.062,.657,iron);
  const band=(b,h,r,t,c)=>b.add(drum,matrixAt(x,y+h,z,2*r,t,2*r),c);
  band(bits,-.118,2.932,.213,bark);
  band(bits,-.025,2.952,.091,ash);
  band(bits,.297,1.864,.615,fir);
  band(bits,.553,1.916,.111,ash);
  band(panes,1.233,1.829,1.296,glass);
  band(bits,1.909,1.9,.152,fir);
  band(bits,1.986,2.246,.14,bark);
  const p=(a,r,h)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)];
  for(let i=0;i<8;i++){
    const a=(i-.5)*step,b=a+step;
    const across=(r,h,t,c)=>bits.limb(p(a,r,h),p(b,r,h),t,c);
    if(i===2){
      for(const k of sides)for(const v of [.543,1.011])bits.limb(p(k<0?b:a,2.832,v),[x+2.877,y+v,z+k*.296],v>.6?.059:.041,v>.6?ash:iron);
    }else{
      across(2.832,.543,.041,iron);
      across(2.832,1.011,.059,ash);
    }
    across(1.85,1.523,.053,enamel);
    across(2.24,2.038,.096,fir);
    bits.limb(p(a,2.832,-.068),p(a,2.832,1.038),.097,iron);
    bits.limb(p(a,1.86,.136),p(a,1.86,1.968),.113,enamel);
    bits.limb(p(i*step,1.711,.527),p(i*step,1.711,1.941),.042,tin);
    const lip=2.075,tip=2.949,r=2.272;
    const s=(tip-lip)/(r*Math.cos(step/2)),n=Math.hypot(s,1);
    const slopeNormal=[s*Math.sin(i*step)/n,1/n,s*Math.cos(i*step)/n];
    skin.quad(p(a,r,lip),p(b,r,lip),p(0,0,tip),p(0,0,tip),slopeNormal,
      [[0,0],[0,0],[2,0],[2,0]],[2.17,.413,.264]);
    skin.i.length-=3;
    bits.limb(p(a,r,lip-.006),p(0,0,tip),.048,oxide);
  }
  // The walkable perimeter is exposed to snow beyond the drip line.
  depositGrid(model,7,64,true,(u,v)=>{
    const a=-2*Math.PI*v,edge=1/Math.cos(step*(8*v-Math.round(8*v)));
    const r=(1.864+.808*u)*edge;
    return {base:p(a,r,-.023),depth:(.176+.021*Math.sin(a*5)+.027*Math.cos(a*7))*Math.sin(Math.PI*u)**.61};
  });
  instrument(bits,x,y+2.944,z);
}

export function blackpineWatch(map,{q}){
  const scene=envelope(q),{model,x}=scene,h=3.339;
  siding(map,q,scene,h);
  const {at,peak,ridge}=officeRoof(scene,h);
  lookout(model,x-3.318,ridge,peak,at);
  return model;
}
