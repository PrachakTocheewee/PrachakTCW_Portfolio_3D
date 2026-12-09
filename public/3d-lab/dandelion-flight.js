// Each seed drifts away from a planted seed head on a deterministic breeze.
export function dandelionFlight(t,index){
 const phase=((Math.max(0,t)*.095+index*.61803398875)%1+1)%1;
 const distance=phase*phase*3.4;
 return {x:distance+.14*Math.sin(phase*12+index)*phase,
 y:.12*Math.sin(phase*Math.PI)+1.7*phase-.85*phase*phase,
 z:.65*Math.sin(phase*4.5+index*.9)*phase,
 alpha:Math.min(1,phase*18,(1-phase)*8),roll:Math.sin(phase*9+index)*.45};
}
