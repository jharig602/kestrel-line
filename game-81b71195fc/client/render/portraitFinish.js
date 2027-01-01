// Inspection-only material. Read the posed silhouette before lighting the
// portrait so strap shadows and seams move with the wearer and their kit.
import { THREE as T } from './surface.js';
import { fieldCloth } from './fieldCloth.js';

const varying='varying vec3 clothPoint; varying float clothKind; varying float stubble;\n';
const detail=`
uniform sampler2D portraitDepth;
uniform vec2 portraitPixel;
uniform float portraitSpan;
uniform float portraitRange;

float contactShade(vec3 N) {
  // Orthographic depth is linear. Offset in metres so phone and desktop
  // crops see the same radius. Discard unrelated layers across gaps.
  vec2 uv=gl_FragCoord.xy*portraitPixel;
  vec2 stepDir=vec2(.8,.6);
  float shade=0.;
  for(int i=0;i<16;i++){
    float radius=.004+.062*(float(i)/16.)*(float(i)/16.);
    vec2 offset=stepDir*radius;
    float z=texture2D(portraitDepth,uv+offset*portraitPixel/portraitPixel.x/portraitSpan).r;
    vec3 v=vec3(offset,(gl_FragCoord.z-z)*portraitRange);
    float d2=dot(v,v);
    shade+=max(0.,(dot(N,v)-.0018)*inversesqrt(d2)-.12)*(1.-smoothstep(.001,.021,d2));
    stepDir=mat2(-.73737,.67549,-.67549,-.73737)*stepDir;
  }
  return 1.-min(.64,shade*.111);
}
float dyeNoise(vec3 v){
  vec3 q=fract(v*.1031);
  q+=dot(q,q.yxz+33.33);
  return fract((q.x+q.y)*q.z);
}

// Low frequency changes in blood flow soften the transition between
// cheeks, nose and temples. Bind-space coordinates follow head rotation.
float skinPatch(vec2 p){
  vec2 q=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(dyeNoise(vec3(q,1.)),dyeNoise(vec3(q+vec2(1.,0.),1.)),f.x),
             mix(dyeNoise(vec3(q+vec2(0.,1.),1.)),dyeNoise(vec3(q+vec2(1.),1.)),f.x),f.y)-.5;
}
`;

