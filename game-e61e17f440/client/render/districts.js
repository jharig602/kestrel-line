// The same zone key can refer to different trades in different districts.
// Each entry pairs an architectural treatment with a local accent colour.
// Artwork is anchored to the room or to occupied furniture, never the camera.
const plans={
 checkpoint:`
customs terrazzo 38575c
booths inspection 9b6e34
warehouse freight 405963
post watch 485337
registry archive 795029
mezzanine catwalk 485865
mail postal b96b39
garage service 994a2b
bondhouse freight 76653e
scale weigh 324557
isolation ward 3d7a72
watch watch 5e4635
hideout den 574035
cistern water 286883
custody archive 4f5b39
drain drain 35635d
bank bank 175049
chemist pharmacy 467a66
cinema stage 682438
print press 364156
print-level-2 press 986441
print-level-3 paper 476560
print-level-4 archive 654833
flats-level-2 hearth 87465e
flats-level-3 rug 594048
flats hearth 935c36
stationer radio 715232
bazaar awning 9e5138
bakehouse bread b96531
pension rug 6f2836
garage-row service 416e72
police court 543729
coach ticket 315268
press-link press 474048`,
 freight:`
dispatch rail 1c5062
dispatch-level-2 archive 406481
switchman-level-2 radio 455264
bond freight 756551
depot rail 874226
sorting conveyor 586674
union mess 3f625a
clinic ward 46778d
parts tools 4e5551
parcels postal 3a516b
foundry furnace a23f23
switchman rail 4c613d
diesel service 77512b
luggage ticket 754333
ticket ticket 284455
pedestrian transit 604531
switchgear power 355168
waiting cafe 73513f
cold cold 608395
dock slip 385966
bridge chart 26536a
hold freight 9d5936
engine engine 296265
auction catch 2c7283
net ropes 31656b
distillery copper a25b2e
dockers den 35485e
netaid pharmacy 2d776f
tackle ropes 704832
boatyard slip 82633e
pilot chart 375369
parcel-link postal 735c45`,
 mill:`
payroll bank 623621
depot linen 776850
mill paper 567064
mill-level-2 paper 806441
mill-level-3 linen 526f78
mill-level-4 archive 705030
clinic-level-2 ward 42787a
bakehouse-level-2 hearth 905d34
payroll-level-2 bank 623621
sorting paper 846e48
boiler copper b05b34
dispatch inspection 9b6639
clinic rescue 42787a
lodge hearth 84463d
bakehouse bread 8d4729
pumps pump 2f6677
laundry laundry 356d80
mail postal 336356
shed ropes 706343
pulper vat 495a52
filter drain 827041
vaulted archive 564632
sluice hydraulic 356375
paper-link conveyor 767458`,
 blackpine:`
ranger chart 46573a
ranger-level-2 chart 526e54
seed-level-2 grow 326b57
bunk-level-2 camp 805d3b
tower-deck watch 665040
rescue rescue ae482a
mill saw 764128
payroll bank 4c5631
hides pelt 6f4727
outfit canoe b4582c
seed grow 39603a
bunk camp 354b3e
shed service 6c532a
watch radar 8f4334
cistern-pine water 355a5a
culvert drain 325553
boathouse canoe 2c6165
saw-link timber 80532b`,
 resort:`
hotel hotel 6c2032
lobby lobby 8e283a
restaurant dining 853548
kitchen kitchen 435963
lift winch 365567
lift-level-2 winch 487487
chalet-n-level-2 rug 774532
chalet-e-level-2 pelt 4b6243
chalet-w-level-2 hearth 445673
hotel-balcony hotel 835728
chalet-n hearth 8b302b
chalet-e pelt 425a3b
chalet-w rug 284667
garage ski 243d63
upstairs hotel 812f46
suite suite 633549
annex ski a43b2d
rental ski 28627a
spa spa 286b74
lodge rescue 9b382b
tavern bar 75361e
staff camp 374a5c
nursery slalom 33856e
wine cask 732d42
laundry laundry 537e83
boiler copper 99462d
bores spa 26756b
skate skate 275b78
rinkaid ward 995247
stands bleachers 663240
glasshouse grow 56683a
pine pine 28563f
hare rug 76443d
stag pelt 815527
club curling 314772
festival stage 932e3a
radio timing 23475a
barn timber 914526
rink-link skate 2d506a`,
 quarry:`
assay assay 2f5852
assay-level-2 assay 397b71
office-level-2 clock 9c5c32
screen-level-2 conveyor 455e70
screen-level-3 hydraulic 356266
winch-level-2 crusher 985439
winch-level-3 conveyor 946038
winch-level-4 hydraulic 94642a
office clock 774324
screen conveyor 566174
garage tools 994523
parts tools 70583d
ward ward 4e776d
winch crusher 884832
baths spa 416574
depot explosive 913c23
canteen mess 9a532a
pump-hall pump 435d66
print survey 604d34
intake slurry 754e32
seals hydraulic 7c522a
tail drain 705436
refuge camp 9a4930
tool-link tools 6c5b37`,
 relay:`
broadcast sound 483957
broadcast-level-2 power 615344
broadcast-level-3 radio 314a5a
broadcast-level-4 sound 533b3a
dorm-level-2 camp 743d32
weather-level-2 weather 225268
array-level-2 radar 335d65
batteries power 445b51
dorm camp 3e527b
aerial radio 415c70
records tapes 5a3942
aid pharmacy 37655e
weather weather 265170
rectifier power 685342
refuge den 824333
array radar 265757
cache freight 9e4e28
fuel fuel 924327
ups power 4c485d
bunker chart 374a3c
exchange cable 374065
cooling cold 3e697e
escape catwalk 695341
summit stars 294664
plates archive 36476c
cryolab cold 32768a
astronomy stars 263665
parachute chute 8c492c
winch winch 6d513c
stores-south camp 455947
rescue rescue b03329
motor service 36586b
plate-link stars 3c405e`,
 tunnels:`
north-line rail 315962
south-line rail 8c4d2f
barracks camp 445332
generators power 8a6338
comms radio 285763
stores freight 635339
workshop tools 854634
pumps pump 416375
north-cave survey 695632
south-cave survey 423c32
bypass cable 54505e
refit service 655331
vault hydraulic 2a5f5b
sump water 304f60
compressor engine a8502c
cistern water 216470
gallery drain 436275
reserves mess 564728
winding winch 765334
winding-level-2 radio 955139
pump-hall-level-2 hydraulic 306465
turbines-level-2 engine 225764
vaulted survey 785638
pump-hall hydraulic 386472
sluice water 276076
refuge-b rescue 974528
turbines engine 6a5738
blast explosive 9a5226
filter-link drain 40594f
tunnels-spur hydraulic 2c5254`
};
const interior=new Map();
for(const [district,lines] of Object.entries(plans))for(const line of lines.trim().split('\n')){
 const [id,style,rgb]=line.split(' ');
 interior.set(district+'/'+id,{style,tone:'#'+rgb});
}
export function design(district,id){return interior.get(district+'/'+id)}

