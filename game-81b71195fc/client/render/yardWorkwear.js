// Work mitts, wraps and tall winter boots all share the operator rig.
// The hand origin follows the actual grip in both directions.
const sides=[-1,1],tau=Math.PI*2,span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink='#252925',cloth=.92,grip=.86,metal=.35,poly=.68;
function wrist(x,h,z,w,d){
  return span(18,t=>[x,h+w*Math.cos(t*tau),z-d*Math.sin(t*tau)]);
}
export function palm(t,short,{shell,pad,thread,cuff,accent},style){
  const {loft,cord,stud,box}=t;
  const rings=[[-59,-11,35,44,43],[-53,-8,34,47,42],[-39,-6,26,42,41],
    [-34,-4,23,44,40],[-20,-3,13,37,37],[-12,-2,9,37,36]].map(r=>wrist(...r));
  loft(rings,cuff,grip);
  if(style==='mitt'){
    cord(rings[1],4,thread,cloth);cord(rings[3],4,accent,cloth);
    box(-39,3,64,22,28,13,pad,poly);
    stud(-40,16,70,9,10,8,thread,metal);
  }else if(style==='wrap'){
    for(let i=0;i<5;i++){
      const start=26+tau*i;
      const strip=span(18,u=>{
        const a=start+u*tau,x=-57+8*(i+u);
        return [x,-5+45*Math.cos(a),-x*.61-43*Math.sin(a)];
      });
      cord(strip,4,i===3?accent:thread,cloth,10);
    }
  }else{
    // Elastic wrist, external strap and low return loop.
    for(let i=1;i<4;i++)cord(rings[i],3,i===2?accent:thread,grip);
    box(-40,-3,65,26,29,9,accent,grip);
  }
  if(short){
    for(let i=0;i<4;i++)stud(1+20*i,13,38,15,19,8,i===0?accent:pad,grip);
    return;
  }
  const hand=[[-20,-2,14,37,33],[-10,0,9,37,35],[14,2,1,36,36],
    [38,2,1,33,36],[54,5,1,26,28],[57,8,1,7,16]].map(r=>wrist(...r));
  loft(hand,shell);
  if(style==='mitt'){
    const curve=[[3,7,19],[5,27,20],[6,33,6],[6,30,-16],[7,15,-23]];
    cord(curve.map(([x,y,z])=>[x+18,y,z]),14,pad,grip,46);
    cord([[-1,9,35],[-2,23,26],[-1,33,10],[0,25,-21]],10,shell,cloth);
    cord([[2,4,38],[17,12,37],[36,16,33],[52,10,31]],3,thread,cloth);
    for(const x of [6,21,36])stud(x,11,34,14,20,11,accent,grip);
  }else{
    for(let j=0;j<4;j++){
      const x=-6+18*j;
      cord([[x,5,28],[x,24,26],[x+2,34,10],[x+3,31,-12],[x+3,17,-20]],9,pad,grip);
      cord([[x,8,31],[x,24,27],[x+1,30,19]],9,shell,cloth);
      stud(x,28,25,14,16,13,accent,grip);
    }
    for(let i=0;i<3;i++)cord([[-16,17-i*11,41],[16,24-i*12,33],[40,5-i*8,36]],3.6,thread,cloth,style==='wrap'?11:4);
  }
  cord([[-12,-3,-18],[7,10,-28],[25,28,-31],[46,37,-29]],14,shell,cloth);
  stud(45,38,-27,25,25,27,pad,grip);
}

