import { legend } from './metalwork.js';

// Border-issue Line. Work in the original 434-unit rig with the rear hand
// at 152, the magazine at 208 and the bore on +X. Scene lights cast shadows.
export function lineCarbine({faces,box,panel,stud,tube,studio,stock,muzzle}){
  const blue=0x39434b, black=0x151a1e, steel=0x515b60, nickel=0x898d89;
  const walnut=0x95542f, oil=0x754328, ox=0x262a2d, leather=0x553527;
  // Sweep a rounded section through profile stations. The changing
  // width gives the comb, wrist and fore-end their own silhouette from above.
  function shell(stations,color,material='satin',power=.51){
    const n=studio?20:12;
    const shape=v=>Math.abs(v)<1e-10?0:Math.sign(v)*Math.pow(Math.abs(v),power);
    let last;
    for(const [x,top,bottom,half] of stations){
      const ring=Array.from({length:n},(_,i)=>{
        const a=i*2*Math.PI/n;
        return [x,(top+bottom+(top-bottom)*shape(Math.sin(a)))/2,half*shape(Math.cos(a))];
      });
      const face=(pts)=>faces.push({pts,color,material,grain:material==='wood'});
      if(!last)face(ring);
      else for(let i=0;i<n;i++){
        const j=(i+1)%n;
        face([last[i],ring[i],ring[j],last[j]]);
      }
      last=ring;
    }
    faces.push({pts:last.slice().reverse(),color,material,grain:material==='wood'});
  }

  if(!stock){
    shell([[0,-2,-52,8],[1.6,1,-56,10],[7,2,-56,11.4]],ox,'rubber');
    shell([[7,2,-56,11.5],[9,2.4,-55.6,11.5]],steel);
    shell([[9,2.4,-55.6,11.5],[14,3.6,-54.6,12.3],[41,4,-44,12.7],
      [73,3.3,-32,12.4],[85,2.8,-28.3,11.7],[91,-1.6,-27.1,10.4],
      [103,-4,-26.6,9.7],[114,-4.7,-27,9.5],[129,-4,-24.2,10.6],
      [134,-4,-23,10.4]],walnut,'wood',.69);
    // Oiled cheek swell, following the comb rather than a flat applique.
    shell([[13,1,-28,8],[22,2.8,-25,12.4],[32,3,-22.7,13.6],
      [65,3,-16.4,13.2],[80,2,-13,11.8],[87,-2,-12.7,9]],walnut,'wood',.77);
    box(29,-48,12,3.6,8,ox);
    box(31,-52,2.1,6,3,steel);box(39,-52,2.1,6,3,steel);
    box(31,-53,10,1.6,3,steel);
    if(studio){
      for(let i=0;i<9;i++)box(-.26,-47+i*5.1,1.6,1.35,16,black);
      stud(27,-34,12.3,3.5,oil);stud(27,-34,12.56,2.45,steel);
      box(25.3,-34.4,3.5,.78,25.3,black);
    }
  }

  // Tapered butt socket, stamped receiver and rolled dust cover.
  shell([[127,-4,-24,10.8],[129,-2,-24.5,11.2],[137,-1,-24,11.7]],ox);
  panel([[132,1],[139,6],[252,6],[256,-2],[255,-19],[246,-23.3],[142,-23.3],[132,-18]],23.8,blue);
  panel([[134,1],[142,10],[150,11.3],[243,11.3],[253,6],[253,.5]],20,ox);
  shell([[136,4,.6,8],[145,10.6,-.75,11],[155,11.6,-1,11.4],
    [224,11.6,-1,11.4],[236,10.4,0,11],[242,6,.1,10]],steel,'satin',.7);
  box(136,-1.75,110,1.55,24.7,ox);
  box(137,-1.2,101,.65,24.95,nickel);
  for(const x of [153,180,205]){
    shell([[x,11.7,1.3,11.2],[x+1.3,12.4,1.3,11.95],[x+3.6,11.6,1.3,11]],steel,'satin',.7);
  }
  box(131,1,9,3,8,steel);
  // Asymmetric controls. The bolt runs only on the right-hand side.
  panel([[186,-6],[191,3.2],[228,4],[239,1],[236,-6.8]],2.1,black,11.85);
  let actionStart=faces.length;
  panel([[206,-5.8],[211,2.9],[232,2.5],[236,-.2],[233,-5.8]],2.4,nickel,12);
  box(209,-4.8,23,2.6,2.5,steel,12.4);
  panel([[207,-4],[202,-1],[204,2],[213,.4],[213,-4]],10,steel,16.6);
  box(202,-3,6,4.3,4,blue,22.7);
  for(let i=actionStart;i<faces.length;i++)faces[i].stroke=true;
  panel([[153,-13],[205,-7.6],[207,-10.4],[157,-18],[153,-17]],2.2,ox,12.15);
  box(199,-10,9,2.2,5,steel,14.4);box(192,-13,2,1.65,1,0xb44424,12);
  panel([[144,-10],[150,-6],[207,-6],[201,-14],[149,-14]],3,ox,-12.9);
  box(149,-10,52,2,3.4,steel,-13.35);
  for(const [x,y,r] of [[139,-7,1.7],[143,-17,1.9],[156,-15,3],[180,-17.7,1.9],[242,-9,2.1],[248,-15,2.1]]){
    stud(x,y,13.55,r,ox);
    if(studio)stud(x,y,13.8,r*.64,steel);
  }
  for(const side of [-1,1]){
    const u=213,v=-16,width=19,height=4.4,d=12.7*side;
    box(u-1,v-1,width+2,height+2,1.2,ox,12*side);
    const pts=[[u,v,d],[u+width,v,d],[u+width,v+height,d],[u,v+height,d]];
    faces.push({pts:side>0?pts:pts.reverse(),color:ox,stamp:{u,v,width,height,side,letters:legend('line')}});
  }

  // An open guard, thin curved trigger and checkered phenolic grip.
  panel([[141,-20],[169,-21],[163,-30],[139,-31]],21,ox);
  panel([[143,-26],[166,-27],[148,-75],[124,-74],[124,-68]],20,leather,0,false,'check');
  panel([[124,-69],[150,-71],[148,-76],[124,-75],[122,-73]],21,ox);
  if(studio){
    panel([[144,-32],[161,-32],[148,-67],[130,-66]],20.8,0x402b22,0,false,'check');
    stud(147,-46,10.8,2.4,ox);box(145.6,-46.4,2.8,.75,22,nickel);
  }
  box(157,-41.8,34,2.2,9,ox);
  panel([[188,-41.8],[194,-39],[199,-22],[195,-22]],9,ox);
  panel([[173,-22],[178,-22],[173,-30],[170,-32]],5,steel);
  panel([[170,-31],[172,-29],[176,-36],[174,-36]],5,steel);
  panel([[196,-21],[206,-21],[201,-34],[197,-34]],11,blue);
  panel([[204,-20],[249,-20],[244,-26],[208,-25]],24.3,ox);

  // Rear ladder, gas tube and two separate pieces of lacquered wood.
  tube(246,0,178,4.65,ox);
  panel([[234,4],[239,13],[251,13],[258,7],[258,-3],[238,-3]],21,blue);
  box(225,13,27,2.8,10,ox);box(234,12,6,5,16,steel);
  for(const s of [-1,1])box(224,14,5,5,4,ox,s*4);
  tube(252,9,102,5.7,steel);
  shell([[252,7,-16,10],[256,5,-18,12],[264,3,-19,13],[294,2,-20,13.7],
    [324,2,-19,13.3],[339,3,-17,12],[342,4,-14,10]],walnut,'wood',.61);
  shell([[258,14,6,8.4],[262,16,5.4,10],[272,16.7,5,10.7],[321,16.7,5,10.7],
    [329,15.6,5.6,10],[334,14,6,8.6]],oil,'wood',.77);
  for(const x of [261,279,297,315,330])box(x,1,6,6,18,oil,0,true);
  if(studio){
    for(const s of [-1,1]){
      panel([[269,-8],[273,-6],[318,-6],[323,-8],[318,-10.7],[273,-10.7]],1.15,oil,s*13.19,true);
      box(274,-9.9,44,.87,.8,0xb17244,s*13.51,true);
    }
    for(let i=0;i<4;i++)box(240+i*2.9,15.9,1,.35,8,nickel);
  }
  shell([[336,5,-17,12.3],[341,5,-17,12.2],[344,4,-12,9.3]],blue);
  tube(333,9,4,7.5,blue);
  panel([[346,12],[354,14],[367,2],[364,-4],[346,-5]],12,blue);
  tube(346,0,18,6.25,blue);
  tube(351,0,3,6.55,ox);
  tube(339,-9.4,65,1.45,steel);
  tube(391,0,13,6.5,blue);
  panel([[390,3],[396,14],[402,14],[404,4]],8,blue);
  for(const s of [-1,1])box(395,13,7,6.8,2.3,ox,s*4.3);
  box(397,13,3,5.1,2.1,steel);box(397,17.6,3,1,2.1,0xbba064);
  box(393,-11.4,7,7,7,blue);
  tube(407,0,7,5.3,steel);
  tube(414,0,muzzle?19:17,6.1,blue);
  if(!muzzle){
    tube(430,0,3.65,6.3,steel);
    tube(433.65,0,.35,4,0x0c0f11);
  }
  if(studio){
    for(const x of [416,421,426])tube(x,0,1,6.28,ox);
    stud(398,9,4.4,1.74,ox);stud(352,7,6.4,1.9,ox);
    stud(246,9,11,1.8,nickel);
  }
}

