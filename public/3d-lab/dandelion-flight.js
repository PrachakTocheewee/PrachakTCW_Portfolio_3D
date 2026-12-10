// Deterministic seed flight; t is active simulation time in seconds.
export function dandelionFlight(t,index){
 const phase=((Math.max(0,t)*.095+index*.61803398875)%1+1)%1;
 const p=phase, gust=Math.sin(p*9+index*.73), eddy=Math.sin(p*17+index*1.7);
 const distance=p*p*3.4;
 return {x:distance+.14*Math.sin(p*12+index)*p+.22*p*p*gust,
 y:.12*Math.sin(p*Math.PI)+1.7*p-.85*p*p+.10*p*Math.sin(p*14+index),
 z:.65*Math.sin(p*4.5+index*.9)*p+.12*p*eddy,
 alpha:Math.min(1,p*18,(1-p)*8),roll:Math.sin(p*9+index)*.45+.12*eddy*p};
}
