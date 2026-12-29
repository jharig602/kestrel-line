// Calibre cartons and stamped magazines, shared between the pack and world.
// Paint at the destination canvas scale to keep the labels sharp on high DPI.
import { magazineBands } from '../ui/lootArt.js';
import { AMMO } from '../../shared/items/ammo.js';

export function supply(g,d,w,h){
  if(d.id!=='l-clean' && d.type!=='ammo' && d.type!=='magazine')return false;
  g.save(); g.scale(w/100,h/100);
  const dark='#111a21', rim='#a4b6bb', bone='#f7edcb';
  const grad=(x,y,X,Y,...inks)=>{
    const t=g.createLinearGradient(x,y,X,Y);
    inks.forEach((c,i)=>t.addColorStop(i/(inks.length-1),c));
    return t;
  };
  const block=(x,y,W,H,c,r=0)=>{
    g.beginPath(); g.roundRect(x,y,W,H,r); g.fillStyle=c; g.fill();
  };
  const oval=(x,y,R,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,R,0,Math.PI*2);g.fill();
  };
  const label=(s,x,y,n,width,c)=>{
    g.fillStyle=c; g.font='900 '+n+'px sans-serif';g.textAlign='center';
    g.fillText(s,x,y,width);
  };
  const brass=grad(0,0,15,0,'#63361e','#db8c44','#fff0b0','#bb8241','#603617');
  if(d.id==='l-clean'){
    // Rolled canvas pouch with a brass pull rod and a bottle of oil. The
    // cleaning kit used to show the exact same brush as a separate trade item.
    g.translate(50,50);g.rotate(-.24);g.translate(-50,-50);
    block(11,21,78,64,dark,8);
    block(13,19,74,60,grad(0,18,0,80,'#a39e63','#4f6041','#293325'),6);
    block(18,26,64,42,'#222c24',4);
    for(const x of [23,32,41]){
      block(x,13,5,48,grad(x,0,x+5,0,'#72411e','#ffdd83','#906337'),1);
      block(x-1,12,7,13,'#a4753c',2);
      for(let y=12;y<25;y+=3)block(x-2,y,9,1,bone);
    }
    block(55,24,16,9,rim,2);
    block(52,32,23,34,grad(52,0,75,0,'#8d361c','#fc9942','#702e1a'),3);
    block(53,40,21,16,bone,1);
    label('OIL',63,52,11,19,dark);
    block(14,57,72,20,grad(0,57,0,77,'#a9a773','#61673f'),4);
    for(let i=19;i<83;i+=6)block(i,60,3,1,bone);
    block(32,54,14,28,dark,2);block(34,57,10,12,'#b58a50',2);
    block(36,59,6,8,dark,1);
  }else if(d.type==='ammo'){
    const [key,load]=d.id.split('-'), shell=key.endsWith('g');
    const hue=({buck:'#b64128',slug:'#446766',tracer:'#b74b2d',trace:'#b74b2d',
      patrol:'#35888a',steel:'#427190',ap:'#303f52',hp:'#833e2d',core:'#487894',
      tip:'#397353',hollow:'#a3492d',match:'#844825',field:'#58733e',plus:'#9c4e32'})[load]||'#78613b';
    block(7,23,73,65,'#161617',5);
    block(9,19,69,59,grad(0,18,0,79,bone,'#b4854e'),3);
    block(10,22,67,8,hue);
    block(10,32,67,30,dark);
    const calibre=AMMO[d.id].calibre.replace('.38 Special','.38 SPL');
    label(calibre,40,56,26,55,bone);
    block(10,63,67,13,hue);
    label(load==='standard'?'STD':load.toUpperCase(),39,74,13,51,'white');
    for(let i=0;i<8;i++)block(13+7*i,78,4,3,'#594730');
    g.translate(78,8);g.rotate(.14);
    block(-2,15,19,65,'#0d171dc2',4);
    if(!shell){
      g.fillStyle=grad(0,0,15,0,'#512616','#efa769','#8d371c');
      g.beginPath();g.moveTo(2,28);g.quadraticCurveTo(2,9,7,0);g.quadraticCurveTo(13,9,13,28);g.fill();
    }
    block(0,shell?11:26,15,shell?65:48,shell?hue:brass,3);
    if(shell)for(let j=1;j<15;j+=3)block(j,15,1,41,'#f9e7c567');
    block(0,shell?58:68,15,shell?16:6,brass);
    block(-1,75,17,4,brass,1);
  }else{
    const band=magazineBands[d.gunId]||'#a8bfbc', pistol=d.gunId.startsWith('pistol');
    const belt=['rifle-anvil','rifle-sleet','rifle-hail'].includes(d.gunId);
    const W=belt?67:pistol?29:d.gunId.startsWith('smg')?33:47;
    const H=d.drum?49:d.reserve?80:d.extended?76:67;
    g.translate(50,d.drum?7:(100-H)*.5-1);
    g.rotate(d.drum?.055:belt?.055:.115);
    g.translate(-W*.5+3,0);
    block(-2,3,W+5,H,dark,4);
    block(3,0,W-6,8,grad(0,0,0,9,'#5d4429','#ffdc88','#a05529'),3);
    block(0,6,W,H-8,grad(0,0,W,0,rim,'#42515c','#25353f','#495860',dark),3);
    for(let i=0;i<3;i++){
      const x=W*(.17+.27*i);
      block(x,14,5,H-23,'#151f26',2);
      block(x+4,16,1.6,H-27,'#84939b',1);
    }
    block(-2,7,W+4,5,dark,2);block(1,7,W-3,1.5,rim);
    block(-3,H-6,W+6,8,dark,2);block(-2,H-5,W+3,2,'#616c6d');
    block(-1,18,W+2,9,band,1);block(1,18,W,1.3,'#fff8d788');
    if(d.extended)block(-1,29,W+2,4,d.reserve?'#85ede0':'#ffb448');
    if(belt){
      block(2,8,W-4,7,'#717b73',1);
      for(const x of [6,W-14]){
        block(x,5,9,H-13,grad(x,0,x+9,0,'#8f9690','#444e4d','#162126'),1);
        block(x-1,14,11,8,dark,1);
        block(x,16,9,3,rim,1);
      }
    }
    for(let j=0;j<(d.drum?2:4);j++){
      const x=W-3,y=15+j*6;
      oval(x,y,1.6,'#89918f');oval(x,y-.35,1.22,dark);
    }
    if(d.drum){
      for(const [R,c] of [[29,dark],[26,rim],[24,'#2a363d'],[19,dark],[16,band],[12,dark]])oval(W*.5,57,R,c);
      for(let i=0;i<10;i++)oval(W*.5+21*Math.cos(i*.628),57+21*Math.sin(i*.628),1.45,rim);
      for(let i=0;i<18;i++){
        const a=i*Math.PI/9;
        oval(W*.5+27*Math.cos(a),57+27*Math.sin(a),1,'#687479');
      }
    }else{
      block(belt?13:0,H-33,belt?W-26:W,23,'#12191cf5',2);
      block(belt?14:2,H-32,belt?W-28:W-4,1,'#91a3aa');
      block(2,H-4,W-4,1.7,band);
    }
    label(String(d.capacity),W*.5,d.drum?63:H-15,d.drum?15:19,d.drum?20:W-4,bone);
  }
  g.restore();return true;
}
