// The kit uses the game's existing material atlas. The coordinates below
// are local to each pickup, so marks stay put when an item turns. Apply
// them to the base color, normal and roughness before the game's lights.
const finish = /* glsl */`
if(uField>.5){
  vec3 q=vPatrol;
  vec2 p=q.xz+vec2(.57,-.73)*q.y;
  float fibre=smoothstep(.89,.91,vFaceUV.x);
  float shell=1.-smoothstep(.025,.07,abs(vFaceUV.x-.73));
  float glass=1.-smoothstep(.12,.18,vFaceUV.x);
  vec3 tint=diffuseColor.rgb;
  float steel=1.-smoothstep(.36,.46,vFaceUV.x);
  float edge=clamp(vFaceUV.y,0.,1.);
  float close=1.-smoothstep(.012,.047,max(fwidth(p.x),fwidth(p.y)));
  // Faded canvas, creases, grime and paint abrasion at distinct scales.
  vec2 grain=mat2(.83,-.56,.56,.83)*p;
  float weave=swatch(15.,p*2.83+.23).a-.34;
  float fold=swatch(uPatina>.5?39.:15.,p*1.12+.52).a-(uPatina>.5?.25:.34);
  float scrape=swatch(uPatina>.5?34.:17.,grain*1.67+.19).a-(uPatina>.5?.29:.31);
  float speck=swatch(17.,grain.yx*4.4+.16).a-.31;
  float webbing=swatch(29.,p*vec2(1.71,1.39)+.48).a-.26;
  float nap=(weave*1.55+fold*2.32+webbing*.77)*fibre;
  float shellWear=(scrape*1.18+weave*.56+speck*.88)*shell;
  diffuseColor.rgb*=clamp(.86+nap+shellWear+speck*.78,.19,1.76);
  // Higher wear at exposed edges. Mud works up from the lower edge
  // of a pack or vest, collecting in uneven patches across the canvas.
  float hem=smoothstep(.04,.37,q.z+.12*fold);
  float soil=smoothstep(.012,.28,-scrape-.27*weave+.12*hem+.11*speck);
  float grit=smoothstep(.012,.29,scrape+.47*speck+.20*edge-.07);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.063,.039,.023),soil*(.27+.39*hem));
  vec3 dust=mix(vec3(.27,.203,.122),vec3(.42,.384,.292),steel);
  diffuseColor.rgb=mix(diffuseColor.rgb,dust,grit*(.14+.20*edge+.12*hem));
  float scuff=smoothstep(.27,.46,scrape+.52*speck+.15*edge);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.40,.33),scuff*(.46*shell+.64*steel));
  kRough=clamp(kRough+.13*soil+.2*weave-.32*scuff-.08*edge,.23,.98);
  // Convert the fabric heights to a surface gradient in world space.
  // The film of soil is fine enough to disappear at the normal camera.
  float height=fibre*(.009*fold+.004*weave+.002*webbing)+.0016*scrape;
  vec3 dx=dFdx(vW),dy=dFdy(vW);
  vec3 along=cross(dy,kN),across=cross(kN,dx);
  float area=dot(dx,along);
  vec3 slope=sign(area)*(along*dFdx(height)+across*dFdy(height))/max(1.e-7,abs(area));
  // The recessed face shield has a sealed, polished finish.
  diffuseColor.rgb=mix(diffuseColor.rgb,tint*(1.+.33*speck),glass);
  kRough=mix(kRough,.135+.06*grit,glass);
  kN=normalize(kN-close*(1.-glass)*clamp(slope,vec3(-.49),vec3(.49)));
}
`;

// Preserve the normal floor material pipeline. Only the fitted equipment
// pickups opt in and share a single additional program variant.
export function patrolFinish(material) {
  const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-patrol';
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    const varying='varying vec3 vPatrol;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvPatrol=position;');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n'+finish);
  };
}
