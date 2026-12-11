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
// The meandering headwater is continuous with the original waterfall crest.
export function forestStreamPoint(x,z,u,v){
 const t=Math.max(0,Math.min(1,v)),s=1-t;
 return [x-1.1-4.8*s,1.86+1.24*s+.12*Math.sin(Math.PI*s),z+.86*Math.sin(Math.PI*s)*Math.sin(s*1.6)+(u-.5)*(1.88*(.88+.12*Math.sin(Math.PI*u))*(.57+.43*t))];
}
export function forestSourceHill(x,z,p){
 const wx=p[0]-p[2]+.4,wz=p[1]-.2;
 const s=Math.max(0,Math.min(1,(wx-1.1-x)/4.8));
 const center=forestStreamPoint(wx,wz,.5,1-s),dx=x-center[0],dz=z-center[2];
 const distance2=(dx/2.5)**2+(dz/2.3)**2;
 const envelope=Math.exp(-distance2)*(1-smooth(4,9,distance2));
 const shoulder=.45*Math.exp(-1*((Math.abs(dz)-1.45)/.85)**2);
 return envelope*Math.max(0,center[1]-.23+shoulder);
}
