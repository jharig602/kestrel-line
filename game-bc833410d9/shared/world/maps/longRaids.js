// A long-raid URL selects the same scale in the client and the host worker.
export const regions={
  checkpoint:[976,496,36,4,'Border Depot|Weighbridge|Transit Camp|Customs Annex|Red Junction|Oil Exchange|South Barracks|Radio Farm|Gatehouse|Crossroads'],
  freight:[1140,428,38,4,'Container Port|Dry Dock|Fish Market|Freeport|Breakers Yard|North Pier|Harbour Office|Lost Cargo|Channel Bridge|Coal Siding'],
  mill:[436,672,31,4,'Kiln Row|Pulpworks|Mill Cottages|Sorting Office|Water Tower|Switch House|Log Exchange|Timber Yard|Lower Locks|Silage Plant'],
  blackpine:[1440,1000,48,5,'Ranger Camp|Cedar Hollow|Pine Lodge|High Meadow|Fox Hunt|North Clearing|Dry Creek|Spruce Fork|Scout Camp|Lookout'],
  resort:[1420,812,46,5,'Lake Club|Hillside Villas|West Cabins|Bus Terminus|Snow School|Ridge Lodge|Power Yard|Pine Court|Chapel Green|Summit Hotel'],
  quarry:[784,516,35,4,'Test Pit|Equipment Park|Gravel Wash|Foreman Camp|Slag Heap|Drill Tower|Cut Stone|Sorting Belt|Boulder Road|Dredge Works'],
  relay:[626,968,38,4,'Cable Station|Radio Hill|Doppler Site|Supply Camp|Generator Yard|Air Strip|East Relay|Fog Station|Motor Pool|Signal School'],
  tunnels:[368,242,25,3,'Ore Line|Valve Bank|Crosscut|Power Train|Boring Hall|Coal Seam|Deep Store|Service Loop|Pump Room|Motor Works'],
};
export const longRaids=new URLSearchParams(globalThis.location?.search).get('scale')==='long';
