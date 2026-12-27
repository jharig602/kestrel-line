// Cosmetic profiles shared by the field, armory and floor. Item data owns availability.
export const profiles = {
  'carbine-rook': [363,0x2d566b,0x78868b,49,'rail'],
  'carbine-basin': [481,0xb9623e,0x46434b,69,'walnut'],
  'smg-spur': [327,0xa08253,0x413f47,66,'wire'],
  'smg-kite': [301,0x467769,0xbac4c0,73,'compact'],
  'shotgun-boar': [535,0x973733,0x72727b,0,'pump'],
  'rifle-rampart': [495,0x52634a,0x9da494,58,'rail'],
  'rifle-ash': [585,0xdcc599,0x3e4948,23,'hunter'],
  'rifle-hail': [462,0x528a9d,0x474d54,80,'rail'],
  'revolver-torch': [155,0xc7531e,0x474d57,0,'wheel'],
  'revolver-bison': [237,0x393331,0xa6a8a0,0,'wheel'],
  'rifle-sleet': [474,0x557484,0x42474b,71,'rail'],
  'rifle-anvil': [536,0x65694c,0x5a6269,83,'rail'],
  'rifle-spire': [520,0x909770,0x585b5e,43,'rail'],
  'rifle-cirque': [567,0x536971,0x7fb3c4,32,'hunter'],
  'shotgun-weir': [516,0x80764a,0x384044,0,'pump'],
  'shotgun-alder': [470,0xbb723c,0x757d84,0,'pump'],
  'smg-swift': [349,0x3a7996,0xa5b4b7,83,'compact'],
  'smg-shrew': [288,0xab6250,0x45464a,57,'wire'],
  'carbine-summit': [489,0x62715a,0x93a1a9,74,'rail'],
  'carbine-talus': [392,0xbd824c,0x4e555b,62,'rail'],
};
const ink=0x141c23, oxide=0x303c44, steel=0x738792, nickel=0xc6c9b9, copper=0xc88d47;
const colors={
  'carbine-rook':0x9ed0cf, 'carbine-basin':0xf6b971, 'smg-spur':0xe3cc8c,
  'smg-kite':0x92e3c6, 'shotgun-boar':0xf39766, 'rifle-rampart':0xa8bc73,
  'rifle-ash':0xe5d9aa, 'rifle-hail':0x78d1ea,
  'revolver-torch':0xffa13d, 'revolver-bison':0xdbc790,
  'carbine-talus':0xe4ab54, 'carbine-summit':0xc4cd98, 'smg-shrew':0xf18a50,
  'smg-swift':0x7ed1da, 'shotgun-alder':0xe4c185, 'shotgun-weir':0xd4ac57,
  'rifle-cirque':0x98dbe2, 'rifle-spire':0xd0bb80, 'rifle-anvil':0xe6ad42,
  'rifle-sleet':0xb0d7de,
};

