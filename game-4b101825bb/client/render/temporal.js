// Smart upscaling. Every frame is drawn small and a fraction of a pixel to the side of the last one. What they saw between them
// is gathered in one picture of full size, which follows the camera and everybody's body (temporalInputs.js knows both).
// It works on finished colours, so a lamp cannot leave sparks behind, and wherever the old picture no longer fits what
// is there now, the new frame wins at once: nobody may leave a ghost, and nobody may be harder to see for it.
import {THREE as T} from './surface.js';

const radical=(i,base)=>{let f=1,r=0;while(i>0){f/=base;r+=f*(i%base);i=Math.floor(i/base);}return r;};
/** Where in the pixel this frame looks, -.5 to .5. Enough different places that every small pixel gets its share. */
export const phases=(ratio)=>Math.max(8,Math.ceil(8*ratio*ratio));
export function jitterAt(n,ratio,out){const i=n%phases(ratio)+1;return out.set(radical(i,2)-.5,radical(i,3)-.5);}

const metres='uniform vec2 lens; float metres(float z){return lens.x*lens.y/(lens.y-z*(lens.y-lens.x));}';
/** How far off everything was, kept for one frame: what has just come out from behind somebody has no past worth keeping. */
const keep=`uniform sampler2D depth; ${metres} void main(){gl_FragColor=vec4(metres(texelFetch(depth,ivec2(gl_FragCoord.xy),0).r),0.,0.,1.);}`;
export const gather=`
  uniform sampler2D old,motion,depth,off,quick; ${metres}
  uniform vec2 jitter,full,trust;
  uniform bool fresh; uniform bool whole;
  vec3 toY(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
  vec3 toRGB(vec3 c){float k=c.x-c.z;return vec3(k+c.y,c.x+c.z,k-c.y);}
  // Bicubic in five looks, a little on the sharp side (.7 where .5 is usual): each step of a walk softens the picture once more, and this gives it back.
  vec4 before(vec2 uv){
    vec2 at=uv*full,mid=floor(at-.5)+.5,f=at-mid;
    const float C=.7; vec2 a=C*f*(-1.+f*(2.-f)),b=1.+f*f*((C-3.)+(2.-C)*f),c=f*(C+f*((3.-2.*C)+(C-2.)*f)),d=C*f*f*(f-1.),m=b+c;
    vec2 lo=(mid-1.)/full,hi=(mid+2.)/full,in2=(mid+c/m)/full;
    vec4 sum=vec4(texture2D(old,vec2(in2.x,lo.y)).rgb,1.)*m.x*a.y
      +vec4(texture2D(old,vec2(lo.x,in2.y)).rgb,1.)*a.x*m.y+vec4(texture2D(old,in2).rgb,1.)*m.x*m.y
      +vec4(texture2D(old,vec2(hi.x,in2.y)).rgb,1.)*d.x*m.y+vec4(texture2D(old,vec2(in2.x,hi.y)).rgb,1.)*m.x*d.y;
    return vec4(max(sum.rgb/sum.w,0.),texture2D(old,uv).a);
  }
  void main(){
    ivec2 edge=textureSize(t,0)-1;
    vec2 size=vec2(edge+1),here=v*size,shift=vec2(-jitter.x,jitter.y),ratio=full/size;
    ivec2 q=ivec2(floor(here-shift));
    vec3 near=vec3(0.),wide=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);
    float wn=0.,ww=0.,front=2.,brief=0.; ivec2 mover=q;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      ivec2 p=clamp(q+ivec2(x,y),ivec2(0),edge);
      vec3 c=toY(texelFetch(t,p,0).rgb);
      vec2 d=vec2(q+ivec2(x,y))+.5+shift-here,o=d*ratio;
      float a=exp(-4.*dot(o,o)),b=exp(-1.9*dot(d,d));
      near+=c*a;wn+=a;wide+=c*b;ww+=b;m1+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);
      vec4 k=texelFetch(quick,p,0);brief=max(brief,max(max(k.r,k.g),max(k.b,k.a))*(1.-.2*float(x*x+y*y)));
      // The edge of somebody in front moves with them and not with the floor.
      float z=texelFetch(depth,p,0).r;if(z<front){front=z;mover=p;}
    }
    wide/=ww;
    vec2 move=texelFetch(motion,mover,0).rg*vec2(1.,-1.)/size,uv=v+move;
    float speed=smoothstep(.02,1.5,length(move*full));
    vec4 was=fresh||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))?vec4(0.):before(uv);
    // Behind somebody a moment ago. A hair's breadth of doubt, for the step of the camera and the lean of the ground.
    float then=texelFetch(off,clamp(ivec2(floor(uv*size)),ivec2(0),edge),0).r;
    if(then<metres(front)-.12)was.a=0.;
    float n=min(was.a,mix(trust.x,trust.y,speed));
    // How light it is here is asked of this frame, and only the fine detail of the ones before it. What you can see goes dim round
    // you as you walk, and that moves with you and not with the ground.
    // The old picture is softened by 1-2-1 both ways and nothing coarser: an average that turns any fine pattern round would
    // feed it back to itself every frame, as stripes. It is as soft as the wide look at this frame.
    vec2 o=.72/size; vec3 past=vec3(0.);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)past+=texture2D(old,uv+vec2(x,y)*o).rgb*float((2-abs(x))*(2-abs(y)))/16.;
    // Only what could be there now may stay: close to what is round here in this frame.
    vec3 mean=m1/9.,dev=sqrt(max(m2/9.-mean*mean,0.)),turn=wide-toY(past),h=toY(was.rgb)+turn*max((whole?1.:.8)*speed,smoothstep(.03,.1,length(turn)));   // standing still there is nothing to catch up with, and over many frames it would weave a pattern. But the flash of a shot lights up a street at once: what is known of it stays, in the new light
    float room=mix(2.6,2.,speed);
    vec3 a=max(mean-dev*room-.004,lo-.02),b=min(mean+dev*room+.004,hi+.02),kept=clamp(h,min(a,wide),max(b,wide));
    n*=1.-.85*smoothstep(.02,.16,length((h-kept)*vec3(1.,1.6,1.6)));
    n*=1.-.96*smoothstep(.01,.07,brief);   // rain, sparks, the trail of a bullet: here for one frame, and shown for that one
    float w=wn+.01;
    vec3 now=(near+wide*.01)/w;
    // Nothing to go by yet: a smooth guess beats a sharp mistake.
    now=mix(wide,now,max(smoothstep(.0,.6,wn),smoothstep(0.,trust.x*.12,n)));
    vec3 c=n>0.?mix(kept,now,w/(n+w)):wide;
    gl_FragColor=vec4(clamp(toRGB(c),0.,1.),n+w);
  }`;