// The standard 20, the 30-round ribbed polymer extension and the 40-round
// drum share a feed neck. Each travels as one piece on the reload bone.
export function lineMagazine({box,panel,stud,studio,xl,reserve}){
  const black=0x161b1e, blue=0x374048, steel=0x535e62;
  box(208,-28,32,11,17,blue);
  for(const z of [-7,7])box(208,-18,32,4,3,steel,z);
  box(209,-16.5,28,1.8,10,black);
  box(207,-28,34,3.8,19,black);
  if(reserve){
    const x=226,y=-68;
    const ring=(r,z,c)=>{
      const n=studio?40:20;
      const edge=Array.from({length:n},(_,j)=>[x+r*Math.cos(j*2*Math.PI/n),y+r*Math.sin(j*2*Math.PI/n)]);
      panel(edge,z*2,c,0,false,'rolled');
    };
    box(207,-39,34,11,23,blue);
    ring(40,22,0x242b28);ring(38,23,0x555b4d);
    ring(34.5,24,0x3b443d);ring(32,24.6,0x2b332e);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      const point=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v];
      panel([point(13,-2.1),point(30,-3.4),point(30,3.4),point(13,2.1)],51,0x475149);
      if(studio&&i%2===0)stud(...point(36,0),24.3,1.7,black);
    }
    ring(14,26,blue);ring(11,27,black);ring(8.1,28,steel);
    box(221,-69.1,10,2.2,56.4,black);
    return;
  }

  const height=xl?63:40, bend=xl?16:6, strips=xl?7:5;
  // Separate formed-steel shell and moulded extension. Follow the body's
  // curvature around the edges, across the pressed ribs and into the heel.
  const point=(t,u)=>[208+u+bend*t*t,-27-height*t+u*t*(xl?.24:.16)];
  function strip(u,v,depth,color){
    for(let i=0;i<strips;i++){
      const a=i/strips,b=(i+1)/strips;
      panel([point(a,u),point(a,v),point(b,v),point(b,u)],depth,color,0,false,'rolled');
    }
  }
  strip(0,32,18,xl?0x473b32:0x2b3339);
  if(xl){
    strip(1,4,19.6,0x302923);strip(28,31,19.6,0x302923);
    for(let i=0;i<6;i++){
      const t=i*.15+.09;
      panel([point(t,3),point(t,29),point(t+.045,29),point(t+.045,3)],19.6,0x584839);
    }
    strip(14,17,20.2,0x59493c);
    for(let j=0;j<4;j++)stud(...point(.18+j*.154,23),9.8,1.2,black);
  }else{
    strip(.3,1.9,19.1,steel);strip(29,31.6,19.4,blue);
    for(const u of [5,12,19])strip(u,u+3.4,19.8,0x3e474d);
    if(studio)for(const t of [.26,.47,.68])stud(...point(t,26),9.3,1.2,black);
  }
  for(const [a,b,w,c] of [[.951,1.06,21,black],[1.01,1.035,21.4,xl?0xa88851:steel]])
    panel([point(a,-2),point(a,34),point(b,34),point(b,-2)],w,c,0,false,'rolled');
}
