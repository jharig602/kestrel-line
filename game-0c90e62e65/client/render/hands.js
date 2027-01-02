/** Hand targets in chest space. The simulation owns all clocks and outcomes. */
import { CYCLE, PULL, RELEASE, SEAT, CLOSE, FEED, reloadTime } from '../reloadMotion.js';
import { firingCycle, leverCycles, pumpCycles, boltCycles } from '../rifleEffects.js';
import { mechanism } from '../ejection.js';
import { WEAPONS } from '../../shared/items/weapons.js';
import { THREE, Builder, matrixAt } from './surface.js';

const V = THREE.Vector3;
const smooth = (lo,hi,t) => {
  const k=Math.min(1,Math.max(0,(t-lo)/(hi-lo)));
  return k*k*(3-2*k);
};
const pulse = (a,b,c,d,t) => smooth(a,b,t)*(1-smooth(c,d,t));
// Bolt handle centres in the held model's local coordinates.
const handle={
  'rifle-curlew':[.411,-.055,.092], 'rifle-thistle':[.410,-.055,.092],
  'rifle-gannet':[.410,-.065,.093], 'rifle-ash':[.32,-.029,.09],
  'rifle-cirque':[.34,-.017,.091]
};
const TAU=2*Math.PI;
const metal='#667887', ink='#273039', tape='#eee5c8', brass='#e4ae50', red='#ce4932';
const props=new Map(), cylinder=new THREE.CylinderGeometry(.5,.5,1,10);

// One draw per occupied hand, shared shapes and the same floor lighting as clothing.
function prop(name) {
  if (props.has(name)) return props.get(name);
  const b=new Builder();
  const box=(w,h,d,c,y=0,x=0,z=0)=>b.box(x,y-h/2,z,w,h,d,c);
  const can=(d,h,c,y=0)=>b.add(cylinder,matrixAt(0,y,0,d,h,d),c,.24);
  switch(name) {
    case 'drink':
      can(.094,.165,'#5397ad'); can(.098,.052,tape,.03); can(.067,.037,'#83bfc4',.091);
      can(.045,.035,'#213e54',.124); break;
    case 'eat':
      box(.132,.104,.068,'#cd8846'); box(.137,.072,.073,'#985134',-.025);
      box(.14,.016,.075,tape,-.006); break;
    case 'pills':
      can(.072,.105,tape); can(.076,.038,red,.049); can(.074,.031,'#678ba6',-.013); break;
    case 'mag':
      box(.083,.196,.048,ink); box(.09,.022,.055,metal,-.093);
      box(.085,.026,.051,brass,-.047); box(.065,.021,.027,brass,.1); break;
    case 'round':
      box(.059,.021,.021,brass); box(.011,.023,.023,brass,0,-.032);
      box(.016,.018,.018,'#ad7450',0,.036); break;
    case 'shell': case 'pair': case 'hull20':
      for(const y of name==='pair'?[-.018,.018]:[0]){
        box(.083,.029,.029,name==='hull20'?'#dfac34':red,y);
        box(.018,.031,.031,brass,y,-.041); box(.005,.035,.035,brass,y,-.052);
      }
      break;
    case 'defib':
      box(.12,.042,.096,metal,-.04); box(.126,.025,.104,'#e9a337',-.02);
      box(.04,.05,.105,ink,.004); break;
    case 'stim': case 'revive':
      can(.042,.143,'#a6e8cf'); can(.055,.045,red,.062); can(.023,.052,metal,-.085); break;
    case 'splint':
      box(.073,.295,.044,'#eba458'); for (const y of [-.1,.1]) box(.08,.05,.049,ink,y); break;
    case 'tighten':
      box(.11,.068,.082,ink); box(.15,.024,.035,red,.044); box(.046,.072,.085,metal); break;
    case 'stitch':
      box(.026,.176,.022,metal); box(.04,.094,.036,'#409f95',.035); break;
    case 'wrap':
      can(.107,.094,tape); can(.06,.098,metal); box(.1,.125,.015,tape,-.047,0,-.044); break;
    case 'dress':
      box(.11,.129,.082,tape); box(.086,.02,.084,red); box(.02,.087,.084,red); break;
    case 'drone':
      for (const s of [-1,1]) box(.3,.018,.03,metal,0,0,s*.064);
      box(.134,.064,.14,ink); box(.095,.016,.05,brass,.035); break;
    case 'take': case 'drop':
      box(.142,.115,.103,'#94815c'); box(.03,.119,.11,tape); break;
  }
  const geometry=b.build();
  props.set(name,geometry);
  return geometry;
}

