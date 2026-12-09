import * as T from 'three';
import {finaleState,eventParticle} from './finale-state.js';
import {celestialEffectPosition} from './celestial-effect-state.js';
// Lightweight original procedural effects; no remote assets or extra renderer.
export function createGardenEvents(scene){
 const group=new T.Group(),skyGroup=new T.Group();group.name='Garden events';skyGroup.name='Celestial events';scene.add(group,skyGroup);
 const petalGeo=new T.SphereGeometry(1,12,8),petalMat=new T.MeshStandardMaterial({color:0xf6a5cd,roughness:.55,emissive:0x6b1645,emissiveIntensity:.12});
 const lotus=new T.Group();group.add(lotus);
 const petals=[];
 for(let ring=0;ring<2;ring++)for(let i=0;i<8;i++){
  const pivot=new T.Group();pivot.rotation.y=i*Math.PI/4+ring*Math.PI/8;lotus.add(pivot);
  const m=new T.Mesh(petalGeo,petalMat);m.scale.set(.12,.055,.28-ring*.06);m.position.z=.2-ring*.06;pivot.add(m);petals.push({pivot,m,ring});
 }
 const centerGeo=new T.SphereGeometry(.11,12,8),centerMat=new T.MeshStandardMaterial({color:0xffd578,emissive:0xe0a32b,emissiveIntensity:.3});const center=new T.Mesh(centerGeo,centerMat);center.position.y=.09;lotus.add(center);
 const max=120,positions=new Float32Array(max*3),colors=new Float32Array(max*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const mat=new T.PointsMaterial({size:.095,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending});
 const lights=new T.Points(geo,mat);lights.frustumCulled=false;group.add(lights);
 const tail=new T.BufferGeometry(),tailPos=new Float32Array(36*3);tail.setAttribute('position',new T.BufferAttribute(tailPos,3));
 const tailMat=new T.PointsMaterial({color:0xc6e5ff,size:.25,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
 const comet=new T.Points(tail,tailMat);comet.frustumCulled=false;skyGroup.add(comet);
 const haloGeo=new T.RingGeometry(.96,1,96),haloMat=new T.MeshBasicMaterial({color:0xffdb86,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false,toneMapped:false});const halo=new T.Mesh(haloGeo,haloMat);skyGroup.add(halo);
 const eclipseGeo=new T.CircleGeometry(1,64),eclipseMat=new T.MeshBasicMaterial({color:0x9e482f,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide,toneMapped:false});const eclipse=new T.Mesh(eclipseGeo,eclipseMat);skyGroup.add(eclipse);
 const headGeo=new T.SphereGeometry(.13,12,8),headMat=new T.MeshBasicMaterial({color:0xfff4cf});const head=new T.Mesh(headGeo,headMat);skyGroup.add(head);
 let quality='Medium';const col=new T.Color();
 function update(event,pond,paused=false,celestial=null){
  group.visible=false;skyGroup.visible=false;lotus.visible=false;lights.visible=false;halo.visible=eclipse.visible=false;
  if(!event)return;
  const u=Math.min(1,Math.max(0,paused&&event.preview?Math.max(event.kind.startsWith('finale')?.12:.35,event.age/event.duration):event.age/event.duration));
  const fade=Math.sin(Math.PI*Math.max(.03,Math.min(.97,u))),kind=event.kind,finale=finaleState({...event,age:u*event.duration});
  head.visible=comet.visible=false;lights.visible=false;
  if(kind==='solar'||kind==='lunar'){
   // Artistic simulation, aligned with the current visible celestial body when available.
   const lunar=kind==='lunar',target=celestialEffectPosition(kind,celestial);
   const az=target.az*Math.PI/180,alt=target.alt*Math.PI/180;
   const v=new T.Vector3(Math.cos(alt)*Math.sin(az),Math.sin(alt),-Math.cos(alt)*Math.cos(az));
   skyGroup.visible=true;halo.visible=true;halo.position.copy(v).multiplyScalar(48);halo.position.y+=2;halo.lookAt(0,2,0);halo.scale.setScalar(lunar?.82:4.5);haloMat.color.set(lunar?0xe8b09a:0xffdc88);haloMat.opacity=fade*.8;
   if(lunar){eclipse.visible=true;eclipse.position.copy(v).multiplyScalar(47.8);eclipse.position.y+=2;eclipse.lookAt(0,2,0);eclipse.scale.setScalar(.72);eclipseMat.opacity=.88*fade;}return;
  }
  if(kind==='lotus'){group.visible=true;lotus.visible=true;lotus.position.set(pond[0]+pond[2]*.48,-.035,pond[1]+pond[3]*.36);lotus.scale.setScalar(.8+fade*.55);for(const {pivot,m,ring} of petals){m.rotation.x=-.1-(1-Math.min(1,u*3))*(1.2-ring*.15);pivot.position.y=ring*.06}return}
  if(kind==='comet'||kind==='meteors'){
   skyGroup.visible=true;head.visible=comet.visible=true;const x=-19+38*u,y=15-4*u,z=-23;head.position.set(x,y,z);
   for(let i=0;i<36;i++){const f=kind==='meteors'?(i%12)/11:i/35,branch=kind==='meteors'?Math.floor(i/12):0;tailPos[i*3]=x-f*(kind==='meteors'?3:7)-branch*6;tailPos[i*3+1]=y+f*.75+branch*2;tailPos[i*3+2]=z+Math.sin(f*3)*.12;}head.visible=kind==='comet';tail.attributes.position.needsUpdate=true;tailMat.opacity=fade;return;
  }
  const isCelestialEffect=['aurora','stars','moonbeam','rainbow'].includes(kind)||kind==='finalenight';
  const owner=isCelestialEffect?skyGroup:group;if(lights.parent!==owner)owner.add(lights);owner.visible=true;lights.visible=true;
  const count=quality==='Low'?20:quality==='High'?(finale?120:100):55;
  mat.size=kind==='petals'?.12:kind==='aurora'?.32:kind==='rainbow'?.22:kind==='birds'?.12:finale?.15:.095;
  geo.setDrawRange(0,count);
  const palettes={sunbeams:0xffdc88,petals:0xffaec9,golden:0xffd480,birds:0xece5cf,rainbow:0xffffff,fireflies:0xd9f897,aurora:0x8ff4d3,stars:0xc3d5ff,moonbeam:0xe3edff,finaleday:0xffdd9c,finalenight:0xa5dcff};
  for(let i=0;i<count;i++){const p=eventParticle(kind,i,count,finale?finale.progress:u,finale?.minute,finale?.chapter);positions[i*3]=p.x;positions[i*3+1]=p.y;positions[i*3+2]=p.z;col.set(palettes[kind]||0xffe2ad);if(p.hue!==null)col.setHSL(p.hue,.65,.68);colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
  geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;mat.opacity=finale?Math.max(.25,fade)*.9:fade*.9;
 }
 function dispose(){group.removeFromParent();skyGroup.removeFromParent();for(const x of [petalGeo,petalMat,centerGeo,centerMat,geo,mat,tail,tailMat,headGeo,headMat,haloGeo,haloMat,eclipseGeo,eclipseMat])x.dispose()}
 group.visible=skyGroup.visible=false;
 return {update,skyGroup,setQuality(q){quality=q},dispose};
}
