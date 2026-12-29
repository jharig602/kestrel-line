import {THREE,matrixAt} from './surface.js';
import {stops} from '../../shared/world/maps/cordon.js';
import {dock} from '../../shared/world/maps/harbor.js';

// Small assemblies use the same terrain lift, culling and cutaway as the host.
const ink='#203039',steel='#899697',amber='#f4ac2f',red='#bc3924',ivory='#ede4d2',teal='#1b636c',oak='#9b6038';
const warm=new THREE.Color().setRGB(4.7,2.35,.6),cold=new THREE.Color().setRGB(.08,2.5,2.15);
const drum=new THREE.CylinderGeometry(.5,.5,1,20);
const hoop=new THREE.TorusGeometry(1,.087,6,24);
const sides=[-1,1],tau=2*Math.PI;
function wheel(b,x,y,z,r,col,flat=false){
  const at=matrixAt(x,y,z,r,r,r);
  if(flat)at.multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));
  b.add(hoop,at,col);
}
function spool(b,x,y,z,d,h,col){
  b.add(drum,matrixAt(x,y+h/2,z,d,h,d),col,.28);
}
function checkpoint(b){
  // Inspection booths with striped crash ends and a swivelling camera.
  for(const row of stops)for(const [u,v] of row){
    const x=u+.5,z=v+.5;
    for(const s of sides){
      b.box(x+s*1.86,.25,z,.44,.67,.77,ink);
      for(let j=0;j<3;j++)b.box(x+s*1.86,.31+.23*j,z,.46,.11,.79,amber);
      b.box(x,.95,z+s*.63,2.91,.086,.19,ivory);
      b.box(x+.74,1.06,z+s*.61,.088,.98,.067,steel);
    }
    b.box(x-1.22,2.61,z,.93,.084,.12,ink);
    b.box(x-1.73,2.63,z,.76,.34,.41,ivory);
    b.box(x-2.13,2.67,z,.12,.21,.29,ink);
    b.box(x-2.2,2.69,z,.041,.068,.071,cold);
  }
}
function freight(b){
  // Cable drums, capstans and fenders at the four gangway landings.
  for(const x of [dock.left,dock.right])for(const z of dock.walks){
    const s=x===dock.left?-1:1;
    for(const dz of [-2,3]){
      const X=x+s*.46,Z=z+dz;
      for(const [y,d,h,c] of [[0,1,.13,ink],[.13,.69,.38,red],[.51,.92,.11,amber],[.62,.48,.1,steel]])spool(b,X,y,Z,d,h,c);
      for(let i=0;i<4;i++)wheel(b,X,.2+i*.078,Z,.366,'#caa06a',true);
      b.limb([X,.32,Z],[x-s*1.15,.42,Z],.082,oak);
      wheel(b,x-s*.28,-.34,Z,.57,ink);
      b.limb([x,.69,Z],[x-s*.28,.16,Z],.089,steel);
    }
  }
}
function mill(b){
  // Back the open paddle rails with copper buckets, axle bosses and pin heads.
  for(let i=0;i<24;i++){
    const p=(r,x,h=i*tau/24)=>[76+x,2.18+r*Math.cos(h),28.5+r*Math.sin(h)];
    b.limb(p(2.83,-.89),p(2.83,.89),.32,i%4?'#9b4423':'#d48039');
    for(const t of sides){
      b.limb(p(2.37,t*.91),p(2.37,t*.91,(i+1)*tau/24),.116,amber);
      b.limb(p(2.94,t*.9),p(2.94,t*1.04),.115,ivory);
    }
  }
}
function blackpine(b){
  // Painted paddles, seats and cross straps inside the two canoes.
  for(const s of sides){
    const x=86.3+s*2.34;
    b.limb([x-.29,.17,125.56],[x+.27,.17,128.45],.081,ivory);
    b.box(x+.25,.12,128.29,.26,.088,.73,oak,.2);
    b.box(x+.27,.21,128.39,.27,.035,.106,red,.2);
    b.box(x,.032,126.23,.89,.075,.27,oak);
    for(let a=0;a<3;a++)wheel(b,x,.16+.061*a,127.75,.355,s>0?amber:red,true);
    for(let i=0;i<4;i++){
      const u=i*Math.PI/2;
      b.box(x+.352*Math.cos(u),.31,127.75+.352*Math.sin(u),.083,.019,.119,ivory,-u);
    }
    for(let j=0;j<4;j++)b.box(x+(j%2?.33:-.33),.14,126.67+Math.floor(j/2)*.64,.14,.04,.135,ivory);
  }
  for(const z of [124,130]){
    for(const r of [.18,.239,.303,.36])wheel(b,86.49,.077,z-.45,r,'#c9a576',true);
    b.limb([86.47,.058,z-.15],[87.6,.29,z],.051,oak);
  }
}
function resort(b){
  // Crossed downhill skis on the portico, brass ferrules and old red bunting.
  for(const x of [95,103]){
    for(const s of sides){
      const p=t=>[x+s*(t-.46)*.86,.28+2.34*t,47.56+s*.064];
      b.limb(p(0),p(1),.147,s>0?red:'#215460',.095);
      for(const t of [.14,.79,.86])b.limb(p(t),p(t+.029),.162,ivory,.112);
      b.limb(p(.4),p(.49),.172,ink,.136);
      b.limb(p(1),[x+s*.52,2.72,47.74+s*.064],.151,amber);
    }
    wheel(b,x,3.31,47.56,.31,amber);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      b.limb([x,3.31,47.56],[x+.32*Math.cos(a),3.31+.32*Math.sin(a),47.56],.039,warm);
    }
  }
  for(let i=0;i<8;i++){
    const x=95.5+i,h=3.85-.38*Math.sin((i+.5)*Math.PI/8);
    b.limb([x-.19,h,47.75],[x,h-.36,47.75],.095,i%2?ivory:red);
    b.limb([x+.19,h,47.75],[x,h-.36,47.75],.095,i%2?ivory:red);
  }
}
function quarry(b){
  for(const x of [98,102,106]){
    for(const z of [108.5,110.25]){
      b.add(drum,matrixAt(x,-.82,z,1.52,.17,1.52).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2)),amber);
      for(let i=0;i<10;i++){
        const a=tau*i/10;
        b.box(x+.68*Math.cos(a),-.86+.68*Math.sin(a),z,.09,.09,.29,ink);
      }
    }
    spool(b,x,-.4,109.46,.38,.98,steel);
    spool(b,x,.55,109.46,.22,.35,ink);
    wheel(b,x,.86,109.46,.61,red,true);
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      b.limb([x,.86,109.46],[x+.61*Math.cos(a),.86,109.46+.61*Math.sin(a)],.068,red);
    }
    spool(b,x,.9,109.46,.17,.091,ivory);
  }
}
function relay(b){
  // Power feed droops toward a shielded junction at the base.
  for(const s of sides){
    const x=128+s*2.22;
    b.box(x,.67,58.51,.421,.554,.199,ink);
    b.box(x,.721,58.623,.361,.431,.036,amber);
    for(let i=0;i<3;i++)b.box(x,.81+i*.091,58.644,.223,.027,.017,ink);
    for(let j=0;j<14;j++){
      const feed=k=>[x+s*.37*Math.sin(k*.224),1.17+k*.232,58.48-.021*k];
      b.limb(feed(j),feed(j+1),.049,ink);
    }
  }
  // Striped aviation windsock mounted on the corner of the transmitter.
  for(const [x,z,h] of [[130.22,58.22,4.72],[125.78,53.78,3.36]]){
    spool(b,x,.27,z,.146,h,steel);
    spool(b,x,h+.23,z,.28,.16,warm);
    for(let i=0;i<7;i++){
      const y=h-.11-.022*i*i,r=.74-.061*i;
      b.add(drum,matrixAt(x+.19+i*.38,y,z,1,1,1)
        .multiply(new THREE.Matrix4().makeRotationZ(-Math.PI*.5-.11*i))
        .scale(new THREE.Vector3(r-.061,.45,r)),i%2?ivory:red);
    }
  }
}
function tunnels(b){
  const x=158.5,z=42.5;
  for(let i=0;i<32;i++){
    const pt=(t,r,y)=>[x+r*Math.cos(t*tau/32),y,z+r*Math.sin(t*tau/32)];
    b.limb(pt(i,2.16,2.34),pt(i+1,2.16,2.34),.145,teal);
    b.limb(pt(i,2.16,2.43),pt(i+.86,2.16,2.43),.069,i%4?cold:amber);
    b.limb(pt(i,2.47,.08),pt(i+.77,2.47,.08),.082,i%2?amber:ink,.17);
    if(i%4===0){
      b.limb(pt(i,2.19,.6),pt(i,2.16,2.4),.134,steel);
      b.limb(pt(i,2.16,2.31),pt(i,.6,2.31),.094,amber);
    }
  }
  wheel(b,x,2.62,z,.54,amber,true);
  spool(b,x,2.71,z,.55,.064,cold);
}
const detail={checkpoint,freight,mill,blackpine,resort,quarry,relay,tunnels};
export function landmarkDetail(b,map){detail[map.id]?.(b)}
