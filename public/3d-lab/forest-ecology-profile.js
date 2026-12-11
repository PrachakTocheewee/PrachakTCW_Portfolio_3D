import {pondBedY,WATER_LEVEL,pondRadius} from './forest-water-profile.js';
export function ecologyCounts(quality){return {medaka:quality==='Low'?4:quality==='High'?10:6,frogs:quality==='Low'?1:2,turtles:1,deer:quality==='Low'?0:1};}
// Stay in the eastern shallow-water habitat; never enter the koi/dragon lane.
export function medakaPosition(p,i,t){
 const a=.32+.26*Math.sin(t*.18+i*.68)+i*.081,r=.81+.045*Math.sin(t*.27+i*1.9),x=p[0]+Math.cos(a)*r*p[2],z=p[1]+Math.sin(a)*r*p[3];
 const y=Math.min(WATER_LEVEL-.055,Math.max(pondBedY(x,z,p)+.045,WATER_LEVEL-.14-.025*Math.sin(t*1.6+i)));
 return {x,y,z};
}
export function turtlePosition(p,t){
 const a=1.11+.16*Math.sin(t*.045),r=.85+.018*Math.sin(t*.085),x=p[0]+Math.cos(a)*p[2]*r,z=p[1]+Math.sin(a)*p[3]*r;
 return {x,y:WATER_LEVEL-.018,z};
}
export function deerPosition(t){return {x:15.2+1.15*Math.sin(t*.08),z:-9.0+1.35*Math.cos(t*.08)};}
