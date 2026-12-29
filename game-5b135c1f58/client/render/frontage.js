// Checkpoint street elevations. All trim moves with the parent cutaway.
// Keep the openings in the ground-floor grid clear, including double doors.
import {THREE,matrixAt} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';
const sides=[-1,1],limestone='#ebd9b5',dark='#202b30',bronze='#ba874b',green='#16514e';
const post=new THREE.CylinderGeometry(.48,.5,1,16),cube=new THREE.BoxGeometry();
const warm=new THREE.Color().setRGB(3.4,1.79,.58);
const stores={
  bakeryRow:['BAKERY','#9a261c'],bakehouse:['BREAD   &   RYE','#803627'],chemist:['PHARMACY','#166556'],
  stationer:['PAPER   &   INK','#1d5150'],bookshop:['BOOKS','#80342a'],pension:['PENSION','#304a62'],
  hatter:['HATS','#704937'],dyer:['DYE WORKS','#315965'],weaver:['LINEN','#76472b'],
  bazaar:['MARKET','#a2391d'],police:['POLICE','#163a61'],bank:['VALLEY BANK','#18504a'],
  garage:['GARAGE','#912516'],coach:['COACH DEPOT','#194f5a'],inspection:['INSPECTION','#155768'],
  motorpool:['MOTOR POOL','#283d43'],toll:['TOLL','#205660'],post:['POST','#84281c'],
  'garage-row':['SERVICE','#7b241b'],bondhouse:['BONDED STORES','#15444b']
};
export function frontage(map,q,b,panes,h,works){
  const {id,x0,x1,y1}=q,W=x1-x0+1,X=x0+W/2,Z=y1+1;
  const bank=id==='bank',hall=id==='customs',cin=id==='cinema',police=id==='police';
  const label=stores[id],shop=label&&!works&&!bank&&!police;
  const trim=label?.[1]||(cin?'#961b15':hall?green:works?'#39454b':['#384e45','#784332','#463126'][x0%3]);
  const put=(u,y,z,w,d,t,c,k=0)=>{
    const a=b.uv.length;b.box(X+u,y,Z+z,w,d,t,c,0,.22);if(k)b.finish(a,k);
  };
  const beam=(u,y,z,w,d,t,r,c,k=0)=>{
    const a=b.uv.length;
    b.add(cube,new THREE.Matrix4().makeRotationX(r).scale(new THREE.Vector3(w,d,t)).setPosition(X+u,y,Z+z),c);
    if(k)b.finish(a,k);
  };
  const rod=(u,y,z,w,d,c)=>b.add(post,matrixAt(X+u,y+d/2,Z+z,w,d,w),c,.25);
  const cell=i=>map.grid.cells[y1*map.w+x0+i];
  const eave=h-.09;
  // Built-up cornice, fascia, return blocks and stone lintels.
  put(0,eave-.28,.23,W+.43,.22,.35,trim,42);
  put(0,eave-.084,.34,W+.64,.116,.34,limestone);
  for(let j=0;j<W;j++){
    const u=j+.5-W/2,m=cell(j);
    if(m===MAT.OPEN){
      if(cell(j-1)!==MAT.OPEN){
        const width=cell(j+1)===MAT.OPEN?2:1,mid=u+(width-1)*.5;
        for(const s of sides){
          put(mid+s*(width/2+.083),.02,.203,.153,2.13,.226,trim,42);
          put(mid+s*(width/2+.083),.02,.254,.227,.39,.224,limestone);
        }
        if(works){
          put(mid,2.31,.84,width+1.58,.12,1.72,trim);
          for(let j=-4;j<=4;j++)put(mid+j*.36,2.43,.83,.038,.048,1.68,'#818a88');
          put(mid,2.177,1.68,width+1.65,.196,.11,bronze,29);
        }
      }
      continue;
    }
    if(m===MAT.GLASS){
      put(u,.621,.224,1.3,.119,.344,limestone);
      for(const s of sides)put(u+s*.544,.728,.196,.093,1.13,.134,trim,42);
      put(u,1.79,.206,1.24,.159,.276,limestone);
      put(u,1.538,.147,1.073,.046,.074,trim);
      continue;
    }
    if(j===0||j===W-1){
      for(let k=0;k<Math.floor((h-.3)/.34);k++)put(u+(j?.36:-.36),k*.34,.18,k%2?.37:.57,.309,.182,works?'#904128':limestone);
    }else if(shop||cin||police||hall||works){
      // Recessed display cases and ticket windows on solid wall cells.
      put(u,.362,.155,.995,1.594,.144,trim,42);
      panes.box(X+u,.631,Z+.237,.867,1.185,.036,(j+x0)%4===0?warm:'#152b39');
      put(u,1.44,.268,.923,.059,.078,bronze);
      put(u,.536,.266,1,.101,.22,limestone);
      if(works)for(let i=0;i<3;i++)put(u,.78+i*.246,.279,.91,.052,.082,dark);
      if(cin||shop){
        put(u,.36,.235,.944,.16,.111,trim,42);
        put(u,1.799,.27,1,.082,.123,bronze);
      }
    }
  }
  let signY=2.07,signZ=.562,signW=Math.min(W-.93,6.94),signH=.69;
  if(shop){
    const n=Math.floor(W*2)+1,a=(W-.75)/n;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*a,c=j%2?'#f6e5bb':trim;
      beam(u,2.59,.846,a+.002,.061,1.647,.412,c,42);
      put(u,2.03,1.606,a,.235,.091,c,42);
      put(u,2.012,1.617,a,.044,.109,bronze);
    }
    signZ=.435;signY=2.872;signH=.75;signW=W*.73;
    put(0,signY-.05,.231,signW+.21,signH+.131,.328,bronze);
    for(const s of sides){
      put(s*(signW*.5-.35),signY+signH,.365,.057,.172,.338,dark);
      put(s*(signW*.5-.35),signY+signH,.596,.39,.11,.29,dark);
      put(s*(signW*.5-.35),signY+signH-.044,.596,.33,.047,.17,'#ffcc71',45);
    }
  }
  if(bank||hall){
    const span=bank?8.43:14.24;
    // Recess behind the colonnade, with stepped capitals and a copper canopy.
    for(const s of sides)for(const p of [1.59,span/2-.42]){
      const u=p*s;
      put(u,.008,.532,.594,.213,.55,limestone);
      rod(u,.2,.534,.451,1.797,limestone);
      for(const y of [.21,.362,1.872,2.015])rod(u,y,.534,.523,.111,y===1.872?bronze:limestone);
      put(u,2.125,.511,.603,.105,.623,limestone);
    }
    put(0,2.203,.781,span+.53,.229,1.67,limestone);
    put(0,2.41,.816,span+.617,.096,1.828,bronze);
    put(0,2.506,.807,span+.568,.112,1.77,green,42);
    for(let j=-8;j<=8;j++)put(span*j/16,2.619,.801,.046,.05,1.745,'#4b9180',42);
    if(bank){
      signZ=.986;signY=2.692;signW=7.56;signH=.88;
      put(0,2.59,.602,8.21,1.047,.638,limestone);
      for(const s of sides){
        const m=new THREE.Matrix4().makeRotationZ(-s*.31).scale(new THREE.Vector3(4.55,.235,1.12)).setPosition(X+s*2.14,4.248,Z+.56);
        b.add(cube,m,green);
        for(let j=0;j<12;j++)put((j+.5)*s*.32,3.622,.535,.322,1.26-j*.103,.577,limestone);
      }
      b.add(new THREE.CylinderGeometry(.415,.415,.132,24).rotateX(Math.PI/2),new THREE.Matrix4().makeTranslation(X,4.09,Z+.931),bronze);
      for(const t of [-1,0,1])put(t*.133,3.94,1.022,.06,.298,.056,green);
    }
    if(hall)for(const s of sides){
      const u=s*12.28;
      for(let i=-5;i<=5;i++){
        const v=u+i*.827;
        beam(v,3.11,.844,.815,.093,1.78,.32,i%2?'#264847':'#37615b',42);
        put(v,2.662,1.682,.812,.133,.09,'#d99c3e',42);
      }
    }
  }
  if(police){
    signZ=.683;
    put(0,1.995,.87,8.31,.117,1.83,trim,42);
    for(const s of sides){
      put(4.24*s,2.09,.502,.78,.697,.425,limestone);
      put(4.24*s,2.19,.748,.54,.47,.172,'#125afc',45);
      for(let j=-3;j<=3;j++)put(s*5.23+j*.177,.362,.392,.046,1.448,.041,dark);
    }
  }
  if(works){
    signZ=.674;signY=2.718;
    for(let i=1;i<W;i+=4){
      const u=i-W*.5;
      put(u,.046,.304,.254,h-.164,.37,trim);
      put(u,.05,.432,.331,.982,.204,bronze,29);
    }
  }
  if(cin){
    for(const s of sides)for(let j=0;j<3;j++){
      const u=s*(6.84+.423*j),t=5.03-.5*j;
      put(u,.08,.622,.418,t,.69,trim,42);
      put(u,.46,1.01,.124,t-.52,.137,'#ffba48',45);
    }
    for(const z of [1.03,1.49,1.98])put(0,2.713,z,15.45,.067,.084,bronze);
    for(const x of [-5.1,-2.55,0,2.55,5.1])put(x,2.69,1.55,.096,.091,1.5,trim);
  }
  return label?[label[0],X,signY,Z+signZ,signW,signH,trim]:null;
}

// Inset roof windows with a raised curb and lead flashing following the slope.
export function lantern(b,x,y,z,angle,width,length,n){
  const ca=Math.cos(angle),sa=Math.sin(angle);
  function layer(u,v,t,w,h,d,c,k){
    const a=b.uv.length;
    b.add(cube,new THREE.Matrix4().makeRotationX(angle).scale(new THREE.Vector3(w,h,d)).setPosition(x+u,y+ca*t-sa*v,z+sa*t+ca*v),c);
    b.finish(a,k);
  }
  layer(0,0,.081,width+.28,.147,length+.27,dark,44);
  layer(0,0,.166,width,.057,length,'#235365',43);
  for(let j=0;j<=n;j++)layer(width*(j/n-.5),0,.23,.055,.085,length+.1,'#aeb4af',5);
  for(const v of [-.5,0,.5])layer(0,v*length,.231,width+.086,.072,.061,'#aeb4af',5);
}
