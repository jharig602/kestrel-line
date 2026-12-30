/** The Last Tram, an original title card on the screen at Aurora Cinema.
 * One static texture for the whole auditorium, masked by the same fog as props. */
import { THREE, Builder } from './surface.js';

function titleCard() {
  const c=document.createElement('canvas');
  c.width=768;c.height=256;
  const g=c.getContext('2d');
  const sky=g.createLinearGradient(0,0,0,250);
  ['#102c52','#397790','#ffc981','#bd6040'].forEach((v,i)=>sky.addColorStop(i/3,v));
  g.fillStyle=sky;g.fillRect(0,0,768,256);
  g.fillStyle='#fff3c5';g.beginPath();g.arc(576,119,66,0,Math.PI*2);g.fill();
  const poly=(color,pts)=>{
    g.fillStyle=color;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fill();
  };
  for(let i=0;i<3;i++) {
    const ridge=[];
    for(let x=0;x<=800;x+=16)ridge.push([x,130+i*51+32*Math.sin(x*.018+i*4)+22*Math.cos(x*.039-i)+12*Math.sin(x*.21)]);
    poly(['#947c7b','#344660','#132238'][i],[[0,256],...ridge,[800,256]]);
    if(!i) for(const [j,[x,y]] of ridge.entries()) if(j&&j+1<ridge.length&&ridge[j-1][1]>y&&y<ridge[j+1][1])
      poly('#f4d4a5',[[x,y],[x+25,y+39],[x,y+11],[x-29,y+39]]);
  }
  g.fillStyle='#101a27';g.fillRect(0,212,768,6);
  for(let x=0;x<768;x+=38)g.fillRect(x,218,6,40);
  for(let x=455;x<691;x+=77){
    g.fillStyle='#602b24';g.fillRect(x,165,72,47);
    g.fillStyle='#1c2030';g.fillRect(x-2,161,76,5);
    g.fillStyle='#ffdd8e';for(let j=0;j<5;j++)g.fillRect(x+4+j*13,171,10,16);
  }
  g.fillStyle='#fff3cc';g.font='bold 48px serif';g.fillText('THE LAST TRAM',30,100,390);
  g.fillRect(34,113,382,2);
  for(let y=0;y<256;y+=3){g.fillStyle='#0002';g.fillRect(0,y,768,1)}
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

export function auditorium(b,mesh,skin,disposables) {
  const start=b.p.length;
  const tex=titleCard(), screen=new Builder();
  disposables.push(tex);
  // A shallow rake on the front of the existing screen wall.
  screen.quad([150.9,.18,29.23],[159.1,.18,29.23],[159.1,2.72,29.12],[150.9,2.72,29.12],
    [0,.043,.999],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
  for(let k=0;k<screen.p.length;k+=3){
    screen.p[k]=53+1.19*(screen.p[k]-155);screen.p[k+2]-=14.96;
    screen.p[k+1]*=1.17;
  }
  for(let i=0;i<screen.p.length;i+=3){screen.p[i]+=14;screen.p[i+2]+=14}
  mesh(screen,skin({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.84}),{cast:false});
  b.box(155,2.72,29.04,11.95,.13,.43,'#4c171c');
  b.box(155,.06,29.18,11.9,.11,.16,'#bc8a43');
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const x=155+side*(4.2+i*.21);
      b.box(x,.06,29.02+(i%2)*.055,.24,2.76,.32,i%2?'#731732':'#b42536');
      b.box(x,.85,29.24,.215,.085,.05,'#f4b659');
    }
    for(let y=30;y<44;y+=2){
      if(y===36||y===38)continue;
      b.box(155+side*7.98,.13,y,.12,1.51,1.95,y%4?'#64203a':'#762237');
      b.box(155+side*7.89,1.25,y,.12,.31,.2,'#ffd48a');
    }
  }
  for(const x of [152,158])b.box(x,1.95,44.5,1.45,.14,.75,'#201b29');
  // A second band ties the curtain pelmet to the outer screen housing.
  b.box(155,1.9,28.63,11.95,.82,.79,'#311e25');
  // Inset projection slots above the rear aisle, clear of both doors.
  for(const x of [151.7,157.6]){
    b.box(x,2.385,44.38,1.28,.291,.384,'#151924');
    b.box(x,2.451,44.17,.96,.119,.055,'#75aab3');
  }
  // Projection booth and the housings on either side of the door.
  for(const x of [151.7,157.6]) {
    b.box(x,1.91,44.46,.65,.47,.61,'#29252b');
    b.box(x,2.02,44.12,.31,.22,.14,'#83c0cf');
  }
  for(let k=start;k<b.p.length;k+=3){
    const x=b.p[k]-155;
    b.p[k]=53+x*(Math.abs(x)<6.5?1.19:1);
    b.p[k+1]*=1.17;b.p[k+2]=14.04+(b.p[k+2]-29)*.845;
  }
  const lamp=new THREE.Color().setRGB(3.9,1.35,.25);
  for(const x of [47,52,54,59])for(const y of [17,19,22,24])b.box(x,.09,y+.5,.075,.09,.35,lamp);
  for(const x of [46.1,59.9]){
    for(let k=0;k<3;k++)b.box(x,.19+.53*k,14.46,.58,.5,.29,'#16151b');
    b.box(x,2.11,26.92,1.24,.38,.17,'#168657');
  }
  for(let i=start;i<b.p.length;i+=3){b.p[i]+=14;b.p[i+2]+=14}
}

