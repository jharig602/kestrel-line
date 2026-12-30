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
