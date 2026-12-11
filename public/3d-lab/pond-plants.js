import * as T from 'three';
import {pondPlantSites} from './pond-plant-profile.js';
import {pondBedY,WATER_LEVEL} from './forest-water-profile.js';
export function buildPondPlants(parent,p,quality){
 const group=new T.Group();group.name='Living lotus and water lily shallows';parent.add(group);
 let seed=9942;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const sites=pondPlantSites(p,quality,rnd),dummy=new T.Object3D();
 const shape=new T.Shape();shape.moveTo(0,0);for(let i=0;i<=50;i++){const a=.14+i/50*(2*Math.PI-.28),r=1+.035*Math.sin(a*7);shape.lineTo(Math.cos(a)*r,Math.sin(a)*r)}shape.closePath();
 const padGeo=new T.ShapeGeometry(shape,28);padGeo.rotateX(-Math.PI/2);
 const padMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.62,side:T.DoubleSide}),pads=new T.InstancedMesh(padGeo,padMat,sites.length);
 const petalGeo=new T.SphereGeometry(1,10,7),flowerSites=sites.filter(s=>s.flower),petals=new T.InstancedMesh(petalGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:.65}),flowerSites.length*16);
 const centres=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xf3bf46,roughness:.7}),flowerSites.length);
 const stemGeo=new T.CylinderGeometry(.012,.018,1,6),stems=new T.InstancedMesh(stemGeo,new T.MeshStandardMaterial({color:0x50793d,roughness:.9}),flowerSites.length);
 const veins=[],veinMat=new T.LineBasicMaterial({color:0xadc379,transparent:true,opacity:.45});
 function update(t){let k=0,fi=0;for(let i=0;i<sites.length;i++){const s=sites[i],y=WATER_LEVEL+.025+.009*Math.sin(t*1.2+i),size=s.size;
 dummy.position.set(s.x,y,s.z);dummy.rotation.set(.028*Math.sin(t+i),s.angle,.025*Math.cos(t*.8+i));dummy.scale.set(size,1,size);dummy.updateMatrix();pads.setMatrixAt(i,dummy.matrix);
 if(!s.flower)continue;const fx=s.x+.10*Math.cos(s.angle),fz=s.z+.10*Math.sin(s.angle),fy=y+.13+size*.16,bed=pondBedY(fx,fz,p);
 dummy.position.set(fx,(bed+fy)*.5,fz);dummy.rotation.set(0,0,0);dummy.scale.set(1,Math.max(.08,fy-bed),1);dummy.updateMatrix();stems.setMatrixAt(fi,dummy.matrix);
 dummy.position.set(fx,fy+.035,fz);dummy.scale.set(.060,.045,.060);dummy.updateMatrix();centres.setMatrixAt(fi,dummy.matrix);
 for(let j=0;j<16;j++){const inner=j>=8,a=j*Math.PI/4+(inner?.32:0),radius=inner?.058:.105;dummy.position.set(fx+Math.cos(a)*radius,fy+(inner?.038:0),fz+Math.sin(a)*radius);dummy.rotation.set(0,-a,inner?.70:.34);dummy.scale.set(inner?.10:.13,.031,inner?.040:.054);dummy.updateMatrix();petals.setMatrixAt(k++,dummy.matrix)}fi++}
 for(const m of [pads,petals,centres,stems])m.instanceMatrix.needsUpdate=true;
 }
 for(let i=0;i<sites.length;i++){const s=sites[i];pads.setColorAt(i,new T.Color([0x477f38,0x65984c,0x769f4d,0x365e31][i%4]));}
 for(let i=0;i<flowerSites.length*16;i++)petals.setColorAt(i,new T.Color(i%16>=8?0xffefcf:([0xef9cbe,0xffdadf,0xf7e9e2][Math.floor(i/16)%3])));
 for(const m of [pads,petals,centres,stems]){m.frustumCulled=false;m.receiveShadow=true;group.add(m)}
 pads.name='Floating notched lily pads';petals.name='Pink and ivory lotus blossoms';update(0);
 return {group,update,count:sites.length,flowers:flowerSites.length};
}