export function cinemaSeats(b,{x,y,w}) {
  const digits=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f];
  const lamps=new THREE.Color().setRGB(1.37,.43,.086);
  for(let j=0;j<w;j++){
    const u=x+j+.5,z=y+.5,r=(x+y+j)%7;
    b.box(u,0,z,.52,.4,.5,'#181820');
    const folded=x===68&&y===36&&j===2;
    if(folded)b.box(u,.38,z+.023,.72,.653,.146,'#812335');
    else b.box(u,.38,z-.08,.83,.15,.69,r===1?'#8d2035':'#ae2939');
    b.box(u,.38,z+.32,.87,.69,.17,'#761d33');
    b.box(u,.94,z+.29,.79,.13,.21,'#bd414c');
    for(const sign of [-1,1])b.box(u+sign*.42,.45,z,.095,.22,.57,'#422b26');
    for(const sign of [-1,1]){
      if(!folded)b.box(u+sign*.188,.532,z-.054,.343,.043,.56,r===1?'#922834':'#b14243');
      b.box(u+sign*.419,.665,z-.04,.082,.038,.462,'#312721');
    }
    b.box(u,.49,z+.405,.714,.389,.044,'#552133');
    b.box(u,.544,z+.429,.636,.251,.017,'#64243a');
    b.box(u,.751,z+.446,.172,.104,.019,'#cf9b51');
    b.box(u,.894,z+.417,.747,.044,.043,'#42232b');
    // A stitched head roll with a shallow lumbar pad, hinged shell
    // and aisle-side drink recess. Keep numbering legible from behind.
    b.box(u,.692,z+.203,.716,.289,.083,'#9d2639');
    b.box(u,.872,z+.17,.613,.104,.059,'#b6434a');
    for(const s of [-1,1]){
      b.box(u+s*.358,.523,z+.216,.034,.418,.071,'#602138');
      b.box(u+s*.318,.164,z+.061,.06,.347,.23,'#322d31');
      b.box(u+s*.323,.142,z+.31,.046,.406,.071,'#26252b');
      b.box(u+s*.316,.799,z+.433,.034,.031,.017,'#b7905b');
    }
    const number=(j+1+(x===68?5:0))%10;
    for(let k=0;k<7;k++)if(digits[number]&(1<<k)){
      const [dx,dy]=[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]][k];
      b.box(u+.022*dx,.802+.036*dy-(dx?.018:.005),z+.459,dx?.01:.052,dx?.036:.01,.009,'#302629');
    }
    if(!number)b.box(u-.06,.767,z+.459,.01,.074,.009,'#302629');
    if(j===0||j===w-1)b.box(u+(j===0?-.22:.22),.102,z-.255,.076,.065,.027,lamps);
    b.box(u+.408,.697,z-.201,.132,.031,.153,'#80594a');
    b.box(u+.408,.728,z-.201,.091,.008,.105,'#161b20');
  }
}
