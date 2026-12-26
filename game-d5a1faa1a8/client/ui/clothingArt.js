// Tailor illustrations. The dye is the midtone, with separate lighting, trim and hardware.
// Draw on a transparent canvas at the requested size. No item, price or save state lives here.
const ink = '#0c131bd9', dark = '#0c131b77', light = '#fff4d855', web = '#283137', brass = '#d1b779';
const metal = '#a7afaa';
const cuts = {
  field:     ['#658070', '#394f46', '#f5b557'],
  parka:     ['#aabac2', '#495b69', '#df7236'],
  shell:     ['#c26936', '#293f51', '#ffde8a'],
  quilted:   ['#58789a', '#273953', '#ff9b37'],
  work:      ['#997b53', '#5c4e40', '#f2c458'],
  cargo:     ['#6c7655', '#404831', '#d5b077'],
  alpine:    ['#bfccce', '#506377', '#ee823b'],
  patrol:    ['#516372', '#2e373e', '#f5b557'],
};

/**
 * Use clothingArt(ctx, canvas.width, canvas.height, { cut: 'field', dye: '#658070' }).
 * Tops use field, parka, shell or quilted. Bottoms use work, cargo, alpine or patrol.
 * Optional CSS colors dye, trim and accent set the main cloth, panels and small details.
 * A false result leaves the canvas untouched for the shop's fallback art.
 * Render once per cut, color combination and canvas size, outside the animation loop.
 */
