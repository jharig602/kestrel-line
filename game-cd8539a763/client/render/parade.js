// Survey compass cast into the paving around the plinth. Painted once with
// the district atlas, in world metres, so rain and snow share the same tiles.
export function parade(g,bounds) {
  if(bounds&&(bounds[0]>122||bounds[1]>86||bounds[2]<78||bounds[3]<50))return;
  g.save();
  g.beginPath();g.rect(78,50,44,36);g.clip();
  const stone=['#82796e','#8a8175','#877f74','#948a7a','#80786f','#8a8378'];
  g.fillStyle='#544e44';g.fillRect(78,50,44,36);
  for(let j=0;j<48;j++)for(let i=-1;i<37;i++){
    const x=78+i*1.25+(j%2)*.625,y=50+j*.75;
    const n=((i+17)*581+j*9301+i*j*127)%997;
    g.fillStyle=stone[n%stone.length];
    g.fillRect(x+.014,y+.014,1.225,.728);
    if(n%5===0){g.fillStyle='#cfc6ac55';g.fillRect(x+.04,y+.02,.65,.04);}
  }
  function line(c,w,fn){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();fn();g.stroke();
  }
  g.setLineDash([]);
  for(const d of [.28,.64,3.62])line('#4f4941',.145,()=>g.rect(78+d,50+d,44-2*d,36-2*d));
  g.translate(100.5,68.5);
  for(const r of [4,7.7,8.2,8.5])line(r===8.2?'#b58b57':'#494440',r===8.2?.44:.18,()=>g.arc(0,0,r,0,Math.PI*2));
  for(let i=0;i<16;i++){
    g.rotate(Math.PI/8);
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(0,1.6);g.lineTo(.68*s,3.32);g.lineTo(0,i%4===3?7.63:i%2?6.1:4.86);
      g.closePath();g.fillStyle=s===1?'#4d504b':'#b39c71';g.fill();
    }
    g.fillStyle='#504945';g.fillRect(-.055,7.18,.11,.43);
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    g.fillStyle='#dbcb96a6';
    for(let j=0;j<8;j++)g.fillRect(s*(10+j*.89),t*10,.16,.67);
    g.fillStyle='#383835';
    for(let j=0;j<6;j++)g.fillRect(s*18.72+j*.092,t*13,.052,.73);
  }
  // A scatter of windblown leaves caught in the outer drainage course.
  for(let i=0;i<175;i++){
    g.fillStyle=['#92553399','#bf8d46a6','#69473194'][i%3];
    g.fillRect((i*13.779)%41-21,(i%2?16:-17)+Math.sin(i*41)*.6,.087+(i%5)*.027,.083);
  }
  g.restore();
}
