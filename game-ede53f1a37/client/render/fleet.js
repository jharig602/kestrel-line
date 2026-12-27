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
