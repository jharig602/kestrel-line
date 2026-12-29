// Cargo deck under Dry Dock 9. Folded covers park against the fore
// and aft coamings, clear of the spreader hanging over (200, 37).
import {box,envelope,sides,eaveIce} from './blackpineJoinery.js';
import {faces,can,disk,frost,iron,cream,tin} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';

const primer='#863929',orange='#b55b31',yellow='#d59738',rubber='#293336',blue='#45626c';
function hatch(model,x,z,h){
  const {bits}=model;
  for(const k of sides){
    const edge=z+k*3.59;
    box(bits,x,h,edge,11.512,.684,.208,primer);
    box(bits,x,h+.669,edge,11.631,.119,.314,tin);
    box(bits,x+k*5.644,h,z,.182,.677,7.225,primer);
    box(bits,x+k*5.644,h+.687,z,.268,.098,7.416,tin);
    // Two layers of stacked folding covers. Each panel has separate
    // end shoes, drainage ribs and a hinge line along the outer edge.
    for(let j=0;j<2;j++){
      const H=h+.812+j*.226,Z=edge-k*.229;
      box(bits,x,H,Z,11.491,.184,1.593,j?orange:primer);
      for(let i=-8;i<=8;i++)box(bits,x+i*.666,H+.181,Z,.128,.076,1.568,primer);
      for(const s of sides)box(bits,x+s*5.788,H-.027,Z,.156,.279,1.644,rubber);
    }
    frost(model,x,h+1.263,edge-k*.229,11.501,1.592,.164);
    for(let i=-6;i<=6;i++){
      box(bits,x+i*.847,h+.774,edge+k*.61,.541,.177,.156,yellow);
      box(bits,x+i*.847,h+.891,edge+k*.629,.25,.213,.097,iron);
    }
    for(let j=-3;j<=3;j++){
      const X=x+k*6.336,U=z+j*1.302;
      box(bits,X,h+.086,U,.592,.286,.613,yellow);
      can(bits,X,h+.394,U,.423,.374,iron);
      can(bits,X,h+.569,U,.557,.122,tin);
    }
  }
  // Weathered freight cases secured in the well below the raised edge.
  for(let i=-2;i<=2;i++){
    const X=x+i*2.139,H=h+.794+.273*Math.sin(i*1.48);
    const colour=[blue,primer,'#a58057','#72847a',orange][i+2];
    box(bits,X,h+.048,z,2.033,H-h-.048,4.951,colour);
    for(const k of sides){
      box(bits,X+k*.936,H-.017,z,.133,.088,4.948,tin);
      box(bits,X,H-.027,z+k*2.382,2.019,.1,.143,tin);
      box(bits,X+k*.556,H+.014,z,.118,.072,4.989,rubber);
      box(bits,X,H+.022,z+k*1.392,2.074,.081,.127,rubber);
    }
    for(let j=-3;j<=3;j++)box(bits,X+j*.216,H-.017,z,.073,.067,4.594,colour);
    frost(model,X,H+.071,z,2.058,4.936,.175);
  }
}
export function harborHold(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,h=4.818;
  const {bits,skin}=model;
  model.steel=true;
  faces(map,p,a,h,primer,cream,iron,f=>{
    const {trim,y,L,level,bays,beam,turn,front,fill}=f;
    trim(0,y+1.976,.108,L,.131,.199,cream);
    for(const {door,glass,width,u} of bays){
      if(door){
        for(let j=-3;j<=3;j++)trim(u+j*.288,y+1.941,.246,.281,.096,.041,j%2?iron:yellow);
        continue;
      }
      if(glass)continue;
      const n=Math.max(1,Math.round(width/1.483));
      for(let j=0;j<n;j++){
        const U=u+width*((j+.5)/n-.5);
        trim(U,y+.246,.091,width/n-.154,1.491,.083,orange);
        trim(U,y+.307,.143,width/n-.293,1.349,.052,primer);
        if(turn&&level){
          fill(model.panes,U,y+.991,.182,.583,.376,.059,'#405a63');
          for(const k of sides)trim(U,y+1.141+k*.195,.226,.714,.078,.102,cream);
        }
      }
      if(!level&&front&&width>3){
        const U=u-.376;
        disk(bits,x+U,y+1.125,z+d/2+.212,1.116,.172,iron);
        disk(bits,x+U,y+1.125,z+d/2+.314,.884,.083,yellow);
        for(let i=0;i<4;i++){
          const t=i*Math.PI/4;
          beam([U-.41*Math.cos(t),1.125-.41*Math.sin(t),.384],[U+.41*Math.cos(t),1.125+.41*Math.sin(t),.384],.068,iron);
        }
        disk(bits,x+U,y+1.125,z+d/2+.407,.213,.096,tin);
      }
    }
    if(!level)return;
    trim(0,h-.292,.064,L,.299,.168,blue);
    for(let k=0;k<=L;k++)trim(k-L/2,h+.037,.043,.071,.956,.07,cream);
    for(const Y of [.479,.918])trim(0,h+Y,.041,L+.097,.072,.084,cream);
  });
  box(skin,x,h-.07,z,w+.238,.144,d+.288,blue);
  depositGrid(model,56,44,false,(u,v)=>{
    const A=u-.5,B=v-.5;
    return {base:[x+A*(w+.211),h-.014,z+B*(d+.261)],depth:.17+.038*Math.sin(17*A+11*B)};
  });
  hatch(model,x,z,h);
  eaveIce(bits,x,z,w/2+.118,d/2+.139,h-.031);
  return model;
}
