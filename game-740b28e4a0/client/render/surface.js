import {approachFinish} from './approachFinish.js';
import {exposedMaterials} from './exposedMaterials.js';
import {fillBasins,puddleReflection,soakHollows} from './puddles.js';
import {MOST_SHOWN,showing, over} from './apertures.js';
import {stormAir,windSway} from './stormAir.js';
import {cloudLight,cloudShade} from './cloudVolume.js';
import {skyWeight,skyReturn,groundShadows} from './daylight.js';
import {groundWeather,rainImpacts} from './wetWeather.js';
import {groundFinish} from './groundFinish.js';
import {seasonGround,seasonObjects,soilColour} from './yearSurface.js';
import {propStudy,reflectedSky,powder} from './surfaceStudy.js';
import {patinaReady,fieldLoaded,fieldShader,deckShader,waterShader} from './surfaceDetail.js';
import { hardwareUV, hardwareFinish } from './hardwareFinish.js';
import { fieldCloth } from './fieldCloth.js';
import {garmentFold,garmentWeather} from './wornFabric.js';
import {waterMotion,waterShadows} from './waterMotion.js';
/**
 * What every surface in the world has in common.
 *
 * One small addition to three's own lighting, shared by every material: lantern light baked
 * per floor (with walls in the way), muzzle flashes, your own lamp, and the fog of war.
 * Doing all four as texture lookups means a hundred lanterns cost the same as none.
 *
 * THE FOG HERE IS A PICTURE. Who you can see was decided by the server. See shared/sim/vision.js.
 */

import {colourReturn} from './colourReturn.js';
import {roomProjection,roomFloor,roomSun} from './roomDay.js';
import {fieldWear} from './fieldWear.js';
import * as THREE from '../../node_modules/three/build/three.module.js';

import { materialArray, ROUGH, RELIEF } from './materials.js';
import {bankReflection} from './bankReflection.js';
import { slateFinish } from './slateFinish.js';
import { roofRunoff } from './roofRunoff.js';
import { wallFinish, storageFinish, trunkFinish, windowFinish } from './wallFinish.js';

import {shaftGeometry,sunShafts} from './sunShafts.js';

export { THREE };

/** Before anything is built. */
export const readyMaterials = () => { U.uMat.value ||= materialArray(); };

/** Height between storeys, metres. Walls are cut lower than this so you can see into rooms. */
export { RISE as FLOOR_H } from '../../shared/world/flights.js';
export const WALL_H = 1.9;
export const FLASHES = 4;

