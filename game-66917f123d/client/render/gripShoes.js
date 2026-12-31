// Individual forward stops on the existing underbarrel rail. A stop belongs
// to the receiver and grip, so it stays put when the magazine comes out.
// Values are in the same illustration units as each original rail.
const stops={
  'carbine-marker':{
    'mod-hook':28,'mod-ridge':28,'mod-bark':16,
    'mod-wedge':12,'mod-brace':16,'mod-handstop':16,
    'mod-grip':24,'fit-pivot-grip':32,'fit-skiff-palm-rest':12,
    'fit-forge-handguard':12,'fit-canter-rail':16,'fit-sidecar-handstop':12,
    'fit-herringbone-wrap':16,'fit-crossbar-grip':28
  },
  'carbine-line':{
    'mod-hook':8,'mod-ridge':8,'fit-pivot-grip':8,
    'fit-crossbar-grip':4
  },
  'rifle-drift':{
    'mod-grip':8
  },
  'carbine-rime':{
    'mod-hook':20,'mod-ridge':12,'mod-bark':8,
    'mod-wedge':8,'mod-brace':8,'mod-handstop':12,
    'mod-grip':12,'fit-pivot-grip':16,'fit-skiff-palm-rest':8,
    'fit-forge-handguard':8,'fit-canter-rail':12,'fit-sidecar-handstop':8,
    'fit-herringbone-wrap':12,'fit-crossbar-grip':8,'fit-static-bipod':4,
    'fit-longbridge-bipod':4
  },
  'carbine-switch':{
    'mod-hook':24,'mod-ridge':24,'mod-bark':12,
    'mod-brace':16,'mod-handstop':12,'mod-grip':24,
    'fit-pivot-grip':28,'fit-sidecar-handstop':8,'fit-crossbar-grip':24
  },
  'carbine-spruce':{
    'mod-hook':20,'mod-ridge':16,'mod-bark':8,
    'mod-brace':4,'mod-handstop':12,'mod-grip':12,
    'fit-pivot-grip':16,'fit-skiff-palm-rest':4,'fit-forge-handguard':8,
    'fit-canter-rail':8,'fit-sidecar-handstop':4,'fit-herringbone-wrap':8,
    'fit-crossbar-grip':8
  },
  'smg-dart':{
    'mod-hook':4
  },
  'carbine-slate':{
    'mod-hook':20,'mod-ridge':16,'mod-bark':4,
    'mod-handstop':8,'mod-grip':12,'fit-pivot-grip':16,
    'fit-canter-rail':4,'fit-herringbone-wrap':4,'fit-crossbar-grip':12
  },
  'carbine-larch':{
    'mod-hook':20,'mod-ridge':12,'mod-bark':8,
    'mod-wedge':8,'mod-brace':8,'mod-handstop':12,
    'mod-grip':12,'fit-pivot-grip':16,'fit-skiff-palm-rest':8,
    'fit-forge-handguard':8,'fit-canter-rail':8,'fit-sidecar-handstop':8,
    'fit-herringbone-wrap':8,'fit-crossbar-grip':8
  },
  'carbine-talus':{
    'mod-hook':28,'mod-ridge':28,'mod-bark':16,
    'mod-wedge':12,'mod-brace':16,'mod-handstop':20,
    'mod-grip':24,'fit-pivot-grip':32,'fit-skiff-palm-rest':16,
    'fit-forge-handguard':16,'fit-canter-rail':16,'fit-sidecar-handstop':12,
    'fit-herringbone-wrap':16,'fit-crossbar-grip':24,'fit-static-bipod':8,
    'fit-longbridge-bipod':8
  },
  'carbine-summit':{
    'mod-hook':28,'mod-ridge':28,'mod-bark':16,
    'mod-wedge':12,'mod-brace':16,'mod-handstop':16,
    'mod-grip':24,'fit-pivot-grip':28,'fit-skiff-palm-rest':12,
    'fit-forge-handguard':12,'fit-canter-rail':12,'fit-sidecar-handstop':12,
    'fit-herringbone-wrap':12,'fit-crossbar-grip':28
  },
  'rifle-anvil':{
    'mod-trestle':12,'mod-hook':12,'mod-ridge':8,
    'fit-pivot-grip':8
  },
  'rifle-sleet':{
    'mod-trestle':12,'mod-hook':12,'mod-ridge':8,
    'fit-pivot-grip':8
  },
  'carbine-rook':{
    'mod-hook':20,'mod-ridge':16,'mod-bark':8,
    'mod-handstop':8,'mod-grip':12,'fit-pivot-grip':16,
    'fit-skiff-palm-rest':4,'fit-forge-handguard':8,'fit-canter-rail':8,
    'fit-herringbone-wrap':8,'fit-crossbar-grip':8
  },
  'rifle-hail':{
    'mod-hook':12,'mod-ridge':8,'fit-pivot-grip':8
  },
  'carbine-basin':{
    'mod-hook':28,'mod-ridge':28,'mod-bark':16,'mod-wedge':12,
    'mod-brace':16,'mod-handstop':16,'mod-grip':24,
    'fit-pivot-grip':32,'fit-skiff-palm-rest':12,'fit-forge-handguard':12,
    'fit-canter-rail':16,'fit-sidecar-handstop':12,'fit-herringbone-wrap':16,
    'fit-crossbar-grip':28
  }
};

export function gripShoe(id,grip,u,v,box){
  const stop=stops[id]?.[grip];
  if(!stop)return u;
  // Keep the original hardpoint. Longer stops need a short forward shoe
  // to support the leading end of the clamp beyond the factory rail.
  if(stop>=16)box(u+19,v-5,stop+9,6,16,0x272b2d);
  return u+stop;
}
