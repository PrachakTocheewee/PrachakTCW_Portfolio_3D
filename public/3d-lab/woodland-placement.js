// Clustered woodland: a pocket garden, an irregular forest interior, and a distant canopy.
export function woodlandPlacement(quality,random){
 const counts=quality==='Low'?[18,22,36,26]:quality==='High'?[39,51,76,72]:[29,35,56,44],out=[];
 for(let layer=0;layer<4;layer++)for(let i=0;i<counts[layer];i++){
  const a=(i+layer*.37+.12+random()*.76)/counts[layer]*Math.PI*2;
  const gap=Math.pow(Math.max(0,Math.sin(a)),10);
  const clustered=1.6*Math.sin(a*5+layer*.9)+1.1*Math.cos(a*9-layer);
  const radius=[12.7,19.5,31,45][layer]+random()*[3.2,6.5,9,13][layer]+clustered+gap*[4.3,2.4,1.2,0][layer];
  const height=([5.0,4.6,7.2,8.2][layer]+random()*[3.0,2.8,4.1,4.7][layer])*(i%5===1?1.12:1)*(1-.28*gap);
  out.push({x:Math.cos(a)*radius,z:Math.sin(a)*radius*.94,height,layer,index:out.length});
 }
 return out;
}
export function understoryPlacement(quality,random){
 const count=quality==='Low'?72:quality==='High'?230:144,out=[];
 for(let i=0;i<count;i++){
  const a=(i+random()*.85)/count*Math.PI*2,r=11.2+random()*37;
  out.push({x:Math.cos(a)*r,z:Math.sin(a)*r*.94,height:.50+random()*1.3,radius:.48+random()*.85});
 }
 return out;
}
// Keep pond sightlines, four signature trees, and two hidden natural glades open.
export function forestOpenSpace(x,z,p){
 const target=[p[0]-p[2]*.32,p[1]-.35],eye=[p[0]+p[2]*.70,p[1]+p[3]+2.5],dx=target[0]-eye[0],dz=target[1]-eye[1],t=((x-eye[0])*dx+(z-eye[1])*dz)/(dx*dx+dz*dz);
 if(t>=-.15&&t<=1&&Math.hypot(x-eye[0]-t*dx,z-eye[1]-t*dz)<2.2)return true;
 if(Math.hypot((x-p[0])/(p[2]+1.8),(z-p[1])/(p[3]+1.8))<1)return true;
 if(Math.hypot(x-12,z+6)<3.5||Math.hypot(x-1,z+13)<3.1)return true;
 return [[-11,-9],[11,-9],[-11,8.5],[11,8.5]].some(([a,b])=>Math.hypot(x-a,z-b)<2.6);
}