export const U = {
  uField:fieldLoaded,uPatina:patinaReady,
  /** red: how well you are looking at it. green: whether anything at all is in the way. */
  uVis: { value: null },
  uWindow: { value: new THREE.Vector4(0,0,1,1) },
  uSize: { value: new THREE.Vector2(1, 1) },
  /** x, y, lamp strength, lamp reach */
  uYear:{value:new THREE.Vector4()},uClimate:{value:new THREE.Vector4()},
  uSky: { value:new THREE.Vector4() }, // cloud, mist, falling rain, falling snow
  uReflection:{value:null},uSettled:{value:new THREE.Vector2()},
  uFront: { value:new THREE.Vector4() }, // gust, whiteout, downpour, lightning
  uStorm: { value:new THREE.Vector4() }, // retained water, wind, sheet lightning, dusk switch
  uRegionID: {value:0},
  uSurvey: { value: 0 },
  uNight: { value: 0 },
  uGrade: { value:0 },
  uMe: { value: new THREE.Vector4(0, 0, 0, 1) },
  uShown: { value: new Float32Array(MOST_SHOWN * 4) }, uShownCount: { value: 0 }, // people the crowns and roofs open for
  uBeam: { value: new THREE.Vector4() },
  /** Where the lamp on your gun is: x and y on the map, and its height in the world. */
  uTorch: { value: new THREE.Vector3() },
  /** Night vision: how much stronger the light gets, the cosine of half of what the tubes take in, how far down they are (0 to 1), and what is left beside them. */
  uTubes: { value: new THREE.Vector4(1, 1, 0, 1) },
  uFlash: { value: Array.from({ length: FLASHES }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uTerrain: { value: 0 }, // 0 alpine, 1 foothills, 2 industrial yard
  uTime: { value: 0 },
  /** 1 when you are under a roof yourself: the street is then as shut to you as a room is from the street. */
  uIn: { value: 0 },
  uDetail: { value: null },
  uCloud: { value: null },
  uCloudMap:{value:null},uCloudLight:{value:new THREE.Vector3()},
  /** Colour and height of every surface, close up. */
  uMat: { value: null },
  /** The middle of the picture, and the colour and thickness of the air. */
  uFocus: { value: new THREE.Vector2() },
  uHaze: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** Pixels per metre at one metre away, for anything drawn as points. */
  uScale: { value: 800 },
};

const list = (a) => a.map((v) => Number(v).toFixed(2)).join(',');
const HEAD = /* glsl */`
#ifdef ROAD_JOIN
varying float vJoin;
#endif
#ifdef APPROACH
varying vec2 vApproach;
#endif
uniform vec4 uWindow; uniform sampler2D uVis; uniform sampler2D uLamp; uniform sampler2D uDetail; uniform sampler2D uCloud;
uniform vec2 uSettled; uniform vec4 uYear,uClimate,uSky,uStorm,uFront; uniform float uGrade, uNight, uSurvey, uRegionID; uniform vec2 uSize; uniform vec4 uMe; uniform vec4 uBeam; uniform vec3 uTorch; uniform vec4 uTubes; uniform vec4 uFlash[${FLASHES}]; uniform float uTerrain; uniform float uDim; uniform float uTime;
uniform vec2 uFocus; uniform vec4 uHaze; uniform float uIn; uniform float uLid; uniform sampler2DArray uMat; uniform float uLayer;
varying vec3 vW; varying vec2 vFaceUV;
#ifdef BANK_REFLECTION
uniform highp sampler2DArray uBankShape;
#endif
#ifdef RIM
${fieldCloth}
float kitPolish=.5;
varying vec3 vP; varying float vKind;                      // where on the body, and cloth 0, hard 1, skin 2, glass 3
#endif
#ifdef ROOF
varying vec2 kColour;                                     // metres from the eaves, and which way it runs
#endif
float kRainRoad=0.;
#ifdef GROUND
${roomProjection}
vec2 kDye=vec2(0.);
uniform sampler2D uReflection; uniform sampler2D uBase; uniform sampler2D uSnow; uniform sampler2D uMarks;
uniform float uHasPool; uniform sampler2D uPool,uLines; uniform vec4 uRegion; uniform float uStorey;
#endif
const float ROUGH[11] = float[11](${list(ROUGH)}); const float RELIEF[11] = float[11](${list(RELIEF)});
vec3 kN = vec3(0., 1., 0.); vec2 kSlope = vec2(0.); float kRough = .8; float kWater=0.; float kPool = 0.; float kLip = 0.; float kGlaze=0.; float kCoat=0.; float kTrim=0.; vec3 kFace;
${fieldShader}
${skyWeight}
${cloudLight}
${soilColour}
// What you can see of a place. Past the edge of the map, whatever you can see of the edge.
vec2 sight(vec2 p) { return texture2D(uVis, (clamp(p, vec2(2.6), uSize - 2.6)-uWindow.xy)/uWindow.zw).rg; }
// The baked lamp atlas stops at the grid. Clamping its last texel would
// project lit stripes and room masks all the way to the horizon.
float lampReach(vec2 p) {
  vec2 delta=p-clamp(p,vec2(0.),uSize);
  return 1.-smoothstep(0.,3.24,dot(delta,delta));
}
// Slow shapes in the air, blowing east. Mean about a half.
float drift(vec2 p, float s) { return texture2D(uCloud, p * s - uTime * s * vec2(.9, .2)).r * .62 + texture2D(uCloud, p * s * 2.7 - uTime * s * vec2(3.4, .5)).r * .38; }
// One material: its colour and height here, and which way its surface tips.
vec4 stuff(vec2 uv, float k, vec2 dx, vec2 dy, out vec2 slope) {
  float e = max(1. / 512., .7 * max(length(dx), length(dy)));
  // Bias the colour by a fraction of a mip. Keep the full footprint on
  // height taps so specular detail stays stable as the camera travels.
  vec4 c = textureGrad(uMat, vec3(uv, k), dx*.82, dy*.82);
  float hx = textureGrad(uMat, vec3(uv + vec2(e, 0.), k), dx, dy).a - textureGrad(uMat, vec3(uv - vec2(e, 0.), k), dx, dy).a;
  float hy = textureGrad(uMat, vec3(uv + vec2(0., e), k), dx, dy).a - textureGrad(uMat, vec3(uv - vec2(0., e), k), dx, dy).a;
  slope = 1.16 * vec2(hx, hy) * RELIEF[int(k)] / (512. * e);
  return c;
}
`;
/** What it is made of. Runs before the light does. */
const MATTER = /* glsl */`
#ifdef ROOF
{ // Open wherever this pixel, followed on down, comes to somewhere you can see.
  float localY=vW.y-uGrade;
  vec3 down = normalize(vW - cameraPosition); down /= -down.y; float in_ = 0., noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  for (int i = 0; i < 10; i++) { vec2 p = vW.xz + down.xz * (localY - 1.9 + 1.9 * (float(i) + noise) / 10.); in_ = max(in_, sight(p).g * texture2D(uLamp, p / uSize).a); }
  // A tall wall can cover a visible actor standing OUTSIDE, north of it.
  // Test the projected foot and chest as well as the interior sight mask.
  if(localY>2.2 && uSurvey<.5){
    for(int j=0;j<3;j++){
      vec2 foot=vW.xz+down.xz*(localY-.75*float(j));
      in_=max(in_,sight(foot).g*(1.-smoothstep(18.,23.,distance(foot,uFocus))));
    }
  }
  #if ROOF == 6
    in_=0.;
    if(uSurvey<.5 && localY>1.75){
      vec2 foot=vW.xz+down.xz*max(0.,localY-1.);
      // A crane at camera height projects far beyond its footprint.
      // Clear the actor first, then thin only the tall overhead spans.
      float gap=distance(foot,uMe.xy);
      float high=smoothstep(4.,10.,localY);
      float arch=.54*(1.-smoothstep(1.6+1.8*high,5.1+4.7*high,gap));
      in_=max(1.-smoothstep(1.3,2.45,gap),sight(foot).g*arch);
      in_=max(in_,.42*high*(1.-smoothstep(3.,12.,gap)));
    }
  #endif
  #if ROOF == 3 || ROOF == 4 || ROOF == 5
    // The brick skin and window casings sit on the street side of the
    // existing wall. Keep these at wall height when the storey lifts.
    // The same lid still removes everything on entry. Preserve the local
    // actor aperture, all high cutaways and the room visibility mask.
    if(uRegionID==1. && localY<1.9 && uIn<.01){
      vec2 foot=vW.xz+down.xz*max(0.,localY-.85);
      in_*=1.-smoothstep(1.2,1.85,distance(foot,uMe.xy));
    }
  #endif
  in_=max(in_,.62*showing(vW));
  float keep = uLid * (1. - (1.-uSurvey)*smoothstep(.12, .5, in_));
  keep = clamp(keep * 1.25 - .125 + (noise - .5) * .25 * step(.01, keep) * step(keep, .99), 0., 1.); if (keep < .02) discard; diffuseColor.a = keep;
}
#endif
kFace = inverseTransformDirection(normalize(vNormal), viewMatrix);
#ifdef DOUBLE_SIDED
  if (!gl_FrontFacing) kFace = -kFace;
#endif
#if defined(GROUND) || (COUNTRY > 0)
{
  vec2 uv = vW.xz / 4., dx = dFdx(uv), dy = dFdy(uv), s0, s1;
  #if COUNTRY > 0
  // Same atlas, scale, material relief and weathering as the live deck.
  float base=5.,cover=1.;
  #if COUNTRY == 3
    cover=0.;
  #else
    cover*=smoothstep(.38,.87,kFace.y);
  #endif
  vec4 marks=vec4(0.);
  #else
  vec4 marks=texture2D(uMarks,vMapUv);
  vec2 localUV=(vW.xz-uRegion.xy)/uRegion.z;
  vec4 ink=texture2D(uLines,vec2(localUV.x,1.-localUV.y));
  float range=max(abs(localUV.x-.5),abs(localUV.y-.5));
  ink.a*=(1.-smoothstep(.45,.5,range))*float(uStorey==uRegion.w);
  // Fade old markings in the grain of the surface, not the camera.
  float pigment=texture2D(uDetail,vW.xz*.52).r;
  ink.a*=.71+.29*smoothstep(.3,.56,pigment);
  float under=marks.a*(1.-ink.a);
  marks=vec4((marks.rgb*under+ink.rgb*ink.a)/max(.001,under+ink.a),under+ink.a);
  vec4 tileData=floor(texture2D(uBase,vW.xz/uSize)*255.+.5);
  roomCode=tileData.gba;
  float rainBasin=0.;
  float base=tileData.r;
  vec4 groundField=texture2D(uSnow, vW.xz / uSize);
  float cover=groundField.r;
  kDye=groundField.ba;
  #endif
  float finishCode=base;
  if(base>=12.)base=3.;
  vec4 a = stuff(uv, base, dx, dy, s0);
  // Bend and rotate the repeating noise field at district scale.
  // This prevents diagonal rows of identical clearings in the aerial view.
  vec2 terrainUV=vW.xz;
  vec2 driftUV=vec2(texture2D(uCloud,terrainUV*.0069).r,
                    texture2D(uCloud,terrainUV.yx*.0113+.38).r)-.5;
  float big=texture2D(uCloud,terrainUV*.031+driftUV*.72).r;
  float mid=texture2D(uCloud,terrainUV.yx*.13+driftUV*.83).r;
  big=mix(big,.5+driftUV.x,.29);
  #if defined(GROUND) && COUNTRY == 0
    // Single-channel maps have zero green. Blend continuously through
    // a thaw, keeping the original dry and rain mask at zero snow.
    if(uStorey==0. && uClimate.w>.5 && max(uYear.z,uSettled.y)>0.){
      float shoulder=texture2D(uSnow,vW.xz/uSize).g;
      if(shoulder>0.)cover=mix(cover,shoulder,smoothstep(0.,.24,max(uYear.z,uSettled.y)));
    }
  #endif
  a.rgb *= (.74 + .52 * big) * (1. + .17 * (a.a - .5));
  a.rgb = mix(a.rgb, marks.rgb, marks.a);
  // Snow lies in the low places first, so its edge follows the ground instead of a ruler.
  float lying = smoothstep(.37, .66, cover + (mid - .5) * .8 + (big - .5) * .4 + (texture2D(uDetail, vW.xz * .55).r - .5) * .55 - (a.a - .5) * .06) * smoothstep(.0, .12, cover);
  kSlope = s0; kRough = ROUGH[int(base)];
  if (base == 1.) kRough = mix(kRough, .18, smoothstep(.56, .70, mid * .6 + big * .4) * (1. - a.a * .5));   // black ice
  float verge=lying;
  if (uTerrain > .5) {
    // The same coverage mask softens grass and scree into the road shoulder.
    // Keep gravel normals, painted tracks and puddles at every time of day.
    // Reuse the grass detail tap for moss and scree.
    vec4 field = texture(uMat,vec3(uv*1.13 + vec2(big,mid)*.24, uTerrain<1.5 ? 11. : 5.));
    // Recover small leaves and broken mineral faces even across long
    // patches of a single biome. Rotate the second scale independently.
    vec4 litter=texture(uMat,vec3(mat2(.66,.75,-.75,.66)*uv*1.57+driftUV*.32,uTerrain<1.5?12.:14.));
    field=mix(field,litter,.37+.31*mid);
    float tuft = field.a;
    float patchMix = smoothstep(.36,.65,.38*big+.40*mid+.22*tuft);
    vec3 turf = uTerrain < 1.5
      ? mix(vec3(.095,.125,.052),vec3(.36,.27,.145),patchMix)
      : mix(vec3(.115,.124,.132),vec3(.33,.17,.082),patchMix);
    // Oxidised ballast, drifts of pine needles and the deep green of damp moss.
    vec3 soil = uTerrain < 1.5 ? mix(vec3(.035,.075,.022),vec3(.32,.18,.047),smoothstep(.41,.68,big*.66+mid*.34))
                               : mix(vec3(.065,.066,.057),vec3(.42,.165,.052),smoothstep(.39,.64,big*.53+mid*.47));
    turf *=  (.56+.80*tuft)*(.68+.65*a.a);
    turf = mix(turf, field.rgb * (uTerrain<1.5 ? vec3(.9,.92,.91) : vec3(1.54,1.24,1.01)), .61);
    turf = mix(turf,soil*(.24+1.42*tuft)*(.27+1.65*field.g),.68);
    turf=mix(turf,field.rgb*vec3(.98,1.02,.96),.28);
    a.rgb = mix(a.rgb,mix(turf,marks.rgb,marks.a),lying);
    float clump = smoothstep(.52,.7,mid*.45+tuft*.55);
    a.rgb *= 1. + lying*(.43*clump-.13);
    kSlope += lying * vec2(.14,-.19)*(tuft-.5);
    kRough = mix(kRough,.86,lying);
    lying = 0.;
  } else if (lying > .004) {
    vec4 b = stuff(uv * .9 + .3, 0., dx * .9, dy * .9, s1);
    b.rgb *= .86 + .22 * big; b.rgb = mix(b.rgb, marks.rgb, marks.a * step(.6, cover) * .85);
    a.rgb = mix(a.rgb, b.rgb, lying); kSlope = mix(s0, s1, lying); kRough = mix(kRough, ROUGH[0], lying);
  }
  // Pools and worn surfaces follow world space, across material repeats.
  float polish = smoothstep(.36,.72,big*.52+mid*.48);
  if(base==2.) {
    a.rgb *= mix(vec3(.75,.61,.51),vec3(1.32,1.14,.96),polish);
    kRough = mix(.78,.31,polish);
  } else if(base==3.) {
    // The hotel uses wool pile. Its floral weave runs continuously
    // under the gold borders and central medallion on the marks canvas.
    if(finishCode>=16.){
      float grain=texture2D(uDetail,vW.xz*.49).r;
      vec3 slab=finishCode==17.?vec3(.05,.105,.105):finishCode==18.?vec3(.13,.19,.22):vec3(.245,.224,.189);
      a.rgb=mix(slab*(.73+.25*big+.12*mid+.17*grain),marks.rgb,marks.a);
      kSlope=vec2(.045,-.037)*(grain-.5);kRough=finishCode==17.?.98:.59;
    } else if(finishCode==12. || finishCode==13.) {
      vec2 p=vW.xz;
      vec2 uvw=vec2(.84*p.x+.54*p.y,.84*p.y-.54*p.x);
      float braid=sin(uvw.x*6.1+1.1*sin(uvw.y*2.9))*sin(uvw.y*6.1+1.1*sin(uvw.x*2.9));
      float leaf=smoothstep(.67,.88,braid);
      float stem=1.-smoothstep(.035,.18,abs(braid-.54));
      vec3 wool=finishCode==12.?vec3(.275,.034,.054):vec3(.133,.023,.044);
      wool*=.65+mid*.41+big*.26+.05*braid;
      wool+=vec3(.127,.064,.019)*(.17*leaf+.09*stem);
      float yarn=texture2D(uDetail,vec2(p.x*.34,p.y*1.59)).r;
      a.rgb=mix(wool,marks.rgb,marks.a)*(.74+.46*yarn+.15*(a.a-.5));
      kSlope=vec2(.055,-.033)*(yarn-.5);
      kRough=.97;
    } else {
      vec3 stone=finishCode==14.?vec3(.9,1.04,1.09):finishCode==15.?vec3(.83,.96,1.):vec3(1.07,1.,.91);
      vec2 tile=floor(vW.xz*2.);
      float glaze=fract(dot(fract(tile*vec2(.11369,.13787)),vec2(7.19,13.71)));
      vec2 joint=abs(fract(vW.xz*2.)-.5);
      float enamel=1.-smoothstep(.43,.496,max(joint.x,joint.y));
      a.rgb*=mix(stone,vec3(1.),marks.a)*(.84+.22*polish+.11*glaze);
      a.rgb*=mix(.61,1.09,mix(enamel,1.,marks.a*.78));
      kRough=mix(.76,.23,enamel*(.56+.36*polish+.08*glaze));
    }
  } else if(base==4.) {
    a.rgb *= mix(vec3(.68,.78,.85),vec3(1.42,1.1,.86),polish);
    kRough = mix(.33,.66,polish);
  } else if(base==5. && cover<.01) {
    a.rgb *= mix(vec3(.53,.69,.81),vec3(1.48,1.26,.94),polish);
  }
  // Wind-carved snow and shallow thaw lines. World coordinates keep the
  // ridges anchored as the camera tracks the player and changes scale.
  float crust = max(lying, 1.-step(.5,base));
  float driftLine = sin(dot(vW.xz, vec2(2.3,7.6)) + big*19. + mid*9.);
  float bank = smoothstep(.32,.78,mid) * crust;
  a.rgb *= 1.+bank*driftLine*.12;
  // Raking blue shadows in wind-packed snow, warm grit at the melt line.
  a.rgb*=mix(vec3(1.),vec3(.80,.88,1.03),crust*(1.-polish));
  a.rgb*=mix(vec3(1.),vec3(.82,.75,.64),crust*4.*verge*(1.-verge));
  kSlope += vec2(.057,.094)*bank*driftLine;
  float rimIce = 4.*verge*(1.-verge);
  a.rgb *= 1.-.19*rimIce;
  if (base==1.) {
    // Damp asphalt darkens gently. Suppress reflections over the grass
    // that shares this base material along the outer metre of the road.
    float asphalt=(1.-smoothstep(.28,.79,cover))*(1.-verge);
    // Warp the cloud sample at a second scale so the same puddle does
    // not repeat down the road. Vary the depth from block to block.
    float runoff=texture2D(uCloud,vW.xz*vec2(.056,.041)+.29).r;
    float hollows=texture2D(uCloud,vW.zx*.13+vec2(big-.5,runoff-.5)*.22).r;
    float thaw = smoothstep(.47,.67,mid*.67 + big*.33 - a.a*.08)*(1.-crust)*asphalt;
    a.rgb *= mix(vec3(1.),vec3(.49,.62,.78),thaw);
    // Broken reflections at the waterline. Reuse the cloud field and
    // the asphalt normal instead of sampling a second environment.
    float filmEdge = thaw*(1.-thaw);
    a.rgb += vec3(.046,.068,.092)*filmEdge;
    kRough = mix(kRough,.12,thaw);
    kSlope *= 1.-.84*thaw;
    float exposed=(1.-max(lying,crust))*(1.-marks.a*.55)*asphalt;
    float bed=big*.33+hollows*.45+runoff*.10+texture2D(uDetail,vW.xz*.29).r*.12;
    // Low spots hold a mirror of the sky. Broken aggregate protrudes
    // through the thin edges, with a darker ring of saturated pavement.
    float rainFilm=uStorm.x*(1.-texture2D(uLamp,vW.xz/uSize).a);
    float basin=bed-.116*(a.a-.42)+rainFilm*.091;
    a.rgb*=1.-.24*rainFilm*asphalt;
    kRough=mix(kRough,.27,rainFilm*asphalt);
    kPool=smoothstep(.633,.704,basin)*exposed;
    float wet=smoothstep(.49,.665,bed)*exposed;
    a.rgb*=mix(vec3(1.),vec3(.32,.41,.44),wet);
    a.rgb*=1.-exposed*.14;
    kSlope*=1.-.95*kPool;
    kRough=mix(kRough,.17,kPool);
    a.rgb*=1.-.23*exp(-abs(basin-.64)*69.)*exposed;
    kSlope+=vec2(.009,.018)*kPool*sin(vW.x*7.+vW.z*24.+mid*13.+uTime*1.7);
    #ifdef GROUND
    bool frozenRink=uRegionID==5. && vW.x>45. && vW.x<76. && vW.z>90. && vW.z<107.;
    kRainRoad=frozenRink?0.:rainFilm*asphalt*smoothstep(.5,2.,uClimate.y)*(1.-uYear.z)*float(uStorey==0.);
    kWater=frozenRink?0.:uSettled.x*(1.-texture2D(uLamp,vW.xz/uSize).a)
      *smoothstep(.5,2.,uClimate.y)*(1.-uYear.z)*float(uStorey==0.);
    ${fillBasins}
    ${groundWeather}
    #endif
    // A bright meniscus just inside the lip of each puddle.
    a.rgb+=vec3(.014,.025,.029)*4.*kPool*(1.-kPool)*exposed;
  }
  #ifdef GROUND
  if((uRegionID==1.||uRegionID==2.) && uStorey==0. && (base==1.||base==5.)){
    // Weathering across entire parcels. The asphalt stays dry until it rains.
    float grain=texture2D(uDetail,vW.zx*.71+driftUV).r;
    vec3 stone=mix(vec3(.082,.089,.103),vec3(.186,.169,.152),.55*big+.25*mid+.2*grain);
    float road=step(.5,1.-abs(base-1.))*(1.-smoothstep(.25,.71,cover));
    vec3 vergeGrass=mix(vec3(.042,.070,.012),vec3(.235,.218,.069),smoothstep(.29,.76,.44*mid+.34*big+.22*grain));
    vec3 dry=mix(vergeGrass,stone*vec3(.9,.956,1.08),road)*(.58+.48*grain+.36*mid);
    // Aggregate and patched pavement. Preserve the colours of road stencils.
    float chips=smoothstep(.64,.87,grain)*.19;
    float patchWear=smoothstep(.28,.56,mid*.76+.24*grain);
    dry*=.84+patchWear*.19+road*chips;
    if(uRegionID==2.){
      vec2 pad=abs(fract(vW.xz/vec2(4.75,5.4))-.5);
      float seam=smoothstep(.486,.499,max(pad.x,pad.y));
      dry*=1.-.26*road*seam;
    }
    // Road paint includes a broad asphalt fill. Restore microtexture
    // to the fill without staining the white crossings or yellow lines.
    vec4 moss=texture(uMat,vec3(vW.zx*.349+driftUV*.31,12.));
    dry=mix(dry,mix(dry,moss.rgb*.79,.61),verge*(1.-road));
    dry=mix(dry,marks.rgb,marks.a);
    float bitumen=(1.-smoothstep(.08,.23,max(dry.r,dry.g)))*road;
    dry*=1.+bitumen*(.73*(grain-.5)+.42*(mid-.5)+.33*(a.a-.5));
    // Keep the road aggregate visible under painted lane markings. Sample
    // two different scales so the same repair does not repeat every four metres.
    vec4 mixGrain=texture(uMat,vec3(vW.xz*.174+vec2(mid,grain)*.06,1.));
    vec4 mixFine=texture(uMat,vec3(mat2(.71,.7,-.7,.71)*vW.zx*.251+vec2(big,mid)*.084,1.));
    float blendRoad=smoothstep(.29,.71,big*.51+mid*.49);
    float gravel=clamp((mix(mixGrain.a,mixFine.a,blendRoad)-.56)*1.76,-.4,.41);
    dry*=1.+road*gravel*(.72+.34*bitumen);
    dry*=mix(vec3(1.),vec3(.87,.9,.94),road);
    dry*=1.-road*.12*smoothstep(.32,.51,-gravel);
    // Scuffed aggregate visible through worn traffic paint.
    float paintWear=smoothstep(.21,.57,dot(dry,vec3(.29,.58,.13)))*road;
    dry*=1.-paintWear*(.05+.43*smoothstep(.08,.38,abs(gravel))+.12*grain);
    dry*=1.+bitumen*clamp(.95*(mixFine.r-mixGrain.r),-.23,.2);
    // Keep the same regional aggregate under a wet film. Retain the
    // verge's seasonal palette and the original pigment of road paint.
    a.rgb=mix(dry,a.rgb,uStorm.x*.67*(1.-road));
    kRough=mix(.87,kRough,uStorm.x);
    kPool*=uStorm.x;
    kSlope*=.49;
    kSlope+=vec2(mixGrain.a-mixFine.a,mixGrain.a-.5)*.21*road*(1.-kPool);
  }
  #endif
  #ifdef GROUND
  // Break up broad stretches of machine-laid road, particularly in the
  // quarry. Roll off the hot speckles at grazing angles on packed snow.
  if(base==1. && uRegionID>2. && uRegionID<8.){
    float tar=smoothstep(.32,.73,mid*.61+.39*big);
    kRough=mix(kRough,.73-.09*tar,(1.-uStorm.x)*.85);
    kSlope*=.69+.19*uStorm.x;
    kPool*=.22+.78*uStorm.x;
    if(uRegionID==6.)a.rgb*=mix(vec3(.77,.73,.7),vec3(1.18,.97,.82),tar);
  }
  if(uRegionID==8. && base==4.){
    float scale=texture2D(uDetail,vW.xz*vec2(.075,.48)).r;
    float streak=smoothstep(.51,.79,.47*mid+.53*scale);
    a.rgb=mix(a.rgb,a.rgb*vec3(.59,1.04,1.15),.76*streak);
    kRough=mix(kRough,.28,streak);
  }
  #endif
  // Tile glaze, scratched anti-slip plate, splintered timber and layered shale.
  // Scale the small highlights down at a distance to avoid crawling pixels.
  float fineView = 1.-smoothstep(.025,.12,length(dx)+length(dy));
  float scuff = texture2D(uDetail,vW.xz*.82).r;
  float fleck = smoothstep(.57,.77,scuff)*fineView;
  if(base==2. || base==3. || base==4.) {
    float seam=1.-smoothstep(.18,.58,a.a);
    a.rgb *= 1.14-.19*seam+.10*(scuff-.5);
    kSlope *= 1.24;
    kRough = clamp(kRough+.22*seam-.075*fleck,.2,.93);
    if(base==4.) a.rgb += fleck*vec3(.026,.024,.021)*polish;
  } else if(base==5. || (base==1. && crust<.4)) {
    float cut = smoothstep(.38,.65,big*.6+.4*scuff);
    a.rgb *= mix(vec3(.79,.84,.92),vec3(1.22,1.13,1.02),cut);
    a.rgb += vec3(.028,.023,.019)*fleck;
  }
  if(uTerrain<.5) {
    a.rgb *= mix(vec3(1.),vec3(.85,.92,1.04)+vec3(.19,.14,.055)*polish,crust);
    kRough -= .23*crust*fleck;
  }
  if(base==3. || base==2. || base==4.) {
    if(base==2.)a.rgb*=vec3(1.17,.91,.66);
    if(base==4.)a.rgb*=vec3(.77,.94,1.03);
    kPool=finishCode==12.||finishCode==13.?0.:.18*polish;
    if(base==4.) {
      float oil=smoothstep(.57,.77,mid*.58+big*.22+.2*scuff-.08*a.a);
      kRough=mix(kRough,.31,oil);
      a.rgb*=1.-.26*oil;
      kPool+=.16*oil;
    }
  }
  ${deckShader}
  ${groundFinish}
  #ifdef GROUND
  if(base==1. && uStorey==0.){
    // Absorption belongs after the detail passes that replace the
    // asphalt, but before snow. Leave sheltered and painted areas alone.
    float porous=(1.-smoothstep(.14,.42,max(marks.r,marks.g))*marks.a);
    a.rgb*=1.-porous*(.23*kRainRoad+.18*kWater);
  }
  #endif
  ${seasonGround}
  ${soakHollows}
  #if COUNTRY == 2
    vec2 p=vW.xz;
    ${waterMotion}
    float q=texture2D(uCloud,flow*vec2(.19,.83)).r;
    float r=texture2D(uCloud,flow.yx*vec2(.54,.095)).r;
    float chop=texture2D(uDetail,flow*vec2(.23,1.17)).r;
    // Anchor the damp, broken silt margin to the bed. Only a small wash moves.
    float depth=vFaceUV.x+.43*(mid-.5)+.25*(a.a-.5)+.09*energy*(q-.5);
    float water=smoothstep(.24,1.27,depth)*smoothstep(0.,.34,vFaceUV.x);
    float wave=sin(14.*flow.y+3.2*flow.x+9.*r+8.*q);
    float crest=smoothstep(.58,.78,.45*q+.19*chop+.23*r+.13*wave);
    vec3 deep=mix(vec3(.008,.037,.065),vec3(.026,.103,.126),big);
    vec3 shallows=mix(vec3(.052,.149,.134),a.rgb,.28);
    vec3 stream=mix(shallows,deep,smoothstep(.51,3.4,depth));
    if((uRegionID==1.||uRegionID==2.)){
      float edge=smoothstep(.1,2.9,vFaceUV.y);
      stream=mix(vec3(.037,.077,.038),vec3(.009,.047,.052),edge)*(.51+.7*mid+.34*r);
      if(uClimate.w<.5)a.rgb=mix(vec3(.042,.076,.013),vec3(.257,.251,.074),smoothstep(.25,.77,.66*big+.34*mid))*(.55+.96*mid);
    }
    if(uRegionID==2.)stream=mix(vec3(.008,.066,.078),vec3(.004,.033,.041),smoothstep(.1,3.1,vFaceUV.y))*(.6+.64*mid+.43*r);
    if(uRegionID==6.)stream=mix(vec3(.016,.26,.21),vec3(.003,.097,.106),smoothstep(.31,2.4,depth));
    if(uRegionID==3.){
      stream*=vec3(.59,.98,.94);
      vec2 eddy=(p-vec2(76.,31.1))*vec2(.74,.43);
      float spray=1.-smoothstep(.42,1.74,length(eddy));
      spray+=smoothstep(75.,81.,p.x)*(1.-smoothstep(98.,104.,p.x))*(1.-smoothstep(.15,3.7,abs(p.y-117.5)));
      float wake=texture2D(uDetail,flow*vec2(.27,.43)).r;
      stream+=vec3(.57,.71,.68)*spray*smoothstep(.17,.83,wake+.17*wave);
    }
    if(uRegionID==4.)stream=mix(vec3(.067,.146,.092),vec3(.004,.048,.063),smoothstep(.24,2.9,depth));
    if(uRegionID==8.)stream=vec3(.01,.19,.214)*(.37+.56*mid+.51*r);
    // Broad dark channels, silt at the edge, small cross-ripples.
    float crossWave=sin(dot(flow,vec2(-7.9,19.))+7.*chop+q*12.);
    float rippleStrength=energy*(.37+.63*smoothstep(.4,1.9,depth));
    stream*=mix(.94,.51+.46*q+.29*r+.083*wave+.14*chop+.061*crossWave,rippleStrength);
    if(uRegionID>0.){
      // Short glints along the wind face and reflected, broken bands of sky.
      float ribbon=sin(7.4*flow.y+1.7*flow.x+12.*chop+2.6*q);
      float light=smoothstep(.48,.82,.48*r+.23*wave+.16*crossWave+.17*ribbon);
      float deepLine=smoothstep(.21,2.2,depth);
      stream+=vec3(.032,.076,.104)*deepLine*(.52+.45*rippleStrength*ribbon)*q;
      float sparkle=light*deepLine*(.24+.76*smoothstep(.45,.73,big*.47+.53*chop));
      // Dark absorption through the troughs. Short bright facets appear
      // only at the intersection of two wave trains.
      vec2 wind=flow*vec2(.6,1.28)+vec2(q*.07,0.);
      float capillary=texture2D(uDetail,wind).r;
      float facet=smoothstep(.49,.78,capillary*.46+chop*.18+.36*r);
      stream*=vec3(.67,.79,.84)*(.96+.36*rippleStrength*(capillary-.5));
      stream+=vec3(.18,.235,.26)*rippleStrength*sparkle*(.32+.68*facet);
      stream+=vec3(.45,.54,.61)*rippleStrength*rippleStrength*facet*facet*smoothstep(.36,.8,light);
      // Deep pools reflect a cooler sky. In the shallows the ripples
      // refract two layers of light over the bottom.
      vec2 ca=p*vec2(3.6,4.9)+vec2(r,q)*4.7*energy;
      float lace=abs(sin(ca.x)+sin(ca.y));
      stream+=vec3(.029,.065,.046)*energy*(1.-smoothstep(.02,.29,lace))*(1.-deepLine);
      stream=mix(stream,stream*vec3(.74,1.08,1.19),deepLine*.65);
    }
    float froth=(1.-smoothstep(.03,.24,abs(depth-.77)))*smoothstep(.39,.63,q*.53+chop*.47);
    // Break up the bright waterline with patches of receding foam.
    float swash=1.-smoothstep(.03,.39,abs(depth-.93-.064*energy*crossWave));
    stream+=vec3(.11,.16,.15)*energy*energy*(crest*.18+froth*.36+swash*smoothstep(.43,.76,chop));
    stream*=1.-.37*(1.-smoothstep(.43,1.,depth))*(1.-swash*energy);

    kSlope=mix(kSlope,rippleStrength*vec2(.23*(r-.5)+.024*crossWave,.31*(q-.5)+.046*wave+.11*(chop-.5)),water);
    kRough=mix(kRough,.27+(.09+.18*q)*rippleStrength,water);
    kPool=water*(.22+.21*rippleStrength*(r-.5))*(uRegionID==1.||uRegionID==2.?.32:1.);
    ${waterShader}
    a.rgb=mix(a.rgb*mix(1.,.55,smoothstep(.0,.4,depth)),stream,water);
  #elif COUNTRY == 3
    // The uncut gallery roof falls into darkness beyond the lit rock face.
    a.rgb*=vec3(.25,.29,.35)*(.3+.7*(1.-smoothstep(.0,6.,vFaceUV.y)));
  #endif
  #if COUNTRY == 1 || COUNTRY == 2 || defined(GROUND)
    // Sample the same two scales of asphalt across the quayside seam.
    // Keep paint, water and building floors out of the transition.
    {
      float port=0.,pave=0.;
      #ifdef GROUND
        if(uRegionID==2.&&uStorey==0.&&base==1.){
          float edge=min(vW.x,uSize.x-vW.x);
          float quay=(1.-smoothstep(.9,4.6,edge+1.3*(mid-.5)))
            *smoothstep(12.,14.,vW.z)*(1.-smoothstep(99.,102.,vW.z));
          float yard=(1.-smoothstep(.9,4.6,uSize.y-vW.z+1.3*(big-.5)))
            *smoothstep(182.,186.,vW.x)*(1.-smoothstep(243.,246.,vW.x));
          pave=max(quay,yard);
          port=pave;
          pave*=1.-smoothstep(.13,.35,max(marks.r,marks.g))*marks.a;
        }
        // Feather the first metres of road into the same asphalt on
        // both sides. Keep the interior and the exit stencils intact.
        #ifdef ROAD_JOIN
          if(base==1.||base==5.||base==0.)pave=max(pave,vJoin*(1.-smoothstep(.2,.46,max(marks.r,marks.g))*marks.a));
        #endif
      #else
        pave=smoothstep(.03,.89,-vFaceUV.y+.35*(mid-.5))*step(vFaceUV.y,-.001);
        port=smoothstep(1.02,1.25,-vFaceUV.y);
      #endif
      if(pave>0.){
        vec2 pad=abs(fract(vW.xz/vec2(4.75,5.4))-.5);
        float joint=smoothstep(.486,.499,max(pad.x,pad.y));
        vec2 coarse=vW.xz*.155+driftUV*.24;
        vec2 fine=mat2(.81,-.59,.59,.81)*vW.xz*.293;
        vec4 grit=textureGrad(uMat,vec3(coarse,1.),dx*.62,dy*.62);
        vec4 fleck=textureGrad(uMat,vec3(fine,1.),dx*1.17,dy*1.17);
        vec3 stone=mix(vec3(.064,.07,.074),vec3(.096,.099,.11),port);
        stone*=clamp(.83+.32*mid+.79*(grit.a-.5)+.48*(fleck.a-.5),.46,1.58);
        stone*=1.-.29*joint*port;
        stone*=1.-.23*uClimate.x;
        // Worn chips catch light even where glare hides the larger cracks.
        float chipField=texture2D(uDetail,vW.xz*.83+driftUV*.19).r;
        stone*=.72+.56*chipField;
        float weight=pave*(1.-mix(.22,.46,port)*uYear.z);
        a.rgb=mix(a.rgb,stone,weight);
        kSlope=mix(kSlope,.21*vec2(grit.a-fleck.a,grit.a-.5),weight);
        kRough=mix(kRough,.78,weight);
        ${approachFinish}
      }
    }
  #endif
  ${rainImpacts}
  ${roomFloor}
  diffuseColor.rgb *= a.rgb;
}
#elif defined(ROOF) && !defined(GRIME)
{
  vec2 uv = vW.xz / 4., s0, s1; float big = texture2D(uCloud, vW.xz * .031).r, mid = texture2D(uCloud, vW.zx * .12).r;
  vec4 a = ROOF == 2 ? stuff((kColour.y > .5 ? vW.zx : vW.xz) / 2., 8., dFdx(vW.xz) / 2., dFdy(vW.xz) / 2., s0) : stuff(uv * 1.3, 5., dFdx(uv) * 1.3, dFdy(uv) * 1.3, s0);
  vec4 b = stuff(uv * .9 + .3, 0., dFdx(uv) * .9, dFdy(uv) * .9, s1);
  // Thin where it slid off the eaves and where the wind gets at it.
  float lying = smoothstep(.54, .74, mid * .62 + big * .35 + (texture2D(uDetail, vW.xz * .5).r - .5) * .4 + min(kColour.x, 1.2) * .14 - (a.a - .5) * .1);
  lying=uClimate.w>.5?uYear.z*(.73+.27*lying):0.;
  vec2 run = kColour.y > .5 ? vW.zx : vW.xz;
  // Weathered standing-seam metal and staggered slate with chipped edges.
  float grit=texture2D(uDetail,run*.4).r;
  float rust=smoothstep(.46,.69,big*.45+mid*.33+grit*.22);
  vec3 baseTint=diffuseColor.rgb;
  vec2 pitch;
  #if ROOF == 2
    vec2 course=run/vec2(.79,3.24);
    vec2 t=fract(course);
    float fold=smoothstep(.85,.96,t.x)-smoothstep(.96,1.,t.x);
    float shadow=1.-smoothstep(0.,.18,t.x);
    float lap=1.-smoothstep(.0,.045,t.y);
    vec3 coat=mix(vec3(.075,.16,.19),vec3(.28,.104,.044),rust);
    float ridge=sin(t.x*18.85);
    pitch=vec2(.08*ridge+.65*fold-.48*shadow,.25*lap);
    vec3 skin=coat*(.54+2.65*a.g)*(.94+.09*ridge+fold*.86-shadow*.63-lap*.45);
    kRough=.34+.41*rust;
  #else
    vec2 course=run/vec2(.72,.47);
    course.x+=.5*mod(floor(course.y),2.);
    vec2 t=fract(course);
    float id=fract(sin(dot(mod(floor(course),vec2(103.,127.)),vec2(12.13,5.67)))*417.39);
    float chip=.048*(grit-.5)+.021*(id-.5);
    float lap=t.y+chip;
    float gap=smoothstep(.0,.064,t.x+chip*.5)*smoothstep(.0,.09,lap);
    float edge=smoothstep(.84,.95,lap);
    float roll=sin(t.x*6.283);
    float moss=smoothstep(.57,.74,.38*big+.34*mid+.28*grit+.10*(1.-gap));
    vec3 slate=mix(vec3(.059,.113,.136),vec3(.159,.085,.052),smoothstep(1.24,1.75,baseTint.r));
    vec3 coat=mix(slate,vec3(.09,.107,.051),moss*.68);
    vec3 skin=coat*(.6+.71*id)*(.77+1.69*a.g)*(.31+.69*gap);
    skin*=.43+.54*smoothstep(.015,.29,lap)+.32*edge+.12*roll;
    pitch=vec2(.16*roll,.13-.68*edge);
    kRough=.52+.23*rust+.14*moss;
  #endif
  skin*=.38+.62*smoothstep(.015,.7,kColour.x);
  skin*=.68+.52*big+.18*grit;
  // Water running down roof courses, with fasteners in the standing seams.
  float runoff=texture2D(uDetail,run*vec2(.46,.039)).r;
  skin*=1.-.29*smoothstep(.55,.76,runoff*.68+grit*.32)*(1.-lying);
  #if ROOF == 2
    float screw=1.-smoothstep(.014,.036,length((fract(course+vec2(.55,.46))-.5)*vec2(.79,3.24)));
    skin=mix(skin,vec3(.24,.22,.175),screw);
  #endif
  diffuseColor.rgb=mix(baseTint*skin,b.rgb*(.53+.15*big),lying);
  if((uRegionID==1.||uRegionID==2.)){
    #if ROOF == 2
      // Metal follows the uninterrupted 79 cm sheets in blackpineRoofSteel.
      // The raised edges use their own geometry and get light from the scene.
      float panel=run.x/.79;
      float phase=fract(panel);
      float fade=1.-smoothstep(.14,.65,fwidth(panel));
      float roll=sin(phase*6.2831853);
      float film=texture2D(uDetail,run*vec2(.53,.046)+vec2(.025*mid,0.)).r;
      float lock=1.-smoothstep(.015,.14,min(phase,1.-phase));
      float stain=(runoff-.5)*(.21+.19*fade*lock);
      diffuseColor.rgb=baseTint*(.50+.56*big+.20*mid+.26*film+stain);
      pitch=vec2((.047*roll+.028*(film-.5))*fade,0.);
    #else
      vec2 dir=abs(kFace.x)>.15?vW.zx:vW.xz;
      vec2 cell=dir/vec2(.315,.32);
      cell.x+=.5*mod(floor(cell.y),2.);
      float f=fract(sin(dot(floor(cell),vec2(18.7,37.13)))*328.14);
      float height=sin(cell.x*6.283);
      float contrast=(1.-smoothstep(.12,.64,length(fwidth(dir))));
      float lip=1.-smoothstep(.025,.15,fract(cell.y));
      float film=texture2D(uDetail,dir*.29+vec2(mid*.15)).r;
      diffuseColor.rgb=baseTint*(.52+.36*big+.31*film+.18*mid)*(.96+contrast*(.18*height-.36*lip+.32*(f-.5)));
      pitch=vec2(.18*height,-.34*lip)*contrast;
      // Keep slate cleavage in register with the port's smaller courses.
      t=fract(cell);
      id=f;
    #endif
    // Oxidation spreads from the seam edges. Dry tiles darken underneath the overlap.
    float wash=smoothstep(.56,.83,.46*film+.36*mid+.18*big);
    #if ROOF == 2
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.079,.032),wash*.43);
    #else
      diffuseColor.rgb*=vec3(1.07,.99,.96)*(1.-.17*wash);
    #endif
    kRough=.74+.12*wash;
  }
  if(uPatina>.5){
    // Weather the roof across whole slopes. Preserve the existing tile
    // spacing and its cast ridge shadow under the new material.
    vec4 coverSheet=swatch(ROOF==2?32.:27.,run*vec2(.32,.29));
    vec4 patina=swatch(43.,run*.172+vec2(.19*mid,.16*big));
    float fade=smoothstep(.22,.72,.57*big+.43*grit);
    vec3 undertone=diffuseColor.rgb*(.34+.95*coverSheet.a+.31*patina.a);
    vec3 darkened=undertone*(.62+.44*fade)+coverSheet.rgb*.072;
    diffuseColor.rgb=mix(diffuseColor.rgb,darkened,.84*(1.-lying));
    kRough=mix(kRough,.57+.25*patina.a,.56);
  }
  vec2 sl=mix((kColour.y>.5?pitch.yx:pitch)+.22*s0,s1,lying);
  // Weather the high points of exposed ridges and the lips of shingles.
  vec4 roofGrain=texture(uMat,vec3(vW.xz*.245,8.));
  float chalk=clamp((roofGrain.g-.14)*1.4,-.18,.21)*(1.-lying);
  diffuseColor.rgb*=clamp(1.+chalk*.86,.69,1.28);
  kRough=clamp(mix(kRough,.91,lying)+chalk*.2-uStorm.x*.24*(1.-lying),.19,.99);
  if(uField>.5){
    vec4 roofTile=swatch(ROOF==2?12.:27.,run*.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,roofTile.rgb*baseTint,.41*(1.-lying));
    diffuseColor.rgb*=.58+.85*mix(roofTile.a,swatch(1.,run*.22).a*.71,lying);
    ${slateFinish}
  }
  if(uRegionID==1.){
    // Let the slope set the direction of water and tile laps on the hips.
    bool end=abs(kFace.x)>.15;
    vec2 roofUV=end?vW.zx:vW.xz;
    roofUV.y*=end?sign(kFace.x):sign(kFace.z);
    float weather=.72+.29*grit+.23*mid+.16*big;
    #if ROOF == 1
      vec2 tile=roofUV/vec2(.271,.378);
      float rand=fract(sin(dot(floor(tile),vec2(17.9,51.43)))*17912.1);
      float roll=cos(fract(tile.x)*6.283);
      float lap=1.-smoothstep(.018,.165,fract(tile.y));
      float aa=1.-smoothstep(.23,.81,max(fwidth(tile.x),fwidth(tile.y)));
      float joints=1.-smoothstep(.01,.098,fract(tile.x));
      vec3 clay=baseTint*weather*(.95+aa*(.27*roll-.47*lap-.25*joints+.37*(rand-.5)));
      diffuseColor.rgb=mix(clay,diffuseColor.rgb,.23+.75*lying);
      sl=end?vec2(-.24*lap,.32*sin(tile.x*6.283)):vec2(.32*sin(tile.x*6.283),-.24*lap);
      sl*=aa;
    #else
      diffuseColor.rgb=mix(diffuseColor.rgb,baseTint*weather,.58*(1.-lying));
    #endif
  }
  ${roofRunoff}
  kN=normalize(kFace-vec3(sl.x,0.,sl.y));
}
#elif defined(WALL)
{
  vec3 side = abs(kFace.x) > abs(kFace.z) ? vec3(0., 0., 1.) : vec3(1., 0., 0.);
  vec2 uv = vec2(dot(vW, side), 2. - vW.y) / 2., s0; if (kFace.y > .8) uv = vW.xz / 2.;
  vec4 a = stuff(uv, uLayer, dFdx(uv), dFdy(uv), s0);
  float big = texture2D(uCloud, vec2(dot(vW, side) * .09, vW.y * .05)).r;
  diffuseColor.rgb *= a.rgb * (.69 + .62 * big) * (.88 + .24 * a.a);
  if(uField>.5){
    vec4 cladding=swatch(uLayer==6.?6.:uLayer==7.?7.:uLayer==8.?12.:uLayer==9.?4.:9.,uv*.79);
    diffuseColor.rgb=mix(diffuseColor.rgb,cladding.rgb,.59)*(.61+.81*cladding.a);
  }
  if(uPatina>.5&&kFace.y<.8&&(uLayer==6.||uLayer==7.)){
    vec4 face=swatch(uLayer==7.?42.:43.,uv*vec2(1.4,.94));
    diffuseColor.rgb=mix(diffuseColor.rgb,face.rgb*(.54+.54*big),.69);
    s0+=vec2(.19,-.23)*(face.a-.43);
  }
  if (kFace.y > .8) {                                       // a lid, with what fell on it still there
    vec2 s1; vec4 b = stuff(vW.xz / 4., 0., dFdx(vW.xz) / 4., dFdy(vW.xz) / 4., s1);
    float lying = smoothstep(.46, .60, texture2D(uCloud, vW.xz * .11).r * .7 + texture2D(uDetail, vW.xz * .5).r * .4);
    lying=uClimate.w>.5?uYear.z*(.73+.27*lying):0.;
    diffuseColor.rgb = mix(diffuseColor.rgb, b.rgb, lying); s0 = mix(s0, s1, lying);
    kN = normalize(vec3(-s0.x, 1., -s0.y)); kRough = mix(ROUGH[int(uLayer)], .92, lying);
  } else {
    float run = texture2D(uCloud,vec2(uv.x*1.14,uv.y*.11)).r;
    float salt = texture2D(uDetail,uv*1.3).r;
    float foot = 1.-smoothstep(.05,.65,vW.y+salt*.19);
    float lip = smoothstep(1.49,1.87,vW.y);
    float water = smoothstep(.43,.74,.72*run+.28*salt);
    diffuseColor.rgb *= (1.21-.47*foot-.29*lip-.29*water);
    if(uLayer==6. || uLayer==9.) {
      float paint = (1.-smoothstep(.72,.79,vW.y+.1*salt))*(1.-.72*water);
      diffuseColor.rgb *= mix(vec3(1.),vec3(.45,.78,.81),paint);
    }
    if(uLayer==8.){
      vec4 zinc=texture(uMat,vec3(uv*.69,13.));
      diffuseColor.rgb*=clamp(.64+zinc.rgb*2.,vec3(.57),vec3(1.42));
      diffuseColor.rgb+=vec3(.056,.015,.002)*water;
    }
    if(uLayer==6.||uLayer==7.){
      float efflorescence=smoothstep(.54,.77,.4*salt+.6*run)*foot;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.212,.18),efflorescence*.35);
    }
    if(uLayer==7.){
      // Keep running bond visible under the broad stain layer. Filter the
      // joint at grazing angles and carry dampness along lower courses.
      vec2 brick=vec2(dot(vW,side),vW.y)/vec2(.48,.205);
      vec2 aa=clamp(fwidth(brick),vec2(.01),vec2(.44));
      brick.x+=.5*mod(floor(brick.y),2.);
      vec2 edge=abs(fract(brick)-.5);
      vec2 line=smoothstep(vec2(.47,.432)-aa*.45,vec2(.49,.464)+aa*.45,edge);
      float joint=max(line.x,line.y);
      float fired=fract(sin(dot(floor(brick),vec2(12.3,31.71)))*751.9);
      diffuseColor.rgb*=mix(vec3(.99,.88,.79),vec3(1.35,1.16,.99),fired);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.255,.204)*(.64+.5*big),joint*.49);
      s0+=vec2(.08,-.12)*joint;
    }
    ${wallFinish}
    kN = normalize(kFace - side * s0.x*1.2 + vec3(0., 1., 0.) * s0.y*1.2);
    kRough = clamp(ROUGH[int(uLayer)]-.15*water+.09*foot,.22,1.);
  }
}
#elif defined(GLINT) && defined(POWDER)
  ${powder}
#elif defined(GLINT)
{
  vec2 uv = vW.xz / 4. * .9 + .3, s0; vec4 a = stuff(uv, 0., dFdx(uv), dFdy(uv), s0);
  float top = smoothstep(.35, .8, kFace.y);
  diffuseColor.rgb *= mix(1., .80 + .34 * a.a, top); kSlope = s0 * top; kRough = .92;
}
#elif defined(BANK)
{
  // Carry the ground cover up the banks, exposing stone along steep faces.
  vec2 p=(vW.xz+vec2(.26,.39)*vW.y)*.29;
  vec4 grass=texture(uMat,vec3(p,11.)), rock=texture(uMat,vec3(p,5.));
  float cover=uTerrain>1.5 ? 0. : smoothstep(.51,.95,kFace.y+.4*(grass.a-.5));
  float outcrop=texture2D(uCloud,vW.xz*.48).r;
  cover*=smoothstep(.22,.62,outcrop);
  vec4 crust=mix(rock,grass,cover);
  diffuseColor.rgb=mix(diffuseColor.rgb,crust.rgb,.73)*(.49+1.05*crust.a)*(.76+.58*outcrop);
  kRough=.85;
}
#elif defined(GRIME)
{
  // Nothing here is new. Scuffs and dirt from whichever side you look at it.
  vec3 w = abs(kFace); vec2 uv = (w.y > max(w.x, w.z) ? vW.xz : w.x > w.z ? vW.zy : vW.xy) / 1.4;
  float h = texture(uMat, vec3(uv, 6.)).a, g = texture2D(uCloud, uv * .55).r, d = texture2D(uDetail, uv * 1.3).r;
  // Break up repeated grime on broad painted steel and long roof panels.
  vec2 twist=vec2(.788*uv.x+.616*uv.y,.788*uv.y-.616*uv.x);
  h=mix(h,texture(uMat,vec3(twist*.41+g*.05,6.)).a,.54);
  d=mix(d,texture2D(uDetail,twist*.29).r,.64);
  float wear = smoothstep(.62,.82,d*.65+h*.35);
  float foot = smoothstep(.0,.38,vW.y);
  // Rain streaks run down vertical painted panels. Keep lenses and
  // high-intensity lamp colours clear.
  float drip=texture2D(uDetail,vec2(uv.x*.59,uv.y*.075)).r;
  float runOff=(1.-w.y)*smoothstep(.53,.75,.73*drip+.27*g);
  diffuseColor.rgb*=1.-.29*runOff;
  diffuseColor.rgb *= (.47+.48*g+.58*d)*(.78+.41*h)*(.72+.37*foot);
  diffuseColor.rgb += vec3(.035,.032,.026)*wear;
  // Face space bevels on props, sampled using the on-screen pixel footprint.
  // Tagged UV islands reuse the district batch for glass, car paint and boards.
  float finish=floor((vFaceUV.x+.25)*.25);
  vec2 faceCoord=vFaceUV-vec2(4.*finish,0.);
  if(finish==43.&&faceCoord.x>1.5)faceCoord.x-=2.;
  vec2 border=min(faceCoord,1.-faceCoord);
  vec2 footprint=max(fwidth(faceCoord),vec2(.0001));
  vec2 dist=border/footprint;
  float span=1.-smoothstep(.12,.4,max(footprint.x,footprint.y));
  kLip=(1.-smoothstep(.0,1.4,min(dist.x,dist.y)))*span*step(.0002,min(footprint.x,footprint.y));
  float oxidation=smoothstep(.535,.7,.41*g+.32*d+.27*h);
  float chip=kLip*smoothstep(.36,.61,d);
  float patina=smoothstep(.34,.7,.58*g+.42*d);
  diffuseColor.rgb*=.63+.62*patina;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.062,.022),.38*oxidation);
  diffuseColor.rgb+=vec3(.078,.071,.057)*chip;
  kGlaze=float(finish==1.);
  kCoat=float(finish==2.);
  float hardwood=float(finish==3.);
  // Use the existing material array. Anisotropic timber fibres follow
  // the planks. Brushed steel breaks up broad roofs and containers.
  vec2 grainUV=uv*.43;
  if(hardwood>.5){
    vec2 board=vW.xz;
    if(vW.z<123.01&&vW.z>=120.)board=vW.zx;
    grainUV=vec2(board.x*.163,board.y*.195);
  }
  vec4 pores=texture(uMat,vec3(grainUV,hardwood>.5?2.:6.));
  float streak=clamp((pores.a-.745)*1.84,-.32,.38);
  // 4 canvas, 5 plated hardware, 6 timber fittings, 7 rubber.
  float fabric=float(finish==4.), oak=float(finish==6.), tyre=float(finish==7.);
  kTrim=float(finish==5.);
  float unpainted=(1.-kGlaze)*(1.-kCoat);
  diffuseColor.rgb*=1.+unpainted*(.56*streak+.27*(d-.5));
  if(hardwood>.5)diffuseColor.rgb=mix(diffuseColor.rgb,pores.rgb,.48)*vec3(.83,.94,1.07);
  if(kGlaze>.5)diffuseColor.rgb=vColor.rgb*.29;
  if(kCoat>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb,.57)*(.77+.23*foot);
  kSlope=vec2(h-.5,d-.5)*.18;
  kRough=clamp(.4+.43*g+.22*oxidation-.19*kLip+.17*streak,.2,.94);
  kRough=mix(kRough,.28+.12*d,kCoat);
  kRough=mix(kRough,.125,kGlaze);
  // The clear coat rolls over a narrow bevel. Unit face UVs let
  // small details fade out before they turn into single-pixel flashes.
  float clear=max(kCoat,kGlaze);
  vec4 sheet=texture(uMat,vec3(twist*.51,13.));
  float scuff=clamp((sheet.r-sheet.b)*2.+.12,0.,1.);
  float chipMask=smoothstep(.48,.78,.46*sheet.a+.36*d+.18*drip);
  float edgeFade=clamp(1.-fabric-tyre-kGlaze-oak-hardwood,0.,1.);
  diffuseColor.rgb*=1.+edgeFade*clamp((sheet.g-.2)*1.12,-.21,.21);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.077,.023),edgeFade*scuff*(.17+.52*kLip));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.28,.265),kLip*chipMask*edgeFade*.58);
  float thread=uField>.5?0.:sin(uv.x*173.+uv.y*94.)*(1.-smoothstep(.006,.033,fwidth(uv.x)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(.69+.48*g+.17*thread+.20*d),fabric);
  diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(.70+.42*d+.13*g),tyre);
  diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(.73+.51*sheet.g+.21*d),kTrim);
  if(finish==8.||finish==9.){
    bool ice=finish==9.;
    vec4 mineral=texture(uMat,vec3(uv*.69,ice?0.:14.));
    diffuseColor.rgb=mix(vColor.rgb,mineral.rgb,ice?.84:.67)*(.67+.66*h);
    kRough=ice?.86:.91;
    kSlope+=vec2(.42,-.21)*(mineral.a-.5);
  }
  if(oak>.5){
    vec4 timber=texture(uMat,vec3(uv*vec2(.41,.95),2.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*(.41+timber.rgb*2.2+timber.a*.52),.78);
  }
  kRough=mix(kRough,.90-.12*d,fabric+tyre);
  kRough=mix(kRough,.22+.17*sheet.a,kTrim);
  kRough=mix(kRough,.67+.12*pores.a,oak);
  if(uField>.5){
    float cell=hardwood+oak>.5?4.:fabric>.5?15.:tyre>.5?20.:finish==8.?9.:finish==9.?1.:finish>=42.?22.:finish>=10.?finish-10.:5.;
    if(kGlaze>.5)cell=21.;
    if(kTrim>.5)cell=17.;
    if(kCoat>.5)cell=22.;
    vec2 coord=uv*.69;
    if(kGlaze>.5)coord=vec2(faceCoord.x,1.-faceCoord.y);
    if(cell==19.)coord=faceCoord;
    if(hardwood>.5)coord=(vW.z<123.&&vW.z>=120.?vW.zx:vW.xz)*vec2(.32,.35);
    ${hardwareUV}
    vec4 pat=swatch(cell,coord);
    float rust=smoothstep(.04,.24,pat.r-pat.g)*float(cell==5.);
    vec3 original=diffuseColor.rgb;
    vec3 worn=original*clamp(.20+pat.a*1.92,.28,1.69);
    worn=mix(worn,pat.rgb,.74*rust);
    if(hardwood+oak>.5)worn=mix(worn,pat.rgb,.73);
    if(finish>=10.)worn=mix(worn,pat.rgb,cell==19.?.97:cell==23.?.58:cell==22.?.14:.32);
    ${fieldWear}
    if(kCoat>.5)worn=vColor.rgb*(.25+pat.a*.97)+rust*vec3(.1,.036,.003);
    if(kGlaze>.5)original=mix(original,pat.rgb*.72,.74);
    if(tyre>.5)worn+=pat.rgb*.12;
    diffuseColor.rgb=mix(original,worn,(1.-kGlaze)*(.91-.36*kTrim-.41*kCoat));
    kRough=clamp(kRough+(pat.a-.44)*.27*(1.-clear),.09,.97);
    ${hardwareFinish}
    ${exposedMaterials}
  }
  // Vehicle panels have their own coating. The general oxide and chip
  // layers would turn the dark glazing and red optics into pale grey steel.
  if(finish>=42.){
    bool body=finish==42., pane=finish==43.;
    kLip*=.12;
    kRough=body?.33:pane?.19:finish==44.?.88:.27;
    kSlope=vec2(d-.5,h-.5)*.031;
    diffuseColor.rgb=vColor.rgb*(.91+.18*g+.14*d);
    if(body)diffuseColor.rgb*=1.14-.41*(1.-foot)-.18*runOff;
    if(pane)diffuseColor.rgb*=.41;
  }
  ${propStudy}
  ${storageFinish}
  kSlope*=1.-.88*clear;
  kSlope+=clear*(faceCoord-.5)*(.085+.34*kLip)*span;
  // Dust is caught at the edges of the windscreen and lower sills.
  diffuseColor.rgb+=vec3(.065,.051,.029)*(kGlaze*kLip+kCoat*(1.-foot))*(.52+d);
  #ifdef ROOF
    #if ROOF == 6
      diffuseColor.rgb*=1.+.45*streak;
      kRough=clamp(.47+.24*streak+.23*oxidation,.22,.9);
      if(finish==60.){
        // The vertex colour supplies the concrete tint. Polish follows
        // the span, aggregate runs across joints, salt gathers at curbs.
        float curb=1.-smoothstep(.01,.17,border.y+.04*(d-.5));
        float course=faceCoord.y+.011*sin(.39*vW.x+vW.z*.27);
        float tracks=1.-smoothstep(.018,.084,abs(abs(course-.5)-.16));
        float wash=.5+.5*sin(.37*vW.x+.91*vW.z+1.6*g+.63*h);
        float joint=(1.-smoothstep(.0,.048,border.x))*span;
        float grit=.33*(d-.5)+.21*(h-.5)+.12*(g-.5);
        diffuseColor.rgb=vec3(.9+grit+.13*wash-.14*tracks-.23*joint);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.43,.32),curb*(.24+.38*wash));
        kLip=0.;
        kSlope=vec2(h-.5,d-.5)*(.16-.07*tracks);
        kRough=clamp(.86-.18*tracks+.09*grit-.12*uStorm.x,.45,.93);
      }
    #endif
  #endif
}
#elif defined(PICKUP)
  kRough=roughness;
  #ifndef USE_MAP
    kRough=mix(kRough,vFaceUV.x,step(.01,vFaceUV.x));
    if(uField>.5){
      float id= vFaceUV.x>.89?29.:vFaceUV.x>.8?20.:vFaceUV.x>.6?26.:vFaceUV.x>.09&&vFaceUV.x<.14?21.:17.;
      vec4 micro=swatch(id,vW.xz*1.61);
      diffuseColor.rgb*=clamp(.52+1.17*micro.a,.49,1.48);
    }
  #else
    if(uField>.5){
      vec4 grain=swatch(roughness>.85?15.:17.,vFaceUV);
      diffuseColor.rgb*=.66+.83*grain.a;
    }
  #endif
#elif defined(RIM)
{ // Weave and creases, fixed to the wearer and not to the world.
  float cloth = 1. - smoothstep(.2, .8, vKind), hard = smoothstep(.5, 1., vKind) * (1. - smoothstep(1.2, 1.8, vKind));
  vec2 a = vec2(vP.x + vP.z * .6, vP.y) , q = vec2(vP.z - vP.x * .5, vP.y);
  float fold = texture2D(uCloud, vec2(a.x * 1.1, a.y * 2.3)).r + texture2D(uCloud, vec2(q.x * 1.7 + .3, q.y * 1.1)).r, dirt = texture2D(uDetail, q * 2.1).r;
  kN = normalize(kFace + cloth * .55 * (texture2D(uCloud, vec2(a.x * 2.1 + .02, a.y * 3.9)).r - texture2D(uCloud, vec2(a.x * 2.1 - .02, a.y * 3.9)).r) * vec3(3., 1.5, -2.));
  diffuseColor.rgb=fieldPrint(diffuseColor.rgb,vP,cloth,-vFaceUV.y);
  if(uField>.5){
    vec4 weave=swatch(vP.y<.18?14.:15.,a*1.67);
    diffuseColor.rgb*=1.+cloth*clamp((weave.a-.41)*1.69,-.58,.81);
  }
  float twill = sin(96.*a.y+35.*q.x);
  float nearThread = 1. - smoothstep(.011,.034,fwidth(a.y));
  float panelDye=smoothstep(.38,.5,dirt*.48+fold*.26)-smoothstep(.54,.64,dirt*.53+fold*.23);
  diffuseColor.rgb *= 1. + cloth*(nearThread*twill*.115+.28*(panelDye-.42));
  diffuseColor.rgb += hard*smoothstep(.59,.76,dirt)*vec3(.071,.075,.083);
  diffuseColor.rgb *= .88+.20*smoothstep(.04,.6,vP.y)+.11*max(0.,kFace.y);
  diffuseColor.rgb *= 1. + cloth * ((fold - 1.) * .56 + (dirt - .5) * .24) - hard * (dirt - .3) * .25;
  diffuseColor.rgb *= 1. - .3 * cloth * (1. - smoothstep(.05, .55, vP.y)) * dirt * 1.6;       // mud to the knee
  // Wear is anchored in bind space. No crawling on a running actor.
  float knees=1.-smoothstep(.04,.17,abs(vP.y-.47));
  float seamDust=cloth*knees*smoothstep(.43,.66,dirt);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.102,.068),.28*seamDust);
  diffuseColor.rgb*=1.+hard*(.14*max(0.,kFace.y)-.19*(1.-smoothstep(.06,.35,vP.y)));
  kRough = mix(mix(.88, .34, hard), .6, step(1.5, vKind)); if (vKind > 2.5) kRough = .1;
  ${garmentFold}
}
#endif
#if !defined(WALL) && !defined(RIM) && !(defined(ROOF) && !defined(GRIME))
kN = normalize(kFace - vec3(kSlope.x, 0., kSlope.y) * max(kFace.y, 0.));
#endif
`;
const LIGHT = /* glsl */`
{
  #ifdef SWAY
  // Wrap warm transmitted light around the outer needles and leaf tips.
  float tips=smoothstep(.3,3.5,vW.y);
  float leafShade=texture2D(uDetail,vW.xz*.73+vW.y*.19).r;
  float backlit=max(0.,dot(-kFace,normalize(vec3(-.5,.82,.23))));
  vec3 leafHue=mix(vec3(.73,.91,1.02),vec3(1.12,1.035,.82),leafShade);
  if(uField>.5){
    vec4 spray=swatch(11.,vW.xz*.83+vW.y*.23);
    outgoingLight*=.59+1.43*spray.a;
    #ifdef PINE
      // Keep the crown cool in shade and pick out new growth along
      // backlit sprays. The existing mipmapped atlas supplies the clumps.
      float growth=smoothstep(.29,.67,spray.a*.67+leafShade*.33);
      float rim=growth*(.32+.36*tips+.32*backlit);
      outgoingLight*=mix(vec3(.77,.91,1.03),vec3(1.28,1.20,.94),rim);
      outgoingLight+=diffuseColor.rgb*rim*backlit*vec3(.28,.26,.12)*(1.-uNight);
    #endif
  }
  outgoingLight*=leafHue*(.46+.64*leafShade+.24*tips);
  outgoingLight+=diffuseColor.rgb*(.04+.27*tips+.18*backlit)*vec3(1.12,1.09,.58)*(1.-.91*uNight);
  ${trunkFinish}
  #endif
  #ifdef ROOF
  #if ROOF == 4
    vec2 faceUV=vec2(dot(vW.xz,abs(kFace.zx)),vW.y);
    if(uRegionID==1.){
      vec2 wallUV=faceUV/vec2(.43,.174);
      wallUV.x+=.5*mod(floor(wallUV.y),2.);
      vec2 joints=abs(fract(wallUV)-.5);
      float grout=smoothstep(.416,.49,max(joints.x,joints.y));
      float shade=fract(sin(dot(floor(wallUV),vec2(33.62,7.3)))*13261.);
      float rain=texture2D(uDetail,faceUV*vec2(.33,.044)).r;
      vec3 value=vColor.rgb*(.61+.38*shade+.28*rain);
      diffuseColor.rgb=mix(value,vec3(.32,.268,.201),grout*.41);
      outgoingLight=diffuseColor.rgb*(.19+.37*max(0.,kFace.y))*(1.-.91*uNight)+outgoingLight*.55;
    }
    float age=texture2D(uDetail,faceUV*.23).r;
    float soot=texture2D(uCloud,faceUV*vec2(.21,.057)).g;
    vec2 course=faceUV/vec2(.51,.216);
    course.x+=.5*mod(floor(course.y),2.);
    vec2 joint=abs(fract(course)-.5);
    float grout=smoothstep(.426,.49,max(joint.x,joint.y));
    float variation=fract(sin(dot(floor(course),vec2(13.12,48.73)))*473.45);
    if(uRegionID==4.||uRegionID==5.){
      grout=1.-smoothstep(.01,.074,fract(vW.y*4.));
      variation=texture2D(uDetail,faceUV*vec2(.02,.89)).r;
      outgoingLight*=.97-.57*grout;grout=0.;
    }
    outgoingLight*=.55+.27*variation+.48*age+.29*soot;
    outgoingLight=mix(outgoingLight,outgoingLight*.7+vec3(.062,.047,.035),grout*.57);
    outgoingLight*=.64+.36*smoothstep(.0,.75,vW.y);
  #endif
  #endif
  // Lamps are read a hand's width out from a wall, so each face has the light of its own side.
  vec2 at_ = vW.xz + kFace.xz * .32, muv = at_ / uSize;
  vec4 lamp = texture2D(uLamp, muv)*lampReach(at_);
  #ifdef GROUND
  if(uHasPool>.5 && uStorm.w>0.){
    float cone=texture2D(uPool,vW.xz/uSize).r*uStorm.w*(1.-lamp.a);
    lamp.rgb+=vec3(.68,.49,.264)*cone;
  }
  #endif
  vec2 seen = sight(vW.xz);
  #ifdef ROOF
  lamp = vec4(0.); seen = vec2(0., 1.);
  #endif
  #ifdef FOGGED
  lamp.rgb *= seen.g;                                       // a light behind a wall is not news you have
  #endif
  float sky = step(.001, uHaze.w - .5), open = (1. - lamp.a) * sky;   // 1 under the sky, 0 under a roof
  ${skyReturn}
  ${cloudShade}
  // Water collecting on exposed faces darkens porous surfaces.
  float filmWet=open*uStorm.x*(.27+.73*max(0.,kN.y));
  #if defined(GRIME) || defined(WALL) || defined(RIM) || defined(BANK)
    outgoingLight*=1.-.26*filmWet*kRough;
    kRough=mix(kRough,min(.22,kRough),filmWet*.8);
  #endif
  // Which way the lamp is: uphill, in light.
  vec3 k3 = vec3(.3, .5, .2); float q = .38;
  vec2 up2 = vec2(dot(texture2D(uLamp, muv + vec2(q, 0.) / uSize).rgb - texture2D(uLamp, muv - vec2(q, 0.) / uSize).rgb, k3), dot(texture2D(uLamp, muv + vec2(0., q) / uSize).rgb - texture2D(uLamp, muv - vec2(0., q) / uSize).rgb, k3));
  float bright = dot(lamp.rgb, k3), lean = min(1., length(up2) * 2.4 / (bright + .03));
  vec3 toLamp = normalize(vec3(up2.x * lean, .62*(length(up2)+1e-4), up2.y * lean)), eye = normalize(cameraPosition - vW);
  float face = .30 + .98 * max(dot(kN, toLamp), 0.);
  lamp.rgb /= 1. + .85 * max(lamp.r, max(lamp.g, lamp.b));
  // Daylight overwhelms exterior work lamps. Keep lamps visible under
  // roofs and at night, and keep the bus fire bright in direct sun.
  float emberBay=float(uRegionID==1.)*(1.-smoothstep(.82,2.08,distance(vW.xz,vec2(39.96,79.))));
  // The street photocells follow this region's current solar altitude.
  // Interiors, tunnels, stairs and the burning bus keep their own light.
  lamp.rgb*=mix(1.,uStorm.w,open*(1.-emberBay));
  // Only the burning vehicle has an irregular flame.
  vec3 fire = lamp.rgb * max(lamp.r, max(lamp.g, lamp.b)) * (6.8 + .5 * emberBay * sin(uTime * 7.3 + floor(vW.x * .14) * 2.1) * sin(uTime * 4.1 + floor(vW.z * .14) * 1.7)) + lamp.rgb * .55, extra = fire * face;
  float shiny = 1. - kRough, tight = mix(6., 130., shiny * shiny);
  vec3 gleam = fire * pow(max(dot(kN, normalize(toLamp + eye)), 0.), tight) * shiny * shiny * 1.9;
  // Soft indirect return on the opposing wall. Use only the visible,
  // circuit-controlled light field, never a neighbour across a wall.
  float wallReturn=(1.-abs(kN.y))*(1.-max(dot(kN,toLamp),0.));
  extra+=lamp.rgb*vec3(.225,.194,.16)*lamp.a*wallReturn;
  float mine = seen.r;
  float beamLight=0.;
  vec3 md = vec3(uMe.x, vW.y + .9, uMe.y) - vW;
  if (uBeam.w > 0. && mine > .001) {
    vec3 td = vec3(uTorch.x, vW.y + .9, uTorch.y) - vW;
    vec2 delta = -td.xz;
    float along = dot(delta,uBeam.xy);
    float cosine = along*inversesqrt(max(.01,dot(delta,delta)));
    float cone = smoothstep(uBeam.z,1.,cosine);
    float beam = cone * mine*mine * smoothstep(.2,1.,along/max(.3,(uTorch.z-vW.y)*1.8)) * exp(-dot(delta,delta)/uBeam.w);
    beamLight=beam;
    // A narrow hot centre over a broader pool of reflected light.
    beam*=1.+uNight*(.65+1.58*cone*cone);
    vec3 tint = uBeam.z < .9 ? vec3(1.16,1.02,.8) : vec3(1.27,1.47,1.65);
    extra += tint * beam * (.32+.89*max(dot(kN,normalize(td)),0.));
  }
  float mineLit = uMe.z * mine * mine * exp(-dot(md.xz, md.xz) / uMe.w);
  extra += vec3(1.0, .93, .8) * mineLit * (.35 + .8 * max(dot(kN, normalize(md)), 0.));
  for (int i = 0; i < ${FLASHES}; i++) {
    vec3 fd = vec3(uFlash[i].x, vW.y + .8, uFlash[i].y) - vW;
    extra += vec3(1.0, .70, .36) * uFlash[i].z * 2.6 * exp(-dot(fd.xz, fd.xz) / 14.0) * (.3 + max(dot(kN, normalize(fd)), 0.));
  }
  #ifdef WINDOW_GLASS
    // Sample the occupied side of a pane. The existing visibility and
    // transparency passes remain in force, even during a power outage.
    vec2 inward=abs(kFace.xz)*.88/uSize;
    vec4 aRoom=texture2D(uLamp,muv-inward),bRoom=texture2D(uLamp,muv+inward);
    vec3 roomLight=max(aRoom.rgb*aRoom.a,bRoom.rgb*bRoom.a)*seen.g;
    ${windowFinish}
    outgoingLight+=roomLight*(.38+1.96*uNight);
  #endif
  // Let unlit distance fall away before adding fire, lamps and muzzle flashes.
  float darkReach = smoothstep(3.3,16.,length(md.xz))*uNight;
  outgoingLight *= 1.-mix(.58,.28,open)*darkReach;
  ${roomSun}
  ${colourReturn}
  // Self-shadowed buildings stay dark. Blue skylight lifts exposed edges.
  outgoingLight += diffuseColor.rgb * open * (.3+.7*max(0.,kN.y))
    * (vec3(.037,.070,.122)*uNight + vec3(.71,.84,1.)*uStorm.z*2.3);
  #ifdef ROOF
    outgoingLight+=open*uStorm.x*.027*vec3(.65,.82,1.)*max(0.,kN.y);
  #endif
  #ifdef ROOF
  #if ROOF == 5
    // Roof glazing only reflects the room's static light field, never
    // actors or loot. Sample past the reveal, even on a two-sided face.
    vec2 side=abs(kFace.xz)*1.04/uSize;
    vec4 frontPane=texture2D(uLamp,vW.xz/uSize+side);
    vec4 backPane=texture2D(uLamp,vW.xz/uSize-side);
    vec3 room=max(frontPane.rgb*frontPane.a,backPane.rgb*backPane.a);
    float drape=texture2D(uDetail,vec2((vW.x+vW.z)*.56,vW.y*.024)).r;
    float cut=step(1.5,vColor.r);
    vec3 reflection=vec3(.065,.123,.16)*(.45+.73*drape)*(1.-.69*uNight);
    float power=smoothstep(.032,.37,max(room.r,room.b));
    vec3 tint=mix(room,vec3(1.,.41,.11)*power,cut);
    outgoingLight=reflection+tint*(.16+1.52*uStorm.w)*(.36+.97*drape)*smoothstep(.7,.95,length(kFace.xz));
  #endif
  #endif
  #ifdef ROOF
  #if ROOF == 6
    // Warm task lighting along the turbine crane and catwalks.
    if(uRegionID==8.)outgoingLight+=diffuseColor.rgb*(.20+.33*smoothstep(2.,6.,vW.y))*vec3(1.,.82,.47);
  #endif
  #endif
  // Cold skylight on polished edges. Use existing material and lamp
  // samples; keep the visibility mask and the underground lighting intact.
  float grazing = 1. - clamp(dot(kN,eye),0.,1.);
  vec3 bounce = vec3(.13,.19,.27) * (1.-.74*uNight) * open * shiny * shiny;
  // Wet asphalt and filled hollows share one sky reflection budget.
  // Keep the original environment on ice, roofs, walls and river water.
  float wetRoad=smoothstep(.0,.27,kRainRoad);
  float poolRay=smoothstep(.0,.04,kWater);
  float oldSky=(1.-wetRoad)*(1.-poolRay);
  outgoingLight += diffuseColor.rgb * extra + gleam + bounce * (.13 + grazing*grazing)*oldSky;

  // Directional environment response without rendering a second camera.
  // This projects the shared weather field only. It cannot reflect unseen actors.
  #if defined(GRIME) || defined(WALL) || defined(ROOF) || defined(GROUND) || COUNTRY == 2
  {
    vec3 reflectedRay=reflect(-eye,kN);
    float cloudBand=cloudImage(reflectedRay);
    float skyView=smoothstep(-.14,.26,reflectedRay.y+.19*(cloudBand-.5));
    float skyLum=(.31+.69*skyView)*(.42+.78*cloudBand);
    vec3 env=mix(vec3(.14,.22,.32),vec3(.34,.39,.43),uSky.x)*skyLum*open*(1.-.95*uNight);
    ${bankReflection}
    float fresnel=.042+.958*pow(grazing,5.);
    #ifdef ROOF
    #if ROOF == 5
    // A pane carries the softer sky above a broken tree line. Keep the
    // reflection independent of the room lamp, including during outages.
    float glassHorizon=smoothstep(-.16,.04,reflectedRay.y+.38*(cloudBand-.55));
    float paneEdge=smoothstep(.65,.97,length(kFace.xz));
    outgoingLight+=paneEdge*mix(vec3(.04,.076,.079),vec3(.21,.31,.39),glassHorizon)
       *(.25+.75*cloudBand)*(.29+fresnel)*(1.-.92*uNight);
    #endif
    #endif
    float sheen=shiny*shiny;
    float roadFilm=wetRoad*(1.-poolRay)*(.02+.98*pow(grazing,5.));
    outgoingLight+=env*sheen*((.11+fresnel+.56*filmWet)*oldSky+roadFilm);
    #ifdef GRIME
      float horizon=1.-smoothstep(.018,.11,abs(reflectedRay.y+.15*(cloudBand-.5)));
      outgoingLight+=env*(kGlaze*(.07+.29*horizon)+kCoat*(.026+.18*horizon));
      // Reflected weather follows the curvature of each shell.
      float enamelID=floor((vFaceUV.x+.25)*.25);
      if(enamelID>=42.){
        float band=smoothstep(.36,.61,cloudBand+.21*reflectedRay.y);
        if(enamelID==42.)outgoingLight=outgoingLight*.72+diffuseColor.rgb*open*(1.-uNight)*.39
          +env*(.018+.44*horizon+.31*fresnel+.15*band);
        if(enamelID==43.)outgoingLight=outgoingLight*.19+env*vec3(.45,.73,.95)*(.024+.32*band+.36*horizon+.19*fresnel);
        if(enamelID==44.)outgoingLight*=.53;
        if(enamelID==45.)outgoingLight=outgoingLight*.67+vColor.rgb*(.16+.27*open);
      }
      ${reflectedSky}
      // Sky and dark treeline split across curved glass and enamel.
      // These are weather samples only. Nothing behind cover is read.
      float woods=texture2D(uCloud,vec2(dot(reflectedRay.xz,vec2(2.7,3.1))+.063*vW.x,.17*vW.z)).r;
      float skyline=smoothstep(.025,.14,reflectedRay.y-.25*woods);
      float stripe=smoothstep(.58,.79,.57*cloudBand+.43*woods);
      vec3 image=env*(.16+.95*skyline+stripe*.73);
      // Windscreen only. The tinted header and dark ceramic border
      // frame a brighter strip of sky that moves with the curved pane.
      if(enamelID==43.&&vFaceUV.x>173.5){
        vec2 paneUV=vFaceUV-vec2(174.,0.);
        float edge=min(min(paneUV.x,1.-paneUV.x),min(paneUV.y,1.-paneUV.y));
        float tint=smoothstep(.06,.32,paneUV.x);
        float breakLine=reflectedRay.y+.25*(cloudBand-.5)-.17*woods;
        float glint=1.-smoothstep(.016,.14+.13*uSky.x,abs(breakLine));
        outgoingLight=(outgoingLight+image*(.12+.28*glint)+env*.34*glint)
          *mix(vec3(.34,.51,.55),vec3(1.),tint)*(.38+.62*smoothstep(.008,.065,edge));
      }
      outgoingLight+=image*(kGlaze*(.065+.81*fresnel)+kCoat*(.034+.32*fresnel)+kTrim*.33);
      outgoingLight+=fire*(kGlaze*.36+kCoat*.11+kTrim*.21)*grazing;
      // A clear lacquer has a broad sky lobe. Bare trim carries a
      // tighter, brighter streak, softened on overcast days.
      float lip=1.-smoothstep(.008,.068+.095*uSky.x,abs(reflectedRay.y-.16*woods));
      float flake=kCoat*(.025+.085*skyline)+kTrim*.19+kGlaze*.085;
      outgoingLight+=env*lip*flake*(.45+.55*shiny);
    #endif
    #ifdef ROOF
    #if ROOF == 5
      outgoingLight+=env*(.14+.29*skyView);
    #endif
    #endif
  }
  #endif
  #if defined(GROUND) || COUNTRY == 2
  // Low, broken highlights on wet ground, following the actual lamp gradient.
  float streakGlint=pow(max(0.,dot(kN,normalize(toLamp+eye))),11.);
  outgoingLight+=fire*(filmWet*filmWet*shiny)*(.11+(.72+.49*lean)*streakGlint)*smoothstep(.25,.91,kN.y);
  // Reflected skylight breaks into ripples at the shallow edges.
  float reflectedSky=cloudImage(reflect(-eye,kN));
  vec3 skyColour=mix(vec3(.008,.022,.034),vec3(.092,.141,.185),smoothstep(.33,.7,reflectedSky));
  // Standing water has its own reflected ray. Only use this inexpensive
  // sky term on other glossy surfaces, including rivers and indoor tiles.
  float skyPool=kPool*oldSky;
  outgoingLight+=(1.-.71*uNight)*open*skyColour*skyPool*(.45+.66*max(0.,dot(eye,kN)))+kPool*fire*.21;
  ${puddleReflection}
  // Worn floor patches pick up the warm colour of nearby lamps.
  outgoingLight += fire * shiny*shiny * (.065 + .23*max(0.,kN.y)) * (.48 + .52*lean);
  #endif
  #ifdef FIXTURE_GLASS
    float supply=vFaceUV.y*mix(1.,uStorm.w,vFaceUV.x);
    outgoingLight=.24*outgoingLight+vColor.rgb*(supply*3.4*seen.g);
  #endif
  #ifdef GRIME
  // Grazing light follows worn corners instead of washing out the whole panel.
  outgoingLight+=kLip*(vec3(.018,.024,.027)*(.16+.84*open)+fire*.12);
  outgoingLight+=kLip*shiny*grazing*(open*(1.-uNight)*vec3(.055,.071,.085)+fire*.2);
  #endif
  #ifdef RIM
  { // Reflections follow incident light. No constant outline or
    // camera-distance boost on a body crouching under trees or inside.
    float edge=grazing*grazing;
    float gear=smoothstep(.45,.85,vKind)*(1.-smoothstep(1.3,1.75,vKind));
    float glass=smoothstep(2.55,2.94,vKind);
    float ambient=dot(outgoingLight,vec3(.21,.72,.07));
    float lit=smoothstep(.008,.22,ambient);
    vec3 skyLight=vec3(.10,.14,.18)*open*(1.-.94*uNight)*(.09+.91*lit);
    vec3 reflected=skyLight+min(fire*.09,vec3(.32))+min(extra*.04,vec3(.35));
    float crown=smoothstep(.45,.94,kN.y);
    float horizonLine=1.-smoothstep(.018,.14,abs(reflect(-eye,kN).y-.18));
    float glint=pow(max(0.,dot(kN,normalize(eye+vec3(-.47,.8,.36)))),18.);
    outgoingLight+=reflected*(gear*(.13*crown+.46*glint)+glass*(.42+horizonLine*.62));
    float clothFace=1.-smoothstep(.1,.8,vKind);
    float skinFace=1.-smoothstep(.12,.41,abs(vKind-2.));
    outgoingLight+=reflected*edge*clothFace*(.11+.28*filmWet);
    outgoingLight+=skinFace*vec3(.17,.061,.027)*ambient*edge;
    outgoingLight+=edge*reflected*(.025+diffuseColor.rgb*.38+shiny*.23);
    ${garmentWeather}
    outgoingLight*=1.-.76*darkReach*(1.-smoothstep(.015,.25,bright+beamLight));
    // Smart lenses are a small self-lit patch, not an outline or lamp.
    outgoingLight+=step(3.8,vKind)*vec3(.014,.075,.067)*uNight;
  }
  #endif
  #ifdef PICKUP
    // Ground models retain their surface finish in the same light as their surroundings.
    outgoingLight+=shiny*shiny*(.11+.48*grazing)*(open*(1.-uNight)*vec3(.14,.17,.19)+fire*.35);
  #endif
  #ifdef GLINT
  { // Loose snow, running along the ground in the wind.
    vec2 w = vec2(dot(vW.xz, vec2(.96, .28)), dot(vW.xz, vec2(-.28, .96)));
    float run = texture2D(uDetail, vec2(w.x * .035 - uTime * .11, w.y * .24)).r * texture2D(uDetail, vec2(w.x * .02 - uTime * .07, w.y * .09 + .3)).r;
    outgoingLight += (.14*uYear.z+1.8*uSky.w)*open * smoothstep(.27, .42, run) * (1. - smoothstep(.0, .5, abs(vW.y-uGrade))) * (vec3(.05, .06, .08) + extra * .06);
    // Snow glitters where light falls on it. Which grains depends on where you stand.
    vec2 cell = floor(vW.xz * 26.0), at = fract(vW.xz * 26.0) - .5;
    float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float white = smoothstep(.22, .5, min(diffuseColor.r, diffuseColor.b));
    float turn = pow(max(0.0, sin(h * 60.0 + (cameraPosition.x + cameraPosition.z) * .55)), 10.0);
    outgoingLight += step(.962, h) * white * turn * step(dot(at, at), .06) * (outgoingLight * 2.2 + extra);
  }
  #endif
}
`;
/**
 * Through the tubes. It is only ever a multiple of the light that reaches a thing: the sky, a lamp, a fire, your own beam.
 * Under a roof with nothing lit there is next to nothing to multiply, and it stays dark.
 */
const TUBES = /* glsl */`
${shaftGeometry}
// What is dark comes up by all of it. What is bright already is held back, as the real thing does to spare itself.
float throughTubes(vec3 c, float open, float lit) {
  vec2 to = vW.xz - uMe.xy; float d = length(to);
  float half_ = acos(clamp(uTubes.y, -1., 1.)), off = acos(clamp(dot(to, uBeam.xy) / max(d, .01), -1., 1.));
  float inside = max(1. - smoothstep(half_ * .8, half_ + .22, off), 1. - smoothstep(1., 3.6, d));
  float gain = 1. + (uTubes.x - 1.) * clamp(max(open, lit), .04, 1.);
  gain = max(1.8, gain / (1. + 1.5 * gain * dot(c, vec3(.30, .59, .11))));
  return mix(1., mix(uTubes.w, gain, inside), uTubes.z);
}
float beamAt() {
  vec2 to = vW.xz - uTorch.xy; float dd = dot(to, to);
  return step(.01, uBeam.w) * smoothstep(uBeam.z, 1., dot(to, uBeam.xy) * inversesqrt(max(.01, dd))) * exp(-dd / max(.01, uBeam.w));
}
`;
const FOG = /* glsl */`
#ifdef FOGGED
{
  vec2 seen = sight(vW.xz);
  #ifdef ROOF
  seen = vec2(max(seen.r, .34 * (1. - uIn)), 1. - .93 * uIn);
  #endif
  float v = seen.r * uDim;
  vec3 c = gl_FragColor.rgb;
  float g = dot(c, vec3(.30, .59, .11));
  // Behind you is dim. Behind a WALL is not there: a room you cannot see into is a dark shape,
  // and so is the street from inside it. Only a trace is left, enough to walk by.
  vec4 lamp = texture2D(uLamp, vW.xz / uSize)*lampReach(vW.xz);
  lamp.rgb*=mix(1.,uStorm.w,(1.-lamp.a)*step(.501,uHaze.w));
  float in_ = lamp.a;
  #ifdef ROOF
  in_ = 0.;
  #endif
  vec3 dimmed = mix(vec3(g), c, .84) * vec3(.60, .74, .84) + vec3(.0012, .0018, .0032);
  vec3 hidden = vec3(.0006, .0009, .0017) + g * mix(mix(.27, .035, uIn), .017, in_) * vec3(.74, .95, 1.32);
  // Retain colour on static outdoor architecture. Keep all unseen rooms
  // and the view out from an interior at the original concealment level.
  hidden=mix(hidden,c*vec3(.36,.46,.55)+vec3(.0015,.004,.008),(1.-.39*uNight)*step(.501,uHaze.w)*(1.-uIn)*(1.-in_)*.89);
  // Keep the concealed side free of new scene information. The dark
  // adaptation floor depends only on weather and distance to the player.
  // No light, colour, or depth is sampled from behind a partition.
  float airFill = smoothstep(1.1,12.,distance(vW.xz,uMe.xy));
  vec3 toe = mix(vec3(.008,.010,.013),vec3(.014,.018,.023),airFill);
  toe *= (1.-.53*uNight)*(1.-uTubes.z)*(.88+.22*uSky.y+.18*uSky.w);
  hidden += toe;
  // Roll the edge inward, on the visible side only. Leave the visibility
  // texture used for interaction, beams, actors and roof removal untouched.
  vec2 edge = seen * mix(vec2(.7),vec2(1.),smoothstep(vec2(0.),vec2(.85),seen));
  c = mix(mix(hidden, dimmed, edge.g), c, edge.r*uDim);
  // The tactical mask clamps to the last playable texel. Fade its
  // stretched stripes into soft ambient light on scenery alone. Actors,
  // rooms, interactables and the actual visibility lookup are unchanged.
  #if defined(EXTERIOR) || defined(APPROACH) || defined(SWAY) || defined(STONE)
    vec2 offMap=max(-vW.xz,vW.xz-uSize);
    float rimBlend=smoothstep(.0,3.6,max(offMap.x,offMap.y))*(1.-uIn);
    vec3 ambientEdge=gl_FragColor.rgb*vec3(.84,.88,.93);
    c=mix(c,ambientEdge,rimBlend);
    seen.g=mix(seen.g,1.,rimBlend);
    v=mix(v,.84,rimBlend);
  #endif
  // Ground fog: lies low, thickens with distance, and glows where a lamp is in it.
  // People are never fogged. This is weather, and the server has already decided who you see.
  float far = smoothstep(5.0, 30.0, distance(vW.xz, uFocus)), low = exp(-max(vW.y-uGrade, 0.) * .62);
  float thick = uHaze.w * (1. - lamp.a * .85) * (.033 + .43 * far) * (.30 + .70 * low) * (.25 + 1.5 * smoothstep(.38, .68, drift(vW.xz, .016)));
  // Valley fog pools near the ground. Driven snow also veils higher surfaces.
  float weatherDepth=smoothstep(1.8,23.,distance(vW.xz,uMe.xy));
  float bank=drift(vW.xz,.024);
  float veil=(.08+.92*weatherDepth)*(.45+.64*bank);
  if(uHaze.w>.5){
    thick=(1.-in_)*(.42*thick+veil*(uSky.y*(.38+.58*low)+.20*uSky.z+.37*uSky.w));
    ${stormAir}
  }
  float dark=uNight*smoothstep(4.,16.,distance(vW.xz,uMe.xy));
  float lit=smoothstep(.04,.38,max(lamp.r,lamp.b)*seen.g);
  vec2 towards=vW.xz-uMe.xy;
  vec2 shone=vW.xz-uTorch.xy;
  float cone=smoothstep(uBeam.z,1.,dot(shone,uBeam.xy)*inversesqrt(max(.01,dot(shone,shone))));
  c*=1.-dark*mix(.14,.34,in_)*(1.-lit)*(1.-v*step(.01,uBeam.w)*cone);
  // What you cannot see is remembered, not looked at: the tubes do nothing for it.
  if(uTubes.z>0.)c*=mix(mix(1.,uTubes.w,uTubes.z),throughTubes(c,1.-in_,max(lit,1.5*beamAt())),v);
  #if COUNTRY == 3
    // A low, raking light on solid bedrock only. Never raise the floor
    // of the sight mask on rooms, figures, loot or navigable galleries.
    float strata=texture(uMat,vec3(vW.xz*vec2(.19,.37)+vW.y*.31,10.)).a;
    float split=smoothstep(.25,.7,strata+.19*kN.z-.14*kN.x);
    float ore=pow(max(.0,dot(kN,normalize(vec3(-.43,.56,.76)))),3.);
    vec3 slate=mix(vec3(.004,.005,.007),vec3(.018,.022,.028),split);
    slate*=.54+1.4*ore+.37*sin(vW.y*17.+strata*5.);
    c=max(c,slate*(1.-.68*smoothstep(.7,8.,vFaceUV.y)));
  #endif
  if((uRegionID==1.||uRegionID==2.)){
    float dist=length(vW.xz-uFocus);
    thick*=mix(.18,1.,max(uSky.y,max(.85*uFront.z,uFront.y)));
    thick+=uSurvey*smoothstep(124.,258.,dist)*.81;
    c*=vec3(1.02,1.,.974);
  }
  gl_FragColor.rgb = mix(c, uHaze.rgb * (.35 + .65 * v) + lamp.rgb * lamp.rgb * .5 * v, clamp(thick, 0., .8) * (.03 + .97 * seen.g));
  ${sunShafts}
  if((uRegionID==1.||uRegionID==2.)&&uSurvey>.5){
    vec2 outside=max(max(-vW.xz,vW.xz-uSize),vec2(0.));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,uHaze.rgb,smoothstep(46.,214.,length(outside)));
  }
}
#else
if(uTubes.z>0.){
  vec4 near=texture2D(uLamp,vW.xz/uSize)*lampReach(vW.xz);
  gl_FragColor.rgb*=throughTubes(gl_FragColor.rgb,1.-near.a,max(smoothstep(.04,.38,max(near.r,near.b)),1.5*beamAt()));
}
#endif
`;

/** The one kind of material there is. Everything has a roughness, so everything can catch a light. */
export const matte = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, ...o });

