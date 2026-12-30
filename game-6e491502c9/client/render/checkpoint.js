// Retrofit the two traversable inspection booths. Keep both lane doors,
// the four-metre centre gap and the interior loot clear of solid props.
const olive='#56604a',dark='#273235',tan='#b69e73',white='#e8e3ce',red='#cb4930';
export function crossing(b) {
  const box=(...a)=>b.box(...a);
  function gate(x,z,side,tilt) {
    box(x,0,z,.44,1.075,.46,olive);
    box(x,1.07,z,.5,.126,.51,dark);
    box(x,1.196,z,.21,.153,.218,'#ffa632');
    const point=i=>[x+side*i*.362*Math.cos(tilt),.951+i*.362*Math.sin(tilt),z+.27];
    for(let i=0;i<9;i++)b.limb(point(i),point(i+1),.137,i%2?red:white);
    box(x,.796,z+.347,.246,.252,.07,dark);
    box(x,.878,z+.393,.115,.082,.034,'#d4a254');
  }
  function lights(x,z) {
    box(x,1.9,z,.085,1.091,.085,dark);
    box(x,2.89,z,.779,.079,.077,olive);
    for(const s of [-1,1]){
      box(x+.212*s,2.809,z,.352,.242,.227,dark);
      box(x+.212*s,2.841,z+.119,.283,.179,.021,'#ffedb4');
    }
  }
  for (const side of [-1,1]) {
    const x=36+3.5*side;
    for(const z of [12.5,20.5]){
      box(x,1.881,z,3.145,.166,1.185,olive);
      for(let i=-5;i<=5;i++)box(x+i*.28,2.045,z,.043,.041,1.138,'#819077');
      box(x,.592,z+.513,2.862,.764,.081,glass);
      for(let i=-2;i<=2;i++)box(x+i*.68,.584,z+.563,.046,.79,.043,dark);
      box(x,1.397,z+.547,2.855,.32,.09,olive);
      for(let i=-4;i<=4;i++)box(x+i*.31,1.47,z+.598,.183,.161,.034,i%2?tan:dark);
    }
    for(const s of [-1,1]){
      for(const [z,d] of s===side?[[16.5,7]]:side<0?[[14,2],[18,4]]:[[15,4],[19,2]]){
        box(x+s,1.89,z,1.02,.155,d,olive);
        for(const t of [-1,1])box(x+s+t*.397,2.045,z,.066,.046,d,t>0?tan:dark);
      }
    }
    // Sandbagged sill, lane signal and a narrow inspection shelf.
    for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)
      box(x+i*.548+(j%2)*.119,j*.202,20.879,.546,.205,.372,(i+j)%2?tan:'#988556',i*.035);
    const sx=x-side*1.202;
    box(sx,2.04,20.716,.343,.777,.313,dark);
    for(const t of [0,1])box(sx,2.134+t*.334,20.881,.196,.192,.044,t?(side<0?'#fc4330':'#692922'):(side>0?'#69eab1':'#20443a'));
    lights(x+side*.993,20.542);
    box(x-side*1.366,.938,side<0?17.61:15.37,.391,.106,1.285,tan);
  }
  gate(34.28,20.478,1,1.1);
  gate(37.684,12.361,-1,.847);
  gate(39.259,55.594,-1,1.015);
  lights(40.746,54.237);
}
const glass='#315059';

export function lanePaint(g,P) {
  g.save();g.scale(P,P);
  function text(label,x,y,w,size,c){
    g.save();g.translate(x,y);g.scale(1/64,1/64);
    g.font='900 '+Math.round(64*size)+'px sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
    g.fillText(label,0,0,w*64);g.restore();
  }
  for(const [x,y,w,tag] of [[36,22.6,3.65,'STOP'],[36,11.13,3.65,'SLOW'],[36.51,57.36,4.61,'TRUCKS']]){
    g.fillStyle='#23272488';g.fillRect(x-w/2,y-.8,w,1.64);
    g.fillStyle='#f2e8c7df';g.fillRect(x-w/2,y-.818,w,.189);
    text(tag,x,y+.08,w-.47,1.04,'#fff0cbe6');
    g.fillStyle='#e8b549e6';
    for(const s of [-1,1])g.fillRect(x+s*w*.5-.044,y-.789,.088,2.65);
  }
  for(const s of [-1,1]){
    g.fillStyle='#e5bc55c7';g.fillRect(36+s*1.74,12.55,.105,8.91);
    g.fillStyle='#261e19a6';g.fillRect(36+s*.817,13.6,.178,7.82);
    for(let i=0;i<4;i++){
      g.fillStyle='#f3d981af';g.fillRect(35.946,13.24+1.82*i,.122,.947);
    }
  }
  g.restore();
}
