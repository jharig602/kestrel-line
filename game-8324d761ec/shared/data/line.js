// Single progression counter. Earlier stages never repeat after a save reload.
export const campaign=[
 ['First watch','Search four containers or bodies in one raid',12000,320,'bag-courier'],
 ['Line check','Visit five areas during one raid',14500,390,'mod-prism','Salvage bench · Search 8% faster'],
 ['Under pressure','Deal 180 damage during one raid',17500,450,'helm-breaker'],
 ['Intercept','Recover radio event freight, search a radio cache, restart the generator or secure an uplink',21000,520,'med-satchel','Trauma bay · Treat wounds 8% faster'],
 ['Cross training','Get kills with two different gun models in the same raid',26000,650,'rig-quartermaster'],
 ['Last freight','Bring out 75,000 mk of new loot after at least three minutes',32000,800,'rifle-breakwater','Porter rack · Carry 2 kg more before stamina penalties']
];
export const chapter=p=>Math.max(0,Math.min(campaign.length,Math.floor(Number(p.stations?.dispatch)||0)));