// Model the signature parts as convex castings. The bench builds both sides,
// so every inset and fastening also reads on the reverse view and floor loot.
export function detailing(item, {box, panel, tube, stud}, {x,front,end,kind,metal,wood,depth,magX,wire,synthetic},floor) {
  const {id,mods}=item, accent=colors[id]??(synthetic?0xa8bcb0:copper);
  const short=['pistol','wheel','stub','twin'].includes(kind);
  const vent=(a,y,w,h,d=30,c=ink)=>panel([[a,y],[a+3,y+h],[a+w+3,y+h],[a+w,y]],d,c);
  const rib=(a,y,w,h,d,c)=>panel([[a,y+3],[a+3,y],[a+w-3,y],[a+w,y+3],[a+w,y+h-3],[a+w-3,y+h],[a+3,y+h],[a,y+h-3]],d,c);
  const pin=(a,y,z=16)=>{
    stud(a,y,z,2.6,steel);
    if(!floor)stud(a,y,z+.55,1.24,ink);
  };
  // A maker's wing milled into each body. Raised borders, recessed bed and
  // contrasting witness marks keep hardware readable at inventory scale.
  if (!floor) {
    rib(x+29,-18,22,9,31.2,oxide);
    for(let j=0;j<3;j++)vent(x+32+j*5,-16,3,5-j,32.2,accent);
    if(short){
      box(14,-72,13,3,25,accent);
      pin(26,-39,12.7);
      if(kind==='pistol'){
        const start=end-48;
        box(start,-9,42,3,29,ink);
        for(let i=0;i<5;i++)vent(start+i*7,-5,3,10,29,oxide);
        box(6,9,9,2,21,0xe7ad5f);
        tube(end,1,2,6,oxide);tube(end+2,1,1,4,ink);
      }
    } else {
      box(x+67,-6,39,2,29,oxide);
      box(x+82,-6,16,1,30.4,nickel);
      pin(x+19,-15);pin(x+93,-16);
      if(!wire && !mods?.stock) {
        box(0,-42,5,43,24,ink);
        for(let j=0;j<4;j++)box(0,-38+j*9,4,4,25,oxide);
        vent(17,-12,5,9,28,accent);
        vent(25,-12,3,9,28,accent);
      }
      if(!mods?.muzzle)tube(end-11,0,2,kind==='pump'||kind==='double'?9.4:7.5,steel);
    }
  }
  if(!profiles[id])return;
  if(kind==='wheel'){
    // Fluted cylinder, barrel rib and the enamel insert in the foresight.
    const long=id==='revolver-bison';
    box(end-(long?93:46),7,long?91:44,4,13,metal);
    for(let j=0;j<3;j++)rib(33,-18+j*9,28,6,35,oxide);
    box(end-13,11,8,4,7,accent);
    if(long)tube(end-30,-6,28,5,steel);
    return;
  }
  const stock=!mods?.stock, machine=id==='rifle-hail'||id==='rifle-sleet'||id==='rifle-anvil';
  if(machine){
    const heavy=id==='rifle-anvil';
    // Large articulated feed cover and rear latch, with a stamped belt box.
    rib(x+3,-18,112,27,30,heavy?0x535a49:0x406274);
    rib(x+11,-11,86,15,32,ink);
    box(x+15,-7,46,7,33,metal);
    for(let i=0;i<4;i++)vent(x+68+6*i,-8,3,9,34,accent);
    box(x+6,9,108,7,25,oxide);
    if(!mods?.optic){
      for(const dx of [21,99])panel([[x+dx,13],[x+dx+12,13],[x+dx+9,38],[x+dx+1,38]],22,steel);
      rib(x+15,32,101,13,23,ink);
      box(x+33,40,64,4,24,wood);
    }
    const span=heavy?174:135;
    rib(front,-17,span,29,29,wood);
    box(front+3,10,span-5,5,23,oxide);
    for(let i=0;i<(heavy?9:7);i++)vent(front+8+i*17,-10,11,14,31);
    tube(front+span-7,0,14,15,oxide);
    tube(front+span+6,0,4,13,accent);
    for(let i=0;i<5;i++)tube(front+span+13+i*7,0,3,9,steel);
    if(item.magazine!==null){
      const h=depth+(item.magazine?.id?.startsWith('reserve-')?27:item.magazine?.id?.startsWith('long-')?14:0);
      rib(magX-20,-h-15,76,h,53,wood);
      box(magX-21,-h-20,78,8,55,ink);
      for(let i=0;i<3;i++)box(magX-11+i*23,-h-9,6,h-12,55,oxide);
      box(magX-18,-45,72,14,56,ink);
      box(magX-13,-42,24,7,57,accent);
    }
    if(stock)rib(10,-5,heavy?76:60,15,27,wood);
    if(!heavy){
      rib(front+13,-23,84,12,32,oxide);
      box(front+21,-20,57,4,33,accent);
    }
  } else if(id==='rifle-spire'||id==='rifle-cirque'||id==='rifle-ash'||id==='rifle-rampart'){
    const alpine=id==='rifle-cirque'||id==='rifle-ash', span=alpine?138:161;
    if(stock) {
      panel([[6,0],[25,16],[83,16],[108,1],[80,-10],[8,-13]],30,wood);
      box(18,15,65,6,25,ink);
      box(27,17,43,3,26,accent);
      box(15,-40,9,32,24,oxide);
      if(!alpine)panel([[18,-42],[33,-42],[122,-11],[108,-7]],19,steel);
    }
    tube(x+5,6,110,9,alpine?metal:steel);
    box(x+17,-7,63,9,30,ink);
    tube(x+31,-2,44,3,metal,14);
    panel([[x+45,1],[x+50,1],[x+37,-22],[x+30,-22]],6,steel,19);
    panel([[x+24,-23],[x+30,-28],[x+41,-24],[x+39,-17],[x+28,-15]],12,ink,20);
    rib(front-3,-17,span,23,27,wood);
    for(let i=0;i<7;i++)rib(front+5+i*(span-8)/7,-12,13,10,28,ink);
    box(front+2,4,span-4,3,26,metal);
    for(let i=0;i<3;i++)tube(front+span+i*6,0,3,9,i===1?accent:oxide);
    tube(end-59,0,31,6,steel);tube(end-53,0,3,7,accent);
  } else if(id==='shotgun-alder'||id==='shotgun-weir'||id==='shotgun-boar'){
    const alder=id==='shotgun-alder';
    rib(x+3,-22,93,30,28,alder?0x875132:0x35433d);
    rib(x+44,-7,49,13,29,ink);
    box(x+49,-4,30,6,30,metal);
    box(x+78,-3,6,5,31,copper);
    for(const offset of [14,29])pin(x+offset,-11);
    const a=front+(alder?18:31);
    panel([[a,-27],[a+9,-36],[a+91,-36],[a+110,-19],[a+102,-8],[a,-8]],30,wood,0,alder);
    for(let i=0;i<9;i++)vent(a+10+i*9,-31,4,18,31,alder?0x61341e:ink);
    tube(end-69,-16,10,10,steel);tube(end-34,-16,12,9,oxide);
    box(front,10,end-front-13,3,7,metal);
    for(let i=0;i<7;i++)box(front+14+i*(end-front-31)/7,6,5,5,7,oxide);
    if(stock&&!alder){
      rib(13,-12,86,23,27,wood);
      for(let j=0;j<4;j++){
        const a=22+j*12;
        box(a,-24,8,25,30,oxide);
        box(a,-25,8,6,31,copper);
      }
    }
  } else {
    const small=kind==='wire'||kind==='compact', swift=id==='smg-swift', summit=id==='carbine-summit';
    const span=small?(swift?100:56):summit?174:118;
    if(stock && !wire){
      rib(8,-11,small?48:76,23,27,wood);
      panel([[12,-39],[22,-39],[x-19,-10],[x-24,0],[16,-19]],26,wood);
      box(13,6,small?39:66,6,28,ink);
    }
    rib(x+1,-19,117,29,28.6,small?wood:metal);
    rib(x+57,-8,52,14,29,ink);box(x+65,-4,31,7,30,steel);
    box(x+64,-4,4,7,31,accent);
    for(let i=0;i<3;i++)vent(x+9+7*i,-13,4,16,30,ink);
    rib(front-6,-20,span,33,28,wood);
    for(let i=0;i<Math.floor((span-10)/14);i++)vent(front+i*14,-13,9,15,30,ink);
    box(front-4,5,span-8,3,30,small?accent:oxide);
    box(x+6,10,span+107,4,22,ink);
    if(!floor)for(let i=0;i<span-5;i+=10)box(front-5+i,14,6,4,22,metal);
    tube(front+span-10,0,7,15,oxide);
    if(swift&&!mods?.optic)rib(x+17,13,83,12,21,steel);
    if(summit)tube(end-64,0,8,10,accent);
    if(item.magazine!==null && !item.magazine?.id?.startsWith('reserve-')){
      box(magX,-42,small?20:32,7,22,accent);
    }
  }
}

