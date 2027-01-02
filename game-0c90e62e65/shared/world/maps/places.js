// Persistent map, extraction and mission names. No grid or world coordinates.
export const places={
  "checkpoint": {
    "id": "checkpoint",
    "name": "Kestrel Crossing",
    "light": "dusk",
    "danger": 1,
    "key": "key-registry",
    "level": 1,
    "minutes": 25,
    "blurb": "Three bridges link Cordon Square to the checkpoint. Take the truck lanes or slip through the transit camp.",
    "names": {
      "road": "The Crossing",
      "customs": "Customs Hall",
      "impound": "Impound Yard",
      "booths": "Inspection Booths",
      "warehouse": "Transit Warehouse",
      "post": "Guard Post",
      "registry": "Registry Office",
      "mezzanine": "Warehouse Mezzanine",
      "mail": "Parcel Office",
      "garage": "Motor Pool",
      "inspection": "Weigh Station",
      "compound": "Quarantine Yard",
      "bondhouse": "Seizure Store",
      "scale": "Weigh Office",
      "isolation": "Isolation Ward",
      "watch": "Watch House",
      "dogrun": "Kennels",
      "hideout": "Smuggler’s Cellar",
      "cistern": "Runoff Tank",
      "custody": "Evidence Lockup",
      "drain": "Old Drain",
      "boulevard": "Border Boulevard",
      "bank": "Exchange Bank",
      "chemist": "Dispensary",
      "cinema": "Aurora Cinema",
      "print": "Print Works",
      "flats": "Courtyard Flats",
      "stationer": "Telegraph Office",
      "bazaar": "Covered Market",
      "bakehouse": "Bakehouse",
      "pension": "Pension No. 4",
      "garage-row": "Motor Pool",
      "police": "Night Court",
      "coach": "Coach Station",
      "square": "Cordon Square",
      "press-link": "Newspaper Arcade",
      "checkpoint-spur": "Bonded Bypass"
    },
    "icons": {
      "lorry": [
        "Jackknifed Lorry",
        5,
        2,
        11
      ],
      "bus": [
        "Burned Bus",
        6,
        2,
        11
      ],
      "shrine": [
        "Roadside Shrine",
        1,
        1,
        10
      ],
      "watertower": [
        "Water Tower",
        2,
        2,
        10
      ],
      "helicopter": [
        "Fallen Helicopter",
        5,
        2,
        11
      ],
      "statue": [
        "Stone Kestrel",
        2,
        2,
        11
      ],
      "scanner": [
        "Cargo Scanner",
        5,
        2,
        11
      ],
      "ambulance": [
        "Field Ambulance",
        5,
        2,
        11
      ],
      "tram": [
        "Last Tram",
        8,
        3,
        11
      ],
      "marquee": [
        "Neon Ticket Booth",
        3,
        3,
        11
      ]
    },
    "gates": [
      {
        "id": "north-gate",
        "name": "North Gate",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "south-gate",
        "name": "South Gate",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "smuggler-cut",
        "name": "Smuggler Cut",
        "require": {
          "fee": 6000
        },
        "kind": "trail",
        "radius": 1.45
      },
      {
        "id": "rail-siding",
        "name": "Rail Siding",
        "require": {
          "after": 420
        },
        "kind": "rail",
        "radius": 2.2
      },
      {
        "id": "cutoff",
        "name": "Mail Road",
        "require": {
          "after": 240
        },
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "customs-lane",
        "name": "East Exit",
        "require": null,
        "kind": "gate",
        "radius": 1.85
      },
      {
        "id": "city-limit",
        "name": "City Limits",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      }
    ],
    "targets": [
      "Border Depot",
      "Weighbridge",
      "Transit Camp",
      "Customs Annex",
      "Red Junction",
      "Oil Exchange",
      "South Barracks",
      "Radio Farm",
      "Gatehouse",
      "Crossroads",
      "Rail Checkpoint",
      "Signal Stores",
      "Vehicle Reserve",
      "Inspection Shed",
      "Supply Convoy"
    ]
  },
  "tram": {
    "id": "tram",
    "name": "Tram Depot",
    "light": "dark",
    "danger": 1,
    "surface": "tile",
    "level": 2,
    "minutes": 12,
    "blurb": "Six trams stand in the dark under one roof. Nobody can go round you here, and you cannot go round them.",
    "names": {},
    "icons": {
      "tram-board": [
        "Departure Board",
        3,
        1,
        11
      ],
      "paint-rig": [
        "Spray Rig",
        3,
        2,
        10
      ],
      "turning-lathe": [
        "Wheel Lathe",
        4,
        2,
        10
      ],
      "old-clock": [
        "Depot Clock",
        1,
        1,
        10
      ],
      "sand-hopper": [
        "Sand Hopper",
        2,
        2,
        11
      ],
      "coal-heap": [
        "Coal Heap",
        3,
        2,
        10
      ]
    },
    "gates": [
      {
        "id": "front",
        "name": "Front Door",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "west",
        "name": "West Shutter",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "east",
        "name": "East Shutter",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "steam",
        "name": "Steam Tunnel",
        "require": {
          "after": 180
        },
        "kind": "trail",
        "radius": 1.8
      }
    ],
    "targets": [
      "Lost Property",
      "Workshop",
      "Canteen",
      "Dispatch"
    ]
  },
  "freight": {
    "id": "freight",
    "name": "Freight Yard",
    "light": "dusk",
    "danger": 1,
    "key": "key-bond",
    "level": 3,
    "minutes": 25,
    "blurb": "The rail line divides the foundry from the harbour. Look for the yellow crane above Dry Dock 9.",
    "names": {
      "switches": "Switch Yard",
      "dispatch": "Dispatch Office",
      "bond": "Bonded Store",
      "depot": "Engine Shed",
      "sorting": "Sorting Hall",
      "union": "Union Canteen",
      "clinic": "Rail Clinic",
      "interchange": "Transfer Sidings",
      "parts": "Parts Depot",
      "parcels": "Dead Letter Office",
      "foundry": "Wheel Foundry",
      "switchman": "Signal Box",
      "diesel": "Diesel Shop",
      "luggage": "Left Luggage",
      "ticket": "Ticket Hall",
      "pedestrian": "Foot Tunnel",
      "switchgear": "Switchgear",
      "waiting": "Waiting Room",
      "cold": "Cold Store",
      "quay": "Fitting Quay",
      "dock": "Dry Dock 9",
      "bridge": "Ship’s Bridge",
      "hold": "Open Hold",
      "engine": "Marine Engines",
      "auction": "Fish Auction",
      "net": "Net Loft",
      "distillery": "Bonded Spirits",
      "dockers": "Dockers’ Hall",
      "netaid": "Port Infirmary",
      "tackle": "Chandlery",
      "boatyard": "Hull Workshop",
      "pilot": "Harbour Pilot",
      "parcel-link": "Porters’ Hall",
      "freight-spur": "Breakbulk Pier"
    },
    "icons": {
      "shunter": [
        "Engine 217",
        6,
        2,
        11
      ],
      "flatbed": [
        "Freight Lorry",
        5,
        2,
        11
      ],
      "punchclock": [
        "Shift Clock",
        2,
        2,
        11
      ],
      "bobbin": [
        "Cable Drums",
        4,
        2,
        11
      ],
      "gantry": [
        "Transfer Crane",
        6,
        3,
        11
      ],
      "fuelrack": [
        "Tank Stand",
        2,
        2,
        10
      ],
      "anchor": [
        "Stockless Anchor",
        4,
        3,
        11
      ],
      "capstan": [
        "Bow Capstan",
        3,
        3,
        11
      ]
    },
    "gates": [
      {
        "id": "west",
        "name": "Down Line",
        "require": null,
        "kind": "rail",
        "radius": 2.2
      },
      {
        "id": "east",
        "name": "Marshalling Gate",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "union",
        "name": "Staff Coach",
        "require": {
          "after": 300
        },
        "kind": "rail",
        "radius": 2.2
      },
      {
        "id": "north",
        "name": "Parcel Van",
        "require": {
          "fee": 6500
        },
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "depot-gate",
        "name": "Foundry Spur",
        "require": null,
        "kind": "rail",
        "radius": 2.2
      },
      {
        "id": "slip",
        "name": "Slipway",
        "require": null,
        "kind": "dock",
        "radius": 2.2
      }
    ],
    "targets": [
      "Container Port",
      "Dry Dock",
      "Fish Market",
      "Freeport",
      "Breakers Yard",
      "North Pier",
      "Harbour Office",
      "Lost Cargo",
      "Channel Bridge",
      "Coal Siding",
      "Fuel Jetty",
      "Cold Store",
      "Customs Bond",
      "Salvage Slip"
    ]
  },
  "mill": {
    "id": "mill",
    "name": "Millrace",
    "light": "dusk",
    "danger": 2,
    "level": 3,
    "minutes": 25,
    "blurb": "The red wheel marks the paper mill. Cross above the lock or below the market.",
    "names": {
      "lock": "Upper Lock",
      "span": "Market Bridge",
      "weir": "Timber Weir",
      "square": "Flood Market",
      "levee": "Quay Road",
      "payroll": "Wage Office",
      "depot": "Rag Warehouse",
      "mill": "Paper Machine Hall",
      "sorting": "Drying Loft",
      "boiler": "Steam House",
      "dispatch": "Toll House",
      "clinic": "Flood Relief",
      "lodge": "Pilgrim House",
      "bakehouse": "Bread Kitchen",
      "pumps": "Pump Exchange",
      "laundry": "Public Washhouse",
      "mail": "Ferry Post",
      "shed": "Net Mender",
      "pulper": "Pulper Pit",
      "filter": "Sand Filters",
      "vaulted": "Flood Archive",
      "sluice": "Sluice Control",
      "paper-link": "Paper Transfer"
    },
    "icons": {
      "reels": [
        "Paper Reels",
        2,
        5,
        11
      ],
      "paddle": [
        "Red Waterwheel",
        2,
        5,
        11
      ],
      "press": [
        "Scrap Press",
        3,
        4,
        11
      ],
      "chimney": [
        "Banded Stack",
        3,
        3,
        11
      ],
      "float": [
        "Rescue Dinghy",
        2,
        4,
        11
      ],
      "awning": [
        "Fish Auction Stall",
        3,
        5,
        11
      ],
      "gauge": [
        "Flood Gauge",
        2,
        2,
        11
      ],
      "davit": [
        "Ferry Hoist",
        3,
        4,
        11
      ]
    },
    "gates": [
      {
        "id": "paper",
        "name": "Paper Road",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "steps",
        "name": "Chapel Steps",
        "require": null,
        "kind": "trail",
        "radius": 1.8
      },
      {
        "id": "barge",
        "name": "Grain Barge",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "ash",
        "name": "Ash Track",
        "require": null,
        "kind": "trail",
        "radius": 1.8
      },
      {
        "id": "bus",
        "name": "Relief Coach",
        "require": {
          "after": 270
        },
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "skiff",
        "name": "Charter Skiff",
        "require": {
          "fee": 3700
        },
        "kind": "trail",
        "radius": 1.8
      }
    ],
    "targets": [
      "Kiln Row",
      "Pulpworks",
      "Mill Cottages",
      "Sorting Office",
      "Water Tower",
      "Switch House",
      "Log Exchange",
      "Timber Yard",
      "Lower Locks",
      "Silage Plant",
      "Charcoal Pits",
      "Log Pond",
      "Woodcutters Camp",
      "Saw Shed"
    ]
  },
  "blackpine": {
    "id": "blackpine",
    "name": "Blackpine Timberlands",
    "light": "dusk",
    "danger": 2,
    "level": 4,
    "minutes": 25,
    "blurb": "A firebreak cuts across the northern forest. Follow the creek down to the lake.",
    "names": {
      "meadow": "Elk Meadow",
      "burn": "Lightning Scar",
      "landing": "Log Landing",
      "tarn": "Dry Tarn",
      "orchard": "Old Orchard",
      "ranger": "Ranger House",
      "rescue": "Helitack Base",
      "mill": "Saw Hall",
      "payroll": "Mill Payroll",
      "hides": "Trapper’s Cabin",
      "outfit": "Canoe Hire",
      "lodge": "Pine Lodge",
      "seed": "Seed Bank",
      "bunk": "Planting Crew",
      "shed": "Trail Garage",
      "watch": "Fire Watch",
      "cistern-pine": "Fire Cistern",
      "culvert": "Storm Culvert",
      "boathouse": "Boat Cellar",
      "tower-deck": "Fire Tower Deck",
      "saw-link": "Mill Office Passage",
      "blackpine-spur": "Heron Bend"
    },
    "icons": {
      "tower": [
        "Fire Tower",
        3,
        3,
        11
      ],
      "kilns": [
        "Charcoal Kilns",
        5,
        2,
        11
      ],
      "skidder": [
        "Timber Skidder",
        5,
        3,
        11
      ],
      "hide": [
        "Deer Blind",
        3,
        2,
        11
      ],
      "canoes": [
        "Canoe Rack",
        5,
        2,
        11
      ],
      "silo": [
        "Seed Hopper",
        3,
        3,
        11
      ],
      "windfall": [
        "The Windthrow",
        5,
        2,
        11
      ],
      "tent": [
        "Survey Camp",
        4,
        3,
        11
      ]
    },
    "gates": [
      {
        "id": "ford",
        "name": "West Ford",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "firetrail",
        "name": "Fire Road",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "haul",
        "name": "Haul Road",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "trailhead",
        "name": "South Trailhead",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "resupply",
        "name": "Ranger Pickup",
        "require": {
          "after": 360
        },
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "outfitter",
        "name": "Guide’s Truck",
        "require": {
          "fee": 4500
        },
        "kind": "gate",
        "radius": 2.2
      }
    ],
    "targets": [
      "Ranger Camp",
      "Cedar Hollow",
      "Pine Lodge",
      "High Meadow",
      "Fox Hunt",
      "North Clearing",
      "Dry Creek",
      "Trappers Pool",
      "Old Hide",
      "Fire Lookout",
      "Elk Crossing",
      "Lower Camp",
      "Tree Nursery",
      "East Bluff",
      "Fish Camp",
      "Burn Scar"
    ]
  },
  "resort": {
    "id": "resort",
    "name": "Kestrelhorn Hotel",
    "light": "night",
    "danger": 2,
    "key": "key-suite",
    "level": 5,
    "minutes": 25,
    "blurb": "The fountain faces the lobby. Ski lifts to the west, glasshouse to the east.",
    "names": {
      "drive": "Hotel Drive",
      "hotel": "Hotel",
      "lobby": "Lobby",
      "restaurant": "Restaurant",
      "kitchen": "Kitchen",
      "lift": "Lift Station",
      "chalet-n": "North Chalet",
      "chalet-e": "East Chalet",
      "chalet-w": "West Chalet",
      "garage": "Ski Shop",
      "upstairs": "Guest Floor",
      "suite": "Suite 9",
      "annex": "Ski Annex",
      "rental": "Rental Shop",
      "path": "Promenade",
      "spa": "Bathhouse",
      "lodge": "Ski Patrol",
      "tavern": "Alpine Bar",
      "staff": "Staff House",
      "nursery": "Ski School",
      "slalom": "Slalom Run",
      "wine": "Wine Cellar",
      "laundry": "Laundry",
      "boiler": "Boiler Room",
      "bores": "Thermal Springs",
      "ice": "Lantern Rink",
      "skate": "Skate Hire",
      "rinkaid": "First Aid Hut",
      "stands": "Grandstand",
      "glasshouse": "Winter Garden",
      "walk": "Lantern Walk",
      "pine": "Pine Lodge",
      "hare": "Hare Lodge",
      "stag": "Stag Lodge",
      "club": "Curling Club",
      "festival": "Festival Hall",
      "radio": "Race Control",
      "barn": "Sleigh Barn",
      "hotel-balcony": "Front Balcony",
      "rink-link": "Rink Gallery",
      "resort-spur": "Sun Bowl"
    },
    "icons": {
      "coach": [
        "Overturned Coach",
        6,
        2,
        11
      ],
      "pylon": [
        "Broken Ski Lift",
        2,
        2,
        10
      ],
      "stand": [
        "Hunting Stand",
        2,
        2,
        10
      ],
      "bell": [
        "Avalanche Bell",
        2,
        1,
        10
      ],
      "fountain": [
        "Frozen Fountain",
        3,
        3,
        10
      ],
      "groomer": [
        "Snow Groomer",
        3,
        2,
        11
      ],
      "gondola": [
        "Red Gondola",
        4,
        3,
        11
      ],
      "kiln": [
        "Sauna Stove",
        3,
        2,
        11
      ],
      "sleigh": [
        "Mail Sleigh",
        4,
        2,
        11
      ],
      "score": [
        "Rink Scoreboard",
        6,
        2,
        11
      ]
    },
    "gates": [
      {
        "id": "coach-road",
        "name": "Coach Road",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "ridge-path",
        "name": "Ridge Path",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "last-gondola",
        "name": "Last Gondola",
        "require": {
          "after": 600
        },
        "kind": "lift",
        "radius": 2
      },
      {
        "id": "poacher",
        "name": "Poacher Track",
        "require": {
          "fee": 12000
        },
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "cutoff",
        "name": "Ski Trail",
        "require": {
          "after": 240
        },
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "creek",
        "name": "Frozen Creek",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "piste",
        "name": "Birch Trail",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      }
    ],
    "targets": [
      "Lake Club",
      "Hillside Villas",
      "West Cabins",
      "Bus Terminus",
      "Snow School",
      "Ridge Lodge",
      "Power Yard",
      "Pine Court",
      "Chapel Green",
      "Summit Hotel",
      "Passageway",
      "Ski Tow",
      "Ice Rink",
      "Lower Chalets",
      "Rescue Post",
      "Gondola Base",
      "Piste Lodge",
      "North Lift"
    ]
  },
  "quarry": {
    "id": "quarry",
    "name": "Redwater Quarry",
    "light": "dusk",
    "danger": 3,
    "level": 6,
    "minutes": 25,
    "blurb": "Belt Nine crosses open water. Pressure Locks run beneath it.",
    "names": {
      "belt": "Belt Nine",
      "rim": "North Bench",
      "bend": "Lower Haul",
      "west": "Mule Run",
      "east": "Shale Ramp",
      "assay": "Assay House",
      "office": "Shift Office",
      "screen": "Screen House",
      "garage": "Jack Shed",
      "parts": "Bit Store",
      "ward": "Dust Clinic",
      "winch": "Crusher Head",
      "baths": "Miner Baths",
      "depot": "Powder Vault",
      "canteen": "Copper Canteen",
      "pump-hall": "Sump Pumps",
      "print": "Survey Cabin",
      "intake": "Slurry Intake",
      "seals": "Pressure Locks",
      "tail": "Drainage Adit",
      "refuge": "Refuge Chamber",
      "tool-link": "Tool Exchange"
    },
    "icons": {
      "crusher": [
        "Jaw Crusher",
        5,
        3,
        11
      ],
      "coreborer": [
        "Test Bore",
        3,
        3,
        11
      ],
      "hopper": [
        "Ore Hopper",
        4,
        3,
        11
      ],
      "dumper": [
        "Yellow Hauler",
        6,
        3,
        11
      ],
      "cable": [
        "Cable Reel",
        4,
        2,
        11
      ],
      "shaft": [
        "Shaft Seven",
        4,
        3,
        11
      ],
      "core": [
        "Core Samples",
        4,
        3,
        11
      ],
      "bank": [
        "Settling Tanks",
        4,
        3,
        11
      ]
    },
    "gates": [
      {
        "id": "cut",
        "name": "Survey Cut",
        "require": null,
        "kind": "trail",
        "radius": 1.8
      },
      {
        "id": "pass",
        "name": "Blasting Pass",
        "require": null,
        "kind": "trail",
        "radius": 1.8
      },
      {
        "id": "rail",
        "name": "Skip Siding",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "slope",
        "name": "Tailings Road",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "lift",
        "name": "Night Lift",
        "require": {
          "after": 240
        },
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "truck",
        "name": "Ore Truck",
        "require": {
          "fee": 4800
        },
        "kind": "gate",
        "radius": 1.8
      }
    ],
    "targets": [
      "Test Pit",
      "Equipment Park",
      "Gravel Wash",
      "Foreman Camp",
      "Slag Heap",
      "Drill Tower",
      "Cut Stone",
      "Sorting Belt",
      "Boulder Road",
      "Dredge Works",
      "Haul Garage",
      "Aggregate Bin",
      "East Ramp",
      "West Ramp",
      "Blasting Store"
    ]
  },
  "garrison": {
    "id": "garrison",
    "name": "Hawksgate",
    "light": "dusk",
    "danger": 3,
    "key": "key-registry",
    "level": 6,
    "minutes": 25,
    "blurb": "Four customs gates lead to the bronze Hawk. Cross the parade ground, take the western rampart or slip under Command Hall through the muster vault.",
    "names": {
      "square": "Parade Square",
      "north": "Meridian Road",
      "south": "Levy Row",
      "dorm": "First Barracks",
      "union": "Officers' Mess",
      "garage": "Transit Depot",
      "registry": "Command Hall",
      "bakehouse": "Garrison Bakery",
      "stores": "Quartermaster",
      "chemist": "Field Hospital",
      "print": "Boundary Press",
      "laundry": "Uniform Laundry",
      "mail": "Seal Office",
      "watch-house": "Survey Patrol",
      "tavern": "The Long Table",
      "comms": "Signals House",
      "bank": "Duty Office",
      "pumps": "Water Works",
      "boiler": "Heating Plant",
      "vaulted": "Muster Vault",
      "cold": "Cold Cellar",
      "garrison-spur": "Wall Walk",
      "northpost": "Meridian Gatehouse",
      "eastpost": "Datum Gatehouse",
      "southpost": "Levy Gatehouse",
      "westpost": "Traverse Gatehouse",
      "rampart": "Traverse Wall Walk"
    },
    "icons": {
      "statue": [
        "Bronze Hawk",
        3,
        3,
        11
      ],
      "bus": [
        "Survey Coach",
        6,
        2,
        11
      ],
      "watertower": [
        "Traverse Cistern",
        2,
        2,
        10
      ],
      "ambulance": [
        "Garrison Ambulance",
        5,
        2,
        11
      ],
      "shrine": [
        "Datum Stone",
        1,
        1,
        10
      ],
      "lorry": [
        "Duty Lorry",
        5,
        2,
        11
      ]
    },
    "gates": [
      {
        "id": "g-north",
        "name": "Meridian Road",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "g-south",
        "name": "Levy Road",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "g-west",
        "name": "Traverse Road",
        "require": null,
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "g-east",
        "name": "Datum Road",
        "require": {
          "after": 270
        },
        "kind": "gate",
        "radius": 1.8
      },
      {
        "id": "g-survey",
        "name": "Triangulation Post",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "g-toll",
        "name": "Tally Cut",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      }
    ],
    "targets": [
      "First Barracks",
      "Officers' Mess",
      "Transit Depot",
      "Command Hall"
    ]
  },
  "relay": {
    "id": "relay",
    "name": "Summit Relay",
    "light": "night",
    "danger": 3,
    "key": "key-relay",
    "level": 7,
    "minutes": 25,
    "blurb": "The summit road coils up to a four-storey broadcast hall. Follow the beacon.",
    "names": {
      "approach": "Maintenance Road",
      "ring": "Service Ring",
      "broadcast": "Broadcast Hall",
      "batteries": "Battery House",
      "dorm": "Night Quarters",
      "aerial": "Antenna Workshop",
      "records": "Tape Library",
      "aid": "Aid Station",
      "ridgeway": "Ridge Road",
      "weather": "Weather Lab",
      "rectifier": "Converter Hall",
      "refuge": "Storm Shelter",
      "array": "Tracking Station",
      "cache": "Avalanche Cache",
      "fuel": "Fuel House",
      "ups": "Reserve Cells",
      "bunker": "Command Bunker",
      "exchange": "Exchange",
      "cooling": "Cooling Plant",
      "escape": "Escape Shaft",
      "summit": "Telescope Enclosure",
      "plates": "Plate Archive",
      "cryolab": "Cryogenics",
      "astronomy": "Astronomers’ Lodge",
      "parachute": "Drop Store",
      "pass": "Serpentine Pass",
      "winch": "Winch House",
      "stores-south": "Expedition Base",
      "rescue": "Avalanche Rescue",
      "motor": "Snowcat Shed",
      "plate-link": "Plate Transfer",
      "relay-spur": "Knife Ridge"
    },
    "icons": {
      "dish": [
        "Relay Mast",
        2,
        2,
        11
      ],
      "medevac": [
        "Rescue Flight",
        5,
        2,
        11
      ],
      "auger": [
        "Snow Tractor",
        4,
        2,
        11
      ],
      "belfry": [
        "Chapel Bell",
        2,
        2,
        11
      ],
      "kiosk": [
        "Service Kiosk",
        2,
        2,
        11
      ],
      "radome": [
        "Weather Dome",
        4,
        4,
        11
      ],
      "windmill": [
        "Wind Turbine",
        3,
        3,
        11
      ],
      "scope": [
        "Polar Telescope",
        5,
        5,
        11
      ],
      "beacon": [
        "Rescue Beacon",
        3,
        3,
        11
      ]
    },
    "gates": [
      {
        "id": "west",
        "name": "Medical Flight",
        "require": null,
        "kind": "pad",
        "radius": 2.45
      },
      {
        "id": "north",
        "name": "Summit Pass",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "east",
        "name": "Tractor Trail",
        "require": {
          "after": 480
        },
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "south",
        "name": "Company Bus",
        "require": {
          "fee": 9000
        },
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "traverse",
        "name": "East Traverse",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      },
      {
        "id": "saddle",
        "name": "South Col",
        "require": null,
        "kind": "trail",
        "radius": 1.85
      }
    ],
    "targets": [
      "Cable Station",
      "Radio Hill",
      "Doppler Site",
      "Supply Camp",
      "Generator Yard",
      "Air Strip",
      "East Relay",
      "Fog Station",
      "Motor Pool",
      "Signal School",
      "Ice Observatory",
      "Repeater 6",
      "Weather Annex",
      "East Notch",
      "Snowcat Depot",
      "Avalanche Post"
    ]
  },
  "mall": {
    "id":"mall", "name":"Lantern Arcades", "danger":3, "level":8, "minutes":25, "light":"dusk",
    "blurb":"The shops circle a frozen garden. Cross the ice in seconds, or take the gallery and watch the doors below.",
    "names":{}, "icons":{},
    "gates":[
      {"id":"coach","name":"Coach Road","kind":"gate","radius":1.9,"require":null},
      {"id":"ring","name":"Ring Road","kind":"gate","radius":1.9,"require":null},
      {"id":"forest","name":"Forest Gate","kind":"trail","radius":1.9,"require":null},
      {"id":"loop","name":"Tram Loop","kind":"gate","radius":1.9,"require":{"fee":4500}},
      {"id":"service","name":"Service Tunnel","kind":"gate","radius":1.9,"require":{"power":true}}
    ]
  },
  "tunnels": {
    "id": "tunnels",
    "name": "Tunnel Complex",
    "light": "dark",
    "danger": 3,
    "key": "key-pump",
    "surface": "rock",
    "level": 9,
    "minutes": 25,
    "blurb": "A rail spine connects the generator works to the turbine galleries above the sump.",
    "names": {
      "north-line": "North Line",
      "south-line": "South Line",
      "spine": "The Spine",
      "barracks": "Barracks",
      "generators": "Generator Hall",
      "comms": "Relay Room",
      "stores": "Stores",
      "workshop": "Workshop",
      "pumps": "Pump Room",
      "north-cave": "Upper Cavern",
      "south-cave": "Lower Cavern",
      "bypass": "Cable Bypass",
      "refit": "Repair Bay",
      "vault": "Filter Vault",
      "sump": "The Sump",
      "compressor": "Air Works",
      "cistern": "Cistern",
      "gallery": "Flood Gallery",
      "reserves": "Emergency Rations",
      "winding": "Winding Room",
      "vaulted": "Survey Vault",
      "pump-hall": "Pressure Hall",
      "sluice": "Sluice Control",
      "refuge-b": "Refuge Chamber",
      "turbines": "Turbine Hall",
      "blast": "Blast Chamber",
      "filter-link": "Filter Cut",
      "tunnels-spur": "Floodgate Six"
    },
    "icons": {
      "loco": [
        "Dead Locomotive",
        5,
        2,
        11
      ],
      "borer": [
        "Tunnel Borer",
        4,
        2,
        11
      ],
      "icefall": [
        "Blue Icefall",
        2,
        2,
        11
      ],
      "valve": [
        "Great Valve",
        2,
        2,
        10
      ],
      "clock": [
        "Station Clock",
        1,
        1,
        10
      ],
      "fan": [
        "Intake Fan",
        2,
        3,
        11
      ],
      "liftcage": [
        "Mine Cage",
        3,
        3,
        11
      ],
      "rotor": [
        "Generator Rotor",
        5,
        5,
        11
      ],
      "muckcart": [
        "Ore Tipper",
        5,
        2,
        11
      ]
    },
    "gates": [
      {
        "id": "west-portal",
        "name": "West Portal",
        "require": null,
        "kind": "gate",
        "radius": 1.45
      },
      {
        "id": "east-portal",
        "name": "East Portal",
        "require": null,
        "kind": "gate",
        "radius": 2.2
      },
      {
        "id": "air-shaft",
        "name": "Air Shaft",
        "require": {
          "after": 480
        },
        "kind": "lift",
        "radius": 2
      },
      {
        "id": "old-drain",
        "name": "Old Drain",
        "require": {
          "fee": 15000
        },
        "kind": "dock",
        "radius": 2.2
      },
      {
        "id": "cutoff",
        "name": "Cable Lift",
        "require": {
          "after": 240
        },
        "kind": "lift",
        "radius": 2
      },
      {
        "id": "drift",
        "name": "Lower Drift",
        "require": null,
        "kind": "rail",
        "radius": 2.2
      },
      {
        "id": "airlock",
        "name": "Intake Shaft",
        "require": null,
        "kind": "lift",
        "radius": 2
      }
    ],
    "targets": [
      "Ore Line",
      "Valve Bank",
      "Crosscut",
      "Pump Control",
      "Service Bays",
      "Filter Hall",
      "Cable Store"
    ]
  }
};
