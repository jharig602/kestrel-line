// Artwork in the same local illustration coordinates as fieldModels.
// IDs only. The gameplay package owns the network order and item definitions.
import {workshop} from './fieldArms.js';
import {mill} from './surveyFittings.js';

export const districtProfiles={
 'carbine-nightmail':[363,0x384147,0x68747b,66,'rail'],
 'smg-lowtide':[326,0x345f57,0x527e76,79,'wire'],
 'shotgun-highwater':[522,0x553124,0x475156,0,'pump'],
 'rifle-oldgrowth':[534,0x593522,0x46513b,36,'hunter'],
 'rifle-foolsgold':[418,0x4f3931,0xb0b4ad,38,'rail'],
 'carbine-callsign':[415,0x484c4b,0x747c7b,52,'rail'],
 'smg-roomservice':[271,0x792d24,0x324453,60,'compact'],
 'rifle-lockdown':[486,0x324759,0x48607a,61,'rail'],
 'carbine-tern':[444,0xafb3ae,0x333d45,65,'rail'],
 'pistol-hornet':[192,0x433d32,0x536067,77,'pistol'],
 'carbine-moth':[398,0x896e50,0x70604f,49,'rail'],
 'rifle-saddler':[508,0x97552d,0x364450,0,'hunter'],
 'rifle-boulder':[584,0x696d68,0x555e62,76,'rail']
};
const ink=0x131a20, tyre=0x23282b, iron=0x404749, steel=0x818c8f, edge=0xbcc1ba;
const red=0xaa3929, gold=0xc19c54;
const root=k=>k==='pistol'?0:k==='wire'||k==='compact'?79:k==='hunter'||k==='pump'?162:133;
function moving(t,start,lever=false){
  for(let i=start;i<t.faces.length;i++){
    if(lever)t.faces[i].lever=true;
    else t.faces[i].stroke=true;
  }
}
function strap(t,path,w,d,c,z=0,mat='satin'){
  for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],[a,b]=path[j];
    const h=w/(2*Math.hypot(a-x,b-y)),u=(y-b)*h,v=(a-x)*h;
    t.panel([[x+u,y+v],[a+u,b+v],[a-u,b-v],[x-u,y-v]],d,c,z,false,mat);
  }
}
function ring(t,x,y,r,z,d,c){
  const n=t.studio?24:10;
  strap(t,Array.from({length:n+1},(_,j)=>[x+r*Math.cos(j*2*Math.PI/n),y+r*Math.sin(j*2*Math.PI/n)]),2.3,d,c,z);
}
// The baseplate, enamel and windows must leave with the box.
export function districtMag(t,id,mag){
  const [,stock,metal,depth,kind]=districtProfiles[id];
  if(!depth)return;
  const {box,panel,stud}=t,small=kind==='pistol',heavy=id==='rifle-boulder',signal=id==='carbine-nightmail';
  const x=small?29:root(kind)+81,w=small?22:kind==='compact'||kind==='wire'?26:heavy?51:38;
  const bottom=-(depth+25)-(mag?.id?.startsWith('long-')?16:mag?.id?.startsWith('reserve-')?27:0);
  const z=small?8:heavy?20:11;
  const shift=small?-18:w<30?-6:heavy?0:depth>55?10:1;
  const paint=signal?red:id==='smg-roomservice'?gold:stock;
  box(x-w/2,-33,w,17,18,ink);
  if(mag?.drum){
    const y=-70,r=34,n=t.studio?32:16;
    box(x-12,y,24,-24-y,20,tyre);
    // Match the rolled shell used by the bench, ground and magazine icon.
    for(const [inset,span,c] of [[0,34,ink],[1.3,35,steel],[2.6,36,metal],[5,37,ink],[6,38,tyre],[18,39,iron]]){
      panel(Array.from({length:n},(_,j)=>[x+(r-inset)*Math.cos(2*Math.PI*j/n),
        y+(r-inset)*Math.sin(2*Math.PI*j/n)]),span,c,0,false,'rolled');
    }
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      stud(x+22*Math.cos(a),y+22*Math.sin(a),19.5,1.65,steel);
    }
    stud(x,y,20,10,ink);stud(x,y,21,7,paint);stud(x,y,21.6,3,steel);
    box(x-3,y-28,6,12,39.3,paint);
    return;
  }
  const at=(u,v)=>[x+w*u+v*shift,-21+(bottom+21)*v];
  const strip=(l,r,b,h,d,c)=>panel([at(l,b),at(r,b),at(r,h),at(l,h)],2*z+d,c);
  strip(-.5,.5,0,1,0,heavy?stock:tyre);
  if(heavy){
    box(x-w/2-9,bottom-1,w+10,63,41,stock);
    for(let i=0;i<3;i++)box(x-w/2-3+i*17,bottom+5,9,50,42,iron);
    box(x-w/2-10,bottom+58,w+12,6,44,ink);
    box(x-w/2-10,bottom-3,w+12,6,44,iron);
    box(x-10,bottom+53,14,12,45,steel);
    box(x-8,bottom+54,10,6,46,tyre);
    for(const u of [-30,21]){
      box(x+u,bottom+3,4,54,44,tyre);
      for(const v of [7,54])stud(x+u+2,bottom+v,22.6,1.8,steel);
    }
    if(t.studio)for(let j=0;j<5;j++)box(x-23+j*8,bottom+6,4,1.5,44,edge);
  }else{
    for(const u of [-.36,.2]){
      strip(u,u+.16,.13,.9,.6,ink);
      strip(u+.02,u+.1,.16,.88,1,metal);
    }
    for(let j=0;j<4;j++){
      const [a,b]=at(.01,.28+.12*j);
      if(t.studio)stud(a,b,z+.49,1.96,steel);
      stud(a,b,z+.67,1.48,j===0?gold:ink);
    }
    if(id==='carbine-tern'||id==='carbine-callsign'||id==='rifle-lockdown'){
      for(let i=0;i<4;i++){
        const v=.25+i*.135;
        for(const u of [-.46,.12])strip(u,u+.34,v,v+.049,1.42,metal);
      }
    }
    if(id==='smg-roomservice'||id==='pistol-hornet')strip(-.12,.12,.71,.83,1.25,gold);
    strip(-.51,.51,signal?.59:.81,.91,1.7,paint);
    if(signal)for(const u of [-.46,-.29,.1,.41])strip(u,u+.04,.59,.67+u*.09,2.1,steel);
    strip(-.55,.55,.91,1,2.8,ink);
    strip(-.5,.5,.94,.97,3.4,iron);
  }
}
function hornet(t,{loft,pin,trigger,stamp}){
  const {box,panel,attach}=t,body=0x536067,honey=0xc4933c,grip=0x5d4c32;
  const fine=t.studio&&!t.floor;
  mill(t).turn([[64,5],[176,5,iron],[182,6.7,steel],[187,6.7,tyre],[188,6.1,honey],
    [191,6.1,iron],[192,5.7,steel],[192,3.9,ink],[187,3.9,ink]]);
  loft([[3,0,-11,8],[20,0,-20,13],[72,0,-20,12],[82,0,-14,12],[167,0,-14,10]],tyre,'polymer');
  panel([[10,-13],[52,-14],[39,-68],[4,-68]],25,iron);
  panel([[15,-23],[46,-23],[36,-63],[8,-63]],26,grip,0,false,'check');
  panel([[4,-62],[39,-65],[40,-71],[3,-69]],27,tyre);
  panel([[6,-65],[38,-67],[38,-69],[6,-67]],27.6,honey);
  for(const y of [-29,-55])pin(y===-29?29:22,y,13.5,3,steel);
  strap(t,[[44,-40],[70,-40],[78,-36],[82,-14]],4,10,tyre);
  trigger(62,-19);
  panel([[7,-6],[70,-6],[66,-12],[24,-14],[9,-12]],26.7,body);
  pin(19,-10,14,3.9,iron);pin(57,-11,14,2.8,tyre);
  box(28,-12,19,5,28,ink);box(29,-10,14,2.2,28.7,honey);
  box(92,-15,69,4,22,iron);
  for(let j=0;j<6;j++)box(121+7*j,-16,4,3,23,tyre);
  if(!attach('grip')){
    panel([[94,-12],[119,-12],[121,-47],[104,-50]],19,tyre);
    panel([[99,-19],[116,-19],[119,-45],[106,-46]],20,grip,0,false,'check');
    for(let i=0;i<4;i++)box(101+i,-23-6*i,16,2,20.6,iron);
    box(102,-50,20,4,22,ink);pin(108,-17,11,2.4,honey);
  }
  // Leave the core fixed and visible through the ventilated slide.
  const start=t.faces.length;
  loft([[2,8,-4,9],[9,14,-5,12],[59,14,-5,12],[68,12,-5,12],[111,13,-5,12],[118,11,-5,11]],body,'satin',.34);
  loft([[114,14,6,11],[120,14,7,12],[169,14,7,12],[183,10,6,10]],body);
  loft([[113,0,-5,11],[166,0,-5,12],[183,0,-5,10]],iron);
  for(const side of [-1,1]){
    for(let i=0;i<=5;i++){
      const u=115+i*11;
      panel([[u,-1],[u+5,-1],[u+8,9],[u+3,9]],3.5,body,side*10);
    }
    box(177,-3,5,11,3,steel,side*9.7);
    box(75,3,34,5,2,iron,side*11.6);
  }
  for(let i=0;i<7;i++)strap(t,[[12+i*4,-3],[16+i*4,11]],2,24.6,ink);
  panel([[59,0],[63,11],[96,11],[101,1]],2.4,ink,11.7);
  box(65,2,29,8,2.5,steel,12.1);box(66,8,25,1.5,2.5,edge,12.5);
  if(!attach('optic')){
    box(11,13,16,4,15,tyre);
    for(const z of [-5,5])box(14,16,9,4,4,ink,z);
  }
  box(167,12,8,5,6,ink);box(168,16,5,3,4,honey);
  box(35,13,71,1.6,7,tyre);
  for(let j=0;j<5;j++)box(120+j*10.1,13,5,1.6,14,ink);
  stamp('HORNET',42,-2.7,12.55,3.42);
  moving(t,start);
  if(fine){
    for(let i=0;i<6;i++)box(16-i,-36-2.7*i,20,1,26.6,tyre);
    for(let i=0;i<5;i++)box(29+i*3,-11,.64,3.1,29,tyre);
  }
}
export function districtGun(t,id){
  const w=workshop(t.floor?{...t,sides:8,studio:false}:t);
  if(id==='pistol-hornet')return hornet(t,w);
  const [end,stock,metal,depth,kind]=districtProfiles[id];
  const {loft,pin,stamp,trigger}=w,{box,panel,tube,attach,stud}=t;
  const x=root(kind),nose=x+122,key=id.split('-')[1],small=x===79;
  const pump=kind==='pump',timber=x===162,heavy=key==='boulder',lever=key==='saddler';
  const service=key==='roomservice',mail=key==='nightmail',seaGun=key==='lowtide';
  const inlay=key==='foolsgold',old=key==='oldgrowth',radio=key==='callsign';
  const lock=key==='lockdown',tern=key==='tern',moth=key==='moth';
  const quiet=old||seaGun||moth,fine=t.studio&&!t.floor;
  const trim=inlay||service?gold:mail?red:lock?steel:stock;
  if(!attach('stock')){
    if(timber){
      loft([[3,-5,-59,10],[15,-3,-57,14],[86,1,-40,13],[132,-12,-33,10],[161,-6,-35,12],[x+39,-10,-25,13]],stock,'wood',.56);
      loft([[0,-6,-58,10],[6,-3,-60,12],[10,-4,-57,12]],tyre,'rubber');
      if(old)for(let i=0;i<5;i++){
        const pts=Array.from({length:10},(_,j)=>[14+10*j,-24+(i-2)*5+Math.sin(j*.95+i*.5)*3]);
        strap(t,pts,.95,27.8,0x392319);
      }
      if(pump)for(let i=0;i<3;i++)strap(t,[[24,-38+i*5],[43,-33+i*5],[61,-37+i*5],[83,-31+i*5]],2,27.8,i===1?0x976043:0x301b17);
      if(lever)panel([[12,-7],[80,-4],[94,-10],[15,-15]],28.4,0x673922,0,true);
    }else if(service){
      // Short lacquered heel with a brass hinge and a blued folding arm.
      loft([[0,0,-42,9],[7,2,-43,10],[16,-1,-34,9],[20,-5,-21,7]],stock,'wood');
      strap(t,[[10,-14],[57,-5],[82,-7]],9,13,metal);
      strap(t,[[13,-32],[48,-12]],5,9,iron);
      box(68,-17,14,17,18,tyre);pin(74,-9,10,4.7,gold);
      box(4,-40,3,37,21,gold);
    }else if(mail){
      loft([[0,1,-42,10],[7,4,-46,12],[15,3,-39,10]],tyre,'rubber');
      tube(6,-9,x-5,7,iron);
      loft([[7,2,-18,11],[16,6,-20,12],[69,6,-17,12],[78,0,-13,10]],stock,'polymer');
      strap(t,[[11,-39],[71,-17],[124,-8]],7,13,steel);
      box(102,-14,32,11,18,tyre);pin(112,-9,10,3,red);
      for(let j=0;j<4;j++)box(23+j*9,-12,6,7,25,iron);
    }else if(inlay||moth){
      tube(22,-5,x-16,8,iron);
      strap(t,[[8,-45],[53,-43],[95,-17],[128,-9]],9,15,stock);
      loft([[3,4,-49,11],[11,6,-51,13],[21,0,-38,11]],tyre,'rubber');
      loft([[8,2,-18,11],[27,8,-16,13],[76,8,-16,13],[94,0,-14,10]],stock,inlay?'wood':'polymer');
      strap(t,[[16,-10],[33,-6],[81,-6]],2.4,27,inlay?gold:iron);
      if(moth)for(const a of [26,35,44,53])box(a,-17,5,26,27,0x514333);
      if(inlay)pin(33,-42,9,4,gold);
    }else if(small){
      for(const y of [-5,-13])tube(9,y,x-3,3.4,steel);
      strap(t,[[7,-2],[4,-37],[12,-43],[x-4,-13]],6,15,stock);
      box(0,-44,7,45,20,tyre);
      box(x-18,-19,21,21,18,iron);
      if(seaGun){
        strap(t,[[12,-32],[30,-45],[53,-47],[93,-11]],4,4,0x9a835d,-11,'cloth');
        ring(t,14,-31,5,-11,3,steel);
      }
    }else{
      tube(34,-6,x-25,8.5,iron);
      const l=lock||heavy?117:86;
      loft([[4,2,-47,10],[16,6,-49,13],[l-24,9,heavy?-33:-21,13],[l,3,-14,10]],stock,'polymer',.4);
      panel([[9,-46],[17,-25],[l,-11],[l,-17],[30,-50]],21,stock);
      loft([[0,1,-47,11],[5,4,-51,13],[9,4,-48,12]],tyre,'rubber');
      panel([[18,-3],[l-18,0],[l-11,-9],[21,-14]],27,tern?iron:tyre,0,false,'check');
      if(lock){
        for(const a of [14,94]){box(a,-35,9,38,28,iron);pin(a+4,0,14.6,3,steel);pin(a+4,-27,14.6,3,steel);}
        box(0,-48,10,46,27,iron);
      }
      if(heavy){
        loft([[12,2,-5,12],[22,15,0,14],[68,15,1,14],[88,6,-5,11]],tyre,'rubber');
        strap(t,[[9,-38],[53,-37],[68,-20]],6,26,iron);
      }
      if(!heavy&&!lock)for(let j=0;j<4;j++)box(91+j*7,-9,3,3,18,ink);
      pin(19,-36,12,4);pin(l-23,-8,14,2.4);
      if(radio)for(const a of [27,35])box(a,-18,6,26,28,0x545444);
    }
  }
  if(!timber){
    panel([[x+2,-14],[x+34,-16],[x+20,-69],[x-13,-66]],23,tyre);
    panel([[x+4,-24],[x+28,-24],[x+17,-63],[x-7,-61]],24,stock,0,service,service?'wood':'check');
    for(const a of [0,1])pin(x+13-7*a,-30-27*a,12.6,2.8,trim);
    panel([[x-12,-61],[x+20,-64],[x+21,-70],[x-14,-67]],25,ink);
    panel([[x-10,-64],[x+19,-67],[x+18,-69],[x-11,-66]],25.6,trim);
    if(fine)for(let i=0;i<5;i++)box(x+3-i,-36-4*i,13,1,25,service?0x4d241d:iron);
  }
  // Dress the two sides separately. The long recessed channel faces
  // the camera on reverse inspection, the polished door on the other.
  const tall=heavy?6:lock?4:small?-2:0;
  const top=12+tall;
  const tone=inlay||service?gold:seaGun?0x84aa96:old?0x99a27b:mail?red:tern?stock:steel;
  const lower=timber?0x323a40:tern?stock:lock?0x293d53:seaGun?0x28483e:0x30383d;
  const label={nightmail:'NIGHTMAIL',lowtide:'LOWTIDE',highwater:'HIGHWATER',oldgrowth:'OLDGROWTH',
    foolsgold:'ASSAY',callsign:'ECHO',roomservice:'333',lockdown:'LOCKDOWN',tern:'TERN',moth:'MOTH',saddler:'SADDLER',boulder:'BOULDER'};
  loft([[x-5,3,-11,8],[x+2,top-3,-15,12],[x+9,top,-15,14],[nose-14,top,-15,14],
        [nose-6,top-1,-13,13],[nose+5,7,-12,11]],metal,'satin',lock||heavy?.28:timber?.69:.44);
  panel([[x-1,-9],[nose,-9],[nose-9,-19],[x+50,-22],[x+9,-20]],26.4,lower);
  box(x+4,-11,109,1.45,28.6,ink);
  if(depth){
    const lip=heavy?33:small?27:30;
    panel([[x+54,-14],[x+110,-14],[x+105,-lip],[x+59,-lip+1]],27,lower);
    panel([[x+57,-lip+4],[x+106,-lip+3],[x+107,-lip-1],[x+58,-lip]],28.5,tyre);
    pin(x+63,-19,14.3,2.7,tone);
    box(x+71,-22,24,4,27.6,ink);
    box(x+72,-21,mail?18:10,2.6,28.2,tone);
    if(fine)for(let j=0;j<3;j++)box(x+96+j*2.1,-23,1,6,27.8,steel);
  }else box(x+17,-23,97,9,22,lever?metal:stock,0,timber);
  if(!lever){
    strap(t,[[x+22,timber?-24:-32],[x+30,-39],[x+48,-40],[x+54,-37],[x+62,-20]],3.5,10,iron);
    if(timber)box(x+17,-33,10,14,11,lower);
  }
  trigger(x+43,-19);
  const height=service?6.5:label[key].length>7?5.2:6;
  stamp(label[key],x+10,-5.3,14.18,height,service?gold:ink);
  if(service){
    for(const u of [7,32])pin(x+u,-2,15.2,1.8,gold);
    for(const y of [-7.6,1.9])box(x+7,y,25,1.2,29.7,gold);
    for(let j=0;j<3;j++)box(x+38+j*4,-6,2,9,28.4,tyre);
  }
  for(const u of [11,49,107])pin(x+u,-14,14.6,2.5,steel);
  if(!mail){
    panel([[x+15,-13],[x+20,-11],[x+36,-15],[x+33,-18],[x+18,-18]],28.5,iron);
    pin(x+19,-14.6,14.9,3.3,lower);
    box(x+32,-17.9,5,2.4,29.1,tone);
  }
  const slot=service?32:timber?41:heavy?52:46;
  const a=x+108-slot;
  panel([[a,-5],[a+4,5.6],[x+104,5.6],[x+109,1],[x+106,-6.8],[a+4,-6.8]],3,ink,13.9);
  box(a+3,5.3,slot-9,1,2.8,steel,13.4);
  box(x+56,-4.7,51,7.7,2.4,ink,-13.9);
  box(x+60,-3,43,2.8,2.1,steel,-14.37);
  let first=t.faces.length;
  box(a+7,-4.8,slot-12,8.5,1.7,steel,15.3);
  box(a+8,1.4,slot-15,1.25,1.6,edge,15.6);
  box(x+100,-4.6,3,8,1.8,tone,15.8);
  panel([[x+64,-4],[x+67,2],[x+78,2],[x+75,-4]],6.1,tyre,-16.7);
  if(fine)for(let j=0;j<3;j++)box(x+67+3*j,-3.2,1.4,4.7,1.3,steel,-19.5);
  moving(t,first);
  if(!timber)box(a+4,-9.4,slot-7,1.8,3,iron,14.2);
  if(fine){
    for(const u of [8,113])box(x+u,-7,1.2,13,27.7,iron);
    for(let j=0;j<4;j++)box(x+88+4*j,-8.5,2.5,.7,1.5,edge,-14.1);
  }
  if(mail){
    strap(t,[[x+13,-14],[x+27,-8],[x+49,-8]],4,31,iron);stud(x+14,-14,16,3.2,red);
  }else if(lever){
    first=t.faces.length;
    strap(t,[[x+56,-19],[x+50,-37],[x+37,-43],[x-7,-43],[x-17,-37],[x-15,-31],[x+8,-29],[x+21,-35],[x+26,-20]],4,10,steel);
    moving(t,first,true);pin(x+56,-19,14,3.4,steel);ring(t,x+3,-21,9,15,3,gold);
  }else if(inlay){
    for(const y of [7,-10])box(x+4,y,106,1.8,29.4,gold);
    for(let j=0;j<3;j++)panel([[x+43+j*6,-6],[x+45+j*6,0],[x+47+j*6,-6]],30,gold);
  }else if(lock){
    for(const u of [5,32,59,86]){
      box(x+u,7,25,8,30,stock);
      for(const a of [4,20])pin(x+u+a,10.8,15.2,2,edge);
    }
  }
  if(!attach('optic')){
    box(x+8,10+tall,14,8,13,ink);
    box(x+11,16+tall,6,6,7,steel);
    if(radio||tern){
      strap(t,[[x+23,10],[x+34,tern?26:19],[x+84,tern?26:19],[x+94,10]],5,12,tern?metal:stock);
      if(radio)box(x+32,20,55,3,15,iron);
    }else if(!timber&&!service&&!seaGun&&!inlay)for(let j=0;j<10;j++)box(x+25+8*j,10+tall,5.7,4,20,tyre);
  }
  const front=small?end-19:pump?388:old?372:lever?394:heavy?409:moth?333:radio?361:mail?333:end-65;
  if(heavy&&!attach('optic')){
    strap(t,[[nose-64,13],[nose-49,46],[nose+29,46],[nose+43,8]],6,12,iron);
    tube(nose-47,46,72,6,tyre);
    for(let j=0;j<9;j++)tube(nose-42+7*j,46,3,6.3,iron);
  }
  const {turn}=mill(t);
  // The inner face turns back under the rim so the muzzle stays dark
  // even at an oblique inspection angle. Keep the socket at end - 2.
  const r=quiet?13:heavy||pump?8.7:lever?6.8:5.8;
  const tip=attach('muzzle')?end-1:end;
  const barrel=quiet?metal:iron,band=seaGun?0x729089:moth?0xa58354:old?0x65724a:inlay||service?gold:mail?red:steel;
  const cap=quiet?r+.6:r+2;
  const rim=service?9:quiet?18:lever?12:24;
  const land=tip-rim;
  const muzzle=[[nose-5,r],[land-1,r,barrel],[land,cap,steel],[land+2,cap,tyre],
    [land+2.5,cap+.45,band],[land+4.5,cap+.45,band],[land+5,cap,tyre],
    [tip-2,cap,quiet?iron:metal],[tip,cap-1,steel],[tip,r*.62,ink],[tip-4,r*.62,ink]];
  turn(muzzle);
  if(!quiet&&!service){
    const collar=pump?front+11:lever?front+3:front-2;
    turn([[collar,r],[collar+1,r+2.4,steel],[collar+6,r+2.4,tyre],[collar+8,r,iron]]);
  }
  if(pump||lever){
    tube(nose-6,-15,end-nose-34,6.5,metal);
    turn([[end-49,6.5],[end-47,7.8,steel],[end-35,7.8,tyre],[end-32,5.8,steel]],{y:-15});
    box(end-45,-14,6,13,13,tyre);
    for(const u of [end-46,end-41])tube(u,-15,1.6,8.1,iron);
  }
  if(pump){
    first=t.faces.length;
    loft([[nose+16,-8,-26,9],[nose+24,-5,-33,14],[front,-5,-33,14],[front+7,-8,-25,10]],stock,'wood');
    panel([[nose+21,-10],[front+3,-10],[front-2,-27],[nose+26,-27]],28.3,0x78422e,0,true);
    for(let j=0;j<10;j++)strap(t,[[nose+28+7*j,-25],[nose+31+7*j,-12]],2.6,28.9,0x291e1a);
    for(const u of [nose+21,front-5])box(u,-30,5,22,29.4,iron);
    moving(t,first);
    // Raised rib, short open windows and a brass bead.
    box(nose-4,11,tip-nose-18,2.8,5.6,iron);
    for(let u=nose;u<tip-24;u+=28)box(u,7,9,5,5.6,tyre);
    for(let j=0;j<5;j++)tube(front+14+4*j,0,2,9.3,tyre);
  }else if(seaGun){
    for(const u of [nose+7,nose+16,front-14])tube(u,0,6,14.3,steel);
    loft([[nose-5,-8,-14,10],[nose+6,-7,-23,13],[nose+53,-7,-21,14],[nose+67,-7,-14,8]],0x2b403c,'rubber');
    for(let j=0;j<7;j++){
      const u=nose+23+j*9;
      for(const side of [-1,1])tube(u,1,5.5,2.4,0x16282a,side*11.1);
      if(j<5)box(u-10,-18,5,7,26.7,metal);
    }
    for(let j=0;j<3;j++)tube(nose+87+3*j,0,1.4,13.6,0x31463e);
  }else if(radio){
    loft([[nose-4,9,-14,11],[nose+6,11,-20,14],[front-9,11,-20,14],[front,6,-12,10]],stock,'polymer');
    // Wrap each cable around all four sides, with a break for the clamp.
    for(let j=0;j<8;j++){
      const u=nose+10+10*j;
      const c=j===2?0x746d52:j%2?0x212726:0x303936;
      for(const s of [-1,1])strap(t,[[u,-18],[u+6,10]],4.8,4.1,c,s*13.2,'rubber');
      box(u+3,8,5,4,28,c);box(u-2,-21,5,4,28,c);
    }
    box(nose+6,-19,87,5,30,tyre);
    for(const u of [nose+10,front-14])pin(u,-16.7,15.5,2.1,steel);
    box(nose+9,11,78,2,12,iron);
  }else if(old||lever||service){
    const y=old?5:lever?-5:7;
    loft([[nose-5,y-3,-15,11],[nose+6,y,-22,14],[front-14,y,-21,14],[front,y-5,-14,9]],stock,'wood',.55);
    const binding=service?gold:iron;
    for(const u of [nose+3,front-16]){
      box(u,-21,6,y+21,28.7,binding);
      pin(u+3,-13,14.8,2.2,service?tyre:steel);
    }
    panel([[nose+10,-9],[front-17,-9],[front-21,-16],[nose+15,-16]],28.3,service?0x5f241c:old?0x3e251a:0x713e22,0,false,'check');
    if(lever)tube(front-16,0,6,8.7,iron);
    if(old){
      for(const u of [front+1,front+9,tip-37])tube(u,0,4,13.8,0x2c3926);
      for(let j=0;j<3;j++)tube(front+19+j*4,0,1.5,13.4,0x81805a);
    }
  }else if(moth){
    loft([[nose-3,9,-14,12],[nose+6,15,-22,15],[front-11,15,-20,15],[front,9,-14,12]],stock,'polymer',.46);
    for(let j=0;j<4;j++){
      const u=nose+10+14*j;
      strap(t,[[u,-6],[u+7,8]],6,30.4,tyre);
      strap(t,[[u+1,-5],[u+7,7]],2,30.7,0x504434);
    }
    for(const u of [front-1,front+8,front+17])tube(u,0,5,14.6,tyre);
    box(nose+3,-21,front-nose-9,6,28,iron);
    box(nose+12,-14,52,3,31,0xb49567);
  }else{
    // Split the vented shell into top and bottom rails, leaving open
    // space between the ribs. Each family has a distinct pitch and rake.
    const shade=mail?0x48535e:stock,upper=tern?metal:shade;
    const count=mail?5:inlay?6:lock?10:heavy?9:8;
    const step=(front-nose-14)/count;
    loft([[nose-4,10,4,10],[nose+6,14,4,14],[front-8,14,4,14],[front,9,4,9]],upper,'satin',.46);
    loft([[nose-5,-5,-14,11],[nose+4,-5,-21,14],[front-9,-5,-21,14],[front,-5,-12,10]],shade,inlay?'wood':'polymer');
    for(let j=0;j<=count;j++){
      const u=nose+4+j*step,v=lock?0:mail?-4:tern?5:heavy?(j%2?-4:4):3;
      const width=lock?8:inlay?4.4:5.3;
      panel([[u,-7],[u+width,-7],[u+width+v,6],[u+v,6]],27.4,lock?iron:upper);
    }
    const c=mail?red:tern?stock:inlay?gold:heavy?steel:0x8293a1;
    panel([[nose+4,-7],[front-5,-7],[front-12,-17],[nose+9,-17]],28.5,tyre);
    if(mail||inlay){
      for(const u of [nose+12,front-26])box(u,-14,14,3,29,c);
    }else for(let i=1;i<count;i++)box(nose+5+step*i,-14,5,4,28.9,iron);
    for(const u of [nose+9,front-12])pin(u,-10,15,2.5,c);
    if(heavy||lock||tern)for(let i=0;i<count;i++)box(nose+5+i*step,13,step*.65,2.2,16,tyre);
    if(lock)for(const u of [nose+1,front-9])box(u,-16,7,28,29,0x26394b);
    if(fine)box(nose+8,7,front-nose-21,1,28.2,steel);
  }
  if(!attach('optic')){
    const u=pump?tip-27:quiet?tip-29:Math.min(tip-15,front+4);
    const y=pump?13:r-1,h=pump?17:small?19:lever?18:23;
    panel([[u-4,y],[u+6,y],[u+3,h],[u-1,h]],6,tyre);
    tube(u-2,h,5.5,1.7,pump||inlay?gold:edge);
    if(!pump&&!lever)for(const z of [-3.8,3.8])panel([[u-2,y],[u+4,y],[u+3,h+2],[u,h+4]],2.1,iron,z);
  }
  if(heavy){
    tube(front+43,-10,55,4.3,iron);box(front+82,-12,11,20,19,iron);
    for(const side of [-1,1]){
      strap(t,[[front+88,-7],[front+72,-22],[front-23,-28]],5,5,tyre,side*12);
      box(front-28,-32,16,7,8,iron,side*12);
    }
    pin(front+86,-8,15,4.9,steel);
    box(x-5,11,119,10,29,iron);
    for(let j=0;j<9;j++)box(x+12+j*10,12,4,6,30,steel);
  }
  if(inlay)for(const u of [nose+11,front-19])box(u,-19,4,27,29,gold);
  if(radio){
    box(x+5,-9,45,2,29.6,edge);
    for(const a of [12,22,29])box(x+a,-10,3,4,30,iron);
  }
  // Distinctive cheek pieces and inlays stay with the original stock.
  // The factory surface ends at the hinge when the player swaps it.
  if(!attach('stock')){
    if(timber){
      const accent=lever?0xb87841:old?0x795036:0x3f2419;
      loft([[11,-4,-16,12],[20,2,-19,14.4],[72,4,-15,13.5],[91,-4,-13,11]],accent,'wood',.65);
      panel([[8,-6],[12,-5],[12,-54],[8,-56]],26,old?iron:lever?gold:steel);
      panel([[92,-17],[121,-20],[154,-15],[156,-24],[121,-28],[98,-27]],23,accent,0,false,'check');
      pin(144,-21,12.3,2.8,lever?gold:steel);
      if(pump){
        // Waxed cuff and worn tabs across the butt.
        for(const u of [22,75])strap(t,[[u,-43],[u+4,1]],5.1,29,0x302821,0,'cloth');
        pin(26,-37,15.2,2.2,steel);
      }else if(old){
        for(let j=0;j<3;j++)box(51+5*j,-14,2.1,18,29,0x555537);
        tube(116,-34,14,2.36,iron);
        box(124,-35,5,8,5,tyre);
      }else{
        strap(t,[[22,-24],[44,-21],[74,-23]],2,28.4,0x643621);
        stud(29,-30,14.6,5.5,gold);stud(29,-30,14.9,4.2,0x734222);
        if(fine)ring(t,29,-30,2.4,15.1,.65,gold);
      }
    }else if(seaGun){
      loft([[10,-1,-10,5],[16,5,-10,9],[45,5,-10,9],[53,0,-9,6]],0x243e38,'rubber');
      box(4,-33,12,6,22,iron);pin(12,-30,11.8,2.7,steel);
      if(fine)for(let j=0;j<6;j++)box(17+j*5,-8,2,13.2,18.3,0x44665f);
    }else if(service){
      tube(24,-10,37,3.3,iron);
      box(59,-15,5,13,17,steel);
      pin(10,-26,11,2.7,gold);
      if(fine)for(let j=0;j<5;j++)box(6,-36+j*6,4,1.3,20.5,0x522117);
    }else{
      if(mail){
        strap(t,[[12,-3],[20,2],[68,1]],3,24.5,red);
        pin(13,-34,10,3.6,steel);
      }
      if(tern){
        loft([[12,3,-8,10],[18,10,-8,13.5],[63,10,-7,13.5],[73,5,-7,10]],metal,'rubber');
        box(27,-6,33,3,27.6,stock);
      }
      if(fine){
        for(let j=0;j<6;j++)box(1,-38+j*6,4,2,26,iron);
        for(let j=0;j<4;j++)box(106+j*5,-8.5,2,5,18.3,ink);
      }
    }
  }
  // Crown details are also readable from the overhead camera.
  if(!attach('optic')){
    if(timber||service||seaGun||inlay){
      box(x+25,top-2,69,3,10,iron);
      box(x+27,top+1,64,1,4,ink);
      for(const u of [x+26,x+84])box(u,top,8,3.1,11,tone);
      if(old)for(let j=0;j<5;j++)box(x+36+j*8,top+1,4,1.5,9,tyre);
    }
    if(tern||radio){
      const h=tern?26:19;
      for(const u of [x+31,x+83])pin(u,h-2,7.4,3.4,steel);
      box(x+32,h+1,53,3,14,tyre);
      box(x+37,h,40,1.6,15.2,radio?0xc7c4a4:stock);
    }
    if(service||seaGun)for(const side of [-1,1])box(x+9,top+2,11,9,2.8,metal,side*6);
  }
  if(mail){
    panel([[nose+1,10],[nose+10,17],[front-15,17],[front-5,11]],18,tyre);
    for(let j=0;j<5;j++)box(nose+10+j*10,16,6,2,14,j===0?red:iron);
  }else if(lever){
    // Curved tang and a patinated spur above the walnut wrist.
    panel([[x-23,-13],[x-19,-9],[x+2,-5],[x+9,-15]],15,metal);
    strap(t,[[x+1,0],[x-5,8],[x-11,11]],5,8,iron);
    box(x-16,9,10,4,11,steel);
    for(const u of [x+16,x+103])pin(u,5,13.8,3.3,gold);
    if(fine)for(let j=0;j<4;j++)box(x-15+j*2.2,12,.95,1.6,10,tyre);
  }else if(service){
    strap(t,[[nose+8,8],[nose+20,10],[front-7,8]],3,11,metal);
    for(const u of [nose+12,nose+22,nose+32])box(u,9,4,2,10,gold);
  }else if(moth){
    for(let j=0;j<4;j++)box(nose+9+j*14,14,6,2,16,0x443b34);
  }else if(inlay){
    box(nose+16,13,front-nose-29,2,4,gold);
  }
  if(mail||moth||seaGun||lock){
    // Chips across high spots of the painted surfaces.
    for(let j=0;j<(fine?26:7);j++){
      const u=x+10+(j*37)%92;
      box(u,-10.8+Math.sin(j*13)*.7,1+j%3,.56,28.4,steel);
    }
  }
  if(heavy)for(let i=0;i<9;i++)tube(front+3+i*6,0,3,10,tyre);
  if(fine)for(let i=0;i<13;i++){
    const u=x+8+(17*i)%102;
    box(u,8+tall+.51*Math.sin(i*47),1.2+i%4,.35,28.4,edge);
  }
}
