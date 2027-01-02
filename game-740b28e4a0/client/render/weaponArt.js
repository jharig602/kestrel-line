// Cosmetic profiles shared by the field, armory and floor. Item data owns availability.
export const profiles = {
  // Stand-ins until these have models of their own.
  'carbine-nightmail': [398,0x6f2f2a,0x4e565c,70,'rail'],
  'smg-lowtide': [372,0x3f6d63,0x6b7a78,74,'compact'],
  'shotgun-highwater': [548,0x3b2a22,0x59666a,0,'pump'],
  'rifle-oldgrowth': [506,0x4a3323,0x55614c,40,'hunter'],
  'rifle-foolsgold': [432,0x3d3a36,0xa6a79f,52,'hunter'],
  'carbine-callsign': [440,0x69726f,0x4b555b,56,'rail'],
  'smg-roomservice': [286,0x5c1f24,0x3d4f66,62,'wire'],
  'rifle-lockdown': [486,0x3c536b,0x6d767b,64,'rail'],
  'carbine-tern': [448,0x9aa4a4,0x3a4247,60,'rail'],
  'pistol-hornet': [188,0x8a6a2c,0x3b4045,26,'pistol'],
  'carbine-moth': [452,0x7a6a55,0x5d5a52,56,'rail'],
  'rifle-saddler': [496,0x7a4528,0x4a5258,0,'pump'],
  'rifle-boulder': [556,0x7c7f7a,0x50575a,86,'rail'],
  'shotgun-sluice': [488,0x4d6470,0x7d878b,66,'rail'],
  'shotgun-thresher': [512,0x3f4247,0xa07a3e,78,'rail'],
  'shotgun-plover': [452,0x9a7448,0x6b7478,58,'rail'],
  'pistol-needle': [181,0x3d5a63,0x59636b,0,'pistol'],
  'smg-stoker': [318,0x6d4a35,0x4a4f52,80,'compact'],
  'carbine-bearing': [446,0x5c6b52,0x5b6468,66,'rail'],
  'rifle-lantern': [506,0xa9986b,0x656c70,60,'rail'],
  'rifle-curlew': [520,0xb98a4e,0x4b565f,24,'hunter'],
  'rifle-thistle': [566,0x5a3626,0x555b60,20,'hunter'],
  'rifle-skua': [548,0x67756a,0x434b4f,41,'hunter'],
  'rifle-gannet': [628,0xcfc5ab,0x575f63,52,'hunter'],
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
  'shotgun-sluice':0x8fb9c9, 'shotgun-thresher':0xe2a94e, 'shotgun-plover':0xdcbc86, 'pistol-needle':0x86c5cf,
  'smg-stoker':0xe08a4b, 'carbine-bearing':0xbcd094, 'rifle-lantern':0xf0dc9a,
  'rifle-curlew':0xf2c98a, 'rifle-thistle':0xb99ad6, 'rifle-skua':0xa9c9b4, 'rifle-gannet':0xefe7cf,
  'carbine-nightmail':0xe06a4e,
  'smg-lowtide':0x8fd6c4,
  'shotgun-highwater':0x86b9b0,
  'rifle-oldgrowth':0xa9bf7c,
  'rifle-foolsgold':0xe2c65a,
  'carbine-callsign':0xd8dcc8,
  'smg-roomservice':0xe0b964,
  'rifle-lockdown':0x9db7cf,
  'carbine-tern':0xe3ecec,
  'pistol-hornet':0xf0c04a,
  'carbine-moth':0xcdb994,
  'rifle-saddler':0xd9a065,
  'rifle-boulder':0xc9ccc2,
};

