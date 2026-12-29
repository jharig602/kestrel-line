// A single design for the pack, raid orders and the bevelled pickup. Use
// 100-unit drawings so the silhouette and the serial survive a 28px cell.
export function evidenceArt(g,d,w,h) {
  if(!d.serial)return false;
  const ink='#141b25', paper='#ffebbb', red='#ac3022', teal='#206d70';
  const box=(x,y,a,b,c,r=0)=>{
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill();
  };
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  const path=(c,width,...points)=>{
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke();}
    else{g.closePath();g.fillStyle=c;g.fill();}
  };
  const wash=(x,y,a,b,...colors)=>{
    const t=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t;
  };
  const label=(text,x,y,n,c,width)=>{
    g.fillStyle=c;g.font='900 '+n+'px monospace';g.textAlign='center';
    g.fillText(text,x,y,width);
  };
  const metal=wash(16,9,68,78,'#5e6d77','#eef0db','#8197a0','#374653','#bdccc6');
  const brass=wash(17,15,66,71,'#a7531f','#ffe5a0','#ba7a34','#ffcf75','#71391c');
  const stock=wash(26,8,71,79,'#fff6dc','#e3c38a','#997551');
  g.save();g.scale(w/100,h/100);
  g.lineJoin='round';g.lineCap='round';
  g.save();g.translate(47,44);g.rotate(-.16);g.translate(-47,-44);
  switch(d.id){
    case 'proof-reel': {
      // Five open spokes, wound acetate and a loose perforated tail.
      box(42,48,46,19,ink,1);
      for(let x=55;x<87;x+=7)for(const y of [50,62])box(x,y,4,3,paper);
      dot(42,43,37,ink);dot(42,41,36,metal);dot(42,41,31,ink);
      dot(42,41,29,metal);
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4-1.57,x=42+19*Math.cos(a),y=41+19*Math.sin(a);
        dot(x,y+1,8.8,paper);dot(x,y,8.7,ink);dot(x,y,6,'#3d3230');
      }
      dot(42,41,9,ink);dot(42,41,7,brass);box(39,38,6,6,ink,1);break;
    }
    case 'proof-die':
      box(12,19,69,62,ink,12);box(13,16,67,60,metal,10);
      box(13,11,67,58,brass,9);box(17,14,59,51,'#64391e',8);
      dot(46,39,24,brass);dot(46,39,20,ink);dot(46,39,16,'#53392a');
      for(let a=0;a<Math.PI*2;a+=Math.PI/4)
        path('#ffda8e',3,[46,39],[46+18*Math.cos(a),39+18*Math.sin(a)]);
      dot(46,39,8,brass);dot(46,39,4,ink);
      for(const x of [21,71])for(const y of [21,57])dot(x,y,2.3,metal);
      break;
    case 'proof-vial':
      g.translate(47,44);g.rotate(.52);g.translate(-47,-44);
      box(25,18,44,65,ink,13);box(27,19,40,61,'#91cdcc',12);
      box(30,23,34,54,'#173e48',9);
      box(30,37,34,40,wash(30,37,59,75,'#9ee96e','#168461','#104431'),9);
      path('#c1ff9a',2,[34,44],[60,35]);
      path('#aeed7b',0,[47,65],[36,59],[35,48],[45,52],[48,58],[52,47],[60,46],[57,56]);
      box(30,20,6,48,'#efffffa6',3);dot(55,65,2.5,paper);
      box(23,7,48,18,ink,4);box(24,6,46,15,metal,4);
      for(let x=28;x<69;x+=6)box(x,7,2,12,'#17232bb0');
      box(27,21,40,5,red);break;
    case 'proof-keyway':
      g.translate(47,44);g.rotate(.84);g.translate(-47,-44);
      box(36,31,22,51,ink,3);box(38,29,18,50,brass,2);
      box(40,38,4,36,'#fff0ad');box(56,53,12,9,brass);box(56,66,8,7,brass);
      path(ink,0,[36,83],[41,72],[48,79],[56,71],[58,82]);
      dot(47,23,22,ink);dot(47,22,20,brass);dot(47,22,12,ink);dot(47,23,9,'#4b3b31');
      box(26,34,42,6,metal,2);break;
    case 'proof-signal':
      box(7,19,79,52,ink,3);box(8,16,78,51,stock,3);
      for(const y of [21,58])for(let x=12;x<83;x+=8)dot(x,y,2.4,ink);
      for(let j=0;j<12;j++)for(let k=0;k<3;k++)
        if((j*5+k*3)%7<3)box(14+j*5.6,31+k*7,4,5,ink,1);
      box(62,16,5,51,red);box(72,16,14,51,metal,3);break;
    case 'proof-pass':
      box(7,17,79,51,ink,5);box(8,15,77,50,stock,5);
      box(11,18,71,44,'#163944',4);box(12,21,68,6,teal);
      dot(26,39,9,paper);dot(30,35,8,'#163944');
      label('217',57,47,24,paper,39);box(15,53,60,3,'#ea9347');
      for(let y=20;y<62;y+=8)box(78,y,4,4,ink);break;
    case 'proof-portrait':
      box(10,12,73,65,ink,2);box(9,10,72,64,stock,2);
      box(14,15,62,47,wash(14,15,20,62,'#7c6047','#e8d0a3','#584033'));
      for(const [x,y] of [[25,37],[63,36],[44,31]]){
        dot(x,y,8,ink);dot(x,y+2,6,'#c79466');box(x-9,y-6,18,4,ink,2);
        box(x-10,y+9,21,60-y-9,ink,6);
        path('#c2986c',2,[x-4,y+9],[x,y+14],[x+4,y+9]);
      }
      box(18,66,20,2,'#866448');break;
    case 'proof-seeds':
      box(17,10,57,74,ink,4);box(18,9,55,72,stock,3);
      path('#9c6535',0,[18,9],[46,28],[73,9]);path('#fcdd99',0,[18,8],[46,24],[73,8]);
      box(21,30,49,44,teal,2);box(24,33,43,38,paper);
      for(let y=35;y<=51;y+=8)path('#164e40',0,[45,y],[55+(y-35)*.36,y+14],[35-(y-35)*.36,y+14]);
      box(43,62,5,7,'#51362c');dot(46,21,7,red);dot(44,19,2,'#fcac65');break;
    case 'proof-chart':
    case 'proof-room':
    case 'proof-roster': {
      const room=d.id==='proof-room',chart=d.id==='proof-chart';
      box(14,12,65,69,ink,3);box(15,10,63,68,room?'#456883':red,2);
      box(18,7,57,68,room?'#a5daec':stock,1);box(22,13,49,7,room?'#324956':chart?teal:red);
      for(let y=28;y<70;y+=8)box(23,y,47,1.4,'#5b504b87');
      if(chart){
        for(let x=26;x<70;x+=8)box(x,23,1,46,'#4568825e');
        path(red,4,[23,47],[31,47],[37,31],[45,57],[56,36],[62,44],[70,39]);
      }else if(room){
        label('217',46,44,24,ink,43);
        for(const x of [24,51])box(x,51,17,3,'#284d76');
        dot(32,62,7,red);dot(32,62,4,'#94bfc6');
      }else{
        for(let j=0;j<5;j++){
          box(23,25+j*9,7,6,teal);box(34,25+j*9,36-j%3*7,6,ink);
        }
        box(30,4,32,10,metal,3);box(38,6,16,4,ink,2);
      }
      break;
    }
    default:g.restore();g.restore();return false;
  }
  g.restore();
  // The brass tab sits below the object, clear of top-corner status marks.
  box(28,68,67,27,'#0d151d',5);box(30,69,63,23,d.serial>=20?'#ffa669':'#ffd07c',4);
  box(32,70,58,2,paper);dot(36,81,3,ink);
  label('EV '+String(d.serial).padStart(2,'0'),65,87,17,ink,50);
  g.restore();return true;
}