export function lightFor(style,seed) {
 const lamp=(/ward|pharmacy|cold|laundry|weather|spa|kitchen|water|drain/.test(style)?[.51,.87,1]
   :/radio|radar|chart|stars|sound|tapes|cable|timing/.test(style)?[.41,.72,1]
   :/copper|furnace|hearth|bread|stage|bar|cask|crusher/.test(style)?[1,.42,.17]
   :/rug|hotel|lobby|dining|suite|den|pelt|bank|terrazzo|cafe|court|camp|pine|mess/.test(style)?[1,.68,.38]
   :/grow|hydraulic|pump|linen|assay/.test(style)?[.55,1,.79]
   :seed%2?[1,.66,.32]:[.69,.86,1]);
 return lamp.map((v,i)=>Math.min(1,v*(.88+.04*((seed>>i*4)&7))));
}

// Floor work in metres. Belongs to the baked map, under debris and contact shadows.
export function roomFinish(g,v,q,w,d) {
 const {style:s,tone,trim,seed}=v, warm='#e5b86f',cream='#ddd5bc',ink='#101c24',red='#ba3c2f',blue='#67bcc6';
 const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const line=(x,y,u,t,c,r=.08)=>{g.lineWidth=r;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,t);g.stroke()};
 const frame=(x,y,a,b,c,t=.07)=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,a,b)};
 const ring=(x,y,a,c,t=.09,start=0,end=6.284)=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.arc(x,y,a,start,end);g.stroke()};
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.284);g.fill()};
 const cross=(x,y,size,c)=>{box(x-size,y-size*.32,size*2,size*.64,c);box(x-size*.32,y-size,size*.64,size*2,c)};
 const stamp=(t,x,y,h,c,max)=>{g.font='900 '+h*10+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.save();g.translate(x,y);g.scale(.1,.1);g.fillText(t,0,0,max*10);g.restore()};
 const stroke=(pts,c,t)=>{g.lineWidth=t;g.strokeStyle=c;g.beginPath();for(const p of pts)g.lineTo(...p);g.stroke()};
 const mid=w/2, cy=d/2, k=seed%7;
 if(['terrazzo','hotel','lobby','dining','suite'].includes(s))return;
 box(0,0,w,d,tone+(q.surface==='metal'?'47':'36'));
 if(['rug','camp','hearth','pelt','den','pine','cask','court','stage','cafe','bank','bar','mess','bread','awning'].includes(s)){
   const long=['stage','court','bank'].includes(s), a=Math.min(w-2,long?3.8:4+k*.54),b=Math.min(d-2,long?d:3+seed%4*.41);
   g.save();g.translate(mid,cy);
   box(-a/2,-b/2,a,b,tone+'ef');
   frame(-a/2,-b/2,a,b,ink,.12);
   for(const t of [.17,.32])frame(-a/2+t,-b/2+t,a-2*t,b-2*t,trim+'aa',.07);
   if(s==='bank'||s==='court'){
     for(const i of [1.2,1.02,.92])ring(0,0,i,warm,.055);
     for(let i=0;i<9;i++){g.rotate(6.283/9);box(-.045,.57,.09,.27,warm)}
     stamp(s==='bank'?'MK':'⚖',0,.28,.78,warm,1.31);
   }else if(s==='hearth'||s==='camp'||s==='bar'){
     for(let i=-b/2+.5;i<b/2-.42;i+=.22)box(-a/2+.4,i,a-.8,.075,cream+'49');
     for(const x of [-a/2+.61,a/2-.61])box(x,-b/2+.35,.19,b-.7,ink+'aa');
   }else if(s==='pelt'||s==='pine'||s==='den'){
     for(let j=-1;j<=1;j++)for(let i=0;i<3;i++){
       const x=j*1.04,y=-.75+.34*i+.15*Math.abs(j);
       stroke([[x-.44,y+.51],[x,y],[x+.44,y+.51]],cream+'ca',.12);
     }
   }else if(s==='bread'||s==='mess'||s==='cafe'||s==='cask'){
     for(let x=-a/2+.52;x<a/2-.4;x+=.16)box(x,-b/2+.38,.043,b-.76,ink+'6a');
   }else for(let i=0;i<8;i++){g.rotate(.7854);ring(0,.43,.32,cream+'8d',.055)}
   g.restore();
 }else if(['ward','pharmacy','rescue'].includes(s)){
   const x=Math.max(2.2,mid-1.4+k*.4);
   box(0,cy-.7,w,1.4,'#d7e1d4ab');box(x-.7,0,1.4,d,'#d7e1d49a');
   for(const j of [-1,1]){line(0,cy+j*.76,w,cy+j*.76,tone,.12);line(x+j*.78,0,x+j*.78,d,tone,.11)}
   if(s==='pharmacy'){
     circle(x,cy,1.27,tone);ring(x,cy,1.16,cream);cross(x,cy,.8,'#ece8d7');
   }else if(s==='rescue'){
     box(x-1.17,cy-1.14,2.34,2.28,red);cross(x,cy,.82,cream);
     for(const v of [-1,1])for(let i=0;i<3;i++)line(x+v*1.45,cy+(i-1)*.33,x+v*(2.73-.27*i),cy+(i-1)*.33,red,.18);
   }else{
     cross(x,cy,1,red);
     for(let i=1.45;i<w-2;i+=3.6)frame(i,1.23,2.57,1.76,tone+'b7',.095);
   }
 }else if(['spa','laundry','drain','water','slurry','hydraulic','pump','cold','kitchen','catch','vat'].includes(s)){
   if(s==='spa'||s==='water'||s==='cold'){
     for(let j=0;j<3;j++){g.beginPath();g.moveTo(0,cy+j*.27);for(let x=0;x<w;x+=.18)g.lineTo(x,cy+j*.27+.37*Math.sin(x*.92+k));g.strokeStyle=blue+'b5';g.lineWidth=.092;g.stroke()}
     if(s==='spa')for(const r of [.42,.69,.96])ring(mid,cy+1.95,r,cream+'a5');
   }else{
     const y=cy+(k-3)*.26;
     box(.4,y-.24,w-.8,.48,ink+'cd');
     for(let x=.4;x<w-.4;x+=.17)box(x,y-.21,.074,.42,'#869599');
     line(0,y+.51,w,y+.51,s==='slurry'?warm:blue,.12);
     if(s==='laundry'||s==='kitchen'||s==='catch')for(const u of [2,w-3.6]){
       box(u,1.6,1.6,d-3.2,tone+'cc');for(let v=1.7;v<d-1.7;v+=.23)box(u,v,1.6,.043,ink+'9f');
     }else for(let x=1.9;x<w-1.4;x+=3.6){
       const a=s==='hydraulic'?-1:1;
       stroke([[x,y+1],[x+a*.51,y+1.42],[x,y+1.84]],blue,.14);
     }
   }
 }else if(['chart','weather','radar','stars','survey','clock','timing','assay'].includes(s)){
   g.save();g.translate(mid,cy);const radius=Math.min(2.7,(Math.min(w,d)-1)*.37);
   circle(0,0,radius,tone+'d8');ring(0,0,radius,ink,.18);
   if(s==='stars'){
     for(let j=0;j<26;j++)circle(Math.sin(j*5.63)*radius*.83,Math.cos(j*2.13)*radius*.56,j%6?.047:.12,cream);
     for(let j=0;j<3;j++){g.rotate(.47);g.save();g.scale(1,.4);ring(0,0,radius*.83,trim+'b3',.055);g.restore()}
   }else if(s==='assay'){
     for(let j=0;j<6;j++){g.rotate(Math.PI/3);stroke([[-.92,1.59],[.92,1.59],[0,0]],warm,.085)}
   }else {
     for(let j=0;j<36;j++){g.rotate(Math.PI/18);box(-.042,radius-.35,.084,j%3?.13:.28,cream+'bf')}
     if(s==='radar'||s==='weather'){
       for(let j=1;j<=3;j++)ring(0,0,j*radius*.23,blue+'aa',.05);
       line(0,0,1.2,-1.69,blue,.1);
     }else{
       g.rotate(k*.41);for(let j=0;j<4;j++){g.rotate(1.571);stroke([[-.21,0],[0,radius*.78],[.21,0]],j===0?red:cream,.12)}
     }
   }g.restore();
 }else if(['grow','slalom','ski','skate','canoe','curling','chute','bleachers','slip','timber','saw','ropes'].includes(s)){
   if(s==='curling'){for(const [i,c] of [[2.1,'#315586'],[1.57,cream],[.99,red],[.45,cream]])circle(mid,cy,i,c)}
   else if(s==='ropes'){
     for(let i=0;i<5;i++)ring(mid,cy,1.05+i*.12,'#d6b579ad',.072,.26,6.33);
   }else if(s==='grow'||s==='saw'||s==='timber'){
     for(let x=1.8;x<w-1.3;x+=3.16){line(x,0,x,d,ink+'99',.11);line(x+.56,0,x+.56,d,trim+'80',.087)}
     if(s==='saw')for(let i=0;i<300;i++)circle(mid+Math.sin(i*7)*i*.012,cy+Math.cos(i*22.5)*i*.008,.052+(i%5)*.013,'#e7b7658d');
   }else {
     const u=mid+k*.28-1;
     for(let j=0;j<2;j++)for(let i=-1;i<=1;i+=2){
       g.beginPath();for(let y=0;y<=d;y+=.19)g.lineTo(u+i*.18+1.65*j+Math.sin(y*.37+j)*.83,y);
       g.strokeStyle=j?cream+'6b':ink+'a1';g.lineWidth=.073;g.stroke();
     }
     for(let j=0;j<3;j++)stroke([[1.35,cy+j*.49],[2.05,cy+j*.49-.33],[2.75,cy+j*.49]],tone,.16);
   }
 }else if(['power','radio','cable','sound','tapes','engine','press','conveyor','paper','winch','crusher'].includes(s)){
   const colour=s==='radio'||s==='sound'||s==='cable'?blue:warm;
   for(let j=0;j<3;j++){
     const x=1.61+j*.19,y=cy+(k-3)*.46+j*.19;
     const path=[[x,0],[x,y-1],[x+1,y],[w-x-1,y],[w-x,y+1],[w-x,d]];
     stroke(path,ink+'c5',.17);stroke(path,[colour,tone,cream][j],.073);
   }
   if(s==='paper'||s==='press')for(let j=0;j<12;j++){
     g.save();g.translate(mid+Math.sin(j*19)*3,cy+Math.cos(j*7)*1.7);g.rotate(j*.23);box(0,0,.31,.43,cream+'db');g.restore();
   }
   if(s==='power'){circle(mid,cy,1.16,ink);stroke([[.34+mid,cy-.87],[mid-.33,cy+.03],[mid+.31,cy-.04],[mid-.27,cy+.92]],warm,.23)}
 }else{
   const across=w>=d, a=across?w:d, b=across?d:w;
   g.save();if(!across){g.translate(w,0);g.rotate(Math.PI/2)}
   const c=b*.5+(k-3)*.17;
   if(['archive','postal','freight','ticket','transit','linen'].includes(s)){
     for(let x=1.16;x<a-2.43;x+=3.26){
       frame(x,1.18,2.94,1.96,cream+'94',.093);
       stamp(String.fromCharCode(65+k)+(1+Math.floor(x/3.26)),x+1.5,2.54,.91,cream+'a1',2);
     }
     box(0,c+.48,a,.17,tone);
   }else{
     for(const v of [c-1.38,c+1.38]){
       box(0,v-.09,a,.24,ink+'ae');
       for(let j=0;j<a;j+=1.52)box(j,v,1.16,.14,trim+'bc');
     }
     if(s==='rail'||s==='service')for(let j=0;j<a;j+=.42)for(const y of [-.86,.86])box(j,c+y,.185,.32,ink+'65');
     else if(s==='furnace'||s==='explosive'||s==='fuel')for(let x=.8;x<a;x+=.76){
       g.save();g.translate(x,1.44);g.rotate(.52);box(0,0,.38,.88,red+'ce');g.restore()
     }
   }
   g.restore();
 }
}