/**
 * Hook a standard three material up to all of the above.
 *   lamp    this floor's baked lantern light
 *   ground  { base, snow }: what each tile is made of. The material's map is stains and lines on top
 *   country  1 hills, 2 shoreline, 3 uncut mine rock
 *   layer   a wall: which of materials.js it is
 *   fogged  dims where you are not looking. Off for people: anyone the server sent is drawn
 *   veil    thins out in front of you, for tree canopies
 *   opens   opens round anybody it would hide, where it is higher than their chest
 *   glint   snow
 *   sway    moves in the wind, more the higher up it is
 *   rim     a lit edge, for bodies
 *   roof    1 slate, 2 steel, 3 things standing on one. Open wherever you can see in; `lid` lifts it off
 */
export function surface(mat, { lamp, fogged = true, ground = null, country = 0, banks = null, layer = -1, veil = false, glint = false, sway = false, bank = false, grime = false, rim = false, opens = false, roof = 0, lid = { value: 1 }, dim = { value: 1 } }) {
  mat.defines = { ...(mat.defines || {}), ...(fogged ? { FOGGED: 1 } : {}), ...(ground ? { GROUND: 1 } : {}), COUNTRY:country, ...(layer >= 0 ? { WALL: 1 } : {}), ...(veil ? { VEIL: 1 } : {}), ...(glint ? { GLINT: 1 } : {}), ...(sway ? { SWAY: 1 } : {}), ...(bank ? { BANK: 1 } : {}), ...(grime ? { GRIME: 1 } : {}), ...(rim ? { RIM: 1 } : {}), ...(opens ? { OPENS: 1 } : {}), ...(roof ? { ROOF: roof } : {}) };
  if(country===2 && banks)mat.defines.BANK_REFLECTION=1;
  const marks = mat.map;
  if (veil || roof || opens) mat.alphaToCoverage = true;              // see-through without a pattern in it
  mat.onBeforeCompile = (s) => {
    if(country===2 && banks)s.uniforms.uBankShape=banks;
    Object.assign(s.uniforms, U, { uLamp: lamp, uDim: dim, uLayer: { value: layer }, uLid: lid }, ground ? { uBase: ground.base, uSnow: ground.snow, uMarks: { value: marks }, uHasPool:{value:ground.pool?1:0}, uPool:ground.pool||ground.base, uLines:ground.lines, uRegion:ground.region, uStorey:ground.storey } : {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec2 vFaceUV;\n#ifdef ROAD_JOIN\nattribute float roadJoin; varying float vJoin;\n#endif\n#ifdef APPROACH\nattribute vec2 approach; varying vec2 vApproach;\n#endif\n#ifdef RIM\nvarying vec3 vP; varying float vKind;\n#endif\n#ifdef ROOF\nvarying vec2 kColour;\n#endif\n#ifdef SWAY\nuniform float uTime; uniform vec4 uStorm,uFront;\n#endif')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef ROOF
        kColour = uv;
        #endif
        #ifdef APPROACH
        vApproach=approach;
        #endif
        #ifdef ROAD_JOIN
        vJoin=roadJoin;
        #endif
        #ifdef RIM
        vP = position; vKind = uv.x;
        #endif
        #if defined(SWAY) && defined(USE_INSTANCING)
        ${windSway}
        #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w4 = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          w4 = instanceMatrix * w4;
          #endif
          vFaceUV = uv; vW = (modelMatrix * w4).xyz;
          #if defined(LINDEN) && defined(USE_INSTANCING)
            // Independent of UVs used by the leaf cutout. Each tree gets a
            // stable flowering cohort, even when the camera or wind moves.
            vFaceUV.y=fract(sin(dot(instanceMatrix[3].xz,vec2(17.21,41.23)))*1237.31);
          #endif
        }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        #ifdef OPENS
        { float keep = 1. - over(vW), n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
          diffuseColor.a *= clamp(keep + (n - .5) * .25 * step(keep, .98), 0., 1.); if (diffuseColor.a < .02) discard; }
        #endif
        #ifdef VEIL
        { float near = distance(vW.xz, uMe.xy + vec2(0.0, 1.3));
          float keep = mix(1.0, mix(.01, 1.0, smoothstep(1.65, 4.25, near)), smoothstep(.5, 1.0, vW.y)); keep = min(keep, 1. - .985 * showing(vW)); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
          diffuseColor.a *= clamp(keep + (n - .5) * .25 * step(keep, .98), 0., 1.); if (diffuseColor.a < .02) discard; }
        #endif`)
      .replace('void main() {', `${HEAD}\n${TUBES}\n${veil || roof || opens ? showing : ''}${opens ? over : ''}\nvoid main() {`)
      .replace('#include <map_fragment>', ground ? MATTER : `#include <map_fragment>\n${MATTER}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${seasonObjects}`);
    if(country===2)s.fragmentShader=waterShadows(s.fragmentShader,THREE.ShaderChunk.lights_fragment_begin);
    s.fragmentShader = s.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = max(kRough, .08);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mat3(viewMatrix) * kN);')
      .replace('#include <opaque_fragment>', `${LIGHT}\n#include <opaque_fragment>\n${FOG}`);
    if(ground)s.fragmentShader=groundShadows(s.fragmentShader,THREE.ShaderChunk.lights_fragment_begin);
  };
  mat.customProgramCacheKey = () => `k${fogged}${!!ground}${country}${layer >= 0}${veil}${glint}${sway}${bank}${grime}${rim}${roof}${opens}`;
  return mat;
}

