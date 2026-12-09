// Eligible, visible garden time only. A rare encounter waits for an idle
// moment, rather than interrupting a scheduled performance.
export function createRareDragonClock(random=Math.random){
 let age=0,next=delay();
 function delay(){const n=random();return 360+240*(Number.isFinite(n)?Math.max(0,Math.min(1,n)):.5)}
 function tick(dt,{eligible=true,busy=false}={}){
  if(!eligible||!Number.isFinite(dt)||dt<=0)return false;
  age=Math.min(next,age+dt);
  if(age<next||busy)return false;
  age=0;next=delay();return true;
 }
 return {tick,reset(){age=0;next=delay()},snapshot:()=>({age,next})};
}
