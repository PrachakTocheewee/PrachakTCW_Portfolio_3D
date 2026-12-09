// The exploration clock excludes pauses, hidden tabs and offscreen intervals.
export function createActivityClock(){
 let previous=null,active=false;
 return {reset(){previous=null;active=false},sample(now,visible,playing){
 const running=Boolean(visible&&playing&&Number.isFinite(now));
 const delta=running&&active&&previous!==null?Math.max(0,(now-previous)/1000):0;
 previous=Number.isFinite(now)?now:null;active=running;return delta;
 }};
}
export function initialGardenQuality(saved){return ['Low','Medium','High'].includes(saved)?saved:'Medium'}
