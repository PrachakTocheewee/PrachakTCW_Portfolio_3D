import * as T from 'three';
// One connected path network: bridge landings, entrance and an elliptical shore loop.
export function gardenRoutes(p){
 const [x,z,rx,rz]=p;const ring=[];for(let i=0;i<=144;i++){const a=i/144*Math.PI*2;const w=.18*Math.sin(a*3);ring.push(new T.Vector2(x+Math.cos(a)*(rx+1.6+w),z+Math.sin(a)*(rz+1.6+w)))}
 const front=new T.CatmullRomCurve3([new T.Vector3(x+.9,0,13.5),new T.Vector3(x-.6,0,10),new T.Vector3(x,0,z+rz+1.6),new T.Vector3(x,0,z+rz+.45)]);
 const back=new T.CatmullRomCurve3([new T.Vector3(x,0,z-rz-.45),new T.Vector3(x,0,z-rz-1.6),new T.Vector3(x+.5,0,-10),new T.Vector3(x-.4,0,-13)]);
 return [ring,front.getPoints(65).map(v=>new T.Vector2(v.x,v.z)),back.getPoints(40).map(v=>new T.Vector2(v.x,v.z))];
}
export function routeDistance(x,z,routes){let d=Infinity;for(const line of routes)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b.x-a.x,dy=b.y-a.y,t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.y)*dy)/Math.max(1e-8,dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(x-a.x-t*dx,z-a.y-t*dy))}return d}
function batch(parent,geo,material,items){const m=new T.InstancedMesh(geo,material,items.length),o=new T.Object3D();items.forEach((a,i)=>{o.position.set(...a.p);o.scale.set(...a.s);o.rotation.set(...a.r);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(a.c))});m.receiveShadow=true;parent.add(m);return m}
export function buildGardenBorders(parent,p,quality,stone){
 const routes=gardenRoutes(p),group=new T.Group();group.name='Connected stone paths and mixed botanical borders';parent.add(group);
 let seed=2841;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rocks=[],moss=[],stems=[],leaves=[],petals=[],hearts=[],lavender=[],seedheads=[],ferns=[],grasses=[],pappus=[];
 const land=(x,z)=>((x-p[0])/(p[2]+.24))**2+((z-p[1])/(p[3]+.24))**2>1;
 const item=(x,y,z,sx,sy,sz,c,ry=0)=>({p:[x,y,z],s:[sx,sy,sz],r:[0,ry,0],c});
 // Reusable irregular bevelled slabs instead of identical rectangular tiles.
 const shapes=[];for(let k=0;k<5;k++){const points=[];for(let j=0;j<8;j++){const a=j*Math.PI/4,r=.84+rnd()*.29;points.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r))}const g=new T.ExtrudeGeometry(new T.Shape(points),{depth:.09,bevelEnabled:true,bevelSegments:1,bevelSize:.05,bevelThickness:.035});g.rotateX(-Math.PI/2);shapes.push(g)}
 const tiles=shapes.map(()=>[]),occupied=new Set();
 for(const line of routes){let carry=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],len=a.distanceTo(b);carry+=len;if(carry<.38)continue;carry=0;const angle=Math.atan2(b.x-a.x,b.y-a.y);for(const sign of [-1,1]){const x=b.x+Math.cos(angle)*sign*.34,z=b.y-Math.sin(angle)*sign*.34,key=Math.round(x*3)+','+Math.round(z*3);if(occupied.has(key)||!land(x,z))continue;occupied.add(key);tiles[Math.floor(rnd()*5)].push(item(x,.018,z,.34+rnd()*.08,.72,.19+rnd()*.07,[0xb9b5a2,0xa6a99c,0xc1bcac,0x999c91][Math.floor(rnd()*4)],angle+(rnd()-.5)*.24));if(rnd()<.32)moss.push(item(x+sign*.37,.035,z,.18,.035,.12,0x718440,rnd()*6.28))}}}
 for(let k=0;k<5;k++)batch(group,shapes[k],stone,tiles[k]);
 const plantMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.93});
 const plant=(x,z,type)=>{if(!land(x,z)||routeDistance(x,z,routes)<.92||Math.abs(x-p[0])<1.12&&Math.abs(z-p[1])<p[3]+1.1)return;const h=type===0?.35+rnd()*.35:type===4?.15+rnd()*.12:.22+rnd()*.23;stems.push(item(x,h*.5,z,.008,h,.008,0x547c36));for(let j=0;j<3;j++){const a=rnd()*6.28;leaves.push(item(x+Math.cos(a)*.06,h*(.2+j*.12),z+Math.sin(a)*.06,.085,.014,.027,0x688c49,a))}
 if(type===0){for(let j=0;j<7;j++)lavender.push(item(x+Math.cos(j*2.4)*.025,h+j*.023,z+Math.sin(j*2.4)*.025,.027,.034,.027,j%2?0xa78bc8:0x77519d))}
 else if(type===4){seedheads.push(item(x,h,z,.016,.016,.016,0xb8a68b));const n=quality==='High'?34:18;for(let j=0;j<n;j++){const v=(j+.5)/n*2-1,a=j*2.39996,rr=Math.sqrt(1-v*v),o=item(x+Math.cos(a)*rr*.034,h+v*.034,z+Math.sin(a)*rr*.034,.002,.037,.002,0xf4eee2);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a)*rr,v,Math.sin(a)*rr));const e=new T.Euler().setFromQuaternion(q);o.r=[e.x,e.y,e.z];pappus.push(o)}}
 else if(type===5){for(let j=0;j<6;j++){const a=j*2.4;hearts.push(item(x+Math.cos(a)*.065,h+rnd()*.035,z+Math.sin(a)*.065,.022,.022,.022,0xfff7ed))}}
 else{const radius=.055+rnd()*.035,n=9+Math.floor(rnd()*4),c=[0xffffff,0xf8f5e9,0xeec541,0xf3a2b8][type];hearts.push(item(x,h+.007,z,radius*.35,.018,radius*.35,0xd8a132));for(let j=0;j<n;j++){const a=j*6.283/n;petals.push(item(x+Math.cos(a)*radius*.7,h,z+Math.sin(a)*radius*.7,radius*.68,.055,radius*.21,c,-a))}}};
 const clusters=quality==='Low'?30:quality==='High'?110:65;
 for(let i=0;i<clusters;i++){const line=routes[i%routes.length],b=line[Math.floor(rnd()*line.length)],a=rnd()*6.28,dist=1.1+rnd()*.85,x=b.x+Math.cos(a)*dist,z=b.y+Math.sin(a)*dist;const type=i%6;for(let j=0;j<(quality==='High'?13:8);j++){const u=rnd()*6.28,r=Math.sqrt(rnd())*.46;plant(x+Math.cos(u)*r,z+Math.sin(u)*r,type)}}
 // Understory: asymmetric fern fronds and tapered grass blades in irregular colonies.
 const frondPositions=[],frondIndices=[];
 function leaflet(x,y,z,dx,dy,dz,w){const b=frondPositions.length/3;frondPositions.push(x,y,z,x+dx*.45-w,y+dy*.45,z+dz*.45,x+dx,y+dy,z+dz,x+dx*.45+w,y+dy*.45,z+dz*.45,x+dx*.45,y+dy*.45+.012,z+dz*.45);frondIndices.push(b,b+1,b+4,b+1,b+2,b+4,b+2,b+3,b+4,b+3,b,b+4)}
 for(let j=1;j<=13;j++){const t=j/14,y=.65*Math.sin(t*2.1),z=t*.84,w=.18*Math.sin(Math.PI*t)*(.9-.35*t);for(const sign of [-1,1])leaflet(0,y,z,sign*w,.045,.075,.025*(1-t*.65))}
 const fernGeo=new T.BufferGeometry();fernGeo.setAttribute('position',new T.Float32BufferAttribute(frondPositions,3));fernGeo.setIndex(frondIndices);fernGeo.computeVertexNormals();
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.045,0,0,.045,0,0,-.032,.35,.035,.032,.35,.035,-.017,.72,.15,.017,.72,.15,0,1,.36],3));blade.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]);blade.computeVertexNormals();
 const count=quality==='High'?125:quality==='Medium'?75:36;
 for(let i=0;i<count;i++){const line=routes[i%routes.length],b=line[Math.floor(rnd()*line.length)],a=rnd()*6.28,d=1.25+rnd()*1.7,x=b.x+Math.cos(a)*d,z=b.y+Math.sin(a)*d;if(!land(x,z)||routeDistance(x,z,routes)<1.05)continue;
 if(i%3===0){const size=.35+rnd()*.48;for(let j=0;j<7;j++){const scale=size*(.65+rnd()*.45);ferns.push(item(x,.015,z,scale,scale,scale,[0x355a29,0x547d38,0x72934c][j%3],j*2.399+rnd()*.4))}}
 else for(let j=0;j<12;j++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.24,h=.13+rnd()*.34;grasses.push(item(x+Math.cos(a)*r,.01,z+Math.sin(a)*r,h*.7,h,h,[0x526b32,0x82934b,0x647f3b][j%3],a))}
 }
 const foliageMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.84,side:T.DoubleSide});if(ferns.length)batch(group,fernGeo,foliageMat,ferns);if(grasses.length)batch(group,blade,foliageMat,grasses);if(pappus.length)batch(group,new T.CylinderGeometry(.5,1,1,3),plantMat,pappus);
 // Curved petal geometry with a raised midrib, rather than ellipsoid beads.
 const petalGeo=new T.BufferGeometry();petalGeo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,-.5,.09,-.75,.45,.12,-1,1,.26,-.55,1,.26,.55,.45,.12,1,-.5,.09,.75,0,.22,0],3));petalGeo.setIndex([0,1,7,1,2,7,2,3,7,3,4,7,4,5,7,5,6,7,6,0,7]);petalGeo.computeVertexNormals();
 batch(group,new T.IcosahedronGeometry(1,1),plantMat,moss);batch(group,new T.CylinderGeometry(1,1,1,5),plantMat,stems);const ellipsoid=new T.SphereGeometry(1,8,5);batch(group,ellipsoid,plantMat,leaves);batch(group,petalGeo,foliageMat,petals);batch(group,ellipsoid,plantMat,hearts);batch(group,ellipsoid,plantMat,lavender);batch(group,new T.IcosahedronGeometry(1,2),plantMat,seedheads);
 return {routes,group,dispose(){group.removeFromParent();const gs=new Set(),ms=new Set();group.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material&&o.material!==stone)ms.add(o.material)});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose())}};
}
