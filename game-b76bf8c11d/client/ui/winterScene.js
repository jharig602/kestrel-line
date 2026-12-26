// Static layers are painted once per resize. Coordinates use CSS pixels.
export function painter(g, seed = 5) {
  const rnd = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  function poly(c, ...points) {
    g.beginPath(); for (const [x,y] of points) g.lineTo(x,y);
    g.closePath(); g.fillStyle = c; g.fill();
  }
  function line(c,w,...points) {
    g.beginPath(); for (const [x,y] of points) g.lineTo(x,y);
    g.strokeStyle = c; g.lineWidth = w; g.stroke();
  }
  function rect(c,...a) { g.fillStyle = c; g.fillRect(...a); }
  function oval(c,x,y,r,h=r) {
    g.beginPath(); g.ellipse(x,y,r,h,0,0,Math.PI*2); g.fillStyle=c; g.fill();
  }
  function glow(c,x,y,r) {
    const grad = g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c); grad.addColorStop(1,'transparent');
    g.save(); g.globalCompositeOperation='lighter'; oval(grad,x,y,r); g.restore();
  }
  function fade(y,end,...colors) {
    const grad = g.createLinearGradient(0,y,0,end);
    colors.forEach((c,i) => grad.addColorStop(i/(colors.length-1),c)); return grad;
  }
  function pine(x,y,h,shade='#152c3a',snow='#819aac') {
    rect(shade,x-h*.022,y-h*.68,h*.044,h*.68);
    for (let i=0;i<6;i++) {
      const a = h*(.24-i*.031), top = y-h*(.38+i*.124);
      poly(shade,[x,top],[x+a,top+h*.3],[x+a*.18,top+h*.26],[x,top+h*.32],[x-a,top+h*.29]);
      poly(snow,[x,top],[x+a*.77,top+h*.219],[x+.1*a,top+h*.18],[x-a*.25,top+h*.229],[x-a*.66,top+h*.193]);
    }
  }
  function alpine(w,h) {
    rect(fade(0,h,'#0d1e32','#405a76','#ba9690','#e2b490'),0,0,w,h);
    const sun = w*.69;
    glow('#ffc18b55',sun,h*.5,h*.64); oval('#ffeed1',sun,h*.45,h*.085);
    for(let i=0;i<135;i++) oval('#fff3d997',rnd()*w,rnd()*h*.6,rnd()*1.05);
    for(let row=0;row<3;row++){
      let x = -h;
      while(x<w) {
        const a = h*(.48+rnd()*.7), y = h*(.22+row*.16+rnd()*.18);
        poly(['#778297','#455a70','#273f51'][row],[x-a,h],[x,y],[x+a,h]);
        poly(['#a6a7b4','#60768a','#364d5d'][row],[x-a,h],[x,y],[x-a*.18,y+(h-y)*.64]);
        poly(['#fbdbc2','#c5bec3','#738698'][row],[x-a*.42,y+(h-y)*.42],[x,y],[x+a*.25,y+(h-y)*.25],[x+a*.03,y+(h-y)*.15],[x-a*.13,y+(h-y)*.36],[x-a*.15,y+(h-y)*.24]);
        x+=a*(.55+rnd()*.5);
      }
    }
    for(let i=0;i<115;i++) pine(rnd()*w,h,h*(.08+rnd()*.27),'#213649','#566d7f');
  }
  return { poly, line, rect, oval, glow, fade, rnd, pine, alpine };
}
