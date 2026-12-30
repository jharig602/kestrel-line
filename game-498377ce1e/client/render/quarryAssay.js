// Redwater assay building. Core boxes occupy the two solid street bays.
// The upper archive remains accessible. Fume stacks exhaust separately
// from the roof lights on the lower, longer pitch of the clean workroom.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,disk,cream,tin,iron,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const steel='#293844',silt='#a39d8f',red='#96381e',gold='#c18a38',lead='#545e62',white='#c9cbbe';
const sample=new THREE.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2);
function coreRack({x,z,d,model},u){
  const {bits}=model,X=x+u,F=z+d/2;
  box(bits,X,.162,F+.143,4.598,1.652,.177,steel);
  for(const k of sides)box(bits,X+k*2.206,.181,F+.314,.129,1.658,.391,gold);
  const stones=['#968676','#ca9c71','#9b5a48','#827c76','#af8466','#adab9f'];
  for(let i=0;i<4;i++){
    const y=.198+i*.379;
    box(bits,X,y,F+.309,4.341,.082,.472,lead);
    for(let j=-2;j<=2;j++){
      const U=X+j*.831;
      bits.add(sample,matrixAt(U,y+.201,F+.348,.762,.249,.249),stones[(i*2+j+2)%stones.length]);
      bits.add(sample,matrixAt(U+.159,y+.201,F+.348,.058,.26,.26),red);
      box(bits,U,y+.021,F+.567,.272,.081,.057,cream);
    }
  }
  box(bits,X,1.734,F+.326,4.716,.147,.551,white);
}
function extractor(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-.438,z,2.634,.764,2.681,steel);
  box(bits,x,y+.271,z,2.817,.201,2.877,tin);
  frost(model,x,y+.472,z,2.809,2.872,.176);
  box(bits,x,y+.427,z,1.878,1.001,1.846,lead);
  for(let j=0;j<5;j++)box(bits,x,y+.533+j*.161,z+.942,1.568,.086,.121,iron);
  can(bits,x,y+1.823,z,1.118,.924,white);
  can(bits,x,y+2.222,z,1.326,.161,red);
  can(bits,x,y+2.831,z,.912,1.176,lead);
  can(bits,x,y+3.414,z,1.122,.143,gold);
  can(bits,x,y+3.494,z,.847,.069,iron);
  model.vents.push([x,y+3.583,z]);
}
function upperDeck(a,h){
  const {x,z,d,w,model}=a,{bits}=model,span=w/2+.36,run=d/2+.327,H=h+1.466,Z=z-1.674;
  valleySheet(model,x,span,z-run,Z,h,H,h,lead,red,steel);
  valleySheet(model,x,span,Z,z+run,H,h,h,'#81888b',silt,steel);
  box(bits,x,H-.057,Z,span*2+.189,.181,.318,steel);
  gutters(a,span,run,h,steel);
  for(const k of sides)extractor(model,x+k*6.627,H,Z);
  box(bits,x,H+.347,Z,12.57,.738,1.168,tin);
  frost(model,x,H+1.081,Z,12.537,1.163,.151);
  for(let i=-5;i<=5;i++){
    const X=x+i*1.071;
    box(bits,X,H+.303,Z,.077,.851,1.232,iron);
    if(!(i%2))box(bits,X,H-.079,Z,.129,.426,.631,steel);
  }
  const V=z+2.647,rise=-1.466/(z+run-Z),Y=H+(V-Z)*rise;
  for(let j=-2;j<=2;j++){
    const X=x+3.613*j;
    slope(bits,X,Y+.107,V,3.107,.316,4.683,rise,steel);
    slope(model.panes,X,Y+.341,V,2.841,.153,4.423,rise,'#4a707c');
    for(const i of [-1,0,1])slope(bits,X+1.399*i,Y+.417,V,.078,.121,4.544,rise,white);
    for(let i=-2;i<=2;i++)box(bits,X,Y+.376+1.109*i*rise,V+i*1.109,2.909,.108,.095,tin);
    frost(model,X,Y+.418,V,2.968,4.517,.174,rise);
  }
}
export function quarryAssay(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=5.867,F=z+d/2,{bits}=model;
  faces(map,p,a,h,silt,steel,white,f=>{
    lintel(f);
    const {front,bays,trim,L,y,level}=f;
    for(const {u,width,door,glass} of bays){
      if(glass||door)continue;
      if(!level&&front&&width===5)coreRack(a,u);
      else for(let j=0;j<width;j++){
        const U=u-width/2+j+.5;
        trim(U,y+.195,.076,.966,1.652,.094,level?white:'#9e634b');
        trim(U,y+1.783,.129,.969,.089,.077,level?steel:red);
        if(level)for(const k of sides)diskOnWall(f,model,U+k*.351,y+1.629);
      }
    }
    trim(0,level?4.296:2.231,.133,L,.187,.264,red);
    if(!level)return;
    trim(0,5.541,.144,L+.157,.19,.271,steel);
    for(let j=-3;j<=3;j++){
      if(front&&Math.abs(j)<2)continue;
      light(model,f,L*j/7,4.692,L/7-.393,.625,4,1,steel,'#53747d');
    }
  });
  board(a,'ASSAY   LAB',4.647,.432,7,.787,steel);
  box(bits,x+.5,2.427,F+.724,4.415,.197,1.582,steel);
  box(bits,x+.5,2.568,F+1.493,4.576,.137,.139,gold);
  frost(model,x+.5,2.624,F+.724,4.409,1.575,.178);
  upperDeck(a,h);
  return model;
}
function diskOnWall(f,model,u,y){
  // Through bolts in the precast panels of the archive.
  if(f.front)disk(model.bits,...f.point(u,y,.155),.073,.092,lead);
  else f.trim(u,y,.151,.061,.072,.074,lead);
}
