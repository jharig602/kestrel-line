// Extra quest items keep their own IDs outside the original 16 passes.
const items = [
  ["key-job-bank", "jobKeys", "keys", "Silver clipped bow with inset 217 plate and double-cut blade"],
  ["key-job-cellar", "jobKeys", "keys", "Open brass ring, red collar and three separate wards"],
  ["key-job-chalet", "jobKeys", "keys", "Diamond bow with wood insert and brass West inlay"],
  ["key-job-darkroom", "jobKeys", "keys", "Black moulded head with red D panel and edge fasteners"],
  ["key-job-filter", "jobKeys", "keys", "Teal octagonal head with twin yellow flow arrows"],
  ["key-job-paymaster", "jobKeys", "keys", "Round nickel bow with a brass P medallion"],
  ["key-job-plates", "jobKeys", "keys", "Square steel bow, twin copper rivets and blue drawer 9 plate"],
  ["key-job-porter", "jobKeys", "keys", "Two open loops around a red enamel II"],
  ["key-job-records", "jobKeys", "keys", "Dark octagonal loop with wrapped neck and copper stamp"],
  ["key-job-survey", "jobKeys", "keys", "Orange plan triangle, oval hole and pointed bitting"],
  ["proof-masterkey", "jobKeys", "keys", "Three brass loops, red M medallion and double-sided bit"],
];
export const jobReviews=new Map(items.map(([id,file,group,note])=>[
  'pickup/'+id+'/drops',
  {note,file:'client/render/'+file+'.js',reference:'55516c9 + Basin and Harbor',
    camera:'Resort, day 201, 13:00, clear. Raid and close views. Inventory at 28 and 170 px.',
    comparison:'Quest pickups / '+group+' / '+id}
]));
if(jobReviews.size!==items.length)throw Error('Repeated quest pickup review');
