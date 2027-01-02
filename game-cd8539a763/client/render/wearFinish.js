import {recoveredFinish} from './recoveredWear.js';
import {fieldEquipment,wearPatrol} from './patrolKit.js';
import {supplyPaint} from './supplyModels.js';
import {paintIndex} from './supplyPaint.js';
import {foundWear} from '../../shared/items/foundWear.js';
import {lineById} from '../../shared/items/lineSupply.js';
const hex=n=>'#'+n.toString(16).padStart(6,'0');
export function wearFinish(id){
 // Use the recovered object itself when a fitted version is available.
 const recovered=recoveredFinish(id);
 if(recovered)return recovered;
 id=foundWear[id]?.[4]||id;
 if(lineById[id]?.type!=='wearable')return null;
 const [c,a]=supplyPaint(id).map(hex);
 return {id,c,a,i:paintIndex[id][1],night:lineById[id].kind==='night',smart:lineById[id].smart};
}
// A bent profile for the head bone, in metres. The flat inventory
// silhouettes would intersect the temples and protrude through the helmet.
export function headwear(b,y,ear,eye,mask,helm){
 // Fitted pieces provide their own hardware. Suppress the old boxes
 // only in the occupied slot, keeping other equipped layers untouched.
 function legacy(part){
   if(!part||(!part.recovered&&!fieldEquipment(part.id)))return part;
   wearPatrol(b,part.id,b.bone,!!helm);
   return null;
 }
 mask=legacy(mask);ear=legacy(ear);eye=legacy(eye);
 const rubber='#1d2427',saved=b.kind;
 for(const s of [-1,1]){
   if(ear){
     const z=s*.135;
     b.bar([0,y+.108,s*.083],[-.01,y+.012,z],.016,ear.a);
     b.bar([-.012,y,s*.089],[-.012,y,z],.09+ear.i*.005,rubber);
     b.bar([-.012,y,z],[-.012,y,z+s*.018],.064+ear.i*.006,ear.c);
     b.box(-.012,y-.009,z+s*.019,.052,.015,.009,ear.a);
   }
   if(mask){
     b.box(.075,y-.103,s*.039,.094,.085,.087,mask.c,s*.37);
     b.bar([.004,y-.029,s*.086],[.133,y-.069,0],.029,mask.a);
     if(mask.i===4)b.box(.014,y-.091,s*.089,.154,.11,.027,mask.c);
     if(mask.i===3)b.bar([.116,y-.068,s*.042],[.159,y-.069,s*.063],.057,rubber);
   }
   if(eye){
     b.box(.065,y+.012,s*.089,.141,.026,.018,eye.c,.22*s);
     if(!eye.night){
       const h=.041+.011*eye.i;
       b.box(.126,y+.009-h*.5,s*.043,.038,h+.013,.091,rubber,.21*s);
       b.kind=eye.smart?4:3;b.box(.146,y+.015-h*.5,s*.043,.014,h,.079,eye.smart?'#478e90':eye.i===1?'#263339':eye.c,.21*s);b.kind=saved;
       b.box(.154,y+.008+h*.5,s*.043,.008,.006,.062,eye.a,.21*s);
     }
   }
 }
 if(ear)b.bar([0,y-.036,.145],[.154,y-.082,.039],.011,rubber);
 if(mask?.i===2)b.bar([.117,y-.065,0],[.164,y-.065,0],.077,rubber);
 if(eye){
   b.box(.137,y+.011,0,.022,.018,.035,eye.a);
   if(eye.night){
     b.box(.138,y+.023,0,.042,.077,.05,eye.c);
     b.box(.167,y+.026,0,.024,.024,.078+eye.i*.052,rubber);
     for(const z of [[0],[-.044,.044],[-.069,0,.069]][eye.i]){
       b.bar([.122,y+.01,z],[.222,y+.01,z],.066,eye.c);
       b.bar([.209,y+.01,z],[.233,y+.01,z],.071,rubber);
       b.kind=3;b.bar([.232,y+.01,z],[.236,y+.01,z],.05,'#51bdb0');b.kind=saved;
     }
   }
 }
}
