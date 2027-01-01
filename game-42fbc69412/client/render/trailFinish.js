// One paint pass at map load. The road clip in roadPaint keeps every mark
// underneath asphalt. Use the same world coordinates as the path spline.
export function trailFinish(g,points,r,ice){
  const pigment=ice?['#273e5585','#46576e66','#eef8ff8f','#a0b6c460']:
    ['#3c2a177d','#583f266f','#e4c7968f','#8e7d4f64'];
  const width=Math.min(2.23,Math.max(.27,r-.08));
  g.save();
  g.lineCap='round';
  g.setLineDash([]);
  for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[u,v]=points[j];
    const length=Math.hypot(u-x,v-y);
    // Slip the breaks between the impressions around bends. Leave the
    // last four metres clear so paths taper back into the landscape.
    const end=length-(j===points.length-1?4:1.8);
    if(end<3)continue;
    let state=(Math.imul(x+113,71237)^Math.imul(y+17,7393)^Math.imul(j,1097))>>>0;
    const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
    g.save();
    g.translate(x,y);
    g.rotate(Math.atan2(v-y,u-x));
    const phase=rand()*6.28;
    for(let t=1.6;t<end-.9;t+=.85+1.4*rand()){
      const arc=Math.sin(.43*t+phase)*.053;
      const reach=Math.min(end-t,.56+2.3*rand());
      const side=rand()<.5?-1:1;
      // Short, irregular polished runs with one raised edge in side light.
      const track=width*(.38+.2*rand())*side;
      for(let layer=0;layer<2;layer++){
        const k=track+layer*.084*side;
        g.strokeStyle=pigment[layer?2:1];g.lineWidth=layer?.053:.19;
        g.beginPath();g.moveTo(t,k);
        g.quadraticCurveTo(t+reach*.46,k+arc,t+reach,k+arc*.38);g.stroke();
      }
      // Loose angular chips, a compressed gap and darker crushed soil.
      for(let i=0;i<6;i++){
        const at=t+rand()*reach;
        const rim=(rand()>.27?side:-side)*width*(.64+rand()*.27);
        const span=.035+.145*rand();
        g.fillStyle=pigment[i%4];
        g.fillRect(at,rim,span,.045+.069*rand());
      }
    }
    g.restore();
  }
  g.restore();
}
