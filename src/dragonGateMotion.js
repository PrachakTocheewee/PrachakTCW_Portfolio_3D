// SVG user-space animation: avoid nested CSS transform compositing on WebKit.
export const DRAGON_DURATION = 8800;
export const DRAGON_FRAME_MS = 1000 / 30;
const lerp = (a,b,t) => a+(b-a)*t;
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
function sample(keys,t) {
  const i=keys.findIndex(k=>k[0]>=t);
  if(i<=0) return (i===0?keys[0]:keys.at(-1)).slice(1);
  const a=keys[i-1], b=keys[i], p=(t-a[0])/(b[0]-a[0]);
  return a.slice(1).map((v,j)=>lerp(v,b[j+1],p));
}
export function dragonFrame(elapsed,origin={},still=false) {
  const t=clamp(Number.isFinite(elapsed)?elapsed/DRAGON_DURATION:0,0,1);
  const x=Number.isFinite(origin.x)?origin.x:400, y=Number.isFinite(origin.y)?origin.y:184;
  const koi=sample([[0,x,y,-70,1,1],[.28,400,65,-90,1,1],[.43,400,-4,-90,.7,0],[1,400,-4,-90,.7,0]],t);
  const creature=sample([[0,400,0,.15,0],[.32,400,0,.15,0],[.47,405,0,.8,1],[.68,515,-10,.85,1],[.93,685,-75,.55,.8],[1,750,-125,.4,0]],t);
  const flash=sample([[0,0],[.25,0],[.4,1],[.55,0],[1,0]],t)[0];
  if(still) return {koi:[x,y,0,1,0],creature:[400,70,1.1,t===1?0:1],flash:0,done:t===1};
  return {koi,creature,flash,done:t===1};
}
