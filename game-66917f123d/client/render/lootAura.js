// Only the glow reads this value. The actual pickup, its model and the
// interaction distance are independent of the searcher's skill.
export function searchRank(training) {
  const rank=training?.scavenge;
  return Number.isFinite(rank) ? Math.max(0,Math.min(10,Math.floor(rank))) : 0;
}

// Full dimensions in world metres before foreshortening. A detached
// attachment needs more help than a rifle that already spans the glow.
export function lootAura(rank,span,rarity) {
  if(!rank)return null;
  const small=Math.max(0,Math.min(1,(.92-span)/.6));
  const reach=.48+rank*(.059+.024*small);
  return {
    width:(.65+span*.63+rarity*.096)*reach,
    depth:(.56+span*.35+rarity*.076)*reach,
    opacity:(.025+.027*rank)*(.64+.36*small)
  };
}
