// Achievement rewards belong to a single career, including both of its roles.
// Keep the serials stable. Each entry can contribute to the balance only once.
import { BOSSES } from './threat.js';
const roster=Object.keys(BOSSES);
const hunted=p=>roster.filter(id=>p.bosses?.includes(id)).length;
const jobs = table => Object.values(table || {}).filter(q=>q.s==='done').length;
const builds = p => Object.entries(p.stations || {}).reduce((n,[id,x])=>n+(id.startsWith('rn-')?0:x),0);
export const HONORS = [
  ['nine','Nine Names','Defeat every named boss',roster.length,hunted,12,'coat-nine'],
  ['current','Second Wind','Restart the grid or cover the restart within sight and 8 m',1,p=>p.stats.gridRestarts||0,4,'feet-grid'],
  ['recovery','Bring Them Home','Revive a teammate and extract in three raids',3,p=>p.stats.rescueRuns||0,6,'coat-recovery'],
  ['together','Closing Ranks','Hold the same exit with a squadmate for 4s and extract there',5,p=>p.stats.coveredExits||0,7,'legs-watch'],
  ['trail','On the Trail','Defeat three different bosses',3,hunted,5,'feet-nine'],
  ['escort','Break the Escort','Defeat boss guards',12,p=>p.stats.guards||0,6,'legs-nine'],
  ['round','Return Address','Complete a Postmaster circuit',1,p=>p.postmaster?.rounds||0,8,'coat-express'],
  ['out','The Way Home','Extract alive',1,p=>p.stats.out,3,'feet-runner'],
  ['local','Borrowed Time','Extract as a Roughneck',3,p=>p.sides.scav.out,4,'legs-picker'],
  ['convoy','Return Service','Extract as a Viper',10,p=>p.sides.contractor.out,6,'coat-porter'],
  ['streak','Clean Sheet','Extract in consecutive raids',3,p=>p.stats.streak,5,'feet-ghost'],
  ['haul','Heavy Freight','Bring out this much value in one raid',75000,p=>p.stats.best,6,'legs-hauler'],
  ['works','Home Industry','Build or upgrade Bivouac modules',8,builds,6,'coat-smith'],
  ['builder','Settle In','Build or upgrade Bivouac modules',2,builds,3],
  ['camp','Winter Quarters','Build or upgrade Bivouac modules',20,builds,8],
  ['contract','On the Books','Complete Viper jobs',2,p=>jobs(p.quests),3],
  ['letters','Paper Trail','Complete Viper jobs',12,p=>jobs(p.quests),6],
  ['name','Household Name','Complete Viper jobs',30,p=>jobs(p.quests),10],
  ['canteen','Regular Table','Complete Roughneck jobs',4,p=>jobs(p.scav.quests),5],
  ['coats','One of Us','Extract as a Roughneck',15,p=>p.sides.scav.out,8],
  ['range','Bullseye','Score in Deadeye',40,p=>p.pastimes.precision?.best,4],
  ['plates','On the Bell','Score in Switchback',6,p=>p.pastimes.lights?.best,4],
  ['arcade','After Hours','Collect crates in Night Shift',5,p=>p.pastimes.drive?.best,4],
  ['watch','On Watch','Record kills across both roles',25,p=>p.stats.kills,5],
  ['veteran','Old Hand','Extract alive',50,p=>p.stats.out,10]
].map(([id,name,goal,total,read,pins,award])=>({id,name,goal,total,read,pins,award}));

