import * as T from 'three';
import {gardenSurfaceHeight} from './garden-surface-profile.js';
import {modelPoints} from './approved-model-placement.js';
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
   if(!count||count+triangles>budget){console.warn('Approved model geometry budget',item.id,count,budget-triangles);release(source);continue}
   const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),width=Math.max(size.x,size.z);
   if(!Number.isFinite(width)||width<.0001){release(source);continue}
   const scale=item.width/width;
   const points=modelPoints(item,pond,pathClear);if(!points.length)console.warn('No safe placement for approved model',item.id);
   const limit=Math.min(1,points.length);
   let used=0;
   for(let i=0;i<limit&&triangles+count<=budget;i++){
    const [x,z]=points[i],outer=new T.Group(),object=i===0?source:source.clone(true);
    object.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});
    const centered=new T.Group();centered.add(object);centered.position.set(-center.x,-box.min.y,-center.z);
    outer.add(centered);outer.scale.setScalar(scale);outer.rotation.y=i*.8;outer.position.set(x,gardenSurfaceHeight(x,z,pond),z);group.add(outer);triangles+=count;used++;
   }
   if(used){result.loaded++;if(quality==='High')extra.push({item,source,center,box,scale,count,points:points.slice(1)});}else release(source);
  }catch(e){if(source&&!source.parent)release(source);console.warn('Model unavailable:',item.id,e)}
 }
 if(isCurrent())for(const {source,center,box,scale,count,points} of extra){for(const [x,z] of points){if(triangles+count>budget)break;const outer=new T.Group(),centered=new T.Group();centered.add(source.clone(true));centered.position.set(-center.x,-box.min.y,-center.z);outer.add(centered);outer.scale.setScalar(scale);outer.rotation.y=.8;outer.position.set(x,gardenSurfaceHeight(x,z,pond),z);group.add(outer);triangles+=count;}}
 return result;
}

// Detailed reference vegetation enriches the background without replacing the four
// signature trees or putting new objects into the walkable garden.
export async function addRealismTrees(world,{quality,isCurrent,pond}){
 const result={loaded:0,instances:0,triangles:0,requested:3};
 if(quality==='Low'||!isCurrent())return result;
 const base=new URL('./approved-assets/',import.meta.url);
 let manifest;try{const r=await fetch(new URL('realism-manifest.json',base));if(!r.ok)return result;manifest=await r.json();}catch{return result}
 if(!isCurrent())return result;
 const group=new T.Group();group.name='Detailed natural undergrowth';group.userData.approvedModelGroup=true;world.add(group);
 const plan=[{id:'shrub_03',height:.85,points:[[-7,9],[7,10],[-11,5]]},{id:'shrub_02',height:1.65,points:[[-12,-8],[12,-9],[-13,3]]},{id:'shrub_04',height:.70,points:[[10,6],[-9,11],[11,-3]]}];
 const budget=quality==='High'?240000:105000,loader=new GLTFLoader(),extra=[];
 function place(source,box,item,point,i){
  const outer=new T.Group(),centered=new T.Group(),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  const [x,z]=point,y=gardenSurfaceHeight(x,z,pond);
  centered.position.set(-center.x,-box.min.y,-center.z);centered.add(i?source.clone(true):source);outer.add(centered);
  outer.scale.setScalar(item.height/size.y*(1+i*.07));outer.position.set(x,y,z);outer.rotation.y=i*2.399+item.height;group.add(outer);
 }
 for(const item of plan){
  if(!isCurrent())break;
  const entry=manifest.assets?.[item.id];if(entry?.file!==item.id+'/model.gltf')continue;
  let source;try{
   source=(await loader.loadAsync(new URL(entry.file,base).href)).scene;
   if(!isCurrent()){release(source);break}
   let count=0;source.traverse(o=>{if(o.isMesh){count+=(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3;o.castShadow=false;o.receiveShadow=true;}});
   const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3());
   if(!count||!Number.isFinite(size.y)||size.y<.001||result.triangles+count>budget){console.warn('Detailed vegetation geometry budget',item.id,count,budget-result.triangles);release(source);continue;}
   place(source,box,item,item.points[0],0);result.triangles+=count;result.loaded++;result.instances++;console.log('Detailed vegetation loaded',item.id,count);
   if(quality==='High')extra.push({source,box,item,count});
  }catch(error){if(source&&!source.parent)release(source);console.warn('Detailed vegetation fallback',item.id,error.message);}
 }
 if(isCurrent())for(const {source,box,item,count} of extra)for(let i=1;i<item.points.length;i++){if(result.triangles+count>budget)break;place(source,box,item,item.points[i],i);result.triangles+=count;result.instances++;}
 return result;
}
