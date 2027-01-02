// One field silhouette per throwable, shared between the inventory and
// flight. Draw at the destination resolution, with no dependence on atlases.
const finishes={
 bottle:['#455646','#dc6a37','B',21],
 frag:['#59603a','#efa65c','FRG',31],pebble:['#697453','#ecbd6d','PBL',27],scree:['#424747','#de7242','SCR',35],
 smoke:['#bcc2b4','#488984','WHT',25],ruby:['#90343c','#e25353','RED',25],
 sapphire:['#304967','#568ae0','BLU',24],ochre:['#805328','#f4b444','OCH',23],
 flash:['#404442','#ebc74b','FL',22],arc:['#627781','#bcecff','ARC',21],
 kiln:['#7b3620','#f58339','KIL',26],lark:['#6d2e38','#ff5674','LRK',17],
 whistler:['#254844','#8dd8aa','WH',22],chatter:['#413952','#cda8d4','CH',25]
};
const cache=new Map();
export function grenadeArt(g,kind,size){
  if(!Object.hasOwn(finishes,kind))return false;
  if(!cache.has(kind)){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    stamp(canvas.getContext('2d'),kind);
    cache.set(kind,canvas);
  }
  g.drawImage(cache.get(kind),-size/2,-size/2,size,size);
  return true;
}
function stamp(g,kind){
  const [body,band,code,r]=finishes[kind],steel='#818782',dark='#242925';
  const frag=['scree','pebble','frag'].includes(kind),small=kind==='pebble',port=kind==='flash'||kind==='arc';
  g.translate(128,128);g.scale(2,2);g.rotate(-.31);
  function block(x,y,w,h,color,corner=1){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,corner);g.fill();
  }
  function plated(x,y,w,h,c,corner){
    block(x,y,w,h,c,corner);
    const v=g.createLinearGradient(x,0,x+w,0);
    for(const [p,tint] of [[0,'#020506ad'],[.1,'#080e1422'],[.25,'#ffffd960'],[.34,'#fffde029'],[.55,'#ffffff00'],[.87,'#050915b8'],[1,'#fffcce24']])v.addColorStop(p,tint);
    block(x,y,w,h,v,corner);
  }
  function ring(x,y,r,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();}
  function line(pts,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const xy of pts)g.lineTo(...xy);g.stroke();}
  if(kind==='bottle'){
    plated(-20,-22,40,74,body,9);plated(-15,-29,30,23,body,9);
    plated(-8,-47,16,26,body,4);plated(-10,-49,20,7,dark,2);
    plated(-20,4,40,29,'#c2ac81',2);plated(-20,22,40,7,band,1);
    line([[-6,17],[0,8],[6,17],[-6,17]],2,dark);
    line([[-3,-47],[1,-56],[18,-53],[22,-40]],7,'#bdb6a0');
    line([[-12,-12],[-12,0]],2,'#efeec7');return;
  }
  if(kind==='whistler'){
    plated(-29,-38,58,79,dark,9);
    for(const y of [-34,27]){
      plated(-30,y,60,10,steel,3);
      for(const x of [-24,24])ring(x,y+5,1.7,1.5,dark);
    }
    plated(-22,-33,44,7,band,1);plated(7,-51,12,14,band,3);
    ring(-15,-43,12,3,'#cec5a8');ring(0,2,21,3,body);ring(0,2,18,2,steel);
    for(let i=-2;i<3;i++)block(-16+2*i*i,i*6,32-4*i*i,3,'#060f11',1.5);
    return;
  }
  const top=frag?-20:-30,base=small?43:51;
  plated(-13,-45,26,28,dark,4);plated(-16,-37,33,16,steel,3);
  plated(-r,top,r*2,base-top,body,frag?r*.91:4);
  if(frag){
    if(!small){
      g.save();g.clip();
      for(let i=-2;i<=2;i++){
        const x=i*r*.38;
        line([[x*.72,top],[x,11],[x*.77,base]],3,'#14191ab0');
      }
      for(let y=-7;y<44;y+=13){
        line([[-r,y],[0,y+2],[r,y]],3,'#0c1114c4');
        line([[-r,y+2],[0,y+4],[r,y+2]],1,'#ffe8a255');
      }
      g.restore();
    }
    plated(-16,-25,32,7,band,2);
    if(small)plated(-r,6,2*r,6,band);
  }else{
    for(const y of [top,base-6]){plated(-r-1,y,2*r+2,6,steel,2);block(-r,y+4,2*r,2,'#0b141888');}
    plated(-r,-20,r*2,port?6:14,band);
    plated(-r,35,r*2,4,band);
    if(port||kind==='chatter'){
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
        const x=i*r*.57-3.5,y=-5+10*j;
        block(x,y+1,7,7,'#b5bdad',3);block(x,y,7,7,'#0e1519',3);
      }
    }else{
      block(-r*.77,-3,1.52*r,18,'#121b209c');
      g.font='bold 13px monospace';g.fillStyle='#e4dfc8';g.textAlign='center';g.fillText(code,0,10);
      for(let i=0;i<4;i++)block(-r*.67,18+3*i,r*(1.2-i%3*.18),1.3,'#fffad9ac');
    }
    if(kind==='kiln')for(let j=-1;j<=1;j++)line([[j*11-5,-8],[j*11+1,-18]],4,dark);
    if(kind==='lark')plated(-r-1,27,r*2+2,6,steel);
  }
  for(let i=1;i<=43;i++)block(Math.cos(i*1.27)*r*.82,Math.sin(i*2.33)*22+14,i%3+.45,.61,i%2?'#ffe5bb55':'#090e1566');
  plated(-12,-50,23,15,steel,2);
  if(kind==='chatter'||kind==='lark'){
    plated(-15,-46,30,6,steel,2);plated(-9,-51,18,6,band,1);
    if(kind==='lark')ring(-14,-42,11,2.6,'#d2c9b0');
    return;
  }
  const lever=[[-17,-50],[11,-50],[r+5,-22],[r+6,17]];
  line(lever,8,dark);line(lever,5,'#979c8d');line(lever,1.2,'#eadfc3');
  line([[-5,-42],[-21,-37]],3,'#c9c8b8');
  ring(-5,-42,3,3,'#baa263');ring(-26,-34,12,4,'#202526');ring(-26,-35,12,2,'#e8debf');
}
