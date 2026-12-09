import * as T from 'three';
import {dandelionFlight} from './dandelion-flight.js';
export function buildDandelionDrift(parent,quality){
 const anchors=[],inverse=new T.Matrix4().copy(parent.matrixWorld).invert();
 const transform=new T.Matrix4(),matrix=new T.Matrix4(),v=new T.Vector3();
 parent.traverse(o=>{
  if(!o.isInstancedMesh||o.name!=='Dandelion seed heads')return;
  transform.multiplyMatrices(inverse,o.matrixWorld);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);v.setFromMatrixPosition(matrix).applyMatrix4(transform);anchors.push(v.clone());}
 });
 const count=anchors.length?Math.min(anchors.length*2,quality==='High'?42:quality==='Medium'?24:10):0;
 const root=new T.Group();root.name='Airborne dandelion seeds';parent.add(root);
 // A single filament mesh per seed: a central stem and a radial umbrella.
 const positions=[0,-.065,0,0,.025,0];
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*.037,z=Math.sin(a)*.037;positions.push(0,.02,0,x,.052,z,x*.68,.045,z*.68,x*1.07,.067,z*1.07)}
 // Use one batched line geometry rather than allocating individual seed meshes.
 const perSeed=positions.length,buffer=new Float32Array(perSeed*count),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(buffer,3).setUsage(T.DynamicDrawUsage));
 const colors=new Float32Array(buffer.length);geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.82,depthWrite:false});
 const mesh=new T.LineSegments(geo,mat);mesh.frustumCulled=false;root.add(mesh);
 function update(t,night){
  root.visible=!night&&count>0;if(!root.visible)return;
  for(let i=0;i<count;i++){
   const a=anchors[(i*7)%anchors.length],f=dandelionFlight(t,i),c=Math.cos(f.roll),s=Math.sin(f.roll);
   for(let j=0;j<perSeed;j+=3){const k=i*perSeed+j,x=positions[j]*f.alpha,y=positions[j+1]*f.alpha;
    buffer[k]=a.x+f.x+x*c-y*s;buffer[k+1]=a.y+f.y+x*s+y*c;buffer[k+2]=a.z+f.z+positions[j+2]*f.alpha;
    colors[k]=f.alpha;colors[k+1]=f.alpha*.96;colors[k+2]=f.alpha*.85;
   }
  }
  geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
 }
 update(0,false);return {count,update,dispose(){root.removeFromParent();geo.dispose();mat.dispose();}};
}
