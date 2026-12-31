// Frame profiles retain the game's existing grip, issued magazine, bore and
// accessory coordinates. Each shell and set of furniture is built separately.
export function torchArms(workshop){
  const build=model=>t=>model(t,workshop(t));
  return {
    'pistol-brno':build(morava), 'pistol-jade':build(jade), 'pistol-crane':build(crane),
    'revolver-torch':build(torch), 'revolver-marshal':build(marshal), 'shotgun-twin':build(twin),
    'rifle-rampart':build(rampart), 'shotgun-weir':build(weir), 'smg-spur':build(spur)
  };
}
const ink=0x14191d, black=0x24292c, iron=0x384147, blue=0x344858;
const steel=0x65747c, satin=0x98a3a6, silver=0xc3c5b9, bronze=0xb1945b;
function keeper(t,x,y,w,side,c){
  const z=t.studio?16.57:14.9;
  t.box(x,y,w,4.71,z-11,c,side*(z+11)/2);
  if(t.studio)for(let i=0;i<4;i++)t.box(x+w*(.12+.22*i),y+.71,.82,3.21,.21,black,side*(z-.105));
}
function port(t,x,y,width,c){
  t.panel([[x,y],[x+3,y+10],[x+width-3,y+10],[x+width,y+5],[x+width-2,y]],1.22,ink,12.91);
  t.box(x+5,y+1.6,width-9,7.14,1.18,c,13.49);
  t.box(x+7,y+5.22,width-15,1.26,1.04,silver,13.61);
}
function bushing(t,end,r,metal){
  t.tube(end-7.11,0,5.47,r+.68,black);
  if(!t.attach('muzzle')){
    t.tube(end-2.1,0,3.4,r,metal);
    t.tube(end+1.23,0,1.17,r*.68,ink);
  }
}

// Morava 75. Bright steel slide riding low in a deep blue frame with
// sculpted thumb shelves and separate wraparound rubber backstrap.
function morava(t,{loft,pin,stamp,trigger}){
  const {box,panel,stud,attach}=t,bright=0x909ea9,navy=0x344453;
  let actionStart=t.faces.length;
  loft([[2,3,-7,8.87],[10,11.81,-9,12.26],[92,11.7,-9,12.73],
    [167,10.41,-8,12.48],[182,5,-7,10.47]],bright,'satin',.43);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[-3,-8],[8,-5],[182,-6],[179,-12],[85,-18],[22,-19],[1,-12]],24.67,navy);
  panel([[9,-14],[169,-11],[154,-20],[96,-24],[17,-24]],23.74,steel);
  box(25,-12.79,147,1.37,25.26,black);
  panel([[-3,-4],[-2,8],[3,13],[7,12],[12,4],[13,-7]],9.18,iron);
  stud(3.1,7,5.67,3.16,satin);stud(3.1,7,5.77,1.74,black);
  actionStart=t.faces.length;
  for(let j=0;j<8;j++){
    const x=15+3.24*j;
    panel([[x,-4.2],[x+1.65,-4.2],[x+4,6.7],[x+2.4,6.7]],26.15,blue);
  }
  port(t,60,-4,36,steel);
  box(62,10.41,35,2.18,12.44,blue,1.66);box(65,11.3,27,1.67,10.34,satin,1.52);
  stamp('morava',105,-3.83,12.78,5.64,navy);
  for(let j=0;j<4;j++)box(149+5.16*j,-4,2.43,8.72,25.64,steel);
  if(!attach('optic')){
    panel([[13,11],[15,16],[22,16],[31,11]],15.6,black);
    for(const side of [-1,1])box(16,15,7,5,3.77,iron,side*5.53);
  }
  box(164,9,8,6.44,4.62,black);box(165,14,3.21,2.16,4.91,bronze);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  bushing(t,185,7.47,satin);
  panel([[9,-17],[54,-21],[54,-33],[37,-91],[4,-91],[1,-75]],23.91,iron);
  panel([[11,-24],[47,-29],[36,-85],[6,-86],[4,-72]],25.66,black,0,false,'rubber');
  panel([[16,-30],[44,-34],[32,-80],[10,-81],[9,-70]],26.61,navy,0,false,'check');
  panel([[7,-62],[8,-39],[11,-28],[15,-38]],27.04,iron);
  panel([[11,-28],[28,-25],[30,-30],[15,-38]],27.04,iron);
  pin(22,-72,13.38,3.25,satin);pin(39,-26,12.7,2.36);
  box(4,-91,33,3.62,24.07,black);
  box(47,-45,33,3.91,10.22,steel);
  panel([[77,-42],[86,-36],[91,-36],[80,-45]],10.23,steel);
  panel([[86,-36],[87,-22],[93,-22],[91,-36]],10.23,steel);
  trigger(66,-24);
  keeper(t,16,-19,27,-1,navy);keeper(t,40,-20,21,1,blue);
}

