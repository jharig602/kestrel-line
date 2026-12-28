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
  const tex=titleCard(), screen=new Builder();
  disposables.push(tex);
  // A shallow rake on the front of the existing screen wall.
  screen.quad([150.9,.18,29.23],[159.1,.18,29.23],[159.1,2.72,29.12],[150.9,2.72,29.12],
    [0,.043,.999],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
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
      if(side===-1?y===38:y===36)continue;
      b.box(155+side*7.98,.13,y,.12,1.51,1.95,y%4?'#64203a':'#762237');
      b.box(155+side*7.89,1.25,y,.12,.31,.2,'#ffd48a');
    }
  }
  for(const x of [152,158])b.box(x,1.95,44.5,1.45,.14,.75,'#201b29');
  // A second band ties the curtain pelmet to the outer screen housing.
  b.box(155,1.9,28.63,11.95,.82,.79,'#311e25');
  // Projection booth and the housings on either side of the door.
  for(const x of [151.7,157.6]) {
    b.box(x,1.91,44.46,.65,.47,.61,'#29252b');
    b.box(x,2.02,44.12,.31,.22,.14,'#83c0cf');
  }
}

export function cinemaSeats(b,{x,y,w}) {
  for(let j=0;j<w;j++){
    const u=x+j+.5,z=y+.5,r=(x+y+j)%7;
    b.box(u,0,z,.52,.4,.5,'#181820');
    b.box(u,.38,z-.08,.83,.15,.69,r===1?'#8d2035':'#ae2939');
    b.box(u,.38,z+.32,.87,.69,.17,'#761d33');
    b.box(u,.94,z+.29,.79,.13,.21,'#bd414c');
    for(const sign of [-1,1])b.box(u+sign*.42,.45,z,.095,.22,.57,'#422b26');
    b.box(u,.76,z+.413,.16,.09,.018,'#cf9b51');
  }
}

export function carpet(g) {
  g.fillStyle='#451426eb';g.fillRect(147,29,16,15);
  for(let y=29.5;y<44;y+=.5)for(let x=147.5;x<163;x+=.5){
    g.fillStyle='#bd5b493b';g.fillRect(x,y,.09,.09);
  }
  for(const x of [147.4,148.8,154.1,155.9,161.2,162.6]) {
    g.fillStyle='#d99a56b0';g.fillRect(x,29,.09,15);
    for(let y=31;y<44;y+=1.5){g.fillStyle='#ffdda0';g.fillRect(x-.04,y,.17,.32)}
  }
  const spill=g.createRadialGradient(155,29,0,155,29,6);
  spill.addColorStop(0,'#81d9ff85');spill.addColorStop(1,'#5794d300');
  g.fillStyle=spill;g.fillRect(149,29,12,6);
}
