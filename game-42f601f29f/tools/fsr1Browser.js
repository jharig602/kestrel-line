// Run on an isolated test page with the game's module imports available.
// In the console: await (await import('./tools/fsr1Browser.js')).testFsr1()
export async function testFsr1(){
  const root='../client/';
  const {makeGlow}=await import(root+'render/glow.js'), {THREE:T}=await import(root+'render/surface.js');
  const {displayPanel}=await import(root+'ui/display.js');
  const {upscaling,presets,setUpscaling}=await import(root+'upscaling.js');
  const original={...upscaling};
  const panel=displayPanel();
  const mode=panel.querySelector('[aria-label="3D resolution"]');
  const gain=panel.querySelector('[aria-label="Sharpening"]');
  const switchTo=(s,value)=>{s.value=value;s.dispatchEvent(new Event('change'))};
  const gl=new T.WebGLRenderer({canvas:document.createElement('canvas')});
  const ctx=gl.getContext(),finish=makeGlow(gl),scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1.7,.1,50);
  cam.position.z=5;
  const geom=new T.PlaneGeometry(9,5);
  scene.add(new T.Mesh(geom,new T.ShaderMaterial({vertexShader:'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy/vec2(4.5,2.5),0.,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(v.y>.8?vec3(0.):v.y<.2?vec3(5.):vec3(.07+.05*sin(163.*v.x),.4*v.y,.6*v.x)*(.1+step(.5,v.y*.7+v.x*.3)),1.);}' })));
  const result=[], check=(ok,msg)=>{if(!ok)throw Error(msg)};
  function frame(id,strength,w,h,tubes){
    switchTo(mode,id); if(id!=='off')switchTo(gain,String(strength));
    check(upscaling.mode===id,'setting '+id);
    gl.setDrawingBufferSize(w,h,1);
    finish.tubes(tubes);finish.begin();
    const target=gl.getRenderTarget(),r=upscaling.ratio;
    check(target.width===Math.max(1,Math.round(w/r))&&target.height===Math.max(1,Math.round(h/r)),id+' source size');
    gl.render(scene,cam);finish.finish(35,cam);
    check(gl.getRenderTarget()===null&&gl.autoClear,'GL state');
    check(upscaling.mode===id,'Resolution shader failed');
    const data=new Uint8Array(w*h*4);
    ctx.readPixels(0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,data);
    check(ctx.getError()===0,'webgl error '+id);
    let lo=255,hi=0,sum=0;
    for(let j=0;j<data.length;j+=4){lo=Math.min(lo,data[j+1]);hi=Math.max(hi,data[j+1]);sum+=data[j+1];}
    check(hi>100&&lo<30&&sum>0,'bad image '+id);
    result.push([id,strength,target.width,target.height,w,h,Math.round(sum/w/h),gl.info.memory.textures]);
    return data;
  }
  try{
    let first=frame('off',0,313,195);
    for(const [id] of presets.slice(1))frame(id,50,313,195);
    let second=frame('off',0,313,195);
    check(first.every((n,i)=>n===second[i]),'off not restored');
    frame('ultra',0,312,194,[1,0,.12,2]);
    frame('balanced',50,199,323,[1,1,.16,1]);
    frame('ss125',50,199,323,[1,0,.12,2]);
    frame('ss200',50,312,194,[1,1,.16,1]);
    for(const mode of ['quality','ss125','ss150','ss200']){
      const plain=frame(mode,0,424,240);
      const sharp=frame(mode,100,424,240);
      check(sharp.some((n,i)=>Math.abs(plain[i]-n)>3),mode+' no RCAS difference');
    }
    check(result[0].at(-1)===result[presets.length].at(-1),'optional textures retained');
    return result;
  }finally{
    setUpscaling(original.mode,original.strength);
    gl.dispose();
    gl.forceContextLoss();
  }
}
