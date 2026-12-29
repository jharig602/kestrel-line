// Blackpine shelter 9. Split-log shell and steep through-gables.
import {THREE,matrixAt} from './surface.js';
import {sides,zinc,iron,brass,box,envelope,wall,openings,slope,slate,eaveIce} from './blackpineJoinery.js';

const timbers=['#8a522f','#a0673a','#865136','#a56339','#956038','#9d653a'];
const lintel='#633821',sap='#d7b67a',green='#354b43';
const round=new THREE.CylinderGeometry(.5,.5,1,10);
const logAxes=[new THREE.Matrix4().makeRotationZ(-Math.PI/2),new THREE.Matrix4().makeRotationX(Math.PI/2)];
function log(model,face,u,h,width,r,colour,f=.042){
  const m=logAxes[+face.turn].clone().scale(new THREE.Vector3(r,width,r));
  (width>.1?model.facade:model.bits).add(round,m.setPosition(...face.point(u,h,f)),colour);
}
function lintels({trim,beam},u,w,door){
  const low=door?0:.766,top=1.925;
  for(const k of sides){
    const a=u+k*(w/2+.091);
    trim(a,low,.123,.167,top-low,.196,lintel);
    trim(a,low,.227,.109,top-low,.044,sap);
    for(const h of [low+.14,top-.145])trim(a,h,.251,.056,.056,.023,iron);
    if(door){
      beam([a,1.42,.206],[a,2.037,.86],.109,lintel);
      trim(a,1.952,.544,.142,.124,1.01,lintel);
    }else{
      const s=a+k*.318;
      for(let j=-1;j<=1;j++)trim(s+j*.137,.754,.188,.131,1.192,.089,green);
      for(const h of [.918,1.703])trim(s,h,.247,.438,.083,.038,iron);
    }
  }
  trim(u,top,.105,w+.45,.188,.262,lintel);
  trim(u,top+.12,.201,w+.524,.074,.137,sap);
  if(door){
    trim(u,2.07,.594,w+.736,.086,1.12,green);
    trim(u,2.041,1.147,w+.804,.105,.106,zinc);
    for(let i=-3;i<=3;i++)trim(u+i*.428,2.14,.58,.034,.047,1.14,zinc);
  }else{
    trim(u,.674,.118,w+.41,.113,.263,sap);
    trim(u,.774,.196,w+.44,.027,.308,zinc);
  }
}

function endLoft(model,face,run,h,pitch){
  const {trim,beam,fill,side}=face;
  const peak=h+pitch*run;
  for(let i=0;i<14;i++){
    const y=h+.12+i*.24;
    const width=2*((peak-y-.091)/pitch);
    if(width>.06)log(model,face,0,y,width,.274,timbers[(i+1)%6]);
  }
  trim(0,h-.133,.134,run*2-.26,.221,.241,lintel);
  for(const k of sides){
    trim(k*1.16,h+.05,.195,.124,1.58,.147,lintel);
    beam([k*1.23,h-.01,.219],[k*3.53,h+1.19,.219],.156,'#79503a');
    for(const a of [1.23,3.34])trim(k*a,h+(a>2?1.04:.04),.312,.063,.066,.052,brass);
    beam([0,peak-.01,.461],[k*run,h-.009,.461],.177,lintel);
    beam([0,peak+.049,.526],[k*run,h+.048,.526],.074,zinc);
  }
  trim(0,h+.155,.206,2.308,1.406,.133,green);
  for(const k of sides){
    fill(model.panes,k*.535,h+.281,.287,.954,1.155,.031,
      side>0&&k<0?new THREE.Color().setRGB(3.12,1.01,.18):'#4c6476');
    trim(k*.535,h+.266,.325,.039,1.2,.043,sap);
  }
  trim(0,h+.884,.327,2.11,.049,.046,sap);
  for(const k of [-1,0,1])trim(k*1.065,h+.202,.313,.105,1.318,.069,sap);
  trim(0,h+.167,.283,2.526,.119,.381,sap);
  trim(0,h+1.504,.241,2.404,.131,.322,lintel);
  trim(0,h+1.619,.347,2.645,.059,.476,zinc);
  for(let i=0;i<5;i++)trim(0,h+2+i*.098,.207,.96-.076*i,.073,.111,green);
}

