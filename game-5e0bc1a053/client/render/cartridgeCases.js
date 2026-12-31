// The same little open carton is seen from above in a raid and from a
// quarter turn in inventory. All dimensions are illustration units.
// Stock, calibre stencil, load emblem, enamel, paper band and exposed tip.
import {equipmentTools} from './equipment.js';

const paper=0xffedc8, ink=0x0a1017, brass=0xd69949, nickel=0xcbd5d2;
const designs={
  '12g-magnum':    ['shell','12','buck', 0x8d2924,0xffc548,0xd64829],
  '12g-flechette': ['shell','12','dart', 0x135948,0x85ffae,0x218755],
  '12g-ripper':    ['shell','12','claw', 0x47253d,0xff90ac,0xb4365b],
  '12g-ap':        ['shell','12','pierce',0x26335d,0xa3c2ff,0x3343a3],
  '12g-fire':      ['shell','12','flame',0x48272a,0xff9147,0xf24819],
  '20g-magnum':    ['shell','20','buck', 0x885222,0xffe880,0xe0b132],
  '20g-ap':        ['shell','20','pierce',0x234947,0xe8e765,0xdac23e],
  '9mm-ripper':    ['slide','9','claw',0x843737,0xffb39e,0xc56439],
  '45-ripper':     ['slide','.45','claw',0x593345,0xf886a1,0xcca070],
  '45-core':       ['slide','.45','core',0x233954,0x91c8ed,0x687880],
  '10mm-hp':       ['slide','10','cup',0x135264,0x71e3f8,0xba693a],
  '57-hp':         ['slide','5.7','cup',0x545b2b,0xe4eb85,0xbc6734],
  '556-hp':        ['tin','5.56','cup',0x2d5d40,0xafdb81,0xc96935],
  '556-trace':     ['tin','5.56','streak',0x355546,0xff8465,0xed3822],
  '762-trace':     ['tin','7.62','streak',0x452f2d,0xffe27c,0xff5a22],
  '762-fire':      ['tin','7.62','flame',0x64231c,0xff8541,0xe7301e],
  '300-sub':       ['tin','.300','quiet',0x393344,0xb8a4f7,0x34353f],
  '68-ap':         ['tin','6.8','pierce',0x1e4059,0xa1e5f6,0x293043],
  '762-match':     ['slide','7.62','core',0x6f8f4a,0xf4f7d8,0xb98a4e],
  '300wm-match':   ['slide','.300','core',0x8a5fa8,0xf6e6ff,0xb98a4e],
  '300wm-ap':      ['slide','.300','pierce',0x3a2170,0xffd36b,0x34303f],
  '50bmg-ball':    ['tin','.50','core',0xb58a35,0xfff0c4,0xc08a45],
  '50bmg-ap':      ['slide','.50','pierce',0x2a2f36,0xff9a3c,0x2a2d33]
};
export const cartridgeSpans=Object.fromEntries(Object.entries(designs).map(([id,[stock]])=>
  [id,stock==='shell'?.38:stock==='tin'?.36:.31]));

