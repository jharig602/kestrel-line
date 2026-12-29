// The same three inks in Inspect and in the world. Coordinates are from
// the undeformed mesh, so the print bends with an elbow and never swims.
export const fieldCloth = `
vec3 fieldPrint(vec3 dye,vec3 p,float cloth) {
  float peak=max(max(dye.r,dye.g),dye.b);
  float chroma=(peak-min(min(dye.r,dye.g),dye.b))/(peak+.001);
  float amount=cloth*(1.-smoothstep(.66,.86,chroma))*smoothstep(.018,.042,peak);
  vec2 q=vec2(p.x*.84+p.z,p.y+.47*p.x-.27*p.z);
  float width=max(fwidth(q.x),fwidth(q.y));
  float close=1.-smoothstep(.018,.069,width);
  vec2 ripple=sin(q.yx*27.+sin(q*61.)*.86);
  vec2 uv=q*vec2(17.,24.)+ripple*.56;
  float band=sin(uv.x+sin(uv.y))+cos(uv.y+uv.x*.54);
  float fleck=sin(uv.x*3.7+uv.y)*cos(uv.y*3.2-uv.x*.8);
  float edge=.12+min(.85,width*7.);
  float umber=1.-smoothstep(-.5-edge,-.5+edge,band+close*fleck*.8);
  float chalk=smoothstep(.78-edge,.78+edge,band+close*fleck);
  // Pale winter fabric has grey islands. Darker cloth retains the base dye.
  float winter=smoothstep(.26,.44,peak);
  vec3 deep=mix(vec3(.43,.46,.39),vec3(.57,.62,.65),winter);
  vec3 pale=mix(vec3(1.48,1.32,1.09),vec3(1.26,1.29,1.32),winter);
  vec3 ink=mix(mix(vec3(1.),deep,umber),pale,chalk);
  return dye*mix(vec3(1.),ink,amount*(1.-smoothstep(.065,.17,width)));
}
`;
