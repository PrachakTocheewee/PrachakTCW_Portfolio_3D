import * as T from 'three';
import {photoMaterial} from './photo-materials.js';
import {encodeWaterNormal} from './water-normal.js';
import {meadowProfile} from './meadow-field.js';
import {pondBedY} from './forest-water-profile.js';
import {gardenSurfaceHeight} from './garden-surface-profile.js';
import {woodlandPlacement,understoryPlacement,forestOpenSpace} from './woodland-placement.js';
import {applyLeafTransmission} from './leaf-transmission.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const O=new T.Object3D();
const color=(v)=>new T.Color(v);
function tex(base,kind){const size=256,data=new Uint8Array(size*size*4),c=color(base);const noise=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453123;return n-Math.floor(n)};function smooth(x,y,period){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const n=(a,b)=>noise(((a%period)+period)%period,((b%period)+period)%period);return T.MathUtils.lerp(T.MathUtils.lerp(n(X,Y),n(X+1,Y),u),T.MathUtils.lerp(n(X,Y+1),n(X+1,Y+1),u),v)}
for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size,v=y/size;const coarse=smooth(u*4,v*4,4),medium=smooth(u*16,v*16,16),fine=smooth(u*64,v*64,64),grain=noise(x,y);let m=.76+.24*coarse+.17*medium+.14*fine+.09*grain;
if(kind==='bark')m+=.20*Math.sin((u*36+smooth(u*8,v*8,8)*.5)*Math.PI*2)*(.5+.5*medium);if(kind==='stone')m+=.12*Math.sin((u*7+v*9+coarse*.8)*Math.PI*2)*medium;
const i=4*(y*size+x);data[i]=Math.min(255,c.r*m*255);data[i+1]=Math.min(255,c.g*m*255);data[i+2]=Math.min(255,c.b*m*255);data[i+3]=255}
const t=new T.DataTexture(data,size,size);t.colorSpace=T.LinearSRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
export function groundMaterial(under=false){const t=tex(under?0x8b8877:0x719c48,'ground');t.repeat.set(under?8:.32,under?8:.32);const m=photoMaterial(new T.MeshStandardMaterial({map:t,color:0xffffff,roughness:.97,bumpMap:t,bumpScale:under?.065:.095}),under?'rock':'ground',under?8:.72,under?8:.72,{wet:under,tint:under?0xc2bdb1:0xa5c780});if(!under){m.onBeforeCompile=shader=>{shader.vertexShader='varying vec2 meadowWorld;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n meadowWorld=(modelMatrix*vec4(transformed,1.0)).xz;');shader.fragmentShader='varying vec2 meadowWorld;\n float meadowHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}\n float meadowNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(meadowHash(i),meadowHash(i+vec2(1.,0.)),f.x),mix(meadowHash(i+vec2(0.,1.)),meadowHash(i+vec2(1.,1.)),f.x),f.y);}\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float moisture=.60*meadowNoise(meadowWorld*.43+vec2(19.,-11.))+.28*meadowNoise(meadowWorld*1.05+vec2(-4.,7.))+.12*meadowNoise(meadowWorld*3.4);\n diffuseColor.rgb*=mix(vec3(1.06,.96,.79),vec3(.76,1.06,.69),smoothstep(.25,.75,moisture));');};m.customProgramCacheKey=()=>'natural-meadow-v1';}return m}
export function stoneMaterial(){const t=tex(0x8d9385,'stone');return photoMaterial(new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.085,roughness:.96}),'rock',1,1,{tint:0xd2d4c5})}
function add(g,m,p,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function branch(parent,a,b,r1,r2,m){const d=b.clone().sub(a);const o=add(new T.CylinderGeometry(r2,r1,d.length(),9),m,parent,0,0,0);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function instance(g,m,items,parent,shadow=false){const o=new T.InstancedMesh(g,m,items.length);for(let i=0;i<items.length;i++){const a=items[i];O.position.set(...a.p);O.scale.set(...a.s);O.rotation.set(...a.r);O.updateMatrix();o.setMatrixAt(i,O.matrix);o.setColorAt(i,color(a.c))}o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o}
function leaf(kind){const s=new T.Shape();if(kind==='ginkgo'){s.moveTo(0,0);s.quadraticCurveTo(-.36,.28,-.71,.64);s.bezierCurveTo(-1.05,1.05,-.49,1.24,-.08,1.02);s.lineTo(0,.88);s.lineTo(.08,1.02);s.bezierCurveTo(.49,1.24,1.05,1.05,.71,.64);s.quadraticCurveTo(.36,.28,0,0)}else if(kind==='maple'){const pts=[[0,0],[-.15,.3],[-.53,.12],[-.48,.45],[-.92,.55],[-.54,.68],[-.69,1.03],[-.27,.86],[0,1.38],[.27,.86],[.69,1.03],[.54,.68],[.92,.55],[.48,.45],[.53,.12],[.15,.3]];pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath()}else{s.moveTo(0,0);s.bezierCurveTo(-.68,.23,-.67,.83,-.12,.91);s.lineTo(0,.79);s.lineTo(.12,.91);s.bezierCurveTo(.67,.83,.68,.23,0,0)}const g=new T.ShapeGeometry(s,10);const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,.15*Math.sin(a.getY(i)*Math.PI)*(1-Math.min(1,Math.abs(a.getX(i)))));g.computeVertexNormals();return g}
/* Five cupped petals with shallow center and notched tips, instanced as complete flowers.
   A mature sakura in peak bloom is represented by overlapping branch-local flower clusters. */
function sakuraBlossomGeometry(){
 const positions=[],colors=[],indices=[];
 const rim=[[-.20,.07],[-.48,.27],[-.55,.61],[-.31,.93],[-.10,1.04],[0,.93],[.10,1.04],[.31,.93],[.55,.61],[.48,.27],[.20,.07]];
 for(let petal=0;petal<5;petal++){
  const a=petal*Math.PI*2/5,cs=Math.cos(a),sn=Math.sin(a),base=positions.length/3;
  const put=(x,y,z,c)=>{positions.push(x*cs-y*sn,x*sn+y*cs,z);colors.push(c,c*.97,c*.98)};
  put(0,.46,.09,1);
  for(const [x,y] of rim)put(x,y,.14*y*y+.09*Math.abs(x),.90+.10*y);
  for(let k=0;k<rim.length;k++)indices.push(base,base+1+k,base+1+(k+1)%rim.length);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function fullBloom(parent,h,rnd,quality,bark){
 const flowers=[],centers=[],palette=[0xf291b6,0xf8b2cf,0xffe2ed,0xfff0f0,0xd96d9c,0xf5a9c6];
 const n=quality==='Low'?12:quality==='High'?20:16,twigs=quality==='Low'?4:5,perTwig=quality==='Low'?55:quality==='High'?140:96;
 for(let b=0;b<n;b++){
  const theta=b*2.399963+rnd()*.30,level=b/(n-1),rad=h*.40*(.98-.45*level),sy=h*(.04+.24*level);
  const start=V(0,sy,0),fork=V(Math.cos(theta)*rad*.61,h*(.13+.26*level),Math.sin(theta)*rad*.61);
  branch(parent,start,fork,h*.023,h*.010,bark);
  for(let j=0;j<twigs;j++){
   const a=theta+(j-(twigs-1)/2)*.49,extension=rad*(.50+rnd()*.18);
   const end=V(fork.x+Math.cos(a)*extension,fork.y+h*(.08+rnd()*.13),fork.z+Math.sin(a)*extension);
   branch(parent,fork,end,h*.007,h*.0016,bark);
   for(let k=0;k<perTwig;k++){
    const u=rnd(),az=rnd()*Math.PI*2,rr=Math.sqrt(rnd())*h*.12;
    const px=T.MathUtils.lerp(fork.x,end.x,.32+.68*u)+Math.cos(az)*rr,py=T.MathUtils.lerp(fork.y,end.y,.32+.68*u)+(rnd()-.38)*h*.15,pz=T.MathUtils.lerp(fork.z,end.z,.32+.68*u)+Math.sin(az)*rr;
    const size=h*.014*(.8+rnd()*.8),rotation=[(rnd()-.5)*Math.PI, rnd()*Math.PI*2, rnd()*Math.PI*2];
    flowers.push({p:[px,py,pz],s:[size,size,size],r:rotation,c:palette[Math.floor(rnd()*palette.length)]});
    if(quality==='High'&&k%3===0)centers.push({p:[px,py,pz],s:[size*.11,size*.11,size*.11],r:[0,0,0],c:0xe8b56b});
   }
  }
 }
 const petals=applyLeafTransmission(new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.88,emissive:0x352027,emissiveIntensity:.035}),'sakura');
 const mesh=instance(sakuraBlossomGeometry(),petals,flowers,parent,quality!=='Low');
 mesh.name='Sakura full bloom';mesh.userData.blossoms=flowers.length;
 if(centers.length)instance(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),centers,parent,false);
}
export function naturalTree(parent,kind,x,z,h,rnd,quality='Medium'){const root=new T.Group();root.position.set(x,0,z);parent.add(root);const crown=new T.Group();crown.position.y=h*.44;root.add(crown);const bt=tex(kind==='ginkgo'?0x756c53:0x655342,'bark');const bark=photoMaterial(new T.MeshStandardMaterial({map:bt,bumpMap:bt,bumpScale:.065,roughness:1}),'bark',1,3);const base=kind==='ginkgo'?.058:.076;const mid=V(h*.024,h*.42,h*.013),top=V(-h*.02,h*.77,0);branch(root,V(0,0,0),mid,h*base,h*.044,bark);branch(root,mid,top,h*.044,h*.015,bark);for(let k=0;k<5;k++){const a=k*1.256;branch(root,V(0,.25,0),V(Math.cos(a)*.66,0,Math.sin(a)*.66),h*.036,.028,bark)}
if(kind==='sakura'){fullBloom(crown,h,rnd,quality,bark);return crown}
const leafs=[],petals=[],palette=kind==='maple'?[0x923c26,0xb94e27,0xc77138,0x833b2c]:kind==='ginkgo'?[0xa7a63f,0xd7b64b,0xe6c86b,0x9b9f45]:[0xe1a2b2,0xf4c7d0,0xffe4e3,0xce8197];const spread=kind==='ginkgo'?.22:.37;const n=kind==='ginkgo'?13:10;
for(let b=0;b<n;b++){const theta=b*2.399+rnd()*.35;const level=b/n;const rad=h*spread*(1-.45*level);const start=V(0,h*(.03+.25*level),0);const fork=V(Math.cos(theta)*rad*.6,h*(.17+.18*level),Math.sin(theta)*rad*.6);branch(crown,start,fork,h*.026,h*.012,bark);for(let j=0;j<4;j++){const a=theta+(j-1.5)*.62;const end=V(fork.x+Math.cos(a)*rad*.65,fork.y+h*(.06+rnd()*.13),fork.z+Math.sin(a)*rad*.65);branch(crown,fork,end,h*.009,.008,bark);for(let k=0;k<(kind==='sakura'?58:75);k++){const u=rnd()*6.283,rr=Math.sqrt(rnd())*h*.105,px=end.x+Math.cos(u)*rr,py=end.y+(rnd()-.45)*h*.16,pz=end.z+Math.sin(u)*rr;const size=h*(kind==='sakura'?.009:.016)*(0.65+rnd()*.8);leafs.push({p:[px,py,pz],s:[size,size,size],r:[rnd()*6.28,rnd()*6.28,rnd()*6.28],c:palette[Math.floor(rnd()*palette.length)]});if(kind==='sakura'&&k%4===0){for(let l=0;l<5;l++){const ang=l*1.257;petals.push({p:[px+Math.cos(ang)*size*.55,py+.01,pz+Math.sin(ang)*size*.55],s:[size*.67,size*.67,size*.67],r:[-1.57,0,ang],c:palette[(k+l)%4]})}}}}}
const lm=applyLeafTransmission(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.78,emissive:0x2a2316,emissiveIntensity:.025}),kind);const foliage=instance(leaf(kind),lm,leafs,crown,true);foliage.userData.seasonFoliage=kind;if(petals.length)instance(leaf('sakura'),lm,petals,crown,false);return crown}
export function pathCenter(z){return Math.sin((z-5)*.35)*.72}
function isLand(x,z,p,margin=.55){return ((x-p[0])/(p[2]+margin))**2+((z-p[1])/(p[3]+margin))**2>1}
export function flagstone(parent,x,z,stone,rnd){const row=Math.floor(z*10);for(let side=-1;side<=1;side+=2){const r=.31+rnd()*.12;const points=[];for(let j=0;j<7;j++){const a=j*6.283/7,rr=r*(.85+rnd()*.25);points.push(new T.Vector2(Math.cos(a)*rr,Math.sin(a)*rr*.5))}const s=new T.Shape(points);const g=new T.ExtrudeGeometry(s,{depth:.055,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.025,bevelThickness:.018});const o=add(g,stone,parent,x+side*.39+(rnd()-.5)*.12,.028,z+(row%2)*.08);o.rotation.x=-Math.PI/2;o.rotation.z=(rnd()-.5)*.18}}
export function meadowDetail(parent,p,rnd,quality,excludePath=(x,z)=>false){const grp=new T.Group();parent.add(grp);const blades=[],stems=[],petals=[],centers=[],lav=[];const count=quality==='Low'?2500:quality==='High'?11500:6500;const grassColors=[0x527d32,0x6eaa3f,0x91b94f,0x3e742e,0x96ad48];const bladeShape=new T.Shape();bladeShape.moveTo(-.035,0);bladeShape.quadraticCurveTo(-.02,.55,.17,1);bladeShape.quadraticCurveTo(.085,.43,.035,0);bladeShape.closePath();const bg=new T.ShapeGeometry(bladeShape,5);const pg=new T.SphereGeometry(1,8,5);const flowerColors=[0xfff5dd,0xffd76b,0xef9eaf,0xfff9f0,0xf3c4d4];for(let i=0;i<count;i++){let x=(rnd()-.5)*34,z=(rnd()-.5)*30;if(i%4===0){z=5+rnd()*8;x=pathCenter(z)+(rnd()<.5?-1:1)*(1.05+rnd()*1.45)}if(!isLand(x,z,p,.65)||excludePath(x,z)||(z>3.9&&Math.abs(x-pathCenter(z))<.92))continue;const patch=meadowProfile(x,z),h=patch.height*(.70+.60*rnd());if(rnd()>patch.density)continue;for(let k=0;k<3;k++){const bladeHeight=h*(.62+.68*rnd()),colorIndex=Math.min(4,Math.floor(patch.moisture*4+(rnd()-.5)*1.5+1));blades.push({p:[x+(rnd()-.5)*.23,gardenSurfaceHeight(x,z,p)-.015,z+(rnd()-.5)*.23],s:[bladeHeight*(.55+.4*rnd()),bladeHeight,bladeHeight],r:[(rnd()-.5)*.8,rnd()*6.28,0],c:grassColors[Math.max(0,colorIndex)]});}if(i%8!==0)continue;const height=.22+patch.moisture*.30+rnd()*.14;const ground=gardenSurfaceHeight(x,z,p);stems.push({p:[x,ground+height/2,z],s:[.011,height,.011],r:[0,0,0],c:0x577b37});if(i%5===0){for(let l=0;l<7;l++)lav.push({p:[x+Math.sin(l*2.4)*.033,ground+height+l*.035,z+Math.cos(l*2.4)*.033],s:[.055-l*.004,.025,.055-l*.004],r:[0,l,0],c:l%2?0x9172ad:0x6c529d})}else{const r=.075+rnd()*.035;centers.push({p:[x,ground+height+.02,z],s:[r*.48,.028,r*.48],r:[0,0,0],c:0xe0b140});const petalColor=flowerColors[i%5];const n=i%7===0?12:8;for(let k=0;k<n;k++){const a=k*6.283/n;petals.push({p:[x+Math.cos(a)*r*.75,ground+height,z+Math.sin(a)*r*.75],s:[r*.75,.016,r*.27],r:[0,-a,0],c:petalColor})}}}const gm=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.88});const g=instance(bg,gm,blades,grp);g.name='Natural meadow grass';g.userData.seasonFoliage='meadow';const sm=new T.MeshStandardMaterial({color:0xffffff,roughness:.78});instance(new T.CylinderGeometry(1,1,1,5),sm,stems,grp);instance(pg,sm,petals,grp);instance(pg,sm,centers,grp);instance(pg,sm,lav,grp);const time={value:0};gm.onBeforeCompile=shader=>{shader.uniforms.gardenTime=time;shader.vertexShader='uniform float gardenTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat phase=instanceMatrix[3].x*.8+instanceMatrix[3].z*.6;transformed.x+=sin(gardenTime*1.4+phase)*.17*position.y*position.y;\n#endif')};return t=>{time.value=t}}
export function pondFloor(parent,p,rnd,caustic){const items=[];for(let i=0;i<340;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*.94;items.push({p:[p[0]+Math.cos(a)*r*p[2],pondBedY(p[0]+Math.cos(a)*r*p[2],p[1]+Math.sin(a)*r*p[3],p)+.045,p[1]+Math.sin(a)*r*p[3]],s:[.07+rnd()*.2,.045+rnd()*.06,.09+rnd()*.18],r:[rnd()*.2,rnd()*6.28,0],c:[0x8a9280,0x6e816e,0xaaa797][i%3]})}const pebbleMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});if(caustic)applyCaustics(pebbleMat,caustic);const batch=instance(new T.IcosahedronGeometry(1,1),pebbleMat,items,parent);batch.name='Fallback pond gravel';return batch}
export function normalTexture(phase){const n=128,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*6.283,v=y/n*6.283;const dx=.15*Math.cos(u*3+v*2+phase)+.09*Math.sin(u*5-v*3+phase);const dy=.13*Math.sin(u*2-v*4+phase)+.09*Math.cos(u*6+v*2);encodeWaterNormal(data,4*(y*n+x),dx,dy)}const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
export function waterfallDetail(parent,x,z,rnd){const g=new T.PlaneGeometry(1.1,2,18,24),m=new T.MeshPhysicalMaterial({color:0xd6efea,transparent:true,opacity:.55,roughness:.19,metalness:.03,side:T.DoubleSide,depthWrite:false});const o=add(g,m,parent,x+.12,1,z);o.rotation.y=Math.PI/2;o.castShadow=false;const a=g.attributes.position;const points=new Float32Array(180*3),base=Array.from({length:180},()=>[rnd(),rnd(),rnd()]);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(points,3));const dust=new T.Points(pg,new T.PointsMaterial({color:0xe6f4f0,transparent:true,opacity:.56,size:.075,depthWrite:false}));dust.frustumCulled=false;parent.add(dust);return t=>{for(let i=0;i<a.count;i++){const px=a.getX(i),py=a.getY(i);a.setZ(i,.07*Math.sin(px*31+py*8+t*9)+.055*(1-py))}a.needsUpdate=true;g.computeVertexNormals();base.forEach(([u,v,w],i)=>{const f=(u+t*.85)%1;points[i*3]=x+.2+f*.65;points[i*3+1]=2*(1-f)+.03+Math.sin(f*Math.PI)*v*.13;points[i*3+2]=z+(w-.5)*(.8+f*.7)});pg.attributes.position.needsUpdate=true}}