function label(kit,x,y,z,calibre,kind,band){
  const mark=(points,c,h=0)=>kit.face(points.map(([u,v])=>[x+u,y+v,z+h]),c,'polymer');
  const rect=(u,v,w,h,c,d)=>mark([[u-w,v-h],[u+w,v-h],[u+w,v+h],[u-w,v+h]],c,d);
  const dot=(u,v,r,c,h)=>mark(Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5;return [u+Math.cos(a)*r,v+Math.sin(a)*r];
  }),c,h);
  // Large load markings and paired rails replace the hairline lot
  // codes that merged into a pale strip in the small inventory tiles.
  mark([[-26,-3],[22,-3],[26,1],[26,23],[-26,23]],band);
  for(const s of [-1,1]){
    if(kind==='flame'){
      for(const u of [-3,3])mark([[s*19+u-4,-21],[s*19+u,-21],
        [s*19+u+4,-6],[s*19+u,-6]],band);
    }else if(kind==='streak'){
      rect(s*20,-10,5,1.8,paper);rect(s*20,-17,5,1.8,band);
    }else{
      rect(s*23,-13,1.7,8,band);rect(s*18,-13,1,5,paper);
    }
  }

  // Size the uprights to meet each cap. Leave space between neighbouring
  // digits, including the decimal point, when filtering down to 32 px.
  const width=c=>c==='.'?6:c==='1'?9:13;
  const total=[...calibre].reduce((v,c)=>v+width(c),0);
  const scale=Math.min(1.62,48/total);
  const bars=[[0,8.5,5.5,1.5],[4,4.25,1.5,2.75],[4,-4.25,1.5,2.75],
    [0,-8.5,5.5,1.5],[-4,-4.25,1.5,2.75],[-4,4.25,1.5,2.75],[0,0,5.5,1.5]];
  const digits=['012345','12','01643','01623','5612','05623','056432','012','0123456','012356'];
  let cursor=-total/2;
  for(const c of calibre){
    const u=cursor+width(c)/2;
    if(c==='.')rect(scale*u,2,2*scale,2,ink,.21);
    else if(c==='1'){
      rect(scale*(u+1),10,1.8*scale,10,ink,.21);
      rect(scale*(u-2),18,1.2*scale,2,ink,.21);
    }else for(const i of digits[c]){
      let [a,b,w,h]=bars[i];
      if(Math.abs(b)===4.25){
        // Extend uprights when the digit has no crossbar or end cap.
        const middle=digits[c].includes('6')?1.5:0;
        const end=digits[c].includes(b>0?'0':'3')?7:10;
        b=Math.sign(b)*(end+middle)/2;h=(end-middle)/2;
      }
      rect(scale*(u+a),10+b,scale*w,h,ink,.21);
    }
    cursor+=width(c);
  }

  // Load emblems double-code the colours. Split concave forms into
  // convex ink islands so both the rasterizer and WebGL agree.
  const logo=(...p)=>mark(p.map(([u,v])=>[u*1.34,v]),band,.06);
  switch(kind){
    case 'buck':
      for(const [u,v] of [[-5.9,-16],[5.9,-16],[0,-8.7]])dot(u,v,4.4,band);
      break;
    case 'dart':
      for(const u of [-6,0,6])logo([u-2.3,-20],[u+2.3,-20],[u,-5]);
      break;
    case 'claw':
      for(const u of [-6,0,6])logo([u-4,-20],[u-.6,-18],[u+4,-5],[u,-8]);
      break;
    case 'pierce':
      logo([-8,-14],[0,-10],[0,-5]);logo([0,-10],[8,-14],[0,-5]);
      logo([-7,-20],[0,-17],[0,-12]);logo([0,-17],[7,-20],[0,-12]);
      break;
    case 'flame':
      logo([-8,-15],[-5,-20],[4,-20],[8,-15],[7,-14],[-6,-14]);
      logo([2,-14],[7,-14],[7,-10]);
      logo([-6,-14],[2,-14],[1,-4],[-4,-10]);
      mark([[-3,-21],[3,-21],[0,-14]],paper,.31);
      break;
    case 'cup':
      logo([-9,-6],[-6,-17],[-2,-20],[-2,-11]);
      logo([2,-11],[2,-20],[6,-17],[9,-6]);
      dot(0,-8,2.55,paper);
      break;
    case 'core':
      logo([-9,-13],[0,-21],[9,-13],[0,-5]);
      mark([[-4,-13],[0,-17],[4,-13],[0,-9]],ink,.25);
      break;
    case 'streak':
      dot(8,-8.6,4.4,paper);
      logo([-10,-20],[2,-15],[3,-11]);
      logo([-10,-14],[-2,-12],[1,-9]);
      break;
    case 'quiet':
      for(let i=-2;i<=2;i++)rect(i*5,-13,1.75,7-2.45*Math.abs(i),band);
  }
}

