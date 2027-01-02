import {THREE as T} from './surface.js';

// The cabin is one static batch. Use position in metres so grain runs
// continuously across a plank, rather than stretching the plank's unit UVs.
export function workFinish(keep){
 const mat=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.73}));
 mat.customProgramCacheKey=()=> 'lodge-grain-2';
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 shelterP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shelterP=position;');
  shader.fragmentShader=`varying vec3 shelterP;
   float fibre(vec2 p) {
    vec4 cell=floor(p).xyxy+vec4(0.,0.,1.,1.);
    vec4 n=cell.xzxz*0.1031+cell.yyww*0.11369;
    n=fract(n); n*=n+33.33; n=fract(n*(n+n));
    vec2 t=fract(p);t=t*t*(3.-2.*t);
    return mix(mix(n.x,n.y,t.x),mix(n.z,n.w,t.x),t.y);
   }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 albedo=diffuseColor.rgb;
    float timberMask=smoothstep(.02,.16,albedo.r-albedo.g)*(1.-smoothstep(.37,.55,albedo.b));
    float hardware=1.-smoothstep(.009,.07,max(abs(albedo.r-albedo.b),abs(albedo.g-albedo.b)));
    vec3 face=abs(cross(dFdx(shelterP),dFdy(shelterP)));
    vec2 grainUV=face.y>max(face.x,face.z)?shelterP.xz:(face.z>face.x?shelterP.xy:shelterP.zy);
    float mottle=fibre(grainUV*37.31)-.5;
    float ray=fibre(grainUV*vec2(3.2,83.)+mottle*.19)-.5;
    float grind=fibre(grainUV*vec2(17.,139.))-.5;
    float stain=fibre(grainUV*vec2(1.48,4.1)+ray*.08)-.5;
    float ring=fibre(grainUV*vec2(2.12,27.)+stain*.7)-.5;
    diffuseColor.rgb*=1.+mottle*.18+stain*.26+mix(grind*.16,ring*.42+ray*.32,timberMask);
    diffuseColor.rgb+=hardware*smoothstep(.36,.5,grind)*.038;
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=min(max(.78-.31*hardware-.084*timberMask+grind*.14,.36),.92);
   `).replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=.22*hardware;
   `);
 };
 return mat;
}
