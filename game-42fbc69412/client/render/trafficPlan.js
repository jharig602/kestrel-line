// Household fleet, 2022 NHTS table 6-4. Reweight just the four supported
// categories. Commercial slots, service vehicles and wrecks stay separate.
// https://nhts.ornl.gov/media/2022/pub/2022_NHTS_Summary_Travel_Trends.pdf
export const household={car:446,suv:302,pickup:161,minivan:47};
// 2025 model-year market shares in tenths of a percent. Passenger, SUV
// and pickup columns from iSeeCars. Minivans use the all-vehicle series.
// https://www.iseecars.com/most-popular-car-colors-study
const colors=['white','black','gray','blue','silver','red','green','brown','beige','orange','yellow','gold','purple'];
const paintWeights={
  car:[212,237,284,99,74,71,10,1,5,2,2,0,1],
  suv:[251,234,219,95,89,68,29,5,5,3,1,1,0],
  pickup:[336,234,192,63,73,76,10,9,3,4,0,0,0],
  minivan:[257,234,229,91,84,70,22,4,4,3,1,0,0]
};
const finishes={
  white:['#e8e7dd','#e3e7ea','#f5f1e4'],black:['#14181e','#1d2226','#19181c'],
  gray:['#49505a','#747474','#565e63'],blue:['#123c68','#29597c','#243456'],
  silver:['#adb6bb','#b8b9b7','#adb0ae'],red:['#ae2017','#912426','#841f1a'],
  green:['#264938','#34564c'],brown:['#73503d'],beige:['#cebd9d'],orange:['#c24c18'],
  yellow:['#e6b53b'],gold:['#bb944a'],purple:['#54355f']
};
// Allocate integer counts in each district by largest remainder. A stable
// shuffled order changes neither the map, collision nor the simulation RNG.
export function allocate(weights,count){
  const sum=Object.values(weights).reduce((a,b)=>a+b,0);
  const rows=Object.entries(weights).map(([name,w])=>({name,n:Math.floor(count*w/sum),residue:count*w%sum}));
  const remaining=count-rows.reduce((n,r)=>n+r.n,0);
  rows.sort((a,b)=>b.residue-a.residue);
  for(let i=0;i<remaining;i++)rows[i].n++;
  return rows.flatMap(({name,n})=>Array(n).fill(name));
}
function shuffle(list,seed){
  const out=list.slice();
  for(let i=out.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=Math.floor(seed/4294967296*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
export function trafficPlan(map){
  const plan=new Map(),slots=[];
  for(const f of map.fittings||[]){
    if(!['sedan','saloon','pickup'].includes(f.kind)||!(f.motor||f.roadside))continue;
    if(map.id==='checkpoint'&&((f.x===144&&f.y===68)||(f.x===64&&f.y===67))){
      plan.set(f,{...f,body:'patrol',color:'white',livery:'#e6ebe6'});continue;
    }
    slots.push(f);
  }
  const seed=[...map.id].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,204);
  const ordered=shuffle(slots.sort((a,b)=>a.y-b.y||a.x-b.x),seed);
  const types=allocate(household,slots.length);
  // Long bays take the longest vehicles first. Original slot size stays
  // authoritative even when a short bay needs the compact pickup.
  ordered.sort((a,b)=>Math.max(b.w,b.h)-Math.max(a.w,a.h));
  let n=0;
  for(const body of ['pickup','minivan','suv','car']){
    const count=types.filter(t=>t===body).length;
    const weights=Object.fromEntries(colors.map((c,i)=>[c,paintWeights[body][i]]));
    const paints=shuffle(allocate(weights,count),seed+137*n);
    for(const color of paints){
      const f=ordered[n++],variants=finishes[color];
      // Only side-by-side bays have room to park nose-out. Leave parallel
      // kerb parking, roadside vehicles and service traffic facing as mapped.
      const parked=f.motor&&slots.some(q=>q!==f&&q.motor&&q.z===f.z&&q.w===f.w&&q.h===f.h&&
        (f.h>f.w?q.y===f.y&&Math.abs(q.x-f.x)<=6:q.x===f.x&&Math.abs(q.y-f.y)<=6));
      plan.set(f,{...f,body,color,parked,livery:variants[(n+seed)%variants.length]});
    }
  }
  return plan;
}