// Jade 54. A slim blued service pistol. The deep-green straight panels
// have vertical ribs around a brass flower on both sides.
function jade(t,{loft,pin,stamp,trigger}){
  const {box,panel,stud,attach}=t,jade=0x26735d,green=0x164b43,gun=0x344b5a;
  let actionStart=t.faces.length;
  loft([[2,4,-7,8.72],[9,11.71,-10,12.23],[137,11.23,-10.48,12.51],
    [166,10.34,-9,11.62],[176,5.71,-7,9.82]],gun,'satin',.61);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[0,-9],[6,10],[11,9],[13,-8]],10.31,black);
  panel([[1,-8],[170,-8],[164,-16],[47,-21],[5,-18]],24.41,iron);
  box(8,-11,155,1.66,24.96,ink);
  panel([[7,-16],[157,-13],[148,-19],[55,-23],[12,-23]],22.71,blue);
  actionStart=t.faces.length;
  for(let j=0;j<9;j++)box(10+j*3.36,-6,1.68,13.47,25.24,ink);
  port(t,59,-5,38,steel);
  stamp('jade',110,-5,12.68,5.35,green);
  if(!attach('optic')){
    box(10,10,12,4,12.11,iron);
    for(const side of [-1,1])box(12,13,7,5,3.11,black,side*4.33);
  }
  panel([[155,9],[162,15],[167,15],[172,8]],4.37,black);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  bushing(t,178,7.17,steel);
  panel([[11,-18],[53,-21],[48,-48],[38,-92],[4,-92],[2.24,-79]],23.87,ink);
  panel([[13,-24],[48,-27],[34,-87],[6,-87]],25.51,green);
  panel([[15,-27],[45,-30],[32,-84],[9,-84]],26.4,jade);
  for(let i=0;i<6;i++){
    const x=17.6+i*4.62,u=11.12+i*3.57;
    panel([[u,-82],[x,-31],[x+1.63,-31],[u+1.7,-82]],26.82,green);
  }
  stud(25,-53,13.81,10.39,green);stud(25,-53,14,8.53,black);
  for(let j=0;j<5;j++){
    const a=Math.PI*2*j/5;
    stud(25+4.37*Math.sin(a),-53+4.37*Math.cos(a),14.26,2.59,bronze);
  }
  stud(25,-53,14.46,2.42,jade);
  box(5,-92,31,4.17,23.9,iron);pin(19,-75,13.67,1.96);
  box(46,-43,30,3.72,10.34,iron);
  panel([[73,-40],[81,-34],[86,-35],[76,-43]],10.33,iron);
  panel([[81,-34],[81,-21],[86,-21],[86,-35]],10.33,iron);
  trigger(63,-22.44);
  keeper(t,18,-18,24,-1,steel);keeper(t,45,-18,16,1,black);
}

