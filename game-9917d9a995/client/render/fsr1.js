// FidelityFX Super Resolution Sample
//
// Copyright (c) 2021 Advanced Micro Devices, Inc. All rights reserved.
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files(the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and / or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions :
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.

// WebGL 2 fragment adaptation of AMD FidelityFX Super Resolution 1 (FP32).
// https://github.com/GPUOpen-Effects/FidelityFX-FSR/blob/master/ffx-fsr/ffx_fsr1.h
// texelFetch replaces textureGather. Use precise reciprocals with explicit
// flat-region guards and clamp reads at the edge of the source viewport.
const inputGLSL = `
  vec4 pixel(ivec2 p){
    return texelFetch(t,clamp(p,ivec2(0),textureSize(t,0)-ivec2(1)),0);
  }
  float luma2(vec3 c){ return dot(c,vec3(.5,1.,.5)); }
`;

// EASU estimates the local gradient at four samples, then rotates the
// twelve-tap kernel and limits ringing to the nearest four colours.
export const easu = inputGLSL + `
  void edge(inout vec3 sum, float w, float top, float left, float mid, float right, float bottom){
    vec2 lo=vec2(left,top), hi=vec2(right,bottom);
    vec2 slope=hi-lo;
    vec2 peak=max(abs(hi-mid),abs(mid-lo));
    vec2 strength=min(abs(slope)/max(peak,vec2(1e-6)),vec2(1.));
    sum+=w*vec3(slope,dot(strength,strength));
  }
  void accumulate(inout vec4 sum, vec3 rgb, vec2 delta, mat2 kernel, float lobe){
    vec2 q=kernel*delta;
    float d=min(dot(q,q),1./lobe);
    float a=d*lobe-1., b=d*.4-1.;
    sum+=vec4(rgb,1.)*(a*a*(1.5625*b*b-.5625));
  }
  void main(){
    vec2 src=v*vec2(textureSize(t,0))-.5;
    ivec2 p=ivec2(floor(src));
    vec2 f=fract(src), r=1.-f;
    vec3 a=pixel(p+ivec2(0,-1)).rgb, b=pixel(p+ivec2(1,-1)).rgb;
    vec3 c=pixel(p+ivec2(-1,0)).rgb, d=pixel(p+ivec2(2,0)).rgb;
    vec3 e=pixel(p+ivec2(-1,1)).rgb, g=pixel(p+ivec2(2,1)).rgb;
    vec3 h=pixel(p+ivec2(0,2)).rgb, i=pixel(p+ivec2(1,2)).rgb;
    vec4 tl=pixel(p), tr=pixel(p+ivec2(1,0));
    vec4 bl=pixel(p+ivec2(0,1)), br=pixel(p+ivec2(1,1));
    vec4 l=vec4(luma2(tl.rgb),luma2(tr.rgb),luma2(bl.rgb),luma2(br.rgb));
    vec3 estimate=vec3(0.);
    edge(estimate,r.x*r.y,luma2(a),luma2(c),l.x,l.y,l.z);
    edge(estimate,f.x*r.y,luma2(b),l.x,l.y,luma2(d),l.w);
    edge(estimate,r.x*f.y,l.x,luma2(e),l.z,l.w,luma2(h));
    edge(estimate,f.x*f.y,l.y,l.z,l.w,luma2(g),luma2(i));
    vec2 dir=estimate.xy;
    float norm=dot(dir,dir);
    dir=norm<1./32768. ? vec2(1.,0.) : dir*inversesqrt(norm);
    float amount=.25*estimate.z*estimate.z;
    float stretch=1./max(abs(dir.x),abs(dir.y));
    mat2 kernel=mat2(dir.x,-dir.y,dir.y,dir.x);
    kernel=mat2(mix(1.,stretch,amount),0.,0.,1.-.5*amount)*kernel;
    float lobe=mix(.5,.21,amount);
    vec4 sum=vec4(0.);
    accumulate(sum,a,vec2(0,-1)-f,kernel,lobe);
    accumulate(sum,b,vec2(1,-1)-f,kernel,lobe);
    accumulate(sum,c,vec2(-1,0)-f,kernel,lobe);
    accumulate(sum,tl.rgb,vec2(0,0)-f,kernel,lobe);
    accumulate(sum,tr.rgb,vec2(1,0)-f,kernel,lobe);
    accumulate(sum,d,vec2(2,0)-f,kernel,lobe);
    accumulate(sum,e,vec2(-1,1)-f,kernel,lobe);
    accumulate(sum,bl.rgb,vec2(0,1)-f,kernel,lobe);
    accumulate(sum,br.rgb,vec2(1,1)-f,kernel,lobe);
    accumulate(sum,g,vec2(2,1)-f,kernel,lobe);
    accumulate(sum,h,vec2(0,2)-f,kernel,lobe);
    accumulate(sum,i,vec2(1,2)-f,kernel,lobe);
    vec3 lower=min(min(tl.rgb,tr.rgb),min(bl.rgb,br.rgb));
    vec3 upper=max(max(tl.rgb,tr.rgb),max(bl.rgb,br.rgb));
    // Alpha carries the auxiliary bloom value for night vision only.
    float bloom=mix(mix(tl.a,tr.a,f.x),mix(bl.a,br.a,f.x),f.y);
    gl_FragColor=vec4(clamp(sum.rgb/max(sum.w,1e-6),lower,upper),bloom);
  }
`;

// RCAS with the optional noise limiter. Gain is the linear lobe weight
// (2^-stops), where zero bypasses sharpening and one is full strength.
export const rcas = inputGLSL + `
  uniform float gain;
  vec4 sharpen(){
    ivec2 p=ivec2(gl_FragCoord.xy);
    vec4 center=pixel(p);
    if(gain<=0.)return center;
    vec3 a=pixel(p+ivec2(-1,0)).rgb,b=pixel(p+ivec2(1,0)).rgb;
    vec3 c=pixel(p+ivec2(0,-1)).rgb,d=pixel(p+ivec2(0,1)).rgb;
    vec3 lo=min(min(a,b),min(c,d)),hi=max(max(a,b),max(c,d));
    vec3 dark=min(lo,center.rgb)/max(4.*hi,vec3(1e-6));
    vec3 light=(1.-max(hi,center.rgb))/max(4.*(1.-lo),vec3(1e-6));
    vec3 limit=min(dark,light);
    float w=-min(.1875,min(limit.r,min(limit.g,limit.b)))*gain;
    vec4 l=vec4(luma2(a),luma2(b),luma2(c),luma2(d));
    float mid=luma2(center.rgb);
    float highest=max(mid,max(max(l.x,l.y),max(l.z,l.w)));
    float lowest=min(mid,min(min(l.x,l.y),min(l.z,l.w)));
    float noise=abs(dot(l,vec4(.25))-mid)/max(highest-lowest,1e-6);
    w*=1.-.5*min(noise,1.);
    return vec4(clamp((center.rgb+w*(a+b+c+d))/(1.+4.*w),0.,1.),center.a);
  }
`;
