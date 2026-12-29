import {THREE} from './surface.js';
import {sides,box,slope,slate} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {shop,turned,snow,brass,oak,iron,cream,teal} from './arcadeJoinery.js';

const green='#213e36',oxblood='#80342a',paper='#dec79a',burnish='#a27032';
const spines=[oxblood,'#876e42','#294866','#857b5c','#54302c','#17463b','#9a5538','#d0b180'];
// Two bays of upright, stacked and face-out books on independent brass feet.
function bookcase({put,model,x,F},center,bay){
  const putAt=(u,...args)=>put(center+u,...args);
  putAt(0,.18,.148,2.46,1.975,.238,green);
  for(const k of sides){
    putAt(k*1.185,.073,.318,.155,2.137,.438,oak);
    putAt(k*1.185,.054,.362,.239,.124,.463,burnish);
    putAt(k*1.185,2.045,.373,.206,.129,.443,brass);
    putAt(k*1.191,.185,.536,.046,1.85,.041,brass);
  }
  for(let r=0;r<4;r++){
    const y=.204+r*.431;
    putAt(0,y,.391,2.32,.066,.427,oak);
    putAt(0,y+.023,.611,2.3,.022,.029,brass);
    const featured=(r+bay)%2>0;
    for(let j=0;j<14;j++){
      const u=-.989+j*.151,k=j*5+r*13+bay*3;
      if(featured&&j<4)continue;
      if(!featured&&j>10)continue;
      const w=.101+.032*Math.cos(k*7),t=.29+.055*Math.sin(k*3.87),f=.426+.027*Math.sin(k*3);
      putAt(u,y+.066,f,w,t,.266,spines[k%8]);
      putAt(u,y+.067+t*.77,f+.136,w*.81,.021,.01,paper);
      if(j%3===0)putAt(u,y+.104,f+.137,w*.92,.013,.011,burnish);
    }
    if(featured){
      for(const k of sides){
        const u=-.776+k*.132;
        putAt(u,y+.066,.444,.244,.323,.096,k>0?teal:oxblood);
        putAt(u,y+.154,.498,.184,.115,.017,paper);
        putAt(u,y+.229,.508,.132,.017,.008,oak);
      }
    }else for(let j=0;j<4;j++){
      const u=.816+.038*Math.sin(j*2);
      putAt(u,y+.068+j*.078,.423,.391,.074,.249,spines[j+r]);
      putAt(u,y+.08+j*.078,.549,.359,.046,.012,paper);
    }
  }
  putAt(0,1.936,.373,2.47,.114,.484,oak);
  putAt(0,2.049,.41,2.62,.089,.548,green);
  snow(model,x+center,2.14,F+.413,2.61,.54,.113);
}

export function arcadeBooks(map,{q}){
  const a=shop(map,q,4.061,'#843e2c',green,'#c4a678','brick');
  const {model,x,z,w,d,h,F,put,sign}=a,{bits,skin}=model;
  sign('BOOKS',2.872,.435,7.3,.75,oxblood);
  bookcase(a,-3.49,0);bookcase(a,3.49,1);
  // An open folio and ribbon, with individually stepped pages.
  for(const s of sides)for(let i=0;i<4;i++){
    bits.limb([x,2.345+i*.032,F+.393],[x+s*.651,2.493+i*.035,F+.393],.058,i?paper:oak);
    bits.limb([x+s*.651,2.493+i*.035,F+.393],[x+s*.946,2.459+i*.035,F+.393],.058,i?cream:oak);
  }
  put(0,2.202,.414,.054,.224,.072,oxblood);
  // The weathered slate roof meets two party-wall gables and a copper ridge light.
  const span=w/2+.279,run=d/2+.347,pitch=.449,peak=h+run*pitch;
  slate(skin,{x,z,span,run,eave:h,pitch,hip:false,tint:new THREE.Color('#4b545b').toArray()});
  for(const k of sides){
    const X=x+k*(span-.241);
    for(let i=0;i<2;i++){
      const start=bits.p.length;
      box(bits,X,h-.08,z+(i?1:-1)*run*.5,.206,peak-h+.126,run,'#7e4334');
      for(let j=start;j<bits.p.length;j+=3)if(bits.p[j+1]>h)
        bits.p[j+1]=peak-.017-pitch*Math.abs(bits.p[j+2]-z);
      slope(bits,X,h+run*pitch*.5-.026,z+(i?1:-1)*run*.5,.31,.154,run,i?-pitch:pitch,green);
    }
    turned(bits,X,h+1.07,z,1.055,1.864,'#854532');
    for(const t of [2.59,2.78,2.937])turned(bits,X,h+t,z,1.188,.075,'#c4a678');
    turned(bits,X,h+3.015,z,.695,.11,iron);
    model.vents.push([X,h+3.133,z]);
    depositGrid(model,44,21,false,(u,v)=>{
      const a=k<0?v:1-v;
      return {base:[x+(2*u-1)*span,h+a*run*pitch-.014,z+k*run*(1-a)],depth:.147+.04*a+.027*Math.sin(u*38+k*v)};
    });
    for(let j=0;j<7;j++){
      const X=x+(.56*j-1.68);
      slope(model.panes,X,peak+.154,z+.578*k,.551,.042,1.16,-k*.635,'#395859');
      for(const s of sides)slope(bits,X+s*.28,peak+.173,z+.578*k,.047,.088,1.18,-k*.635,'#7f927a');
    }
    box(bits,x,peak-.465,z+k*1.15,4.052,.341,.119,green);
    for(const j of [-1,1]){
      const X=x+j*1.98;
      bits.limb([X,peak-.229,z+k*1.175],[X,peak+.534,z],.113,teal);
    }
    depositGrid(model,20,8,false,(u,v)=>{
      const r=k>0?v:1-v;
      return {base:[x+(u-.5)*3.94,peak+.512-r*.733,z+k*1.16*r],depth:.109+.018*Math.sin(u*19)};
    });
  }
  box(bits,x,peak+.511,z,4.139,.097,.161,teal);
  return model;
}