// Tapered fieldstone hearth stack, lead flashing, spark screen and rain shield.
function hearth(bits,x,h,z,pitch){
  const stone=['#a79e87','#89816d','#806854','#7d7770','#aca495','#b08f79'];
  slope(bits,x,h+.079,z,1.978,.067,1.58,-pitch,zinc);
  box(bits,x,h-.384,z,1.122,2.41,.929,'#74695b');
  for(let i=0;i<11;i++){
    const width=1.53-i*.024,depth=1.241-i*.019,y=h-.321+i*.214;
    for(const k of sides){
      const breakAt=width*(.51+.169*Math.sin(i*1.32+k));
      for(const [start,size] of [[0,breakAt],[breakAt,width-breakAt]]){
        const u=x-width/2+start+size/2;
        bits.block(u,y,z+k*(depth/2-.09),size-.008,.207,.227,stone[(i+(start?3:0)+k+1)%6],0,0);
      }
      bits.block(x+k*(width/2-.104),y,z,.226,.211,depth-.374,stone[(i*5+k+1)%6],0,0);
    }
  }
  box(bits,x,h+2.024,z,1.486,.164,1.197,'#aea694');
  box(bits,x,h+2.171,z,1.284,.093,.927,iron);
  bits.add(round,matrixAt(x,h+2.42,z,.773,.341,.773),'#333539');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    box(bits,x+.398*Math.cos(a),h+2.233,z+.398*Math.sin(a),.047,.42,.047,zinc);
  }
  bits.add(round,matrixAt(x,h+2.644,z,1.019,.104,1.019),zinc);
}

export function trappersCabin(map,{q}){
  const {x,z,w,d,model}=envelope(q),{bits,skin}=model;
  const eave=2.64,span=w/2+.58,run=d/2+.46,pitch=.578;
  for(const side of sides)for(const turn of [false,true]){
    const face=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const parts=openings(map,q,turn,side),end=(turn?d:w)/2;
    for(const {u,width,glass,door} of parts){
      if(door||glass)lintels(face,u,width,door);
      if(!door)face.trim(u,0,.048,width,.237,.216,'#83776b');
      for(let i=1;i<11;i++){
        if((door||glass)&&i<8&&(door||i>=3))continue;
        const tail=(i%2===+turn?.435:.225);
        const left=u-width/2-(u-width/2===-end?tail:0);
        const right=u+width/2+(u+width/2===end?tail:0);
        const y=.24*i+.12;
        log(model,face,(right+left)/2,y,right-left,.281,timbers[(i+(turn?2:0))%6]);
        if(i%2===+turn&&Math.abs(u)+width/2===end)
          log(model,face,Math.sign(u)*(end+tail),y,.026,.225,'#c99561');
      }
    }
    if(turn)endLoft(model,face,run,eave,pitch);
  }

  slate(skin,{x,z,span,run,eave,pitch,tint:[1.425,.936,.817]});
  for(const side of sides){
    const edge=z+side*run;
    box(bits,x,eave-.114,edge-side*.30,span*2,.111,.601,lintel);
    box(bits,x,eave-.192,edge-side*.086,span*2,.198,.244,lintel);
    box(bits,x,eave-.119,edge+side*.079,span*2,.108,.173,zinc);
    for(let j=-10;j<=10;j++){
      const u=x+j*.858;
      slope(bits,u,eave+.023,edge-side*.256,.093,.186,.713,-side*pitch,lintel);
      box(bits,u,eave-.135,edge+side*.156,.054,.152,.076,iron);
    }
    // Timber snow stops above each threshold, carried on steel cradles.
    for(let j=-2;j<=2;j++){
      const u=x+.5+j*.862;
      slope(bits,u,eave+pitch*1.023+.089,edge-side*1.023,.067,.067,.749,-side*pitch,iron);
      box(bits,u,eave+pitch*1.023+.039,edge-side*1.023,.071,.313,.081,zinc);
    }
    box(bits,x+.5,eave+pitch*1.023+.184,edge-side*1.023,4.162,.114,.11,lintel);
    for(let j=-12;j<=12;j++)
      slope(bits,x+j*.727,eave+run*pitch+.023,z+side*.122,.724,.087,.275,-side*pitch,iron);
  }
  hearth(bits,x+4.978,eave+(run-1.39)*pitch,z+1.39,pitch);
  eaveIce(bits,x,z,span,run+.119,eave-.105);
  return model;
}
