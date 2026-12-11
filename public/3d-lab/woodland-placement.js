// Irregular overlapping woodland layers. Keep the near garden clear and
// use shorter intermediate trees to conceal the open space between trunks.
export function woodlandPlacement(quality,random){
 const counts=quality==='Low'?[8,10,22]:quality==='High'?[21,30,54]:[14,20,36];
 const out=[];
 for(let layer=0;layer<3;layer++){
  const count=counts[layer];
  for(let i=0;i<count;i++){
   const a=(i+layer*.37+.15+random()*.70)/count*Math.PI*2;
   const gap=Math.pow(Math.max(0,Math.sin(a)),10);const radius=[17.4,23.0,33][layer]+random()*[3,5,10][layer]+gap*[5.5,3.0,1.2][layer];
   const height=([6.2,4.0,6.4][layer]+random()*[3.4,3.1,4.6][layer])*(i%5===1?1.13:1)*(1-.35*gap);
   out.push({x:Math.cos(a)*radius,z:Math.sin(a)*radius*.92,height,layer,index:out.length});
  }
 }
 return out;
}
export function understoryPlacement(quality,random){
 const count=quality==='Low'?28:quality==='High'?100:62,out=[];
 for(let i=0;i<count;i++){
  const a=(i+random()*.85)/count*Math.PI*2,r=16.4+random()*9.5;
  out.push({x:Math.cos(a)*r,z:Math.sin(a)*r*.94,height:.55+random()*1.2,radius:.45+random()*.65});
 }
 return out;
}
