import {forestSourceHill,riverLocation} from './forest-water-profile.js';
// A continuous raised garden landscape with an exact elliptical pond opening.
// Shore and bridge approaches remain level. Rounded mounds rise toward the woodland.
const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function shoreRadius(x,z,p){return Math.hypot((x-p[0])/p[2],(z-p[1])/p[3]);}
export function gardenSurfaceHeight(x,z,p){
 const r=shoreRadius(x,z,p);if(r<=1+1e-9)return 0;
 const shore=smooth(r,1.04,1.35),approach=smooth(Math.abs(x-p[0]),1.5,3.8);
 const edge=Math.max(Math.abs(x)/15,Math.abs(z)/14);
 const mounds=.24+.18*Math.sin(x*.56+z*.25)+.15*Math.cos(z*.63-x*.19)+.10*Math.sin(x*.94-z*.44);
 const upland=smooth(edge,.70,1.25)*(.40+.28*Math.cos(x*.27-z*.18));
 const hills=smooth(edge,1.15,2.5)*(1.7+.9*Math.sin(x*.13+z*.08)+.65*Math.cos(z*.18-x*.07));
 const terrain=shore*(approach*Math.max(0,mounds+upland)+hills),river=shore*forestSourceHill(x,z,p);
 const q=riverLocation(x,z,p),channel=(1-smooth(q.longitudinal,.5,2.5))*(1-smooth(q.lateral,q.c.width*.48,q.c.width*.5+1.2));
 return Math.max(terrain,river)*(1-channel)+river*channel;
}
export function terrainVertex(p,angle,t){
 const a=Math.cos(angle),b=Math.sin(angle),inner=1/Math.hypot(a/p[2],b/p[3]),r=inner+(64-inner)*Math.pow(t,1.65);
 const x=p[0]+a*r,z=p[1]+b*r;return [x,gardenSurfaceHeight(x,z,p),z];
}
