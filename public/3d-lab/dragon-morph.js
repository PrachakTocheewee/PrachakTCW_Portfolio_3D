export const DRAGON_DURATION=14;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v)};
export function dragonPose(seconds){
 const t=Math.max(0,Number.isFinite(seconds)?seconds:0),fade=1-ease((t-10)/4);
 return {rise:ease(t/2.8)*fade,stretch:ease((t-1)/4.1)*fade,details:ease((t-.7)/2.5)*fade,done:t>=DRAGON_DURATION};
}
export function dragonVertex(x,y,z,pose,time){
 const u=clamp((x+.44)/.87),a=1-u;
 return [x-2.4*a*pose.stretch,y+1.85*(.05+.95*u*u)*pose.rise,z+Math.sin(time*2.1+a*5.4)*a*a*.34*pose.stretch];
}
