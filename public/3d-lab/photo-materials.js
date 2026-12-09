import * as T from 'three';
// Photo-based CC0 materials: Poly Haven. Local copies installed by the preview build.
// Keep procedural materials as a fallback if any of the files are unavailable.
const definitions={ground:'forrest_ground_01',rock:'mossy_rock',bark:'bark_brown_02',wood:'wood_planks'};
const loader=new T.TextureLoader();
const pending=new Map();
function load(kind,channel){const key=kind+'/'+channel;if(!pending.has(key))pending.set(key,loader.loadAsync(new URL('./pbr/'+key+'.jpg',import.meta.url).href).then(t=>{t.colorSpace=channel==='diff'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}).catch(()=>null));return pending.get(key)}
export function photoMaterial(material,kind,repeatX=1,repeatY=repeatX,{wet=false,tint=null}={}){
 if(!definitions[kind])return material;
 let disposed=false;material.addEventListener('dispose',()=>{disposed=true});
 Promise.all(['diff','nor_gl','rough'].map(c=>load(kind,c))).then(([diff,normal,rough])=>{
  if(disposed||!diff||!normal||!rough)return;
  const previous=new Set([material.map,material.bumpMap,material.normalMap,material.roughnessMap].filter(Boolean));
  const copy=t=>{const c=t.clone();c.repeat.set(repeatX,repeatY);c.needsUpdate=true;return c};
  const textures=[copy(diff),copy(normal),copy(rough)];
  material.map=textures[0];material.normalMap=textures[1];material.roughnessMap=textures[2];material.bumpMap=null;
  material.color.set(tint??(wet?0xa5aaa4:0xffffff));material.normalScale.set(.75,.75);material.roughness=wet?.54:1;material.needsUpdate=true;
  // Previous procedural textures may be shared with clones; keep them alive until normal world disposal.
  material.addEventListener('dispose',()=>textures.forEach(t=>t.dispose()));
 });
 return material;
}
export function photoReady(){return Promise.all([...pending.values()]).then(ts=>({loaded:ts.filter(Boolean).length,requested:ts.length}));}
