import {roleDesign} from './fixtureRoles.js';
import {THREE as T,matrixAt} from './surface.js';

const metal='#839392',ink='#253035',paint='#27515a',ochre='#d9a145',red='#ac4634',paper='#e2dbbf';
const drum=new T.CylinderGeometry(.5,.5,1,12);
const dial=drum.clone().rotateX(Math.PI/2);
const cap=new T.SphereGeometry(.5,10,6);
const colours=['#855439','#54694a','#846052','#9a6831','#435f71','#714135','#577978','#a59067'];
const pair=[-1,1];

// Additional parts for named installations, in metres. Keep attachments
// separate from the furniture footprint, map data and interaction slot.
const equipment={
 'Printing press':['roller',4,.16], 'Bookbinding machine':['clamp',2,.43],
 'Papermaking machine':['roller',3,.21], 'Paper rollers':['roller',2,.28],
 'Net winding machine':['reel',1,.47], 'Cable winding drum':['reel',2,.37],
 'Motor pool service bench':['tool',4,.33], 'Parts fabrication bench':['clamp',1,.47],
 'Ore sorting machine':['chute',4,.16], 'Workshop machine':['tool',3,.32],
 'Repair bay workbench':['tool',5,.34], 'Locomotive service rig':['clamp',3,.37],
 'Trail repair bench':['tool',2,.35], 'Ore crusher':['chute',3,.29],
 'Crusher drive':['roller',2,.31], 'Drill bit grinder':['reel',3,.24],
 'Snowcat repair bench':['tool',2,.48], 'Steam boiler':['stack',2,.49],
 'Heating boiler':['stack',1,.44], 'Water transfer pump':['valve',2,.22],
 'Tunnel drainage pump':['valve',3,.28], 'Mine sump pump':['valve',1,.37],
 'Hydraulic press':['clamp',2,.67], 'Air compressor':['stack',3,.31],
 'Ski tuning bench':['clamp',2,.24], 'Powder handling station':['chute',2,.25],
 'Photographic plate reader':['chute',1,.16], 'Broadcast transmitter':['stack',2,.29],
 'Charging unit':['stack',4,.21]
};
// Stock, bays, height and package depth. The rack holds a single category.
const stock={
 'Print archive shelves':['file',12,.23,.51], 'Evidence shelves':['file',9,.27,.53],
 'Market shelves':['bin',5,.2,.58], 'Transit pallet rack':['case',2,.32,.75],
 'Weigh office shelves':['file',13,.24,.48], 'Deck cargo rack':['case',3,.34,.65],
 'Core sample rack':['roll',7,.14,.65], 'Haulage parts rack':['bin',4,.35,.64],
 'Seized goods rack':['case',4,.26,.53], 'Inspection rack':['bin',6,.23,.58],
 'Bonded goods rack':['case',3,.24,.61], 'Parcel sorting shelves':['case',6,.3,.5],
 'Cottage shelves':['tin',8,.16,.24], 'Customs storage rack':['case',2,.25,.59],
 'Service tool rack':['bin',7,.22,.51], 'Fish auction rack':['bin',3,.19,.7],
 'Hold cargo rack':['case',2,.39,.72], 'Drying rack':['roll',5,.12,.74],
 'Winch parts rack':['roll',4,.38,.58], 'Cold storage shelves':['case',5,.31,.55],
 'Blasting equipment rack':['tin',5,.34,.34], 'Avalanche supply rack':['roll',4,.41,.67],
 'Fuel rack':['tin',4,.45,.49], 'Supply shelves':['tin',6,.29,.32],
 'Emergency ration shelves':['tin',10,.19,.19], 'Flood archive shelving':['file',11,.27,.51],
 'Tape shelves':['file',16,.18,.32], 'Test sample rack':['tin',12,.22,.15],
 'Telescope equipment rack':['roll',3,.35,.73]
};
// Folded linen width, overhang, side rail length, pillow roll count.
const linen={
 'Flat bed':[.27,.14,0,1],'Apartment bed':[.39,.12,0,1],'Loft bed':[.31,.19,.86,1],
 'Boarding house bed':[.32,.11,0,1],'Lodge bed':[.43,.22,0,2],'Suite bed':[.58,.25,0,2],
 'Chalet bed':[.51,.16,0,2],'Chalet loft bed':[.37,.2,1.22,2],
 'Ship crew bunk':[.17,.03,1.32,1],'Dock worker bunk':[.24,.09,.64,1],
 'Pilgrim bed':[.26,.17,0,1],'Baker bed':[.29,.12,0,1],'Planting crew cot':[.16,.08,0,0],
 'Dormitory bunk':[.34,.12,.97,1],'Staff bed':[.41,.11,0,1],'Night shift bed':[.44,.21,0,1],
 'Relay crew bunk':[.23,.06,.75,1],'Storm shelter cot':[.21,.04,.89,0],
 'Ski patrol cot':[.28,.15,.79,0],'Mine refuge cot':[.32,.02,1.33,0],'Tunnel refuge cot':[.27,.05,1.13,0],
 'Isolation bed':[.4,.14,1.28,1],'Infirmary bed':[.35,.14,.97,1],'Rail clinic bed':[.27,.1,1.06,1],
 'Flood relief cot':[.22,.04,.84,0],'Recovery bed':[.46,.17,.94,2],'Rescue stretcher':[.16,.02,1.61,0],
 'First aid cot':[.24,.09,.96,0],'Dust clinic bed':[.32,.14,.89,1],'Aid station stretcher':[.14,.02,1.44,0]
};

