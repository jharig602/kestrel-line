// Mount-local models. Keep the centre of each front element on the existing
// optical axis so the new emitter can share the gameplay aim transform.
import {mill} from './surveyFittings.js';

const tyre=0x151a20,graphite=0x2d363f,rim=0x63747b,brass=0xe2b471;
const plum=0x70426d,blue=0x43627b,pearl=0xb6cbc9;
function nocturne(t){
 const {box,stud}=t;
 const {turn}=mill(t);
 box(11,4,0,36,16,20,graphite,3);
 box(11,10,0,29,6,22,rim,1.3);
 box(11,13,0,31,2,25,tyre,.6);
 box(7,1,0,23,17,24,0x4b5055,2);
 for(const s of [-1,1]){
  box(6,1,12*s,16,9,1.8,plum,1.2);
  for(const x of [1,6,11])box(x,1,13*s,2,6,1,pearl);
  stud(21,6,10*s,3.8,tyre);
  stud(21,6,11*s,2.3,brass);
 }
 turn([[-10,5],[-9,6.2,rim],[-6,6.2,tyre],[-3,5.3,rim],
  [17,5.3,graphite],[20,8,tyre],[27,8,blue],[28,7.4,rim],[31,7.4,plum],
  [32,8.4,rim],[35,8.4,graphite],[36,7.7,tyre],[36,5.5,brass],
  [34,5.3,tyre],[34,4,plum]],{n:t.compact?8:16,lenses:{1:[0xe479c4,4]}});
 box(5,-8,0,10,3,8,tyre,.6);
 box(5,-9.7,0,6,1,6,brass,.45);
 if(!t.compact)for(let j=0;j<10;j++){
  const a=j*Math.PI/5;
  box(24,8*Math.cos(a),8*Math.sin(a),5,1.4,1.4,graphite);
 }
}
function umbral(t){
 const {box,stud}=t;
 const {turn}=mill(t);
 turn([[-9,8],[-8,10,tyre],[-6,10,rim],[-4,9,tyre],[1,9,graphite],
  [2,10,pearl],[21,10,blue],[22,11,rim],[24,11,graphite],[26,13,tyre],
  [30,15,blue],[32,15,rim],[33,14,tyre],[35,14,brass],[36,15,tyre],
  [40,15,graphite],[41,14,rim],[41,12,tyre],[39,11,plum],[38,10,tyre]],
   {n:t.compact?10:18,lenses:{1:[0x8e6fba,10]}});
 for(let i=0;i<3;i++)turn([[4+i*5,10],[5+i*5,10.7,graphite],[7+i*5,10.7,tyre],[8+i*5,10,graphite]],{ends:false,n:t.compact?8:14});
 box(9,11,0,27,7,16,graphite,1.7);
 box(9,15,0,21,4,22,rim,1);
 for(const s of [-1,1]){
  box(10,15,s*11,26,7,3,tyre,1);
  stud(9,15,s*13,3.4,brass);
 }
 if(!t.compact)for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  box(29.5,14*Math.cos(a),14*Math.sin(a),5,2,2,graphite);
 }
}
export const infraredFittings={'fit-nocturne-ir-laser':nocturne,'fit-umbral-ir-lamp':umbral};
