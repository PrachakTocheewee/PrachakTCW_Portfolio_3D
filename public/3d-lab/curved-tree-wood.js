import * as T from 'three';
// Join the full branch architecture into one UV-mapped mesh. Cross-sections
// follow a curved centerline, with taper, fluting and irregular bark ridges.
export function curvedTreeWood(paths,height,quality,material){
 const pos=[],uv=[],idx=[],sides=quality==='Low'?7:quality==='High'?12:9;
 const UP=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
 for(let k=0;k<paths.length;k++){
  const p=paths[k],points=p.points.map(v=>new T.Vector3(...v).multiplyScalar(height));
  const curve=new T.CatmullRomCurve3(points),rings=points.length===2?2:quality==='High'?9:6;
  const base=pos.length/3;
  for(let i=0;i<=rings;i++){
   const t=i/rings,center=curve.getPoint(t),axis=curve.getTangent(t).normalize();
   const right=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.92?X:UP).normalize();
   const up=new T.Vector3().crossVectors(right,axis).normalize();
   const radius=(p.r0*(1-t)+p.r1*t)*height;
   for(let j=0;j<=sides;j++){
    const a=j/sides*Math.PI*2,relief=1+.09*Math.sin(a*5+k*.7+t*2)+.05*Math.cos(a*9-t*4);
    const v=center.clone().addScaledVector(right,Math.cos(a)*radius*relief).addScaledVector(up,Math.sin(a)*radius*relief);
    pos.push(...v.toArray());uv.push(j/sides,curve.getLength()*t*.55);
   }
  }
  for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const a=base+i*(sides+1)+j,b=a+sides+1;idx.push(a,b,a+1,a+1,b,b+1);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,material);mesh.name='Curved tapered tree architecture';mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