// Crane 92. Sand-coloured frame, deep cutaway dust cover and scalloped
// arched backstrap. Individual ring hammer and recessed slide port.
function crane(t,{loft,pin,stamp,trigger}){
  const {box,panel,stud,attach}=t,sand=0xbc9b67,gold=0x9a784e,dune=0x6b563f;
  let actionStart=t.faces.length;
  loft([[1,3,-7,9],[6,10,-10,12.29],[75,12.34,-10,12.71],
    [149,11.1,-10,12.49],[170,5,-8,10.06]],iron);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  panel([[-7,-10],[4,-8],[167,-8],[151,-20],[79,-25],[10,-23]],24.77,sand);
  box(3,-11.33,151,1.77,25.19,black);
  panel([[-6,7],[0,12],[7,8],[10,-6],[3,-9]],10.58,black);
  stud(-1,5,6,4.53,steel);stud(-1,5,6.43,2.9,ink);
  actionStart=t.faces.length;
  for(let j=0;j<7;j++){
    const x=10+j*4;
    panel([[x,-6],[x+2.16,-6],[x+4.67,7],[x+2.39,7]],25.99,black);
  }
  port(t,58,-5.38,38,steel);stamp('crane',103,-4.51,12.84,5.1,black);
  box(60,10,35,3.16,10.23,black);
  box(62,11.72,30,1.92,8.74,steel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  for(let j=0;j<5;j++)box(101+9.92*j,-21,6.78,5.92,25.07,dune);
  actionStart=t.faces.length;
  if(!attach('optic')){
    box(9,9.74,16,4,15.44,iron);
    for(const side of [-1,1])box(11,13.24,9,4.76,4.41,black,side*5.51);
  }
  panel([[149,10],[156,15],[161,15],[166,8]],6.67,black);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  bushing(t,172,7.84,steel);
  panel([[6,-18],[54,-20],[51,-41],[37,-90],[5,-91],[0,-74]],23.87,gold);
  panel([[11,-24],[49,-28],[37,-83],[9,-87],[4,-75]],25.33,sand);
  panel([[15,-29],[45,-33],[33,-80],[12,-82],[7,-73]],26.52,dune,0,false,'check');
  for(let i=0;i<3;i++)box(30-i*2.16,-61-i*6.4,9,2.27,26.91,gold);
  stud(26,-44,13.63,7.75,black);stud(26,-44,13.85,6.43,sand);
  panel([[21,-41],[26,-45],[26,-47]],28.13,dune);
  panel([[26,-45],[31,-41],[26,-47]],28.13,dune);
  pin(19,-73,13.51,2.77,satin);
  box(3,-92,35,4.96,24.4,black);
  box(47,-47,41,4.42,11.16,gold);
  panel([[83,-44],[88,-38],[95,-39],[88,-47]],11.16,gold);
  panel([[88,-38],[86,-22],[93,-21],[95,-39]],11.16,gold);
  trigger(66,-24.35);
  keeper(t,12,-18,27,-1,steel);keeper(t,37,-20,21,1,iron);
}

// Flutes are rolled into the cylinder itself, with the assigned chamber
// count and a separate machined lead-in at the front of each drum.
function cylinder(t,x,y,length,count,metal,groove,lip){
  const {tube,studio,faces}=t,steps=count*(studio?10:6),tau=2*Math.PI;
  const moving=t.faces.length;
  tube(x,y,4.3,24.6,groove);tube(x+2.73,y,2.16,24.41,lip);
  const row=(u,d)=>Array.from({length:steps},(_,i)=>{
    const a=i*tau/steps,r=24.14-d*Math.max(0,Math.cos(count*a+.6))**1.32;
    return [x+u,y+r*Math.sin(a),r*Math.cos(a)];
  });
  let prev=row(4.73,0);
  for(const [u,d] of [[9,0],[13,3.41],[length-10,3.41],[length-5,0],[length-3,0]]){
    const ring=row(u,d);
    for(let j=0;j<steps;j++){
      const k=(j+1)%steps;
      const inside=d&&Math.cos(count*(j+.5)*tau/steps+.6)>.1;
      faces.push({pts:[prev[j],ring[j],ring[k],prev[k]],color:inside?groove:metal,material:'satin'});
    }
    prev=ring;
  }
  tube(x+length-3.22,y,2.41,24.22,lip);tube(x+length-1,y,1.11,22.85,metal);
  for(let i=0;i<count;i++){
    const a=i*tau/count+Math.PI/2,v=y+14.39*Math.sin(a),w=14.39*Math.cos(a);
    tube(x+length,v,.37,5.22,groove,w);if(studio)tube(x+length+.32,v,.18,4.07,ink,w);
  }
  for(let i=moving;i<t.faces.length;i++)t.faces[i].moving=true;
}

// Torch .357. Compact five-shot with a dark shrouded muzzle, bright
// orange flared grip and a copper recoil shield.
function torch(t,{loft,pin,stamp,trigger}){
  const {box,panel,stud,tube,attach,studio}=t,hot=0xd3692d,fire=0x9d4021,coal=0x31383e;
  loft([[-2,4,-13,6.42],[8,14,-21,10.31],[21,17,-28,12.74],[36,14,-31,12.3]],coal);
  panel([[-5,9],[0,13],[20,8],[21,-3],[6,-5]],9.57,iron);
  panel([[4,-12],[33,-20],[38,-46],[32,-83],[7,-87],[-3,-74],[-4,-56]],22.47,black);
  panel([[9,-20],[31,-23],[36,-42],[31,-78],[6,-82],[-2,-72],[0,-52]],25.76,hot,0,false,'rubber');
  panel([[13,-28],[26,-31],[31,-47],[26,-75],[8,-74],[3,-64]],26.49,fire,0,false,'check');
  for(let i=0;i<3;i++)stud(31-i,-42-11*i,13.64,4.31,hot);
  stud(18,-50,13.71,8.74,black);stud(18,-50,14.08,6,hot);
  panel([[13,-51],[18,-45],[20,-49],[16,-52]],28.71,bronze);
  panel([[1,-76],[33,-77],[34,-85],[10,-88],[2,-84]],25.93,black,0,false,'rubber');
  pin(15,-68,13.46,2.86,bronze);
  loft([[19,17,9,8.8],[35,24,12,11.6],[83,24,12,10.61],[99,17,7,10.76]],iron);
  if(!attach('optic')){
    box(26,22,15,3,10.7,steel);
    for(const side of [-1,1])box(29,24,8,3,3.21,black,side*4);
  }
  panel([[18,-16],[85,-18],[98,-25],[89,-33],[33,-34]],23.61,iron);
  panel([[34,-47],[58,-48],[59,-53],[35,-52]],10.22,iron);
  panel([[58,-48],[72,-44],[74,-49],[59,-53]],10.22,iron);
  panel([[69,-46],[74,-31],[80,-31],[75,-48]],10.21,iron);
  trigger(52,-32);
  panel([[12,1],[20,13],[33,13],[37,-24],[16,-18]],25.36,0x79553e);
  pin(24,-11,13.14,2.61,bronze);keeper(t,7,-7,16,-1,steel);
  cylinder(t,34,-5.31,49,5,steel,iron,bronze);
  loft([[84,16,-24,11.43],[94,14,-25,12.54],[105,9,-16,10.99],[143,9,-15,10.67],[152,6,-10,9.11]],coal);
  stamp('torch',103,-8,10.91,4.86,black);
  tube(92,-14,47.34,4.43,steel);tube(140,1,13.55,10.77,iron);
  panel([[121,8],[133,16],[142,16],[147,9]],8.15,iron);
  box(134,15,6,3.34,4.72,hot);
  if(!attach('muzzle')){tube(152,1,3,9.81,steel);tube(154.71,1,1.29,6.39,ink)}
  if(studio)for(let i=0;i<4;i++)box(10+i*3.1,-6.51,1,3.37,.33,satin,-16.4);
}

// Marshal Six. Exposed silver drum and long polished barrel, rounded walnut
// grip with brass medallions and a lanyard stud under the backstrap.
function marshal(t,{loft,pin,stamp,trigger}){
  const {box,panel,stud,tube,attach,studio}=t,walnut=0x87492e,heart=0x60321c,chrome=0xa8b0af;
  loft([[0,4,-12,7.1],[10,17,-19,11.3],[32,19,-28,12.47],[43,11,-29,11.24]],steel);
  panel([[-7,14],[-3,18],[13,10],[19,-1],[6,-1]],10.56,iron);
  box(-7,14,10,4.66,11.51,steel);
  panel([[4,-12],[39,-21],[35,-74],[22,-83],[1,-83],[-6,-70],[-5,-43]],22.87,steel);
  panel([[8,-17],[35,-27],[33,-77],[24,-84],[0,-82],[-5,-67],[-3,-44]],27.22,walnut,0,true);
  panel([[12,-25],[32,-30],[29,-76],[4,-78],[0,-68],[2,-47]],28.07,heart,0,false,'check');
  stud(16,-42,14.28,7.81,bronze);stud(16,-42,14.61,5.39,walnut);
  pin(13,-66,14.44,2.87,bronze);box(7,-89,12,6.71,9.73,iron);box(10,-88,6,2.44,10.4,satin);
  loft([[18,17,8,8.34],[37,24,13,10.63],[96,23,14,10.47],[110,16,7,9.37]],chrome);
  if(!attach('optic')){
    box(23,21,17,4,11.77,steel);
    for(const side of [-1,1])box(26,24,11,3,3.33,black,side*4.36);
  }
  panel([[18,-15],[94,-14],[109,-20],[106,-27],[88,-33],[29,-32]],23.73,steel);
  panel([[33,-40],[41,-48],[39,-51],[31,-47]],9.78,steel);
  panel([[40,-47],[66,-47],[72,-51],[42,-52],[38,-50]],9.78,steel);
  panel([[65,-48],[72,-40],[78,-41],[71,-51]],9.77,steel);
  panel([[72,-40],[75,-31],[81,-31],[78,-41]],9.77,steel);
  trigger(54,-31.42);
  pin(23,-16,12.92,2.51,chrome);keeper(t,13,-8,19,-1,iron);
  cylinder(t,37,-4.87,55,6,chrome,steel,silver);
  loft([[93,17,-24,11.87],[106,14,-25,12.37],[119,10,-16,10.16],[131,5,-12,8.13]],chrome);
  tube(107,1,101.56,9.43,steel);tube(116,-11,67,4.67,satin);tube(169,-11,18,5.34,iron);
  box(113,8,86,4,8.7,iron);
  panel([[176,11],[190,19],[196,19],[202,11]],6.1,black);box(190,17,6,3.21,5.22,bronze);
  stamp('marshal',127,-2.58,9.34,4.19,iron);
  if(!attach('muzzle')){tube(206,1,4,9.74,satin);tube(209.94,1,1.06,5.47,ink)}
  if(studio)for(let i=0;i<9;i++)box(118+i*6.32,10.47,3.58,1.94,8.94,steel);
}

// Twin Jack. Two short barrels sit abreast above a red walnut grip.
// The original centre mount remains available for a compatible muzzle.
function twin(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,attach,studio}=t,red=0xb34332,oxide=0x692d24,cherry=0x8f352b;
  panel([[-7,-3],[3,8],[23,6],[48,-23],[25,-86],[5,-87],[-4,-77]],23.67,cherry,0,true);
  panel([[2,-9],[28,-12],[38,-25],[27,-72],[23,-83],[3,-80],[-2,-64]],26.91,red,0,true);
  panel([[5,-22],[29,-24],[24,-58],[20,-73],[3,-71],[1,-56]],27.38,oxide,0,false,'check');
  pin(15,-34,14.14,3.11,bronze);pin(13,-64,14.31,2.76,satin);
  panel([[-2,-78],[26,-82],[25,-89],[4,-89]],25.61,iron);
  loft([[12,5,-14,11],[29,11,-20,16],[69,12,-25,21.34],[101,9,-19,21.31],[116,6,-14,19.28]],steel,'satin',.45);
  panel([[28,-13],[106,-15],[102,-24],[51,-26],[31,-21]],38.79,iron);
  stamp('twin',49,-9,21.19,4.82,iron);pin(89,-12,22.37,4.28,bronze);
  box(40,-43,34,4.08,10.96,iron);
  panel([[71,-40],[76,-31],[81,-35],[74,-43]],10.95,iron);
  panel([[76,-31],[76,-22],[82,-22],[81,-35]],10.95,iron);
  trigger(49,-24);trigger(63,-25);
  if(!attach('optic')){box(24,8,31,4.77,13.42,iron);box(24,12,13,5,8.64,black)}
  const moving=t.faces.length;
  for(const z of [-12.3,12.3]){
    tube(100,0,158.33,11.42,iron,z);tube(101,0,18,12.3,black,z);
    tube(117,0,4,12.1,satin,z);tube(252,0,6.31,11.97,black,z);
    if(!attach('muzzle')){tube(257,0,4,11.53,steel,z);tube(260.86,0,1.14,9.39,ink,z)}
  }
  box(105,6,151,5.13,6.27,steel);tube(243,12.33,5.21,1.97,bronze);
  loft([[111,-9,-18,16],[128,-6,-25,21.62],[161,-6,-24,21.6],[186,-8,-16,16.5]],cherry,'wood');
  panel([[122,-12],[166,-12],[177,-16],[156,-21],[129,-21]],43.23,oxide,0,false,'check');
  pin(145,-16,21.81,2.11,bronze);
  if(studio)for(let i=0;i<9;i++)box(114+i*13,10,7,1.87,6.62,black);
  for(let i=moving;i<t.faces.length;i++)t.faces[i].moving=true;
}