// Each pattern has a separate shoulder, cuff, pocket or boot treatment.
export const SPECIAL = [
  ['feet-runner','Courier Trainers','mountain','#3d4249','#bbae7b','Light soles · 5% less stamina drain',{stamina:.95}],
  ['legs-picker','Picker Trousers','carpenter','#49413a','#b3a178','12 salvage pockets',{pockets:[4,3]}],
  ['coat-porter','Porter Harness','rigger','#363d37','#c19a62','Load straps · +3 kg carry threshold',{carry:3}],
  ['feet-ghost','Deerskin Boots','felt','#49463c','#b6aba0','Soft soles · 12% quieter steps',{quiet:.88}],
  ['legs-hauler','Freighter Bibs','freight','#373c43','#bd7952','18 reinforced pockets',{pockets:[6,3]}],
  ['coat-smith','Smith’s Apron','rigger','#50372c','#bd9365','Tool belt · +2 kg carry threshold',{carry:2}],
  ['coat-aid','Night Nurse Coat','smock','#384942','#dbd4b1','Quick-access dressings · 8% faster healing',{heal:.92},'line04'],
  ['legs-survey','Surveyor Cargos','cargo','#354857','#b9ae83','15 map and tool pockets',{pockets:[5,3]},'m4'],
  ['feet-hush','Felt Patrol Shoes','felt','#283031','#a2ac93','Felt pads · 11% quieter steps',{quiet:.89},'c3'],
  ['coat-weather','Storm Station Parka','parka','#344354','#bd8257','Insulation · 15% slower food and water drain',{thrift:.85},'h-weather'],
  ['legs-post','Postmaster Trousers','freight','#33384a','#ccaa62','18 letter pockets',{pockets:[6,3]},'line-home'],
  ['feet-pine','Blackpine Hikers','mountain','#404534','#ad8452','Trail tread · 8% less stamina drain',{stamina:.92},'pine-watch'],
  ['coat-night','Midnight Courier','rigger','#242d40','#aeb8c3','Cross straps · +2 kg carry threshold',{carry:2},null,8],
  ['coat-thaw','Thawline Anorak','parka','#616c6e','#cec59c','Quilted liner · 12% slower food and water drain',{thrift:.88},null,8],
  ['legs-night','Night Watch Cargos','cargo','#2c3344','#9da7b4','15 utility pockets',{pockets:[5,3]},null,6],
  ['legs-thaw','Thawline Salopettes','freight','#505e62','#bdb291','16 gusseted pockets',{pockets:[4,4]},null,6],
  ['feet-night','Night Watch Boots','felt','#2d313a','#899bab','Rubber soles · 9% quieter steps',{quiet:.91},null,5],
  ['feet-thaw','Thawline Trekkers','mountain','#514636','#d0c4ad','Flexible shank · 7% less stamina drain',{stamina:.93},null,5],
  ['coat-nine','Nine Names Mantle','rigger','#211f28','#ffc466','Gold shoulder bars · +3 kg carry threshold',{carry:3}],
  ['legs-nine','Blackwatch Cargos','freight','#262533','#b84043','18 reinforced pockets',{pockets:[6,3]}],
  ['feet-nine','Blackwatch Boots','felt','#24222b','#b84043','Felt soles · 12% quieter steps',{quiet:.88}],
  ['coat-express','Express Oilskin','ferry','#233e54','#f1bc59','Food and water drain 10% slower · +2 kg carry threshold',{thrift:.9,carry:2}],
  ['feet-grid','Lineman Boots','mountain','#252f36','#f6bf56','Insulated soles · 8% less stamina drain',{stamina:.92}],
  ['coat-recovery','Rescue Service Jacket','smock','#b2482d','#fff1d0','Field dressings · 8% faster healing',{heal:.92}],
  ['legs-watch','Rear Guard Cargos','freight','#2b4147','#f6bf56','18 reinforced pockets',{pockets:[6,3]}],
].map(([id,name,cut,panel,tab,text,perks,job,pins],i)=>({
  id,slot:id.split('-')[0],name,cut,panel,tab,text,...perks,job,pins,pattern:1+Math.floor(i/3),
  medal:HONORS.find(a=>a.award===id)?.id
}));
export const FINISHES = [['ink','Printer’s Ink','#242e3d'],['copper','Oxide','#77544a'],['spruce','Blue Spruce','#335254'],
  ['chalk','Chalk','#aca894'],['ash','Woodsmoke','#555156'],['khaki','Wheat','#948461']].map(([id,name,colour])=>({id:'dye-'+id,name,colour,pins:3}));
export const specialById = new Map(SPECIAL.map(c=>[c.id,c]));
export const pinBalance = w => HONORS.reduce((n,a)=>n+(w.medals?.includes(a.id)?a.pins:0),0) -
  [...SPECIAL,...FINISHES].reduce((n,c)=>n+(w.owned.includes(c.id)?c.pins||0:0),0);
export function awardHonors(p) {
  const w=p.wardrobe;
  const medals=w.medals ||= [];
  for (const a of HONORS) if (!medals.includes(a.id) && a.read(p)>=a.total) medals.push(a.id);
  for (const c of SPECIAL) if ((medals.includes(c.medal) || (c.job && p.quests[c.job]?.s==='done')) &&
      !w.owned.includes(c.id)) w.owned.push(c.id);
}