const enamel='#196255',porcelain='#e7e4ce',chrome='#92a39d';
export function arcadePharmacy(map,{q}){
  const a=shop(map,q,3.949,'#a8b4a6',enamel,porcelain,'ashlar');
  const {model,x,z,w,d,h,put,sign,F}=a,{bits,skin}=model;
  sign('PHARMACY',2.872,.435,8.76,.75,'#166556');
  for(const center of [-4.625,5]){
    const width=center<0?2.286:1.576;
    put(center,.046,.116,width,1.901,.228,enamel);
    for(let row=0;row<3;row++){
      const y=.32+row*.508,n=center<0?8:5;
      put(center,y,.296,width,.071,.32,porcelain);
      for(let j=0;j<n;j++){
        const X=x+center+(j-(n-1)/2)*.251;
        const col=['#9f4f25','#678b7d','#caa974','#5d4a31'][(j+2*row)%4];
        const t=.217+row*.034+.037*Math.cos(j*5);
        turned(bits,X,y+.07,F+.322,.171,t,col);
        turned(bits,X,y+.104,F+.322,.179,t*.46,porcelain);
        turned(bits,X,y+.07+t,F+.322,.11,.055,chrome);
        turned(bits,X,y+.123+t,F+.322,.14,.041,iron);
      }
    }
    put(center,1.864,.316,width+.21,.137,.483,chrome);
    for(const k of sides){
      put(center+k*width/2,.03,.26,.081,1.947,.412,enamel);
      a.pane(center+k*(width/2-.059),.344,.304,.027,1.507,.381);
    }
    snow(model,x+center,2.003,F+.317,width+.189,.464,.091);
  }
  for(const s of sides){
    put(s*5.319,2.519,.203,1.32,1.253,.271,porcelain);
    put(s*5.319,2.643,.39,.356,.996,.153,enamel);
    put(s*5.319,2.969,.392,1.026,.351,.166,enamel);
  }
  // Tall rear upstand, ribbed lead roof and a pair of screened condenser boxes.
  model.steel=true;
  const depth=d+.422,pitch=-.117,at=v=>h+.56+pitch*(v-z);
  slope(skin,x,at(z),z,w+.424,.115,depth,pitch,'#5b7777');
  for(let j=-9;j<=9;j++)slope(bits,x+j*.667,at(z)+.074,z,.041,.071,depth,pitch,chrome);
  box(bits,x,h-.11,z-d/2,w+.055,1.217,.16,enamel);
  for(const k of sides){
    const start=bits.p.length;
    box(bits,x+k*w/2,h-.183,z,.265,1.324,d+.445,porcelain);
    for(let j=start;j<bits.p.length;j+=3)if(bits.p[j+1]>h)bits.p[j+1]=at(bits.p[j+2])+.122;
    const X=x+3.517*k;
    box(bits,X,h+.29,z,3.243,.595,2.457,iron);
    box(bits,X,h+.853,z,3.162,1.081,2.404,chrome);
    for(let j=0;j<9;j++)box(bits,X,h+.993+j*.092,z+1.224,2.853,.041,.117,iron);
    for(const s of sides){
      const u=X+.756*s;
      turned(bits,u,h+1.919,z,1.317,.122,iron);
      turned(bits,u,h+2.04,z,1.123,.012,'#243539');
      for(let j=0;j<8;j++)bits.box(u,h+2.052,z,1.139,.043,.035,chrome,Math.PI*j/8,0);
      turned(bits,u,h+2.054,z,.233,.101,chrome);
    }
    snow(model,X,h+1.985,z,3.125,2.353,.19);
    for(const dz of [-.27,.27])bits.limb([X,h+1.213,z+dz],[x,h+1.213,z+dz],.151,chrome);
  }
  depositGrid(model,63,39,false,(u,v)=>{
    const Z=z+(v-.5)*depth;return {base:[x+(u-.5)*(w+.407),at(Z)+.039,Z],depth:.225+.03*Math.cos(19*v+7*u)};
  });
  return model;
}
