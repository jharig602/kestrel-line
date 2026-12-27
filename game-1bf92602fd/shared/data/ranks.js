// Both careers use the same ladder, each with its own level and XP.
export const ranks = [
  [1,'Recruit'], [2,'Private'], [3,'Lance Corporal'], [4,'Corporal'],
  [5,'Sergeant'], [7,'Staff Sergeant'], [9,'Master Sergeant'],
  [11,'Sergeant Major'], [13,'Warrant Officer'], [15,'Lieutenant'],
  [18,'Captain'], [21,'Major'], [25,'Colonel'], [30,'Brigadier'],
  [35,'General'], [40,'Marshal'], [50,'Field Marshal']
];
export const rankOf = level => ranks.findLast(([min])=>level>=min)?.[1] || 'Recruit';
export const nextRank = level => ranks.find(([min])=>level<min);
