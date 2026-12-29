// A single military stalking boot. Its padded tongue flexes with the
// ankle. The loose item lies on its side with the laces toward the viewer.
const span=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
const sides=[-1,1],tau=Math.PI*2,pow=(x,p)=>Math.sign(x)*Math.abs(x)**p;
const fabric=.92,rubber=.86,poly=.68,metal=.35;
export function needleSoles({loft,cord,box,stud},armoured,floor){
  const leather='#43596b',suede='#597387',ink='#202729',welt='#5c645f',tan='#d49c45';
  function last(h,b,a,w,arch=0){
    return span(24,t=>{
      const c=Math.cos(t*tau),s=Math.sin(t*tau),x=(a+b)/2+(a-b)/2*pow(c,.71);
      return [x,h+arch*Math.exp(-((x-22)**2)/850)+Math.max(x-127,0)**2*.0035,
        w*pow(s,.76)*(1+.07*c-.075*Math.sin(4*c))];
    });
  }
  const sole=[[11,-80,177,55,10],[14,-84,181,60,9],[24,-86,184,62,6],
    [32,-84,182,62],[38,-80,181,61]].map(row=>last(...row));
  loft([last(10,29,31,1),...sole],ink,rubber);
  cord(sole[3],3,welt,rubber);
  // Split lug pattern with a central arch gap and a quieter rubber edge.
  for(const x of [-68,-45,-22,48,71,94,117,140,159]){
    for(const s of sides){
      const w=x>145?37:x<-60?40:46;
      const h=9+Math.max(0,x-127)**2*.0035;
      box(x,h,s*w*.52,14,13,w,ink,rubber,s*.24);
    }
  }
  const upper=[[36,-80,181,61],[46,-79,178,60],[59,-77,174,59],
    [70,-75,161,57],[83,-72,139,55],[94,-69,107,54],[114,-67,87,55],
    [141,-67,73,58],[177,-68,63,59],[199,-66,61,60],
    [221,-72,65,65],[236,-67,61,61],[237,-48,44,45]].map(r=>last(...r));
  loft(upper.slice(0,7),leather,poly);loft(upper.slice(6),suede);
  // Reinforced toe and narrow seam around the mud guard.
  const toe=upper.slice(0,5).map(row=>row.slice(20,24).concat(row.slice(0,5))
    .map(([x,y,z])=>[x+3,y+2,z*1.05]));
  loft(toe,ink,rubber,false);cord(toe[4],2,welt,rubber);
  const heel=upper.slice(0,8).map(row=>row.slice(8,17).map(([x,y,z])=>[x-4,y+3,z*1.04]));
  loft(heel,ink,rubber,false);cord(heel[7],2,welt,rubber);
  const tongue=[[84,138],[96,109],[120,87],[152,75],[187,69],[215,69],[226,62]]
    .map(([y,x])=>span(8,t=>[x+4-12*(2*t-1)**2,y,31*(2*t-1)]));
  loft(tongue,leather,fabric,false);
  const pos=[[123,87],[100,102],[82,121],[72,142],[66,164],[61,185],[60,204]];
  for(const s of sides){
    const eyelets=pos.map(([x,y])=>[x,y,29*s]);
    cord(eyelets,6,ink,poly);
    for(const [x,y,z] of eyelets)stud(x+3,y+3,z,11,11,11,welt,metal);
    for(let i=0;i<pos.length-1;i++){
      const [a,h]=pos[i],[b,k]=pos[i+1];
      cord([[a+5,h+3,s*29],[(a+b)/2+15,(h+k)/2+6+s*2,0],[b+5,k+3,-s*29]],2.6,tan,fabric);
    }
    cord([[-46,128,s*50],[11,104,s*56],[43,82,s*53],[89,63,s*62]],4,ink,poly);
  }
  cord(upper[9],5,leather);cord(upper[11],6,ink);
  cord([[-66,184,-9],[-82,227,-9],[-74,248,-4],[-68,247,7],[-66,210,8]],4,ink,fabric,13);
  if(floor)loft([upper[12],last(211,-42,40,40),last(184,-3,2,1)],ink,rubber);
}
