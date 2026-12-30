// Staff House. Blackened timber and ochre dormitory shutters, a bank
// of letter slots below the dispatch hatch, and a laundry vent in the gable.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,cream,iron,sunshade} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {gable,flue} from './resortTimber.js';

const timber='#533a2b',cedar='#966143',ochre='#ce8e41',slate='#3f484e',red='#963c31';
export function resortStaff(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=3.521,F=z+d/2;
  faces(map,p,a,h,cedar,timber,cream,f=>{
    const {front,trim,bays,L,turn}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays){
      if(!door&&!glass){
        trim(u,.082,.111,width-.027,.401,.151,'#8d8174');
        if(width>=2)for(const k of sides)trim(u+k*(width/2-.161),.178,.093,.103,1.942,.154,timber);
      }
      if(glass&&!turn){
        // A shutter only fits on a full masonry pier, never across a doorway.
        const s=u<0?-1:1;
        trim(u+s*.895,.669,.157,.524,1.241,.131,ochre);
        for(let i=0;i<6;i++)trim(u+s*.895,.762+i*.193,.223,.463,.042,.073,timber);
      }
    }
    trim(0,2.254,.13,L+.284,.204,.221,timber);
    trim(0,3.239,.13,L+.217,.126,.209,cream);
    if(!front)light(model,f,0,2.55,5.461,.527,5,1,timber,'#4a646c');
    if(front){
      trim(4.72,.718,.137,2.752,1.107,.176,iron);
      for(let i=-2;i<=2;i++)for(const j of [0,1]){
        const u=4.72+i*.53,v=.763+j*.519;
        trim(u,v,.243,.492,.469,.096,(i+j)%3?red:ochre);
        trim(u,v+.27,.309,.307,.051,.045,iron);
        trim(u+.095,v+.083,.309,.126,.081,.033,cream);
      }
    }
  });
  board(a,'STAFF  HOUSE',2.531,.46,5.673,.563,timber);
  sunshade(model,x+.467,F,2.427,4.652,1.251,red,cream);
  const H=gable(a,h,.418,slate,timber,cedar);
  for(const s of sides){
    const Z=z+s*(d/2+.147);
    box(model.panes,x,h+.324,Z,2.481,1.512,.125,'#354146');
    for(let j=0;j<=6;j++)box(bits,x,h+.282+j*.251,Z+s*.102,2.624,.108,.174,ochre);
    for(const k of sides){
      box(bits,x+k*1.327,h+.245,Z+s*.082,.167,1.713,.198,timber);
      bits.limb([x+k*1.363,h+.3,Z],[x+k*3.384,h+1.712,Z],.143,timber);
    }
  }
  flue(model,x+1.422,H-.718,z-3.472,1.207,'#aa7860',iron);
  return model;
}