// A nested sample sits in the open end of each box. Turning the rim,
// mouth and jacket separately keeps the brass glint as the light moves.
function sample(kit,x,y,z,r,length,tip,stock,kind,calibre){
  let last;
  function ring(level,width,color,finish='satin'){
    const points=Array.from({length:12},(_,j)=>{
      const t=(j+.5)*Math.PI/6;
      return [x+r*width*Math.cos(t),y+length*level,z-r*width*Math.sin(t)];
    });
    if(last)kit.join(last,points,color,finish);
    else kit.face([...points].reverse(),brass,'satin');
    last=points;
  }
  ring(0,.94);ring(.032,1,brass);ring(.058,.84,0x845324);ring(.075,.95,brass);
  if(stock==='shell'){
    ring(.27,.95,brass);ring(.29,.89,0xffdc81);
    ring(.81,.89,tip,'polymer');ring(.86,.89,paper);ring(.95,.89,tip,'polymer');
    ring(.995,.81,tip);ring(1,.48,0x863d27);
  }else{
    const tin=stock==='tin'||calibre==='5.7';
    ring(tin?.53:.61,.92,brass);
    if(tin){ring(.61,.62,0xf6c966);ring(.68,.62,brass);}
    ring(.69,tin?.53:.83,0x935323);
    ring(tin?.85:.87,tin?.41:.77,kind==='core'?nickel:0xb45e32);
    ring(.98,tin?.16:.56,tip);
    if(kind==='cup'||kind==='claw'){
      ring(1,tin?.11:.39,0xf6b573);ring(.95,tin?.09:.33,0x6c3522);
    }
  }
  kit.face(last,kind==='cup'||kind==='claw'?ink:tip,'satin');
}

export function cartridgeCase(id){
  if(!Object.hasOwn(designs,id))return null;
  const [stock,calibre,kind,body,band,tip]=designs[id];
  const kit=equipmentTools(),{box}=kit;
  const shell=stock==='shell', tin=stock==='tin',small=calibre==='20';
  const h=shell?(small?78:88):tin?71:62;
  const depth=shell?32:tin?23:21;
  const w=shell?68:64,x=-50+w/2;
  const right=x+w/2;
  const well=100-w;
  box(0,0,-depth/2+2,100,h,4,shell?0x927754:0x343f44,2);
  box(x,0,0,w,h,depth,body,tin?4:2,tin?'satin':'polymer');
  const top=depth/2;
  for(const s of [-1,1]){
    box(right+well/2,s*(h/2-2),-1,well,4,depth-3,tin?nickel:paper,1);
    if(tin){
      box(x,s*(h/2-3),top,52,3.3,2,nickel,1,'satin');
      box(x+s*(w/2-3),0,top,2.4,48,2,body,1,'satin');
    }else if(shell){
      box(x,s*(h/2-5),.4,w,9,depth+1,s>0?band:ink,1.8,'cloth');
      box(x,s*(h/2-9.7),top+.24,w-9,1.7,.75,paper);
    }else{
      box(x+s*(w/2-3),0,top,3,h-6,1.5,band,1);
    }
  }
  if(tin)box(x,-h/2+2,top+1.5,15,5,3,brass,1,'satin');
  if(shell)box(x,h/2-10,top+.8,15,6,1.8,ink,1.2);
  const n=shell?1:2,spacing=well/n;
  const radius=shell?(small?10:12):tin?(calibre==='5.56'?4.4:5.1):
    calibre==='5.7'?5.6:calibre==='.45'?7.25:6.5;
  const length=h-(shell?15:tin?13:calibre==='5.7'?14:calibre==='.45'?25:22);
  for(let i=0;i<n;i++){
    const u=right+spacing*(i+.5),v=-length/2+(i?1:-1);
    box(u,0,-top+4,spacing-2,h-10,2,ink,1);
    sample(kit,u,v,-top+5+radius,radius,length,tip,stock,kind,calibre);
  }
  box(48.8,0,-2,2.4,h-8,depth-5,body,.9);
  label(kit,x,0,top+.19,calibre,kind,band);
  // Reinforced side, pull tab and paired paper seals. Readable on a
  // tipped case without blocking its bold top-panel symbols.
  if(shell){
    for(let j=0;j<4;j++)box(x-21+4*j,-26,top+.13,2,2,.3,band);
    box(x+15,-26,top+.13,15,2,.3,band);
  }else if(!tin){
    box(x,-26,top+.2,16,4,.8,paper,1);
    box(x,-26,top+.65,7,1,.4,ink);
  }
  for(const s of [-1,1]){
    box(-50.15,s*(h/2-7),0,.45,3,depth-3,band);
    if(!tin)box(x+s*20,h/2+.22,-2,9,.5,depth-6,body);
  }
  return kit.faces;
}
