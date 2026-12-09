import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// Each build owns its materials, textures and geometries. Never share disposed
// objects across scene rebuilds or attach a late result to an obsolete scene.
const plan=[
 {id:'dandelion_01',width:2.3,points:[[-5,10],[6,10]]},
 {id:'fern_02',width:1.7,points:[[-10,-1],[-10,2]]},
 {id:'rock_moss_set_01',width:2.5,points:[[-10,-4]]},
 {id:'periwinkle_plant',width:1.5,points:[[6,8],[-5,8]]}
];
function release(root){
 const geo=new Set(),mat=new Set(),tex=new Set();
 root.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)for(const m of [].concat(o.material))mat.add(m)});
 for(const m of mat){for(const v of Object.values(m))if(v?.isTexture)tex.add(v);m.dispose()}
 for(const t of tex)t.dispose();for(const g of geo)g.dispose();
}
export function disposeApprovedModels(world){
 for(const o of [...world.children])if(o.userData.approvedModelGroup){world.remove(o);release(o)}
}
export async function addApprovedModels(world,{pond,pathClear,quality,isCurrent}){
 const result={loaded:0,requested:plan.length};
 if(quality==='Low'||!isCurrent())return result;
 const base=new URL('./approved-assets/',import.meta.url);
 const response=await fetch(new URL('manifest.json',base));
 if(!response.ok)return result;
 let manifest;try{manifest=await response.json()}catch{return result}
 if(!isCurrent())return result;
 const loader=new GLTFLoader();
 const group=new T.Group();group.userData.approvedModelGroup=true;world.add(group);
 let triangles=0;const budget=220000;const extra=[];
 for(const item of plan){
  if(!isCurrent())break;
  const entry=manifest.assets?.[item.id];
  if(!entry||entry.file!==item.id+'/model.gltf')continue;
  let source;
  try{
   source=(await loader.loadAsync(new URL(entry.file,base).href)).scene;
   if(!isCurrent()){release(source);break}
   let count=0;
   source.traverse(o=>{if(o.isMesh)count+=(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3});
   if(!count||count+triangles>budget){release(source);continue}
   const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),width=Math.max(size.x,size.z);
   if(!Number.isFinite(width)||width<.0001){release(source);continue}
   const scale=item.width/width;
   const points=item.points.filter(([x,z])=>((x-pond[0])/(pond[2]+item.width/2))**2+((z-pond[1])/(pond[3]+item.width/2))**2>1&&!pathClear(x,z));
   const limit=Math.min(1,points.length);
   let used=0;
   for(let i=0;i<limit&&triangles+count<=budget;i++){
    const [x,z]=points[i],outer=new T.Group(),object=i===0?source:source.clone(true);
    object.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});
    const centered=new T.Group();centered.add(object);centered.position.set(-center.x,-box.min.y,-center.z);
    outer.add(centered);outer.scale.setScalar(scale);outer.rotation.y=i*.8;outer.position.set(x,0,z);group.add(outer);triangles+=count;used++;
   }
   if(used){result.loaded++;if(quality==='High')extra.push({item,source,center,box,scale,count,points:points.slice(1)});}else release(source);
  }catch(e){if(source&&!source.parent)release(source);console.warn('Model unavailable:',item.id,e)}
 }
 if(isCurrent())for(const {source,center,box,scale,count,points} of extra){for(const [x,z] of points){if(triangles+count>budget)break;const outer=new T.Group(),centered=new T.Group();centered.add(source.clone(true));centered.position.set(-center.x,-box.min.y,-center.z);outer.add(centered);outer.scale.setScalar(scale);outer.rotation.y=.8;outer.position.set(x,0,z);group.add(outer);triangles+=count;}}
 return result;
}
