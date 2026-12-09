import * as T from 'three';
import {bridgePlan,bridgeProfile} from './bridge-design.js';
import {photoMaterial} from './photo-materials.js';
export function buildTimberBridge(parent,p,quality){
 const root=new T.Group();root.name='Arched timber bridge';root.position.set(p[0],0,p[1]);parent.add(root);
 const length=p[3]*2+.8,plan=bridgePlan(length);
 const deckMat=photoMaterial(new T.MeshStandardMaterial({color:0xa47b52,roughness:.88}),'wood',1,.65,{tint:0xad8968});
 const beamMat=photoMaterial(new T.MeshStandardMaterial({color:0x62452f,roughness:.85}),'wood',1,2,{tint:0x8b6a50});
 const metal=new T.MeshStandardMaterial({color:0x49443c,metalness:.55,roughness:.68});
 const dummy=new T.Object3D();
 function batch(name,geo,mat,items,shadow=true){
  const m=new T.InstancedMesh(geo,mat,items.length);m.name=name;
  items.forEach((a,i)=>{dummy.position.set(...a.p);dummy.rotation.set(a.tilt||0,0,0);dummy.scale.set(...a.s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(a.color)m.setColorAt(i,new T.Color(a.color));});
  m.instanceMatrix.needsUpdate=true;m.castShadow=shadow;m.receiveShadow=true;root.add(m);return m;
 }
 const colors=[0xffffff,0xe6d6c4,0xf3e7d8,0xd4bba5,0xf5eee1];
 batch('Timber deck boards',new T.BoxGeometry(1,1,1),deckMat,plan.planks.map((a,i)=>({p:[0,a.y,a.z],s:[a.width,.13,a.depth],tilt:a.tilt,color:colors[i%colors.length]})));
 const pillars=[],caps=[],bolts=[];
 for(const a of plan.posts)for(const x of [-.77,.77]){
  pillars.push({p:[x,a.y+.36,a.z],s:[.12,.79,.12]});
  caps.push({p:[x,a.y+.77,a.z],s:[.155,.055,.155]});
 }
 if(quality!=='Low')for(const a of plan.planks)for(const x of [-.57,.57])bolts.push({p:[x,a.y+.073,a.z],s:[.018,.012,.018],tilt:a.tilt});
 batch('Handrail posts',new T.BoxGeometry(1,1,1),beamMat,pillars);
 batch('Post caps',new T.BoxGeometry(1,1,1),deckMat,caps);
 if(bolts.length)batch('Recessed fasteners',new T.SphereGeometry(1,6,4),metal,bolts,false);
 else metal.dispose();
 function beam(x,offset,radius,name){
  const pts=Array.from({length:33},(_,i)=>{const a=bridgeProfile(i/32,length);return new T.Vector3(x,a.y+offset,a.z)});
  const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,radius,8,false),beamMat);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
 for(const side of [-1,1]){
  beam(side*.77,.72,.07,'Continuous curved handrail');
  beam(side*.77,.35,.038,'Lower safety rail');
  beam(side*.55,-.15,.12,'Load-bearing arch');
 }
 const abutments=[];
 for(const z of [-length/2,length/2])abutments.push({p:[0,.075,z],s:[1.65,.24,.55]});
 batch('Bridge end supports',new T.BoxGeometry(1,1,1),beamMat,abutments);
 return root;
}