// Unique attachment profiles, also used for standalone part inspections.
export function fittingArt(id,{box,tube,stud,panel,lens}){
  switch(id){
    case 'mod-talon':
      tube(0,0,12,11,steel);tube(12,0,29,9,ink);
      for(let i=0;i<3;i++)tube(12+i*10,0,5,13,oxide);
      tube(37,0,3,11,copper);tube(40,0,2,8,ink);break;
    case 'mod-willow':
      tube(0,0,54,10,steel);tube(13,0,32,12,0x776244);
      for(let i=0;i<5;i++)tube(15+i*6,0,3,12.5,ink);
      tube(47,0,4,12,copper);tube(54,0,1,7,ink);break;
    case 'mod-skate':
      box(-7,-8,48,10,23,ink);
      panel([[-5,-8],[35,-8],[36,-24],[27,-27],[1,-16]],20,0x47778d);
      for(let j=0;j<4;j++)box(2+j*7,-15,3,6,22,oxide);
      stud(30,-19,11,3,nickel);break;
    case 'mod-trestle':
      box(-6,-11,42,16,24,ink);
      for(const s of [-1,1]){
        const z=s*15;
        panel([[0,-12],[13,-12],[49,-58],[39,-62]],9,0x748060,z);
        panel([[19,-29],[25,-29],[44,-53],[38,-56]],10,oxide,z);
        box(37,-65,19,9,15,ink,z);
      }
      stud(6,-10,20,8,steel);stud(6,-10,21,4,ink);break;
    case 'mod-watch':
      box(-38,1,73,8,21,ink);tube(-75,24,155,12,0x426266);
      for(const a of [-34,22]){box(a,6,10,31,27,oxide);stud(a+5,11,14,3,steel);}
      tube(-84,24,32,16,ink);tube(-78,24,3,17,steel);
      tube(40,24,45,20,oxide);tube(62,24,5,21,copper);
      tube(77,24,8,22,ink);lens(85,24,20,0xdd8d37);
      box(-10,30,20,17,19,steel);box(-11,43,22,6,22,ink);
      stud(0,24,18,11,ink);stud(0,24,19,8,steel);stud(0,24,20,3,ink);break;
    default:return false;
  }
  return true;
}

