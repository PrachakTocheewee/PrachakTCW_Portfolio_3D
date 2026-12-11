import * as T from 'three';
import {applyLeafTransmission} from './leaf-transmission.js';
import {inHeadwater} from './forest-water-profile.js';
import {gardenSurfaceHeight} from './garden-surface-profile.js';
import {featureTreeArchitecture} from './feature-tree-architecture.js';
import {curvedTreeWood} from './curved-tree-wood.js';
import {borderFlowerColor,featureLeafProfile} from './flora-design.js';
import {photoMaterial} from './photo-materials.js';
// One connected path network: bridge landings, entrance and an elliptical shore loop.
export function gardenRoutes(p){
 const [x,z,rx,rz]=p;const ring=[];for(let i=0;i<=144;i++){const a=i/144*Math.PI*2;const w=.18*Math.sin(a*3);ring.push(new T.Vector2(x+Math.cos(a)*(rx+1.6+w),z+Math.sin(a)*(rz+1.6+w)))}
 const front=new T.CatmullRomCurve3([new T.Vector3(x+.9,0,13.5),new T.Vector3(x-.6,0,10),new T.Vector3(x,0,z+rz+1.6),new T.Vector3(x,0,z+rz+.45)]);
 const back=new T.CatmullRomCurve3([new T.Vector3(x,0,z-rz-.45),new T.Vector3(x,0,z-rz-1.6),new T.Vector3(x+.5,0,-10),new T.Vector3(x-.4,0,-13)]);
 const grove=new T.CatmullRomCurve3([new T.Vector3(x+rx+1.6,0,z),new T.Vector3(x+rx+3,0,z-3),new T.Vector3(x+rx+4.4,0,z-6.2)]);const source=new T.CatmullRomCurve3([new T.Vector3(x-rx*.70,0,z-rz*.83-1.7),new T.Vector3(x-rx-3,0,z-4.9),new T.Vector3(x-rx-11,0,z-5.4)]);return [ring,front.getPoints(65).map(v=>new T.Vector2(v.x,v.z)),back.getPoints(40).map(v=>new T.Vector2(v.x,v.z)),grove.getPoints(30).map(v=>new T.Vector2(v.x,v.z)),source.getPoints(48).map(v=>new T.Vector2(v.x,v.z))];
}
export function routeDistance(x,z,routes){let d=Infinity;for(const line of routes)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b.x-a.x,dy=b.y-a.y,t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.y)*dy)/Math.max(1e-8,dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(x-a.x-t*dx,z-a.y-t*dy))}return d}
function batch(parent,geo,material,items){const m=new T.InstancedMesh(geo,material,items.length),o=new T.Object3D();items.forEach((a,i)=>{o.position.set(...a.p);o.scale.set(...a.s);o.rotation.set(...a.r);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(a.c))});m.receiveShadow=true;parent.add(m);return m}
export function buildGardenBorders(parent,p,quality,stone){
 const routes=gardenRoutes(p),group=new T.Group();group.name='Connected stone paths and mixed botanical borders';parent.add(group);
 let seed=2841;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rocks=[],moss=[],stems=[],leaves=[],petals=[],hearts=[],lavender=[],seedheads=[],ferns=[],grasses=[],pappus=[];
 const shrubLeaves=[],shrubBranches=[];
 const land=(x,z)=>((x-p[0])/(p[2]+.24))**2+((z-p[1])/(p[3]+.24))**2>1;
 const item=(x,y,z,sx,sy,sz,c,ry=0)=>({p:[x,y+gardenSurfaceHeight(x,z,p),z],s:[sx,sy,sz],r:[0,ry,0],c});
 // Reusable irregular bevelled slabs instead of identical rectangular tiles.
 const shapes=[];for(let k=0;k<5;k++){const points=[];for(let j=0;j<8;j++){const a=j*Math.PI/4,r=.84+rnd()*.29;points.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r))}const g=new T.ExtrudeGeometry(new T.Shape(points),{depth:.055,bevelEnabled:true,bevelSegments:quality==='High'?2:1,bevelSize:.037,bevelThickness:.018});g.rotateX(-Math.PI/2);const v=g.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i),y=v.getY(i);v.setY(i,y+.012*Math.sin(x*9+k)*Math.cos(z*7-k)+.009*Math.sin(x*17+z*13))}g.computeVertexNormals();shapes.push(g)}
 // Original procedural slate relief, shared across all five slab shapes.
 const stoneSize=128,stonePixels=new Uint8Array(stoneSize*stoneSize*4);
 for(let j=0;j<stoneSize;j++)for(let i=0;i<stoneSize;i++){const u=i/stoneSize*6.283185307,v=j/stoneSize*6.283185307;const grain=Math.sin(u*17+Math.sin(v*3))*Math.cos(v*19);const seam=Math.pow(.5+.5*Math.cos(u*3+v*2+.35*Math.sin(v*5)),24);const q=Math.round(135+19*grain+12*Math.sin(u*7-v*4)-42*seam);stonePixels.set([q,q,q,255],(j*stoneSize+i)*4)}
 const stoneRelief=new T.DataTexture(stonePixels,stoneSize,stoneSize,T.RGBAFormat);stoneRelief.wrapS=stoneRelief.wrapT=T.RepeatWrapping;stoneRelief.magFilter=T.LinearFilter;stoneRelief.minFilter=T.LinearMipmapLinearFilter;stoneRelief.generateMipmaps=true;stoneRelief.needsUpdate=true;
 const pathStone=stone.clone();pathStone.bumpMap=stoneRelief;pathStone.bumpScale=.045;pathStone.roughness=.91;photoMaterial(pathStone,'rock',1,1,{tint:0xe5e1d4});
 // Mossy boulder photos are too dark for the worn walking faces: retain the
 // photographic detail but lift the neutral slate base in linear color space.
 pathStone.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27,.29,.27), .38);');};pathStone.customProgramCacheKey=()=>'worn-slate-v1';
 const tiles=shapes.map(()=>[]),occupied=new Set();
 for(const line of routes){let carry=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],len=a.distanceTo(b);carry+=len;if(carry<.38)continue;carry=0;const angle=Math.atan2(b.x-a.x,b.y-a.y);for(const sign of [-1,1]){const x=b.x+Math.cos(angle)*sign*.34,z=b.y-Math.sin(angle)*sign*.34,key=Math.round(x*3)+','+Math.round(z*3);if(occupied.has(key)||!land(x,z)||inHeadwater(x,z,p))continue;occupied.add(key);tiles[Math.floor(rnd()*5)].push(item(x,.002,z,.34+rnd()*.08,.65,.22+rnd()*.07,[0xb9b5a2,0xa6a99c,0xc1bcac,0x999c91][Math.floor(rnd()*4)],angle+(rnd()-.5)*.24));if(rnd()<.32)moss.push(item(x+sign*.37,.035,z,.18,.035,.12,0x718440,rnd()*6.28))}}}
 for(let k=0;k<5;k++){const slab=batch(group,shapes[k],pathStone,tiles[k]);slab.name='Worn slate path '+k;slab.castShadow=quality==='High';}
 const plantMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.93});
 const plant=(x,z,type)=>{if(!land(x,z)||routeDistance(x,z,routes)<.92||Math.abs(x-p[0])<1.12&&Math.abs(z-p[1])<p[3]+1.1)return;const h=type===0?.35+rnd()*.35:type===4?.15+rnd()*.12:.22+rnd()*.23;stems.push(item(x,h*.5,z,.008,h,.008,0x547c36));for(let j=0;j<3;j++){const a=rnd()*6.28;leaves.push(item(x+Math.cos(a)*.06,h*(.2+j*.12),z+Math.sin(a)*.06,.085,.014,.027,0x688c49,a))}
 if(type===0){for(let j=0;j<7;j++)lavender.push(item(x+Math.cos(j*2.4)*.025,h+j*.023,z+Math.sin(j*2.4)*.025,.027,.034,.027,j%2?0xb38ad9:0x8752b4))}
 else if(type===4){seedheads.push(item(x,h,z,.016,.016,.016,0xb8a68b));const n=quality==='High'?34:18;for(let j=0;j<n;j++){const v=(j+.5)/n*2-1,a=j*2.39996,rr=Math.sqrt(1-v*v),o=item(x+Math.cos(a)*rr*.034,h+v*.034,z+Math.sin(a)*rr*.034,.002,.037,.002,0xf4eee2);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a)*rr,v,Math.sin(a)*rr));const e=new T.Euler().setFromQuaternion(q);o.r=[e.x,e.y,e.z];pappus.push(o)}}
 else if(type===5){for(let j=0;j<6;j++){const a=j*2.4;hearts.push(item(x+Math.cos(a)*.065,h+rnd()*.035,z+Math.sin(a)*.065,.022,.022,.022,0xfff7ed))}}
 else{const radius=.055+rnd()*.035,n=9+Math.floor(rnd()*4),c=borderFlowerColor(type,Math.floor(rnd()*3));hearts.push(item(x,h+.007,z,radius*.35,.018,radius*.35,0xd8a132));for(let j=0;j<n;j++){const a=j*6.283/n;petals.push(item(x+Math.cos(a)*radius*.7,h,z+Math.sin(a)*radius*.7,radius*.68,.055,radius*.21,c,-a))}}};
 const clusters=quality==='Low'?30:quality==='High'?110:65;
 for(let i=0;i<clusters;i++){const line=routes[i%routes.length],b=line[Math.floor(rnd()*line.length)],a=rnd()*6.28,dist=1.1+rnd()*.85,x=b.x+Math.cos(a)*dist,z=b.y+Math.sin(a)*dist;const type=i%6;for(let j=0;j<(quality==='High'?13:8);j++){const u=rnd()*6.28,r=Math.sqrt(rnd())*.46;plant(x+Math.cos(u)*r,z+Math.sin(u)*r,type)}}
 // Understory: asymmetric fern fronds and tapered grass blades in irregular colonies.
 const frondPositions=[],frondIndices=[];
 function leaflet(x,y,z,dx,dy,dz,w){const b=frondPositions.length/3;frondPositions.push(x,y,z,x+dx*.45-w,y+dy*.45,z+dz*.45,x+dx,y+dy,z+dz,x+dx*.45+w,y+dy*.45,z+dz*.45,x+dx*.45,y+dy*.45+.012,z+dz*.45);frondIndices.push(b,b+1,b+4,b+1,b+2,b+4,b+2,b+3,b+4,b+3,b,b+4)}
 for(let j=1;j<=13;j++){const t=j/14,y=.65*Math.sin(t*2.1),z=t*.84,w=.18*Math.sin(Math.PI*t)*(.9-.35*t);for(const sign of [-1,1])leaflet(0,y,z,sign*w,.045,.075,.025*(1-t*.65))}
 const fernGeo=new T.BufferGeometry();fernGeo.setAttribute('position',new T.Float32BufferAttribute(frondPositions,3));fernGeo.setIndex(frondIndices);fernGeo.computeVertexNormals();
 // Folded, tapered grass blade with a raised midrib and curved silhouette.
 const blade=new T.BufferGeometry(),bladePositions=[],bladeIndices=[];
 const segments=quality==='High'?6:quality==='Medium'?4:3;
 for(let j=0;j<segments;j++){
  const t=j/segments,w=.045*Math.pow(1-t,.8),z=.36*t*t;
  bladePositions.push(-w,t,z,w,t,z,0,t,z+.025*Math.sin(Math.PI*t));
  if(j>0){const a=(j-1)*3,b=j*3;bladeIndices.push(a,b,a+2,a+2,b,b+2,a+2,b+2,a+1,a+1,b+2,b+1)}
 }
 const tip=bladePositions.length/3,a=tip-3;bladePositions.push(0,1,.36);bladeIndices.push(a,tip,a+2,a+2,tip,a+1);
 blade.setAttribute('position',new T.Float32BufferAttribute(bladePositions,3));blade.setIndex(bladeIndices);blade.computeVertexNormals();
 const count=quality==='High'?125:quality==='Medium'?75:36;
 for(let i=0;i<count;i++){const line=routes[i%routes.length],b=line[Math.floor(rnd()*line.length)],a=rnd()*6.28,d=1.25+rnd()*1.7,x=b.x+Math.cos(a)*d,z=b.y+Math.sin(a)*d;if(!land(x,z)||routeDistance(x,z,routes)<1.05)continue;
 if(i%3===0){const size=.35+rnd()*.48;for(let j=0;j<7;j++){const scale=size*(.65+rnd()*.45);ferns.push(item(x,.015,z,scale,scale,scale,[0x355a29,0x547d38,0x72934c][j%3],j*2.399+rnd()*.4))}}
 else for(let j=0;j<12;j++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.24,h=.13+rnd()*.34;grasses.push(item(x+Math.cos(a)*r,.01,z+Math.sin(a)*r,h*.7,h,h,[0x526b32,0x82934b,0x647f3b][j%3],a))}
 }
 // Layered low woodland shrubs, with visible woody stems and pointed evergreen leaves.
 const shrubCount=quality==='Low'?12:quality==='Medium'?24:40;
 for(let i=0;i<shrubCount;i++){
  const line=routes[i%routes.length],b=line[Math.floor(rnd()*line.length)],a=rnd()*6.283,d=1.65+rnd()*1.4,x=b.x+Math.cos(a)*d,z=b.y+Math.sin(a)*d;
  if(!land(x,z)||routeDistance(x,z,routes)<1.5||Math.abs(x)>13||Math.abs(z)>12)continue;
  const h=.35+rnd()*.45,r=.25+rnd()*.18,ground=gardenSurfaceHeight(x,z,p);
  for(let j=0;j<7;j++){
   const az=j*2.39996,tip=new T.Vector3(x+Math.cos(az)*r,ground+h*(.55+rnd()*.45),z+Math.sin(az)*r),base=new T.Vector3(x,ground+.025,z),delta=tip.clone().sub(base),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
   shrubBranches.push({p:base.clone().lerp(tip,.5).toArray(),s:[.009,delta.length(),.009],r:[e.x,e.y,e.z],c:0x66543a});
   for(let k=0;k<(quality==='High'?22:12);k++){
    const t=.4+rnd()*.6,phi=rnd()*6.283,rr=Math.sqrt(rnd())*.15,pos=base.clone().lerp(tip,t);
    shrubLeaves.push({p:[pos.x+Math.cos(phi)*rr,pos.y+(rnd()-.5)*.13,pos.z+Math.sin(phi)*rr],s:[.065+rnd()*.045,.11+rnd()*.06,.09],r:[(rnd()-.5)*1.8,phi,rnd()*2-1],c:[0x2e622f,0x46843d,0x70a749,0x90b659][Math.floor(rnd()*4)]});
   }
  }
 }
 // Curved evergreen leaf with a continuous raised midrib and tapered outline.
 const shrubGeo=new T.BufferGeometry();
 function shrubLeafData(quality) {
 const segments=quality==='High'?5:quality==='Medium'?4:3;
 const positions=[0,0,0],indices=[];
 for(let j=1;j<segments;j++){
  const t=j/segments,w=.44*Math.pow(Math.sin(Math.PI*t),.8),z=-.16*t*t;
  positions.push(-w,t,z,0,t,z+.10*Math.sin(Math.PI*t),w,t,z);
  const b=1+(j-1)*3;
  if(j===1)indices.push(0,b,b+1,0,b+1,b+2);
  else {const a=b-3;indices.push(a,b,b+1,a,b+1,a+1,a+1,b+1,b+2,a+1,b+2,a+2);}
 }
 const tip=positions.length/3,b=tip-3;positions.push(0,1,-.16);indices.push(b,tip,b+1,b+1,tip,b+2);
 return {positions,indices};
 }
 const shrubLeaf=shrubLeafData(quality);
 shrubGeo.setAttribute('position',new T.Float32BufferAttribute(shrubLeaf.positions,3));shrubGeo.setIndex(shrubLeaf.indices);shrubGeo.computeVertexNormals();
 const foliageMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.84,side:T.DoubleSide});if(shrubLeaves.length){batch(group,shrubGeo,foliageMat,shrubLeaves).castShadow=quality!=='Low';batch(group,new T.CylinderGeometry(.5,1,1,5),plantMat,shrubBranches)}else shrubGeo.dispose();if(ferns.length)batch(group,fernGeo,foliageMat,ferns);else fernGeo.dispose();if(grasses.length)batch(group,blade,foliageMat,grasses);if(pappus.length)batch(group,new T.CylinderGeometry(.5,1,1,3),plantMat,pappus);
 // Curved petal geometry with a raised midrib, rather than ellipsoid beads.
 const petalGeo=new T.BufferGeometry();petalGeo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,-.5,.09,-.75,.45,.12,-1,1,.26,-.55,1,.26,.55,.45,.12,1,-.5,.09,.75,0,.22,0],3));petalGeo.setIndex([0,1,7,1,2,7,2,3,7,3,4,7,4,5,7,5,6,7,6,0,7]);petalGeo.computeVertexNormals();
 // Low irregular moss mats with tiny upright shoots, concentrated at stone joints.
 const mossMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide});
 const mossGeo=new T.IcosahedronGeometry(1,2),mp=mossGeo.attributes.position;
 for(let i=0;i<mp.count;i++){const x=mp.getX(i),y=mp.getY(i),z=mp.getZ(i),k=1+.13*Math.sin(x*17+z*13)*Math.cos(y*11-z*9);mp.setXYZ(i,x*k,y*k,z*k)}mossGeo.computeVertexNormals();
 const mossShoots=[];for(const m of moss){const n=quality==='High'?22:quality==='Medium'?12:5;for(let j=0;j<n;j++){const a=rnd()*6.283,r=Math.sqrt(rnd())*.88,h=.012+rnd()*.018;mossShoots.push(item(m.p[0]+Math.cos(a)*r*m.s[0],m.p[1]-gardenSurfaceHeight(m.p[0],m.p[2],p)+m.s[1]*Math.sqrt(1-r*r),m.p[2]+Math.sin(a)*r*m.s[2],h*.7,h,h,[0x4c642b,0x748a3b,0x91a34c][j%3],a))}}
 batch(group,mossGeo,mossMat,moss);if(mossShoots.length)batch(group,blade,mossMat,mossShoots);else if(!grasses.length)blade.dispose();batch(group,new T.CylinderGeometry(1,1,1,5),plantMat,stems);const ellipsoid=new T.SphereGeometry(1,8,5);batch(group,ellipsoid,plantMat,leaves);batch(group,petalGeo,foliageMat,petals);batch(group,ellipsoid,plantMat,hearts).name='Border flower centres';batch(group,ellipsoid,plantMat,lavender);batch(group,new T.IcosahedronGeometry(1,2),plantMat,seedheads).name='Dandelion seed heads';
 return {routes,group,dispose(){group.removeFromParent();const gs=new Set(),ms=new Set();group.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material&&o.material!==stone)ms.add(o.material)});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());stoneRelief.dispose()}};
}

