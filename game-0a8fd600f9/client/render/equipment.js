// The armory rasterizer, floor mesh and character worker all read these faces.
// Local dimensions in mm. Y up, Z out from the displayed side of the item.
const ink=0x1c252a, rubber=0x344047, steel=0xabb5b0, brass=0xe3ae58, bone=0xf3e8c9;
const designs={
  // shell, binding, recognition mark
  'rig-sorter':[0xa2784c,0x5a4130,0xffbc54],
  'rig-underpass':[0x969fa2,0x384b62,0xe3dac8],
  'rig-ferry':[0x285d73,0x233442,0x57c6b8],
  'rig-stoker':[0x9c4f35,0x4a322e,0xe9a342],
  'rig-pathfinder':[0x476247,0x283f37,0xd6bd88],
  'rig-gantry':[0x556b74,0x263946,0xf7b63a],
  'rig-porcelain':[0xc8c7bb,0x334e59,0x4ababd],
  'rig-redoubt':[0x7e3940,0x34323a,0xb5b8af],
  'rig-keystone':[0x293b58,0x161f31,0xc88357],
  'rig-bulwark':[0x343d44,0x4f5842,0xc0a05a],
  'helm-brakeman':[0x8b5438,0x55331f,0xeaba59],
  'helm-foundry':[0x9f4130,0x463431,0xd0a577],
  'helm-rivet':[0x778364,0x414e3b,0xd4c299],
  'helm-skylark':[0x929970,0x364e39,0xdacc9f],
  'helm-lock':[0x273f5d,0x222e3c,0xc8d2da],
  'helm-flint':[0x958d7a,0x534f43,0xdeb370],
  'helm-switchyard':[0x475f75,0x242831,0xee8034],
  'helm-bastion':[0x50545e,0x292933,0xbea374],
  'helm-tarn':[0x557555,0x263c34,0xb3bd79],
  'helm-warden':[0x2c3240,0x171e27,0xffb145],
  'bag-ticket':[0xb5673f,0x5d372b,brass],
  'bag-quiver':[0x886442,0x4e382d,0x96a9b4],
  'bag-parcel':[0x546f87,0x313f4f,0xe4af55],
  'bag-wader':[0x2f6860,0x1d4143,0xfac747],
  'bag-climber':[0x993247,0x383642,0xdbe1df],
  'bag-toolbox':[0x6e7354,0x29312c,0xd1bc8d],
  'bag-frost':[0xa04435,0x414c56,0xdcb888],
  'bag-aid':[0xe9e0c8,0x1d5957,0xf78631],
  'bag-rapid':[0x384550,0x1e2b33,0x67bbc4],
  'bag-portage':[0x494848,0x232832,0xe1a739],
};
export const equipmentIds=Object.keys(designs);
export const hasEquipment=id=>Object.hasOwn(designs,id);
export function equipmentView(id){
  return id.startsWith('helm-')?[.72,.28]:id.startsWith('bag-')?[.36,.27]:[.25,.19];
}
const sides=[-1,1];
export function equipmentTools(){
  const faces=[];
  function face(pts,color,material='polymer',edge=false){faces.push({pts,color,material,edge});}
  function join(a,b,c,m,edge){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face([a[i],a[j],b[j],b[i]],c,m,edge);
    }
  }
  // Wind the front counterclockwise. Inset only the front rim of padded panels.
  function panel(points,z,d,c,bevel=0,m){
    const back=points.map(([x,y])=>[x,y,z-d/2]);
    const rim=points.map(([x,y])=>[x,y,z+d/2-bevel]);
    join(back,rim,c,m);
    face(back.reverse(),c,m);
    if(!bevel){face(rim,c,m);return;}
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
    const cx=Math.min(...xs)+w/2,cy=Math.min(...ys)+h/2;
    const top=rim.map(([x,y,z])=>[x+(cx-x)*bevel*2/w,y+(cy-y)*bevel*2/h,z+bevel]);
    join(rim,top,c,m,true);face(top,c,m);
  }
  function box(x,y,z,w,h,d,c,r=0,m){
    const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2;
    const k=Math.min(r,w*.45,h*.45);
    panel(k?[[a+k,l],[b-k,l],[b,l+k],[b,t-k],[b-k,t],[a+k,t],[a,t-k],[a,l+k]]:
      [[a,l],[b,l],[b,t],[a,t]],z,d,c,Math.min(k*.52,d*.46),m);
  }
  function tape(x,y,u,v,z,w,d,c,m){
    const f=w*.5/Math.hypot(u-x,v-y),a=(y-v)*f,b=(u-x)*f;
    panel([[x-a,y-b],[u-a,v-b],[u+a,v+b],[x+a,y+b]],z,d,c,0,m);
  }
  function stud(x,y,z,r,c=brass){
    panel(Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4)]),z,5,c,1,'satin');
  }
  function buckle(x,y,z,w=32,c=steel){
    box(x,y,z,w,w*.81,9,c,4,'satin');
    box(x,y,z+5,w*.68,w*.49,3,ink);
    box(x,y,z+7,w*.16,w*.52,3,c);
  }
  function pocket(x,y,z,w,h,c,binding,tab){
    box(x,y,z+16,w,h,38,c,Math.min(13,w*.17),'check');
    box(x,y+h*.28,z+36,w+2,h*.36,14,binding,7);
    box(x,y+h*.07,z+44,w*.27,h*.38,7,tab,3);
    stud(x,y+h*.02,z+49,4,steel);
  }
  return {face,join,box,panel,tape,stud,buckle,pocket,faces};
}

