// Cairn Guide. The open loop and ribbed forepiece follow the original
// armature. The shared stock, sight and shoe transforms remain in fieldModel.
export function cairn(t,{loft,pin,stamp,trigger,crown}){
  const {studio,floor,attach,box,tube,panel}=t;
  const ink=0x191f20,rubber=0x252b2a,steel=0x6f7979,iron=0x394346;
  const green=0x506852,sage=0x758771,moss=0x354c40,blaze=0xd18538,alloy=0x9ca8a3;
  if(!attach('stock')){
    loft([[0,-2,-44,9.93],[3,1,-49,11.84],[13,2,-49,12.04]],rubber,'rubber');
    loft([[10,.35,-16,11.84],[19,3.14,-15,12.16],[82,4.96,-12,12.72],
      [128,1,-16,11.82],[164,1,-21,11.45]],green,'polymer');
    panel([[11,-46],[12,-6],[28,-5],[32,-34],[21,-48]],21.3,moss);
    panel([[14,-47],[20,-35],[109,-24],[112,-33],[30,-48]],15.72,green);
    panel([[105,-25],[153,-7],[163,-19],[110,-33]],15.83,green);
    panel([[98,-12],[151,.2],[163,-12],[142,-25],[125,-29]],21.61,moss);
    loft([[27,2,-9,11.77],[36,6,-8,13.16],[91,6,-6,13.24],[108,2,-7,11.88]],rubber,'rubber');
    box(49,-10.61,36,2.58,25.59,blaze);
    pin(20,-36,11.52,3.24,alloy);pin(132,-13,11.73,2.76);
    if(studio)for(let i=0;i<6;i++)box(.57,-41+6.65*i,3.86,2.7,22.71,iron);
  }
  // Tapered hard shell with silver slide and recessed name plate.
  loft([[155,1,-16,10.71],[168,10,-22,12.84],[192,12,-23,13.36],
    [260,12,-23,13.64],[282,8,-21,12.97],[291,4,-16,11]],green,'satin',.47);
  loft([[147,-59,-72,10.56],[151,-33,-74,11.59],[163,-13,-71,12.02],
    [181,-16,-52,11.54],[192,-19,-26,9.69]],moss,'polymer');
  panel([[150,-61],[161,-28],[181,-29],[168,-67],[153,-68]],24.23,rubber,0,false,'check');
  box(146,-75,27,5.81,23.27,iron);
  pin(161,-56,12.39,2.18,steel);
  panel([[180,-41],[181,-38],[215,-38],[220,-41]],9,iron);
  panel([[215,-39],[225,-21],[231,-21],[220,-41]],9.2,iron);
  trigger(203,-23);
  stamp('cairn',172,-8.23,13.4,7.24,moss);
  box(171,-16.43,93.61,1.89,26.3,sage);
  box(216,-9,54,14,27.37,ink);
  let actionStart=t.faces.length;
  box(221,-7.56,39,10.37,27.89,steel);
  box(224,-1.2,34,2.71,28.34,alloy);
  const half=studio?17:floor?16:16.55;
  box(229,-6,9,5,2*half,ink);box(226,-5.48,16,3.76,2*half,steel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  pin(276,-10,13.4,2.29,alloy);pin(180,-15,13.34,2.29,steel);
  if(!attach('optic')){
    box(189,10,57,4.1,15.37,iron);
    box(191,13,13,4,12,steel);box(192,15,8,2,6,sage);
  }
  tube(281,0,122,8.31,steel,0,'satin');
  tube(281,-17,116,7.46,iron);
  tube(392,-17,8.43,8.21,rubber);tube(394,-17,2,8.62,blaze);
  for(const x of [287,381]){
    tube(x,0,7.31,9.81,iron);tube(x,-17,7.39,8.18,ink);
    box(x,-17,7.31,16.1,14.91,iron);
  }
  box(288,9,103,2.33,6.13,iron);
  for(let i=0;i<5;i++)box(294+21*i,6,7.05,3.97,5.74,steel);
  box(381,10.58,10,4.42,4.77,iron);box(383,14,6,3,4.11,blaze);
  tube(393,0,attach('muzzle')?10:11.21,9.14,iron);crown(studio?407.27:406,9.57);
  actionStart=t.faces.length;
  loft([[288,-10,-24,10],[296,-6,-29,12.56],[308,-6,-31.67,13.43],
    [350,-6,-31.67,13.43],[364,-7,-33,14.28],[371,-11,-26,11.46]],green,'polymer',.57);
  for(let i=0;i<7;i++){
    const u=305+i*7.48;
    panel([[u,-11],[u+4.3,-11],[u+1.46,-28],[u-2.9,-28]],27.27,moss);
    if(studio)panel([[u,-12],[u+1.37,-12],[u-1.46,-26],[u-2.7,-26]],27.52,sage);
  }
  box(355,-26,4.63,15.66,28.35,blaze);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
}