function knurledLatch(t,x,y,c,asymmetric=false){
  const reach=t.studio?17:t.floor?16:16.55;
  t.box(x,y,15.18,5.82,reach-10.55,c,-(reach+10.55)/2);
  if(asymmetric)t.box(x+34,y+4.71,11.82,6.47,15.55,iron,18.225);
  else t.box(x+23,y-4,10.06,5.93,reach-10.55,steel,(reach+10.55)/2);
  if(t.studio)for(let j=0;j<5;j++)t.box(x+1+j*2.87,y+1,.83,4,.21,ink,-reach+.11);
}
function crown(t,end,r,c){
  if(t.attach('muzzle'))return;
  t.tube(end-2.48,0,2.8,r,c);
  t.tube(end+.25,0,t.studio?2.02:.75,r*.68,ink);
}

// Rampart DMR. Deep green ex-watch stock, twin cheek supports, exposed
// long bolt track and an elongated cooling sleeve with a raised bridge.
function rampart(t,{loft,pin,stamp,trigger}){
  const {panel,box,tube,attach,studio}=t,green=0x526449,fir=0x374435,mint=0x798a68;
  if(!attach('stock')){
    loft([[0,-4,-40,8.22],[4,1,-49,11.43],[13,1,-48,12.14]],black,'rubber');
    panel([[12,1],[77,-2],[131,-7],[140,-13],[130,-20],[20,-23]],21.68,green);
    panel([[10,-17],[25,-19],[29,-42],[16,-48],[11,-47]],22.74,fir);
    panel([[18,-40],[77,-17],[106,-17],[24,-47]],16.88,fir);
    box(40,-10,6,15,10.33,satin);box(77,-10,6,15,10.33,satin);
    loft([[19,4,-3,8],[27,9,-4,12.88],[80,9,-3,13.03],[100,5,-6,12.43],[110,-1,-8,9]],mint,'polymer');
    pin(26,-12,11.95,3.1,bronze);pin(70,-11,11.72,2.92);
    if(studio)for(let j=0;j<7;j++)box(2,-40+j*6,4.26,3.14,22.93,iron);
  }
  loft([[120,1,-14,9.82],[131,8,-22,12.41],[151,11,-24,13.42],[237,11,-24,13.22],
    [254,8,-18,12.33]],steel,'satin',.39);
  panel([[127,-9],[246,-10],[253,-26],[206,-30],[130,-20]],26.37,fir);
  panel([[138,-19],[170,-22],[167,-35],[149,-74],[126,-74],[124,-66]],22.94,green,0,false,'polymer');
  panel([[140,-28],[162,-29],[149,-65],[129,-65]],24.87,fir,0,false,'check');
  box(125,-75,28,6,24.74,black);
  box(159,-43,39,4.81,10.93,iron);
  panel([[195,-39],[199,-25],[206,-23],[202,-39],[198,-43]],10.91,iron);trigger(181,-24);
  panel([[203,-16],[246,-15],[250,-33],[202,-34]],27.16,iron);box(202,-35,49,4.11,27.92,black);
  panel([[164,-6],[169,6],[237,6],[242,.32],[238,-6]],1.45,black,13.01);
  let actionStart=t.faces.length;
  tube(174,-.4,59,4.46,satin,10.4);box(181,1.62,46,1.21,1.42,silver,13.44);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('rampart',129,-3.71,13.17,4.43,iron);
  knurledLatch(t,143,-12.9,steel,true);
  for(const x of [135,191,236])pin(x,-15.28,13.59,2.21,satin);
  if(!attach('optic')){
    box(132,9.33,119,4.73,15.94,iron);
    for(let j=0;j<12;j++)box(137+j*9.32,13.71,6,3.14,19.24,steel);
    for(const s of [-1,1])box(146,16.41,11,3.59,4.2,black,5.26*s);
  }
  tube(247,0,246.45,6.31,steel);
  loft([[246,7,-15,10.63],[259,12,-20,13.82],[379,10,-18,13.29],[393,5,-12,10.38]],green,'polymer');
  for(let j=0;j<8;j++){
    const x=262+14.39*j;
    panel([[x,-5],[x+3,3],[x+12,3],[x+9,-5]],27.56,fir);
    panel([[x+1,-4],[x+4,2],[x+10.66,2],[x+8,-4]],27.98,black);
  }
  box(267,-14,106,3.38,26.26,mint);box(260,10,118,3.12,13.81,iron);
  for(let j=0;j<10;j++)box(264+j*11.26,12.61,6,2.41,15.67,steel);
  tube(391,0,12,8.44,iron);tube(451,0,7,7.03,iron);tube(464,0,29.53,9.18,black);
  panel([[391,5],[396,17],[402,17],[408,6]],9.24,iron);
  for(let j=0;j<3;j++)tube(469+j*7.76,0,2.73,9.44,steel);
  crown(t,495,8.21,steel);
}

