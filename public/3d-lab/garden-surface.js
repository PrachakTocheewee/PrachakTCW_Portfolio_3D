import * as T from 'three';
import {terrainVertex} from './garden-surface-profile.js';
import {landscapeTint} from './landscape-height.js';
import {stoneMaterial} from './natural.js';
// The annulus is a single continuous terrain, not an elevated flat platform.
// More radial samples near the pond preserve detailed banks and walking paths.
export function buildGardenSurface(parent,p,quality,material){
 const sectors=quality==='Low'?128:quality==='High'?256:192,rings=quality==='Low'?48:quality==='High'?100:76;
 const pos=[],uv=[],colors=[],indices=[],near=new T.Color(0xffffff),far=new T.Color(0xb2c0a5);
 for(let j=0;j<=rings;j++)for(let i=0;i<=sectors;i++){
  const [x,y,z]=terrainVertex(p,i/sectors*Math.PI*2,j/rings);
  pos.push(x,y,z);uv.push(x,-z);const c=near.clone().lerp(far,landscapeTint(x,z));colors.push(c.r,c.g,c.b);
 }
 for(let j=0;j<rings;j++)for(let i=0;i<sectors;i++){
  const a=j*(sectors+1)+i,b=a+sectors+1;
  indices.push(a,b+1,b,a,a+1,b+1);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 material.vertexColors=true;
 const ground=new T.Mesh(geo,material);ground.name='Unified sculpted garden terrain';ground.receiveShadow=true;parent.add(ground);
 // A submerged bank seals the opening down to the pond bed.
 const wall=[],wallUV=[],wallIndex=[];
 for(let i=0;i<=sectors;i++){
  const a=i/sectors*Math.PI*2,[x,,z]=terrainVertex(p,a,0);
  wall.push(x,0,z,x,-.055,z);wallUV.push(i/sectors*32,1,i/sectors*32,0);
 }
 for(let i=0;i<sectors;i++){const j=i*2;wallIndex.push(j,j+1,j+2,j+1,j+3,j+2);}
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wall,3));wg.setAttribute('uv',new T.Float32BufferAttribute(wallUV,2));wg.computeVertexNormals();wg.setIndex(wallIndex);wg.computeVertexNormals();
 const wm=stoneMaterial();wm.vertexColors=false;wm.side=T.DoubleSide;const bank=new T.Mesh(wg,wm);bank.name='Submerged pond bank';bank.receiveShadow=true;parent.add(bank);
 return {triangles:indices.length/3,ground,bank};
}
