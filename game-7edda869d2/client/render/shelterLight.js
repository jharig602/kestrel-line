import {THREE as T} from './surface.js';
import {makeRng} from '../../shared/core/rng.js';

// Entire floor in one non-repeating sheet. Planks have end joints, nail pairs,
// knots, centre grain and scuffed edges. Colour supplies the grain relief.
export function oakBoards(){
 const c=document.createElement('canvas'),rng=makeRng(1968);
 c.width=2040;c.height=1092;
 const g=c.getContext('2d');
 g.fillStyle='#382921';g.fillRect(0,0,c.width,c.height);
 for(let j=0;j<52;j++){
  const v=j*21;
  let x=-rng.range(8,226);
  while(x<c.width){
   const w=Math.round(rng.range(180,445));
   g.save();g.beginPath();g.rect(x+.47,v+.45,w-.94,20.15);g.clip();
   const value=rng.range(.84,1.1);
   g.fillStyle='rgb('+[135,101,75].map(k=>Math.round(value*k)).join(',')+')';
   g.fillRect(x,v,w,21);
   const knot=x+rng.range(19,w-20),y0=v+rng.range(3,17),r=rng.range(1,3.5);
   for(let k=0;k<23;k++){
    const y=v+rng.range(0,21),amp=rng.range(.17,1.08),phase=rng.range(-4,4);
    g.lineWidth=rng.range(.37,1.36);g.strokeStyle=k%4?'#44201121':'#ffd59031';
    g.beginPath();
    for(let u=0;u<w+11;u+=9)g.lineTo(x+u,y+amp*Math.sin(phase+u*.048)+Math.sign(y-y0)*r*Math.exp(-(((x+u-knot)/18)**2+((y-y0)/7)**2)));
    g.stroke();
   }
   if(r>2.06){
    g.beginPath();g.ellipse(knot,y0,r*1.82,r*.693,.07,0,Math.PI*2);g.fillStyle='#47231890';g.fill();
   }
   for(const y of [4,16])for(const u of [x+3,x+w-3]){
    g.fillStyle='#533d30';g.fillRect(u,v+y,1.18,1.25);
   }
   g.fillStyle='#ffdda661';g.fillRect(x,v+.5,w,.78);
   g.restore();x+=w;
  }
 }
 lodgeWear(g,rng);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 return texture;
}

// Resolve contact shade from the depth of the current lit room. Orthographic
// camera depth is linear. Use symmetric sample pairs to reject sloping faces.
export function develop(gl,target,w,h,keep,frame,span){
 const result=keep(new T.WebGLRenderTarget(w,h,{depthBuffer:false,colorSpace:T.SRGBColorSpace}));
 const shader=keep(new T.ShaderMaterial({
  uniforms:{imageMap:{value:target.texture},depthMap:{value:target.depthTexture},
    pixel:{value:new T.Vector2(1/w,1/h)},distanceScale:{value:span},density:{value:w/frame}},
  depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D imageMap,depthMap;
  uniform float distanceScale,density;
  uniform vec2 pixel;
  varying vec2 v;
  float tap(vec2 p){return texture2D(depthMap,p).x*distanceScale;}
  void main(){
    float z=tap(v),occlusion=0.;
    vec2 dir=vec2(.966,.259);
    for(int i=0;i<9;i++){
      float radius=.021+.0037*float(i*i);
      vec2 q=dir*pixel*(radius*density);
      float a=z-tap(v+q),b=z-tap(v-q);
      float sum=a+b;
      float h=max(a,b);
      occlusion+=smoothstep(.004,.021+radius*.3,sum)*(1.-smoothstep(.19,.72,h));
      dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
    }
    vec3 c=texture2D(imageMap,v).rgb;
    float l=dot(c,vec3(.2126,.7152,.0722));
    vec3 s=texture2D(imageMap,v+vec2(pixel.x,0.)).rgb+texture2D(imageMap,v-vec2(pixel.x,0.)).rgb+
      texture2D(imageMap,v+vec2(0.,pixel.y)).rgb+texture2D(imageMap,v-vec2(0.,pixel.y)).rgb;
    c+=min(max((c-.25*s)*.21,vec3(-.014)),vec3(.019));
    c*=1.-.064*occlusion*(1.-smoothstep(.24,.78,l));
    c=mix(vec3(l),c,.94);
    c=pow(max(c,vec3(.0)),vec3(1.038))*vec3(1.12,1.104,1.076);
    c+=vec3(.001,.003,.005)*(1.-smoothstep(.018,.13,l));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }));
 const quad=new T.Mesh(keep(new T.PlaneGeometry(2,2)),shader);
 quad.frustumCulled=false;
 const scene=new T.Scene();scene.add(quad);
 gl.setRenderTarget(result);
 gl.render(scene,new T.OrthographicCamera(-1,1,1,-1,0,1));
 return result;
}

// Wear is painted in metres into the existing boards. Leave the circulation
// lanes clear, with compressed dirt at thresholds and under workbenches.
function lodgeWear(g,rng){
  g.save();
  g.scale(g.canvas.width/24,g.canvas.height/12.4);
  g.translate(12,4.6);
  const shade=(x,z,w,d,color)=>{
    g.save();g.translate(x,z);g.scale(w,d);
    const light=g.createRadialGradient(0,0,.2,0,0,1);
    light.addColorStop(0,color);light.addColorStop(1,'#21170f00');
    g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
  };
  for(const x of [-11.8,-5.88,5.88,11.8])shade(x,1.6,.83,9,'#130e0ba8');
  for(const z of [-4.45,7.7])shade(0,z,18,1.51,'#150f0ec4');
  for(const [x,z,w,d] of [[0,2.48,3.72,2.56],[7.63,-3.2,3.03,1.25],[9.5,-.28,3,1.2],[-4.23,4.84,1.43,1.22],[-2.64,7,1.87,1.03],[2.64,7,1.87,1.03]])
    shade(x,z,w,d,'#1e120edf');
  for(const [x,z] of [[0,5.83],[-6.83,-2.91],[5.87,1.51],[-5.91,3.53],[8.99,2.5]]){
    shade(x,z,1.42,1.78,'#bd966744');
    for(let j=0;j<123;j++){
      const v=z+rng.range(-1.23,1.23),u=x+rng.range(-.81,.81);
      g.fillStyle=j%2?'#dec19b60':'#2c1e1780';
      g.fillRect(u,v,rng.range(.017,.118),.015);
    }
  }
  // Recessed strips and chipped yellow keep-clear paint at the workshop.
  for(const z of [-1.87,1.66]){
    g.fillStyle='#302b25';g.fillRect(6.34,z,5.24,.096);
    for(let i=0;i<25;i++){
      g.fillStyle=i%2?'#ffc565':'#c98a42';g.fillRect(6.36+.208*i,z+.013,.135,.065);
    }
  }
  g.restore();
}
