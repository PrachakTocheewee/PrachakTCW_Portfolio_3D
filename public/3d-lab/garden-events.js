import * as T from 'three';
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
 const max=100,positions=new Float32Array(max*3),colors=new Float32Array(max*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const mat=new T.PointsMaterial({size:.095,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending});
 const lights=new T.Points(geo,mat);lights.frustumCulled=false;group.add(lights);
 const tail=new T.BufferGeometry(),tailPos=new Float32Array(36*3);tail.setAttribute('position',new T.BufferAttribute(tailPos,3));
 const tailMat=new T.PointsMaterial({color:0xc6e5ff,size:.25,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
 const comet=new T.Points(tail,tailMat);comet.frustumCulled=false;skyGroup.add(comet);
 const headGeo=new T.SphereGeometry(.13,12,8),headMat=new T.MeshBasicMaterial({color:0xfff4cf});const head=new T.Mesh(headGeo,headMat);skyGroup.add(head);
 let quality='Medium';const col=new T.Color();
 function update(event,pond,paused=false){
  group.visible=false;skyGroup.visible=false;lotus.visible=false;lights.visible=false;
  if(!event)return;
  const u=Math.min(1,Math.max(0,paused&&event.preview?Math.max(.35,event.age/event.duration):event.age/event.duration));
  const fade=Math.sin(Math.PI*Math.max(.03,Math.min(.97,u))),kind=event.kind;
  if(kind==='lotus'){group.visible=true;lotus.visible=true;lotus.position.set(pond[0]+pond[2]*.48,-.035,pond[1]+pond[3]*.36);lotus.scale.setScalar(.8+fade*.55);for(const {pivot,m,ring} of petals){m.rotation.x=-.1-(1-Math.min(1,u*3))*(1.2-ring*.15);pivot.position.y=ring*.06}return}
  if(kind==='comet'||kind==='meteors'){
   skyGroup.visible=true;const x=-19+38*u,y=15-4*u,z=-23;head.position.set(x,y,z);
   for(let i=0;i<36;i++){const f=i/35;tailPos[i*3]=x-f*7;tailPos[i*3+1]=y+f*.75;tailPos[i*3+2]=z+Math.sin(f*3)*.12;}tail.attributes.position.needsUpdate=true;tailMat.opacity=fade;return;
  }
  group.visible=true;lights.visible=true;
  const count=quality==='Low'?20:quality==='High'?100:55;
  geo.setDrawRange(0,count);
  const palettes={sunbeams:0xffdc88,petals:0xffaec9,golden:0xffd480,birds:0xece5cf,rainbow:0xffffff,fireflies:0xd9f897,aurora:0x8ff4d3,stars:0xc3d5ff,moonbeam:0xe3edff,finaleday:0xffdd9c,finalenight:0xa5dcff};
  for(let i=0;i<count;i++){const a=i*2.399963+u*2,r=1+((i*37)%100)/100*10;positions[i*3]=Math.cos(a)*r;positions[i*3+1]=.35+(i%13)*.29+Math.sin(a+u*8)*.25;positions[i*3+2]=Math.sin(a)*r;col.set(palettes[kind]||0xffe2ad);if(kind==='rainbow'||kind.startsWith('finale'))col.setHSL((i/count+u*.4)%1,.65,.68);colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
  geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;mat.opacity=fade*.9;
 }
 function dispose(){group.removeFromParent();skyGroup.removeFromParent();for(const x of [petalGeo,petalMat,centerGeo,centerMat,geo,mat,tail,tailMat,headGeo,headMat])x.dispose()}
 group.visible=skyGroup.visible=false;
 return {update,skyGroup,setQuality(q){quality=q},dispose};
}