// The two dropped pieces rest at different rotations so the palm and
// back details remain visible. Independence from the held pose keeps
// the fingers relaxed and gives the thumb a lower resting height.
export function glovePair(t,{shell,pad,thread,cuff,accent},style){
  const {oval,loft,cord,stud,box,b}=t;
  for(const s of sides){
    const first=b.p.length;
    const x=s*4,z=s*60,mitt=style==='mitt',wrap=style==='wrap';
    const start=mitt?-105:wrap?-74:-88;
    const body=[[start,13,41],[start+6,22,46],[-47,17,37],[-34,17,35],
      [-14,22,45],[14,22,46],[37,15,44],[42,5,38]]
      .map(([h,d,w])=>oval(h,x,d,w,.61,z,16));
    loft(body.slice(0,4),cuff,grip);loft(body.slice(3),shell);
    cord(body[1],3.8,thread,cloth);cord(body[3],4,accent,grip);
    if(mitt){
      const hood=[[26,16,33],[55,18,34],[85,15,33],[99,10,23],[105,.4,.5]]
        .map(([y,d,w])=>oval(y,x-(y-40)*.08,d,w,.82,z+10*s,18));
      loft(hood.slice(0,3),shell);loft(hood.slice(2),pad,grip);
      cord(hood[2],2.6,thread,cloth);
      cord([[x,27,z-28*s],[x,62,z-30*s],[x-4,89,z-30*s]],12,shell,cloth);
      stud(x-5,89,z-30*s,23,28,25,pad,grip);
      for(const y of [5,18,31])box(x+19,y,z,7,8,63,pad,grip);
      box(x+19,-69,z,7,19,69,accent,grip);
      stud(x+24,-60,z+23*s,9,12,12,thread,metal);
    }else{
      for(let i=0;i<4;i++){
        const fy=wrap?51+[1,7,8,4][i]:[80,95,101,87][i];
        const end=z+(i-1.5)*22*s;
        const finger=[[29,11,11],[46,12,12],[fy-5,10,10],[fy+4,6,8],[fy+7,.5,.5]]
          .map(([y,d,w])=>oval(y,x-y*.05,d,w,.93,end+(i-1.5)*s*.035*y,10));
        loft(finger.slice(0,3),shell);loft(finger.slice(2),pad,grip);
        if(wrap)cord(finger[2],3,thread,cloth);
        stud(x+15,29,end,10,16,16,accent,grip);
      }
      if(wrap){
        for(let j=0;j<5;j++)cord([[x+13,-42+15*j,z-32],[x+25,-53+15*j,z-4],
          [x+16,-64+15*j,z+34]],4,j===1?accent:thread,cloth,13);
      }else{
        for(const dz of [-25,0,25])cord([[x+14,-19,z+dz],[x+23,4,z+dz],[x+16,26,z+dz]],5,thread,poly);
        box(x+18,-66,z,6,15,61,accent,grip);
      }
    }
    cord([[x,-24,z+33*s],[x+7,-5,z+49*s],[x+10,17,z+62*s]],14,shell,cloth);
    stud(x+10,17,z+62*s,26,29,24,pad,grip);
    const a=.105*s,c=Math.cos(a),q=Math.sin(a);
    for(let j=first;j<b.p.length;j+=3)for(const attr of [b.p,b.n]){
      const x=attr[j+1],y=attr[j+2];
      attr[j+1]=x*c-y*q;attr[j+2]=x*q+y*c;
    }
  }
}
export function cableMitts(t,short,floor){
  const colours={shell:'#914656',pad:'#4a3137',thread:'#c9b7a1',cuff:'#63333c',accent:'#b2bab6'};
  if(floor)glovePair(t,colours,'mitt');else palm(t,short,colours,'mitt');
}
export function mechanic(t,short,floor){
  const colours={shell:'#9c4b30',pad:'#333431',thread:'#c66a43',cuff:'#493d36',accent:'#444944'};
  if(floor)glovePair(t,colours,'wrap');else palm(t,short,colours,'wrap');
}

export function feltBoots({loft,cord,box,stud},armoured,floor){
  const felt='#a3724d',heel='#513b2a',wool='#b9a181',leather='#76462c',web='#305b5d';
  const last=(y,min,max,w)=>span(24,t=>{
    const a=t*tau,c=Math.cos(a),s=Math.sin(a),pow=v=>Math.sign(v)*Math.abs(v)**.65;
    return [(min+max)/2+.5*(max-min)*pow(c),y+Math.max(0,c)**4*Math.max(0,11-y*.09),w*pow(s)*(1+.08*c)];
  });
  const sole=[[5,-86,179,62],[13,-89,185,65],[28,-88,186,65],[37,-86,184,63],[43,-84,183,62]].map(r=>last(...r));
  loft(sole,ink,grip);cord(sole[2],3,heel);
  for(let j=0;j<9;j++)for(const s of sides){
    const x=-74+j*29;
    box(x,3+Math.max(0,x-121)**2*.004,26*s,19,11,47,ink,grip,.43*s);
  }
  const boot=[[39,-86,184,62],[59,-83,180,64],[73,-81,159,62],[89,-74,128,59],
    [105,-71,94,58],[127,-69,76,59],[139,-65,72,60],[154,-72,69,62],
    [171,-78,70,71],[195,-83,77,76],[209,-84,76,77],[237,-88,78,81],[243,-72,65,69]].map(r=>last(...r));
  loft(boot.slice(0,4),heel,grip);loft(boot.slice(3,11),felt);loft(boot.slice(10),wool);
  if(floor)loft([boot[12],last(199,-59,54,56),last(151,1,4,2)],ink);
  cord(boot[2],3,leather);cord(boot[7],7,web,cloth,20);cord(boot[10],4,leather);
  const lace=[[115,97],[89,112],[74,129],[66,149],[62,168],[71,187],[69,202]];
  for(const s of sides){
    cord([[-52,217,65*s],[-45,173,63*s],[-37,141,56*s],[3,91,61*s],[68,53,64*s]],5,leather,cloth);
    box(-12,146,64*s,26,17,7,'#b09968',metal);
    for(const [x,h] of lace)stud(x,h,29*s,11,11,10,'#b49e76',metal);
    for(let j=1;j<lace.length;j++){
      const [x,y]=lace[j],[a,b]=lace[j-1];
      cord([[a+6,b,29*s],[(a+x)/2+17,(b+y)/2+5,0],[x+6,y,-29*s]],3.2,web,cloth);
    }
  }
  cord([[-74,127,0],[-86,220,0],[-78,251,0],[-62,246,0],[-61,229,0]],5,web,cloth,22);
}