// ---------------------------------------------------------------------------
// Building geometry out of coloured boxes
// ---------------------------------------------------------------------------

const tmpC = new THREE.Color();
const tmpV = new THREE.Vector3(), tmpN = new THREE.Vector3(), nm = new THREE.Matrix3();
const PIPE = new THREE.CylinderGeometry(.5,.5,1,8);
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

/** Collects many small shapes into one mesh, so a furnished building is one draw call. */
export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.i = []; }

  /** `shade` controls a small local recess tint. */
  add(geo, matrix, colour, shade = 0) {
    const base = this.p.length / 3;
    const P = geo.attributes.position, N = geo.attributes.normal, T = geo.attributes.uv;
    nm.getNormalMatrix(matrix);
    tmpC.set(colour);
    geo.computeBoundingBox();
    const y0 = geo.boundingBox.min.y, dy = Math.max(1e-6, geo.boundingBox.max.y - y0);
    for (let k = 0; k < P.count; k++) {
      const s = 1 - Math.min(.09,shade*.3) * (1 - (P.getY(k) - y0) / dy);
      tmpV.fromBufferAttribute(P, k).applyMatrix4(matrix);
      tmpN.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
      this.p.push(tmpV.x, tmpV.y, tmpV.z); this.n.push(tmpN.x, tmpN.y, tmpN.z);
      this.c.push(tmpC.r * s, tmpC.g * s, tmpC.b * s);
      this.uv.push(T ? T.getX(k) : 0, T ? T.getY(k) : 0);
    }
    if (geo.index) for (let k = 0; k < geo.index.count; k++) this.i.push(base + geo.index.getX(k));
    else for (let k = 0; k < P.count; k++) this.i.push(base + k);
    return this;
  }

  // Assign finish to the last operation in a static prop batch. Preserve
  // the unit UVs so panel edge wear still follows each individual face.
  finish(start,kind) {
    for(let k=start;k<this.uv.length;k+=2)this.uv[k]+=kind*4;
    return this;
  }

  /** A box by its centre-bottom, turned about y. */
  box(x, y, z, sx, sy, sz, colour, ry = 0, shade = 0.35) {
    // Use a radius fitted to the individual asset, including thin shelves,
    // panels and lids. The bevel stays inside the original footprint.
    if(this.profile&&Math.min(sx,sy,sz)>.047&&Math.max(sx,sy,sz)>.29)
      return this.block(x,y,z,sx,sy,sz,colour,ry,shade);
    // Anything big enough gets its edges rubbed off, which is what catches the light. Things a tile wide join their neighbours.
    if (Math.min(sx, sy, sz) >= 0.26 && Math.abs(sx - 1.01) > 0.015 && Math.abs(sz - 1.01) > 0.015) return this.block(x, y, z, sx, sy, sz, colour, ry, shade);
    const m = new THREE.Matrix4().makeRotationY(ry);
    m.setPosition(x, y + sy / 2, z);
    m.multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
    return this.add(UNIT_BOX, m, colour, shade);
  }

  /** The same box with rounded edges, from the same twenty-four points: only the joins between faces are new. */
  block(x, y, z, sx, sy, sz, colour, ry = 0, shade = 0.35) {
    const base = this.p.length / 3, r = this.profile ? Math.min(this.profile[2]*.002,Math.min(sx,sy,sz)*.26) : Math.min(0.05, Math.min(sx, sy, sz) * 0.12), h = [sx / 2, sy / 2, sz / 2], c = Math.cos(ry), s = Math.sin(ry), P = [], id = (k, a) => k * 3 + a;
    tmpC.set(colour);
    for (let k = 0; k < 8; k++) for (let a = 0; a < 3; a++) {
      const sg = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], q = sg.map((v, i) => v * (h[i] - (i === a ? 0 : r))), n = [0, 0, 0], v = 1 - shade * (0.5 - q[1] / sy); n[a] = sg[a]; P.push(q);
      this.p.push(x + q[0] * c + q[2] * s, y + sy / 2 + q[1], z - q[0] * s + q[2] * c); this.n.push(n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c);
      this.c.push(tmpC.r * v, tmpC.g * v, tmpC.b * v); this.uv.push(k & (a ? 1 : 4) ? 1 : 0, k & (a === 1 ? 4 : 2) ? 1 : 0);
    }
    const tri = (a, b, d) => { const [A, B, D] = [P[a], P[b], P[d]], u = B.map((v, i) => v - A[i]), w = D.map((v, i) => v - A[i]), o = A.map((v, i) => v + B[i] + D[i]); const out = (u[1] * w[2] - u[2] * w[1]) * o[0] + (u[2] * w[0] - u[0] * w[2]) * o[1] + (u[0] * w[1] - u[1] * w[0]) * o[2]; this.i.push(base + a, base + (out > 0 ? b : d), base + (out > 0 ? d : b)); };
    const quad = (a, b, d, e) => { tri(a, b, d); tri(b, d, e); };
    for (let a = 0; a < 3; a++) { const u = 1 << (a + 1) % 3, w = 1 << (a + 2) % 3, A = 1 << a; for (const k of [0, A]) quad(id(k, a), id(k + u, a), id(k + w, a), id(k + u + w, a)); for (const k of [0, u, w, u + w]) quad(id(k, (a + 1) % 3), id(k, (a + 2) % 3), id(k + A, (a + 1) % 3), id(k + A, (a + 2) % 3)); }
    for (let k = 0; k < 8; k++) tri(id(k, 0), id(k, 1), id(k, 2));
    return this;
  }

  /** A box stretched between two points: limbs, barrels, rails. */
  limb(a, b, t, colour, t2 = t) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const round=this.profile && t===t2 && t>=.032 && [5,16,17,20,23,28].includes(this.profile[0]);
    return this.add(round?PIPE:UNIT_BOX, new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t2)), colour);
  }

  /** One quad: four corners anticlockwise from outside, with uvs in metres. */
  quad(a, b, c, d, normal, uvs, colA, colB = colA) {
    const base = this.p.length / 3;
    [a, b, c, d].forEach((q, k) => {
      this.p.push(...q); this.n.push(...normal); this.uv.push(...uvs[k]);
      const v = k < 2 ? colA : colB; this.c.push(v[0], v[1], v[2]);
    });
    this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    return this;
  }

  get empty() { return !this.i.length; }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if(this.roadJoin)g.setAttribute('roadJoin',new THREE.Uint8BufferAttribute(this.roadJoin,1,true));
    if(this.approach)g.setAttribute('approach',new THREE.Float32BufferAttribute(this.approach,2));
    g.setIndex(this.i);
    return g;
  }
}

