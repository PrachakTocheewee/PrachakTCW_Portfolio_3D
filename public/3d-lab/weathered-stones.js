import * as T from 'three';
import {stoneSurface,shoreStone} from './stone-form.js';
export function weatheredStoneGeometry(variant=0,detail=2){
 const g=new T.IcosahedronGeometry(1,detail),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=stoneSurface(x,y,z,variant);
  a.setXYZ(i,x*f,y*f,z*f);
 }
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function buildShoreStones(parent,p,quality,material){
 const count=90,buckets=Array.from({length:5},()=>[]),dummy=new T.Object3D();
 for(let i=0;i<count;i++){
  const a=shoreStone(i,count,p);
  // Keep bridge landings and waterfall channel unobstructed.
  if(Math.abs(a.x-p[0])<1.1||Math.abs(a.angle-Math.PI)<.16)continue;
  buckets[i%5].push(a);
 }
 for(let k=0;k<buckets.length;k++){
  const items=buckets[k],geometry=weatheredStoneGeometry(k,quality==='Low'?1:2);
  if(!items.length){geometry.dispose();continue;}
  const mesh=new T.InstancedMesh(geometry,material,items.length);
  mesh.name='Weathered shore stones '+(k+1);
  for(let i=0;i<items.length;i++){
   const a=items[i],q=.5+.5*Math.sin(a.angle*13.7+k);
   dummy.position.set(a.x,.005+a.size*.05,a.z);
   dummy.rotation.set(.18*Math.sin(a.angle*23),a.angle+.55*Math.sin(i*2.4),.16*Math.cos(a.angle*17));
   dummy.scale.set(a.size*(1.05+.48*q),a.size*(.50+.25*q),a.size*(.8+.25*(1-q)));
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   mesh.setColorAt(i,new T.Color().setHSL(.13+.04*q,.10+.06*q,.72+.20*q));
  }
  mesh.castShadow=quality!=='Low';mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;parent.add(mesh);
 }
}