// Weir Eight. Grey semi-auto with a broad sanded forearm, vent rib and
// long return tube. Bronze furniture clips recall its former dam crew.
function weir(t,{loft,pin,stamp,trigger}){
  const {box,panel,tube,attach,studio}=t,reed=0x837456,dry=0xa38e66,silt=0x605339;
  if(!attach('stock')){
    loft([[0,-3,-42,9.34],[4,1,-50,12.42],[12,2,-49,12.77]],black,'rubber');
    loft([[11,2,-48,12.77],[27,3,-46,13.3],[74,5,-34,13.79],
      [114,3,-27,12.83],[138,-1,-20,10.25],[156,3,-23,12.04],[166,6,-19,11.71]],reed,'polymer');
    loft([[22,-1,-14,11.45],[38,7,-14,13.43],[83,8,-13,13.92],[115,1,-13,10.85]],silt,'rubber');
    panel([[16,-19],[83,-21],[75,-31],[19,-39]],25.82,dry);
    pin(25,-27,13.48,3.37,bronze);
    if(studio)for(let i=0;i<6;i++)box(3,-42+i*6.7,5,3.2,25.6,iron);
  }
  loft([[143,-2,-18,10.58],[158,6,-22,12.19],[181,11,-24,13.44],[267,10,-22,13.11],
    [289,4,-19,10.68]],iron,'satin',.47);
  panel([[166,-16],[205,-22],[186,-72],[158,-72],[154,-64]],23.86,reed);
  panel([[170,-25],[196,-27],[181,-64],[158,-65]],25.29,silt,0,false,'check');
  box(157,-75,30,7.31,25.68,black);
  box(187,-44,40,4.19,11,iron);panel([[223,-41],[229,-22],[236,-22],[229,-44]],11.03,steel);
  trigger(209,-24);
  panel([[199,-7],[206,6],[262,6],[267,0],[262,-8]],1.43,ink,13.04);
  let actionStart=t.faces.length;
  box(206,-6,48,10.63,1.74,steel,13.62);
  box(214,1,34,2.17,1.37,satin,14.23);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('weir',170,-4.16,13.53,5.83,black);
  knurledLatch(t,206,-12.61,bronze);pin(172,-14.21,13.16,2.47);pin(260,-13,13.24,2.49,bronze);
  if(!attach('optic')){box(166,8,31,5.31,14.67,steel);box(171,13,11,4,7,black)}
  tube(276,0,238.37,7.83,iron);tube(281,-17,179,6.14,steel);
  tube(446,-17,16,7.02,iron);tube(458,-17,9.54,6.44,bronze);
  box(439,-17,7,16,9.74,black);tube(436,0,12,8.47,steel);
  loft([[277,-4,-20,9.41],[293,-2,-29,12.66],[339,-2,-31,14.43],[394,-2,-29,14.44],
    [414,-4,-25,13.47],[427,-7,-22,10.29]],reed,'polymer');
  panel([[300,-12],[322,-8],[403,-9],[409,-15],[389,-24],[312,-24]],28.68,silt,0,false,'check');
  for(let j=0;j<10;j++){
    const x=306+9.75*j;
    panel([[x,-19],[x+3,-12],[x+6,-12],[x+3,-19]],29.23,dry);
  }
  box(286,10,209,2.31,5.23,steel);for(let j=0;j<8;j++)box(289+j*28,6,9,5,5.41,iron);
  tube(483,13.46,6,1.8,bronze);tube(499,0,15.36,8.71,black);
  crown(t,516,8.83,satin);
}

