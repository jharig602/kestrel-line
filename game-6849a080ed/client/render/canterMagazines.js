// Extended magazines share only the stamped-sheet helpers. Each part fits its
// own mag well and inherits the host reload transform from fieldModel.
export function canterMagazines(pressing){
  return {
    'long-rifle-breakwater':t=>breakwater(t,pressing),
    'long-carbine-slate':t=>slate(t,pressing),
    'long-rifle-sleet':t=>sleet(t,pressing),
    'long-smg-dart':t=>dart(t,pressing)
  };
}
const ink=0x131a20,oxide=0x272d32,gunmetal=0x3b464d,steel=0x616d74;
const silver=0x8d999c,brass=0xbb8c49;

// Breakwater XL. The marine finish darkens along the rolled spine.
// Two narrow pressings skirt the recessed inspection strip on each side.
function breakwater(t,pressing){
  const point=(a,u)=>[208+u+16*a*a,-14-104*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?9:4,sea=0x425c64,deep=0x243a42,zinc=0x73949a;
  lips(208.12,-14,31.47,8.37,steel);
  shell(.041,.952,0,32,8.76,sea,1.74,n);
  shell(.077,.124,-1-16*.077**2,32.96,9.38,deep,1.76);
  shell(.131,.173,-.61,32.63,9.42,brass,1.68);
  shell(.201,.243,-.38,32.49,9.34,deep,1.51);
  rib(.251,.851,2.11,29.71,8.64,.58,deep,n);
  rib(.276,.826,3.61,28.14,9.13,.47,sea,n);
  for(const q of [5.17,22.18]){
    rib(.299,.798,q,q+4.73,9.51,.67,zinc,n);
    if(t.studio)rib(.318,.754,q+.93,q+3.81,10.08,.16,steel,n);
  }
  rib(.333,.781,11.42,20.52,9.47,.43,gunmetal,n);
  for(let j=0;j<6;j++)witness(.372+.0711*j,15.92,9.94,1.72,silver);
  rib(.756,.774,13.51,18.36,9.83,.39,brass);
  shell(.844,.912,-.54,32.7,9.67,gunmetal,1.6);
  shell(.882,.929,-1.27,33.02,10.22,brass,2.03);
  shell(.928,1,-2.18,34,10.8,oxide,2.11,1,'rubber');
  if(t.studio)for(let j=0;j<6;j++)rib(.942,.983,3.2+4.66*j,5.47+4.66*j,10.43,.31,gunmetal);
}

// Slate Patrol XL. Deep cobalt folded sleeve with a broad scalloped
// side panel, two silver seams and a separate hooked rubber bumper.
function slate(t,pressing){
  const point=(a,u)=>[208+u+4*a*a,-14-91*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const n=t.studio?6:3,storm=0x385269,night=0x1d3243,rim=0x678091;
  lips(208,-14,32,8.19,steel);
  shell(.049,.919,0,32,8.83,storm,1.69,n);
  shell(.106,.16,-1-4*.106**2,32.74,9.44,night,1.91);
  shell(.155,.187,-.63,32.53,9.73,silver,1.66);
  rib(.221,.84,1.97,30.04,8.73,.46,night,n);
  rib(.241,.82,3.81,27.79,9.14,.37,rim,n);
  rib(.264,.803,5.76,25.22,9.42,.48,storm,n);
  for(const x of [7.51,19.83])rib(.293,.767,x,x+3.47,9.8,.56,night,n);
  for(const a of [.324,.448,.572,.696])witness(a,15.48,9.96,2.18,rim);
  shell(.842,.917,-.43,32.57,9.76,gunmetal,1.87);
  shell(.88,.924,-1.64,33.12,10.14,rim,1.62);
  shell(.918,.978,-2.01,33.93,10.66,oxide,1.88,1,'rubber');
  shell(.978,1,-2.01,34,10.8,night,2.07);
  rib(.924,.971,7.13,23.87,10.53,.21,steel);
  if(t.studio)for(let j=0;j<4;j++)rib(.936,.957,9.17+j*3.26,10.71+j*3.26,10.71,.09,ink);
}

// Sleet XL. Deep storm-blue case with a canvas cover, webbing straps
// and two plated draw latches. Only a loose box exposes the upper insert.
function sleet(t,pressing){
  const {box,panel,stud,loose,studio}=t;
  const {shell,rib}=pressing(t,(a,u)=>[187+u,-12-93*a]);
  const steelBlue=0x485c6c,web=0x63685a,canvas=0x455147,ash=0x929078;
  shell(0,.094,5.39,71.41,21.74,gunmetal,3.58);
  if(loose){
    box(197,-14.31,49.84,4.75,29.67,steel);
    box(201,-10.46,38.69,1.46,21.47,ink);
    for(const s of [-1,1])box(199,-11.48,40.18,2.48,2.88,silver,13.76*s);
  }
  shell(.054,.13,1.16,75.81,25.28,steelBlue,3.18);
  shell(.118,.955,2.14,75.43,24.32,steelBlue,4.62);
  shell(.101,.159,1.11,76.56,26.33,steel,3.89);
  shell(.169,.824,3.11,74.91,24.81,canvas,4.48,1,'cloth');
  shell(.18,.221,2.82,75.13,25.6,web,4.33,1,'cloth');
  shell(.799,.842,1.95,75.72,25.43,web,3.48,1,'cloth');
  shell(.891,.973,1.48,76.25,25.73,steel,3.71);
  shell(.946,1,0,78,26.38,oxide,4.73,1,'rubber');
  for(const u of [10,57]){
    rib(.183,.881,u,u+10.34,24.28,1.94,web,1,'cloth');
    if(studio)for(const q of [u+1.46,u+8.18])rib(.236,.798,q,q+.53,26.09,.21,ash);
    for(const s of [-1,1]){
      const x=u+186.31;
      box(x,-49.15,11.9,16.27,1.33,oxide,26.68*s);
      panel([[x+.84,-34.71],[x+10.83,-34.71],[x+10.67,-45.23],
        [x+9.18,-47.18],[x+2.22,-47.18],[x+.63,-44.86]],1.21,steel,s*27.43);
      box(x+.52,-37.72,10.83,2.11,1.46,silver,27.77*s);
    }
    stud(192.04+u,-42.11,28.5,1.68,brass);
  }
  for(const s of [-1,1]){
    box(210.14,-68.81,30.56,16.49,1.51,oxide,25.38*s);
    box(211.67,-67.3,27.46,13.49,1.23,ash,26.31*s);
    if(studio)for(let i=0;i<8;i++)box(214.26+i*2.88,-64.72,i%3===0?1.83:.81,8.34,.42,ink,27*s);
  }
  rib(.858,.904,22.82,54.11,24.23,1.38,gunmetal);
}

// Dart XL. A slim rearward sweep, offset witness rail, narrow copper
// identity band and a bright orange tail tab inset into the black heel.
function dart(t,pressing){
  const point=(a,u)=>[154+u-6*a,-14-80*a];
  const {shell,rib,lips,witness}=pressing(t,point);
  const copper=0xad653a,orange=0xe0863e,grey=0x495159;
  lips(154,-14,21,8.07,silver);
  shell(.052,.933,0,21,8.76,grey,1.73);
  shell(.119,.174,-.64,22+6*.119,9.67,gunmetal,1.31);
  shell(.183,.224,-.37,21.85,9.54,copper,1.68);
  rib(.241,.798,1.76,9.42,8.66,.87,steel);
  rib(.278,.787,3.53,7.83,9.47,.42,gunmetal);
  rib(.292,.862,11.16,19.33,8.53,.78,ink);
  for(let i=0;i<6;i++)witness(.36+.082*i,15.27,9.36,1.72,silver);
  rib(.806,.869,2.44,9.41,8.64,.98,copper);
  shell(.863,.931,-1.04,22.06,9.42,steel,1.63);
  shell(.904,.951,-1.41,22.43,10.19,gunmetal,1.84);
  shell(.944,1,-2,23,10.8,oxide,1.92,1,'rubber');
  rib(.953,.994,1.69,15.14,10.63,.17,orange);
}
