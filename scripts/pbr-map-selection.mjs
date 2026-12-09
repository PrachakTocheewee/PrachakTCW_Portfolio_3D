// Poly Haven map keys have appeared as both descriptive names and short names.
// Keep OpenGL normals separate from DirectX normals.
const aliases={diff:['diff','diffuse','basecolor','albedo','color'],nor_gl:['nor_gl','normal_gl','normalgl','opengl','normalopengl'],rough:['rough','roughness']};
const normalize=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,'');
export function selectPbrJpg(files,channel){
 const accepted=aliases[channel]?.map(normalize)||[];
 for(const [key,value] of Object.entries(files||{})){
  if(!accepted.includes(normalize(key)))continue;
  const jpg=value?.['1k']?.jpg||value?.['1k']?.jpeg;
  if(jpg&&typeof jpg.url==='string')return jpg;
 }
 return null;
}
export function isJpeg(bytes){return bytes?.length>64&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255}
export function pbrFallbackUrl(id,channel){
 if(!/^[a-z0-9_]+$/.test(id)||!Object.hasOwn(aliases,channel))throw Error('Invalid material identifier');
 return 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+id+'/'+id+'_'+channel+'_1k.jpg';
}
