import {terrainMath,terrainFinish} from "./surfaceTerrain.js";
import {groundStudy} from "./surfaceStudy.js";
// Twelve 512-square layers use the existing material sampler. Each layer holds
// four padded swatches. Mirroring at cell boundaries keeps the mip chain local.
export const fieldLoaded={value:0};
const sheet=globalThis.Image?.prototype?.decode?new Image():null;
if(sheet) sheet.src=new URL('../art/fieldwork.webp',import.meta.url).href;
const parts=sheet?new Image():null;
if(parts) parts.src=new URL('../art/hardware.webp',import.meta.url).href;
export const patinaReady={value:0};
const stock=sheet?new Image():null;
if(stock)stock.src=new URL('../art/patina.webp',import.meta.url).href;
export function installFieldwork(bytes,S,update){
  if(!sheet)return;

  const upload=(sheets=[])=>{
    const c=document.createElement('canvas'); c.width=c.height=S;
    const g=c.getContext('2d',{willReadFrequently:true});
    if(!g)return;
    for(const [index,sheet] of sheets.entries()){
      if(!sheet)continue;
      const w=sheet.naturalWidth/4,h=sheet.naturalHeight/4;
      for(let row=0;row<4;row++){
        for(let i=0;i<4;i++)
          g.drawImage(sheet,i*w+6,row*h+7,w-12,h-14,(i%2)*S/2,(i>>1)*S/2,S/2,S/2);
        const p=g.getImageData(0,0,S,S).data;
        for(let i=0;i<p.length;i+=4)p[i+3]=(p[i]+2*p[i+1]+p[i+2])*.25;
        bytes.set(p,(15+index*4+row)*4*S*S);
      }
    }
    if(sheets[0])fieldLoaded.value=1;
    if(sheets[2])patinaReady.value=1;
    update();
    c.width=c.height=1;
  };
  if(sheet.complete&&sheet.naturalWidth&&parts.complete&&parts.naturalWidth)upload([sheet,parts]);
  else Promise.all([sheet.decode(),parts.decode()]).then(()=>upload([sheet,parts])).catch(()=>{});
  stock.decode().then(()=>upload([null,null,stock])).catch(()=>{}); // Retain the offline materials.
}
export const fieldShader=`
uniform float uField,uPatina;
${terrainMath}
vec4 swatch(float id,vec2 p){
  vec2 quadrant=vec2(mod(id,2.),mod(floor(id*.5),2.));
  vec2 st=1.-abs(fract(p*.5)*2.-1.);
  return textureGrad(uMat,vec3(.5*quadrant+.014+st*.472,15.+floor(id*.25)),
                     dFdx(p)*.42,dFdy(p)*.42);
}
`;
export const deckShader=`
if(uField>.5){
  vec2 m=vW.xz;
  vec2 bend=m+driftUV*1.67+vec2(.29*mid,.21*big);
  float signalPaint=smoothstep(.135,.34,max(marks.r,marks.g))*marks.a;
  if(base==1.){
    vec4 t=swatch(0.,bend*.155);
    vec4 fine=swatch(0.,mat2(.81,-.59,.59,.81)*m*.293);
    float tar=mix(t.a,fine.a,.29+.31*smoothstep(.42,.68,big));
    float crack=1.-smoothstep(.11,.26,tar);
    float highway=(1.-verge)*(1.-signalPaint*.86);
    float wheel=0.;
    if(uRegionID==1.&&m.x>137.&&m.x<220.&&m.y>51.&&m.y<86.){
      float lane=abs(mod(m.y-.5+.12*sin(m.x*.28)+.06*mid,8.)-4.);
      wheel=(1.-smoothstep(.16,.44,abs(lane-.74)))*smoothstep(.21,.58,mid);
    }
    vec3 pitch=mix(t.rgb,fine.rgb,.28)*vec3(.82,.88,.92);
    pitch*=mix(1.1,.63,uStorm.x);
    a.rgb=mix(a.rgb,pitch,.79*highway);
    a.rgb*=1.-highway*(.33*wheel+.58*crack);
    kPool=clamp(kPool*.58+uStorm.x*highway*(.011+.017*wheel+.05*crack),0.,.92);
    kSlope+=highway*(vec2(t.a,fine.a)-.31)*.31*(1.-kPool);
    kRough=clamp(kRough+highway*(.37*(tar-.33)-.08*wheel),.12,.96);
  }
  if(base==0.||base==1.||base==5.){
    vec4 fieldLayer=swatch(uTerrain<.5?1.:uTerrain<1.5?8.:10.,mat2(.94,-.34,.34,.94)*bend*.19);
    vec4 scatter=swatch(uTerrain<.5?1.:uTerrain<1.5?8.:9.,mat2(.42,-.91,.91,.42)*m*.47+driftUV*.23);
    float area=verge*(1.-signalPaint*.86);
    vec3 earth=mix(fieldLayer.rgb,scatter.rgb,.14+.66*smoothstep(.34,.63,mid));
    if(uTerrain<.5){
      earth*=vec3(.93,.97,1.01)*(.62+.45*big);
      float ridges=fieldLayer.a+.34*(scatter.a-.75);
      earth*=.57+.57*ridges;
      kSlope+=area*.42*(vec2(fieldLayer.a,scatter.a)-.73);
    }else{
      earth*=.59+.62*mid;
      kSlope+=area*.36*(vec2(fieldLayer.a,scatter.a)-.4);
    }
    a.rgb=mix(a.rgb,earth,area*(uTerrain<.5?.66:.75));
    if(base==5.)a.rgb=mix(a.rgb,swatch(9.,bend*.255).rgb,.49*(1.-verge)*(1.-signalPaint));
  }
  if(base>=2.&&base<=4.){
    float textile=float(finishCode==12.||finishCode==13.);
    float id=base==2.?4.:base==4.?16.:textile>.5?31.:finishCode==17.?15.:finishCode>=16.?6.:13.;
    vec4 tile=swatch(id,m*(base==2.?.32:.41));
    vec3 stain=mix(tile.rgb,a.rgb*(.24+1.62*tile.a),base==2.?.35:base==4.?.52:.74);
    if(finishCode>=16.)stain=a.rgb*(.76+.47*tile.a);
    if(base==3.&&finishCode==3.)stain=mix(a.rgb,tile.rgb,.16);
    if(textile>.5)stain=mix(a.rgb*(.26+1.84*tile.a),tile.rgb,.44);
    a.rgb=mix(a.rgb,stain,.69*(1.-.77*signalPaint));
    kRough=clamp(kRough+.31*(tile.a-.47),.18,.96);
  }
${terrainFinish}
${groundStudy}
}
`;
export const waterShader=`
if(uField>.5){
  // Keep both mirrored water swatches moving downstream together. The
  // underlying gravel stays in world space and only refracts through the swell.
  vec2 refraction=(.065*vec2(wave,crossWave)+vec2(q-.5,r-.5)*.17)*rippleStrength;
  vec4 lake=swatch(2.,flow*vec2(.18,.22)+refraction*.11);
  vec4 cap=swatch(2.,mat2(.89,.46,-.46,.89)*flow*.26+refraction*.09);
  vec4 bed=swatch(3.,p*.33+refraction*.21);
  float coast=1.-smoothstep(.43,2.17,depth+.16*energy*(q-.5));
  float glint=smoothstep(.34,.64,lake.a*.71+cap.a*.44);
  vec3 lakeTone=(lake.rgb*.84+cap.rgb*.56)*vec3(.61,1.31,1.75);
  vec3 under=bed.rgb*vec3(.58,.91,.86)*(.87+.4*energy*(r-.5));
  // The atlas contains bright foam. Fade it *and* its normals away in
  // sheltered water, leaving the pool's own mineral colour and sky return.
  stream=mix(stream,lakeTone,.76*rippleStrength);
  stream+=vec3(.22,.36,.41)*glint*rippleStrength*rippleStrength;
  stream=mix(stream,under,coast*.63);
  float sandbar=coast*smoothstep(.26,.74,bed.a+.12*energy*(q-.5));
  stream=mix(stream,bed.rgb*vec3(.49,.81,.74),sandbar*.48);
  stream+=vec3(.09,.14,.13)*energy*energy*swash*smoothstep(.43,.82,chop+wave*.22);
  kSlope=mix(kSlope,vec2(lake.a-.21,cap.a-.2)*.46*rippleStrength,water*.71);
  kPool*=.27;
}
`;
