// Relocate approved assets when the pond or path network changes.
export function modelPoints(item,pond,pathClear){
 const [cx,cz,rx,rz]=pond,half=item.width*.5;
 const valid=([x,z])=>((x-cx)/(rx+half))**2+((z-cz)/(rz+half))**2>1&&!pathClear(x,z);
 const result=item.points.filter(valid);
 // Search nearby rather than silently discarding a validated asset. Use
 // distinct angular offsets to preserve the original placement region.
 for(const [x,z] of item.points){
  if(result.length>=item.points.length)break;
  const a=Math.atan2((z-cz)/rz,(x-cx)/rx);
  for(const distance of [2.9,3.7,4.5])for(const offset of [0,.18,-.18,.36,-.36,.60,-.60]){
   if(result.length>=item.points.length)break;
   const q=[cx+Math.cos(a+offset)*(rx+distance+half),cz+Math.sin(a+offset)*(rz+distance+half)];
   if(valid(q)&&result.every(([px,pz])=>Math.hypot(px-q[0],pz-q[1])>item.width))result.push(q);
  }
 }
 return result;
}