export const matrixAt = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0) => new THREE.Matrix4().compose(
  new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz),
);

// Static props use one vertex buffer with separate index lists per district
// block. Bounds include every corner, even when a landmark crosses the seam.
// Three can then cull each block for the sun and player independently.
export function sectorMeshes(builder,cell=32) {
  const geo=builder.build(), idx=geo.index.array, p=geo.attributes.position.array;
  if(idx.length<48000)return [geo];
  const blocks=new Map();
  for(let i=0;i<idx.length;i+=3){
    const u=idx[i]*3;
    const key=Math.floor(p[u]/cell)+4096*Math.floor(p[u+2]/cell);
    let block=blocks.get(key);
    if(!block){block={indices:[],bounds:new THREE.Box3()}; blocks.set(key,block);}
    for(let j=i;j<i+3;j++){
      const k=idx[j];block.indices.push(k);
      block.bounds.expandByPoint(tmpV.fromArray(p,k*3));
    }
  }
  const sectors=[];
  for(const {indices,bounds} of blocks.values()){
    const g=new THREE.BufferGeometry();
    for(const name in geo.attributes)g.setAttribute(name,geo.attributes[name]);
    g.setIndex(indices);
    g.boundingBox=bounds;
    // A long diagonal road or scattered set of props rarely fills the
    // corners of its sector box. Bound just the referenced vertices while
    // retaining the shared attributes and the exact shadow geometry.
    const centre=bounds.getCenter(new THREE.Vector3());
    let r2=0;
    for(const k of indices)r2=Math.max(r2,tmpV.fromArray(p,k*3).distanceToSquared(centre));
    g.boundingSphere=new THREE.Sphere(centre,Math.sqrt(r2)+.0001);
    sectors.push(g);
  }
  return sectors;
}