// Bind coordinates must match the sculpt. +x faces forward, +z is the right arm.
export function armLayout(id,len) {
  const short=WEAPONS[id]?.sidearm, far=short ? .35 : id ? Math.min(.72,.58+(len || .6)*.12) : .4;
  return [
    [[-.005,1.325,.196],[.08,1.085,.275],[.33,1.145,.055],1],
    [[.005,1.325,-.196],[.27,1.105,-.235],[far,1.15,short?.015:.038],-1],
  ];
}

export function makeArm([S,E,H,side],upper,lower) {
  const local=([x,y,z])=>new V(x,y-1,z);
  const rest=local(S),s=rest.clone(),e=local(E),h=local(H);
  const u=e.clone().sub(s),v=h.clone().sub(e),a=u.length(),b=v.length();
  u.normalize(); v.normalize();
  const grip=h.clone(); grip.y-=.2;
  const goal=new V(),elbow=new V(),dir=new V(),pole=new V(),tmp=new V();
  function place(bone,from,start,to,end) {
    bone.quaternion.setFromUnitVectors(from,tmp.subVectors(end,to).normalize());
    bone.position.copy(start).applyQuaternion(bone.quaternion).negate().add(to);
  }
  return {goal,elbow,grip,wrist:h,contact:new V(),solve(tuck=0,hold=0,slack=0) {
    // A far grip draws the shoulder blade forward before the elbow
    // straightens. Preserve both arm lengths and the cuff seam.
    s.copy(rest);
    dir.subVectors(goal,s);
    if(side<0 && hold){
      const reach=dir.length();
      const advance=.032*hold*smooth(a+b-.043,a+b+.014,reach);
      s.addScaledVector(dir,advance/Math.max(reach,.001));
      dir.subVectors(goal,s);
    }
    const d=Math.max(Math.abs(a-b)+.004,Math.min(a+b-.001,dir.length()));
    dir.normalize();
    goal.copy(s).addScaledVector(dir,d);
    // Bend down and out. Stay on this side of the chest even when reaching across.
    pole.set(-.22,-1,side*(.69-.31*tuck)*(1-slack));
    pole.addScaledVector(dir,-pole.dot(dir));
    if (pole.lengthSq()<.0001) pole.set(-1,0,0).addScaledVector(dir,dir.x);
    const along=(a*a-b*b+d*d)/(2*d);
    elbow.copy(s).addScaledVector(dir,along).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,a*a-along*along)));
    place(upper,u,s,s,elbow);
    place(lower,v,e,elbow,goal);
  }};
}

const legPart = part => /Thigh|Calf|Foot/.test(part);
const ground = kind => ['take','search','drop','revive','defib'].includes(kind);
export function bend(g) {
  if (!g || !(ground(g.kind) || legPart(g.part))) return 0;
  return pulse(0,.23,.79,1,g.t)*(g.kind==='drop'?.55:1);
}

