// Tailor illustrations. The dye is the midtone, with separate lighting, trim and hardware.
// Draw on a transparent canvas at the requested size. No item, price or save state lives here.
const ink = '#0c131bd9', dark = '#0c131b77', light = '#fff4d855', web = '#283137', brass = '#d1b779';
const metal = '#a7afaa';
// Keep the same materials on the fitting figure and on the moving raid model.
import { materials } from '../render/cloth.js';

export function clothingArt(g, w, h, id, cloth, hawk=false, print=null) {
  const {panel,tab,pattern,cut:design} = hawk&&!id.startsWith('feet-')?{...materials(id),panel:'#2c3949',tab:'#c6b998'}:materials(id);
  const cut = design || ({'coat-ferry':'parka','coat-mill':'rigger','legs-ferry':'cargo','legs-mill':'freight','feet-mill':'mountain','coat-ranger':'parka','legs-logger':'cargo','feet-marsh':'felt'})[id] || id.split('-')[1], boots = id.startsWith('feet-');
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
    // Broken patches follow the cut of the main fabric. Leave leather,
    // fasteners and contrasting pocket panels untouched.
    if(!boots && color===cloth){
      for(let row=0;row<7;row++)for(let col=0;col<5;col++){
        const x=col*47+Math.sin(row*7+col)*11,y=row*34+Math.cos(col*4+row)*13;
        g.save();g.translate(x,y);g.rotate(.42*Math.sin(row+col*3));
        if(hawk){
          const d=print==='talon'?'M-23 0L-10 -17L15 -12L5 -3L20 3L-5 8Z':print==='reedbank'?'M-9 20L2 -24L3 9L12 -15L6 19Z':print==='meridian'?'M-18 -9H7V-3H21V4H-3V1H-18Z':'M-18 3L4 -9L13 -5L3 3Z';
          shape(d,'#05152268');g.translate(18,12);shape(d,'#e4ecde48');g.restore();continue;
        }
        shape('M-17 1Q-14 -7 -4 -6L3 -12L17 -9L10 -4L18 2L4 7L-2 3L-12 8Z','#0e181942');
        shape('M3 11L13 6L20 9L27 2L30 9L21 16L14 13L9 17Z','#f0e6bb2b');
        g.restore();
      }
    }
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
    const hood=cut==='parka'||cut==='smock', rigger=cut==='rigger', field=cut==='issue';
    const hem=cut==='parka'?184:rigger?161:171;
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
          if(hawk){box(31,52,21,23,panel,3);line('M33 57L41 63L50 57M35 64L41 69L48 64',tab,2.5);}
          if (!field) shape('M23 87L51 93L44 135L29 129L23 112Z',panel,dark);
          if (cut==='smock') {
            shape('M22 75L51 84L51 92L22 84Z',tab);
            shape('M20 87L49 95L48 98L19 90Z',tab);
          }
          if (rigger) for(let y=54;y<149;y+=19) {
            line('M12 '+y+'l43 12',dark,3); line('M12 '+(y+2)+'l43 12',light);
          }
          shape('M15 106L38 99L17 112M10 141L34 139L14 145M26 83L45 96L22 88',dark);
          line('M24 108L39 102M14 135L34 137M19 150L36 153',light,1.6);
          line('M15 130L34 53L50 41',light,1.8);
          if (cut==='smock') {
            box(31,54,17,17,panel,3);
            box(37,56,5,13,tab); box(33,60,13,5,tab);
          } else if (!i) {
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
      if (rigger) for(let y=70;y<155;y+=20) {
        shape('M47 '+y+'q53 6 106 0v5q-53 5-106 0Z',dark);
        line('M47 '+(y+6)+'q53 6 106 0',light,2);
      }
      if (!field) {
        shape('M46 29H154V82L100 64L46 82Z',panel,dark,2);
        stitch('M50 78L100 61L150 78');
      }
      if (cut==='smock') line('M48 86L100 69L152 86',tab,4);
      box(45,hem-11,110,15,rigger?web:panel);
      stitch('M46 '+(hem-9)+'h110');
    });
    if(id==='coat-ferry') {
      pair(()=>{
        shape('M44 49L60 43L96 65V89L55 75L38 82Z',panel,ink);
        line('M41 73L55 67L95 81',tab,5);stitch('M44 78L55 72L94 86');
        box(49,155,46,6,tab);
      });
    }
    if(id==='coat-mill') {
      shape('M66 43L82 50L136 150H117Z',panel,ink);
      stitch('M74 49L126 146');box(93,89,19,15,tab,2,ink);box(97,93,11,7,web);
      pocket(111,62,28,25,panel,tab);
    }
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
      if (rigger) pair(()=>{
        shape('M60 39L70 35L81 126H72Z',panel,ink);
        box(67,80,14,13,tab,2,ink);box(70,83,8,7,web);
        pocket(59,119,29,30,cloth,panel);
      });
      if(!rigger) zip(119,82,25);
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
    const freight=cut==='freight', work=cut==='carpenter', cargo=cut==='cargo';
    const end=freight?183:174;
    pair(i=>{
      box(37,end-4,45,13,panel,2,ink);line('M39 '+(end+4)+'h39',light);
      const leg='M48 20H101V66L92 84L88 110L91 118L86 145L83 '+end+'H34L36 150L33 143L39 114L37 104L41 72L39 51Z';
      fabric(leg,cloth,fold(34,67,[ink,'#ffffff15','#fff7da38','#ffffff0a',dark,ink]),()=>{
        shape('M44 52L59 45L43 120L34 151L30 88Z',dark);
        shape('M97 63L70 48L88 79L85 111L66 110L87 119L93 130Z',dark);
        line('M81 31Q72 46 43 56',ink,3);
        line('M80 30Q71 44 43 54',light,2);
        stitch('M81 34Q71 50 44 59M45 57L39 167');
        if(freight) {
          shape('M34 139L80 149L88 139L90 186L30 185Z',panel,dark);
          line('M32 160L85 167',tab,4);
        }
        if(freight||cargo) {
          shape('M42 93L78 91L86 114L78 135L44 133L38 119Z',panel,dark);
          stitch('M43 96L76 94L83 114L77 132L46 130L40 118Z');
          if(cargo) {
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
      if(cargo) {
        pocket(30,59,38,34,cloth,panel);
        if(!i) box(35,64,10,4,tab);
      } else if(freight){
        pocket(26,51,40,39,cloth,panel);
        pocket(29,93,26,28,cloth,panel);
        box(26,62,40,4,tab);
      } else if(!work) {
        stitch('M48 60L44 94');
      } else if(i) {
        box(38,60,18,37,panel,1,ink);
        box(42,51,5,20,tab);box(49,56,4,16,metal);box(38,70,18,24,cloth,1,ink);
      } else line('M44 58Q25 81 44 85',panel,6);
      if(id==='legs-ferry') {
        shape('M40 98L83 111L79 171H41Z',panel,ink);
        line('M42 106L81 118M43 159H78',tab,4);
        stitch('M45 115V153');
      }
      if(id==='legs-mill') {
        box(52,100,31,37,panel,6,ink);
        for(const y of [106,114,122,130])box(55,y,25,3,tab);
        box(40,150,40,9,panel,2,ink);
      }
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
  function pairOfBoots() {
    const felt=cut==='felt', peak=cut==='mountain', color=panel;
    pair(()=>{
      const top=id==='feet-ferry'?89:felt?23:peak?36:59;
      fabric('M43 '+top+'H88L87 123L95 149Q99 168 78 171H25Q7 168 12 150Q15 141 33 132L41 112Z',
        color,drape(18,77),()=>{
          box(9,top,85,14,felt?'#afa38c':web,3);
          shape('M13 147Q30 130 56 151L86 138L98 144V173H10Z',web,ink,2);
          shape('M11 157H97V171H11Z','#161b20');
          line('M17 155H91',peak?tab:light,3);
          for(let x=20;x<93;x+=12) box(x,164,6,8,web);
          if(felt) {
            line('M37 86L89 79M32 125L88 109',web,10);
            box(60,77,12,12,metal,1,ink);box(63,80,6,6,web);
            stitch('M72 40L75 135');
          } else {
            shape('M45 73H71L60 132L35 137Z',dark);
            for(let y=top+22;y<125;y+=12) {
              line('M45 '+y+'l21 9M66 '+y+'l-21 9',tab,3);
              box(68,y,5,5,metal,2,ink);
            }
            if(peak) { box(73,61,11,40,web,3); box(76,64,5,12,tab); }
          }
          if(id==='feet-ferry') {
            line('M17 154H91',tab,7);line('M75 102L62 141',tab,5);
          }
          if(id==='feet-mill') {
            shape('M13 151Q20 126 44 131L52 153Z',metal,ink);box(40,77,49,10,web,2,ink);
            box(55,76,16,12,metal,2,ink);box(59,79,9,6,web);
          }
          line('M20 146L34 140L48 146',light,2);
        });
    });
  }
  g.save();
  try {
    g.translate(w/2,h/2); g.scale(scale,scale); g.translate(-100,-100);
    g.lineCap='round'; g.lineJoin='round';
    if (boots) pairOfBoots();
    else if (id.startsWith('legs-')) trousers();
    else jacket();
    if (pattern) {
      if (boots) pair(() => {
        box(43,107,34,9,panel,2,ink);
        box(47,109,9+pattern*2,4,tab);
        for(let i=0;i<pattern%3+1;i++) line('M47 '+(97-i*6)+'l20 -3',tab,2.6);
      });
      else if (id.startsWith('legs-')) pair(() => {
        pocket(46,64,34,23+pattern*2,panel,tab);
        box(48,112,31,14+pattern*1.5,panel,4,ink);
        stitch('M51 118h23');
        box(52,116,pattern*3,3,tab);
      });
      else {
        if (cut==='rigger') {
          line('M63 36L83 112M137 36L117 112',panel,10);
          stitch('M64 36L84 112M138 36L118 112');
        }
        pair(()=>{box(55,51,34,6+pattern,panel,1,ink);box(58,53,8+pattern*3,3,tab);});
        box(112,74,19,20,panel,3,ink);
        if(cut==='smock'){box(119,77,5,14,tab);box(114,82,15,5,tab);}
        else for(let i=0;i<pattern%3+1;i++)line('M115 '+(78+i*4)+'l6 3l6 -3',tab,2);
      }
    }
  } finally { g.restore(); }
  return true;
}

// All three layers use the same drawings as the swatch cards. The figure is 240 × 480.
export function dressed(g, [coatColor,legColor,coat,legs,boots,side,top,lower], width, height) {
  function layer(id,color,x,y,w,h) {
    g.save(); g.translate(x,y); g.scale(w/210,h/210);
    clothingArt(g,210,210,id,color,side==='hawk',id===coat?top:lower);
    g.restore();
  }
  function shape(d,c,outline=ink,width=2) {
    const p=new Path2D(d);
    g.fillStyle=c;g.fill(p);g.strokeStyle=outline;g.lineWidth=width;g.stroke(p);
  }
  const shade=g.createLinearGradient(85,0,155,0);
  for(const [i,c] of ['#141e26','#444e51','#1b222c','#101720'].entries()) shade.addColorStop(i/3,c);
  g.save(); g.scale(width/240,height/480);
  g.fillStyle='#08101888';g.beginPath();g.ellipse(120,460,96,9,0,0,7);g.fill();
  layer(boots,null,34,356,172,129);
  layer(legs,legColor,25,197,190,246);
  for(const i of [0,1]) {
    g.save();if(i){g.translate(240,0);g.scale(-1,1);}
    shape('M28 210L50 217L54 244L51 257L45 257L41 246L41 266L31 267L20 254L20 232Z',shade);
    shape('M25 233L41 239L38 251L24 246Z',web);
    g.restore();
  }
  layer(coat,coatColor,8,54,224,207);
  // Knit cap, wraparound snow goggles and cloth face covering.
  shape('M93 46Q89 16 118 14Q148 14 147 44L144 68L136 86L119 94L101 85L94 67Z',shade);
  shape('M89 45Q90 12 120 12Q150 12 151 45Z',shade);
  shape('M88 36Q119 32 152 36L151 48Q120 44 89 48Z','#394347');
  for(let x=92;x<150;x+=4) shape('M'+x+' 37v7',ink,dark,1);
  shape('M89 48Q120 42 151 48L145 65L128 67L120 61L112 67L95 65Z','#182534','#0b1116',4);
  shape('M93 49L117 48L110 61L98 60Z','#879998',web);
  shape('M124 48L148 49L142 60L130 61Z','#5e777e',web);
  shape('M95 51L108 50L101 57Z','#d3ded4','transparent');
  shape('M96 67L120 62L143 67L136 85L120 91L103 85Z',shade);
  shape('M102 72L119 68L137 72L119 71Z',light,'transparent');
  g.restore();
}