export function clothingArt(g, w, h, { cut, dye, trim, accent }) {
  const base = Object.hasOwn(cuts,cut) && cuts[cut];
  if (!base || !(w > 0 && h > 0)) return false;
  const cloth = dye || base[0], panel = trim || base[1], tab = accent || base[2];
  const scale = Math.min(w,h)/210;
  const detail = scale >= .45;
  function paint(path, fill, edge, width = 1) {
    if (fill) { g.fillStyle=fill; g.fill(path); }
    if (edge) { g.lineWidth=width; g.strokeStyle=edge; g.stroke(path); }
  }
  const shape = (d,...colors) => paint(new Path2D(d),...colors);
  const line = (d,c=dark,t=1) => shape(d,null,c,t);
  function box(x,y,a,b,c,r=1,edge) {
    const p=new Path2D(); p.roundRect(x,y,a,b,r); paint(p,c,edge);
  }
  function stitch(d) {
    if (!detail) return;
    g.setLineDash([1.4,1.6]); line(d,light,.77); g.setLineDash([]);
  }
  function fold(x, width, stops) {
    const grad=g.createLinearGradient(x,0,x+width,0);
    stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color));
    return grad;
  }
  const drape = (x,width) => fold(x,width,[dark,'#fff9dc2c','#ffffff06','#20273322',dark]);
  function fabric(d, color, shading, inside) {
    const path=new Path2D(d);
    paint(path,color,ink,2.5);
    g.save(); g.clip(path);
    if (inside) inside();
    if (detail) {
      // Broken twill threads. Keep them fixed across swatch changes.
      for(let y=1;y<200;y+=3) {
        g.fillStyle=y%2?'#f6efcf11':'#12151e0d';
        g.fillRect(0,y,200,.82);
      }
    }
    paint(path,shading,light,2);
    g.restore();
  }
  function pair(draw) {
    for(let i=0;i<2;i++) {
      g.save();
      if (i) { g.translate(200,0); g.scale(-1,1); }
      draw(i);
      g.restore();
    }
  }
  function pocket(x,y,a,b,color,flap) {
    g.save(); g.translate(x,y);
    box(-1,2,a+2,b+1,dark,3);
    box(0,0,a,b,color,2,ink);
    box(0,0,a,b,drape(0,a),2);
    box(4,5,2,b-9,dark);
    line('M7 6V'+(b-4),light);
    box(-1,1,a+2,11,ink,2);
    box(-1,-1,a+2,10,flap,2,dark);
    stitch('M1 6H'+(a-3));
    box(a*.5-3,4,6,8,web); box(a*.5-1.5,6,3,3,brass);
    g.restore();
  }
  function zip(x,y,len) {
    box(x-2,y,4,len,ink);
    line('M'+x+' '+y+'v'+len,metal,1.3);
    box(x-2,y+1,4,5,metal,1,ink); box(x-1.4,y+5,2.8,7,tab);
  }
  function jacket() {
    const hood=cut==='parka'||cut==='shell', puffy=cut==='quilted', field=cut==='field';
    const hem=cut==='parka'?184:puffy?161:171;
    if (hood) {
      fabric('M54 46 Q55 12 79 9 Q99 2 122 9 Q145 14 146 46 L100 76Z',cloth,drape(54,92),()=>{
        shape('M62 33 Q72 14 100 15 Q128 14 138 33 L100 65Z',panel,ink,3);
        shape('M66 34 Q100 18 134 34 L100 65Z',ink);
        line('M66 27 Q100 5 134 27',light,3);
      });
      if (cut==='parka') {
        const rim='M59 38Q63 8 100 10Q137 8 141 38';
        line(rim,'#433f38',9);
        line(rim,'#bca887',7);
        g.setLineDash([1.7,2.3]); line(rim,'#f5e7c9',5); g.setLineDash([]);
      }
    }
    pair(i=>{
      // Sleeves, with turned cuffs and creases at the elbow.
      shape('M15 148 L40 154 L35 172 L12 165Z',web,ink,2);
      line('M15 161L35 167',light,2);
      fabric('M69 31 Q42 33 33 51 Q25 65 24 89 L19 99 L20 105 L12 134 L13 139 L9 151 Q21 161 41 161 L46 144 L45 138 L60 100Z',
        cloth,fold(11,48,[dark,'#ffefce38','#ffffff0a',dark,ink]),()=>{
          shape('M26 77L47 88L43 108L19 126L31 100Z','#ffffff15');
          if (!field) shape('M23 87L51 93L44 135L29 129L23 112Z',panel,dark);
          if (cut==='shell') {
            shape('M22 75L51 84L51 92L22 84Z','#fff2c2');
            shape('M20 87L49 95L48 98L19 90Z',tab);
          }
          if (puffy) for(let y=54;y<149;y+=19) {
            line('M12 '+y+'l43 12',dark,3); line('M12 '+(y+2)+'l43 12',light);
          }
          shape('M15 106L38 99L17 112M10 141L34 139L14 145M26 83L45 96L22 88',dark);
          line('M24 108L39 102M14 135L34 137M19 150L36 153',light,1.6);
          line('M15 130L34 53L50 41',light,1.8);
          if (!i) {
            g.save();g.translate(34,56);g.rotate(.24);
            box(0,0,17,18,web,3,ink);
            shape('M2 4L9 8L15 3L9 14Z',tab);
            g.restore();
          }
        });
      shape('M11 145L33 151L31 158L10 152Z',panel,ink);
      box(25,151,4,3,metal);
    });
    const body='M56 40L77 30H123L144 40Q154 65 147 102L151 132L149 139L152 '+(hem-6)+'Q100 '+(hem+6)+' 48 '+(hem-6)+'L51 139L49 132L53 102Q46 65 56 40Z';
    fabric(body,cloth,fold(48,104,[dark,'#ffffff09','#fff4d22c','#00000018','#ffffff11','#ffffff06',dark]),()=>{
      pair(()=>{
        shape('M48 56L61 94L59 124L66 185L40 185Z',dark);
        shape('M60 103L93 114L66 111M54 134L81 128L53 140M54 157L91 162L59 163','#131c2855');
        line('M54 63Q65 81 61 112L63 155',light,1.4);
      });
      if (puffy) for(let y=70;y<155;y+=20) {
        shape('M47 '+y+'q53 6 106 0v5q-53 5-106 0Z',dark);
        line('M47 '+(y+6)+'q53 6 106 0',light,2);
      }
      if (!field) {
        shape('M46 29H154V82L100 64L46 82Z',panel,dark,2);
        stitch('M50 78L100 61L150 78');
      }
      if (cut==='shell') line('M48 86L100 69L152 86','#f8eac3',4);
      box(45,hem-11,110,15,puffy?web:panel);
      stitch('M46 '+(hem-9)+'h110');
    });
    if(field||cut==='parka') {
      pair(i=>{
        pocket(55,hem-54,34,38,cloth,panel);
        if(field) pocket(60,68,30,32,cloth,cloth);
        else zip(75,78,33);
        if(i) box(63,field?58:66,22,5,tab);
      });
      box(94,48,12,hem-49,panel,2,ink); stitch('M97 52V'+(hem-4));
      for(let y=65;y<hem-4;y+=21) box(99,y,4,4,metal,2,ink);
    } else {
      pair(()=>{g.save();g.translate(76,113);g.rotate(.41);zip(0,0,33);g.restore();});
      zip(100,47,hem-49);
      if(!puffy) zip(119,82,25);
    }
    shape('M73 26Q100 18 127 26L120 53L100 60L80 54Z',ink,dark);
    box(91,30,18,7,'#c4b491');box(94,32,12,3,web);
    pair(()=>{
      fabric(hood?'M61 27Q78 35 99 49L98 66L69 55Z':field?'M72 23L98 47L82 64L65 39Z':'M73 23L99 33L99 53L72 46Z',
        hood?panel:cloth,drape(62,39),()=>{stitch('M69 33L93 49');});
      if(hood){line('M86 53L84 78',ink,2);box(82,73,4,6,tab);}
    });
    if(field||cut==='parka') zip(100,47,12);
  }
  function trousers() {
    const snow=cut==='alpine', work=cut==='work', patrol=cut==='patrol';
    const end=snow?183:174;
    pair(i=>{
      box(37,end-4,45,13,panel,2,ink);line('M39 '+(end+4)+'h39',light);
      const leg='M48 20H101V66L92 84L88 110L91 118L86 145L83 '+end+'H34L36 150L33 143L39 114L37 104L41 72L39 51Z';
      fabric(leg,cloth,fold(34,67,[ink,'#ffffff15','#fff7da38','#ffffff0a',dark,ink]),()=>{
        shape('M44 52L59 45L43 120L34 151L30 88Z',dark);
        shape('M97 63L70 48L88 79L85 111L66 110L87 119L93 130Z',dark);
        line('M81 31Q72 46 43 56',ink,3);
        line('M80 30Q71 44 43 54',light,2);
        stitch('M81 34Q71 50 44 59M45 57L39 167');
        if(snow) {
          shape('M34 139L80 149L88 139L90 186L30 185Z',panel,dark);
          line('M32 160L85 167',tab,4);
        }
        if(snow||patrol) {
          shape('M42 93L78 91L86 114L78 135L44 133L38 119Z',panel,dark);
          stitch('M43 96L76 94L83 114L77 132L46 130L40 118Z');
          if(patrol) {
            box(47,100,29,27,web,7,ink);
            for(let y=105;y<126;y+=6)line('M51 '+y+'h21',light,1.7);
          }
        } else {
          shape('M42 103Q68 96 83 107L79 134L41 130Z',work?panel:'#101c2533',dark);
          stitch('M42 107Q68 100 81 110M45 127L77 131');
        }
        shape('M31 100L71 95L33 106M32 142L66 135L40 147M86 153L50 155L85 161',dark);
        line('M39 148L60 140M51 153L76 151M43 158L53 160',light,1.3);
        if (work) line('M42 112L67 116M43 120L64 119',light);
      });
      if(!work&&!snow) {
        pocket(32,60,patrol?30:38,patrol?27:33,cloth,panel);
        if(!i) box(35,64,10,4,tab);
      } else if(snow){
        g.save();g.translate(47,58);g.rotate(.12);zip(0,0,31);g.restore();
      } else if(i) {
        box(38,60,18,37,panel,1,ink);
        box(42,51,5,20,tab);box(49,56,4,16,metal);box(38,70,18,24,cloth,1,ink);
      } else line('M44 58Q25 81 44 85',panel,6);
      line('M41 '+(end-4)+'h38',light,1.6);
    });
    shape('M89 25L109 25L105 68L100 74L90 67Z',cloth,dark);
    stitch('M93 28V62L99 68');
    box(46,12,108,19,cloth,3,ink);box(46,16,108,12,web,1,ink);
    for(const x of [53,76,116,139]) {
      box(x,11,8,22,cloth,1,ink);line('M'+(x+2)+' 13v17',light);
    }
    box(88,13,24,17,metal,2,ink);box(91,16,18,11,web);box(98,19,9,4,brass);
  }
  g.save();
  try {
    g.translate(w/2,h/2); g.scale(scale,scale); g.translate(-100,-100);
    g.lineCap='round'; g.lineJoin='round';
    if (['cargo','work','alpine','patrol'].includes(cut)) trousers();
    else jacket();
  } finally { g.restore(); }
  return true;
}
