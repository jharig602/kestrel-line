// Inspection-only material. Read the posed silhouette before lighting the
// portrait so strap shadows and seams move with the wearer and their kit.
import { THREE as T } from './surface.js';
import { fieldCloth } from './fieldCloth.js';

const varying='varying vec3 clothPoint; varying float clothKind;\n';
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
      '#include <begin_vertex>\nclothPoint=position; clothKind=uv.x;');
    shader.fragmentShader=varying+fieldCloth+detail+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=clothPoint;
      float cloth=1.-smoothstep(.16,.72,clothKind);
      float skin=1.-smoothstep(.1,.45,abs(clothKind-2.));
      float enamel=1.-smoothstep(.1,.42,abs(clothKind-1.));
      float lens=smoothstep(2.55,2.98,clothKind);
      float grain=dyeNoise(floor(p*620.))-.5;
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
      diffuseColor.rgb=mix(dye,fieldPrint(dye,p,cloth),.62);
      diffuseColor.rgb*=1.+cloth*(stress*fold*.12+twill*.16+grain*.20)+enamel*(grain*.08);
      // Worn fibre tips catch light on stretched ridges. Vary the
      // finish over a few centimetres rather than adding screen noise.
      float wear=.5+.25*sin(p.y*48.+sin(u*27.))+.25*sin(p.z*71.-p.x*38.);
      float nap=cloth*max(crease,knee)*smoothstep(.26,1.34,fold)*wear;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.22,.175),nap*.11);
      // Preserve dark rubber and the raised boot tread underneath dust.
      float soil=(1.-smoothstep(.065,.36,p.y+grain*.085))*(.5+.5*sin(u*52.+3.*sin(p.z*75.)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.106,.073,.043),soil*(.20+grain*.18));
      float cheek=1.-smoothstep(.005,.032,length(vec2(abs(p.z)-.042,p.y-1.536)));
      float face=skin*smoothstep(1.435,1.49,p.y)*smoothstep(.018,.063,p.x);
      float orbit=1.-smoothstep(.006,.027,length(vec2(abs(p.z)-.034,(p.y-1.569)*1.55)));
      float jaw=1.-smoothstep(1.47,1.516,p.y+grain*.009);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.025,.978,.95)+grain*.066+cheek*vec3(.085,-.044,-.058),skin);
      diffuseColor.rgb*=1.-face*(orbit*.24+jaw*(.115+grain*.15));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.84,.42+.09*grain,enamel);
      roughnessFactor=mix(roughnessFactor,.59+.065*grain,skin);
      roughnessFactor+=cloth*(wear*.07-.035)-nap*.17;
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
      outgoingLight+=sky*(.043*enamel+(.41+rim*.44)*lens);
      outgoingLight+=face*vec3(.042,.013,.008)*(1.-shade)*(.5+cheek);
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
