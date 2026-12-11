import {markAnimal,reactAnimal,reactionPulse,findAnimal,visibleInTree} from './animal-reaction.js';
import * as T from 'three';
import {pondBedY,koiDepthY,forestStreamPoint} from './forest-water-profile.js';
import {pondBasinGeometry} from './pond-basin.js';
import {createPondCaptureBudget,withExistingShadows} from './water-render-budget.js';
import {encodeWaterNormal,tuneWaterFragment} from './water-normal.js';
import {weatheredStoneGeometry} from './weathered-stones.js';
import {cascadeTiers,cascadePoint} from './cascade-profile.js';
import {CASCADE_LANES,braidedPoint,boulderGap} from './braided-cascade-profile.js';
import {buildCascadeCliff} from './cascade-cliff.js';
import {photoMaterial} from './photo-materials.js';
import {koiVariants,koiOrbit} from './koi-variants.js';
import {koiSwimRoute} from './koi-swim-profile.js';
import {dragonPose,dragonVertex,dragonFlight,dragonSpineTangent,koiSwimSway,koiTailYaw,chooseDragonIndex} from './dragon-morph.js';
import {createDragonFeatures} from './dragon-features.js';
import {createDragonAppendages,createEmergenceSplash} from './dragon-appendages.js';
// Layered cascades, foamy impact and ripples, using the same pond coordinate system.
// No external assets, no ray-traced claims. Caller owns and disposes group resources.
export function buildCascade(parent,x,z,quality,stone){
 const group=new T.Group();group.name='Tiered natural cascade';parent.add(group);
 const count=quality==='Low'?95:quality==='High'?460:245;
 let seed=7301;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rockGeo=weatheredStoneGeometry(3,2);
 const rock=(px,py,pz,sx,sy,sz)=>{const m=new T.Mesh(rockGeo,stone);m.position.set(px,py,pz);m.scale.set(sx,sy,sz);m.rotation.y=rnd()*6.28;m.castShadow=true;m.receiveShadow=true;group.add(m)};
 const tiers=cascadeTiers(x,z);const cliff=buildCascadeCliff(group,x,z,tiers,quality);
 // Spillway shelves follow the same longitudinal profile as the water ribbons.
 const shelfMat=photoMaterial(new T.MeshStandardMaterial({color:0x788277,roughness:.48,side:T.DoubleSide}),'rock',1,1,{wet:true,tint:0x89938c});
 for(const t of tiers){
  // Continuous curved bed follows the ribbon profile, with a small clearance.
  const vertices=[],indices=[],uv=[],rows=16,cols=12;
  for(let j=0;j<=rows;j++){const v=j/rows;
   for(let k=0;k<=cols;k++){const u=k/cols;
    const point=cascadePoint(t,u,v);point[1]-=.055+.009*Math.sin(u*19+v*11);vertices.push(...point);uv.push(u,v);
   }
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const a=j*(cols+1)+k,b=a+cols+1;indices.push(a,a+1,b,a+1,b+1,b);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const shelf=new T.Mesh(geo,shelfMat);shelf.receiveShadow=true;shelf.castShadow=true;group.add(shelf);
 }
 // Only irregular side boulders and submerged toe stones remain; the cliff
 // itself is no longer a stack of intersecting oval rocks.
 for(const t of tiers)for(const side of [-1,1])rock(t.x-.19,t.y-.23,t.z+side*(t.w*.60+.10),.40+rnd()*.18,.29+rnd()*.16,.30+rnd()*.18);
 for(let j=0;j<4;j++)rock(x+.31+j*.18,-.34,z+(j%2?-.63:.63),.40,.19,.30);
 const time={value:0},waterMat=new T.MeshPhysicalMaterial({color:0xf1f2ec,roughness:.17,metalness:0,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false});
 waterMat.onBeforeCompile=shader=>{shader.uniforms.flowTime=time;shader.vertexShader='varying vec2 flowUV; uniform float flowTime; attribute vec2 cascadeUV;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
flowUV=cascadeUV;
float u=cascadeUV.x,v=cascadeUV.y,edge=sin(u*3.14159265);
float seam=pow(abs(sin(3.14159265*v)),1.2);
transformed.x+=.014*sin(u*28.+v*9.-flowTime*3.)*edge*seam;
transformed.y+=.010*sin(u*34.+v*14.-flowTime*8.)*edge*seam;
transformed.z+=.013*sin(v*9.+u*21.-flowTime*7.)*edge*seam;`);shader.fragmentShader='varying vec2 flowUV; uniform float flowTime;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float u=flowUV.x,v=flowUV.y,t=flowTime;
 // Mixed spatial frequencies break up repeating stripes into clear runnels and aerated threads.
 float drift=v-t*.85;
 float warp=.74*sin(u*19.+drift*11.)+.46*sin(u*53.-drift*19.);
 float channel=sin(u*73.+warp)+.48*sin(u*137.+drift*8.3);
 float turbulence=.55*sin(u*181.+drift*47.)+.45*sin(u*263.-drift*31.);
 float aeration=smoothstep(.55,1.4,channel)*smoothstep(-.55,.65,turbulence);
 float pulse=.5+.5*sin(drift*23.+sin(u*38.)*2.);
 float impact=pow(abs(sin(3.14159265*v)),2.)*smoothstep(.58,.96,fract(v))*(.45+.55*pulse);
 float whitewater=clamp(aeration*.78+impact*.72,0.,1.);
 float edge=smoothstep(0.,.07,u)*smoothstep(0.,.07,1.-u);
 diffuseColor.rgb=mix(diffuseColor.rgb*.66,vec3(.98,.99,.98),whitewater);
 diffuseColor.a*=edge*mix(.28,1.,whitewater);`)};
 // Wet, moss-covered irregular rocks flank the cascade without changing its flow corridor.
 const mossGeo=new T.IcosahedronGeometry(1,1);
 const mossMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.96});
 const mossCount=quality==='Low'?24:quality==='High'?96:54;
 const moss=new T.InstancedMesh(mossGeo,mossMat,mossCount),mossDummy=new T.Object3D();
 for(let i=0;i<mossCount;i++){
  const stage=tiers[i%3],side=i%2?1:-1;
  const a=rnd()*Math.PI*2,r=Math.sqrt(rnd()),size=.035+rnd()*.075;
  mossDummy.position.set(stage.x-.11+Math.cos(a)*r*.31,stage.y+.12-r*r*.13,stage.z+side*stage.w*.57+Math.sin(a)*r*.23);
  mossDummy.rotation.set(rnd()*.4,rnd()*6.28,rnd()*.4);
  mossDummy.scale.set(size*1.5,size*.48,size);
  mossDummy.updateMatrix();moss.setMatrixAt(i,mossDummy.matrix);
  moss.setColorAt(i,new T.Color().setHSL(.23+rnd()*.07,.35+rnd()*.22,.19+rnd()*.13));
 }
 moss.instanceMatrix.needsUpdate=true;moss.instanceColor.needsUpdate=true;moss.receiveShadow=true;group.add(moss);
 // Natural forest source: a meandering shallow runnel continuous with the crest.
 const streamGeo=new T.PlaneGeometry(1,1,quality==='High'?32:20,quality==='High'?240:144),streamPos=streamGeo.attributes.position,streamUV=streamGeo.attributes.uv,streamFlow=new Float32Array(streamPos.count*2);
 for(let i=0;i<streamPos.count;i++){const u=streamUV.getX(i),v=1-streamUV.getY(i);streamPos.setXYZ(i,...forestStreamPoint(x,z,u,v));streamFlow[i*2]=u;streamFlow[i*2+1]=v-1;}
 streamGeo.setAttribute('cascadeUV',new T.BufferAttribute(streamFlow,2));streamGeo.computeVertexNormals();const riverMat=new T.MeshPhysicalMaterial({color:0xe9eee7,roughness:.16,metalness:0,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});riverMat.onBeforeCompile=waterMat.onBeforeCompile;riverMat.customProgramCacheKey=()=>'forest-river-current-v1';const stream=new T.Mesh(streamGeo,riverMat);stream.name='Natural river flowing into waterfall';stream.renderOrder=5;group.add(stream);
 const streamBed=streamGeo.clone(),bedPos=streamBed.attributes.position;for(let i=0;i<bedPos.count;i++)bedPos.setY(i,bedPos.getY(i)-.19);streamBed.computeVertexNormals();const bedMesh=new T.Mesh(streamBed,shelfMat);bedMesh.name='Eroded headwater rock channel';bedMesh.receiveShadow=true;group.add(bedMesh);
 for(let j=0;j<72;j++){const v=(j+.35)/72;for(const side of [-1,1]){if(rnd()<.32)continue;const q=forestStreamPoint(x,z,side===1?1:0,v);rock(q[0]+(rnd()-.5)*.9,q[1]-.13,q[2]+side*(.12+rnd()*.40),.28+rnd()*.65,.16+rnd()*.32,.30+rnd()*.40)}}
 // Build the curved cascade bed once. Small flowing displacements run on the GPU.
 // Broad mossy boulders split the flow, not a straight manufactured spillway.
 const boulderGeo=weatheredStoneGeometry(7,quality==='High'?3:2),bp=boulderGeo.attributes.position,bc=[];
 for(let i=0;i<bp.count;i++){const xx=bp.getX(i),yy=bp.getY(i),zz=bp.getZ(i),mask=T.MathUtils.smoothstep(yy+.23*Math.sin(xx*9+zz*5)+.15*Math.cos(zz*13),-.04,.50),c=new T.Color(0x454f47).lerp(new T.Color(0x426027),mask);bc.push(c.r,c.g,c.b);}
 boulderGeo.setAttribute('color',new T.Float32BufferAttribute(bc,3));
 const boulderMat=photoMaterial(new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.79,bumpScale:.08}),'rock',1,1,{wet:true,tint:0xa5b29a});
 const boulders=[];for(let tier=0;tier<tiers.length;tier++){
  for(let gap=0;gap<2;gap++){const q=boulderGap(tiers,tier,gap,.60);boulders.push([q.x-.20,q.y-.16,q.z,.46+.18*rnd(),.32+.15*rnd(),Math.max(.17,q.width*.43)]);}
  for(const side of [-1,1]){const lane=side===1?2:0,q=braidedPoint(tiers,tier,lane,side===1?1:0,.56);boulders.push([q[0]-.24,q[1]-.16,q[2]+side*.48,.62+rnd()*.35,.35+rnd()*.20,.40+rnd()*.24]);}
 }
 for(let j=0;j<12;j++){const side=j%2?1:-1,v=.06+Math.floor(j/2)*.13,q=forestStreamPoint(x,z,side>0?1:0,v);boulders.push([q[0],q[1]-.16,q[2]+side*(.35+rnd()*.36),.65+rnd()*.50,.35+rnd()*.25,.55+rnd()*.28]);}
 const boulderBatch=new T.InstancedMesh(boulderGeo,boulderMat,boulders.length),bo=new T.Object3D();boulders.forEach(([px,py,pz,sx,sy,sz],i)=>{bo.position.set(px,py,pz);bo.scale.set(sx,sy,sz);bo.rotation.set(.13*Math.sin(i),rnd()*6.28,.16*Math.cos(i*1.9));bo.updateMatrix();boulderBatch.setMatrixAt(i,bo.matrix)});boulderBatch.instanceMatrix.needsUpdate=true;boulderBatch.name='Wet moss-covered cascade boulders';boulderBatch.castShadow=quality!=='Low';boulderBatch.receiveShadow=true;group.add(boulderBatch);
 const surfaces=[];for(const [tier,t] of tiers.entries()){
  // One indexed mesh per tier; separate streamlets share a single animated material.
  const cols=quality==='Low'?8:quality==='High'?22:14,rows=quality==='High'?40:24,positions=[],flow=[],uv=[],indices=[];
  for(let lane=0;lane<CASCADE_LANES;lane++){const start=positions.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows;positions.push(...braidedPoint(tiers,tier,lane,u,v));flow.push(u,tier+v);uv.push(u,v)}
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=start+j*(cols+1)+i,b=a+cols+1;indices.push(a,a+1,b,a+1,b+1,b)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('cascadeUV',new T.Float32BufferAttribute(flow,2));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,waterMat);mesh.name='Braided natural waterfall tier';mesh.frustumCulled=false;mesh.renderOrder=5;group.add(mesh);surfaces.push(mesh);
 }
 const foamGeo=new T.BufferGeometry(),positions=new Float32Array(count*3),foamData=Array.from({length:count},()=>[rnd(),rnd(),rnd(),rnd()]);foamGeo.setAttribute('position',new T.BufferAttribute(positions,3));const foamLife=new Float32Array(count);foamGeo.setAttribute('foamLife',new T.BufferAttribute(foamLife,1));const foam=new T.Points(foamGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'attribute float foamLife; varying float life; void main(){life=foamLife;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(45./max(1.,-mv.z),1.5,7.);}',fragmentShader:'varying float life; void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.88,.96,.93,.65*life*(1.-smoothstep(.35,1.,r)));}'}));foam.frustumCulled=false;foam.renderOrder=6;group.add(foam);
 const mistCount=Math.ceil(count*.65),mistPositions=new Float32Array(mistCount*3),mistAlpha=new Float32Array(mistCount),mistGeo=new T.BufferGeometry();mistGeo.setAttribute('position',new T.BufferAttribute(mistPositions,3));mistGeo.setAttribute('mistAlpha',new T.BufferAttribute(mistAlpha,1));const mistSeeds=Array.from({length:mistCount},()=>[rnd(),rnd(),rnd(),rnd()]);const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'attribute float mistAlpha; varying float lifeAlpha; void main(){lifeAlpha=mistAlpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(145./max(1.,-mv.z),3.,22.);}',fragmentShader:'varying float lifeAlpha; void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.85,.94,.93,.12*lifeAlpha*pow(max(0.,1.-r),2.));}'});const mist=new T.Points(mistGeo,mistMat);mist.frustumCulled=false;mist.renderOrder=7;group.add(mist);// Soft surface foam islands, advected away from the lowest cascade.
 const foamCanvasSize=64,foamPixels=new Uint8Array(foamCanvasSize*foamCanvasSize*4);
 for(let j=0;j<foamCanvasSize;j++)for(let i=0;i<foamCanvasSize;i++){const u=(i+.5)/foamCanvasSize*2-1,v=(j+.5)/foamCanvasSize*2-1,r=Math.hypot(u,v),k=(j*foamCanvasSize+i)*4;const grain=.65+.35*Math.sin(i*2.17+j*3.71);foamPixels[k]=foamPixels[k+1]=foamPixels[k+2]=255;foamPixels[k+3]=Math.round(255*Math.max(0,1-r)**1.5*grain)}
 const foamMap=new T.DataTexture(foamPixels,foamCanvasSize,foamCanvasSize);foamMap.needsUpdate=true;foamMap.magFilter=T.LinearFilter;foamMap.minFilter=T.LinearFilter;
 const patchMat=new T.MeshBasicMaterial({map:foamMap,color:0xe1eee7,transparent:true,depthWrite:false,opacity:.48,polygonOffset:true,polygonOffsetFactor:-1});
 const patchGeo=new T.PlaneGeometry(1,1),patchCount=quality==='Low'?12:quality==='High'?48:28,patches=new T.InstancedMesh(patchGeo,patchMat,patchCount),patchSeeds=Array.from({length:patchCount},()=>[rnd(),rnd(),rnd(),rnd()]),dummy=new T.Object3D();patches.frustumCulled=false;patches.renderOrder=8;group.add(patches);
 const rings=[];for(let i=0;i<4;i++){const mat=new T.MeshBasicMaterial({color:0xd6ece8,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false});const m=new T.Mesh(new T.RingGeometry(.94,1,64),mat);m.rotation.x=-Math.PI/2;m.position.set(x+.89,-.045,z+.04);m.renderOrder=6;group.add(m);rings.push(m)}
 function update(t){time.value=t;
 foamData.forEach(([u,v,w,q],i)=>{const progress=(u+t*(.16+.12*q))%1;const route=progress*3,stage=tiers[Math.min(2,Math.floor(route))],f=route%1;const point=braidedPoint(tiers,Math.min(2,Math.floor(route)),i%CASCADE_LANES,.12+.76*w,f);const impact=Math.pow(Math.sin(Math.PI*f),2)*Math.pow(f,3);positions[i*3]=point[0];positions[i*3+1]=point[1]+.018+impact*(.08+.22*v);positions[i*3+2]=point[2];foamLife[i]=Math.min(1,progress/.045,(1-progress)/.065)*(.45+.55*v)});foamGeo.attributes.position.needsUpdate=true;foamGeo.attributes.foamLife.needsUpdate=true;
 // Impact spray follows each tier outlet, with denser mist at the pond.
 mistSeeds.forEach(([u,v,w,q],i)=>{
  const tier=i%5<3?2:i%5===3?1:0,stage=tiers[tier],last=tier===2;
  const f=(u+t*(.28+.22*q))%1,exitX=stage.x+stage.run,exitY=stage.y-stage.drop;
  const drift=(last?.50:.18)+v*(last?.42:.13);
  mistPositions[i*3]=exitX+f*drift;
  mistPositions[i*3+1]=exitY+.035+4*f*(1-f)*((last?.31:.12)+q*(last?.48:.15));
  mistPositions[i*3+2]=braidedPoint(tiers,tier,i%CASCADE_LANES,w,1)[2]+(w-.5)*f*.42+.035*Math.sin(f*6+i);
  mistAlpha[i]=Math.sin(Math.PI*f)**1.4*(last?1:.60);
 });mistGeo.attributes.position.needsUpdate=true;mistGeo.attributes.mistAlpha.needsUpdate=true;
 patchSeeds.forEach(([u,v,w,q],i)=>{const f=(u+t*(.16+.12*q))%1;dummy.position.set(x+.77+f*(.55+.35*q),-.043,z+(v-.5)*(.72+f*.55)+.06*Math.sin(t*1.4+i));dummy.rotation.set(-Math.PI/2,0,w*6.283+t*.18);const size=(.06+.15*w)*Math.sin(Math.PI*f);dummy.scale.set(size*(1.2+f),size*.65,1);dummy.updateMatrix();patches.setMatrixAt(i,dummy.matrix)});patches.instanceMatrix.needsUpdate=true;
 rings.forEach((m,i)=>{const f=(t*.32+i*.25)%1;m.scale.setScalar(.17+f*1.5);m.material.opacity=.14*(1-f)*(1-f)})}
 update(0);return {group,update,cliff,sheetCount:surfaces.length,streamCount:CASCADE_LANES,streamSegments:1,dispose(){group.removeFromParent();const geometries=new Set(),materials=new Set();group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material&&o.material!==stone)materials.add(o.material)});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());foamMap.dispose();patches.dispose();moss.dispose();boulderBatch.dispose()}};
}

