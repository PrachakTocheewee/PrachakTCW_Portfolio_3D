// One scene unit = one metre. Shared bed, swimming and headwater profiles.
export const WATER_LEVEL=-.055;
export const MAX_POND_DEPTH=3;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function pondRadius(x,z,p){return Math.hypot((x-p[0])/p[2],(z-p[1])/p[3])}
export function pondDepth(x,z,p){
 const r=Math.min(1,pondRadius(x,z,p)),a=Math.atan2((z-p[1])/p[3],(x-p[0])/p[2]);
 const depth=3*(1-smooth(.19,1,r));
 const variation=.12*Math.sin(a*5+r*8)*Math.sin(Math.PI*r)**2;
 return Math.max(0,Math.min(MAX_POND_DEPTH,depth+variation*smooth(.19,.4,r)));
}
export function pondBedY(x,z,p){return WATER_LEVEL-pondDepth(x,z,p)}
export function koiDepthY(x,z,p,i,t,phase=0){
 const desired=.34+(i%4)*.29+.13*Math.sin(t*(.32+i*.025)+phase);
 return WATER_LEVEL-Math.max(.18,Math.min(desired,pondDepth(x,z,p)-.32))
}
// Upstream river follows a carved valley. 54 m reach, variable width and gradual gradient.
export const RIVER_LENGTH=54;
export function riverSection(x,z,v){
 const t=Math.max(0,Math.min(1,v)),s=1-t;
 return {x:x-1.1-RIVER_LENGTH*s,z:z+(3.1*Math.sin(s*Math.PI*1.7)*Math.sin(s*Math.PI*.5)+4.5*Math.sin(s*Math.PI*4)*s*(1-s)),y:1.86+1.24*s+.12*Math.sin(Math.PI*s),width:1.88+2.7*smooth(0,.55,s)+.5*Math.sin(s*8)*s};
}
// The meandering headwater is continuous with the original waterfall crest.
export function forestStreamPoint(x,z,u,v){
 const t=Math.max(0,Math.min(1,v)),s=1-t;
 const c=riverSection(x,z,t);return [c.x,c.y,c.z+(u-.5)*c.width*(.88+.12*Math.sin(Math.PI*u))];
}
export function riverLocation(x,z,p){
 const wx=p[0]-p[2]+.4,wz=p[1]-.2,v=Math.max(0,Math.min(1,1-(wx-1.1-x)/RIVER_LENGTH)),c=riverSection(wx,wz,v);
 const longitudinal=Math.abs(x-c.x),lateral=Math.abs(z-c.z);
 return {v,c,longitudinal,lateral};
}
export function inHeadwater(x,z,p,pad=.35){const q=riverLocation(x,z,p);return q.longitudinal<1.25&&q.lateral<q.c.width*.5+pad}
export function forestSourceHill(x,z,p){
 const {c,longitudinal,lateral}=riverLocation(x,z,p);
 const fade=(1-smooth(.5,5,longitudinal))*(1-smooth(c.width*.5+1.6,c.width*.5+6,lateral));
 // Carve the river below its surface; raise adjacent earth banks continuously.
 const bank=smooth(c.width*.44,c.width*.5+1.2,lateral);
 const irregular=.30*Math.sin(x*.8+z*1.1)+.20*Math.cos(z*2.1-x*.25);
 return Math.max(0,fade*(c.y-.25+bank*(.78+irregular)));
}
