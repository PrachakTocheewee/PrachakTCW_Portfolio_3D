// Continuous flight through a full garden circuit and an upward departure.
export const GATE_APPROACH=6,GATE_MORPH=5.2,GATE_CIRCUIT=10,GATE_DEPART=10;
export const GATE_DURATION=GATE_APPROACH+GATE_MORPH+GATE_CIRCUIT+GATE_DEPART;
const clamp=x=>Math.max(0,Math.min(1,x));
export const gateEase=x=>{const v=clamp(x);return v*v*(3-2*v)};
const start=GATE_APPROACH+GATE_MORPH;
// Accelerate smoothly from rest during the first 20% of the circuit,
// then maintain angular speed. The last tangent matches the departure.
function progress(t){const u=clamp(t),r=.2;return u<r?(u*u/(2*r))/(1-r/2):(u-r/2)/(1-r/2)}
const exitSpeed=2.6*2*Math.PI/(GATE_CIRCUIT*.9);
export function gateFlight(age){
 const t=(age-start)/GATE_CIRCUIT;
 if(t<=1){const a=2*Math.PI*progress(t);return {x:4.3*(1-Math.cos(a)),y:2.5*gateEase(t*3)+.30*Math.sin(a)**2,z:-2.6*Math.sin(a)};}
 const u=clamp((age-start-GATE_CIRCUIT)/GATE_DEPART),v=1-u;
 // Cubic Bezier begins with the exact velocity of the circuit exit.
 const p0=[0,2.5,0],p1=[0,2.5,-exitSpeed*GATE_DEPART/3],p2=[7,7.5,-9],p3=[12,13.5,-7];
 const [x,y,z]=p0.map((x,i)=>v*v*v*x+3*v*v*u*p1[i]+3*v*u*u*p2[i]+u*u*u*p3[i]);return {x,y,z};
}
export function gateFlightFrame(age){
 const a=gateFlight(age-.015),b=gateFlight(age+.015),dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const horizontal=Math.hypot(dx,dz),blend=gateEase((age-start)/1.4);
 const yaw=horizontal>1e-7?-Math.atan2(dz,dx):Math.PI;
 const pitch=horizontal>1e-7?Math.atan2(dy,horizontal):0;
 const roll=-.22*gateEase((age-start)/1.5)*(1-gateEase((age-start-GATE_CIRCUIT+.8)/2.2));
 return {yaw,pitch:pitch*blend*.72,roll,blend};
}
