// Presentation codes are stored in the existing single-byte surface map.
// Underlying floor types still determine footfalls and movement.
export const textile=(map,z,x,y)=>z<2&&(
 (map.id==='resort'&&x>=63&&x<135&&y>=18&&y<45&&(z||x<112))||
 (map.id==='checkpoint'&&((!z&&x>=58&&x<76&&y>=27&&y<42)||(x>=20&&x<38&&y>=10&&y<23))));
export function finishCode(map,z,x,y,layer){
 if(layer!==2&&layer!==3)return layer;
 if(textile(map,z,x,y))return map.id==='checkpoint'&&x<40?17:z?13:12;
 if(layer===3&&map.id!=='resort')return map.id==='relay'?18:16;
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
  if(map.id==='checkpoint'&&!z){
    g.save();g.translate(14,14);
    frame(45.35,14.35,15.3,12.3,brass,.07);
    for(const x of [46.15,53,59.85]){
      g.fillStyle='#420f1e';g.fillRect(x-.87,15.5,1.74,11.35);
      for(const side of [-1,1]){
        g.fillStyle='#ca9658';g.fillRect(x+.78*side,15.5,.045,11.35);
      }
    }
    g.restore();g.font='bold 1.95px sans-serif';g.textAlign='center';
    for(const x of [142,171,200,225]){
      const y=x===225?81.5:88.5;
      g.save();g.translate(x,y);if(x===225)g.rotate(-.51);
      g.fillStyle='#f4f3d9';g.fillText('EXIT',0,.65);
      g.fillRect(3.1,-.22,3.4,.44);g.beginPath();g.moveTo(6,-1);g.lineTo(8,0);g.lineTo(6,1);g.fill();g.restore();
    }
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
      g.save();g.translate(60,10);const x=39,y=29.9;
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
      g.restore();
    } else {
      runner(66,31,65,2,claret);
      const hall=map.zones.find(q=>q.id==='upstairs');
      if(hall&&map.fittings?.some(f=>f.model==='guestDesk')){
        g.textAlign='center';g.textBaseline='middle';g.font='bold .86px serif';
        for(const [i,u] of [5,16,27,39,54,65].entries())for(const south of [false,true]){
          const x=hall.x0+u+1,y=hall.y0+(south?15.5:12.5);
          g.fillStyle=ink;g.fillRect(x-.94,y-.49,1.88,.98);
          frame(x-.89,y-.44,1.78,.88,brass,.06);
          g.fillStyle='#ffe3a1';g.fillText(i<4?'0'+(i+(south?5:1)):'09',x,y);
        }
      }
    }
  }
  g.restore();
}
