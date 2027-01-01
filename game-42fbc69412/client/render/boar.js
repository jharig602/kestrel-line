// Boar 12. The welded top rib and long tubular magazine follow the
// established pump rig. A red enamel slide wraps the actual palm target.
export function boar(t,{loft,pin,stamp,trigger}){
  const {tube,box,panel,attach,studio,floor}=t;
  const ink=0x15181b,black=0x262729,iron=0x36383b,steel=0x696d74;
  const red=0xa53c31,oxide=0x612822,lacquer=0xc35944,nickel=0xa2a7a8;
  if(!attach('stock')){
    loft([[0,-1,-50,9.84],[4,1,-54,11.88],[13,1,-53,12.24]],black,'rubber');
    loft([[9,-1,-51,10.96],[19,2,-50,12.61],[73,4,-31,13.44],[119,-4,-23,11.92],
      [146,-6,-23,10.64],[166,-2,-21,11.75]],oxide,'wood');
    panel([[22,-8],[71,-4],[98,-14],[78,-21],[23,-36]],27.22,0x7d4432,0,false,'check');
    panel([[124,-9],[159,-5],[166,-19],[152,-26],[130,-19]],23.54,iron);
    pin(22,-39,11.92,3.51,nickel);pin(144,-16,12.07);
    if(studio)for(let j=0;j<7;j++)box(.51,-44+j*6.33,2.83,2.14,21,iron);
  }
  loft([[157,1,-17,9.32],[168,11,-22,12.46],[246,12,-23,13.72],
    [280,8,-21,12.93],[296,5,-16,11.84]],iron,'satin',.47);
  panel([[151,-10],[187,-17],[190,-28],[177,-73],[147,-72],[143,-62]],22.81,black);
  panel([[158,-24],[182,-26],[171,-67],[149,-66],[146,-56]],23.71,oxide,0,false,'check');
  box(146,-75,33,5.24,24.31,black);pin(161,-55,12.14,2.39);
  box(183,-42,41,3.54,9,iron);panel([[221,-40],[232,-22],[238,-22],[226,-42]],9.04,iron);
  trigger(203,-23);
  box(177,-17,99,2.43,26.86,steel);
  box(215,-8,55,13,27.74,ink);
  let actionStart=t.faces.length;
  box(223,-6.71,41,10.26,28.14,steel);
  box(225,-1,36,2.16,28.49,nickel);
  const reach=studio?17:floor?16:16.55;
  box(227,-5,9,6,2*reach,black);box(222,-4.34,18,3.7,2*reach,steel);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  stamp('boar',171,-8.84,13.22,7.82,black);
  pin(174,-15,13.37,2.61);pin(276,-12,13.27,2.76,nickel);
  tube(283,0,250.31,8.88,steel,0,'satin');
  tube(282,-17,223,7.18,iron);tube(492,-17,17,8.13,steel);tube(506,-17,6,8.29,black);
  tube(508,-17,2,8.67,red);
  // Split tip band leaves the two narrow tubes individually readable.
  for(const u of [292,466]){
    tube(u,0,7.53,10.11,black);tube(u,-17,7.51,8.63,black);box(u,-15,7.54,12,15.77,iron);
  }
  box(287,10,229,3,6.77,black);
  for(let i=0;i<7;i++)box(288+35.85*i,6,7.81,5.12,6.23,iron);
  box(504,12,10,4.99,4.16,iron);box(505,15,7,2,4.21,lacquer);
  actionStart=t.faces.length;
  loft([[298,-8,-23,10],[308,-6,-30,13.24],[329,-6,-32,14.22],
    [416,-6,-32,14.24],[438,-7,-31,13.81],[447,-11,-24,10.57]],red,'satin',.58);
  for(let j=0;j<11;j++){
    const u=323+9.33*j;
    panel([[u,-11],[u+4.52,-11],[u+2,-28],[u-2.47,-28]],28.72,oxide);
    if(studio)panel([[u+3.51,-12],[u+4.64,-12],[u+2.43,-26],[u+1.27,-26]],28.91,lacquer);
  }
  box(315,-12,116,2.19,28.17,lacquer);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
  tube(514,0,8,9.63,iron);tube(522,0,10,9.72,black);
  if(!attach('muzzle')){
    tube(532,0,3.31,9.83,nickel);tube(535.23,0,studio?2.04:.77,6.78,ink);
  }
}