export function portraitFinish(mat,target,cam){
  const depth=new T.WebGLRenderTarget(target.width,target.height,{
    depthTexture:new T.DepthTexture(target.width,target.height)
  });
  const prepass=new T.MeshDepthMaterial({colorWrite:false});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      portraitDepth:{value:depth.depthTexture},
      portraitPixel:{value:new T.Vector2(1/target.width,1/target.height)},
      portraitSpan:{value:cam.right-cam.left},
      portraitRange:{value:cam.far-cam.near}
    });
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nclothPoint=position; clothKind=uv.x; stubble=uv.y;');
    shader.fragmentShader=varying+fieldCloth+detail+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=clothPoint;
      float cloth=1.-smoothstep(.16,.72,clothKind);
      float skin=1.-smoothstep(.1,.45,abs(clothKind-2.));
      float enamel=1.-smoothstep(.1,.42,abs(clothKind-1.));
      float lens=smoothstep(2.55,2.98,clothKind);
      float knit=1.-smoothstep(.015,.052,abs(clothKind-.12));
      float visor=lens*smoothstep(.045,.092,p.x);
      float hair=1.-smoothstep(.025,.1,abs(clothKind-2.4));
      float cornea=1.-smoothstep(.025,.1,abs(clothKind-2.2));
      float grain=dyeNoise(floor(p*620.))-.5;
      // Short fibres sweep across the skull. Keep the pattern in
      // bind space and fade subpixel strands on small roster cards.
      float width=max(length(dFdx(p)),length(dFdy(p)));
      float closeUp=1.-smoothstep(.00065,.0024,width);
      float strand=p.z+.67*p.x+.014*sin(p.y*32.+p.z*9.);
      float fibre=dyeNoise(floor(vec3(strand*1040.,p.y*114.,p.x*125.)))-.5;
      float whiskers=dyeNoise(floor(vec3((p.z+p.x*.6)*1220.,p.y*598.+grain*.5,p.x*842.)))-.5;
      float weave=sin(2610.*(p.x*.73+p.z)+sin(1730.*p.y))*cos(1860.*p.y);
      float u=p.x+p.z*.78;
      float warp=p.y+.012*sin(u*19.+2.*sin(p.y*28.))+.006*sin(p.z*42.+u*17.);
      float elbow=smoothstep(.09,.23,abs(p.z));
      float knee=1.-smoothstep(.01,.17,abs(p.y-.5));
      // Folds bunch at a bent elbow and fade across the crown of
      // the upper arm. Smaller ripples on the fitted hood and collar.
      float hood=smoothstep(1.39,1.48,p.y);
      float crease=elbow*(1.-smoothstep(.01,.145,abs(p.y-1.095)));
      float stress=(.32+.58*max(elbow,knee))*(1.-.78*hood);
      float fold=sin(115.*warp+u*21.)+.46*sin(187.*warp-24.*u);
      float pinch=sin(warp*228.+p.x*71.+sin(p.z*23.)*1.8);
      fold+=crease*(.48*pinch-.31*pinch*pinch);
      float twill=sin(712.*p.y+u*387.)*sin(432.*u-p.y*331.)*(1.-smoothstep(.001,.005,fwidth(p.y)));
      vec3 dye=diffuseColor.rgb;
      diffuseColor.rgb=mix(dye,fieldPrint(dye,p,cloth),.62-.46*hood);
      diffuseColor.rgb*=1.+cloth*(stress*fold*.12+twill*.16+grain*.20)+enamel*(grain*.08);
      // Worn fibre tips catch light on stretched ridges. Vary the
      // finish over a few centimetres rather than adding screen noise.
      float wear=.5+.25*sin(p.y*48.+sin(u*27.))+.25*sin(p.z*71.-p.x*38.);
      float nap=cloth*max(crease,knee)*smoothstep(.26,1.34,fold)*wear;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.22,.175),nap*.11);
      diffuseColor.rgb*=1.+knit*(.3*closeUp*weave+.33*grain);
      // Preserve dark rubber and the raised boot tread underneath dust.
      float soil=(1.-smoothstep(.065,.36,p.y+grain*.085))*(.5+.5*sin(u*52.+3.*sin(p.z*75.)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.106,.073,.043),soil*(.20+grain*.18));
      float cheek=1.-smoothstep(.005,.032,length(vec2(abs(p.z)-.042,p.y-1.536)));
      float face=skin*(1.-cornea)*smoothstep(1.435,1.49,p.y)*smoothstep(.018,.063,p.x);
      float orbit=1.-smoothstep(.006,.027,length(vec2(abs(p.z)-.034,(p.y-1.569)*1.55)));
      float jaw=1.-smoothstep(1.47,1.516,p.y+grain*.009);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.025,.978,.95)+grain*.066+cheek*vec3(.085,-.044,-.058),skin);
      diffuseColor.rgb*=1.-face*(orbit*.19+jaw*(.065+grain*.1));
      diffuseColor.rgb*=1.+hair*(.22*grain+closeUp*fibre*.75);
      diffuseColor.rgb*=1.+skin*stubble*(-.32+whiskers*.78*closeUp);
      float pores=dyeNoise(floor(p*1200.))-.5;
      float freckle=dyeNoise(floor(p*144.+grain*.2))-.5;
      diffuseColor.rgb*=1.+face*(.14*freckle+.095*pores*closeUp);
      diffuseColor.rgb*=1.-face*.16*smoothstep(.04,.074,abs(p.z));
      float tissue=face*(1.-stubble);
      float nose=(1.-smoothstep(.008,.024,abs(p.z)))*(1.-smoothstep(.006,.027,abs(p.y-1.53)));
      float lowerLid=orbit*smoothstep(1.543,1.559,p.y)*(1.-smoothstep(1.56,1.567,p.y));
      if(tissue>.01){
        vec2 uv=vec2(p.z+p.x*.24,p.y);
        float blush=skinPatch(uv*83.)+.62*skinPatch(uv*215.);
        float sun=skinPatch(uv*388.+blush*.34);
        diffuseColor.rgb*=1.+tissue*(blush*vec3(.14,.056,.026)+sun*.085
          +nose*vec3(.1,-.083,-.095)-lowerLid*vec3(.26,.33,.24));
        diffuseColor.rgb*=1.-.27*tissue*cheek*smoothstep(.28,.5,sun);
      }
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.84,.42+.09*grain,enamel);
      roughnessFactor=mix(roughnessFactor,.59+.065*grain,skin);
      roughnessFactor+=cloth*(wear*.07-.035)-nap*.17;
      roughnessFactor=mix(roughnessFactor,.66+.19*fibre,hair);
      roughnessFactor-=tissue*(.06*nose+.024*cheek);
      roughnessFactor=mix(roughnessFactor,.44,cornea);
      roughnessFactor=mix(roughnessFactor,.16,lens);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Perturb the surface, not just its colour. Use geometry derivatives
      // so the fold normals still point outwards on bent and turned limbs.
      vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
      vec3 tx=cross(dy,normal),ty=cross(normal,dx);
      float jacobian=dot(dx,tx);
      vec2 slope=vec2(dFdx(fold),dFdy(fold))*.00125*stress;
      vec3 grad=(slope.x*tx+slope.y*ty)*sign(jacobian)/max(1.e-8,abs(jacobian));
      normal=normalize(normal+cloth*grad);
      float bump=(knit*weave*.000075+pores*.000063*face+fibre*.00012*hair+whiskers*.000088*skin*stubble);
      vec3 micro=(dFdx(bump)*tx+dFdy(bump)*ty)*sign(jacobian)/max(1.e-8,abs(jacobian));
      normal=normalize(normal+closeUp*micro);
    `).replace('#include <opaque_fragment>',`
      float shade=contactShade(normal);
      outgoingLight*=mix(shade,sqrt(shade),skin*.54+lens*.85);
      vec3 ref=reflect(vec3(0.,0.,-1.),normal);
      // A dark floor below the horizon and a pair of soft studio cards
      // above it. The eyes and the curved visor reflect the same room.
      float horizon=smoothstep(-.13,.19,ref.y+.09*ref.x);
      float card=1.-smoothstep(.04,.17,abs(ref.y-.41+.16*ref.x));
      float rim=pow(1.-max(0.,normal.z),3.);
      vec3 sky=vec3(.17,.26,.36)*horizon+vec3(.58,.66,.74)*card*(1.-smoothstep(.24,.81,abs(ref.x+.27)));
      // A narrow reflected window and a dark mullion turn with the
      // lens. The lower half picks up the warm bounce from the ground.
      float window=1.-smoothstep(.08,.118,abs(ref.x+.41-ref.y*.14));
      window*=smoothstep(-.17,.08,ref.y)*(1.-smoothstep(.45,.6,ref.y));
      window*=smoothstep(.002,.016,abs(ref.x+.41-ref.y*.14));
      sky+=vec3(.54,.66,.83)*window+vec3(.12,.074,.044)*(1.-horizon);
      // The curved amber shield darkens towards the gasket. Two broad
      // strips of sky and the studio floor follow the reflected view.
      float edgeTint=smoothstep(.054,.096,abs(p.z));
      float tint=1.-smoothstep(1.55,1.607,p.y);
      float ground=1.-smoothstep(-.09,.12,ref.y+.19*ref.x);
      vec3 film=mix(vec3(.17,.24,.32),vec3(.81,.59,.31),tint);
      outgoingLight*=mix(vec3(1.),film*(1.-.53*edgeTint),visor);
      vec3 softbox=sky*(1.-.56*ground);
      softbox+=vec3(.24,.25,.27)*(1.-smoothstep(.016,.059,abs(ref.y-.18+.074*ref.x)));
      outgoingLight+=mix(sky,softbox,visor)*(.043*enamel+(.41+rim*.44)*lens);
      outgoingLight+=face*vec3(.042,.013,.008)*(1.-shade)*(.5+cheek);
      // Keep the small catchlight separate from the iris. A broad
      // highlight on a pupil makes the whole eye appear milky.
      // The sclera is shaded by the lashes and tear ducts. Attenuate
      // it most near the two corners, leaving the pupil's glint intact.
      float corners=smoothstep(.006,.016,abs(abs(p.z)-.032));
      float shadeLid=1.-.46*smoothstep(1.567,1.572,p.y)-.32*corners;
      outgoingLight=mix(outgoingLight,(outgoingLight*.20+diffuseColor.rgb*.51)*shadeLid,cornea);
      outgoingLight+=tissue*vec3(.024,.007,.003)*(.52*cheek+.8*nose+.35*lowerLid);
      outgoingLight+=sky*(.009*cornea+rim*.044*hair);
      outgoingLight+=rim*(.019*cloth+.048*skin)*vec3(1.,.88,.74);
      #include <opaque_fragment>
    `);
  };
  return {
    draw(gl,scene){
      const old=scene.overrideMaterial, shadows=gl.shadowMap.autoUpdate;
      try{
        scene.overrideMaterial=prepass;
        gl.shadowMap.autoUpdate=false;
        gl.setRenderTarget(depth);
        gl.render(scene,cam);
      }finally{
        scene.overrideMaterial=old;
        gl.shadowMap.autoUpdate=shadows;
      }
    },
    dispose(){depth.dispose();prepass.dispose();}
  };
}
