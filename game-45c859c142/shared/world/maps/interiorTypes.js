const rooms={
  ward:'ward isolation chemist clinic aid netaid rinkaid rescue infirmary',
  desk:'assay office customs registry post mail watch bank stationer police dispatch parcels switchman bridge payroll ranger hides watch-house',
  bunk:'pension flats dorm dockers staff lodge chalet-n chalet-e chalet-w suite pine hare stag refuge refuge-b bunk',
  meal:'canteen bakehouse union restaurant kitchen tavern club festival waiting',
  pew:'cinema coach stands ticket lobby pedestrian',
  machine:'cryolab boiler cooling pumps batteries plates garage garage-row print diesel depot parts foundry engine distillery turbine generators workshop pump-hall winding winch motor refit compressor mill shed',
  screen:'screen seals radio array broadcast weather astronomy switchgear exchange comms sluice rectifier',
  plant:'glasshouse seed',
  rack:'warehouse bondhouse luggage bond sorting stores stores-south records reserves vaulted cache cold watchroom custody bazaar',
  ski:'annex rental nursery skate barn parachute outfit lift',
  pool:'baths spa laundry bores cistern sump vault filter',
  log:'landing burn tarn',
};
export const use=Object.fromEntries(Object.entries(rooms).flatMap(([type,list])=>list.split(' ').map(id=>[id,type])));
