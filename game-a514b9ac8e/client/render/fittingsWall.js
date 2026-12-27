// Shallow fittings stay on structural walls. They don't occupy floor space.
export function localWall(v,p,k) {
  const {style:s,tone,trim}=v;
  if(!s||k>.71)return false;
  const ink='#21282a',metal='#88949a',cloth='#e7dabb',oak='#73432c',red='#b33523',gold='#cb9843';
  const panel=(x,y,w,h,d,c)=>p(x,y,d/2,w,h,d,c,.14);
  const shelf=(y,c)=>panel(0,y,.964,.054,.171,c);
  const back=(c)=>panel(0,.36,.925,1.08,.051,c);
  if(['cask','bar','kitchen','pharmacy','catch','bread','dining','cafe'].includes(s)){
    back(s==='pharmacy'||s==='kitchen'?metal:oak);
    for(const y of [.52,1]){
      shelf(y,ink);
      for(let j=0;j<4;j++){
        const x=j*.203-.3,c=s==='pharmacy'?[cloth,tone,'#a55329',cloth][j]:[tone,'#314f36','#804421','#313626'][j];
        if(s==='kitchen'||s==='dining'||s==='bread'){
          for(let i=0;i<3;i++)panel(x,y+.062+i*.073,.18,.059,.15,s==='bread'?'#d7964a':cloth);
        }else{
          panel(x,y+.056,.132,.247,.142,c);
          panel(x,y+.298,.067,.079,.119,c);
          panel(x,y+.113,.129,.08,.154,j%2?cloth:gold);
        }
      }
    }
  }else if(['power','engine','winch','hydraulic','slurry','drain','water','fuel','pump','copper','vat','cold','cable','catwalk'].includes(s)){
    back(ink);
    for(const j of [-1,1]){
      const x=j*.252;
      panel(x,0,.118,1.69,.122,s==='cold'?cloth:tone);
      for(const h of [.31,.87,1.45])panel(x,h,.16,.074,.157,metal);
    }
    panel(0,.85,.69,.113,.102,tone);
    panel(0,.78,.27,.27,.135,red);
    panel(0,.86,.35,.065,.164,gold);panel(0,.733,.06,.33,.167,gold);
  }else if(['chart','inspection','watch','postal','archive','weigh','rail','clock','ticket','timing','terrazzo','court','assay','survey'].includes(s)){
    back(oak);
    if(s==='postal'||s==='archive'||s==='ticket'){
      for(let j=0;j<3;j++)for(let a=0;a<3;a++){
        const x=(j-1)*.276,h=.45+a*.32;
        panel(x,h,.234,.261,.096,tone);
        panel(x,h+.115,.169,.082,.113,cloth);
      }
    }else{
      panel(0,.421,.816,.935,.077,cloth);
      for(let i=0;i<5;i++)panel(.15*Math.sin(k+i),.492+i*.166,.421,.128,.094,i===1?red:tone);
      panel(-.303,.481,.033,.774,.108,gold);
    }
  }else if(['timber','tools','service','saw','ski','canoe','ropes','slip','skate','crusher','explosive','rescue','camp'].includes(s)){
    back(s==='camp'||s==='timber'?oak:ink);
    for(let j=-1;j<=1;j++){
      const x=j*.253;
      panel(x,.19,.071,1.17,.094,j===0?cloth:gold);
      panel(x,s==='canoe'?.18:1.09,s==='canoe'?.163:.224,s==='canoe'?.426:.184,.131,j===0?red:tone);
      panel(x,.57,.113,.102,.143,metal);
    }
  }else if(['laundry','spa','hotel','suite','lobby','hearth','pelt','pine','rug','den'].includes(s)){
    if(s==='laundry'||s==='spa'){
      panel(0,1.22,.96,.055,.146,metal);
      for(let i=-1;i<=1;i++){panel(i*.31,.61,.274,.69,.114,i===0?tone:cloth);panel(i*.31,.7,.28,.064,.125,gold)}
    }else if(k<.39){
      back(oak);panel(0,.417,.82,.95,.084,tone);
      panel(0,.47,.691,.84,.097,'#3a4d53');
      for(let i=0;i<4;i++)panel(-.098,.56+i*.109,.49-i*.112,.118,.119,'#618276');
      panel(.16,1.05,.148,.15,.122,cloth);
    }else{
      panel(0,.05,.947,1.52,.062,tone);
      for(let i=-1;i<=1;i++)panel(i*.298,.11,.046,1.42,.089,oak);
      panel(0,1.02,.186,.38,.146,'#f0c985');
      for(const y of [.99,1.4])panel(0,y,.237,.064,.16,gold);
    }
  }else return false;
  return true;
}
