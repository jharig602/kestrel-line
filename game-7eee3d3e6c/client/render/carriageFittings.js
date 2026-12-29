// Both fittings share the existing rail coordinates and light direction.
// Build separate surfaces per mount since a pistol scales its complete light.
import {mill} from './surveyFittings.js';
export const carriageSupply={
  'fit-carriage-torch':carriage,
  'fit-sidecar-handstop':sidecar
};
const oxide=0x22292d,ink=0x14191c,black=0x31363a,slate=0x46545c;
const steel=0x647076,alloy=0x969fa0,ring=0xbaa16a;
function cam(t,x,y,r,c){
  t.stud(x,y,11.93,r,c);
  t.box(x,y,14.41,1.19*r,.66,.18,ink);
}

// Recessed reflector inside a rolled steel bezel. The copper heat ring,
// battery cap, switch, crossbolt and lock lever sit on the two long flats.
function carriage(t,L,c,a){
  const {turn}=mill(t),{box}=t;
  // Low tail switch clears the belt boxes at the existing rear stop.
  turn([[-9,3.22],[-8.42,4.14,black,'rubber'],[-5.66,4.14,oxide,'rubber'],
    [-5.2,3.75,steel],[1.81,3.75,ink],[3.87,9.83,c],[5.76,9.83,c],
    [6.25,8.98,slate],[22.65,8.98,slate],[23.16,9.63,steel],[25.2,9.63,oxide],
    [26.91,10.27,black],[30.27,12.45,c],[32.26,12.45,ring],[33,11.69,black],
    [35.72,11.69,oxide],[36.16,12.38,steel],[42.97,12.38,c],
    [45.2,11.78,slate],[45.2,10.84,alloy],[43.97,10.48,ink],
    [42.16,10.21,steel],[41.47,9.48,0xd4c4a4]],{n:16,lenses:{1:[0xffefc7,9.48]}});
  for(const x of [27.44,39.33,41.72]){
    const r=x<30?11.84:12.45;
    turn([[x,r-1],[x+.17,r,slate],[x+.78,r,black],[x+1,r-1,oxide]],{ends:false,n:16});
  }
  box(10.74,5.36,0,25.06,9.85,17.48,black,2.58);
  box(11.19,9.72,0,23.17,3.13,15.3,steel,.94,'satin');
  box(10.92,10.78,0,17.55,2.62,11.09,a,.83,'rubber');
  for(let i=0;i<4;i++)box(5.58+i*3.47,12.02,0,1.52,.66,9.53,black,.26,'rubber');
  box(9.29,1.61,9.19,16.37,9.11,5.11,oxide,1.74);
  box(12.23,1.87,12.37,14.86,3.49,1.54,c,1.28,'satin');
  cam(t,6.39,1.82,3.41,alloy);
  box(11.34,.19,-8.65,15.48,6.61,1.68,ink,1.69);
  box(11.56,.19,-9.36,12.52,3.28,.81,steel,1.18);
  box(16.04,.19,-9.87,1.19,2.44,.34,a,.32);
}

// A short hooked stop with a relieved rear edge. Only the upper blade
// spans the full rail, keeping the projecting heavy cases clear beneath it.
function sidecar(t,L,c,a){
  const {box,panel,tape}=t,base=-25-54/Math.hypot(6,22);
  box(14.5,4.25,0,29,2.5,22.02,steel,.84,'satin');
  box(15.93,.42,.15,25.92,8.66,22.7,oxide,1.67);
  box(16.57,-3.88,0,23.17,7.19,22.56,c,1.75);
  panel([[6.16,-7.26],[15.21,-23.72],[25.91,-24.23],[27.28,-4.76],[8.04,-4.76]],0,19.81,c,1.32);
  panel([[11.22,-9.03],[17.75,-20.46],[22.79,-20.46],[23.22,-9.03]],0,20.78,black,.69);
  tape(8.42,-7.58,16.83,-23.83,0,4.86,21.62,ink,'rubber');
  for(let j=0;j<3;j++)tape(5.85+2.62*j,-10.24-j*5.11,9.41+j*2.62,-11.97-5.11*j,0,2.36,22.39,slate,'rubber');
  box(19.79,base+2.53,0,16.39,5.06,22.74,oxide,1.77,'rubber');
  box(21.52,base+2.13,11.07,7.83,1.93,1.04,a,.73);
  cam(t,10.36,-1.31,3.83,ring);
  cam(t,22.96,-1.67,3.12,steel);
  box(14.91,.16,-11.24,12.34,1.84,.52,steel,.51);
}