export function makeHands(bones,layout) {
  const [,chest,head,gun]=bones, mag=bones[14];
  const arms=layout.map((data,i)=>makeArm(data,bones[10+2*i],bones[11+2*i]));
  const [right,left]=arms, R=right.goal,L=left.goal;
  const tmp=new V(),point=new V(),other=new V(),offset=new V(),inv=new THREE.Quaternion();
  // Keep each palm in the weapon frame through aim, recoil and the
  // pump stroke. When the wrist leaves its socket, ease back into the
  // forearm frame for the magazine, bolt, medical tools or the ground.
  function finish(p){
    for(let i=0;i<2;i++){
      const arm=arms[i], hand=bones[16+i];
      const hold=p.look?.[2] ? 1-smooth(.002,.075,arm.goal.distanceTo(arm.contact)) : 0;
      const aim=hold*(p.shoulder||0)*(1-(p.fall||0));
      arm.solve(aim,hold,smooth(.58,.97,p.fall||0));
      if(!i && bones[18]){
        // The finger indexes along the frame at rest, takes up the
        // trigger on aim and follows the shot even when firing from hip.
        const pull=p.cycling ? (1-smooth(.035,.136,p.cycling.time))*hold : 0;
        const curl=Math.max(aim*.77,pull);
        bones[18].rotation.set(0,.55*curl,-.43*curl);
      }
      if(!hand)continue;
      hand.quaternion.copy(bones[11+2*i].quaternion).slerp(gun.quaternion,hold);
      hand.position.copy(arm.wrist).applyQuaternion(hand.quaternion).negate().add(arm.goal);
    }
  }
  // Convert a point on the moving leg back to chest space, before root scale,
  // prone and world transforms. Both arms then solve in the same local frame.
  function legTarget(part,side) {
    const index=side===1 ? 4 : 7;
    const segment=part.endsWith('Foot') ? 2 : part.endsWith('Calf') ? 1 : 0;
    point.set(.083,[-.235,-.17,.036][segment],side*.015);
    for (let j=segment;j>=0;j--) point.applyQuaternion(bones[index+j].quaternion).add(bones[index+j].position);
    return point.applyQuaternion(bones[0].quaternion).add(bones[0].position)
      .sub(chest.position).applyQuaternion(inv.copy(chest.quaternion).invert());
  }

  const anchor=new V(), axis=new V(), local=new V();
  const stroke=bones[15];
  function drive(distance,turn){
    stroke.rotation.x=-turn;
    // Rotate the bolt about the bore, not the centre of the pawn.
    stroke.position.set(-distance,-.05*Math.sin(turn),.05*(1-Math.cos(turn)));
  }
  // One pivot drives the loop and the firing palm while the other
  // hand supports the fore-end. Keep the sliding carrier independent.
  function openLever(p,amount){
    drive(.061*amount,0);
    if(!p.mounts?.lever)return;
    anchor.fromArray(p.mounts.lever);
    mag.rotation.z=1.06*amount;
    mag.position.copy(anchor).sub(local.copy(anchor).applyQuaternion(mag.quaternion));
    local.copy(right.grip).applyQuaternion(mag.quaternion).add(mag.position);
    R.copy(local).applyQuaternion(gun.quaternion).add(gun.position);
  }
  function firePose(p,g,t){
    if(stroke){stroke.position.set(0,0,0);stroke.quaternion.identity();}
    const shot=p.cycling;
    if(!shot || !stroke)return;
    const {id,time:s}=shot, clock=firingCycle(id);
    if(!clock){p.cycling=null;return;}
    const {lift,eject,close}=clock;
    const pump=pumpCycles[id], bolt=boltCycles[id];
    const locked=shot.empty && id.startsWith('pistol-');
    if(locked && g?.kind==='reload' && t>=CLOSE){p.cycling=null;return;}
    if(!locked && s>=close+(bolt?.15:0)){p.cycling=null;return;}
    if(!eject){
      // Index by one chamber. Spent cases remain until the cylinder opens.
      if(g || !p.mounts?.pivot)return;
      anchor.fromArray(p.mounts.pivot);
      mag.rotation.x=TAU/WEAPONS[id].magSize*smooth(0,close,s);
      mag.position.copy(anchor).sub(local.copy(anchor).applyQuaternion(mag.quaternion));
      return;
    }
    const back=pump?eject+.019:bolt?eject+.48*(close-eject):eject+.005;
    const amount=locked?smooth(0,eject,s):pulse(lift, eject,back,close,s);
    if(leverCycles[id]){
      openLever(p,pulse(lift,eject,eject+.037,close,s));
      return;
    }
    const travel=pump?.098:bolt?.103:clock.travel;
    const angle=bolt?.86*pulse(lift-.042,lift,close,close+.046,s):0;
    drive(travel*amount,angle);
    if(g)return;
    if(pump){
      L.add(local.set(-travel*amount,0,0).applyQuaternion(gun.quaternion));
    }else if(bolt){
      local.fromArray(handle[id]).applyQuaternion(stroke.quaternion).add(stroke.position)
        .applyQuaternion(gun.quaternion).add(gun.position);
      R.lerp(local,pulse(lift-.158,lift-.042,close+.046,close+.15,s));
    }
  }
  let lastFeed, continuing=false;
  return function animate(p,g,material) {
    for (const item of p.tools) if (item) item.visible=false;
    mag.position.set(0,0,0); mag.quaternion.identity();
    const k=g?.kind, shell=k==='shell', reload=k==='reload'||shell;
    const id=p.look?.[2], def=reload && WEAPONS[id], action=def && mechanism(def);
    const wheel=action==='cylinder', hinge=action==='hinge';
    const t=reload?reloadTime(g):g?.t??0, feed=shell && g.cycle ? Math.min(1,t/CYCLE) : t;
    if (!shell || lastFeed?.id!==id) continuing=false;
    else if (g.t<lastFeed.t-.35) continuing=lastFeed.more;
    lastFeed=shell?{id,t:g.t,more:g.more}:null;
    // Keep the action open between rounds. The hand returns for another
    // round without repeatedly snapping the whole weapon back to aim.
    const enter=continuing?1:smooth(0,RELEASE,t);
    let mix=enter*(shell && g.more ? 1 : 1-smooth(reload && g.cycle?CLOSE:.83,1,t));
    if (g) {
      if (reload) {
        // Roll the well toward the left palm. Tip the breech up on doubles.
        gun.rotation.x+=(wheel?-.34:hinge?.24:.81)*mix;
        gun.rotation.y+=(wheel?.39:.24)*mix;
        if(hinge)gun.rotation.z+=.21*mix;
        gun.rotation.z+=mix*(.18-.065*Math.sin(TAU*t));
        gun.position.x-=.098*mix; gun.position.y+=.037*mix;
        // A prone roll points the well forward. Draw the stock back a few
        // centimetres to keep long magazines inside the support arm's reach.
        if (!shell) gun.position.x-=.054*mix*p.prone;
        // Bring the Boar's loading gate forward while rolling the long stock
        // beside the shoulder. Both hands solve from the same moving frame.
        if(k==='shell'&&p.look?.[2]==='shotgun-boar'){
          gun.position.x+=.216*mix;
          gun.position.z+=.055*mix;
        }
      } else if (k==='draw' || k==='sling') {
        const slung=k==='sling';
        mix=pulse(0,.44,.55,1,t);
        gun.rotation.z-=mix*(slung?1.43:1.13)*(1-.66*p.prone);
        gun.position.z+=mix*(slung ? .25 : .18);
        gun.position.x-=mix*(slung ? .24 : .1);
        gun.position.y-=mix*.08;
        if(slung) gun.rotation.y+=.55*mix;
      } else {
        // Sling to the outside hip. Clear the whole workspace between the hands.
        gun.rotation.z+=(-1.42-.23*p.prone-.29*p.crouch-gun.rotation.z)*mix;
        gun.rotation.y*=1-mix; gun.position.z+=mix*.296;
        gun.position.x+=mix*(.035-.11*p.prone); gun.position.y+=mix*.13;
      }
      head.rotation.z-=.23*mix;
    }
    for (const a of arms) a.goal.copy(a.grip).applyQuaternion(gun.quaternion).add(gun.position);
    right.contact.copy(R);
    firePose(p,g,t);
    left.contact.copy(L);
    if (p.fall>.58) {
      // The lower wrist flops out on the floor, the upper one folds
      // across the jacket. Neither follows the released weapon.
      const loose=smooth(.58,.97,p.fall),s=p.fallSide;
      (s>0?R:L).lerp(point.set(.31,.045,s*.20),loose);
      (s>0?L:R).lerp(point.set(.17,-.09,-s*.032),loose);
      finish(p); return;
    }
    // Plant the support palm in the direction of travel, including lateral
    // and reverse motion. Solve in chest space so breathing and the gun pose
    // do not drag it along. The firing hand stays on the weapon.
    const c=p.crawl;
    if(!g && c?.amount>.001) {
      const body=chest.parent;
      point.set(.67+c.forward,.043+.12*c.lift,-.36+c.side)
        .divide(p.root.scale).sub(body.position).applyQuaternion(inv.copy(body.quaternion).invert())
        .sub(chest.position).applyQuaternion(inv.copy(chest.quaternion).invert());
      L.lerp(point,c.amount*p.prone*(1-p.shoulder));
    }
    if (k==='sling') {
      // Release the fore-end and reach over the shoulder for the back sling.
      L.lerp(point.set(-.16,.19,-.26),pulse(.18,.43,.56,.83,t));
      finish(p); return;
    }
    if (!g || mix<=0 || k==='draw') { finish(p); return; }
    const reach=(hand,x,y,z,w=mix)=>hand.lerp(tmp.set(x,y,z),w);
    const hold=(hand,name,tilt=0,roll=0,scale=1)=>{
      const i=hand===R?0:1;
      let m=p.tools[i];
      if (!m) {
        m=p.tools[i]=new THREE.Mesh(prop(name),material);
        m.castShadow=m.receiveShadow=true;
        chest.add(m); m.renderOrder=2;
      }
      m.geometry=prop(name); m.material=material; m.name=name;
      m.rotation.set(roll,0,tilt); m.scale.setScalar(scale*mix); m.visible=true;
    };
    const wave=Math.sin(TAU*p.age*1.4);
    if (reload) {
      const pistol=def?.sidearm, boar=id==='shotgun-boar';
      const pivot=p.mounts?.pivot;
      const pouch=offset.set(.204+.09*p.prone,-.047+.25*p.prone,-.253);
      const onGun=v=>v.applyQuaternion(gun.quaternion).add(gun.position);
      if (shell) {
        const open=enter*(g.more?1:1-smooth(.79,CLOSE,t));
        const index=smooth(FEED,.93,feed);
        if(pivot){
          // Rotate about the model's actual hinge or cylinder centre. Both
          // actions reuse the otherwise empty magazine slot on the skin.
          anchor.fromArray(pivot);
          if(wheel)mag.rotation.x=TAU/def.magSize*index*open;
          else mag.rotation.z=-.56*open;
          mag.position.copy(anchor).sub(local.copy(anchor).applyQuaternion(mag.quaternion));
          if(wheel)mag.position.z-=.076*open;
          point.copy(anchor).applyQuaternion(mag.quaternion).add(mag.position);
          point.x-=.019;point.y+=wheel?.002:.039;point.z-=.019;
        }else if(action==='lever')point.set(.465,-.044,.077);
        else point.set(boar?.427:.5,boar?-.063:-.115,.05);
        onGun(point);
        // Guide the nose in first, then press the base flush with the thumb.
        axis.set(hinge?-.066:-.043,hinge?.044:wheel?0:-.046,-.016)
          .multiplyScalar(1-smooth(.42,FEED,feed)).applyQuaternion(gun.quaternion);
        other.copy(pouch).lerp(point.add(axis),smooth(.12,.42,feed));
        if(g.more)other.lerp(pouch,smooth(.8,1,feed));
        if(feed>=.1 && feed<FEED){
          const propName=wheel||action==='lever'?'round':g.pair?'pair':def?.calibre==='20g'?'hull20':'shell';
          hold(L,propName,hinge?-.26:.18,wheel?-.4:0,1-.6*smooth(.57,FEED,feed));
          p.tools[1].quaternion.premultiply(gun.quaternion);
        }
      }else{
        const grip=p.mounts?.magGrip;
        if(grip)anchor.fromArray(grip);
        else anchor.set(pistol?.33:.5,pistol?-.135:-.115,.05);
        onGun(point.copy(anchor));
        // Clear the receiver along the insertion axis before swinging the
        // magazine to the rig. Take a wider arc back on the fresh magazine.
        const out=pulse(RELEASE,.28,.545,SEAT,t), tuck=pulse(.28,.414,.46,.545,t);
        axis.set(0,-Math.max(.128,-anchor.y+.064)*out,0).applyQuaternion(gun.quaternion);
        other.copy(point).add(axis).lerp(pouch,tuck);
        other.z-=.074*pulse(.46,.51,.51,.545,t);
        mag.rotation.z=-.54*tuck;
        mag.position.subVectors(other,point).applyQuaternion(inv.copy(gun.quaternion).invert())
          .add(anchor).sub(local.copy(anchor).applyQuaternion(mag.quaternion));
        if(p.look?.[11]==='out' && t>.415 && t<SEAT) {
          hold(L,'mag',-.54*tuck,0,pistol?.64:1);
          p.tools[1].quaternion.premultiply(gun.quaternion);
        }
      }
      if(g.cycle && !wheel && !hinge){
        const cycle=pulse(.68,PULL,CLOSE,.956,t);
        const pull=pulse(PULL,.837,.844,CLOSE,t);
        const pump=action==='pump', bolt=action==='bolt';
        if(action==='lever'){
          if(stroke && !p.cycling)openLever(p,pull);
          other.lerp(L,smooth(SEAT,.762,t));
        }else{
          if(stroke && !p.cycling){
            const travel=pump?.098:bolt?.103:firingCycle(id)?.travel||.06;
            drive(travel*pull,bolt?.86*pulse(.749,PULL,.847,CLOSE,t):0);
          }
          const x=pump?.627:pistol?.361:bolt?.442:.454;
          local.set(x-(pump?.146:pistol?.075:.109)*pull,pump?-.047:.027,bolt?.089:.026);
          if (bolt) {
            // The support hand braces the fore-end as the firing hand lifts
            // the bolt, draws back and returns to the trigger.
            other.lerp(L,smooth(SEAT,.762,t));
            local.y+=.045*pulse(.747,PULL,.852,CLOSE,t);
            R.lerp(onGun(local),cycle);
          } else other.lerp(onGun(local),cycle);
        }
      }
      L.lerp(other,mix);
    } else if (k==='eat'||k==='drink'||k==='pills') {
      const drink=k!=='eat', sip=drink ? pulse(.13,.36,.7,.88,t)
        : pulse(.13,.29,.35,.49,t)+pulse(.52,.66,.73,.9,t);
      const tilt=drink ? 1.69*sip : .43*sip;
      head.rotation.z+=sip*(drink?.55:.19)+wave*sip*.028;
      reach(R,.35-.054*sip,.12+sip*(drink?.36:.302),.109-.094*sip);
      reach(L,.285,.082+.084*(1-sip),-.114);
      hold(R,k,tilt);
    } else if (k==='pack'||k==='unload'||k==='exchange') {
      const push=k==='exchange' ? pulse(.12,.39,.52,.85,t) : (1-Math.cos(TAU*g.beat))*.5;
      reach(L,.356,.107-.024*push,-.064);
      reach(R,.235+.121*push,.033+.19*push+.084*Math.sin(push*Math.PI),.204-.225*push);
      hold(L,'mag',-.12);
      if (k==='exchange') hold(R,'mag',.18);
      else if ((k==='pack') === (g.beat<.5)) hold(R,'round');
    } else if (k==='throw') {
      const swing=smooth(.08,.63,t);
      reach(R,-.089+.68*swing,.424+.27*Math.sin(Math.PI*swing)-.29*swing,.334-.247*swing);
      reach(L,.366-.24*swing,.112,-.36);
    } else if (k==='drone') {
      reach(R,.25+t*.3,.22+t*.29,.1); reach(L,.25+t*.3,.22+t*.29,-.1);
      if (t<.62) hold(R,'drone');
    } else if (['search','sort','take','drop'].includes(k)) {
      const search=k==='search', h=search ? .5+wave*.5 : smooth(.21,.78,k==='drop'?1-t:t);
      reach(R,.49-.29*h,-.18+.27*h,.126+.073*wave);
      reach(L,.42+.1*h,-.078-.144*h,-.17+.062*wave);
      if ((k==='take' || k==='drop') && h>.06) hold(R,k,-.4);
    } else {
      const revive=k==='defib'||k==='revive';
      const part=g.part || 'leftUpperArm', side=part.startsWith('right') ? 1 : -1;
      const active=side===1 ? L : R, brace=side===1 ? R : L;
      const twist=t*TAU*(k==='stitch'?8:3);
      const jab=pulse(.26,.37,.63,.8,t);
      if (revive || g.other) {
        const y=revive || legPart(part) ? -.18 : /head|neck/.test(part) ? .435 : .187;
        point.set(.49,y,side*.092);
        reach(brace,.469,y-.02,-side*.115);
        if (k==='defib') hold(brace,k);
      } else if (legPart(part)) {
        legTarget(part,side);
        brace.lerp(tmp.copy(point).add(offset.set(-.044,.058,side*.084)),mix);
      } else if (/Shoulder|Arm|Hand|Forearm/.test(part)) {
        reach(brace,.32,.179,-side*.038);
        const arm=brace===R?right:left;
        arm.solve();
        if (part.endsWith('Hand')) point.copy(brace);
        else if (part.endsWith('Forearm')) point.lerpVectors(arm.elbow,brace,.58);
        else point.lerpVectors(tmp.set(0,.325,.196*side),arm.elbow,part.endsWith('Shoulder')?.11:.58);
        point.x+=.091; point.y+=.047;
      } else {
        const y={head:.536,neck:.388,thorax:.23,stomach:.021}[part] ?? .21;
        point.set(y>.32?.154:.237,y,0);
        reach(brace,point.x+.031,y-.091,-.113);
      }
      let tilt=0;
      switch(k) {
        case 'wrap': point.y+=.067*Math.sin(twist); point.z+=.069*Math.cos(twist); tilt=twist; break;
        case 'tighten': point.z-=side*.136*pulse(.36,.61,.67,.8,t); tilt=-.47*jab; break;
        case 'splint': point.y+=.105*Math.cos(t*TAU); tilt=-.28; break;
        case 'stitch': point.y+=.073*Math.abs(Math.sin(twist)); point.z+=.03*Math.cos(twist); tilt=.33; break;
        case 'stim': case 'revive': point.y+=.22-.133*jab; tilt=-.36; break;
        case 'defib': point.y+=.125*(1-jab); break;
        default: point.x+=.04*(1+Math.cos(twist)); tilt=.13*wave;
      }
      active.lerp(point,mix); hold(active,k,tilt);
    }
    // While prone the chest faces the ground. Bring the work forward
    // past the elbows instead of sending the wrists through the floor.
    if (p.prone && !reload) {
      const w=p.prone*mix;
      for (const hand of [R,L]) {
        hand.x+=(Math.min(.154,hand.x)-hand.x)*w;
        if (!legPart(g.part)) hand.y+=w*(ground(k) ? .79 : .167);
      }
    }
    finish(p);
    for (let i=0;i<2;i++) if (p.tools[i]?.visible) p.tools[i].position.copy(arms[i].goal);
    if (shell && p.tools[1]?.visible) {
      // The palm sits in front of the wrist. Expose the rim between the
      // fingertips rather than burying the cartridge inside the glove.
      const m=p.tools[1];
      m.position.add(tmp.set(wheel?.034:.042,.019,-.018).applyQuaternion(m.quaternion));
    }
  };
}
