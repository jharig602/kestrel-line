// Equipment is built in the same order as the station work orders.
const iron='#282e33', steel='#929997', gold='#d49845', timber='#946640',
  canvas='#67745b', ink='#10191e', linen='#e4d6b9', pair=[-1,1];

export function stations({box,bar,tube,lit,round,shine,shadow,crate,caseAt},levels) {
  const {shelves=0,stove=0,infirmary=0,radio=0,bench=0,rack=0,miner=0,range=0,crew=0}=levels;
  function desk(x,z,w,d,h=.81) {
    shadow(x,z,w+1.46,d+1.2);
    for(const a of pair) for(const b of pair) {
      const u=x+a*(w/2-.13),v=z+b*(d/2-.12);
      box(u,0,v,.11,h,.11,iron);box(u,.07,v,.15,.08,.15,steel);
    }
    box(x,h-.17,z,w-.14,.1,d-.14,'#62452c');
    for(let j=-2;j<=2;j++)box(x,h-.07,z+j*d/5,w,.069,d/5-.006,j%2?timber:'#a57448',0,.15);
  }
  function screen(x,y,z,w,colour) {
    box(x,y,z,.36,.045,.24,iron);box(x,y,z,.085,.23,.07,iron);
    box(x,y+.12,z,w,.58*w,.105,ink);
    lit(x,y+.153,z+.056,w-.085,.58*w-.073,.012,'#113944');
    for(let i=0;i<9;i++)lit(x+w*(i-4)*.088,y+.19,z+.066,.036,.08+.16*Math.sin(i*4)**2,.01,colour);
    shine(x,y+.25,z+.12,.56,'57,205,225');
  }
  function transit(x,y,z,w,d,col) {
    box(x,y,z,w,.31,d,col);box(x,y+.29,z,w+.025,.06,d+.02,col);
    for(const s of pair)box(x+s*w*.32,y+.01,z,.054,.35,d+.04,iron);
    box(x,y+.18,z+d*.5,.18,.06,.018,gold);
  }
  function lamp(x,y,z) {
    tube(x,y,z,.125,.055,iron);tube(x,y+.05,z,.048,.22,'#f3af54');
    lit(x,y+.06,z,.13,.19,.13);tube(x,y+.26,z,.11,.048,iron);shine(x,y+.15,z,.84);
  }
  // Compact stations leave the runner clear. Every second upgrade gets
  // another silhouette as well as its own set of materials.
  // Additional work surfaces use the shelter's existing materials and props.
  if(levels.water){
    desk(-1.62,-3.08,1.08,.68);
    for(let i=0;i<levels.water;i++){
      const x=-1.83+i*.44;
      bar([x,.81,-3.1],[x,1.48,-3.1],.17,'#507985');
      box(x,1.46,-3.1,.34,.08,.34,steel);
      box(x,1.05,-2.89,.07,.06,.13,gold);
    }
  }
  if(levels.intel){
    desk(5.22,-.72,1.84,.74);
    for(let i=0;i<levels.intel;i++)screen(4.82+i*.81,.83,-.84,.73,'#71cbb9');
  }
  if(levels.recycler){
    desk(3.23,3.44,1.42,.78);
    for(const s of pair)box(3.23+s*.48,.82,3.45,.09,.75,.15,steel);
    box(3.23,1.5,3.45,1.16,.12,.39,gold);
    box(3.23,1.16,3.45,.86,.12,.46,iron);
    if(levels.recycler>1)box(3.23,1.61,3.45,.53,.33,.38,'#815043');
  }
  if(levels.pantry) {
    const x=-2.82,z=-1.5;
    shadow(x,z,2.2,1.6);
    box(x,0,z,1.22,1.16,.58,'#573927');
    for(const h of [.16,.61,1.13]) {
      box(x,h,z+.23,1.29,.06,.44,timber);
      if(h<1)for(let j=-2;j<=2;j++) {
        const a=x+j*.222;
        tube(a,h+.06,z+.31,.095,.24,j%2?'#967435':'#90513c');
        tube(a,h+.3,z+.31,.096,.04,linen);
      }
    }
    if(levels.pantry>1) {
      tube(x-.21,1.19,z,.29,.33,'#ba6b38');
      tube(x-.21,1.52,z,.3,.051,steel);
      tube(x-.21,1.57,z,.06,.09,iron);
      for(let j=0;j<3;j++)tube(x+.22+j*.14,1.19,z+.1,.059,.35,'#52948b');
    }
  }
  if(levels.press) {
    const x=2.92,z=-1.35;
    desk(x,z,1.48,.84);
    box(x,.81,z,.62,.09,.56,iron);
    for(const a of pair)tube(x+a*.23,.9,z,.05,.66,'#c65b31');
    box(x,1.53,z,.62,.11,.33,'#ca5e33');
    tube(x,1.18,z,.09,.48,steel);
    bar([x+.27,1,z],[x+.55,1.63,z+.27],.055,steel);
    round(x+.55,1.63,z+.27,.085,.085,.085,ink);
    if(levels.press>1) {
      tube(x,1.64,z,.22,.39,'#446369');
      box(x-.48,.82,z,.32,.35,.45,canvas);
      for(let j=-4;j<=4;j++)tube(x+j*.095,.83,z+.31,.034,.15,gold);
    }
  }
  if(levels.sewing) {
    const x=-1.76,z=2.09;
    desk(x,z,1.36,.76);
    box(x,.81,z,1,.08,.49,steel);
    box(x+.31,.89,z,.24,.47,.35,'#205259');
    box(x,1.26,z,.93,.17,.32,'#307173');
    box(x-.36,1.08,z,.21,.21,.3,iron);
    tube(x-.36,.89,z,.018,.22,steel);
    tube(x+.24,1.43,z,.079,.15,'#d45839');
    if(levels.sewing>1) {
      box(x-.21,.89,z+.21,.54,.024,.45,canvas);
      box(x-.21,.45,z+.42,.54,.46,.035,canvas);
      for(let j=0;j<4;j++)tube(x+.54,.82,z-.24+j*.15,.07,.34,j%2?gold:linen);
      lamp(x-.53,.81,z-.2);
    }
  }
  if(levels.armory) {
    const x=5.05,z=2.76;
    desk(x,z,1.62,.85);
    box(x,.81,z-.37,1.63,.68,.08,'#364655');
    for(let j=-4;j<=4;j++)box(x+.15*j,1.04,z-.31,.042,.19+.04*(j%3),.061,steel);
    box(x-.24,.81,z+.06,.51,.19,.38,'#3a697e');
    for(const a of pair)box(x-.24+a*.17,.98,z+.06,.089,.14,.36,steel);
    if(levels.armory>1) {
      box(x,1.49,z-.37,1.63,.39,.08,iron);
      box(x,1.62,z-.3,1.22,.089,.085,steel);
      box(x-.43,1.55,z-.26,.46,.15,.065,timber);
      lamp(x+.52,.81,z+.11);
    }
  }
  // Command table, folded survey sheets, compass, route pins and field notes.
  box(.18,.01,.51,4.48,.026,3.35,'#733c2b');
  for(const a of pair){
    for(const b of [.1,.18,.31]) {
      box(.18,.04,.51+a*(1.66-b),4.48-2*b,.008,.036,b>.2?'#d1935e':'#c2a075');
      box(.18+a*(2.24-b),.04,.51,.036,.008,3.35-2*b,'#c2a075');
    }
    for(let j=-5;j<=5;j++)box(.18+j*.29,.044,.51+a*1.22,.096,.012,.096,'#e0a05d',.78);
  }
  desk(.2,.4,2.7,1.48);
  box(.08,.814,.44,1.75,.012,1.02,'#d7c090',.1);
  for(let j=0;j<5;j++)box(-.45+.24*j,.828,.42,.012,.004,.84,'#ac9875',.1);
  for(let j=0;j<4;j++)box(.07,.83,.12+j*.19,1.55,.004,.014,'#938268',.1);
  const way=[[-.55,.69],[-.36,.33],[.12,.55],[.51,.28],[.77,.39]];
  for(const [i,[x,z]] of way.entries()) {
    if(i)bar([way[i-1][0],.85,way[i-1][1]],[x,.85,z],.029,'#9a3023');
    tube(x,.849,z,.039,.041,'#b23223');
  }
  box(1.23,.82,.69,.4,.09,.55,'#294341',-.15);
  tube(-.92,.81,.73,.103,.15,steel);tube(-.92,.96,.73,.088,.009,'#48332a');
  lamp(1.18,.82,-.06);
  for(const [x,z] of [[.7,1.74],[1.96,.46]]){
    shadow(x,z,1.24,1.24,.05);tube(x,.04,z,.11,.44,iron);tube(x,.45,z,.31,.106,'#80502f');
  }
  // Shelving bay and the three different styles of field case.
  shadow(-4.65,-3,4.8,2.6);
  if(!shelves) {
    crate(-5.33,-3,.7,.91,.05);caseAt('ammobox',-4.17,-3.06,-.07);
    transit(-4,-2.31,.02,1.11,.55,'#596269');
  }
  for(let j=0;j<Math.min(2,shelves);j++){
    const x=-5.27+j*1.61;
    for(const a of pair)for(const b of pair)box(x+a*.735,0,-3.07+.38*b,.065,1.95,.065,'#535e62');
    for(let i=0;i<4;i++){
      const y=.06+i*.57;
      box(x,y,-3.07,1.55,.064,.84,timber);
      if(i<2 || shelves===3) transit(x,y+.07,-3.05,i%2?1.21:1.4,.66,[canvas,'#7f5c39','#596777','#8b4331'][i]);
    }
  }
  if(shelves>=2)caseAt('safe',-5.36,-2.04,.12);
  if(shelves===3)caseAt('ammobox',-4.23,-2.1,.03);

  // Firebox, flue and cook station on a hearth of overlapping steel plates.
  shadow(-1.73,-2.82,3.46,2.52);
  box(-1.68,.015,-2.89,2.58,.065,1.53,'#4f4c46');
  box(-1.76,.1,-2.95,.93,1,.88,'#262628');
  box(-1.76,1.06,-2.95,1.05,.08,.97,iron);
  tube(-1.88,1.14,-3.21,.15,2.15,iron);
  for(const h of [1.42,2.33,3.16])tube(-1.88,h,-3.21,.19,.09,steel);
  tube(-1.88,3.3,-3.21,.27,.075,iron);
  lit(-1.76,.37,-2.497,.68,.43,.035,'#ff8a36');
  for(let i=-2;i<=2;i++)box(-1.76+i*.134,.35,-2.46,.042,.49,.05,iron);
  shine(-1.76,.56,-2.33,1.45,'255,108,24');
  for(let i=0;i<4;i++)box(-2.57,.1+i*.125,-2.81,.49,.12,.6,i%2?timber:'#734829',.05*i);
  if(stove){
    box(-1.25,1.13,-2.84,.97,.061,.68,steel);
    tube(-1.36,1.2,-2.81,.254,.28,iron);tube(-1.36,1.48,-2.81,.27,.04,steel);
    tube(-1.36,1.52,-2.81,.065,.06,ink);
  }
  if(stove===2){
    tube(-.69,.09,-2.53,.318,.88,'#44637a');
    for(const h of [.23,.73,.95])tube(-.69,h,-2.53,.334,.045,steel);
    box(-.7,.22,-3.43,.73,1.56,.41,timber);
    for(const h of [.74,1.25])box(-.7,h,-3.16,.72,.06,.23,'#af8256');
  }
  // A canvas roll becomes a cot. Instruments and the IV pole appear at tier two.
  shadow(-4.95,-.08,2.25,3.96);
  const bed=infirmary?.54:.143;
  if(infirmary){
    for(const s of pair) {
      box(-4.92+s*.57,.48,-.12,.074,.071,2.47,steel);
      for(const a of pair)bar([-4.92+s*.57,0,a*.99],[-4.92-s*.57,.55,a*.99],.057,steel);
    }
    caseAt('medbox',-4.9,1.42,.08);
  }
  box(-4.92,bed-.12,-.09,1.13,.19,2.37,infirmary?'#aab6ac':canvas);
  round(-4.92,bed+.098,-.948,.487,.124,.31,linen);
  box(-4.92,bed+.062,.27,1.19,.11,1.54,infirmary?'#416465':'#576147');
  for(let i=-2;i<=2;i++)box(-4.92,bed+.173,.28+i*.275,1.18,.011,.019,'#263834');
  box(-4.92,bed+.17,-.42,1.19,.034,.146,'#94a398');
  if(infirmary===2) {
    desk(-3.86,-1.18,.84,.67);screen(-3.83,.81,-1.27,.74,'#67f6bc');
    tube(-5.72,0,-.82,.03,2.1,steel);box(-5.72,2.06,-.82,.53,.04,.04,steel);
    box(-5.55,1.58,-.82,.23,.39,.11,'#cfddd8');
    bar([-5.55,1.58,-.82],[-5.2,.75,-.25],.018,linen);
  }
  // The Bunk Room, beside the cot: a frame and a mattress, a second one above it, and at last a rack of good guns at the foot.
  if(crew){
    const x=-3.25,z=.72; shadow(x,z,2.1,3.1);
    for(const a of pair)for(const b of pair)box(x+a*.42,0,z+b*1.08,.09,crew>1?1.62:.72,.09,iron);
    for(let i=0;i<Math.min(crew,2);i++){
      const y=.34+i*.86;
      box(x,y,z,.9,.08,2.2,timber);box(x,y+.08,z,.84,.13,2.1,canvas);
      box(x,y+.2,z+.22,.87,.05,1.6,i?'#7a4a3b':'#41586a');round(x,y+.24,z-.84,.32,.09,.2,linen);
    }
    if(crew>1)for(let i=0;i<4;i++)box(x+.45,.2+i*.34,z+.62,.05,.05,.5,steel);
  }
  if(crew>2){
    box(-3.25,0,1.98,.9,1.3,.1,'#4b3b2b');
    for(let i=0;i<4;i++){box(-3.55+i*.2,.2,2.07,.05,.95,.07,i%2?iron:'#20262b');box(-3.55+i*.2,.28,2.07,.08,.26,.1,gold);}
  }
  // Radio desk and outdoor mast.
  desk(1.28,-3.02,2.44,1.08);
  if(!radio) {
    transit(1.58,.82,-3.13,1.27,.63,'#435343');
    box(.51,.82,-2.82,.41,.04,.51,linen,.28);
  } else {
    screen(1.57,.82,-3.29,1.09,'#62faba');
    for(let i=0;i<radio;i++){
      const y=.82+.33*i;
      box(.57,y,-3.14,.72,.32,.66,'#35454a');
      for(let j=0;j<4;j++)lit(.38+.11*j,y+.21,-2.8,.054,.03,.022,j===3?'#faca4f':'#79ffc3');
    }
    box(1.57,.82,-2.71,.84,.04,.24,'#1f2929');
  }
  if(radio===2){
    tube(2.41,0,-3.53,.043,3.19,steel);
    for(let i=0;i<3;i++)box(2.41,2.63+i*.22,-3.53,1.18-i*.21,.039,.06,steel);
    lit(2.41,3.19,-3.53,.067,.08,.066,'#ff5226');shine(2.41,3.24,-3.53,.38,'255,70,46');
  }
  // Maintenance bay, pegboard, vice and articulated task light.
  if(!bench){crate(4.02,-3,.19,.39,-.08);caseAt('toolbox',5.22,-3.06,-.08);}
  if(bench){
    desk(4.57,-3,2.56,1.19);
    box(4.54,1.06,-3.54,2.41,1.1,.08,'#615342');
    for(let i=0;i<9;i++){
      const x=3.59+i*.234;
      box(x,1.26+i%3*.06,-3.46,.07,.54,.061,i%2?steel:iron);
      box(x,1.23+i%3*.06,-3.45,.096,.24,.073,i%3?gold:'#a7412f');
      box(x,1.82,-3.46,.18,.09,.079,steel);
    }
    box(4.39,.811,-2.86,1.63,.021,.71,'#2e4844');
    box(4.31,.85,-2.91,.78,.08,.14,iron,-.18);
    box(4.88,.87,-2.8,.48,.05,.073,steel,-.18);
    if(bench===2) {
      caseAt('toolbox',5.31,-1.85,.04);
      box(5.48,.81,-2.89,.4,.49,.52,'#354454');box(5.48,1.31,-2.89,.52,.11,.57,steel);
      bar([3.55,.82,-3.21],[3.66,1.89,-3.21],.056,ink);
      bar([3.66,1.89,-3.21],[4.17,1.66,-2.87],.074,ink);
      lit(4.17,1.59,-2.87,.31,.07,.21);shine(4.17,1.64,-2.87,.74,'200,235,255');
    }
  }
  shadow(4.66,-2.91,3.92,2.37);
  // Coats hang over a slatted boot tray, with a second rail and trunk at III.
  shadow(-4.63,2.7,3.6,1.97);
  if(!rack){transit(-4.75,0,2.8,1.6,.8,'#494135');caseAt('ammobox',-3.45,2.58,.15);}
  if(rack) {
    for(const s of pair)box(-4.63+s*1.07,0,2.56,.09,1.88,.09,steel);
    for(let j=0;j<(rack===3?2:1);j++) {
      const z=2.55+j*.43;
      box(-4.63,1.83,z,2.29,.062,.07,steel);
      for(let i=0;i<4;i++){
        const x=-5.36+i*.48,c=['#63694e','#354055','#775342','#585c5d'][(i+j)%4];
        tube(x,1.59,z,.02,.24,iron);round(x,1.37,z,.24,.36,.19,c);
        box(x,.55,z,.39,.88,.29,c,0,.42);
        for(const d of pair)bar([x,1.56,z],[x+.21*d,.83,z+.13],.132,c);
        box(x,.61,z+.157,.019,.94,.019,iron);
      }
    }
    if(rack>1) {
      box(-5.83,.1,2.61,.13,1.68,.91,'#889aab');
      for(let i=0;i<3;i++)box(-4.99+i*.24,.04,3.17,.21,.31,.44,'#392920');
      box(-4.62,1.97,2.56,2.38,.064,.45,timber);
      transit(-5.15,2.04,2.56,.92,.45,'#726647');
    }
    if(rack===3)caseAt('safe',-2.91,2.68,-.08);
  }
  // Stacked compute rigs, indicator strips and an external heat duct.
  shadow(5.02,.44,2.68,3.18);
  if(!miner) {caseAt('cabinet',5.45,.09,-Math.PI/2);crate(5.33,1.22,.29,.28,.12);}
  else {
    for(const a of pair)for(const d of pair)box(5.21+a*.59,0,.47+d*.74,.075,1.84,.075,iron);
    for(let i=0;i<miner;i++){
      const y=.14+i*.565;
      box(5.2,y,.47,1.22,.44,1.53,'#1e2c36');
      for(let j=0;j<4;j++) {
        const z=-.08+.36*j;
        box(5.22,y+.445,z,.96,.044,.222,'#405358');lit(4.58,y+.13,z,.026,.14,.12,'#51f09c');
        for(let k=0;k<3;k++)box(4.66+k*.075,y+.12,z,.024,.24,.163,steel);
      }
    }
    bar([5.22,.08,1.12],[5.96,.08,2.13],.067,ink);
    if(miner>=2){
      tube(5.18,1.27,1.71,.39,.32,iron);
      for(let i=0;i<4;i++)box(5.18,1.61,1.71,.72,.022,.075,steel,i*.785);
    }
    if(miner===3)bar([5.26,1.62,1.71],[6.54,1.95,1.71],.35,'#637686');
  }
  // Snow lane. Face the paper and steel plates toward the cutaway camera.
  for(const s of pair)box(3.65+s*1.98,-.46,5.43,.087,.19,3.12,timber);
  for(const x of [2.47,3.65,...(range?[4.83]:[])]) {
    shadow(x,5.78,1.5,.83,-.447);
    box(x,-.46,5.78,.11,1.33,.12,timber);
    box(x,-.45,5.78,.94,.11,.48,iron);
    box(x,.44,5.78,.9,.98,.093,range?steel:'#d6c9a6');
    for(const [i,c] of [iron,range?'#88c4da':linen,ink,linen,'#ec4925'].entries())
      round(x,.95,5.839+i*.015,.39-i*.077,.39-i*.077,.018,c);
  }
  // Number of steel plates, target lights and drive motor follow the range level.
  for (const x of [2.47,3.65,...(range?[4.83]:[])]) {
    box(x,1.42,5.78,.97,.054,.19,iron);
    box(x,1.47,5.78,.97,.033,.2,'#cadce3');
    if(range) {
      lit(x,1.42,5.89,.4,.047,.035,range===2?'#67ffd6':'#ffaa46');
      shine(x,1.42,5.94,.38,range===2?'66,246,194':'248,142,64');
    }
    for(const s of pair) box(x+s*.36,.52,5.838,.06,.065,.04,gold);
  }
  if(range===2){
    for(const z of [5.58,5.98])box(3.65,-.34,z,3.93,.11,.083,steel);
    box(5.29,-.42,5.77,.47,.46,.68,'#3c5058');
    lit(5.32,.04,5.76,.29,.044,.13,'#ff883b');
  }
  for(let i=0;i<5;i++)box(-5.25,-.49,4.36+i*.24,1.9,.14,.21,timber);
  for(const x of [-5.66,-4.85]) {
    tube(x,-.35,4.83,.374,.92,x<-5?'#923d2b':'#62716c');
    for(const y of [-.32,-.07,.27,.55])tube(x,y,4.83,.39,.044,iron);
    tube(x,.59,4.83,.345,.036,'#abbccc');
    tube(x+.18,.626,4.72,.055,.05,iron);
  }
  shadow(-5.25,4.9,3,2.4,-.445);
  // Training deck below the woodpile. Leave the steps and firing lane clear.
  const {gym,tub,coach}=levels;
  // Survey pegs trace the three future build sites in fresh snow.
  for(const [level,x,z,dx,dz] of [[gym,-2.84,6.02,1.36,1.1],[tub,-5.46,6.48,.8,.72],[coach,1.03,5.78,.5,.42]]) {
    if(level)continue;
    for(const a of pair)for(const b of pair) {
      box(x+a*dx,-.46,z+b*dz,.068,.31,.068,timber);
      box(x+a*dx,-.2,z+b*dz,.079,.093,.079,'#ff822b');
      box(x+a*(dx-.18),-.451,z+b*dz,.36,.02,.048,linen);
      box(x+a*dx,-.451,z+b*(dz-.15),.045,.02,.3,linen);
    }
  }
  if(gym) {
    const x=-2.84,z=6.02;
    for(let i=-4;i<=4;i++)box(x+i*.32,-.48,z,.311,.16,2.52,timber);
    box(x,-.32,z,2.72,.07,2.32,'#202e35');
    for(const s of pair) {
      box(x+s*1.26,-.245,z,.044,.01,2.23,gold);
      box(x+s*.91,-.25,z-.49,.08,gym>=2?1.72:.62,.1,steel);
      box(x+s*.91,-.25,z-.49,.19,.09,.96,iron);
      for(let j=0;j<(gym>=2?3:1);j++)
        round(x+s*(1.03+j*.088),.18,z-.46,.056,.31,.31,j===1?gold:'#3d5663');
      for(let j=0;j<4;j++)box(x+s*.97,-.24,z+.12+j*.26,.22,.016,.05,linen);
    }
    bar([x-1.39,.18,z-.46],[x+1.39,.18,z-.46],.063,steel);
    box(x,-.17,z+.65,1.36,.08,.13,steel);
    box(x-.24,-.09,z+.65,.37,.14,.44,iron);
    round(x+.58,.035,z+.65,.26,.26,.17,'#ce6d36');
    // Knurled collars, rower fan, orange safety catches and foot straps.
    for(const s of pair) {
      round(x+s*1.32,.18,z-.46,.064,.18,.18,'#e36225');
      round(x+s*1.37,.18,z-.46,.04,.102,.102,ink);
      box(x+s*.91,.26,z-.48,.12,.095,.16,'#ed662c');
      box(x+s*.91,-.25,z-.12,.22,.09,.2,steel);
      box(x+.13,-.2,z+.65+s*.17,.14,.22,.14,ink);
      box(x+.13,.015,z+.65+s*.17,.07,.024,.14,gold);
      if(gym>=2) {
        for(let j=0;j<6;j++)box(x+s*.91,.42+j*.146,z-.432,.045,.05,.014,ink);
        bar([x+s*.91,1.1,z-.49],[x+s*.62,1.46,z-.49],.056,gold);
      }
    }
    round(x+.58,.035,z+.8,.22,.22,.043,ink);
    for(let j=0;j<10;j++) {
      const a=j*.628;
      bar([x+.58,.04,z+.85],[x+.58+.2*Math.cos(a),.04+.2*Math.sin(a),z+.85],.021,steel);
    }
    bar([x+.56,.21,z+.65],[x+.34,.43,z+.65],.03,iron);
    box(x+.34,.4,z+.65,.12,.09,.25,ink);
    lit(x+.34,.49,z+.65,.08,.013,.18,'#65dec6');
    if(gym>=2)box(x,1.44,z-.49,1.91,.105,.11,steel);
    if(gym>=3) {
      for(let j=0;j<7;j++)box(x,-.21+j*.11,z-.8,.52,.084,.25,ink);
      bar([x,.53,z-.8],[x,1.51,z-.48],.04,linen);
      bar([x,1.49,z-.47],[x,1.21,z-.19],.04,linen);
      box(x,1.18,z-.19,.81,.05,.06,gold);
    }
  }
  if(tub) {
    const x=-5.46,z=6.48;
    tube(x,-.46,z,.87,.94,timber);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      box(x+.855*Math.sin(a),-.46,z+.855*Math.cos(a),.218,.975,.044,i%2?'#bd7641':'#8c4d2e',a);
      box(x+.818*Math.sin(a),.51,z+.818*Math.cos(a),.209,.046,.16,'#e7b472',a);
    }
    for(const y of [-.28,.29,.46])tube(x,y,z,.89,.06,iron);
    tube(x,.52,z,.77,.018,'#4bb1c9');
    for(let i=0;i<5;i++)box(x+.44*Math.sin(2*i),.544,z+.47*Math.cos(i),.17,.05,.09,linen,i);
    for(let i=0;i<20;i++){
      const a=i*.314;
      round(x+.66*Math.sin(a),.544,z+.66*Math.cos(a),.072,.014,.034,'#a7f9fc',a);
    }
    for(let i=0;i<2;i++) box(x+.38,-.46,z+.92+i*.2,.72,.3-i*.16,.224,timber);
    shine(x,.69,z,.76,'54,174,205');
    if(tub>=2) {
      box(x-.96,-.44,z,.54,.82,.85,steel);lit(x-.96,.38,z,.34,.04,.12,'#82ffef');
      bar([x-.96,.25,z],[x-.6,.74,z],.1,iron);
    }
  }
  if(coach) {
    const x=1.03,z=5.78;
    for(const s of pair)box(x+s*.43,-.46,z,.09,1.58,.09,timber);
    box(x,.21,z,1.15,.9,.1,iron);
    for(let i=0;i<4;i++)box(x-.12,.39+.15*i,z+.06,.63,.035,.02,linen);
    for(const s of pair)bar([x,.34,z+.46],[x+s*.39,-.46,z+.62],.06,steel);
    bar([x,.28,z+.33],[x,.52,z+.85],.18,canvas);
    if(coach>=2){box(x,.85,z,.99,.52,.16,ink);lit(x,.9,z+.09,.86,.42,.02,'#12384b');
      for(let i=0;i<8;i++)lit(x-.36+i*.1,.933,z+.115,.057,.08+(i*3%7)*.04,.018,i===2?'#ffac53':'#73ffee');
      shine(x,1.2,z+.12,.76,'42,199,229');}
  }
}
