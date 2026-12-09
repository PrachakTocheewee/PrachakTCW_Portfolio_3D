import * as T from 'three';
import {foliagePalette} from './foliage-palette.js';
// Restore source colours before each update; changing seasons never accumulates tint.
const originals=new WeakMap();
export function applySeasonFoliage(world,season){
 if(!world)return 0;let changed=0;
 const source=new T.Color(),target=new T.Color();
 world.traverse(o=>{
  const p=foliagePalette(o.userData.seasonFoliage,season);
  if(!p||!o.isInstancedMesh||!o.instanceColor)return;
  let original=originals.get(o);if(!original){original=o.instanceColor.array.slice();originals.set(o,original)}
  target.set(p[0]);const a=o.instanceColor.array;
  for(let i=0;i<a.length;i+=3){source.setRGB(original[i],original[i+1],original[i+2]).lerp(target,p[1]);a[i]=source.r;a[i+1]=source.g;a[i+2]=source.b}
  o.instanceColor.needsUpdate=true;changed++;
 });
 return changed;
}
