// Read the final chimney list after a district has replaced or raised the
// roof. The skin uses V as a binary orientation flag. Encode runoff toward
// the outside of [0,1], keeping the same .5 threshold and eave distances.
// No extra buffers travel to the GPU and no fitting is added to the roof.
export function ventStains(skin,vents){
  if(!skin || !vents.length)return;
  const {p,n,uv,i}=skin;
  // Some landmark lids span a whole hall in two triangles. A mark on one
  // vertex of such a lid would stretch across the building. Also leave
  // any stock box UVs alone where V changes across a single face.
  const skip=new Uint8Array(p.length/3);
  for(let j=0;j<i.length;j+=3){
    const a=i[j],b=i[j+1],c=i[j+2];
    if(uv[2*a+1]!==uv[2*b+1] || uv[2*a+1]!==uv[2*c+1] ||
        Math.max(p[3*a],p[3*b],p[3*c])-Math.min(p[3*a],p[3*b],p[3*c])>3 ||
        Math.max(p[3*a+2],p[3*b+2],p[3*c+2])-Math.min(p[3*a+2],p[3*b+2],p[3*c+2])>3)
      skip[a]=skip[b]=skip[c]=1;
  }
  for(let j=0;j<skip.length;j++){
    const k=3*j,v=2*j+1;
    if(skip[j] || n[k+1]<.6 || (uv[v]!==0 && uv[v]!==1))continue;
    let strongest=0;
    for(const [x,h,z] of vents){
      const dx=p[k]-x,dz=p[k+2]-z,drop=h-p[k+1];
      const radius2=dx*dx+dz*dz;
      if(drop<0 || drop>4 || radius2>2.7*2.7)continue;
      // Wash travels down the local slope from the flashing. On level
      // roofs a shorter soot patch collects all around the curb.
      const along=Math.max(0,dx*n[k]+dz*n[k+2]);
      const fall=along/Math.sqrt(.014+n[k]**2+n[k+2]**2);
      const d2=radius2-.75*fall*fall;
      strongest=Math.max(strongest,1.-d2/1.76);
    }
    if(strongest>0)uv[v]=uv[v]===0?-strongest:1+strongest;
  }
}

// Use the existing course spacing and noise samples. The colour changes
// stay beneath snow, after every regional covering has chosen its finish.
export const roofRunoff=/* glsl */`
  {
    vec2 pixel=fwidth(vW.xz);
    float px=max(pixel.x,pixel.y);
    float focus=1.-smoothstep(.034,.112,px);
    float exposed=(1.-lying)*(1.-clamp(uSettled.y,0.,1.))*smoothstep(.56,.87,kFace.y)*focus;
    float wet=clamp(uStorm.x,0.,1.);
    float soot=max(-kColour.y,kColour.y-1.);
    float flue=smoothstep(.06,.93,soot+.21*(grit-.5)) * step(.001,soot);
    // The final half metre catches washed-down fines. Avoid UVs with
    // constant zero distance, as on a solid slab without shaped eaves.
    float gradient=fwidth(kColour.x)/max(.001,px);
    float gritBed=.6*mid+.4*grit;
    float apron=1.-smoothstep(.04,.22+gritBed*.48,kColour.x);
    float trapped=apron*smoothstep(.06,.42,gradient)*smoothstep(.33,.73,gritBed);
    float drip=smoothstep(.43,.72,.64*runoff+.36*grit);
    float trace=flue*(.64+.36*drip);
    float wick=trapped*(.48+.52*drip);
    #if ROOF == 2
      // Standing seams retain moisture along the low side of the lock.
      float panel=run.x/.79;
      float joint=fract(panel);
      // A replaced strip retains its zinc even beside a failing one.
      float age=fract(sin(floor(panel)*17.27)*1743.78);
      float gutter=1.-smoothstep(.012,.097+px,abs(joint-.115));
      float oxide=smoothstep(.42,.74,.43*mid+.22*grit+.14*big+.21*age+.18*flue);
      float stain=exposed*oxide*(.36*gutter+.29*wick);
      diffuseColor.rgb*=1.+exposed*(age-.5)*.115;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.185,.068,.024)*(.7+.53*grit),stain);
    #else
      // Damp moss survives below the last course of clay or slate.
      float moss=exposed*wick*smoothstep(.34,.68,.55*grit+.45*big);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.088,.042),.43*moss);
    #endif
    float damp=exposed*min(1.,trace+.69*wick);
    diffuseColor.rgb*=1.-damp*(vec3(.44,.41,.38)+wet*.17);
    kRough=mix(kRough,.86-.52*wet,.67*damp);
  }
`;
