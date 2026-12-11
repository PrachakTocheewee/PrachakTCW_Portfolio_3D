import * as T from 'three';
import {gardenSurfaceHeight} from './garden-surface-profile.js';
import {inHeadwater,pondRadius} from './forest-water-profile.js';
import {weatheredStoneGeometry} from './weathered-stones.js';
// Natural objects, not buildings or game mechanics. Instanced geometry bounds draw calls.
export function buildForestDiscoveries(parent,p,quality,exclude=()=>false){
 const group=new T.Group();group.name='Natural forest floor discoveries';parent.add(group);
 let seed=6671;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const o=new T.Object3D(),logs=[],rocks=[],caps=[],stems=[],ferns=[];
 const count=quality==='Low'?50:quality==='High'?150:100;
 for(let i=0;i<count;i++){const a=i*2.39996,r=11.5+rnd()*43,x=Math.cos(a)*r,z=Math.sin(a)*r*.88;if(pondRadius(x,z,p)<1.2||inHeadwater(x,z,p,1)||exclude(x,z))continue;const y=gardenSurfaceHeight(x,z,p);if(i%4===0)logs.push([x,y+.20,z,.20+rnd()*.12,1.7+rnd()*1.5,.20+rnd()*.12,Math.PI/2,a,0x78644b]);rocks.push([x+.35,y+.18,z-.28,.45+rnd()*.75,.30+rnd()*.38,.45+rnd()*.65,0,a,0x667651]);
 for(let j=0;j<5;j++){const b=j*2.39996,dx=x+Math.cos(b)*.48,dz=z+Math.sin(b)*.48,dy=gardenSurfaceHeight(dx,dz,p),h=.32+rnd()*.37;ferns.push([dx,dy+.03,dz,h,h,h,.45,b,0x548345]);if(i%3===0){const h=.12+rnd()*.17;stems.push([dx,dy+h*.5,dz,.033,h,.033,0,b,0xd9c3a0]);caps.push([dx,dy+h,dz,.12,.045,.12,0,b,[0xa77a45,0xc59c65,0xe4c7a0][i%3]])}}
 }
 function batch(name,geo,items){const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.88,side:T.DoubleSide}),items.length);m.name=name;items.forEach(([x,y,z,sx,sy,sz,rx,ry,c],i)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c))});m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;m.castShadow=quality==='High';group.add(m)}
 const fern=new T.Shape();fern.moveTo(0,0);for(let i=1;i<8;i++){const y=i/8,w=.25*Math.sin(Math.PI*y);fern.lineTo(-w,y-.08);fern.lineTo(-w*.15,y)}fern.lineTo(0,1);for(let i=7;i>=1;i--){const y=i/8,w=.25*Math.sin(Math.PI*y);fern.lineTo(w*.15,y);fern.lineTo(w,y-.08)}fern.closePath();
 batch('Mossy fallen logs',new T.CylinderGeometry(.76,1,1,9),logs);batch('Forest moss boulders',weatheredStoneGeometry(6,1),rocks);batch('Forest mushroom caps',new T.SphereGeometry(1,9,6),caps);batch('Forest mushroom stems',new T.CylinderGeometry(.8,1,1,6),stems);batch('Wild fern fronds',new T.ShapeGeometry(fern),ferns);
 return {count:rocks.length};
}