// Model the signature parts as convex castings. The bench builds both sides,
// so every inset and fastening also reads on the reverse view and floor loot.
export function detailing(item, {box, panel, tube, stud}, {x,front,end,kind,metal,wood,depth,magX,wire,synthetic,faces,markMag},floor) {
  const {id,mods}=item, accent=colors[id]??(synthetic?0xa8bcb0:copper);
  const short=['pistol','wheel','stub','twin'].includes(kind);
  const vent=(a,y,w,h,d=30,c=ink)=>panel([[a,y],[a+3,y+h],[a+w+3,y+h],[a+w,y]],d,c);
  const rib=(a,y,w,h,d,c)=>panel([[a,y+3],[a+3,y],[a+w-3,y],[a+w,y+3],[a+w,y+h-3],[a+w-3,y+h],[a+3,y+h],[a,y+h-3]],d,c);
  const pin=(a,y,z=16)=>{
    stud(a,y,z,2.6,steel);
    if(!floor)stud(a,y,z+.55,1.24,ink);
  };
  if(!short){
    pin(x+19,-15);pin(x+93,-16);
    if(!mods?.muzzle)tube(end-11,0,2,kind==='pump'||kind==='double'?9.4:7.5,steel);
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
  // A silencer that is part of the gun: a sleeve over the barrel, ringed where it unscrews.
  const sleeve={'smg-lowtide':0x2f5149,'rifle-oldgrowth':0x46523a,'carbine-moth':0x5f5444}[id];
  if(sleeve){
    const long=Math.max(70,end-front-118);
    tube(end-long-4,0,long,10.6,sleeve);tube(end-long-7,0,5,11.6,ink);tube(end-8,0,5,11.4,steel);
    for(let i=0;i<3;i++)tube(end-long+14+i*9,0,2.4,11.1,ink);
  }
  // What moves when it fires.
  const bolt=(draw)=>{const from=faces.length;draw();for(let i=from;i<faces.length;i++)faces[i].stroke=true;};
  const stock=!mods?.stock, machine=id==='rifle-hail'||id==='rifle-sleet'||id==='rifle-anvil'||id==='rifle-boulder';
  if(machine){
    const heavy=id==='rifle-anvil'||id==='rifle-boulder';
    // Large articulated feed cover and rear latch, with a stamped belt box.
    rib(x+3,-18,112,27,30,heavy?0x535a49:0x406274);
    rib(x+11,-11,86,15,32,ink);
    bolt(()=>box(x+15,-7,46,7,33,metal));
    for(let i=0;i<4;i++)vent(x+68+6*i,-8,3,9,34,accent);
    box(x+6,9,108,7,25,oxide);
    const span=heavy?163:130;
    tube(front+span-7,0,14,15,oxide);
    tube(front+span+6,0,4,13,accent);
    for(let i=0;i<5;i++)tube(front+span+13+i*7,0,3,9,steel);
    if(item.magazine!==null){
      const m=faces.length;
      const h=depth+(item.magazine?.id?.startsWith('reserve-')?27:item.magazine?.id?.startsWith('long-')?14:0);
      rib(magX-20,-h-15,76,h,53,wood);
      box(magX-21,-h-20,78,8,55,ink);
      for(let i=0;i<3;i++)box(magX-11+i*23,-h-9,6,h-12,55,oxide);
      box(magX-18,-45,72,14,56,ink);
      box(magX-13,-42,24,7,57,accent);
      markMag(m);
    }
    if(!heavy){
      rib(front+13,-23,84,12,32,oxide);
      box(front+21,-20,57,4,33,accent);
    }
  } else if(id==='rifle-spire'||id==='rifle-cirque'||id==='rifle-ash'||id==='rifle-rampart'){
    const alpine=id==='rifle-cirque'||id==='rifle-ash', span=alpine?138:161;
    tube(x+5,6,110,9,alpine?metal:steel);
    box(x+17,-7,63,9,30,ink);
    tube(x+31,-2,44,3,metal,14);
    panel([[x+45,1],[x+50,1],[x+37,-22],[x+30,-22]],6,steel,19);
    panel([[x+24,-23],[x+30,-28],[x+41,-24],[x+39,-17],[x+28,-15]],12,ink,20);
    for(let i=0;i<3;i++)tube(front+span+i*6,0,3,9,i===1?accent:oxide);
    tube(end-59,0,31,6,steel);tube(end-53,0,3,7,accent);
  } else if(id==='shotgun-alder'||id==='shotgun-weir'||id==='shotgun-boar'||id==='shotgun-highwater'||id==='rifle-saddler'){
    const alder=id==='shotgun-alder';
    rib(x+3,-22,93,30,28,alder?0x875132:0x35433d);
    rib(x+44,-7,49,13,29,ink);
    bolt(()=>box(x+49,-4,30,6,30,metal));
    box(x+78,-3,6,5,31,copper);
    for(const offset of [14,29])pin(x+offset,-11);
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
    const small=kind==='wire'||kind==='compact', summit=id==='carbine-summit';

    rib(x+1,-19,117,29,28.6,small?wood:metal);
    rib(x+57,-8,52,14,29,ink);bolt(()=>box(x+65,-4,31,7,30,steel));
    box(x+64,-4,4,7,31,accent);
    for(let i=0;i<3;i++)vent(x+9+7*i,-13,4,16,30,ink);
    if(summit)tube(end-64,0,8,10,accent);
    if(item.magazine!==null && !item.magazine?.id?.startsWith('reserve-')){
      const m=faces.length;
      box(magX,-42,small?20:32,5,22,accent);
      markMag(m);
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
