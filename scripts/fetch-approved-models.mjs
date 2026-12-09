import {mkdir,writeFile,readFile,rm,rename} from 'node:fs/promises';
import {resolve,dirname,relative,basename,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {selectPbrJpg,isJpeg,pbrFallbackUrl} from './pbr-map-selection.mjs';
const ids=['dandelion_01','fern_02','rock_moss_set_01','periwinkle_plant'];
const root=resolve('public/3d-lab/approved-assets');
const agent='PrachakTCW-Portfolio3D/1.0 (approved-asset-review)';
function safeFile(base,name){
 if(typeof name!=='string'||name.includes('\\')||name.startsWith('/')||name.includes(':')||name.includes('?')||name.includes('#'))throw Error('Unsafe asset path');
 const path=resolve(base,name);
 if(!path.startsWith(base+sep))throw Error('Asset path escapes folder');
 return path;
}
async function request(url){
 const u=new URL(url);
 if(u.protocol!=='https:'||!['api.polyhaven.com','dl.polyhaven.org','cdn.polyhaven.com'].includes(u.hostname))throw Error('Unexpected asset host: '+u.hostname);
 const response=await fetch(u,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(120000),redirect:'error'});
 if(!response.ok)throw Error(response.status+' '+u);
 return response;
}
let total=0;
async function download(info,path){
 if(!info?.url)throw Error('Missing URL');
 const response=await request(info.url),bytes=Buffer.from(await response.arrayBuffer());
 if(info.size!==undefined&&Number(info.size)!==bytes.length)throw Error('Size mismatch');
 if(info.md5&&createHash('md5').update(bytes).digest('hex')!==info.md5.toLowerCase())throw Error('MD5 mismatch');
 if(path.endsWith('.jpg')&&!isJpeg(bytes))throw Error('Invalid JPEG payload');
 total+=bytes.length;if(total>75*1024*1024)throw Error('75 MiB asset-pack budget exceeded');
 await mkdir(dirname(path),{recursive:true});await writeFile(path,bytes);
}
await mkdir(root,{recursive:true});
const manifest={provider:'Poly Haven',license:'CC0',resolution:'1k',assets:{}};
for(const id of ids){
 const data=await (await request('https://api.polyhaven.com/files/'+id)).json(),file=data.gltf?.['1k']?.gltf;
 if(!file)throw Error('No 1k glTF for '+id);
 const target=resolve(root,id),stage=resolve(root,'.stage-'+id);
 await rm(stage,{recursive:true,force:true});await mkdir(stage,{recursive:true});
 await download(file,resolve(stage,'model.gltf'));
 for(const [name,info] of Object.entries(file.include||{}))await download(info,safeFile(stage,name));
 const gltf=JSON.parse(await readFile(resolve(stage,'model.gltf'),'utf8'));
 if(gltf.asset?.version!=='2.0')throw Error('Expected glTF 2.0');
 for(const obj of [...(gltf.buffers||[]),...(gltf.images||[])]){
  if(!obj.uri||obj.uri.startsWith('data:'))continue;
  await readFile(safeFile(stage,decodeURIComponent(obj.uri)));
 }
 await rm(target,{recursive:true,force:true});await rename(stage,target);
 manifest.assets[id]={file:id+'/model.gltf',source:'https://polyhaven.com/a/'+id};
 console.log('Verified',id);
}
await writeFile(resolve(root,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Verified 4 assets, total bytes:',total);

// PBR photographs from the same CC0 source; validated using the existing host,
// byte-size and checksum checks. An unavailable material keeps its procedural fallback.
const materials={ground:'forrest_ground_01',rock:'mossy_rock',bark:'bark_brown_02',wood:'wood_planks'};
const pbrRoot=resolve('public/3d-lab/pbr'),materialManifest={provider:'Poly Haven',license:'CC0',materials:{}};
for(const [kind,id] of Object.entries(materials)){
 const stage=resolve(pbrRoot,'.stage-'+kind),target=resolve(pbrRoot,kind);
 try{
  const files=await(await request('https://api.polyhaven.com/files/'+id)).json();
  await rm(stage,{recursive:true,force:true});await mkdir(stage,{recursive:true});
  for(const channel of ['diff','nor_gl','rough']){
   const file=selectPbrJpg(files,channel);
   if(!file)console.log('PBR API keys',id,Object.keys(files).join(','),'fallback',channel);
   await download(file||{url:pbrFallbackUrl(id,channel)},resolve(stage,channel+'.jpg'));
  }
  await rm(target,{recursive:true,force:true});await rename(stage,target);
  materialManifest.materials[kind]={id,source:'https://polyhaven.com/a/'+id,channels:['diff','nor_gl','rough']};
  console.log('Verified PBR material',kind,id);
 }catch(error){await rm(stage,{recursive:true,force:true});console.warn('PBR fallback',kind,error.message);}
}
await mkdir(pbrRoot,{recursive:true});await writeFile(resolve(pbrRoot,'manifest.json'),JSON.stringify(materialManifest,null,2)+'\n');
console.log('Verified PBR materials',Object.keys(materialManifest.materials).length+'/4');
 if(Object.keys(materialManifest.materials).length!==4)console.warn('PBR review incomplete; inspect individual material fallback diagnostics.');
