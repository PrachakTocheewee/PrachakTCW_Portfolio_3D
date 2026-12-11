import {cascadePoint} from './cascade-profile.js';
// Three continuous irregular spillways per tier, divided by moss-covered boulders.
export const CASCADE_LANES=3;
export function braidedPoint(tiers,tier,lane,u,v){
 const t=tiers[tier],g=(tier+v)/tiers.length,fan=Math.sin(Math.PI*g*.76),s=lane-1;
 const centre=(s*.62*(1+2.05*fan))+.15*Math.sin(g*8+s*1.4)*fan;
 const width=(.48+.16*Math.sin(g*6+lane*2))*(1+.62*fan);
 const q=cascadePoint(t,.5,v);
 return [q[0]+.20*fan*Math.abs(s)+.08*fan*Math.sin(g*9+s),q[1]+.045*Math.sin(Math.PI*v)*Math.sin(u*5+lane),q[2]+centre+(u-.5)*width];
}
export function boulderGap(tiers,tier,gap,v){
 const a=braidedPoint(tiers,tier,gap,1,v),b=braidedPoint(tiers,tier,gap+1,0,v);
 return {x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5,z:(a[2]+b[2])*.5,width:Math.max(.12,b[2]-a[2])};
}
