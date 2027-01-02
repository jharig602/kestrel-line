export const SMART_GLASSES=[
  {id:'wear-needle-glass',name:'Needle Glass',tier:1,price:93000,rarity:2,kg:.14},
  {id:'wear-meridian-link',name:'Meridian Link',tier:2,price:188000,rarity:3,kg:.19},
  {id:'wear-northstar-relay',name:'Northstar Relay',tier:3,price:389000,rarity:3,kg:.24}
];
export const smartTier=equip=>SMART_GLASSES.find(d=>d.id===(typeof equip?.eyes==='string'?equip.eyes:equip?.eyes?.id))?.tier||0;
