// All outputs fit one cell vacated by a material. These are emergency
// supplies, separate from station recipes, experience and unlocks.
export const fieldRecipes = [
  { id:'wrap', needs:['l-mittens'], result:'med-bandage', name:'Field dressing', effect:'One use · light bleed', time:4 },
  { id:'brace', needs:['l-wires','l-tape'], result:'med-splint', name:'Splint', effect:'One use · fracture', time:6 },
  { id:'clean', needs:['l-thread','l-soap'], result:'l-clean', name:'Cleaning kit', effect:'Clean one gun from your bag', time:7 },
  { id:'stew', needs:['l-tin','l-matches'], name:'Heat and eat stew', effect:'+40 warmth · +55 food · +12 water', time:8 }
];

// Select non-raid items first. Show and submit the same identities so
// a missing item can never silently consume a different copy.
export function materials(inv,recipe) {
  const stock=[...(inv.pockets?.items||[]),...(inv.bag?.items||[])];
  return recipe.needs.map(id=>{
    const matches=stock.filter(e=>e.item.id===id&&e.item.left!==0);
    return (matches.find(e=>!e.item.fir)||matches[0])?.item;
  });
}
