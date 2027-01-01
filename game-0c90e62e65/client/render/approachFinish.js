// Ground already carries the district asphalt, aggregate, wetness and snow.
// Derive the worn paint and compacted tyre paths in the same material pass.
export const approachFinish=/* glsl */`
#ifdef APPROACH
  if(vApproach.y>2.9 && vFaceUV.y<-.001 && vFaceUV.x<=0.){
    float halfRoad=.5*vApproach.y;
    float lateral=abs(vApproach.x);
    float edge=halfRoad-lateral;
    vec2 delta=max(-vW.xz,vW.xz-uSize);
    float along=max(delta.x,delta.y);
    float fade=smoothstep(.0,1.4,along)*(1.-smoothstep(32.,38.,along));
    float wear=clamp(.52+.43*(grit.a-.5)+.72*(fleck.a-.5)+.26*(big-.5),.06,.92);
    float centre=abs(lateral-(halfRoad>2.9?halfRoad*.5:0.));
    float tyre=1.-smoothstep(.064,.29,abs(centre-.76+.052*(mid-.5)));
    float dash=1.-smoothstep(1.27,1.34,abs(mod(along+1.4,6.)-3.));
    float line=1.-smoothstep(.041,.093,abs(edge-.32));
    float divider=step(2.9,halfRoad)*dash*(1.-smoothstep(.048,.098,lateral));
    float weight=fade*(1.-.77*uYear.z);
    float chip=smoothstep(.29,.61,wear);
    float stripe=max(line,divider)*weight*(.21+.79*chip);
    vec3 pigment=mix(vec3(.63,.62,.51),vec3(.73,.46,.13),divider);
    a.rgb*=1.-tyre*fade*(.13+.24*uYear.z)*smoothstep(.02,.49,edge);
    a.rgb=mix(a.rgb,pigment*(.45+.7*wear),stripe);
    float gravel=(1.-smoothstep(.06,.64,abs(edge+.13+.32*(mid-.5))))*weight;
    a.rgb=mix(a.rgb,vec3(.18,.139,.097)*(.37+wear),gravel*.68);
    kRough=mix(kRough,.49,tyre*weight*.53);
  }
#endif
`;