/* Animated, world-space caustic approximation on the floor and submerged stones.
   Not a ray-traced caustic solver; inexpensive enough for interactive WebGL. */
export function applyCaustics(material,uniforms){
 material.onBeforeCompile=shader=>{
 shader.uniforms.gardenCausticTime=uniforms.time;shader.uniforms.gardenCausticStrength=uniforms.strength;
 shader.vertexShader='varying vec3 gardenCausticWorld;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 causticPosition=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 causticPosition=instanceMatrix*causticPosition;
 #endif
 gardenCausticWorld=(modelMatrix*causticPosition).xyz;`);
 shader.fragmentShader='varying vec3 gardenCausticWorld; uniform float gardenCausticTime; uniform float gardenCausticStrength;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec2 cp=gardenCausticWorld.xz*3.2;
 float ct=gardenCausticTime*.55;
 vec2 warp=vec2(sin(cp.y*1.7+ct),cos(cp.x*1.8-ct*.83))*.45;
 vec2 cw=cp+warp;
 float ca=abs(sin(cw.x*2.1+sin(cw.y*1.5+ct)*.8)*sin(cw.y*2.3+cos(cw.x*1.4-ct)*.7));
 float cb=abs(sin(cw.x*1.5-cw.y*1.7+ct*.4)*sin(cw.y*1.4+cw.x*.8-ct));
 float caustic=pow(1.0-min(ca,cb),12.0);
 float underwaterDepth=max(0.,-.055-gardenCausticWorld.y);
 totalEmissiveRadiance+=vec3(.22,.24,.21)*caustic*gardenCausticStrength*exp(-.8*underwaterDepth);`);
 };material.customProgramCacheKey=()=>'garden-caustics-depth-v2';material.needsUpdate=true;return material;
}

