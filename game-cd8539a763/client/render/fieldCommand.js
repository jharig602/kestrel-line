import {districtHead,districtDress} from './districtCommand.js';
// The raid identifies these actors by name, independent of the equipment
// available as loot. All pieces ride on the ordinary skinned body.
import {tailor} from './operatorClothing.js';
const brass='#b59862',black='#282929',leather='#51392a',wax='#445734';
const profiles=new Map([
  ['concierge',{trim:['#412127','#c7a769'],cut:'long'}],
  ['reed',{trim:['#174741','#95ac98'],cut:'anorak'}],
  ['flint',{trim:['#602c26','#baa37b'],cut:'puffer'}],
  ['assay',{trim:['#474036','#dbce9a'],cut:'overalls'}],
  ['echo',{trim:['#2b3d4b','#86bec8'],cut:'parka'}],
  ['registrar',{trim:['#1c1d28','#ab9360'],cut:'long'}],
  ['forester',{trim:['#3b482d','#a89861'],cut:'long'}],
  ['warden',{trim:['#453429','#d69c49'],cut:'parka'}],
  ['provost',{trim:['#26313f','#c3b27e'],cut:'long'}],
  ['floorwalker',{trim:['#352333','#dcb467'],cut:'long'}],
  ['motorman',{trim:['#26333a','#c19a4c'],cut:'overalls'}],
  ['switcher',{trim:['#303638','#e4debd'],cut:'long'}]
]);
export const commandDress=id=>profiles.get(id);
const pair=[-1,1];
function rainHat(b,kit){
  const {ring,fabric,panel}=kit;
  // The brim rolls up at the sides and dips over the brow. Follow its
  // edge back along the underside, with a bound welt around the fold.
  const brim=(r,y)=>ring(y,-.01,0,r,.862*r,0,0,32).map(([x,h,z])=>
    [x,h+.023*(z/.17)**2-.016*(x/.19)**3,z]);
  const rows=[[.092,1.622],[.14,1.621],[.187,1.61],[.193,1.612],
    [.193,1.618],[.189,1.621],[.142,1.632],[.117,1.636]].map(([r,y])=>brim(r,y));
  fabric(rows.slice(0,3),'#423e2b');
  fabric(rows.slice(2,6),leather);
  fabric(rows.slice(5),'#80734e');
  const crown=[[1.618,.116],[1.64,.12],[1.67,.114],[1.704,.108],[1.733,.102],
    [1.745,.084],[1.746,.07],[1.736,.056],[1.731,.022],[1.732,.0008]].map(([y,r],i)=>
    ring(y,-.007,0,r,r*.87,.001,i*.45,32).map(([x,h,z])=>{
      const fold=i<3?0:Math.min(1,(i-2)*.4);
      return [x-fold*.017*Math.exp(-((x-.08)**2+(Math.abs(z)-.044)**2)/.00047),h-fold*.012*Math.exp(-z*z/.00049),z];
    }));
  fabric(crown,'#80734e');
  fabric([ring(1.633,-.007,0,.124,.108),ring(1.659,-.007,0,.121,.106)],leather);
  panel(crown.slice(2,5),2.26,2.35,.003,'#685d3e');
  b.box(.118,1.65,0,.009,.031,.032,brass);
  b.box(.124,1.651,0,.005,.024,.024,wax);
  b.bar([.128,1.643,0],[.128,1.661,0],.005,brass);
  for(const side of pair){
    b.bar([.129,1.65,side*.008],[.129,1.658,0],.004,brass);
    for(const x of [-.035,.001])b.bar([x,1.684,side*.084],[x,1.684,side*.101],.009,leather);
  }
}
function lamp(b){
  // An unlit inspection lamp on a yoke. The lens sits behind the guard.
  const tube=(x,end,y,t,c)=>b.bar([x,y,0],[end,y,0],t,c);
  b.box(.118,1.678,0,.043,.065,.075,black);
  b.box(.13,1.689,0,.041,.061,.061,'#735438');
  tube(.132,.17,1.688,.079,'#94724b');
  tube(.161,.177,1.688,.085,black);
  tube(.177,.18,1.688,.069,brass);
  tube(.18,.182,1.688,.058,'#92adb0');
  for(const dy of [-.016,0,.016]){
    const w=dy?.03:.036;
    b.bar([.186,1.688+dy,-w],[.186,1.688+dy,w],.005,black);
  }
  for(const s of pair){
    b.bar([.12,1.652,s*.043],[.148,1.686,s*.043],.014,black);
    b.bar([.146,1.686,s*.035],[.146,1.686,s*.054],.018,brass);
  }
}
export function commandHead(b,{leader,helm,coat,ear}){
  const saved=b.bone;b.bone=2;
  districtHead(b,leader,helm,coat,ear);
  if(leader==='forester'&&!helm)rainHat(b,tailor(b,()=>[2]));
  if(leader==='warden'&&helm==='helm-breaker')lamp(b);
  b.bone=saved;
}
export function commandCoat(b,{leader,coat}){
  const saved=b.bone;
  const torso=tailor(b,()=>[1]),hips=tailor(b,()=>[0]);
  districtDress(b,leader,coat,torso,hips);
  b.bone=1;
  const profile=(kit,rows)=>rows.map(([y,x,z],i)=>kit.ring(y,-.005,0,x,z,.002,i*.37,28));
  if(leader==='forester'){
    // Waxed storm cape. Its outer edges curve down over the sleeve heads.
    const rows=profile(torso,[[1.303,.119,.256],[1.303,.135,.27],[1.315,.141,.27],
      [1.352,.142,.252],[1.38,.133,.224],[1.405,.122,.196],[1.428,.112,.144],
      [1.451,.101,.104],[1.448,.076,.08]]).map((r,i)=>r.map(([x,y,z])=>
        [x,y+(.044*Math.cos(z*10)+.004*Math.sin(62*z))*Math.max(0,1-i/6),z]));
    torso.fabric(rows.slice(0,3),leather);
    torso.fabric(rows.slice(2),wax);
    for(const sign of pair){
      const c=1.25*sign;
      torso.panel(rows.slice(2,7),c-.05,c+.05,.005,'#74754c');
      b.bar([.105,1.393,.03*sign],[.129,1.398,.03*sign],.019,brass);
    }
    b.bar([.133,1.397,-.032],[.133,1.397,.032],.013,leather);
  }else if(leader==='warden'){
    const collar=profile(torso,[[1.32,.128,.229],[1.36,.14,.241],[1.397,.132,.217],
      [1.419,.128,.164],[1.424,.124,.142],[1.437,.12,.136],[1.443,.111,.124],[1.419,.078,.081]]);
    torso.fabric(collar.slice(0,3),coat);
    torso.fabric(collar.slice(2,4),'#956739');
    torso.fabric(collar.slice(3,5),brass,1);
    torso.fabric(collar.slice(4),black);
    b.bone=0;
    const bottle=(h,r)=>hips.ring(h,-.038,.213,r,r,0,0,16);
    const can=[[.705,.004],[.706,.041],[.718,.049],[.842,.049],[.858,.045],[.866,.025],[.89,.022],[.892,.001]];
    hips.fabric(can.map(a=>bottle(...a)),'#bc823f',1);
    for(const y of [.726,.796,.842])hips.fabric([bottle(y,.048),bottle(y+.002,.054),bottle(y+.013,.054),bottle(y+.016,.046)],black);
    b.box(-.038,.857,.179,.054,.15,.036,leather);
    b.bar([-.038,.893,.212],[-.038,.916,.212],.033,black);
    b.bar([-.072,.91,.213],[0,.91,.213],.017,brass);
  }else if(leader==='floorwalker'){
    // A draped measuring tape, brass pea whistle, and the split tails.
    for(const sign of pair){
      const z=sign*.128;
      b.bar([.042,1.41,z],[.184,1.23,z],.027,'#e0bb70');
      b.box(.186,1.087,z,.013,.167,.027,'#e0bb70');
      for(let i=0;i<7;i++)b.box(.194,1.13+.018*i,z,.005,.004,.013,black);
      b.bar([.117,1.365,z],[.201,1.26,0],.006,brass);
    }
    b.box(.204,1.236,0,.041,.037,.059,brass);
    b.bar([.219,1.25,0],[.24,1.265,0],.016,brass);
    b.bone=0;
    for(const s of pair)b.box(-.157,.54,s*.094,.062,.388,.157,coat,s*.093);
  }else if(leader==='switcher'){
    for(const sign of pair){
      const z=sign*.171;
      b.box(0,1.404,z,.078,.027,.104,'#2d3436');
      b.box(.001,1.42,z,.054,.008,.099,'#6e4f34');
      b.bar([0,1.42,z*.86],[0,1.43,z*.86],.022,brass);
    }
    b.bone=0;
    // A railway watch parked in a leather keeper.
    b.box(.123,.821,-.139,.041,.114,.085,leather);
    b.bar([.13,.846,-.139],[.151,.846,-.139],.074,brass);
    b.bar([.151,.846,-.139],[.155,.846,-.139],.06,'#e0d6b9');
    b.bar([.158,.846,-.139],[.158,.862,-.122],.003,black);
    b.bar([.158,.846,-.139],[.158,.833,-.143],.004,black);
    for(let i=0;i<9;i++){
      const point=t=>[.149,.888+.048*t-.045*Math.sin(Math.PI*t),-.139+.115*t];
      b.bar(point(i/9),point((i+1)/9),i%2?.005:.007,brass);
    }
  }
  b.bone=saved;
}