/** `pass` and `draw` are the picture's own (glow.js). */
export function makeGather(pass,draw){
  const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
  const lens=new T.Vector2(1,100);
  const mat=pass({old:{value:null},motion:{value:null},depth:{value:null},jitter:{value:new T.Vector2()},full:{value:new T.Vector2()},trust:{value:new T.Vector2()},fresh:{value:true},whole:{value:true},off:{value:null},quick:{value:null},lens:{value:lens}},gather,{blending:T.NoBlending});
  const copy=pass({depth:{value:null},lens:{value:lens}},keep,{blending:T.NoBlending});
  let a=null,b=null,from=null,far=null,nigh=null;
  return {
    mats:[mat,copy],
    /** `small` is this frame, `f` what temporalInputs.js says about it. Returns the full picture so far. */
    draw(small,f,full,again=false){
      let fresh=f.reset||!a||a.width!==full.x||a.height!==full.y||from!==small.width||again;
      if(!a){a=target();b=target();}
      if(!far)[far,nigh]=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}));
      far.setSize(small.width,small.height);nigh.setSize(small.width,small.height);lens.set(f.near,f.far);
      a.setSize(full.x,full.y);b.setSize(full.x,full.y);from=small.width;
      const u=mat.uniforms,per=.785*small.width*small.height/(full.x*full.y);   // what one frame adds to a pixel, on average
      u.old.value=a.texture;u.motion.value=f.motion;u.quick.value=f.quick;u.depth.value=copy.uniforms.depth.value=f.depth;u.off.value=far.texture;u.jitter.value.set(f.jitterX,f.jitterY);u.full.value.copy(full);
      u.trust.value.set(per*40,per*Math.max(3,8.5-2.5*full.x/small.width));u.fresh.value=fresh;u.whole.value=small.width===full.x;
      draw(mat,small.texture,b,small.width,small.height);[a,b]=[b,a];
      draw(copy,small.texture,nigh,small.width,small.height);[far,nigh]=[nigh,far];
      return a;
    },
    drop(){for(const q of [a,b,far,nigh])q?.dispose();a=b=far=nigh=null;}
  };
}
