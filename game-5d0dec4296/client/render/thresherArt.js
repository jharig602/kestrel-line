// Thresher Auto. Lacquered red panels on a cold, rolled steel chassis.
// The interrupted brass line ties the hinged stock to the front jacket.
import {mill} from './surveyFittings.js';

const ink=0x11171a,black=0x20282b,slate=0x384348,blued=0x46545a;
const steel=0x778180,nickel=0xafb6ae,oak=0x713226,oxide=0xb9512d;
const gold=0xd39541,bronze=0x986534,ochre=0xf3b85a;

export function thresher(t,{loft,pin,stamp,trigger}){
 const {panel,box,tube,stud,attach}=t;
 const {turn}=mill(t);
 const close=t.studio&&!t.floor;
 const shell=(outline,width,color)=>panel(outline,width,color,0,false,'polymer');
 if(!attach('stock')){
   // Split heel, sprung comb and open triangular web.
   panel([[0,-49],[2,-23],[0,3],[5,8],[12,6],[15,-50],[9,-54],[3,-54]],25,black,0,false,'rubber');
   shell([[9,5],[21,7],[33,-32],[23,-51],[13,-52]],22,oak);
   shell([[15,-36],[100,-11],[123,-9],[123,-15],[49,-37],[22,-47]],15,oxide);
   panel([[25,-38],[86,-18],[96,-19],[43,-37]],16,oak);
   tube(23,-5,113,7.1,blued);
   loft([[9,6,-16,8],[14,8,-17,11.4],[86,8,-16,11.4],[107,-1,-13,9.1]],oxide,'polymer',.38);
   loft([[12,9,1,9],[21,14,1,12.5],[79,14,1,12.5],[91,7,1,10]],black,'rubber');
   shell([[21,-5],[77,-5],[88,-10],[82,-12],[26,-12]],23.7,oak);
   box(26,-9,39,1.8,24,gold);
   pin(19,-40,12,4,steel);pin(18,-5,12,2.7);
   turn([[-19,6],[-17,7,steel],[-15,6,black],[5,6,slate],[7,6.8,steel],[9,6,black]],{axis:1,x:122});
   box(123,-17,18,23,23,black);
   pin(131,-8,12.1,3.3,bronze);
   if(close){
     for(let i=0;i<8;i++)box(3,-46+i*6,5,2.6,25.7,slate);
     for(let i=0;i<4;i++)box(70+i*4,-10,2,3,24.5,ink);
     box(87,-4,9,1,22,nickel);
   }
 }

 // Stepped lower and chamfered upper. Keep plate, latch and window
 // independent so the oblique reverse side has its own relief.
 loft([[132,5,-15,10],[140,12,-16,14.8],[232,12,-16,14.8],[250,9,-15,13.7],[260,5,-11,11]],blued,'satin',.34);
 panel([[132,-10],[255,-10],[249,-23],[234,-28],[194,-28],[182,-20],[140,-20]],27.6,black);
 box(141,-10,103,2,30.2,ink);
 panel([[189,-12],[245,-12],[240,-27],[191,-27]],31,oak,0,false,'polymer');
 panel([[189,-23],[241,-23],[239,-29],[188,-29]],32.4,black);
 box(194,-26,37,1.7,33,bronze);
 for(const x of [143,185,244])pin(x,-13.6,15.9,2.9,steel);
 stamp('THRESHER',151,-3.5,15,6.5,black);
 panel([[208,5],[240,5],[238,-6],[205,-6]],2,ink,14.7);
  let actionStart=t.faces.length;
 box(211,-4,21,7,1.7,steel,15.3);
 box(228,-5,4,8,4.2,black,16.3);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
 box(204,-4,30,6,1.9,black,-15);
  actionStart=t.faces.length;
 box(212,-2,21,2,1.9,steel,-15.4);
 box(209,-4,7,6,5,slate,-16);
  for(let i=actionStart;i<t.faces.length;i++)t.faces[i].stroke=true;
 panel([[149,-14],[166,-13],[171,-18],[152,-18]],30,slate);
 pin(155,-15,16.4,3,steel);box(159,-15,9,2,31.5,gold);
 if(close){
   box(211,1.6,14,.8,1,nickel,15.9);
   box(142,7.2,53,.9,28.8,steel);
   for(let i=0;i<4;i++)box(199+i*8,-20,4,6,31.8,oxide);
   for(const x of [143,241])pin(x,1.1,15.3,2.1,steel);
 }
 // Recessed grip panels, hard heel and a clear trigger opening.
 panel([[142,-17],[169,-17],[164,-34],[147,-73],[122,-68],[133,-41],[137,-26]],21,black,0,false,'rubber');
 panel([[143,-27],[161,-28],[146,-66],[129,-63]],22.8,0x41484a,0,false,'check');
 panel([[123,-63],[148,-68],[147,-74],[119,-69]],23.1,ink);
 box(127,-68,10,1.55,23.4,bronze);
 pin(149,-32,11.8,2);pin(140,-58,11.8,2);
 panel([[156,-39],[181,-39],[183,-43],[154,-43]],11,slate);
 panel([[180,-39],[188,-20],[193,-20],[183,-43]],11,slate);
 trigger(176,-21);

 // Heat jacket. Cut the upper windows all the way through by building
 // the frame in separate pieces. A narrower dark core sits behind them.
 tube(247,0,168,9,slate);
 loft([[251,5,-17,11],[260,8,-21,12],[385,8,-21,12],[398,4,-16,12]],ink,'polymer',.47);
 loft([[252,7,3,11],[262,11,4,14],[390,11,4,14],[397,7,2,12]],black);
 loft([[259,-10,-18,11],[265,-9,-21,15.4],[382,-9,-21,15.4],[390,-12,-17,13]],black,'rubber');
 for(const s of [-1,1]){
   box(256,2,136,4,4.5,oxide,s*13.75);
   box(257,-10,135,5,4.5,oxide,s*13.75);
   for(let i=0;i<9;i++){
     const x=256+i*15.75;
     panel([[x,-6],[x+4,4],[x+11,4],[x+7,-6]],3.8,oxide,14*s,false,'polymer');
   }
 }
 if(close){
   for(let i=0;i<12;i++)box(269+9.6*i,-18.4,4,6,31.4,slate);
   box(269,-8,45,1.25,31.6,bronze);
   for(let i=0;i<3;i++)box(349+11*i,-7.8,6,.9,31.6,steel);
 }
 pin(261,-7,16,2.9,steel);pin(387,-7,16,2.9,steel);
 box(253,-15,5,21,31,black);box(396,-12,8,20,27,black);
 turn([[396,11],[399,12,black],[403,12,slate],[405,10,steel],[424,10,blued],[429,10,black],[432,10,steel]]);
 if(!attach('muzzle')){
   turn([[430,10],[432,12,slate],[435,12,bronze],[436,12.3,black],[450,12.3,slate],[452,11,steel],[452,8.7,black],[448,8.7,ink]],{ends:ink});
   for(let i=0;i<3;i++)box(437+i*4,-3,2,6,24.7,ink);
 }else tube(429,0,23,9.5,black);
 if(!attach('optic')){
   box(146,10,120,5,17,ink);
   panel([[149,14],[159,14],[157,23],[147,23]],15,slate);
   box(151,18,4,2,16,bronze);
   if(close)for(let i=0;i<14;i++)box(163+i*7,14,5,2.4,19,slate);
   panel([[385,9],[401,6],[398,22],[393,22]],12,black);
   box(392,19,5,3,13,ochre);
 }
}