function rig(id,[c,b,a],{box,panel,tape,buckle,pocket,stud}){
  const belt=id==='rig-sorter'||id==='rig-pathfinder', light=id==='rig-underpass';
  const heavy=['rig-bulwark','rig-redoubt','rig-keystone'].includes(id);
  const w=heavy?166:light?136:146, z=heavy?186:light?157:171;
  // Open neck, front and rear shoulder straps, side closures and back plate.
  if(!belt)box(0,7,-146,w*1.88,286,42,c,30);
  for(const s of sides){
    box(s*171,-80,0,33,belt?78:110,260,b,12);
    for(const h of [-101,-62])box(s*187,h,0,9,19,224,c);
    box(s*101,233,0,heavy?84:light?39:55,34,212,b,12);
    for(const f of sides){
      tape(s*99,236,s*(belt?138:113),belt?-66:74,f*125,belt?42:light?35:60,42,c);
      box(s*101,210,f*146,heavy?74:49,72,14,b,7);
    }
    buckle(s*102,186,158,39,light?rubber:steel);
    box(s*101,252,0,37,6,66,a);
  }
  box(0,-90,125,364,belt?94:123,66,b,15);
  if(!belt){
    panel([[-w+28,-154],[w-28,-154],[w,-126],[w,77],[w-47,161],[-w+47,161],[-w,77],[-w,-126]],z-30,60,c,12,'check');
    for(const s of sides)tape(s*(w-9),76,s*(w-53),151,z,12,8,b);
  }
  const row=(n,y,h,width,inkColor=c)=>{
    const step=width/n;
    for(let j=0;j<n;j++)pocket((j-(n-1)/2)*step,y,z,step-6,h,inkColor,b,a);
  };
  switch(id){
    case 'rig-sorter':
      row(5,-103,77,368);
      for(const side of sides){
        pocket(side*131,-20,z-4,81,79,c,b,a);
        pocket(side*112,58,z-8,65,66,c,b,a);
      }
      for(const s of sides)for(let k=0;k<3;k++)box(s*(119+3*k),100-k*33,152,50,15,10,b);
      break;
    case 'rig-underpass':
      for(const s of sides)for(let i=0;i<5;i++)
        tape(0,47-i*36,s*105,92-i*36,z+1,5,5,b);
      box(0,0,z+4,19,282,8,b);box(-65,100,z+4,65,20,7,a);
      for(const s of sides)box(s*110,-65,z+6,85,52,12,b,7);
      break;
    case 'rig-ferry':
      for(const s of sides){
        box(s*79,11,z,121,238,40,c,18);
        box(s*79,79,z+21,113,48,9,a);
        box(s*79,79,z+27,113,11,5,bone);
        pocket(s*81,-58,z+22,104,104,c,b,steel);
      }
      box(0,0,z+3,18,302,12,ink);
      buckle(0,14,z+18);
      box(73,76,z+32,41,43,6,b);tape(59,75,72,66,z+38,6,4,bone);
      tape(72,66,87,75,z+38,6,4,bone);break;
    case 'rig-stoker':
      panel([[-87,-243],[87,-243],[126,-106],[112,112],[-112,112],[-126,-106]],z+5,24,c,9);
      for(const s of sides){
        tape(s*113,124,s*78,-225,z+19,13,9,b);
        for(const y of [-208,104,-51])stud(s*(y< -100?80:102),y,z+26,7);
      }
      pocket(0,-16,z+20,155,128,b,c,a);
      for(const s of sides)box(s*165,194,5,114,68,234,b,21);
      for(let i=0;i<3;i++)box(0,-105-i*44,z+23-i*3,188-i*8,49,16,[0x723f36,0x664039,0x513638][i],7);
      for(const y of [-171,-194])box(0,y,z+33,139,11,7,a);
      break;
    case 'rig-pathfinder':
      box(0,15,141,144,215,44,c,18);
      box(0,91,168,110,60,12,b,6);
      stud(0,93,177,24,a);stud(0,93,182,17,b);tape(-6,82,6,104,186,7,4,bone);
      for(const s of sides){
        tape(s*114,126,-s*118,-92,165+s*6,31,12,b);
        pocket(s*131,-64,z+5,83,148,c,b,a);
        pocket(s*203,-90,76,51,115,b,c,a);
      }
      buckle(0,17,184,50);pocket(0,-98,z,147,83,c,b,a);break;
    case 'rig-gantry':
      for(const s of sides){
        box(s*171,190,0,147,82,261,c,27);
        box(s*184,198,133,78,23,13,a);
        for(const y of [114,29])stud(s*116,y,z+13,6);
      }
      for(const y of [36,66,96])for(let i=-2;i<=2;i++)box(i*49,y,z+4,43,17,11,b,3);
      box(-61,102,z+13,103,22,9,a);
      row(3,-66,149,277);
      box(188,2,123,68,165,93,rubber,8);box(201,155,125,11,159,11,ink);
      box(183,33,172,50,36,9,b);box(183,37,179,34,12,6,a);
      break;
    case 'rig-porcelain':
      box(0,14,z,273,259,37,0xf2e8d2,36);
      for(const x of [74,93])box(x,125,z+22,12,27,9,0x20749c);
      for(let i=-1;i<=1;i++)for(let k=0;k<3;k++)
        box(i*79,84-k*76,z+7,73,71,25,i===0&&k===0?b:0xebe8d9,11);
      for(const s of sides)tape(0,69,s*28,96,z+22,10,6,a);
      box(0,-123,z+10,291,42,19,b,8);buckle(0,-123,z+24,42,a);break;
    case 'rig-redoubt':
      for(const s of sides)for(let i=0;i<3;i++)
        box(s*(167+20*i),206-i*42,3,112,54,228-i*9,i===1?b:c,15);
      box(0,-152,143,259,162,75,c,22);
      for(const x of [-91,0,91])pocket(x,-115,214,85,111,b,c,a);
      for(let i=0;i<4;i++){
        const y=102-i*66;
        box(0,y,z+5,245+i*17,77,29,c,12,'satin');
        box(0,y-27,z+21,233+i*17,11,7,b);
        for(const s of sides)stud(s*(99+i*8),y,z+23,6);
      }
      for(const s of sides)pocket(s*182,-85,137,60,132,b,c,a);
      box(0,124,z+21,92,13,8,a);break;
    case 'rig-keystone':
      panel([[-68,-101],[68,-101],[130,68],[84,140],[-84,140],[-130,68]],z+11,40,b,10,'satin');
      panel([[-18,-49],[18,-49],[57,97],[-57,97]],z+33,14,bone,6);
      for(const s of sides){
        tape(s*108,70,s*47,-83,z+33,18,9,c);
        tape(s*71,54,0,2,z+35,17,9,a);
      }
      row(4,-130,102,320);break;
    case 'rig-bulwark':
      for(let i=0;i<3;i++)box(0,-188-i*48,141,306-i*19,68,70-i*7,i===1?b:c,14);
      box(0,203,-87,248,119,94,c,16);
      box(0,177,130,205,78,66,b,18);
      for(const s of sides){
        box(s*201,157,12,113,134,250,c,29);
        box(s*201,181,139,101,26,12,a);
        box(s*106,197,67,65,103,199,b,18);
        pocket(s*177,-109,136,72,167,b,c,a);
      }
      for(let i=0;i<3;i++)box(0,108-i*48,z+10,222+i*29,47,32,i===1?a:b,9);
      row(3,-84,122,278);box(0,-275,177,148,19,9,a);break;
  }
}