/** Eight original procedural koi; replaces (not supplements) the integration's legacy fish.
 * Coordinates match garden.js pond: surface -.055, floor -.63. update accepts elapsed seconds.
 * Caller may dispose via world traversal OR call dispose(), not both.
 */
// Individual art-directed body and fin proportions; keep the head and tail
// anchors fixed so the shared dragon deformation stays attached.
const koiBodyProfiles=[
 [1.06,1.04,1.02,1.00],[.98,1.02,.96,1.04],[1.12,1.08,1.04,1.08],
 [.94,.97,1.08,.94],[.88,.91,1.50,1.45],[1.03,1.00,.99,1.01],
 [1.10,1.06,1.06,1.06],[.92,.96,1.10,.96]
];
function koiBodyRadius(u,index){
 const [width,height]=koiBodyProfiles[index];
 const r=.155*Math.pow(Math.sin(Math.PI*u),.72)*(.60+.52*u)+.022*Math.pow(1-u,8);
 const blend=Math.pow(Math.sin(Math.PI*u),4);
 return [r*(1+(width-1)*blend),r*.84*(1+(height-1)*blend)];
}
// Waterfall gate choreography inspired by the approved 2D encounter.
const GATE_APPROACH=6,GATE_MORPH=5.2,GATE_CIRCUIT=10,GATE_DEPART=10;
const GATE_DURATION=GATE_APPROACH+GATE_MORPH+GATE_CIRCUIT+GATE_DEPART;
const gateClamp=x=>Math.max(0,Math.min(1,x));
const gateEase=x=>{const v=gateClamp(x);return v*v*(3-2*v)};
function gateFlight(age){
 const orbit=gateClamp((age-GATE_APPROACH-GATE_MORPH)/GATE_CIRCUIT);
 const depart=gateEase((age-GATE_APPROACH-GATE_MORPH-GATE_CIRCUIT)/GATE_DEPART);
 const a=2*Math.PI*gateEase(orbit);
 return {x:4.3*(1-Math.cos(a))+12*depart,y:2.5*gateEase(orbit*4)+.30*Math.sin(a)**2+11*depart,z:2.6*Math.sin(a)-7*depart};
}
function gateSequence(age){
 const morph=Math.max(0,age-GATE_APPROACH),fly=age-GATE_APPROACH-GATE_MORPH;
 const base=dragonPose(Math.min(GATE_MORPH,morph));
 return {morph,approach:gateEase(age/GATE_APPROACH),pose:{...base,airborne:gateEase(fly/3),replacement:gateEase((fly-1)/3),scale:1-gateEase((age-GATE_DURATION+2)/2)},stage:age<GATE_APPROACH?'Swimming to waterfall':morph<2.8?'Emerging at waterfall':fly<0?'Transforming at waterfall':fly<GATE_CIRCUIT?'Circling the garden':'Ascending into the sky'};
}
function createDragonAura(parent,quality){
 const root=new T.Group();root.name='Dragon guardian aura';root.visible=false;parent.add(root);
 const count=quality==='High'?96:quality==='Low'?32:60,positions=new Float32Array(count*3),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(positions,3));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(0xffdca3)},strength:{value:0}},vertexShader:'void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(85./max(1.,-mv.z),2.,18.);}',fragmentShader:'uniform vec3 tint;uniform float strength;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint,strength*pow(max(0.,1.-r),2.));}'});
 const sparks=new T.Points(geo,mat);sparks.frustumCulled=false;sparks.renderOrder=10;root.add(sparks);
 const light=new T.PointLight(0xffdca3,0,6,2);root.add(light);
 function update(t,age,seq,phase,color){
  const intensity=gateEase((age-GATE_APPROACH+.45)/1.9)*(1-gateEase((age-GATE_DURATION+3)/3));
  root.visible=intensity>.001;if(!root.visible){light.intensity=0;return;}
  mat.uniforms.tint.value.set(color).lerp(new T.Color(0xfff5df),.48);mat.uniforms.strength.value=.52*intensity;
  light.color.copy(mat.uniforms.tint.value);light.intensity=quality==='Low'?0:3.2*intensity;light.position.set(...dragonVertex(.34,.15,koiSwimSway(.34,t,phase),seq.pose,t));
  for(let i=0;i<count;i++){const x=.40-.83*((i*.61803398875+t*.12)%1),a=i*2.399963+t*1.8,r=.16+.12*Math.sin(i*1.7+t*.8)**2;
   const v=dragonVertex(x,Math.cos(a)*r,koiSwimSway(x,t,phase)+Math.sin(a)*r,seq.pose,t);positions.set(v,i*3);}
  geo.attributes.position.needsUpdate=true;
 }
 return {root,update,stop(){root.visible=false;light.intensity=0;parent.add(root)}};
}
export function buildKoiSchool(parent,p,quality){
 const group=new T.Group();group.name='Eight submerged koi';parent.add(group);
 const variants=koiVariants;
 let encounter=null,nextDragon=0;const splash=createEmergenceSplash(group,quality),aura=createDragonAura(group,quality);
 const fish=[],segments=quality==='Low'?16:quality==='High'?40:28,rings=quality==='Low'?12:quality==='High'?20:16;
 for(let i=0;i<variants.length;i++){
  const [name,baseHex,patchHex]=variants[i],g=new T.Group();g.name=name;markAnimal(g,'koi',name);group.add(g);
  const positions=[],colors=[],indices=[],base=new T.Color(baseHex),patch=new T.Color(patchHex),dark=new T.Color(0x29353a);
  for(let j=0;j<=segments;j++){const u=j/segments,x=-.44+.87*u,[width,height]=koiBodyRadius(u,i);
   for(let k=0;k<=rings;k++){const a=k/rings*Math.PI*2,y=Math.cos(a)*height,z=Math.sin(a)*width;positions.push(x,y,z);
    const n=Math.sin(x*21+i*1.7+Math.sin(a*3)*1.5)+.52*Math.cos(x*39-a*2+i),c=base.clone().lerp(patch,T.MathUtils.smoothstep(n,.12,.65)*T.MathUtils.smoothstep(y,-.08,.025));
    if(i===1&&n<-.95&&y>0)c.lerp(dark,.85);if(i===3||i===7)c.copy(base).lerp(patch,1-T.MathUtils.smoothstep(y,-.10,-.035));if(i===7&&y>.055)c.lerp(dark,.35+.25*Math.cos(x*65));if(i===6)c.copy(base).lerp(patch,.12+.35*T.MathUtils.smoothstep(y,0,.12));
    const scale=.88+.12*Math.cos(x*145+Math.cos(a*16)*2.3);c.multiplyScalar(scale*(.84+.16*T.MathUtils.smoothstep(y,-.12,.08)));colors.push(c.r,c.g,c.b);
    if(j<segments&&k<rings){const b=j*(rings+1)+k;indices.push(b,b+1,b+rings+1,b+1,b+rings+2,b+rings+1)}
   }}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
  // Seamless procedural overlapping scales in body UV space; no external textures.
  const uv=[];for(let j=0;j<=segments;j++)for(let k=0;k<=rings;k++)uv.push(j/segments,k/rings);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const skin=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.39,clearcoat:.42,clearcoatRoughness:.28,side:T.DoubleSide});
  if(quality!=='Low')skin.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 koiUV;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkoiUV=uv;');
   shader.fragmentShader='varying vec2 koiUV;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=koiUV*vec2(31.,20.);float row=floor(q.y);q.x+=mod(row,2.)*.5;
    vec2 f=fract(q)-vec2(.5,.15);float arc=abs(length(vec2(f.x*1.25,f.y))-.53);
    float line=1.-smoothstep(.025,.085,arc);float mask=smoothstep(.08,.22,koiUV.x)*(1.-smoothstep(.78,.95,koiUV.x));
    diffuseColor.rgb*=1.-line*mask*.18;`);
  };const body=new T.Mesh(geo,skin);body.frustumCulled=false;g.add(body);
  const finMat=new T.MeshPhysicalMaterial({color:baseHex,side:T.DoubleSide,transparent:true,opacity:.84,roughness:.5,depthWrite:false});
  const tail=new T.Group();tail.position.x=-.44;g.add(tail);const tailShape=new T.Shape();tailShape.moveTo(0,0);tailShape.quadraticCurveTo(-.14,.065,-.32,.16);tailShape.quadraticCurveTo(-.23,.025,-.20,0);tailShape.quadraticCurveTo(-.23,-.025,-.32,-.16);tailShape.quadraticCurveTo(-.14,-.065,0,0);const tailMesh=new T.Mesh(new T.ShapeGeometry(tailShape,16),finMat);tailMesh.scale.x=koiBodyProfiles[i][2];tail.add(tailMesh);
  const fins=[];for(const sign of [-1,1]){const f=new T.Group();f.position.set(.065,-.035,sign*.105);g.add(f);const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-.05,.17,-.27,.22);sh.quadraticCurveTo(-.18,.04,0,0);const m=new T.Mesh(new T.ShapeGeometry(sh,12),finMat);m.rotation.x=sign*Math.PI/2;m.scale.setScalar(koiBodyProfiles[i][3]);f.add(m);fins.push({f,sign});const eye=new T.Mesh(new T.SphereGeometry(.016,10,8),new T.MeshStandardMaterial({color:0x172326,roughness:.2}));eye.position.set(.32,.035,sign*.072);g.add(eye)}
  // Small paired barbels and a recessed mouth give the koi a recognisable head.
  const mouthMat=new T.MeshStandardMaterial({color:0x59483e,roughness:.72});
  const mouth=new T.Mesh(new T.SphereGeometry(1,12,8),mouthMat);mouth.position.set(.416,-.022,0);mouth.scale.set(.018,.013,.039);g.add(mouth);
  const barbelMat=new T.MeshStandardMaterial({color:baseHex,roughness:.65});
  for(const sign of [-1,1]){
   const curve=new T.QuadraticBezierCurve3(new T.Vector3(.386,-.023,sign*.043),new T.Vector3(.414,-.042,sign*.063),new T.Vector3(.385,-.064,sign*.079));
   const anchor=new T.Vector3(.386,-.023,sign*.043),barbel=new T.Mesh(new T.TubeGeometry(curve,quality==='Low'?5:9,.004,5,false),barbelMat);barbel.geometry.translate(-anchor.x,-anchor.y,-anchor.z);barbel.position.copy(anchor);g.add(barbel);
  }
  const dorsal=new T.Shape();dorsal.moveTo(.10,0);dorsal.quadraticCurveTo(-.06,.12,-.26,.015);dorsal.lineTo(-.19,0);const dm=new T.Mesh(new T.ShapeGeometry(dorsal,12),finMat);dm.position.y=.095;g.add(dm);
  const attachments=g.children.filter(o=>o!==body).map(o=>({o,rest:o.position.clone()}));
  const features=createDragonFeatures(patchHex,i);g.add(features.group);const appendages=createDragonAppendages(patchHex,i);g.add(appendages.root);
  fish.push({g,body,geo,rest:Float32Array.from(positions),tail,fins,attachments,features,appendages,...koiOrbit(i,variants.length),name});
 }
 function clearEncounter(){if(!encounter)return;splash.stop();aura.stop();encounter.replacement.removeFromParent();encounter.replacementGeometry.dispose();fish[encounter.index].g.scale.setScalar(1);encounter=null;}
 function update(t){
  if(encounter&&t-encounter.start>=GATE_DURATION)clearEncounter();
  if(encounter)splash.update(Math.max(0,t-encounter.start-GATE_APPROACH));
  for(let i=0;i<fish.length;i++){
   const {g,geo,rest,tail,fins,attachments,features,appendages,phase,radiusX,radiusZ}=fish[i],rx=p[2]*radiusX*.82,rz=p[3]*radiusZ*.82,route=koiSwimRoute(t,i,phase,rx,rz),a=route.angle;
   g.position.set(p[0]+route.x,koiDepthY(p[0]+route.x,p[1]+route.z,p,i,t,phase),p[1]+route.z);
   g.rotation.y=route.yaw;if(encounter?.index!==i){const pulse=reactionPulse(g,t,-1,4);g.position.y=T.MathUtils.lerp(g.position.y,-.16,pulse*.75);g.rotation.z=.06*pulse*Math.sin(t*4);}
   const swimTime=t*(.82+.12*Math.sin(phase));
   const age=encounter?.index===i?t-encounter.start:0,seq=encounter?.index===i?gateSequence(age):null,pose=seq?.pose||null,attr=geo.attributes.position;
   g.scale.setScalar(1);
   if(pose){
    // Replacement is a distinct visible object during flight, with its own undeformed body.
    const replacement=encounter.replacement;replacement.position.copy(g.position);replacement.rotation.copy(g.rotation);replacement.visible=pose.replacement>.001;replacement.scale.setScalar(Math.max(.001,pose.replacement));
    if(replacement.visible){const a=encounter.replacementGeometry.attributes.position;for(let j=0;j<a.count;j++){const x=rest[j*3],y=rest[j*3+1],z=rest[j*3+2];a.setXYZ(j,x,y,z+koiSwimSway(x,t,phase))}a.needsUpdate=true;encounter.replacementGeometry.computeVertexNormals();for(const {o,rest:r} of encounter.attachments)o.position.set(r.x,r.y,r.z+koiSwimSway(r.x,t,phase));encounter.tail.rotation.y=koiTailYaw(t,phase);encounter.fins.forEach(({f,sign})=>{f.rotation.y=sign*(.20+.22*Math.sin(t*3.7+phase));f.rotation.x=.08*Math.sin(t*3.7+phase)});}
    encounter.stage=seq.stage;const gateX=p[0]-p[2]+1.72,gateZ=p[1]-.2,delta=gateFlight(age),blend=seq.approach;
    g.position.x=T.MathUtils.lerp(g.position.x,gateX,blend)+delta.x;g.position.z=T.MathUtils.lerp(g.position.z,gateZ,blend)+delta.z;g.position.y=T.MathUtils.lerp(g.position.y,-.33,blend)+delta.y;
    const headingBlend=gateEase((age-GATE_APPROACH-GATE_MORPH)/1.5),future=gateFlight(age+.025),past=gateFlight(age-.025),vx=future.x-past.x,vz=future.z-past.z,flyYaw=Math.hypot(vx,vz)>.00001?-Math.atan2(vz,vx):Math.PI;
    const gateYaw=Math.PI+Math.atan2(Math.sin(flyYaw-Math.PI),Math.cos(flyYaw-Math.PI))*headingBlend;
    g.rotation.y=route.yaw+Math.atan2(Math.sin(gateYaw-route.yaw),Math.cos(gateYaw-route.yaw))*blend;g.scale.setScalar(Math.max(.001,pose.scale));aura.update(t,age,seq,phase,variants[i][2]);
   }
   for(let j=0;j<attr.count;j++){
    const x=rest[j*3],y=rest[j*3+1],z=rest[j*3+2],sway=koiSwimSway(x,pose?t:swimTime,phase);
    if(pose)attr.setXYZ(j,...dragonVertex(x,y,z+sway,pose,t));else attr.setXYZ(j,x,y,z+sway);
   }
   attr.needsUpdate=true;geo.computeVertexNormals();
   for(const {o,rest:r} of attachments){const z=r.z+koiSwimSway(r.x,pose?t:swimTime,phase);const isFace=r.x>.24;const isFin=o===tail||fins.some(f=>f.f===o)||o.geometry?.type==='ShapeGeometry';o.visible=!(pose&&pose.details>.86&&(isFace||isFin));if(pose)o.position.set(...dragonVertex(r.x,r.y,z,pose,t));else o.position.set(r.x,r.y,z)}
   // Align the tail fin with the deformed spine, including vertical emergence.
   if(pose){
    const x0=-.44,x1=-.43;
    const a0=dragonVertex(x0,0,koiSwimSway(x0,t,phase),pose,t);
    const a1=dragonVertex(x1,0,koiSwimSway(x1,t,phase),pose,t);
    const tangent=new T.Vector3(a1[0]-a0[0],a1[1]-a0[1],a1[2]-a0[2]).normalize();
    tail.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),tangent);
   }else{tail.rotation.set(0,koiTailYaw(swimTime,phase),0);}
   fins.forEach(({f,sign})=>{f.rotation.y=sign*(.20+.22*Math.sin(t*3.7+phase));f.rotation.x=.08*Math.sin(t*3.7+phase)});
   if(pose){features.group.position.set(...dragonVertex(.34,.025,koiSwimSway(.34,t,phase),pose,t));features.group.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(...dragonSpineTangent(.38,pose,t,phase)));}
   features.update(t,pose?.details||0);appendages.update(t,seq?.morph||0,pose,phase);
  }
 }
 function triggerDragon(t,selection=null){
  if(encounter)return false;const choice=chooseDragonIndex(selection,nextDragon,fish.length);if(!choice)return false;nextDragon=choice.next;const index=choice.index,source=fish[index];
  const replacement=new T.Group();replacement.name=source.name+' replacement koi';markAnimal(replacement,'koi',source.name);replacement.visible=false;
  const replacementGeometry=source.geo.clone();replacementGeometry.attributes.position.array.set(source.rest);replacementGeometry.attributes.position.needsUpdate=true;replacementGeometry.computeVertexNormals();
  const clones=new Map();for(const o of source.g.children){if(o===source.features.group||o===source.appendages.root)continue;const copy=o.clone(true);if(o===source.body)copy.geometry=replacementGeometry;const rest=source.attachments.find(a=>a.o===o)?.rest;if(rest)copy.position.copy(rest);replacement.add(copy);clones.set(o,copy);}
  const tail=clones.get(source.tail),tailRest=source.attachments.find(a=>a.o===source.tail).rest.clone(),fins=source.fins.map(({f,sign})=>({f:clones.get(f),sign}));
  group.add(replacement);source.g.add(aura.root);splash.start(p[0]-p[2]+1.32,p[1]-.2);encounter={index,start:t,replacement,replacementGeometry,tail,tailRest,fins,attachments:source.attachments.map(({o,rest})=>({o:clones.get(o),rest})),stage:'Swimming to waterfall'};return true;
 }
 function cancelDragon(t){clearEncounter();update(t)}
 function dragonState(){return encounter?{active:true,name:fish[encounter.index].name,stage:encounter.stage}:{active:false,name:'',stage:'idle'}}

 update(0);return {group,count:fish.length,update,triggerDragon,cancelDragon,dragonState,dispose(){clearEncounter();group.removeFromParent();const gs=new Set(),ms=new Set();group.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material)});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose())}};
}

/** Planar reflection/refraction using Three Water2, plus procedural moving normals.
 * Async factory: await buildPondSurface(parent,p,quality); call update(seconds,night).
 * Replace legacy surface, not layer over it. Water2 renders reflection/refraction passes.
 * Dispose via returned dispose(), not generic world traversal. No external image assets.
 */
export async function buildPondSurface(parent,p,quality){
 const {Water}=await import('three/addons/objects/Water2.js');
 const n=128;
 function normals(phase){
  const data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n*Math.PI*2,v=y/n*Math.PI*2;
   // Derive both slopes from one periodic height field for coherent surface normals.
   const a=3*u+2*v+phase,b=7*u-4*v+phase*.63,c=13*u+9*v-phase*.42,d=19*u-11*v+phase*.31;
   const dx=.075*Math.cos(a)+.063*Math.cos(b)+.026*Math.cos(c)+.012*Math.cos(d);
   const dy=.050*Math.cos(a)-.036*Math.cos(b)+(.026*9/13)*Math.cos(c)-(.012*11/19)*Math.cos(d);
   encodeWaterNormal(data,(y*n+x)*4,dx,dy);
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
 }
 const maps=[normals(0),normals(1.8)],size=quality==='High'?1024:quality==='Low'?256:512;
 const shape=new T.Shape();shape.absellipse(0,0,p[2],p[3],0,Math.PI*2,false,0);
 const geometry=new T.ShapeGeometry(shape,quality==='High'?96:48);
 // Capture Water2's internally owned reflection/refraction render targets during its
 // render callback so disposal can release them even though Water2 keeps them private.
 const targets=new Set();
 const surface=new Water(geometry,{color:0xffffff,scale:1.65,flowDirection:new T.Vector2(.8,.35),flowSpeed:.018,reflectivity:.014,textureWidth:size,textureHeight:size,normalMap0:maps[0],normalMap1:maps[1]});
 const originalRender=surface.onBeforeRender;
 const captureBudget=createPondCaptureBudget(quality);
 const flow=surface.material.uniforms.config.value;
 let seconds=0, captures=0, forceCapture=false;
 function applyFlow(){
  const cycle=flow.z*2;
  flow.x=(seconds*.018)%cycle;
  flow.y=(flow.x+flow.z)%cycle;
 }
 surface.onBeforeRender=function(renderer,scene,camera,...args){
  if(!captureBudget.consume(camera.projectionMatrix.elements,camera.matrixWorld.elements,forceCapture)){
   applyFlow();
   return;
  }
  captures++;
  const originalSet=renderer.setRenderTarget;
  const previous=renderer.getRenderTarget();
  renderer.setRenderTarget=function(target,...rest){
   if(target&&target!==previous&&(target.texture===surface.material.uniforms.tReflectionMap.value||target.texture===surface.material.uniforms.tRefractionMap.value))targets.add(target);
   return originalSet.call(this,target,...rest);
  };
  try{return withExistingShadows(renderer,()=>originalRender.call(this,renderer,scene,camera,...args));}
  finally{renderer.setRenderTarget=originalSet;applyFlow();}
 };
 // Water2 is opaque in the main pass but samples the submerged scene in its
 // refraction pass. Keep grazing-angle reflection while limiting distortion.
 // Match the pinned r180 shader's actual UV expression, not an older form.
 const tuned=tuneWaterFragment(surface.material.fragmentShader);
 if(tuned.applied){surface.material.fragmentShader=tuned.shader;surface.material.needsUpdate=true;}
 else console.warn('Water distortion tuning not applied: shader expression changed');
 surface.userData.distortionTuned=tuned.applied;
 surface.rotation.x=-Math.PI/2;surface.position.set(p[0],-.055,p[1]);surface.name='Planar pond reflection and refraction';parent.add(surface);
 // Additive caustics on a separate floor plane; depth-tested so fish occlude it.
 const uniforms={clock:{value:0},strength:{value:.20}};
 // Procedural submerged gravel: a single instanced draw, with muted mineral colours.
 const bed=new T.Group();bed.name='Submerged gravel and river stones';parent.add(bed);
 const pebbleGeo=new T.IcosahedronGeometry(1,1);
 const pebbleMat=new T.MeshStandardMaterial({roughness:.88,metalness:0});
 const pebbleCount=quality==='Low'?90:quality==='High'?420:220;
 const pebbles=new T.InstancedMesh(pebbleGeo,pebbleMat,pebbleCount);
 const dummy=new T.Object3D();let seed=89123;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const palette=[0x525e50,0x76766a,0x8b8875,0x444e48,0x9a927d];
 for(let i=0;i<pebbleCount;i++){
  const a=rand()*Math.PI*2,r=Math.sqrt(rand())*.91;
  const size=.025+Math.pow(rand(),3)*.11;
  const px=p[0]+Math.cos(a)*p[2]*r,pz=p[1]+Math.sin(a)*p[3]*r;dummy.position.set(px,pondBedY(px,pz,p)+size*.28,pz);
  dummy.rotation.set(rand()*.5,rand()*Math.PI*2,rand()*.5);
  dummy.scale.set(size*(1+rand()*.8),size*.42,size*(.7+rand()*.7));
  dummy.updateMatrix();pebbles.setMatrixAt(i,dummy.matrix);
  pebbles.setColorAt(i,new T.Color(palette[Math.floor(rand()*palette.length)]));
 }
 pebbles.instanceMatrix.needsUpdate=true;if(pebbles.instanceColor)pebbles.instanceColor.needsUpdate=true;
 pebbles.receiveShadow=true;bed.add(pebbles);
 const causticGeo=pondBasinGeometry(p,quality,.008);
 const causticMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 pos; varying float depth; void main(){pos=position.xz;depth=max(0.,-.055-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 pos;varying float depth;uniform float clock;uniform float strength;
 float cell(vec2 q){vec2 b=floor(q),f=fract(q);float a=8.,c=8.;for(int j=-1;j<=1;j++){for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 h=fract(sin(vec2(dot(b+g,vec2(127.1,311.7)),dot(b+g,vec2(269.5,183.3))))*43758.5453);vec2 r=g+.5+.34*sin(clock*.7+6.283*h)-f;float d=dot(r,r);if(d<a){c=a;a=d;}else{c=min(c,d);}}}return 1.-smoothstep(.015,.15,c-a);}
 void main(){float v=cell(pos*3.4+vec2(clock*.06,0.));float w=cell(pos*4.7+vec2(0.,-clock*.04));gl_FragColor=vec4(.96,.98,.94,strength*(v*.7+w*.3)*exp(-.8*depth));}`});
 const caustics=new T.Mesh(causticGeo,causticMat);caustics.name='Animated pond floor caustics';caustics.renderOrder=0;parent.add(caustics);
 function update(t,night=false,dragonActive=false){seconds=t;forceCapture=dragonActive;uniforms.clock.value=t;uniforms.strength.value=night?.004:.018;surface.material.uniforms.color.value.set(night?0xf1f3f5:0xffffff);}
 return {surface,caustics,update,invalidateCapture:captureBudget.invalidate,get captures(){return captures;},dispose(){surface.removeFromParent();caustics.removeFromParent();bed.removeFromParent();pebbles.dispose();pebbleGeo.dispose();pebbleMat.dispose();geometry.dispose();surface.material.dispose();targets.forEach(target=>target.dispose());targets.clear();maps.forEach(m=>m.dispose());causticGeo.dispose();causticMat.dispose();}};
}