// Spur .45. Round rear loop and two folding wires. A bronze-coloured
// trumpet sleeve ends under the front blade at the support palm.
function spur(t,{loft,pin,stamp,trigger}){
  const {panel,box,tube,attach,studio}=t,bronzeCoat=0x91613c,tan=0xb48551;
  if(!attach('stock')){
    tube(9,-6,70,3.24,steel);tube(9,-31,69,3.04,iron);
    panel([[0,-4],[6,1],[14,-4],[15,-33],[8,-40],[1,-37]],14.42,iron);
    panel([[0,-7],[6,-5],[10,-33],[4,-36]],17.42,black,0,false,'rubber');
    box(64,-33,17,30,17.91,bronzeCoat);
    pin(73,-6,11.34,3.46,satin);pin(73,-30,11.11,3.31);
  }
  loft([[69,3,-14,10.2],[79,11,-19,13.21],[187,11,-21,13.61],[206,6,-17,11.68]],bronzeCoat);
  panel([[73,-12],[197,-9],[187,-27],[110,-24],[78,-19]],25.86,iron);
  panel([[91,-17],[116,-22],[110,-39],[98,-73],[74,-74],[70,-68]],22.36,black);
  panel([[94,-26],[111,-29],[95,-66],[76,-66]],24.6,iron,0,false,'check');
  box(72,-75,28,7.23,25.57,black);
  box(107,-43,34,4,9.77,steel);panel([[137,-39],[144,-22],[151,-22],[142,-43]],9.83,steel);
  trigger(126,-24.21);
  panel([[148,-12],[190,-13],[187,-35],[150,-35]],26.42,iron);
  box(149,-37,39,4.17,27.21,black);box(154,-30,28,3.6,26.87,tan);
  panel([[125,-6],[129,6],[177,6],[185,2],[179,-6]],1.47,ink,13.15);
  let actionStart=t.faces.length;
  box(130,-3,47,7,1.71,steel,13.69);box(133,2,37,1.23,1.21,satin,14.32);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('spur',91,-3.34,13.29,5.68,iron);
  knurledLatch(t,108,-15,black);pin(84,-11.19,13.61,2.31,satin);pin(177,-16,13.79,2.79,bronze);
  if(!attach('optic')){
    box(81,9.56,102,5.31,14.63,black);
    for(let j=0;j<10;j++)box(84+j*9.8,14.26,6,2.47,16.42,steel);
    box(90,16,12,4,9.44,iron);
  }
  tube(190,0,135.36,6.21,steel);
  loft([[189,8,-15,11.27],[200,10,-18,13.05],[233,8,-17,12.71],
    [271,8,-19,13.22],[295,10,-19,13.75],[302,7,-15,10.82]],iron,'rubber');
  for(let j=0;j<6;j++){
    const x=204+j*12;
    panel([[x,-7],[x+3,3],[x+9,3],[x+6,-7]],26.41,black);
  }
  for(let j=0;j<4;j++)box(268+j*7.26,-14,3.2,18,27.82,bronzeCoat);
  panel([[292,5],[296,16],[303,16],[309,5]],9.86,iron);box(297,15,5,3.32,5.16,tan);
  tube(301,0,7,9.14,satin);tube(309,0,16.48,8.49,black);
  crown(t,327,7.93,steel);
  if(studio)for(let j=0;j<3;j++)tube(311+j*4.65,0,1.31,8.68,iron);
}