function helmet(id,[c,b,a],{face,join,box,panel,tape,stud}){
  // Cross sections run from the rolled lower edge to the crown.
  const cap=id==='helm-brakeman', pot=id==='helm-rivet';
  const heavy=['helm-bastion','helm-warden','helm-switchyard'].includes(id);
  const W=cap?111:heavy?132:122,D=W+13,H=cap?128:pot?158:id==='helm-skylark'?139:151;
  const segments=id==='helm-flint'?8:20;
  const ring=(y,w,d,offset=0)=>Array.from({length:segments},(_,i)=>{
    const t=i*2*Math.PI/segments;return [w*Math.sin(t),y,d*Math.cos(t)+offset];
  });
  const profile=cap?[[33,1],[48,1.05],[94,1.03],[123,.88],[135,.55]]:
    [[31,1],[43,1.02],[74,.96],[H-44,.82],[H-19,.61],[H-5,.34],[H,.14]];
  let prev;
  for(const [h,r] of profile){
    const next=ring(h,W*r,D*r);
    if(prev)join(prev,next,h<=48?b:c,cap?'check':'polymer',h===H-5);
    else face(next.slice().reverse(),ink);
    prev=next;
  }
  face(prev,c);
  function band(y,w,d,h,color){
    const low=ring(y,w,d),high=ring(y+h,w,d);
    join(low,high,color);join(high,ring(y+h+2,w-9,d-9),color,'polymer',true);
    join(ring(y,w-9,d-9),low,ink);
  }
  function shield(top,bottom,shade,light){
    // Curved lens with rubber edging, a tinted inset and a reflected horizon.
    const arc=(y,depth)=>Array.from({length:13},(_,i)=>{
      const t=(i-6)*.196;return [(W+10+depth)*Math.sin(t),y,(D+4+depth)*Math.cos(t)+8];
    });
    for(const [lo,hi,d,color,mat] of [[bottom,top,0,ink],[bottom+8,top-8,2,shade,'glass'],
      [top-19,top-14,4,light,'glass'],[bottom+9,bottom+14,4,b,'polymer']]){
      const low=arc(lo,d),high=arc(hi,d);
      for(let i=0;i<12;i++)face([low[i],low[i+1],high[i+1],high[i]],color,mat);
    }
    for(const s of sides)box(s*W,top-16,57,27,46,47,b,8);
  }
  function cups(h,color){
    for(const s of sides){
      box(s*(W-15),19-h/2,-18,42,h+50,152,b,16);
      box(s*(W+6),4-h/2,-9,27,h+18,91,color,12);
      box(s*(W+19),8-h/2,0,8,18,54,a);
    }
  }
  function ridge(x,color){
    box(x,H-4,0,24,21,97,color,5);
    box(x,H-18,58,24,23,38,color,5);
    box(x,H-39,92,24,26,36,color,5);
  }
  function jaw(){
    panel([[-57,-107],[57,-107],[102,-57],[102,-34],[-102,-34],[-102,-57]],132,46,c,9);
    for(const s of sides)box(s*100,-66,76,37,60,121,b,10);
    for(let i=-2;i<=2;i++)box(i*20,-68,156,11,30,7,ink,3);
  }
  switch(id){
    case 'helm-brakeman':
      box(0,31,106,198,15,107,b,7);
      for(const s of sides)box(s*43,130,0,9,7,73,a);
      band(52,117,132,10,a);box(0,88,128,52,40,12,b,6);
      for(const h of [81,94])box(0,h,136,32,6,4,a);
      for(const s of sides)box(s*74,36,108,13,10,118,c);
      break;
    case 'helm-foundry':
      box(0,-48,-101,228,229,73,c,26);
      for(const s of sides){
        box(s*105,-59,-26,57,223,158,c,16);
        for(let i=0;i<5;i++)box(s*108,4-i*38,-19,59,8,157,b);
        box(s*104,-64,56,39,210,14,a,6);
      }
      band(34,124,141,16,a);break;
    case 'helm-rivet':
      band(18,146,156,11,b);join(ring(29,146,156),ring(54,120,132),c);
      for(let i=-1;i<=1;i++)stud(126*Math.sin(.53*i),59,138*Math.cos(.53*i),7,a);
      box(0,51,-101,197,137,49,b,16);
      for(const s of sides)tape(s*105,34,s*49,-97,49,14,14,0x6c4935);
      box(0,-96,50,107,12,14,0x6c4935);
      break;
    case 'helm-skylark':
      for(const s of sides){
        box(s*103,66,0,29,25,159,b,8);
        for(let i=0;i<3;i++)box(s*58,128-i*6,30-i*32,16,10,21,b,4);
      }
      for(const s of sides){
        tape(s*109,40,s*65,-85,31,10,10,b);
        box(s*22,140,1,16,6,50,ink,3);
      }break;
    case 'helm-lock':
      cups(38,c);band(45,126,140,16,b);
      box(0,-51,-100,205,182,59,b,20);
      shield(43,-38,0x577787,0xc7e7ee);
      for(const s of sides)stud(s*121,26,82,17,steel);
      for(const s of sides)box(s*43,103,100,27,16,39,a,4);
      break;
    case 'helm-flint':
      band(35,124,137,15,a);
      for(const s of sides){
        box(s*109,77,-2,35,53,119,b,10);
        for(let i=0;i<3;i++)box(s*127,79,i*26-27,6,19,12,a);
      }
      band(43,123,139,23,b);box(0,64,135,68,47,26,c,7);
      box(0,61,151,47,23,8,ink);stud(0,62,157,10,a);
      for(const s of sides)ridge(s*29,c);break;
    case 'helm-switchyard':
      cups(57,rubber);band(38,136,151,24,b);
      box(0,-74,-93,238,199,94,c,22);
      shield(33,-4,0x263947,0xa9c4d1);jaw();
      box(0,-25,138,199,48,32,b,10);
      for(const s of sides)for(let i=0;i<3;i++)
        box(s*75,-13-i*13,155,41,6,6,a);
      for(const s of sides)ridge(s*28,a);
      box(0,74,144,109,22,35,b,6);
      for(let j=-2;j<=2;j++)box(j*20,75,163,13,12,4,bone);
      break;
    case 'helm-bastion':
      cups(40,c);shield(43,-47,0x35414e,a);
      box(0,-46,152,195,19,19,b,6);
      box(0,63,137,213,56,59,b,15);
      box(0,68,168,157,18,9,c,4);ridge(0,b);
      for(const s of sides)stud(s*85,63,164,8,steel);
      break;
    case 'helm-tarn':
      band(34,127,146,23,b);
      for(let i=0;i<17;i++){
        const angle=i*2.4,r=32+(i%4)*22;
        box(Math.cos(angle)*r,153-r*r*.005,Math.sin(angle)*r,45,24,44,[a,c,b,0x84915e][i%4],10,'check');
      }
      box(-117,-2,-10,41,97,83,b,12);box(-128,86,-47,8,168,9,ink);
      tape(-64,48,57,74,141,16,12,a);
      tape(64,48,-57,74,145,13,11,0x805b42);break;
    case 'helm-warden':
      cups(84,c);band(46,136,151,23,b);
      shield(39,-35,0xc0661c,0xffdc74);jaw();
      box(0,78,141,213,57,43,b,12);
      box(0,81,164,64,13,8,steel);
      box(0,-76,-97,224,170,85,c,18);
      for(const s of sides)box(s*112,-108,0,63,105,232,c,16);
      box(0,-136,116,224,82,52,b,14);box(0,-125,144,108,11,9,steel);
      box(0,153,0,67,21,64,b,5);box(0,165,0,41,4,15,a);break;
  }
}

