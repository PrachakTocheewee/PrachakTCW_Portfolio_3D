// Deterministic weathered rock profiles. Continuous displacement across faces
// preserves existing UVs while breaking the repeated smooth sphere silhouette.
export function stoneSurface(x,y,z,variant=0){
 const k=variant*1.618;
 const grain=.14*Math.sin(x*3.9+z*2.7+k)*Math.cos(y*4.3-z*2.1-k);
 const ledge=.075*Math.sin((y+.16*x-.12*z)*10.4+k);
 const facet=.065*Math.sin(x*7.1+y*5.3+k)*Math.cos(z*6.7-x*1.7);
 return 1+grain+ledge+facet;
}
export function shoreStone(i,count,p){
 const angle=(i+.17*Math.sin(i*2.39996))/count*Math.PI*2;
 const radial=1+.012*Math.sin(i*3.17)+.008*Math.cos(i*1.93);
 const size=.24+.12*(.5+.5*Math.sin(i*2.39996+1.7));
 return {x:p[0]+Math.cos(angle)*p[2]*radial,z:p[1]+Math.sin(angle)*p[3]*radial,angle,size};
}
