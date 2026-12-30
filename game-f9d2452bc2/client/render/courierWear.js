// Orange canvas field shoes and padded parcel gloves. The gloves have
// relaxed fingers on the floor and a fitted grip when attached to a hand.
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const tau=Math.PI*2,sides=[-1,1],pow=(x,p)=>Math.sign(x)*Math.abs(x)**p;
const cloth=.92,grip=.86,poly=.68,metal=.35,ink='#262928';
export function walkers({loft,cord,box,stud},armoured,floor){
  const rust='#ad562d',orange='#d47837',tan='#b6a47e',gum='#79563a';
  function last(h,b,a,w){
    return span(24,t=>{
      const c=Math.cos(t*tau),s=Math.sin(t*tau),x=(a+b)/2+(a-b)/2*pow(c,.73);
      return [x,h+Math.max(x-131,0)**2*.004,
        w*pow(s,.74)*(1+.07*c-.08*Math.sin(4*c))];
    });
  }
  const sole=[[6,48,50,2],[7,-81,177,57],[15,-85,182,62],[33,-84,183,63],
    [38,-83,182,61],[43,-80,179,58]].map(r=>last(...r));
  loft(sole.slice(0,3),gum,grip);
  loft(sole.slice(2),tan,grip);
  cord(sole[3],2.4,ink,grip);
  // Low-profile gum sole with alternating traction ribs.
  for(let i=0;i<10;i++){
    const x=-69+i*25;
    box(x,6+Math.max(x-131,0)**2*.004,0,14,9,i===0||i===9?74:96,gum,grip,i%2?.19:-.19);
  }
  const body=[[39,-81,182,60],[53,-78,172,59],[66,-73,158,58],
    [76,-73,149,57],[89,-71,116,55],[107,-70,87,56],[124,-66,69,56],
    [145,-66,64,60],[170,-71,62,64],[180,-64,59,53],[179,-51,44,45]].map(r=>last(...r));
  loft(body.slice(0,8),orange);loft(body.slice(7),rust);
  if(floor)loft([body[10],last(141,-49,47,41),last(111,3,5,1)],ink,grip);
  cord(body[8],5,rust,cloth);
  const cap=body.slice(0,4).map(row=>row.slice(21,24).concat(row.slice(0,4))
    .map(([x,h,z])=>[x+3,h+1,z*1.04]));
  loft(cap,tan,grip,false);cord(cap[3],2,ink);
  const eyes=[[112,85],[94,95],[79,106],[68,122],[62,140]];
  for(const s of sides){
    cord([[-55,154,-43*s],[-21,117,-55*s],[20,91,-59*s],[80,63,-61*s]],4,rust,cloth);
    cord(eyes.map(([x,h])=>[x,h,s*29]),6,rust,cloth);
    for(const [x,h] of eyes)stud(x+3,h+2,29*s,9,9,9,'#b5a079',metal);
    for(let i=0;i<eyes.length-1;i++){
      const [x,y]=eyes[i],[x2,y2]=eyes[i+1];
      cord([[x+5,y+4,29*s],[(x+x2)/2+16,(y+y2)/2+8,0],[x2+5,y2+4,-29*s]],3,ink,cloth);
    }
    for(const x of [-24,-4])stud(x,72,56*s,9,9,7,gum,metal);
  }
  cord([[-68,109,0],[-76,161,0],[-76,187,0],[-59,192,0],[-54,170,0]],4,ink,cloth,17);
}

export function parcelGloves({loft,oval,cord,stud},cradled,floor){
  const olive='#65734e',pad='#46503d',thread='#cfcaa3',hide='#494b3b';
  if(floor){
    // Paired work gloves. Offset one to expose the palm reinforcement.
    for(const s of sides){
      const z=s*58,y=s*8,x=s*6;
      const shell=[[-94,13,28],[-90,18,38],[-53,18,35],[-36,16,36],[-14,21,47],
        [22,20,46],[42,16,43],[46,5,36]].map(([h,d,w])=>oval(y+h,x,d,w,.63,z,16));
      loft(shell.slice(0,4),pad);loft(shell.slice(3),olive);
      cord(shell[1],3,ink);cord(shell[2],4,thread,cloth);
      for(let k=0;k<4;k++){
        const root=z+(k-1.5)*21,sz=[52,66,72,64][s===1?3-k:k];
        const tip=[[29,9,11],[54,11,11],[sz+25,10,10],[sz+33,7,8],[sz+36,.3,.4]]
          .map(([h,d,w])=>oval(y+h,x-3*h/85,d,w,.94,root+(k-1.5)*h*.041,10));
        loft(tip.slice(0,3),olive);loft(tip.slice(2),hide,grip);
        stud(x+16,y+23,root,9,18,17,pad,poly);
      }
      cord([[x,y-26,z+31*s],[x+6,y-4,z+48*s],[x+10,y+15,z+62*s],[x+6,y+33,z+66*s]],
        13,olive,cloth);
      stud(x+7,y+32,z+66*s,24,23,22,hide,grip);
      cord([[x+14,y-25,z-32],[x+24,y-9,z],[x+15,y-24,z+32]],3,thread,cloth);
    }
    return;
  }
  // The wrist points toward the recorded elbow, the padded hand follows
  // the gun grip. The left glove is mirrored at the fitted support hand.
  const ring=(x,h,z,w,d)=>span(16,t=>[x,h+w*Math.cos(t*tau),z-d*Math.sin(t*tau)]);
  const cuff=[[-57,-10,36,44,42],[-52,-8,34,46,41],[-33,-4,22,44,40],
    [-28,-4,19,42,39],[-17,-3,12,37,37]].map(r=>ring(...r));
  loft(cuff,pad,grip);
  cord(cuff[1],3,ink,grip);cord(cuff[3],2.6,thread,cloth);
  if(cradled){
    // Preserve the short support-hand curl around the compact fore-end.
    for(let i=0;i<4;i++)stud(1+20*i,12,38,12,19,8,pad,grip);
    return;
  }
  const palm=[[-22,-2,14,36,33],[-8,0,6,37,35],[16,2,1,35,36],
    [37,3,2,34,37],[51,5,1,27,33],[57,8,1,9,20]].map(r=>ring(...r));
  loft(palm,olive);
  for(let k=0;k<4;k++){
    const x=-5+k*18,h=k===0?21:26;
    cord([[x,5,28],[x,h,26],[x+1,h+9,12],[x+3,h+6,-12],[x+3,h-4,-19]],9,olive,cloth);
    stud(x,h+6,21,16,14,19,pad,grip);
  }
  cord([[-12,-2,-13],[4,9,-23],[26,28,-31],[47,38,-28]],14,olive,cloth);
  stud(45,38,-28,26,24,23,hide,grip);
  cord([[-12,5,38],[5,11,37],[31,7,37],[42,-6,35]],2.4,thread,cloth);
}
