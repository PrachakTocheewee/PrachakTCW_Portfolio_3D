// Deterministic seed flight; t is active simulation time in seconds.
export function dandelionFlight(t,index){
 const phase=((Math.max(0,t)*.095+index*.61803398875)%1+1)%1;
 const p=phase, age=p/.095, birth=t-age;
 // Integrate a shared, slowly turning wind field from release to now.
 const integral=(w,offset)=> (Math.cos(w*birth+offset)-Math.cos(w*t+offset))/w;
 const gust=integral(.31,0), cross=integral(.23,1.2);
 const eddy=Math.sin(p*17+index*1.7);
 const distance=p*p*3.4;
 return {x:distance+.14*Math.sin(p*12+index)*p+.055*gust*p,
 y:.12*Math.sin(p*Math.PI)+1.7*p-.85*p*p+.10*p*Math.sin(p*14+index)+.025*integral(.47,.8)*p,
 z:.65*Math.sin(p*4.5+index*.9)*p+.12*p*eddy+.085*cross*p,
 alpha:Math.min(1,p*18,(1-p)*8),roll:Math.sin(p*9+index)*.45+.12*eddy*p+.08*Math.sin(.23*t+1.2)*p};
}
