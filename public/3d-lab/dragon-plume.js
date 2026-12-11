import * as T from 'three';
// Narrow curved, tapered locks. Each lock is animated about its own rooted
// pivot; the pointed geometry has a flattened, asymmetric cross section.
export function plumeGeometry(length,width,sweep,side=1,segments=12){
 const pos=[],uv=[],idx=[],sides=6;
 for(let i=0;i<=segments;i++){
  const t=i/segments, x=-length*t,y=length*(.62*Math.sin(t*2.0)+.12*t),z=side*sweep*t*t;
  const radius=width*Math.max(.025,Math.pow(1-t,.83))*(.85+.15*Math.sin(t*Math.PI));
  for(let j=0;j<=sides;j++){
   const a=j/sides*Math.PI*2;pos.push(x,y+Math.cos(a)*radius,z+Math.sin(a)*radius*.52);uv.push(j/sides,t);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;idx.push(a,a+1,b,a+1,b+1,b);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