// Components in metres. Attach to the cabinet, bed frame or work surface
// rather than scaling the whole object to fit a different purpose.
export function dressTrade(b,f,map){
 const spec=roleDesign(map,f);
 if(!spec)return;
 const start=b.p.length;
 const {name,salt}=spec,X=f.x+f.w/2,Z=f.y+f.h/2;
 const hue=colours[salt%8],sign=salt&4?1:-1,variant=(salt>>>6)%4;
 const B=(x,y,z,w,h,d,c,k=5,a=0)=>{
   const i=b.uv.length;b.box(X+x,y,Z+z,w,h,d,c,a,.17);b.finish(i,k);
 };
 const C=(g,x,y,z,w,h,d,c,k=5)=>{
   const i=b.uv.length;b.add(g,matrixAt(X+x,y,Z+z,w,h,d),c,.18);b.finish(i,k);
 };
 const rod=(u,v,r,c)=>b.limb([X+u[0],u[1],Z+u[2]],[X+v[0],v[1],Z+v[2]],r,c);
 const mat=(x,y,z,w,d,c)=>B(x,y,z,w,.016,d,c,40);
 const gauge=(x,y,z,r)=>{
   C(dial,x,y,z,r,r,.043,ink);C(dial,x,y,z+.026,r*.84,r*.84,.014,paper,40);
   rod([x,y,z+.037],[x+sign*r*.21,y+r*.27,z+.037],.006,red);
 };
 if(f.kind==='desk'){
   const x=sign*.624;
   if(/reception|teller|counter|customs/i.test(name)){
     // Raised pass-through ledge, brass dividers and a sprung call bell.
     for(const s of pair)B(s*.837,.762,-.34,.057,.315,.063,ochre);
     B(0,1.048,-.335,1.88,.052,.201,hue,51);
     C(drum,x,1.117,-.335,.162,.031,.162,ink);
     C(cap,x,1.137,-.335,.13,.099,.13,ochre);
     C(drum,x,1.195,-.335,.034,.029,.034,metal);
     if(/bank|customs/i.test(name))for(let j=-5;j<=5;j++)if(Math.abs(j)>1)B(.16*j,1.094,-.408,.018,.375,.019,metal);
   }else if(/map|chart|watch|forecast|signal|dispatch/i.test(name)){
     B(0,.772,-.398,1.4,.38,.047,hue,51);B(0,.808,-.369,1.27,.307,.015,paper,40);
     for(let i=0;i<5;i++)B(-.5+.226*i,.832,-.355,.011,.25,.011,i===variant?red:metal);
     for(let i=0;i<3;i++)B(.022,.859+.082*i,-.354,1.14,.012,.013,paint);
   }else if(/guest|trapper|ranger|assay/i.test(name)){
     // Desk lamp with a shade and a short stack of cloth-bound books.
     C(drum,x,.782,.241,.221,.035,.221,ink);
     rod([x,.78,.24],[x,1.156,.21],.015,ochre);
     C(cap,x,1.153,.204,.287,.147,.25,/guest/i.test(name)?'#295849':hue,42);
     C(drum,x,1.11,.205,.254,.011,.223,'#ffcf77',45);
     for(let j=0;j<2+variant;j++)B(-x,.765+.039*j,.18,.228,.038,.29,colours[(salt+j)%8],40,.06*j);
   }else{
     // Open sorting trays, envelopes and indexed file tabs.
     for(let i=0;i<2+variant;i++){
       B(x,.765+i*.072,.174,.36,.018,.282,hue,51);
       for(const s of pair)B(x+s*.17,.783+i*.072,.17,.019,.055,.28,hue,51);
       mat(x,.787+i*.072,.213,.288,.219,paper);
       mat(x+.083,.803+i*.072,.332,.075,.03,i===variant?red:ochre);
     }
   }
 }else if(f.kind==='machine'){
   const x=sign*1.16;
   if(/boiler|furnace|pump|hydraulic|compressor|drain|cooling|cryogenic/i.test(name)){
     for(const s of pair){
       C(drum,x,1.441,.235*s,.114,.295,.114,metal);
       C(drum,x,1.55,.235*s,.19,.045,.19,ochre);
       C(drum,x,1.602,.235*s,.174,.067,.174,red);
     }
     rod([x,1.491,-.23],[x,1.491,.23],.046,metal);
     gauge(x,1.451,.425,.227);
   }else if(/roll|print|paper|bind|mill|net|wind|cable/i.test(name)){
     for(const s of pair)B(s*1.167,1.313,-.307,.153,.37,.229,ink);
     rod([-1.172,1.596,-.307],[1.172,1.596,-.307],.046,metal);
     for(let i=0;i<3;i++)B(-.777+.777*i,1.573,-.31,.576,.069,.127,/paper|print|book/i.test(name)?paper:hue,40);
   }else if(/generator|charge|transmit|power|charging|converter/i.test(name)){
     B(x,1.305,0,.283,.236,1.39,hue,50);
     for(let i=-4;i<=4;i++)B(x,1.539,i*.129,.241,.026,.049,ink,44);
     for(const s of pair)C(drum,x,1.601,.57*s,.114,.177,.114,s>0?red:paper,23);
   }else{
     // A real motor, belt guard, service vent and flanged output shaft.
     C(dial,x,1.465,-.26,.281,.281,.7,hue,42);
     for(let i=0;i<6;i++)C(dial,x,1.465,-.518+.093*i,.312,.312,.031,metal);
     C(dial,x,1.465,.124,.157,.157,.124,ink);
     B(x,1.302,.405,.289,.243,.314,ochre,42);
   }
   if(equipment[name]){
     const [part,n,size]=equipment[name];
     for(let i=0;i<n;i++){
       const a=((i+.5)/n-.5)*1.46;
       if(part==='roller'||part==='reel'){
         C(dial,a,1.35+size*.5,.09,size,size,.59,part==='reel'?hue:metal);
         for(const s of pair)C(dial,a,1.35+size*.5,.09+s*.3,size*1.16,size*1.16,.05,ink);
         C(dial,a,1.35+size*.5,.439,.081,.081,.057,ochre);
       }else if(part==='clamp'){
         for(const s of pair)B(a+s*.177,1.31,.11,.047,size,.239,metal);
         B(a,1.31+size,.11,.43,.056,.26,ink);
         C(drum,a,1.31+.75*size,.11,.073,.56*size,.073,ochre);
         B(a,1.31+.5*size,.11,.26,.042,.243,hue);
       }else if(part==='tool'){
         B(a,1.315,.18,.238,size,.41,red,42);
         for(let j=1;j<4;j++)B(a,1.31+j*size/4,.395,.142,.021,.028,metal);
       }else if(part==='chute'){
         B(a,1.31,.043,1.34/n,.047,.633,ink);
         for(const s of pair)B(a+s*.61/n,1.32,.043,.038,size,.61,ochre);
       }else{
         C(drum,a,1.32+size*.5,.01,.231,size,.231,metal);
         C(drum,a,1.34+size,.01,.31,.055,.31,part==='valve'?red:ink);
         if(part==='valve')B(a,1.39+size,.01,.335,.035,.046,ochre);
       }
     }
   }
 }else if(f.kind==='screen'){
   const x=sign*.46;
   if(/radio|relay|phone|broadcast|studio|monitor/i.test(name)){
     B(x,1.302,-.172,.72,.114,.311,ink,50);
     for(let j=-3;j<=3;j++){
       B(x+.088*j,1.414,-.166,.034,.009,.262,metal);
       B(x+.088*j,1.425,-.17+.024*((j*j+salt)%7-3),.071,.047,.042,j===0?red:paper,42);
     }
   }else if(/pressure|control|signal|switch|converter/i.test(name)){
     B(x,1.285,-.12,.752,.234,.248,hue,42);
     for(let i=-1;i<=1;i++)gauge(x+i*.225,1.406,.009,.189);
   }else{
     // Deep anti-glare hood and coaxial aerial.
     for(const s of pair)B(x+.409*s,.854,.117,.023,.471,.161,ink);
     B(x,1.301,-.083,.85,.046,.594,ink,44);
     rod([-x,1.312,-.32],[-x+.138,1.625+.04*variant,-.33],.012,metal);
   }
 }else if(f.kind==='rack'){
   B(0,1.475,0,2.84,.057,.806,metal);
   if(stock[name]){
     const [type,n,h,d]=stock[name],w=2.59/n;
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*w,dye=colours[(j+salt)%8];
       if(type==='tin'||type==='roll'){
         const barrel=type==='tin';
         const dia=barrel?d:h;
         C(barrel?drum:dial,x,1.535+h*.5,0,dia,h,d,dye,42);
         if(barrel)C(drum,x,1.54+h,0,dia*1.03,.024,dia*1.03,metal);
         else C(dial,x,1.535+h*.5,d/2,.43*h,.43*h,.015,ink);
       }else if(type==='bin'){
         B(x,1.53,0,w*.92,.045,d,ink);
         for(const s of pair){
           B(x+s*w*.437,1.55,0,.023,h,d,hue);
           B(x,1.55,s*d*.455,w*.89,h*.76,.034,dye);
         }
       }else{
         B(x,1.53,0,w*.91,h,d,dye,40);
         B(x,1.53+.62*h,d/2,w*.6,.056,.019,paper,40);
         if(type==='case')B(x,1.53+h,0,w*.113,.017,d,ochre,40);
       }
     }
   }else if(/book|tape|file|archive|record|chart|slot|evidence/i.test(name)){
     for(let j=-7;j<=7;j++){
       const x=j*.165,h=.166+.027*((salt+j+9)%6);
       B(x,1.53,.064,.154,h,.487,colours[(salt+j+8)%8],40);
       B(x,1.581,.315,.091,.053,.009,paper,40);
     }
   }else if(/fuel|supply|ration|cold|avalanche|blast|powder/i.test(name)){
     for(let j=-2;j<=2;j++){
       C(drum,j*.528,1.712,0,.391,.357,.391,hue,42);
       C(drum,j*.528,1.898,0,.406,.034,.406,metal);
       C(drum,j*.528+.1,1.925,.049,.071,.032,.071,ink);
     }
   }else{
     for(let i=-1;i<=1;i++){
       const x=.858*i,h=.195+.039*((i+salt+4)%4);
       B(x,1.53,0,.74,h,.58,i===0?hue:'#a08255',40);
       B(x,1.531+h,0,.098,.009,.592,paper,40);
       B(x,1.568,.294,.269,.095,.012,paper,40);
     }
   }
 }else if(f.kind==='bunk'||f.kind==='ward'){
   if(linen[name]){
     const [w,drop,rail,rolls]=linen[name];
     B(.55,.606,0,w,.074,.846,hue,53);
     for(const s of pair){
       B(.55,.611-drop,s*.419,w,drop+.052,.039,hue,53);
       if(rail){
         B(.02,.792,s*.434,rail,.036,.047,metal);
         for(const t of pair)B(.02+t*rail*.45,.38,s*.434,.038,.42,.039,metal);
       }
     }
     for(let j=0;j<rolls;j++)C(cap,-.57,.686,(j-.5*(rolls-1))*.364,.376,.172,.67/rolls,paper,53);
   }
   const medical=f.kind==='ward'||/rescue|patrol|refuge/i.test(name);
   for(const s of pair)B(-.896,.34,s*.362,.04,.61,.047,medical?metal:hue,medical?5:51);
   for(let j=0;j<3;j++)B(-.898,.704+.081*j,0,.044,.059,.746,medical?metal:hue,medical?5:51);
   if(medical){
     rod([-.813,.07,-.405],[-.813,1.393,-.405],.014,metal);
     rod([-.813,1.379,-.405],[-.551,1.379,-.405],.012,metal);
     B(-.578,1.131,-.405,.122,.243,.062,'#bfd3cb',43);
     B(-.578,1.183,-.368,.086,.095,.014,paper,40);

   }
 }else if(f.kind==='plant'||/nursery/i.test(name)){
   for(let i=-2;i<=2;i++){
     const x=f.w*.162*i;
     C(drum,x,.841,.18,.226,.212,.226,'#945736',23);
     C(drum,x,.946,.18,.239,.027,.239,'#44392c',19);
     for(let n=0;n<3;n++)C(cap,x+.04*(n-1),1.012+n*.021,.175,.117,.137,.105,['#43683c','#71904c','#577942'][n],21);
   }
 }else if(f.kind==='ski'){
   for(const side of pair)B(side*f.w*.403,0,-.347,.057,1.315,.061,metal);
   B(0,1.247,-.351,f.w*.838,.093,.067,ink);
   for(let i=-2;i<=2;i++){
     const x=f.w*.151*i;
     if(/skate|parachute/i.test(name))B(x,.842,-.231,.235,.391,.234,i%2?hue:ink,53);
     else{
       B(x,.071,-.289,.113,1.49+.05*(i%2),.052,i%2?hue:ochre,42);
       B(x,.649,-.229,.094,.19,.086,ink);
     }
   }
 }else if(f.kind==='meal'){
   for(const s of pair){
     const x=f.w*.244*s;
     C(drum,x,.811,.12,.294,.035,.294,paper,23);
     C(drum,x,.831,.12,.181,.009,.162,'#a86d41',23);
     B(x-.05*s,.835,.129,.078,.033,.139,ochre,42,.32*s);
     for(let j=0;j<3+variant;j++)
       B(x+.073*Math.sin(j*4),.836,.11+.08*Math.cos(j*4),.025,.016,.022,j%2?'#784531':'#79854a',42,j);
     B(x-.205*s,.798,.119,.018,.015,.17,'#bfc2bb',5,.24*s);
     for(let j=-1;j<=1;j++)B(x-.228*s+j*.013,.798,.026,.008,.014,.048,'#bfc2bb',5,.24*s);
     C(drum,x+.19,.931,-.118,.092,.005,.092,'#41291e',23);
     C(drum,x+.19,.862,-.118,.114,.136,.114,paper,23);
   }
 }else if(f.kind==='pew'&&f.venue!=='cinema'){
   for(const s of pair)B(s*(f.w*.5-.1),.17,.04,.079,.521,.595,hue,51);
   B(0,.622,-.316,f.w-.145,.137,.061,ink);
 }

 // Work surfaces carry their own tools and controls.
 const files={'Court clerk desk':4,'Paymaster desk':2,'Registry desk':6,'Mill records desk':3,
   'Wage clerk desk':5,'Shift supervisor desk':1}[name];
 if(files){
   for(let j=0;j<files;j++){
     const x=-sign*(.268+j*.089);
     B(x,.768,-.254,.078,.267,.267,j%2?hue:ink,40);
     B(x,.913,-.112,.046,.083,.017,paper,40);
   }
 }
 const charts={'Fire lookout desk':1,'Watch desk':2,'Forecast desk':3,'Navigation chart desk':4,
   'Rail dispatch desk':5,'Signal desk':6,'Map table':7}[name];
 if(charts)for(let j=0;j<charts;j++)
   C(dial,-sign*(.246+.084*j),.826,-.209,.073,.073,.402,j%2?paper:'#bea876',40);
 const keys={'Switchgear panel':5,'Ore screen controls':3,'Pressure lock controls':2,
   'Converter panel':6,'Sluice controls':4,'Pressure gauges':1}[name];
 if(keys){
   B(0,1.31,.262,.792,.085,.19,ink,42);
   for(let j=0;j<keys;j++){
     const x=.73*((j+.5)/keys-.5);
     C(drum,x,1.405,.262,.075,.026,.075,metal);
     C(drum,x,1.436,.262,.054,.048,.054,j===0?red:ochre,42);
   }
 }
 if(name==='Pressure gauges'){
   B(0,1.385,-.181,1.56,.36,.104,ink,42);
   for(const j of [-1,0,1]){
     const x=j*.46;
     B(x,1.399,-.113,.402,.045,.027,j===1?red:j===0?ochre:hue,42);
     C(dial,x,1.589,-.089,.257,.257,.072,paper,40);
     rod([x,1.589,-.044],[x+.067*j,1.671,-.044],.017,red);
   }
 }
 if(name==='Seed storage bench'){
   for(let j=-2;j<=2;j++)B(j*f.w*.164,.85,-.224,.233,.239,.206,paper,40);
 }else if(name==='Germination bench'){
   for(const s of pair)B(s*f.w*.42,.83,-.21,.042,.62,.05,metal);
   B(0,1.451,-.21,f.w*.901,.094,.224,metal);
   B(0,1.437,-.199,f.w*.82,.018,.16,'#fff8be',45);
 }else if(name==='Winter garden planter'){
   for(let j=-1;j<=1;j++){
     const x=j*f.w*.31;
     rod([x,.842,-.147],[x,1.429,-.172],.017,paint);
     for(const s of pair)C(cap,x+s*.061,1.275-.08*s,-.134,.147,.201,.158,'#42622e',21);
     C(cap,x,1.422,-.169,.134,.142,.13,j?red:paper,23);
   }
 }
 if(name==='Chapel pew')B(0,.497,-.413,f.w*.89,.077,.106,'#5a3824',51);
 const arms={'Coach station bench':2,'Ticket hall bench':3,'Foot tunnel bench':1}[name];
 if(arms)for(let j=0;j<arms;j++){
   const x=f.w*((j+1)/(arms+1)-.5);
   B(x,.398,0,.043,.321,.062,metal);
   B(x,.688,.022,.068,.051,.488,ink);
 }
 const servings={'Waiting room table':1,'Union canteen table':2,'Miners canteen table':3}[name];
 if(servings)for(let j=0;j<servings;j++){
   const x=(j-(servings-1)*.5)*.164;
   C(drum,x,.925,-.248,.106,.243,.106,j?paint:metal);
   C(drum,x,1.058,-.248,.079,.029,.079,ink);
 }
 if(name==='Lift station equipment'||name==='Lift platform equipment'){
   const n=name==='Lift station equipment'?3:2;
   for(let j=0;j<n;j++){
     const x=f.w*((j+.5)/n-.5);
     C(dial,x,1.26,-.085,.263,.263,.113,metal);
     C(dial,x,1.26,-.014,.128,.128,.048,ochre);
   }
 }
 if(name==='Rental ski rack')for(let j=-2;j<=2;j++){
   B(j*f.w*.151,1.159,-.173,.143,.108,.033,paper,40);
 }

 // Only the added assembly fits the width of its host. A short service
 // bay has less space behind the drive than a two-metre generator pad.
 const sx=Math.min(1,f.w/3),sz=f.kind==='machine'?Math.min(1,f.h/1.47):1;
 if(f.kind==='machine'||f.kind==='rack')for(let i=start;i<b.p.length;i+=3){
   b.p[i]=X+sx*(b.p[i]-X);
   b.p[i+2]=Z+sz*(b.p[i+2]-Z);
   const a=b.n[i]/sx,h=b.n[i+1],d=b.n[i+2]/sz,l=Math.hypot(a,h,d)||1;
   b.n[i]=a/l;b.n[i+1]=h/l;b.n[i+2]=d/l;
 }
}