// Optional replacement for naturalTree. Original procedural geometry and material data;
// no external texture or asset dependencies. Return a crown group compatible with garden.js.
export function buildBotanicalTree(parent,kind,x,z,h,rnd=Math.random,quality='High'){
 const root=new T.Group();root.position.set(x,0,z);root.name='Botanical '+kind;parent.add(root);
 const crown=new T.Group();root.add(crown);
 const V=(x,y,z)=>new T.Vector3(x,y,z),branches=[],foliage=[],centers=[],sakura=kind==='sakura';
 const colors=sakura?[0xf49fbe,0xffdfeb,0xdd79a6,0xffbdd5,0xf38db5]:kind==='ginkgo'?[0xd6b43c,0xf0cb49,0xb7a83b,0xf5d65e]:[0xa33e29,0xd35c32,0xe58b43,0x85332a];
 const bark=new T.MeshStandardMaterial({color:0xffffff,roughness:.96});const profile=featureLeafProfile(kind);
 // Cylindrical bark grooves, irregular lengthwise bands and subtle relief.
 const n=128,px=new Uint8Array(n*n*4),height=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=j/n*Math.PI*2,v=sakura?.52+.13*Math.sin(a*4+b*23)+.12*Math.cos(b*41+Math.sin(a*9)*2)+.07*Math.sin(a*19+b*7):.5+.22*Math.sin(a*17+.8*Math.sin(b*2))+.13*Math.sin(a*31+b*.6)+.09*Math.cos(a*7-b*3),q=Math.max(0,Math.min(255,Math.round(v*255))),k=(j*n+i)*4;px.set([Math.round(68+q*.26),Math.round(48+q*.23),Math.round(35+q*.20),255],k);height.set([q,q,q,255],k)}
 const tex=(data)=>{const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
 bark.map=tex(px);bark.map.colorSpace=T.SRGBColorSpace;bark.bumpMap=tex(height);bark.bumpScale=sakura?.028:.065;photoMaterial(bark,'bark',1,3,{tint:0xb3a18c});
 const architecture=featureTreeArchitecture(kind,quality,rnd),perTip=quality==='Low'?10:quality==='Medium'?22:36;
 for(const tip of architecture.tips){
  const end=V(...tip.point).multiplyScalar(h);
  for(let l=0;l<perTip;l++){
   const u=rnd()*6.283,v=rnd()*2-1,r=Math.cbrt(rnd())*h*tip.spread,q=Math.sqrt(1-v*v)*r;
   const pos=end.clone().add(V(Math.cos(u)*q,v*r*.65*profile.vertical,Math.sin(u)*q));
   const size=h*(sakura?.0145:profile.size)*(.60+rnd()*.85),rot=[rnd()*Math.PI,rnd()*6.283,rnd()*6.283],color=colors[Math.floor(rnd()*colors.length)];
   foliage.push({p:pos.toArray(),s:[size,size,size],r:rot,c:color});
   if(sakura&&quality==='High'&&l%3===0)centers.push({p:pos.toArray(),s:[size*.15,size*.15,size*.15],r:rot,c:0xc87e83});
  }
 }
 const positions=[],indices=[];
 if(sakura){for(let k=0;k<5;k++){const a=k*6.283/5,b=positions.length/3;for(const [r,w,y] of [[0,0,0],[.48,-.36,.05],[.94,-.29,.13],[1.03,0,.09],[.94,.29,.13],[.48,.36,.05],[.61,0,.22]])positions.push(Math.cos(a)*r-Math.sin(a)*w,y,Math.sin(a)*r+Math.cos(a)*w);for(let j=0;j<6;j++)indices.push(b+j,b+(j+1)%6,b+6)}}
 else{const outline=kind==='ginkgo'?[[0,0],[-.6,.55],[-.9,.85],[-.55,1.12],[-.12,1.16],[0,1.02],[.12,1.16],[.55,1.12],[.9,.85],[.6,.55]]:[[0,0],[-.25,.32],[-.82,.42],[-.42,.57],[-.66,.95],[-.22,.78],[0,1.35],[.22,.78],[.66,.95],[.42,.57],[.82,.42],[.25,.32]];for(const [a,b] of outline)positions.push(a,.07*Math.abs(a),b);const c=positions.length/3;positions.push(0,.13,.52);for(let j=0;j<c;j++)indices.push(j,(j+1)%c,c)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
 // UVs follow the leaf fan or each individual petal, with a procedural vein/relief map.
 const uv=[];for(let i=0;i<positions.length;i+=3){if(sakura){const j=(i/3)%7;uv.push(...[[.5,0],[.12,.48],[.18,.94],[.5,1],[.82,.94],[.88,.48],[.5,.61]][j])}else uv.push(.5+positions[i]*.5,positions[i+2]/1.35)}
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const veinSize=128,veinPixels=new Uint8Array(veinSize*veinSize*4),reliefPixels=new Uint8Array(veinPixels.length);
 for(let y=0;y<veinSize;y++)for(let x=0;x<veinSize;x++){
  const u=x/(veinSize-1),v=y/(veinSize-1),d=Math.abs(u-.5);
  const main=Math.exp(-d*d/(sakura?.0008:.00012));
  const phase=kind==='ginkgo'?Math.atan2(u-.5,Math.max(.035,v))*19: (v-d*.72)*42;
  const fine=Math.pow(.5+.5*Math.cos(phase),18)*(1-v*.65);
  const noise=.5+.5*Math.sin(x*12.9898+y*78.233);
  const tint=Math.min(255,Math.round(224+main*16+fine*9+noise*6));
  const k=(y*veinSize+x)*4;veinPixels.set([tint,tint,Math.max(0,tint-(sakura?0:8)),255],k);
  const q=Math.round(110+main*65+fine*36+noise*8);reliefPixels.set([q,q,q,255],k);
 }
 const leafMap=tex(veinPixels),leafRelief=tex(reliefPixels);leafMap.colorSpace=T.SRGBColorSpace;
 const leafMat=applyLeafTransmission(new T.MeshStandardMaterial({color:0xffffff,map:leafMap,bumpMap:leafRelief,bumpScale:sakura?.008:.012,roughness:sakura?.78:.69,side:T.DoubleSide,emissive:sakura?0x46202a:0x17270c,emissiveIntensity:.025}),kind);
 // Overlapping tapered segments and rounded junctions hide open-looking branch seams.
 const wood=curvedTreeWood(architecture.paths,h,quality,bark);root.add(wood);
 const leaves=batch(crown,geo,leafMat,foliage);leaves.name=sakura?'Sakura full bloom':'Botanical '+kind+' leaves';if(sakura)leaves.userData.blossoms=foliage.length;else leaves.userData.seasonFoliage=kind;leaves.castShadow=quality!=='Low';
 // Distance LOD keeps the same crown silhouette by sampling across every branch,
 // not by truncating the original branch-ordered instance array.
 const ordered=foliage.filter((_,i)=>i%4===0).concat(foliage.filter((_,i)=>i%4===2),foliage.filter((_,i)=>i%2===1));
 const dummy=new T.Object3D();
 ordered.forEach((a,i)=>{dummy.position.set(...a.p);dummy.scale.set(...a.s);dummy.rotation.set(...a.r);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,new T.Color(a.c))});
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.computeBoundingSphere();
 // Opt-in integration hook: call with the active camera once per frame.
 const worldPosition=new T.Vector3();let lod=0;
 crown.userData.updateLOD=(camera)=>{
  if(!camera)return;
  root.getWorldPosition(worldPosition);
  const distance=worldPosition.distanceTo(camera.getWorldPosition(cameraPosition))/Math.max(h,.01);
  if(lod===0&&distance>5.5)lod=1;
  else if(lod===1&&distance<4.8)lod=0;
  else if(lod===1&&distance>9)lod=2;
  else if(lod===2&&distance<8)lod=1;
  leaves.count=lod===0?ordered.length:lod===1?Math.ceil(ordered.length/2):Math.ceil(ordered.length/4);
  leaves.castShadow=quality!=='Low'&&lod<2;
 };
 const cameraPosition=new T.Vector3();
 if(centers.length){const centerMesh=batch(crown,new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),centers);const update=crown.userData.updateLOD;crown.userData.updateLOD=(camera)=>{update(camera);centerMesh.visible=lod===0}}
 root.userData.dispose=()=>{root.removeFromParent();const gs=new Set(),ms=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material)});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());bark.map?.dispose();bark.bumpMap?.dispose();leafMap.dispose();leafRelief.dispose()};
 return crown;
}