const packSize={
  'bag-ticket':[312,208,114],'bag-quiver':[224,403,161],
  'bag-parcel':[359,265,168],'bag-wader':[265,431,182],
  'bag-climber':[246,489,200],'bag-toolbox':[362,327,196],
  'bag-frost':[311,536,233],'bag-aid':[348,366,192],
  'bag-rapid':[279,411,186],'bag-portage':[373,578,255]
};
function pack(id,[c,b,a],{box,panel,tape,pocket,buckle,stud}){
  // Back panel at Z=0, grab handle at the top, cargo facing the camera.
  const [w,h,d]=packSize[id],x=w/2,t=h/2;
  const roll=(y,width,color)=>{
    box(0,y,d*.55,width,91,d*.98,color,35,'check');
    for(const s of sides){
      box(s*width*.26,y,d*.55,28,98,d+10,b);
      buckle(s*width*.26,y,d+17,27);
    }
  };
  const pods=(y,height,color)=>{
    for(const s of sides)pocket((x+14)*s,y,d*.5,72,height,color,b,a);
  };
  const lash=(lo,hi,z,width,color)=>{
    for(const s of sides)tape(s*width,lo,-s*width,hi,z+s*4,12,7,color);
    for(const s of sides)for(const y of [lo,hi])stud(s*width,y,z+4,9,steel);
  };
  box(0,0,d*.48,w,h,d,c,Math.min(48,x*.32),'check');
  box(0,-t+26,d*.5,w+4,65,d+10,b,20);
  for(const s of sides){
    box(s*51,t+9,47,23,57,28,b,7);
    box(s*w*.26,0,-3,44,h*.91,32,b,12);
  }
  box(0,t+35,47,115,19,26,b,7);
  switch(id){
    case 'bag-ticket':
      tape(-128,84,120,174,-12,28,24,b);
      tape(120,174,143,55,-12,28,24,b);
      panel([[-78,-30],[78,-30],[149,16],[149,92],[-149,92],[-149,16]],d+6,25,0xbb7347,7);
      box(0,-6,d+24,54,77,15,b,8);buckle(0,-22,d+38,42,a);
      box(-75,57,d+21,72,34,8,brass,5);box(-75,57,d+26,51,19,4,bone);stud(-91,57,d+30,4,ink);
      for(const s of sides)stud(s*123,30,d+23,6);break;
    case 'bag-quiver':
      for(const s of sides){
        box(s*70,t+12,69,45,98,69,rubber,9);
        box(s*70,t+58,69,47,19,72,a,6);
      }
      box(0,116,d,228,47,28,b,8);
      lash(-124,85,d+13,90,0xd0ac78);
      tape(-95,138,94,109,d+20,12,8,0xe1c189);
      stud(-69,137,d+29,16,0xe1c189);
      box(-65,26,d+6,60,54,10,a,7);
      box(59,-18,d+5,48,65,12,0x9a4831,4);
      pocket(0,-105,d+19,201,126,c,b,a);
      box(120,-9,72,50,301,71,b,12);
      box(120,157,72,31,69,33,steel,5);break;
    case 'bag-parcel':
      box(0,0,d,329,220,49,c,31);
      box(-98,0,d+26,46,206,12,0xd8c69f);
      for(const s of sides){
        box(0,s*61,d+36,w,27,14,b);
        buckle(71,s*61,d+47,38);
      }
      box(65,0,d+32,118,54,11,bone,5);
      for(let i=0;i<8;i++)box(i*11+23,0,d+40,3+i%3,27,4,ink);
      break;
    case 'bag-wader':
      roll(t-9,332,a);pods(-78,169,b);
      box(0,-t+35,d*.5,w+45,87,d+26,b,24);
      box(0,-6,d+6,227,235,36,c,31);
      for(const s of sides)tape(0,15,s*97,129,d+35,22,12,b);
      buckle(0,15,d+44,44);box(0,-69,d+29,181,17,9,bone);
      for(let i=0;i<3;i++)for(const s of sides)tape(0,-132+i*16,s*87,-110+i*16,d+28,5,7,a);break;
    case 'bag-climber':
      box(0,t-38,d*.6,w+24,113,d*.96,c,26);
      for(const s of sides){
        box(s*72,0,d+18,24,441,12,b);
        buckle(s*72,133,d+27);
      }
      lash(-65,87,d+23,88,a);
      box(-133,-22,110,15,404,27,steel);
      tape(-180,191,-73,164,111,27,38,rubber);
      for(const y of [92,-116])box(-132,y,117,45,30,43,b,5);
      pocket(0,-152,d,198,128,b,c,a);
      for(let i=0;i<12;i++){
        const x=t=>139+38*Math.sin(t*Math.PI/6),y=t=>60+87*Math.cos(t*Math.PI/6);
        tape(x(i),y(i),x(i+1),y(i+1),115,13,16,0xe4bc79);
      }
      box(137,145,113,38,29,61,b,7);break;
    case 'bag-toolbox':
      box(0,57,d,319,173,77,c,17);box(0,65,d+38,289,135,19,b,12);
      box(81,68,d+52,84,96,9,bone,4);
      tape(52,92,101,49,d+59,6,5,0x99603f);box(80,64,d+58,5,78,6,steel);
      for(const y of [53,89,125])box(-69,y-15,d+50,123,15,10,c);
      box(0,-91,d,310,141,79,rubber,14,'satin');
      box(0,-72,d+40,292,18,9,a);
      for(const s of sides)buckle(s*90,-71,d+49,42);
      pods(0,241,c);box(0,t+18,d*.56,151,41,49,ink,9);break;
    case 'bag-frost':
      for(const s of sides){
        box(s*159,0,31,23,h+63,37,steel,9,'satin');
        box(s*155,0,d*.68,33,420,47,b,8);
      }
      box(0,t+55,31,342,29,38,steel,8);
      box(0,t-35,d*.55,308,86,d,c,22);
      for(const s of sides)box(s*91,4,d+49,33,h-15,11,a);
      pods(-54,221,c);
      box(0,29,d,254,274,39,b,26);
      lash(-71,133,d+33,103,a);
      pocket(0,-162,d+6,268,125,c,b,a);break;
    case 'bag-aid':
      pods(-13,283,c);
      box(0,0,d,286,348,87,b,33);
      box(0,7,d+36,257,312,37,c,28);
      for(const y of [-123,135])box(0,y,d+58,223,17,8,a);
      const pulse=[[-98,2],[-55,2],[-31,63],[4,-52],[28,25],[54,2],[101,2]];
      for(let i=1;i<pulse.length;i++)tape(...pulse[i-1],...pulse[i],d+65,15,10,a);
      for(const s of sides){
        box(s*92,164,d+37,27,70,19,a,5);
        box(s*82,-85,d+60,37,39,10,b,5);
        box(s*82,-85,d+68,6,23,6,bone);
        if(s>0)box(92,-85,d+68,6,23,6,bone);
      }
      box(0,t,d*.63,272,48,115,b,16);
      box(0,t+25,d*.63,128,7,29,a);break;
    case 'bag-rapid':
      panel([[-72,-156],[72,-156],[132,126],[92,177],[-92,177],[-132,126]],d,64,b,14);
      for(const s of sides){
        tape(s*110,112,s*29,-93,d+34,26,10,a);
        tape(s*94,146,s*40,37,d+34,11,9,c);
        box(s*x,-49,99,36,218,92,b,15);
      }
      box(0,17,d+36,15,221,8,rubber);buckle(0,-103,d+43,34);
      break;
    case 'bag-portage':
      for(const s of sides){
        box(s*191,0,38,29,h+53,43,steel,8);
        for(const y of [-104,103])pocket(s*199,y,136,84,196,c,b,a);
      }
      roll(t-2,444,a);
      box(0,-t-7,d*.5,444,41,d+82,steel,14);
      for(const s of sides)box(s*201,0,d+36,27,h+15,37,steel,7);
      lash(-203,119,d+57,151,0xc6ab71);
      for(const y of [-143,52]){
        box(0,y,d,343,186,75,c,21);
        box(0,y,d+39,342,31,15,b);
      }
      for(const s of sides){
        box(s*101,-27,d+49,31,483,12,b);
        for(const y of [-143,52])buckle(s*101,y,d+61,45,a);
      }
      box(0,158,d+39,134,52,17,rubber,6);
      // MAX stencil on the cage.
      for(const s of sides){
        box(-38+s*13,158,d+52,6,30,5,bone);
        tape(-38+s*12,171,-38,155,d+52,6,5,bone);
        tape(0,173,s*12,143,d+52,6,5,bone);
        tape(38+s*12,173,38-s*12,143,d+52,6,5,bone);
      }
      box(0,155,d+52,16,5,5,bone);
      break;
  }
}

const cache=new Map();
export function equipmentModel(id){
  if(!hasEquipment(id))return null;
  if(!cache.has(id)){
    const kit=equipmentTools();
    const build=id.startsWith('rig-')?rig:id.startsWith('helm-')?helmet:pack;
    build(id,designs[id],kit);
    cache.set(id,kit.faces);
  }
  return cache.get(id);
}

// Rotate the item into bind pose before meshing, so the face normals rotate too.
export function wornEquipment(id,armoured){
  const rear=packSize[id],sign=rear?-1:1;
  const up=rear?1410-rear[1]*.43:id.startsWith('helm-')?1560:1180;
  const offset=rear?(armoured?184:148):0;
  return equipmentModel(id).map(f=>({...f,pts:f.pts.map(([x,y,z])=>
    [sign*(offset+z)*.001,(up+y)*.001,-sign*x*.001])}));
}
