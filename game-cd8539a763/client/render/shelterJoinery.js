// Wall and cutaway details stay in the same two static material batches.
export function joinery({box,bar,round,lit,tube,shine}){
 const oak='#70452b',coal='#252c32',bronze='#b58550',pine='#966745',ivory='#dcc18a';
 const sides=[-1,1];
 // Double-jamb casements with a narrow lower fanlight and worn brass handles.
 for(const x of [-9.09,-4.18,1.35,10.36]){
  for(const s of sides){
   box(x+s*1.119,.974,-4.377,.098,1.435,.148,oak);
   box(x+s*1.16,1.008,-4.312,.036,1.35,.038,pine);
   box(x+s*.694,1.116,-4.376,.021,1.146,.026,coal);
  }
  box(x,2.331,-4.344,2.457,.077,.182,pine);
  box(x,2.041,-4.365,2.039,.031,.039,coal);
  box(x,1.063,-4.269,2.33,.067,.249,pine);
  for(const j of [-1,0,1]){
   const u=x+.65*j;
   bar([u-.246,1.681,-4.353],[u-.054,1.861,-4.353],.014,'#d2edfa');
   bar([u+.044,1.852,-4.358],[u+.19,1.99,-4.358],.009,'#b4dbee');
  }
 }
 // Joint plates, through-bolts and a carved drip edge break up the long wall.
 for(const x of [-11.96,-10.26,-7.92,-5.86,-3.05,-.24,2.69,5.86,9.19,11.96]){
  box(x,2.223,-4.459,.32,.171,.252,oak);
  for(const h of [.27,2.024,2.277])for(const u of sides)round(x+.063*u,h,-4.336,.023,.021,.016,bronze);
 }
 for(const s of sides){
  const x=11.74*s;
  for(const z of [-4.39,-2.59,-.31,1.69,3.65,5.75,7.62]){
   for(const y of [.19,1.985])box(x,y,z,.18,.091,.266,coal);
   bar([x,1.79,z],[x,2.39,z+(z<0?.428:-.428)],.089,pine);
  }
  for(let j=0;j<23;j++){
   const u=s*(1.105+j*.482);
   box(u,.096,7.953,.404,.219,.035,'#3e3028');
   box(u,.114,7.978,.362,.163,.03,j%2?oak:pine);
  }
  for(const pos of [1.01,3.714,5.93,7.33,9.21,11.41]){
   box(s*pos,.439,7.81,.23,.111,.394,coal);
   box(s*pos,.544,7.81,.251,.046,.432,'#adbecb');
  }
  for(let i=0;i<15;i++)round(s*(1.527+i*.714),.435,7.852,.195+.061*(i%3),.062,.113,'#b9cada');
 }
 // A ribbed steel backing, shallow bins and rows of copper louvres over repair.
 box(7.746,1.986,-4.32,2.433,.306,.156,coal);
 for(let j=0;j<17;j++)box(6.649+j*.135,2.054,-4.235,.062,.157,.021,'#806552');
 for(const x of [6.703,8.798])bar([x,2.24,-4.38],[x,2.24,-3.91],.055,coal);
 box(7.746,2.181,-3.91,2.341,.137,.231,'#354846');
 lit(7.746,2.133,-3.904,2.171,.053,.153,'#ffe0b0');
 shine(7.746,2.129,-3.819,.603,'254,190,124');
 // Double-woven border with a small overshot motif and short fringes.
 for(const s of sides){
  for(let i=0;i<36;i++){
   const u=-1.886+i*.118;
   box(u,.044,2.63+s*1.686,.024,.009,.081+i%3*.014,'#b69870');
   if(i%2)box(u,.051,2.63+s*1.382,.063,.007,.063,i%4===1?ivory:'#364544',.7854);
  }
  for(let i=0;i<17;i++){
   const v=1.416+i*.149;
   box(.18+s*1.882,.05,v,.075,.009,.075,i%2?ivory:'#405054',.7854);
  }
 }
 // A purpose-built stoop. Separate nail heads, inset non-slip strips and worn nosings.
 for(let i=0;i<3;i++){
  const y=-.09-i*.12,z=8.02+i*.38;
  box(0,y,z+.14,2.244,.011,.035,bronze);
  for(const s of sides){
   box(s*.42,y,z,.786,.012,.146,'#4d4638');
   for(const j of sides)tube(.972*s,y,z+.109*j,.022,.015,'#242c30');
  }
 }
}

// Dressing stays on the walls, benches and existing floor. The field map,
// warm cook fire and cool medical bay are visible from the front steps.
export function lodgeDetails({box,bar,lit,shine,tube,round,light}){
 const ink='#283237',ochre='#c39656',cream='#e7dbbb';
 // Felt-backed dispatch board between the radio window and work bay.
 box(4.21,1.22,-4.384,2.49,1.081,.083,'#40322a');
 box(4.21,1.27,-4.326,2.38,.974,.035,'#525f50');
 for(let j=0;j<7;j++){
   const x=3.26+j*.31,y=1.51+.14*Math.sin(j*2.26);
   box(x,y,-4.29,.258,.397,.022,j%3?cream:'#c9ae87');
   box(x,y+.31,-4.274,.186,.036,.02,j%2?'#923427':ink);
   for(let i=0;i<3;i++)box(x,y+.08+i*.055,-4.274,.16-i*.028,.019,.01,'#867362');
   round(x,y+.39,-4.25,.031,.031,.024,'#dc603a');
 }
 // Task lights sit over the noticeboard, sick bay, tools and gym.
 for(const [x,z,c] of [[4.22,-4.1,'#ffe4ac'],[7.72,-4.1,'#ddf8ff'],[-10.69,-4.1,'#ffc880']]){
   for(const s of [-1,1])bar([x+s*.53,2.49,z-.39],[x+s*.53,2.27,z],.049,ink);
   box(x,2.24,z,1.41,.117,.28,ink);
   lit(x,2.209,z+.113,1.26,.068,.091,c);
   shine(x,2.2,z+.15,.7,c==='#ddf8ff'?'147,207,255':'255,192,104');
 }
 // Paired work lamps on the cutaway posts frame the hall openings.
 for(const [x,z] of [[-5.83,2.85],[5.83,2.28],[-5.83,5.42],[5.83,4.85]]){
   box(x,1.51,z,.26,.12,.27,ink);
   tube(x,1.625,z,.093,.24,ochre);
   lit(x,1.66,z,.169,.196,.169,'#ffda88');
   box(x,1.852,z,.237,.052,.231,ink);
   shine(x,1.73,z,.94);
 }
 for(const x of [-5.3,5.3])light(x,2.11,3.81,0xffb960,7.1,4.65);
 light(8.92,2.9,-.94,0x9ae7ff,10,5.38);
 // First aid enamel and folded wool throws on the entrance settles.
 box(-10.46,.044,.66,.71,.016,.74,cream);
 for(const s of [-1,1])box(-10.46,.061,.66,s>0?.16:.54,.012,s>0?.54:.16,'#ae3d31');
 for(const s of [-1,1]){
   const x=s*3.31;
   box(x,.477,6.91,.67,.08,.62,s>0?'#9a4930':'#4b7175');
   for(const u of [-.25,.25])box(x+u,.557,6.91,.032,.007,.61,cream);
   for(let j=0;j<7;j++)box(x-.26+j*.084,.49,6.574,.036,.041,.093,'#cfba8c');
   box(x,.247,7.405,.63,.377,.029,'#674132');
   for(const h of [.32,.48])box(x,h,7.425,.59,.023,.011,ochre);
 }
}
