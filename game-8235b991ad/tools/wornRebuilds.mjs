// Additional worn components outside the original 1,660 world and pickup IDs.
// Keep stable IDs and links to the inspected views separate from ground art.
export const wornRebuilds=new Map();
for(const [id,note] of [
  ['head','Contoured skull, cheeks, nose, lower jaw and neck with blended skin weights'],
  ['balaclava','Shaped knit shell with raised seams, reinforced mouth panel, vents and curved chin seam'],
  ['goggles','Curved amber lens, temple pins, seals, rubber frame and strap'],
  ['headset','Padded band with keepers, cushioned ear cups, pivots and foam-tipped boom']
])wornRebuilds.set('player/default/'+id,{
  note,file:'operatorHead.js',reference:'5a69047',comparison:'Kestrel-Line-Operator-Head.jpg',
  camera:'Local operator, Resort 90.5 125.7, 1x and 0.25, day 201 at 13:00. Kit inspection at 4.1x, yaw -0.87 and -1.55'
});
