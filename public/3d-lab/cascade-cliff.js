import * as T from 'three';
import {cliffFacePoint} from './cascade-profile.js';
import {photoMaterial} from './photo-materials.js';
// One connected rock escarpment with eroded strata, a wet central channel,
// capped top and side walls. PBR textures are installed independently of the
// shared shore-rock material, so asynchronous asset loads are not lost.
export function buildCascadeCliff(parent,x,z,tiers,quality){
 const rows=quality==='High'?60:quality==='Medium'?38:22,cols=quality==='High'?72:quality==='Medium'?48:28;
 const positions=[],uv=[],colors=[],indices=[];
 const dry=new T.Color(0xaaa18c),wet=new T.Color(0x626b5e),moss=new T.Color(0x6f8050);
 function put(px,y,pz,u,v,c){positions.push(px,y,pz);uv.push(u,v);colors.push(c.r,c.g,c.b);}
 for(let j=0;j<=rows;j++){
  const y=-.64+(1.86+.64)*j/rows;
  for(let i=0;i<=cols;i++){
   const u=i/cols,[px,py,pz]=cliffFacePoint(x,z,y,u,tiers);
   const margin=Math.abs(u-.5)*2,c=wet.clone().lerp(dry,T.MathUtils.smoothstep(margin,.43,.9));
   const layer=.5+.5*Math.sin(y*14+Math.sin(u*11));c.lerp(moss,T.MathUtils.smoothstep(margin,.48,.82)*Math.pow(layer,4)*.55);
   put(px,py,pz,(pz-z)*.85,py*.85,c);
  }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const back=x-2.45;
 // Fill the shoulders and crest, and keep the front profile continuous.
 for(const side of [0,cols]){
  for(let j=0;j<rows;j++){const a=j*(cols+1)+side,b=(j+1)*(cols+1)+side,c=positions.length/3;
   for(const k of [a,b])put(back,positions[k*3+1],positions[k*3+2],0,positions[k*3+1]*.8,dry);
   if(side===0)indices.push(a,c,b,b,c,c+1);else indices.push(a,b,c,b,c+1,c);
  }
 }
 const top=rows*(cols+1);
 for(let i=0;i<cols;i++){const a=top+i,b=a+1,c=positions.length/3;
  for(const k of [a,b])put(back,1.86,positions[k*3+2],0,positions[k*3+2]*.8,dry);
  indices.push(a,b,c,b,c+1,c);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mat=photoMaterial(new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78,side:T.DoubleSide}),'rock',1,1,{tint:0xd9d9cb});
 const cliff=new T.Mesh(geo,mat);cliff.name='Continuous layered waterfall cliff';cliff.castShadow=true;cliff.receiveShadow=true;parent.add(cliff);return cliff;
}
