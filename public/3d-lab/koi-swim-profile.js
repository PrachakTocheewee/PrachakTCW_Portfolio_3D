// Smooth, non-circular exploratory routes. Distinct drifting frequencies and speed pulses.
export function koiSwimRoute(t,index,phase,rx,rz){
 const rate=.105+index*.006,clock=t*rate+.23*Math.sin(t*.16+phase),speed=rate+.0368*Math.cos(t*.16+phase);
 const a=clock+phase,b=clock*(1.31+index*.027)+phase*1.7,c=clock*.47+phase*.8;
 const x=rx*(.69*Math.sin(a)+.24*Math.sin(b)),z=rz*(.65*Math.sin(b+.8)+.22*Math.cos(c));
 const vx=rx*speed*(.69*Math.cos(a)+.24*(1.31+index*.027)*Math.cos(b)),vz=rz*speed*(.65*(1.31+index*.027)*Math.cos(b+.8)-.22*.47*Math.sin(c));
 return {angle:a,x,z,yaw:-Math.atan2(vz,vx),speed:Math.hypot(vx,vz)};
}