// The hand mesh uses metres, with the receiver on the weapon bone. Keep the
// moving magazine on its own bone, even when an empty gun is inspected.
export function heldArt(b,id,g,mods,y,z,bone,magBone) {
  const {sort,metal,wood,len}=g, end=.3+len;
  const color=colors[id], accent=color?'#'+color.toString(16):'#b29465';
  const dark='#192126',steel='#819099';
  const plate=(x,h,w,l,d,c)=>b.box(x,y+h,z,l,d,w,c);
  b.bone=bone;
  if(sort==='pistol'){
    plate(.333,.018,.035,.042,.009,dark);
    plate(.335,.027,.024,.019,.003,accent);
    return;
  }
  plate(.385,.04,.046,.058,.012,dark);
  plate(.39,.052,.036,.025,.005,accent);
  plate(.525,.031,.047,.036,.008,steel);
  if(!mods.some(m=>['mod-stock','mod-wire','mod-fold','mod-ash','mod-cheek'].includes(m))){
    const rear=(sort==='wire'||sort==='short') ? .159 : .115;
    plate(rear,-.04,.049,.091,.031,wood);
    plate(rear-.036,-.055,.053,.022,.051,dark);
  }
  if(!color)return;
  const machine=id==='rifle-hail'||id==='rifle-anvil'||id==='rifle-sleet', pump=sort==='pump';
  const width=machine ? .084 : pump ? .065 : .061;
  const length=Math.min(len-.326,machine?.39:pump?.23:.32);
  const start=pump?.607:.56;
  plate(start+length/2,pump?-.054:-.028,width,length,pump?.046:.066,wood);
  for(let i=0;i<5;i++)
    plate(start+length*(i+.5)/5,pump?-.049:-.019,width+.005,.019,pump?.036:.052,dark);
  if(!pump)plate(start+length/2,.039,.025,length,.009,dark);
  plate(start+length-.025,pump?-.044:-.031,width+.003,.014,pump?.046:.07,accent);
  if(machine){
    plate(.444,.047,.078,.216,.016,wood);
    if(!mods.some(m=>/scope|prism|halo|reflex|port|watch|alpine/.test(m))){
      for(const x of [.362,.513])plate(x,.062,.022,.017,.039,steel);
      plate(.437,.099,.029,.176,.02,dark);
    }
    b.bone=magBone;
    plate(.53,-.103,.12,.17,.031,dark);
    plate(.52,-.098,.122,.084,.018,accent);
    b.bone=bone;
  } else if(id==='rifle-spire'||id==='rifle-cirque'||id==='rifle-ash'||id==='rifle-rampart'){
    b.bar([.42,y+.022,z],[.38,y-.032,z+.062],.018,steel);
    b.box(.38,y-.052,z+.061,.034,.034,.034,dark);
    plate(end-.132,-.015,.034,.092,.03,steel);
  } else if(pump)plate((.56+end)/2,.028,.011,end-.56,.007,metal);
  if(mods.includes('mod-watch')){
    b.bar([.51,y+.088,z],[.59,y+.088,z],.088,dark);
    b.bar([.552,y+.088,z],[.564,y+.088,z],.091,'#ce9146');
  }
  if(mods.includes('mod-trestle')) for(const s of [-1,1])
    b.bar([.62,y-.035,z+s*.019],[.703,y-.135,z+s*.068],.021,steel);
}
