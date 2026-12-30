// Optional display pieces only. Keep the game's visibility and score checks
// outside these builders so a hidden award leaves no hardware or extra light.
const bronze='#a36124',brass='#e3ac4d',edge='#ffdf89',black='#18242a',pair=[-1,1];
export function prizes({box,bar,tube,round,lit,shine,flag,neon},display=[]){
 if(display.includes('precision')){
  const x=1.285,z=2.511;
  box(x,.812,z,.379,.096,.372,'#4b2c22');
  box(x,.838,z+.19,.201,.045,.009,brass);
  for(const [y,r,h,c] of [[.907,.154,.024,bronze],[.931,.124,.026,edge],[.957,.086,.028,brass],[.985,.042,.102,bronze],[1.086,.082,.032,edge]])
   tube(x,y,z,r,h,c);
  round(x,1.242,z,.183,.161,.183,brass);
  tube(x,1.214,z,.18,.122,brass);tube(x,1.331,z,.191,.026,edge);
  tube(x,1.356,z,.16,.008,'#603c21');
  for(const s of pair){
   const loop=[[.151,1.305],[.253,1.345],[.283,1.291],[.245,1.204],[.133,1.163]];
   for(let j=1;j<loop.length;j++){
    const pt=([u,y])=>[x+s*u,y,z];
    bar(pt(loop[j-1]),pt(loop[j]),.026,edge);
   }
  }
  round(x,1.234,z+.178,.063,.063,.014,bronze);
  round(x,1.234,z+.19,.042,.042,.008,edge);
 }
 if(display.includes('lights')){
  // Real folded cloth. Hang over the short front rail, over the front window.
  const point=t=>[1.14+4.58*t,1.24-.287*Math.sin(Math.PI*t),7.923];
  for(const x of [1.14,5.72]){
   tube(x,.28,7.923,.036,.98,black);round(x,1.26,7.923,.058,.063,.058,brass);
  }
  for(let i=0;i<18;i++)bar(point(i/18),point((i+1)/18),.017,black);
  for(let i=0;i<9;i++){
   const a=point((i+.09)/9),b=point((i+.91)/9),m=point((i+.5)/9);
   const p=[m[0]+.081,m[1]-.424,m[2]+.087],fold=[m[0],m[1]-.037,m[2]+.073];
   const c=i%3===0?'#c9512c':i%3===1?'#228f92':'#dfad56';
   flag(a,p,fold,c);flag(fold,p,b,c);
   bar(a,b,.025,'#f5ddb1');
   bar(fold,p,.009,'#ead198');
  }
 }
 if(display.includes('drive')){
  box(3.41,2.65,-4.64,2.58,1.03,.127,black);
  for(const x of [2.36,4.46]){
   box(x,2.406,-4.406,.067,.977,.068,'#313d45');
   box(x,3.24,-4.485,.067,.056,.208,black);
  }
  for(let i=0;i<6;i++)box(3.41,2.709+i*.158,-4.571,2.46,.134,.031,i%2?'#1d3641':'#253945');
  const ridge=[[-1.04,0],[-.481,.63],[-.27,.389],[.071,.789],[.54,.316],[.68,.472],[1.058,0]];
  const pt=([x,y])=>[3.41+x,2.808+y,-4.475];
  for(let j=1;j<ridge.length;j++){
   const a=pt(ridge[j-1]),b=pt(ridge[j]);
   bar(a,b,.071,black);neon(a,b,.034,'#65ffeb');
  }
  neon(pt([-1.038,-.041]),pt([1.042,-.041]),.032,'#ff8049');
  shine(3.41,3.09,-4.33,1.051,'53,244,240');
 }
}