/* Surround the reviewed garden with a rolling landscape, dense banks and distant foliage. */
export function landscapeDetail(parent,p,quality,excludePath=(x,z)=>false){
 let seed=91873;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 // Ground is now supplied by the unified sculpted garden surface.
 const shrubs=[],reeds=[],groundCover=[];
 const leafColors=[0x304c29,0x476d32,0x688344,0x82964d,0x536d38];
 for(let j=0;j<38;j++){const theta=j*6.283/38+.15;const x=p[0]+Math.cos(theta)*(p[2]+.72+rand()*.7),z=p[1]+Math.sin(theta)*(p[3]+.72+rand()*.7);if(excludePath(x,z)||(z>3.4&&Math.abs(x-pathCenter(z))<1.5))continue;
 const h=.24+rand()*.45;
 for(let i=0;i<34;i++){const phi=rand()*6.283,rr=Math.sqrt(rand())*.43;const y=.08+rand()*h;const size=.07+rand()*.075;shrubs.push({p:[x+Math.cos(phi)*rr,y+gardenSurfaceHeight(x,z,p),z+Math.sin(phi)*rr],s:[size,size*1.6,size],r:[rand()*6.28,rand()*6.28,rand()*6.28],c:leafColors[i%5]})}
 if(j%3===0){for(let k=0;k<16;k++){const height=.36+rand()*.48;reeds.push({p:[x+(rand()-.5)*.5,gardenSurfaceHeight(x,z,p),z+(rand()-.5)*.5],s:[height*.23,height,height],r:[(rand()-.5)*.35,rand()*6.28,0],c:leafColors[k%5]})}}
 }
 const foliageMat=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.82});instance(leaf('sakura'),foliageMat,shrubs,parent,true);
 const reedShape=new T.Shape();reedShape.moveTo(-.05,0);reedShape.quadraticCurveTo(-.025,.65,.23,1);reedShape.quadraticCurveTo(.07,.4,.05,0);reedShape.closePath();instance(new T.ShapeGeometry(reedShape,7),foliageMat,reeds,parent);
 // A layered woodland of actual tapered branches and bent leaf geometry, not solid polyhedral crowns.
 const limbs=[],nearLeaves=Array.from({length:8},()=>[]),farLeaves=Array.from({length:8},()=>[]);const species=[{name:'Japanese red pine',width:.31,base:.30,fall:.18,color:[0x344c2e,0x4b6738,0x67854a],scale:.78},{name:'Japanese cedar',width:.18,base:.16,fall:.82,color:[0x284b36,0x3d6443,0x507b4d],scale:.74},{name:'Japanese oak',width:.38,base:.42,fall:.34,color:[0x38512c,0x58763e,0x78984f],scale:1.3},{name:'Japanese beech',width:.32,base:.38,fall:.43,color:[0x557042,0x76934e,0x9baa65],scale:1.12},{name:'Japanese maple',width:.29,base:.34,fall:.30,color:[0x486637,0x6e843f,0x9c8c49],scale:1.05},{name:'Weeping willow',width:.39,base:.37,fall:.22,color:[0x426e39,0x79a452,0x95b56a],scale:.92},{name:'Japanese white birch',width:.23,base:.40,fall:.44,color:[0x67874a,0x8ca65b,0xb2b975],scale:.79},{name:'Camellia',width:.35,base:.24,fall:.30,color:[0x315b38,0x4b7844,0x6d8f51],scale:1.12}];
 const woodlandPalette=[0x293f23,0x3b582a,0x4d6e32,0x60833a,0x81964d,0xa0af64,0x35523a,0x6b8854];
 const barkMap=tex(0x6b6049,'bark');barkMap.repeat.set(2,3);
 const woodMat=photoMaterial(new T.MeshStandardMaterial({map:barkMap,bumpMap:barkMap,bumpScale:.045,roughness:1}),'bark',1,3,{tint:0xa79880});
 const addLimb=(from,to,r,c)=>{const d=to.clone().sub(from),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),e=new T.Euler().setFromQuaternion(q);limbs.push({p:from.clone().add(to).multiplyScalar(.5).toArray(),s:[r,d.length(),r],r:[e.x,e.y,e.z],c})};
 const groundY=(x,z)=>gardenSurfaceHeight(x,z,p);
 function woodlandTree(x,z,h,near,index){
  const base=groundY(x,z),origin=V(x,base,z),lean=V((rand()-.5)*h*.12,0,(rand()-.5)*h*.12);
  const start=origin.clone(),mid=origin.clone().add(lean.clone().multiplyScalar(.28)).add(V(0,h*.46,0)),top=origin.clone().add(lean).add(V(0,h*.91,0));
  const radius=h*(.027+rand()*.013),barkColor=index%species.length===6?0xf2e8d8:[0xffffff,0xc5b9a4,0xddd0ba,0xbaa88d][index%4];
  addLimb(start,mid,radius,barkColor);addLimb(mid,top,radius*.66,barkColor);
  const speciesId=index%species.length,sp=species[speciesId],tierCount=near?11:7,leafCount=near?(quality==='High'?180:quality==='Medium'?105:55):(quality==='High'?48:quality==='Medium'?29:18),out=(near?nearLeaves:farLeaves)[speciesId];
  for(let k=0;k<tierCount;k++){
   const t=k/(tierCount-1),az=k*2.39996+index*.63+rand()*.28;
   const node=origin.clone().lerp(top,sp.base+(1-sp.base)*t*.92);
   const spread=h*sp.width*(1-sp.fall*t)*(.8+rand()*.42);
   const elbow=node.clone().add(V(Math.cos(az)*spread*.58,h*(.055+rand()*.07),Math.sin(az)*spread*.58));
   addLimb(node,elbow,radius*(.35-.16*t),barkColor);
   for(let j=0;j<3;j++){
    const a=az+(j-1)*.78,tip=elbow.clone().add(V(Math.cos(a)*spread*.65,h*(speciesId===5?-.095-rand()*.05:.06+rand()*.085),Math.sin(a)*spread*.65));
    addLimb(elbow,tip,radius*.11,barkColor);
    const clumpRadius=h*(near?.155:.19)*(1-.30*t),n=Math.ceil(leafCount/3);
    for(let l=0;l<n;l++){
     const v=rand()*2-1,phi=rand()*Math.PI*2,rr=Math.cbrt(rand())*clumpRadius,hor=Math.sqrt(Math.max(0,1-v*v))*rr;
     const center=elbow.clone().lerp(tip,.54+rand()*.45),px=center.x+Math.cos(phi)*hor,py=center.y+v*rr*.72,pz=center.z+Math.sin(phi)*hor;
     const size=h*(near?.035:.052)*sp.scale*(speciesId<2?1.85:1.1)*(.75+rand()*.95),paletteIndex=Math.floor(rand()*sp.color.length);
     out.push({p:[px,py,pz],s:[size*(.70+rand()*.45),size*(.9+rand()*.65),size],r:[(rand()-.5)*2.7,rand()*Math.PI*2,rand()*Math.PI*2],c:sp.color[paletteIndex]});
    }
   }
  }
 }
 // Three overlapping depth layers: large perimeter trees, shorter
 // intermediate crowns, and a distant canopy. Only the first casts shadows.
 const placement=woodlandPlacement(quality,rand).filter(t=>!excludePath(t.x,t.z)&&!forestOpenSpace(t.x,t.z,p));
 for(const t of placement)woodlandTree(t.x,t.z,t.height,t.layer===0,t.index);
 const understory=[],understoryBranches=[];
 for(const t of understoryPlacement(quality,rand)){
  if(excludePath(t.x,t.z)||forestOpenSpace(t.x,t.z,p))continue;
  const y=groundY(t.x,t.z),base=V(t.x,y-.025,t.z);
  for(let j=0;j<6;j++){
   const az=j*2.399963,tip=base.clone().add(V(Math.cos(az)*t.radius*.68,t.height*(.45+.45*rand()),Math.sin(az)*t.radius*.68));
   const d=tip.clone().sub(base),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));
   understoryBranches.push({p:base.clone().lerp(tip,.5).toArray(),s:[.023,d.length(),.023],r:[e.x,e.y,e.z],c:0x8e816a});
   const count=quality==='Low'?14:quality==='High'?36:24;
   for(let k=0;k<count;k++){
    const a=rand()*6.283,v=rand()*2-1,rr=Math.cbrt(rand())*t.radius*.52,q=Math.sqrt(1-v*v)*rr,center=base.clone().lerp(tip,.40+.60*rand());
    const size=.13+rand()*.14;
    understory.push({p:[center.x+Math.cos(a)*q,Math.max(y+.07,center.y+v*rr*.75),center.z+Math.sin(a)*q],s:[size,size*1.45,size],r:[rand()*2.4,rand()*6.283,rand()*6.283],c:leafColors[k%5]});
   }
  }
 }
 const brush=instance(leaf('maple'),applyLeafTransmission(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.86}),'woodland'),understory,parent,quality==='High');brush.name='Layered woodland understory';brush.userData.seasonFoliage='woodland';
 const brushWood=instance(new T.CylinderGeometry(.45,1,1,5),woodMat,understoryBranches,parent,false);brushWood.name='Understory stems';
 parent.userData.woodlandTreeCount=placement.length;
 // A small curved lanceolate leaf with a raised midrib; instanced for low draw-call cost.
 // Add irregular grass along the woodland transition, in one additional batch.
 const edgeGrass=[];const edgeCount=quality==='Low'?540:quality==='High'?2600:1500;
 for(let i=0;i<edgeCount;i++){const theta=rand()*Math.PI*2,r=.85+rand()*2.6,x=Math.cos(theta)*15*r,z=Math.sin(theta)*14*r;if(Math.max(Math.abs(x)/15,Math.abs(z)/14)<.78||excludePath(x,z)||!isLand(x,z,p,.5))continue;const h=(.14+rand()*.25)*(.7+.5*meadowProfile(x,z).moisture);for(let k=0;k<2;k++){const px=x+(rand()-.5)*.16,pz=z+(rand()-.5)*.16;edgeGrass.push({p:[px,gardenSurfaceHeight(px,pz,p)-.01,pz],s:[h*.65,h,h],r:[(rand()-.5)*.4,rand()*6.28,0],c:leafColors[i%5]});}}
 if(edgeGrass.length){const border=instance(new T.ShapeGeometry(reedShape,4),foliageMat,edgeGrass,parent,false);border.name='Woodland transition grass';border.userData.seasonFoliage='meadow';}
 const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.25,.24,.035,-.34,.55,.015,-.21,.82,-.045,0,1,-.12,.21,.82,-.045,.34,.55,.015,.25,.24,.035,0,.47,.12],3));leafGeo.setIndex([0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);leafGeo.computeVertexNormals();
 const leafMat=applyLeafTransmission(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.79,emissive:0x17200d,emissiveIntensity:.025}),'woodland');
 const needle=new T.BufferGeometry();const needlePos=[],needleIndex=[];for(let j=0;j<7;j++){const a=j*2.399963,base=needlePos.length/3;const dx=Math.cos(a),dz=Math.sin(a);needlePos.push(0,0,0,dx*.27-dz*.12,.40,dz*.27+dx*.12,dx*.43,.92-(j%3)*.08,dz*.43,dx*.27+dz*.12,.40,dz*.27-dx*.12);needleIndex.push(base,base+1,base+2,base,base+2,base+3)}needle.setAttribute('position',new T.Float32BufferAttribute(needlePos,3));needle.setIndex(needleIndex);needle.computeVertexNormals();const broad=leafGeo.clone();broad.scale(1.45,1,1);const willow=leafGeo.clone();willow.scale(.39,1.35,.75);const birch=leafGeo.clone();birch.scale(1.12,.75,1);const camellia=broad.clone();camellia.scale(.9,.8,1);const geos=[needle,needle,broad,leafGeo,leaf('maple'),willow,birch,camellia];parent.userData.woodlandSpecies=species.length;for(let i=0;i<species.length;i++){if(nearLeaves[i].length){const batch=instance(geos[i],leafMat,nearLeaves[i],parent,quality==='High');batch.name=species[i].name+' · near';batch.userData.seasonFoliage=i<2||i===7?'evergreen':'woodland';}if(farLeaves[i].length){const batch=instance(geos[i],leafMat,farLeaves[i],parent,false);batch.name=species[i].name+' · distant';batch.userData.seasonFoliage=i<2||i===7?'evergreen':'woodland';}}
 const trunks=instance(new T.CylinderGeometry(.46,1,1,7),woodMat,limbs,parent,true);trunks.name='Woodland · tapered trunks and branches';
}
