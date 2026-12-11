import * as T from 'three';
import {dragonVertex,dragonAppendagePose,dragonSpineTangent,koiSwimSway} from './dragon-morph.js';
import {plumeGeometry} from './dragon-plume.js';
import {dragonProfiles} from './koi-variants.js';
export function createDragonAppendages(color,index){
 const root=new T.Group();root.name='Dragon legs and tail plume';root.visible=false;
 const profile=dragonProfiles[index],skin=new T.MeshStandardMaterial({color,roughness:.56}),claw=new T.MeshStandardMaterial({color:0xf4e0ae,roughness:.46});
 const sphere=new T.SphereGeometry(1,10,8),cone=new T.ConeGeometry(.019,.095,7);
 const tuftGeo=[plumeGeometry(.26,.032,.09,1),plumeGeometry(.26,.032,.09,-1)];const X=new T.Vector3(1,0,0),axis=new T.Vector3();
 const legs=[],tufts=[];
 function ellipsoid(parent,material,x,y,z,sx,sy,sz){const m=new T.Mesh(sphere,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
 for(const x of [.12,-.22])for(const side of [-1,1]){
  const joint=new T.Group();root.add(joint);
  const upper=ellipsoid(joint,skin,-.035,-.065,side*.06,.065,.052,.105);upper.rotation.x=side*.7;
  const elbow=new T.Group();elbow.position.set(-.075,-.11,side*.125);joint.add(elbow);
  ellipsoid(elbow,skin,.035,-.055,side*.015,.053,.085,.045);
  ellipsoid(elbow,skin,.072,-.112,side*.018,.071,.037,.051);
  for(let k=0;k<3;k++){
   const nail=new T.Mesh(cone,claw);nail.position.set(.13,-.126,side*.018+(k-1)*.037);nail.rotation.z=-2.05;elbow.add(nail);
  }
  legs.push({joint,elbow,x,side});
 }
 const tail=new T.Group();root.add(tail);
 for(let i=0;i<13;i++){const m=new T.Mesh(tuftGeo[i%2],skin),s=profile.mane*(1.15-i*.037);m.position.set(-.015-i*.019,Math.sin(i*1.4)*.037,Math.cos(i*2.4)*.052);m.scale.set(s,s*.9,s);tail.add(m);tufts.push(m)}
 function update(t,age,pose,phase=0){
  root.visible=!!pose&&pose.details>.001;if(!root.visible)return;
  const a=dragonAppendagePose(age);
  for(const {joint,elbow,x,side} of legs){
   joint.visible=a.legs>.001;const scale=Math.max(.001,a.legs);joint.scale.setScalar(scale);
   joint.position.set(...dragonVertex(x,-.07,side*.10+koiSwimSway(x,t,phase),pose,t));
   joint.quaternion.setFromUnitVectors(X,axis.set(...dragonSpineTangent(x,pose,t,phase)));
   joint.rotateZ(.17*Math.sin(t*2+x*7)-.25);
   joint.rotateX(side*(.16+.23*Math.sin(t*2.4+x*9)));
   elbow.rotation.z=.45+.23*Math.sin(t*2.4+x*9+side*.6);
  }
  tail.visible=a.tail>.001;tail.scale.setScalar(Math.max(.001,a.tail));
  tail.position.set(...dragonVertex(-.44,0,koiSwimSway(-.44,t,phase),pose,t));
  tail.quaternion.setFromUnitVectors(X,axis.set(...dragonSpineTangent(-.44,pose,t,phase)));
  for(let i=0;i<tufts.length;i++){tufts[i].rotation.z=.18*Math.sin(t*4-i*.47);tufts[i].rotation.x=.42*Math.sin(t*3-i*.4);tufts[i].rotation.y=.22*Math.sin(t*3.2-i*.36);}
 }
 return {root,update};
}
// One shared effect per school, not per fish. No external assets.
export function createEmergenceSplash(parent,quality){
 const root=new T.Group();root.name='Dragon emergence water ripples';root.visible=false;parent.add(root);
 const ringGeo=new T.RingGeometry(.94,1,48),rings=[];
 for(let i=0;i<3;i++){const material=new T.MeshBasicMaterial({color:0xe0f7f7,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false});const mesh=new T.Mesh(ringGeo,material);mesh.rotation.x=-Math.PI/2;mesh.position.y=.012+i*.002;mesh.renderOrder=9;root.add(mesh);rings.push(mesh)}
 const count=quality==='Low'?16:quality==='High'?60:32,positions=new Float32Array(count*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));
 const material=new T.PointsMaterial({color:0xe9fafb,size:.045,transparent:true,opacity:0,depthWrite:false});const drops=new T.Points(geo,material);drops.frustumCulled=false;root.add(drops);
 function start(x,z){root.position.set(x,-.055,z)}
 function update(age){
  const p=dragonAppendagePose(age);root.visible=age>=.5&&age<4.5;
  if(!root.visible)return;
  for(let i=0;i<rings.length;i++){const f=Math.max(0,Math.min(1,(age-.5-i*.22)/3.4));rings[i].scale.setScalar(.18+f*1.65);rings[i].material.opacity=f>0?.24*(1-f)*(1-f):0}
  for(let i=0;i<count;i++){const f=(Math.max(0,age-.45)*.9+i*.61803398875)%1,a=i*2.399963;const radius=.08+f*(.35+(i%5)*.11);positions[i*3]=Math.cos(a)*radius;positions[i*3+1]=Math.max(0,Math.sin(Math.PI*f))*(.16+(i%7)*.075);positions[i*3+2]=Math.sin(a)*radius}
  geo.attributes.position.needsUpdate=true;material.opacity=.66*p.splash;
 }
 return {start,update,stop(){root.visible=false}};
}
