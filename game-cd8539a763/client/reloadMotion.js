// Shared contact times for the hands and the sound mixer. t is raw simulation
// progress. cycle is the fraction reserved for cycling an empty action.
export const RELEASE=.16, SEAT=.65, CYCLE=.72, PULL=.78, CLOSE=.87, FEED=.76;
export function reloadTime({t,cycle=0}) {
  if (!cycle) return t;
  const split=Math.max(.001,1-cycle);
  return t<split ? CYCLE*t/split : CYCLE+(1-CYCLE)*(t-split)/(1-split);
}
const box=[[0,'reach'],[RELEASE,'release'],[SEAT,'seat'],[CLOSE,'grip']];
const loose=[[0,'reach'],[.42,'guide'],[FEED,'feed']];
const strokes=[[PULL,'pull'],[CLOSE,'close']];
const boxCycle=[...box.slice(0,3),...strokes];
const looseCycle=[...loose.map(([at,name])=>[at*CYCLE,name]),...strokes];
const latch=[...loose,[CLOSE,'latch']];
const heldOpen=looseCycle.slice(0,3);
const delayedLatch=[...heldOpen,[CLOSE,'latch']];
export function reloadEvents(shells,cycling,opens=false,more=false) {
  if (opens) return more ? (cycling?heldOpen:loose) : (cycling?delayedLatch:latch);
  return shells ? (cycling?looseCycle:loose) : (cycling?boxCycle:box);
}
