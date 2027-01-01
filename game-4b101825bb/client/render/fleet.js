// Small fleet detailing kit. All parts are baked into the district prop mesh.
export function fleet(kind, w, {box, tube, rod, wheel}, winter) {
  const rubber='#181e23', steel='#545d62', chrome='#a0a9a9', pane='#163446', red='#aa3025', ivory='#c7c4ae';
  function grille(x,h,z,width,depth,n) {
    box(x,h,z,width,.035,depth,rubber);
    for(let i=0;i<n;i++) box(x+width*((i+.5)/n-.5),h+.035,z,width*.43/n,.023,depth*.96,steel);
  }
  function cab(x,h,direction,paint,rescue=false) {
    const f=direction;
    box(x,.58,0,1.23,h-1.28,1.79,paint);
    box(x,h-.7,0,1.2,.64,1.69,rubber);
    box(x,h-.65,0,1.22,.51,1.71,pane);
    box(x-f*.06,h-.09,0,1.15,.09,1.8,paint);
    box(x-f*.11,h,0,.85,.048,1.54,winter?'#b3c3ce':paint);
    box(x+f*.58,h-.13,0,.17,.06,1.8,steel);
    box(x+f*.61,h-.7,0,.04,.62,.055,steel);
    for(const s of [-1,1]) {
      rod([x+f*.6,h-.7,.84*s],[x+f*.46,h-.07,.84*s],.075,paint);
      box(x-f*.49,h-.7,.85*s,.105,.62,.06,paint);
      box(x-f*.32,h-.86,.91*s,.16,.05,.04,rubber);
      rod([x+f*.42,h-.58,.85*s],[x+f*.59,h-.51,.956*s],.04,steel);
      box(x+f*.6,h-.54,s*.953,.14,.23,.08,rubber);
      box(x,.4,s*.86,.74,.06,.22,chrome);
      box(x+f*.61,.64,.66*s,.08,.16,.28,'#ffe0a1');
    }
    box(x+f*.62,.42,0,.14,.17,1.85,steel);
    box(x+f*.62,.82,0,.06,.34,1.09,rubber);
    for(let i=0;i<3;i++)box(x+f*.66,.86+.1*i,0,.03,.025,1,chrome);
    box(x,h+.05,0,.25,.06,1.44,rubber);
    for (const s of [-1,1]) box(x,h+.11,.44*s,.21,.115,.48,rescue?'#227ab4':'#ed8321');
    box(x,h+.11,0,.18,.1,.31,ivory);
  }
  // The roof and running gear carry the silhouette from a steep camera.
  function rack(x,y,width,depth) {
    for(const s of [-1,1]){
      box(x,y,s*depth/2,width,.075,.052,steel);
      box(x+s*(width/2-.03),y,0,.06,.075,depth,chrome);
      for(const k of [-.34,.34])box(x+width*k,y-.05,s*depth/2,.09,.12,.09,rubber);
    }
    for(let i=-2;i<=2;i++)box(x+i*width*.16,y,0,.046,.052,depth,steel);
  }
  function fan(x,h,z,size) {
    tube(x,h,z,size,.05,steel);
    tube(x,h+.05,z,size*.86,.016,rubber);
    for(let i=0;i<5;i++)box(x,h+.067,z,size*.74,.026,size*.08,'#6d7c7b',i*.628);
    tube(x,h+.09,z,size*.24,.05,chrome);
    for(let k=-2;k<=2;k++)box(x+k*size*.14,h+.15,z,.024,.018,size*(.93-.053*k*k),steel);
  }
  if(kind==='skidder'||kind==='dumper'||kind==='groomer'){
    const [x,h,d]=({skidder:[-.69,2.45,1.8],dumper:[-2,2.25,2.25],groomer:[-.3,1.72,1.1]})[kind];
    const a=d*.38;
    for(const side of [-1,1]) {
      const z=side*(d*.5+.025);
      for(const s of [-1,1]){
        rod([x+s*a,h-.89,z],[x+s*a*.82,h-.085,z],.094,'#ca852b');
        box(x+s*a*.74,h-.19,z,.22,.13,.14,rubber);
        box(x+s*a*.74,h-.15,z*1.05,.152,.078,.083,'#fff2b8');
      }
      box(x,h-.7,z,a*2,.066,.08,steel);
      box(x+.08,h-.37,z,.058,.56,.056,'#ae671e');
      box(x,h+.016,z*.93,d*.87,.062,.081,'#493624');
      box(x-.1,h-.89,z,.26,.045,.093,steel);
    }
    if(kind!=='groomer'){
      tube(x+.83,h-.98,-.64,.148,1.29,steel);
      tube(x+.83,h+.31,-.64,.17,.07,rubber);
      box(x+.41,h+.01,0,.19,.043,.81,'#d48c32');
      box(x-.53,h+.01,0,.16,.03,1.1,'#ac6319');
    }
    if(kind==='skidder'){
      for(const s of [-1,1]){
        box(1.14,1.31,.85*s,1.97,.105,.13,'#463b29');
        rod([.28,1.31,.82*s],[2.1,.61,1.04*s],.095,chrome);
        for(let i=-2;i<=2;i++)box(2.22,1.28,i*.51,.236,.053,.264,i%2?rubber:'#eea831');
        for(let i=0;i<3;i++)box(-.1,.35+.21*i,1.08*s,.62,.05,.27,steel);
      }
      fan(1.36,1.41,.02,.72);
    }
  }
  if(kind==='loco'){
    for(let i=0;i<3;i++)fan(-.31+i*.83,1.404,0,.72);
    for(const s of [-1,1]){
      box(.5,.67,.78*s,w-1.44,.06,.29,steel);
      for(let i=0;i<5;i++)box(-.65+i*.65,.68,.88*s,.045,.69,.04,ivory);
      box(.65,1.37,.88*s,2.7,.05,.05,'#d9ba78');
    }
  }
  if(kind==='lorry'){
    rack(1.29,2.035,1.12,1.36);
    for(const s of [-1,1]){
      box(1.29,2.11,s*.295,.89,.21,.51,'#615338');
      for(const k of [-.27,.27])box(1.29+k,2.11,s*.295,.061,.23,.53,'#302f22');
    }
  }
  if(kind==='ambulance'){
    for(const s of [-1,1]) {
      box(-.57,2.475,s*.765,2.64,.018,.073,'#c33828');
      box(-1.95,2.49,s*.59,.38,.067,.12,'#2e68ac');
    }
  }
  if(kind==='bus') {
    for(const s of [-1,1]){
      box(-1.28,1.875,s*.79,3.08,.045,.07,'#c0915a',.023);
      box(-1.32,.81,s*.95,3.07,.106,.038,'#cb9858');
      for(let i=0;i<3;i++){
        const x=-2.36+.86*i;
        box(x,1.43,s*.897,.68,.14,.021,'#435051');
        box(x,1.11,s*.896,.034,.52,.022,steel);
      }
    }
    fan(-2.24,1.91,0,.69);
    box(-.52,1.913,0,.74,.068,1.1,'#382f2a');
    box(-.52,1.985,0,.63,.032,.98,'#67564b');
    for(let i=0;i<6;i++)box(-.52,2.018,-.36+.148*i,.48,.019,.064,steel);
    // Scorched seat frames and torn steel ribs.
    for(let i=0;i<6;i++)rod([.19,1.88,i*.28-.66],[.46+.16*Math.sin(i*7),1.49+.26*Math.cos(i*3),i*.26-.64],.123,i%2?'#352f2b':'#503933');
    box(2.31,1.68,0,.58,.032,1.13,'#332e2c',.18);
    for(const z of [-.51,.51])box(2.31,1.72,z,.46,.048,.052,chrome,.18);
  }
  if(kind==='coach') {
    rack(.91,1.6,.84,1.13);
    box(.91,1.7,0,.68,.16,.92,'#aa653d');
    for(const x of [.69,1.13])box(x,1.7,0,.06,.187,.93,'#493d32');
  }
  if(kind==='ambulance'||kind==='lorry') {
    const medic=kind==='ambulance', d=medic?1:-1;
    const x=d*(w/2-.72), mid=-d*.68, span=w-1.46, h=medic?2.42:1.94;
    box(0,.32,0,w-.23,.32,1.31,rubber);
    for(const axle of (medic?[x,-1.62]:[x,.57,1.44]))
      for(const s of [-1,1])wheel(axle,.84*s,.71);
    cab(x,medic?2.08:1.87,d,medic?ivory:'#d18b26',medic);
    box(mid,.65,0,span,h-.65,1.84,medic?ivory:'#903f31');
    box(mid,.63,0,span+.02,.13,1.9,steel);
    box(mid,h-.06,0,span+.015,.08,1.89,medic?chrome:'#632b23');
    for(const s of [-1,1]){
      const z=.93*s;
      box(mid,.81,z,span,.092,.035,medic?red:'#c99243');
      box(mid,h+.02,.86*s,span,.055,.06,chrome);
      box(-d*(w/2-.085),.81,.79*s,.085,.21,.23,red);
      if(medic) {
        box(mid,1.12,z,span,.21,.036,red);
        box(-1.59,1.57,z,.64,.53,.041,rubber);
        box(-1.59,1.63,z*1.02,.54,.4,.045,pane);
        box(-.22,1.76,z,.7,.21,.04,red);
        box(-.22,1.49,z,.22,.73,.042,red);
      }
    }
    if(medic) {
      box(mid,h+.02,0,span-.16,.036,1.64,'#dad7c6');
      box(-.54,h+.057,0,1.47,.018,.47,red);
      box(-.54,h+.057,0,.47,.02,1.44,red);
      grille(-1.94,h+.057,0,.44,.83,6);
      for(const s of [-1,1])box(.74,h+.06,s*.65,.19,.08,.25,'#ae2e23');
    } else {
      for(let i=0;i<13;i++){
        const a=mid+span*((i+.5)/13-.5);
        box(a,h+.021,0,.09,.022,1.64,i%3?'#b15640':'#75332a');
        if(i%3===0){
          box(a,.79,0,.075,h-.71,1.94,'#522e28');
          for(const s of [-1,1]) box(a,.94,s*.978,.105,.16,.028,chrome);
        }
      }
      if(winter)box(mid,h+.044,-.26,span*.88,.035,.91,'#bdc7d1');
      tube(mid+.52,h+.09,0,.81,.17,rubber);
      tube(mid+.52,h+.26,0,.43,.035,steel);
      tube(mid+.52,h+.3,0,.2,.035,rubber);
      tube(x+.59,.88,-.81,.13,1.31,steel);
      tube(x+.59,2.19,-.81,.09,.01,rubber);
    }
  } else if(kind==='bus') {
    // A torn roof leaves the charred interior open around the existing fire.
    for(const x of [-2,2]) for(const s of [-1,1])wheel(x,s*.84,.68);
    box(0,.3,0,w-.2,.62,1.82,'#633527');
    box(0,.92,0,w-.22,.07,1.81,'#231d1c');
    for(const s of [-1,1]){
      box(0,.74,.92*s,w-.25,.09,.03,'#aa7850');
      box(0,.38,.92*s,w-.25,.07,.05,rubber);
      for(let i=0;i<7;i++) {
        const a=-w/2+.23+i*(w-.46)/6;
        rod([a,.96,s*.88],[a+(i===4?.26:.03),i===5?1.44:1.82,s*.83],.085,'#48332b');
        box(a,.99,s*.45,.14,.42,.54,'#271f1f',.1*i);
        if(i<3) box(a+.44,1.04,s*.86,.79,.62,.04,i===1?'#392f2c':'#20272b');
      }
    }
    box(-1.28,1.76,0,3.13,.1,1.82,'#794332',.023);
    box(2.36,1.58,.03,.98,.09,1.69,'#59382c',.18);
    for(let i=0;i<5;i++)box(-2.72+i*.71,1.86,0,.064,.047,1.79,steel);
    grille(-1.55,1.91,0,.87,1.12,8);
    for(let i=0;i<4;i++)rod([.23,1.8,i*.39-.58],[.88,1.27+i*.1,i*.43-.65],.075,'#362b24');
  } else if(kind==='coach'){
    box(0,0,.05,w-.2,1.5,1.7,'#286369');
    box(0,.49,.91,w-.3,.29,.04,ivory);
    box(0,1.5,.18,w-.43,.04,.97,rubber);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*(w-.46)/6;
      box(x,1.54,.18,.81,.024,.84,i===3?rubber:pane);
      if(i!==3)box(x,1.565,.47,.8,.012,.13,'#426476');
      box(x,1.5,-.49,.86,.06,.37,'#477c7b');
      box(x,1.56,-.44,.17,.025,.045,chrome);
    }
    for(const x of [-1.81,1.89]){
      tube(x,1.53,-.59,.71,.12,rubber);
      tube(x,1.65,-.59,.37,.039,chrome);
      tube(x,1.69,-.59,.19,.06,steel);
    }
    box(-1.02,1.59,-.12,1.16,.06,.31,'#b8c7ce',-.13);
    box(0,1.5,.82,w-.31,.055,.09,ivory);
    for(let i=0;i<4;i++)box(i*.84-1.4,.84,.91,.65,.43,.04,pane);
  }
  if(['dumper','skidder','groomer','loco'].includes(kind)){
    const [x,h]=({dumper:[-2,2.25],skidder:[-.69,2.45],groomer:[-.3,1.72],loco:[-w/2+.85,1.9]})[kind];
    grille(x,h,0,.69,.68,6);
    for(const s of [-1,1]){
      tube(x-.33,h,.47*s,.135,.14,'#ff9229');
      box(x+.39,h-.5,.48*s,.08,.52,.055,steel);
    }
    if(kind==='dumper'){
      for(let i=0;i<8;i++) box(-.73+i*.49,1.1,0,.09,1.45,2.87,'#865024');
    }
  }
}
