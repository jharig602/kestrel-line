// Presentation codes are stored in the existing single-byte surface map.
// Underlying floor types still determine footfalls and movement.
export const textile = (map,z,x,y) => map.id==='resort' && (z===0||z===1) &&
  x>=20 && x<=58 && y>=14 && y<=34 && !(z===0&&x>=46&&y>=26&&x<=57&&y<=33);

export function finishCode(map,z,x,y,layer) {
  if(layer!==2&&layer!==3)return layer;
  if(textile(map,z,x,y))return z===0&&x>=33&&x<=44&&y>=25&&y<=33 ? 12 : 13;
  if(layer!==3)return layer;
  if(map.id==='checkpoint'&&!z&&x>=5&&x<=27&&y>=5&&y<=18)return 14;
  if(map.id==='resort'||map.id==='relay')return 15;
  return layer;
}

// Inlaid brass strips follow the walls, not the world texture repeat.
// The hotel's central rosette, scroll borders and runners share one atlas.
export function interiors(g,map,z,P) {
  if(!['checkpoint','resort'].includes(map.id)||z>1)return;
  g.save();g.scale(P,P);
  const frame=(x,y,w,h,c,t)=>{g.lineWidth=t;g.strokeStyle=c;g.strokeRect(x,y,w,h)};
  const brass='#d9af6c', ink='#162936', ochre='#a26637', claret='#5e192a';
  function star(x,y,r,n,c,ratio=.52) {
    g.beginPath();
    for(let i=0;i<n*2;i++){
      const a=Math.PI*i/n,l=r*(i%2?ratio:1);
      g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);
    }
    g.closePath();g.fillStyle=c;g.fill();
  }
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  function runner(x,y,w,h,base) {
    g.fillStyle=base;g.fillRect(x,y,w,h);
    frame(x+.07,y+.07,w-.14,h-.14,brass,.075);
    frame(x+.21,y+.21,w-.42,h-.42,ochre,.055);
  }
  if(map.id==='checkpoint'&&!z) {
    // Brass and blue stone inlaid level with the Customs tile.
    frame(6.36,6.36,20.28,11.28,ink,.26);
    frame(6.58,6.58,19.84,10.84,'#bf985d',.077);
    for(const a of [11.8,20.5]){
      g.fillStyle='#5844219e';g.fillRect(a,6.62,.055,10.75);
    }
    g.save();g.translate(16.52,12.2);
    for(const [r,t,c] of [[2.37,.12,ink],[2.31,.048,brass],[1.96,.056,brass],[1.87,.09,ink]]){
      g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.lineWidth=t;g.strokeStyle=c;g.stroke();
    }
    for(let i=0;i<48;i++){
      g.rotate(Math.PI/24);g.fillStyle=i%4?'#d5b773ad':brass;
      g.fillRect(-.023,2.04,.046,i%4?.085:.17);
    }
    star(0,-.48,.36,4,brass,.31);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      for(let i=0;i<3;i++){
        const l=1.58-i*.29,b=i*.27;
        g.beginPath();g.moveTo(.04,b-.13);g.lineTo(l,b-.54);g.lineTo(l-.2,b-.29);g.lineTo(.04,b+.065);g.closePath();
        g.lineWidth=.065;g.strokeStyle=ink;g.stroke();g.fillStyle=brass;g.fill();
      }g.restore();
    }
    g.restore();
  } else if(map.id==='resort') {
    for(const q of map.zones){
      if((q.z||0)!==z||!['lobby','restaurant','upstairs','hotel','suite'].includes(q.id))continue;
      const x=q.x0+1.36,y=q.y0+1.36,w=q.x1-q.x0-1.72,h=q.y1-q.y0-1.72;
      frame(x,y,w,h,ink,.42);frame(x,y,w,h,brass,.081);
      frame(x+.28,y+.28,w-.56,h-.56,ochre,.085);
      for(let j=.67;j<w-.24;j+=.77)for(const yy of [y,y+h])star(x+j,yy,.17,4,brass);
      for(let j=.7;j<h-.24;j+=.77)for(const xx of [x,x+w])star(xx,y+j,.16,4,brass);
    }
    if(!z) {
      const x=39,y=29.9;
      runner(37.35,26,3.3,7.94,claret);
      for(const u of [37.76,40.24])for(let j=0;j<13;j++)star(u,26.5+j*.57,.14,4,brass);
      for(const [r,c] of [[2.31,brass],[2.24,ink],[1.97,ochre],[1.89,claret]])disk(x,y,r,c);
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12;
        disk(x+Math.cos(a)*2.105,y+Math.sin(a)*2.105,.072,brass);
      }
      for(const [r,c] of [[1.85,brass],[1.64,ink],[1.29,ochre],[1.06,claret],[.82,brass],[.63,ink],[.36,brass]])star(x,y,r,8,c,.66);
      for(const s of [-1,1])for(const t of [-1,1]){
        g.save();g.translate(x+3.75*s,y+2.45*t);g.scale(-s,-t);
        g.lineWidth=.095;g.strokeStyle=brass;g.beginPath();g.moveTo(0,1.65);
        g.bezierCurveTo(.04,.39,.49,.05,1.69,0);g.stroke();
        for(const [a,b,r] of [[.28,.27,.3],[.9,.58,.18],[.58,.9,.18]])star(a,b,r,4,brass);
        g.restore();
      }
    } else runner(25,21.25,28,2.75,claret);
  }
  g.restore();
}
