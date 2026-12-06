// Keep all six koi visible; reduce refresh rate and decorative effects instead.
export function pondInterval({saver=false,maximum=false}={}){return 1000/(saver?15:maximum?240:60)}
export function pondFrame(previous,now,interval,lastPaint=previous){
 if(!Number.isFinite(now)||!Number.isFinite(interval)||interval<=0)return {paint:false,last:previous,dt:0};
 if(previous===null||now<previous)return {paint:true,last:now,dt:0};
 const elapsed=now-previous;
 if(elapsed+0.2<interval)return {paint:false,last:previous,dt:0};
 return {paint:true,last:Math.min(now,previous+Math.floor((elapsed+0.2)/interval)*interval),dt:Math.max(0,Math.min(.1,(now-lastPaint)/1000))};
}
export function safePoint(x,y){return Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null}
