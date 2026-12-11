import * as T from 'three';
import {naturalLightProfile,gardenLightDirection} from './natural-light-profile.js';
import {contactGeometry as buildContactGeometry} from './ground-contacts.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
// Original procedural atmosphere; no external assets. Three.js r180 WebGL.
// Owns only the sky and PMREM targets it creates; borrows existing lights.
export function createRealisticLighting({renderer,scene,sun,hemi,quality='High',legacySky=null}){
 if(!renderer||!scene||!sun||!hemi)throw new Error('Lighting requires renderer, scene, sun and hemisphere light');
 const previous={environment:scene.environment,environmentIntensity:scene.environmentIntensity,background:scene.background,fog:scene.fog,exposure:renderer.toneMappingExposure,toneMapping:renderer.toneMapping,shadowType:renderer.shadowMap.type,shadowEnabled:renderer.shadowMap.enabled,legacyVisible:legacySky?.visible,sunPosition:sun.position.clone(),sunColor:sun.color.clone(),sunIntensity:sun.intensity,hemiColor:hemi.color.clone(),hemiGround:hemi.groundColor.clone(),hemiIntensity:hemi.intensity,shadowSize:sun.shadow.mapSize.clone(),bias:sun.shadow.bias,normalBias:sun.shadow.normalBias,radius:sun.shadow.radius,castShadow:sun.castShadow,shadowCamera:{left:sun.shadow.camera.left,right:sun.shadow.camera.right,top:sun.shadow.camera.top,bottom:sun.shadow.camera.bottom,near:sun.shadow.camera.near,far:sun.shadow.camera.far}};
 const dayDir=new T.Vector3(-.64,.66,.39).normalize(),moonDir=new T.Vector3(-.35,.56,-.75).normalize();
 const dayFallback=dayDir.toArray(),moonFallback=moonDir.toArray();let sunAltitude=42,moonShown=true;
 const uniforms={night:{value:0},sunDir:{value:dayDir.clone()},moonDir:{value:moonDir.clone()},sunVisible:{value:1},moonVisible:{value:1},time:{value:0},cloudMotion:{value:1}};
 const material=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,fog:false,vertexShader:`
 varying vec3 vDir;
 void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}
 `,fragmentShader:`
 uniform float night,time,cloudMotion,sunVisible,moonVisible;uniform vec3 sunDir,moonDir;varying vec3 vDir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 float fbm(vec2 p){return noise(p)*.55+noise(p*2.03)*.27+noise(p*4.11)*.12+noise(p*8.17)*.06;}
 void main(){
 vec3 d=normalize(vDir);float h=max(d.y,0.);float sd=max(dot(d,sunDir),0.);float md=max(dot(d,moonDir),0.);
 vec3 day=mix(vec3(.73,.83,.87),vec3(.10,.31,.65),pow(h,.46));
 day+=vec3(.96,.65,.31)*pow(sd,18.)*.22+vec3(1.,.88,.67)*pow(sd,180.)*.55;
 day+=vec3(5.,4.3,3.1)*smoothstep(.99992,.99997,sd)*sunVisible;
 vec3 n=mix(vec3(.075,.095,.18),vec3(.006,.012,.045),pow(h,.47));
 n+=vec3(.14,.18,.35)*pow(md,12.)*.45*moonVisible+vec3(.35,.48,.8)*pow(md,110.)*.30*moonVisible;
 vec3 right=normalize(cross(vec3(0.,1.,0.),moonDir)),up=cross(moonDir,right);
 vec2 lunar=vec2(dot(d,right),dot(d,up))/.015;
 float disc=(1.-smoothstep(.94,1.,length(lunar)))*step(.99,md)*moonVisible;
 float maria=fbm(lunar*4.5);
 // Multi-scale procedural lunar albedo: broad maria and small crater-like rings.
 vec2 craterCell=floor(lunar*9.),craterUV=fract(lunar*9.)-.5;
 float craterRadius=.12+.17*hash(craterCell);
 float craterDist=length(craterUV);
 float craterDelta=(craterDist-craterRadius)*32.;
 float rim=exp(-craterDelta*craterDelta);
 float basin=1.-smoothstep(0.,craterRadius,craterDist);
 maria=clamp(maria+.10*rim-.13*basin+.06*noise(lunar*34.),0.,1.);
 float limb=sqrt(max(0.,1.-dot(lunar,lunar)));
 n=mix(n,vec3(1.45,1.55,1.8)*(.52+.30*maria+.18*limb),disc);
 vec2 q=d.xz/max(.12,d.y+.19)*3.+vec2(time*.002,time*.0007)*cloudMotion;
 float cloud=smoothstep(.52,.72,fbm(q))*smoothstep(.015,.15,h)*(1.-smoothstep(.75,1.,h));
 vec2 solarOffset=normalize(sunDir.xz+vec2(.0001))*.12;
 float silver=clamp((fbm(q+solarOffset)-fbm(q))*2.,0.,1.);
 float cloudDepth=smoothstep(.42,.82,fbm(q+solarOffset*.45));
 day=mix(day,mix(vec3(.89,.91,.94),vec3(.49,.57,.67),cloudDepth*.72)+vec3(.75,.65,.48)*silver,cloud*.83);
 n=mix(n,vec3(.095,.12,.21)+vec3(.16,.19,.28)*pow(md,8.),cloud*.52);
 vec2 starUV=vec2(atan(d.z,d.x)/6.283185+.5,asin(clamp(d.y,-1.,1.))/3.141593+.5)*vec2(700.,350.);
 vec2 cell=floor(starUV),local=fract(starUV)-.5;float star=step(.996,hash(cell))*(1.-smoothstep(.03,.22,length(local)))*smoothstep(.08,.3,h)*(1.-cloud)*(1.-disc);
 n+=vec3(.62,.73,1.)*star*(.65+.35*sin(time*.7+hash(cell+1.)*6.28));
 // Broad atmospheric horizon scattering, with a warm solar aureole and cooler antisolar haze.
 float horizon=exp(-max(h,0.)*13.);
 float azimuth=.5+.5*dot(normalize(vec3(d.x,0.,d.z)+vec3(.00001,0.,0.)),normalize(vec3(sunDir.x,0.,sunDir.z)));
 day=mix(day,mix(vec3(.58,.69,.80),vec3(.95,.79,.59),pow(azimuth,3.)),horizon*.48);
 n+=vec3(.035,.044,.085)*horizon;
 vec3 ground=mix(vec3(.22,.27,.16),vec3(.018,.025,.038),night);
 vec3 col=mix(ground,mix(day,n,night),smoothstep(-.14,.02,d.y));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }
 `});
 // Keep the visible sky centered on the camera, including orbit/zoom views.
 // PMREM uses a separate capture mesh and therefore retains its fixed origin.
 const sky=new T.Mesh(new T.SphereGeometry(90,48,32),material);sky.name='Procedural atmosphere';sky.frustumCulled=false;sky.renderOrder=-100;sky.onBeforeRender=(_renderer,_scene,camera)=>{sky.position.setFromMatrixPosition(camera.matrixWorld);const radius=Math.max(1,Math.min(90,camera.far*.85));sky.scale.setScalar(radius/90);sky.updateMatrixWorld(true);};scene.add(sky);if(legacySky)legacySky.visible=false;
 // PMREM from the same procedural sky gives real prefiltered indirect/specular illumination.
 // Separate capture scene, no garden geometry or feedback loop. Two static maps, not per-frame.
 const capture=new T.Scene(),captureSky=new T.Mesh(new T.SphereGeometry(20,32,20),material);capture.add(captureSky);
 const pmrem=new T.PMREMGenerator(renderer);const previousSkyTone=material.toneMapped;material.toneMapped=false;uniforms.cloudMotion.value=0;let dayEnv=null,nightEnv=null,disposed=false;
 try{uniforms.night.value=0;dayEnv=pmrem.fromScene(capture,.04,.1,40);uniforms.night.value=1;nightEnv=pmrem.fromScene(capture,.06,.1,40);}
 catch(e){dayEnv?.dispose();nightEnv?.dispose();dayEnv=nightEnv=null;console.warn('Procedural environment unavailable; retaining existing environment',e);}
 finally{captureSky.geometry.dispose();pmrem.dispose();material.toneMapped=previousSkyTone;uniforms.cloudMotion.value=1;uniforms.night.value=0;}
 const tiers={Low:{map:1024,extent:22,shadow:false},Medium:{map:1536,extent:21,shadow:true},High:{map:3072,extent:20,shadow:true}};
 let isNight=false,currentQuality=quality;const lanternState=new Map();let activeLanterns=[];
 const dayNeutral=new T.Color(0xfff3df),dayWarm=new T.Color(0xffb879);
 function syncDirectLight(){const p=naturalLightProfile(sunAltitude,isNight,moonShown);sun.position.copy(isNight?moonDir:dayDir).multiplyScalar(34);sun.color.copy(isNight?new T.Color(0xb7c9ff):dayNeutral.clone().lerp(dayWarm,p.warmth));sun.intensity=p.direct;hemi.intensity=p.ambient;renderer.toneMappingExposure=p.exposure;sun.shadow.needsUpdate=true;}
 function setQuality(q){if(disposed)return;currentQuality=tiers[q]?q:'Medium';const t=tiers[currentQuality],size=Math.min(t.map,renderer.capabilities.maxTextureSize);renderer.shadowMap.enabled=t.shadow;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=t.shadow;if(t.shadow&&sun.shadow.mapSize.x!==size){sun.shadow.map?.setSize(size,size);sun.shadow.mapSize.set(size,size);}Object.assign(sun.shadow.camera,{left:-t.extent,right:t.extent,top:t.extent,bottom:-t.extent,near:.5,far:80});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;sun.shadow.radius=2;sun.shadow.needsUpdate=true;syncAtmosphere();}
 function setNight(n,lanterns=activeLanterns){if(disposed)return;for(const [object,[key,value]] of lanternState)object[key]=value;lanternState.clear();activeLanterns=lanterns;isNight=!!n;uniforms.night.value=isNight?1:0;const dir=isNight?moonDir:dayDir;sun.position.copy(dir).multiplyScalar(34);sun.color.set(isNight?0xb7c9ff:0xffe6c5);sun.intensity=isNight?.72:3.1;hemi.color.set(isNight?0x9eaddc:0xcbdff3);hemi.groundColor.set(isNight?0x394153:0x8c9672);hemi.intensity=isNight?.58:.65;scene.environment=(isNight?nightEnv:dayEnv)?.texture??previous.environment;scene.environmentIntensity=isNight?.48:.65;scene.background=new T.Color(isNight?0x161e36:0xa9c6d4);scene.fog=new T.FogExp2(isNight?0x252d47:0xb4cbd3,isNight?.016:.012);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=isNight?1.02:1.03;syncDirectLight();for(let i=0;i<lanterns.length;i++){const {glow,lamp}=lanterns[i];if(glow){if(!lanternState.has(glow))lanternState.set(glow,['emissiveIntensity',glow.emissiveIntensity]);glow.emissiveIntensity=isNight&&i<2?1.7:.06;}if(lamp){if(!lanternState.has(lamp))lanternState.set(lamp,['intensity',lamp.intensity]);lamp.intensity=isNight&&i<2?5:0;}}syncAtmosphere();}
 // Optional local contact shadows for opaque ground under rocks, trunks and bridge posts.
 // These are soft projected decals, not ray-traced or screen-space shadows.
 // Layered, world-space mist: transparent procedural volume slices, not a volumetric light solver.
 const mist=new T.Group();mist.name='Woodland ground mist';scene.add(mist);
 const mistGeo=new T.PlaneGeometry(1,1);mistGeo.rotateX(-Math.PI/2);
 const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:uniforms.time,night:uniforms.night,opacity:{value:.045}},vertexShader:`varying vec3 vWorld;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vWorld;varying vec2 vUv;uniform float time,night,opacity;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}void main(){vec2 p=vWorld.xz*.16+vec2(time*.018,-time*.009);float n=noise(p)*.65+noise(p*2.1)*.35;float edge=smoothstep(0.,.19,vUv.x)*smoothstep(0.,.19,vUv.y)*smoothstep(0.,.19,1.-vUv.x)*smoothstep(0.,.19,1.-vUv.y);float a=edge*smoothstep(.28,.8,n)*opacity;gl_FragColor=vec4(mix(vec3(.65,.75,.79),vec3(.20,.25,.43),night),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 for(let i=0;i<8;i++){const layer=new T.Mesh(mistGeo,mistMat);layer.position.set(0,.35+i*.26,-17);layer.scale.set(38,1,15);layer.renderOrder=2;mist.add(layer);}
 function syncAtmosphere(){syncShafts();mist.visible=currentQuality!=='Low';mist.children.forEach((o,i)=>o.visible=currentQuality==='High'||i%2===0);mistMat.uniforms.opacity.value=(isNight?.075:.045)*(currentQuality==='Medium'?1.65:1);contacts.visible=currentQuality!=='Low';contactMaterial.uniforms.strength.value=isNight?.28:.49;}
 const contacts=new T.Group();contacts.name='Local contact shadow decals';scene.add(contacts);
 const contactMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{strength:{value:.25}},vertexShader:`attribute float contactAlpha;varying vec2 vUv;varying float vAlpha;void main(){vUv=uv;vAlpha=contactAlpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vUv;varying float vAlpha;uniform float strength;void main(){float r=length(vUv-.5)*2.;float a=exp(-2.8*r*r)*(1.-smoothstep(.55,1.,r));gl_FragColor=vec4(.025,.035,.022,a*strength*vAlpha);}`});
 function setContacts(points=[],heightAt=()=>0,pond=null){
  if(disposed)return 0;for(const o of [...contacts.children]){o.geometry.dispose();contacts.remove(o);}
  if(!points.length||currentQuality==='Low')return 0;
  const geo=buildContactGeometry(points,heightAt,pond,currentQuality);
  const mesh=new T.Mesh(geo,contactMaterial);mesh.name='Terrain-conforming ambient contact shadows';mesh.renderOrder=1;contacts.add(mesh);
  return geo.attributes.position.count;
 }
 // Optional canopy light shafts: camera-facing, depth-tested scattering ribbons.
 // Artist-provided openings are required; no claim of volumetric shadow tracing.
 const shafts=new T.Group();shafts.name='Canopy scattering ribbons';scene.add(shafts);
 const shaftGeo=new T.PlaneGeometry(1,1);
 const shaftMat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:uniforms.time,strength:{value:.12}},vertexShader:`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 vUv;uniform float time,strength;
 void main(){
 float y=vUv.y;float width=mix(.49,.12,y);
 float edge=abs(vUv.x-.5)/width;
 float profile=exp(-3.5*edge*edge)*(1.-smoothstep(.65,1.,edge));
 float ends=smoothstep(0.,.18,y)*(1.-smoothstep(.78,1.,y));
 float shimmer=.93+.07*sin(time*.36+y*8.);
 gl_FragColor=vec4(1.,.78,.48,profile*ends*strength*shimmer);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }
 `});
 const shaftAxis=new T.Vector3(),shaftView=new T.Vector3(),shaftRight=new T.Vector3(),shaftNormal=new T.Vector3(),shaftBasis=new T.Matrix4(),shaftCamera=new T.Vector3();
 function syncShafts(){shafts.visible=!isNight&&currentQuality!=='Low';shaftMat.uniforms.strength.value=naturalLightProfile(sunAltitude,isNight,moonShown).shafts*(currentQuality==='High'?1:.72);shafts.children.forEach((o,i)=>o.visible=i<(currentQuality==='High'?8:4));}
 // points: [{x,y,z,length,width}] in world coordinates, centered at canopy openings.
 // Length follows the current sun direction down toward the ground.
 function setCanopyOpenings(points=[]){
  if(disposed)return;shafts.clear();
  for(const p of points.slice(0,8)){
   if(![p.x,p.y,p.z,p.length,p.width].every(Number.isFinite)||p.length<=0||p.width<=0)continue;
   const mesh=new T.Mesh(shaftGeo,shaftMat);
   mesh.position.set(p.x,p.y,p.z).addScaledVector(dayDir,-p.length*.5);mesh.userData.canopyAnchor=new T.Vector3(p.x,p.y,p.z);mesh.userData.shaftLength=p.length;
   mesh.scale.set(p.width,p.length,1);mesh.frustumCulled=false;
   mesh.onBeforeRender=(_r,_s,camera)=>{
    shaftAxis.copy(dayDir);shaftCamera.setFromMatrixPosition(camera.matrixWorld);
    shaftView.copy(shaftCamera).sub(mesh.position).normalize();
    shaftRight.crossVectors(shaftAxis,shaftView);
    if(shaftRight.lengthSq()<1e-6)shaftRight.crossVectors(shaftAxis,new T.Vector3(0,0,1));
    shaftRight.normalize();shaftNormal.crossVectors(shaftRight,shaftAxis).normalize();
    shaftBasis.makeBasis(shaftRight,shaftAxis,shaftNormal);
    mesh.quaternion.setFromRotationMatrix(shaftBasis);mesh.updateMatrixWorld(true);
   };
   shafts.add(mesh);
  }
  syncShafts();
 }
 function setCelestial({solar,lunar,sunVisible,moonVisible}){if(disposed)return;uniforms.sunDir.value.set(...solar).normalize();uniforms.moonDir.value.set(...lunar).normalize();uniforms.sunVisible.value=Number(sunVisible);uniforms.moonVisible.value=Number(moonVisible);sunAltitude=Math.asin(Math.max(-1,Math.min(1,uniforms.sunDir.value.y)))*180/Math.PI;moonShown=!!moonVisible;dayDir.set(...gardenLightDirection(solar,dayFallback));moonDir.set(...gardenLightDirection(moonVisible?lunar:moonFallback,moonFallback));syncDirectLight();for(const o of shafts.children)o.position.copy(o.userData.canopyAnchor).addScaledVector(dayDir,-o.userData.shaftLength*.5);syncShafts();}
 function update(t){if(!disposed&&Number.isFinite(t)){uniforms.time.value=t;}}
 function dispose(){if(disposed)return;disposed=true;scene.remove(shafts);shafts.clear();shaftGeo.dispose();shaftMat.dispose();scene.remove(mist);mist.clear();mistGeo.dispose();mistMat.dispose();scene.remove(contacts);for(const o of contacts.children)o.geometry.dispose();contacts.clear();contactMaterial.dispose();for(const [object,[key,value]] of lanternState)object[key]=value;lanternState.clear();scene.remove(sky);sky.geometry.dispose();material.dispose();scene.environment=previous.environment;dayEnv?.dispose();nightEnv?.dispose();scene.environmentIntensity=previous.environmentIntensity;scene.background=previous.background;scene.fog=previous.fog;renderer.toneMappingExposure=previous.exposure;renderer.toneMapping=previous.toneMapping;renderer.shadowMap.type=previous.shadowType;renderer.shadowMap.enabled=previous.shadowEnabled;activeLanterns=[];if(legacySky)legacySky.visible=previous.legacyVisible;sun.position.copy(previous.sunPosition);sun.color.copy(previous.sunColor);sun.intensity=previous.sunIntensity;hemi.color.copy(previous.hemiColor);hemi.groundColor.copy(previous.hemiGround);hemi.intensity=previous.hemiIntensity;if(!sun.shadow.mapSize.equals(previous.shadowSize)){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.copy(previous.shadowSize);}Object.assign(sun.shadow.camera,previous.shadowCamera);sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=previous.bias;sun.shadow.normalBias=previous.normalBias;sun.shadow.radius=previous.radius;sun.castShadow=previous.castShadow;sun.shadow.needsUpdate=true;}
 setQuality(quality);setNight(false);
 return {sky,setQuality,setNight,setCelestial,setContacts,setCanopyOpenings,update,dispose,get night(){return isNight;},get quality(){return currentQuality;},get environmentReady(){return !!(dayEnv&&nightEnv);}};
}

/**
 * Optional screen-space ambient occlusion pipeline. Use instead of renderer.render.
 * SSAO is an approximation of local occlusion, not global illumination or ray tracing.
 * Transparent water and custom sky shaders require visual validation.
 */
export function createLightingPost({renderer,scene,camera,quality='High'}){
 if(!renderer||!scene||!camera)throw new Error('Lighting post requires renderer, scene and camera');
 let composer=null,ao=null,renderPass=null,output=null,disposed=false,current='Low';
 const size=new T.Vector2();
  // The caller can opt out of post processing for transparent-water views.
 let suspended=false;
 function setSuspended(value){suspended=!!value;}
 function release(){ao?.dispose();output?.dispose();renderPass?.dispose();composer?.dispose();composer=ao=renderPass=output=null;}
 function resize(){if(disposed||!composer)return;renderer.getSize(size);composer.setPixelRatio(Math.min(renderer.getPixelRatio(),current==='High'?1.5:1));composer.setSize(Math.max(1,size.x),Math.max(1,size.y));}
 function setQuality(q){
  if(disposed)return;const next=['Low','Medium','High'].includes(q)?q:'Medium';
  if(next===current&&(next==='Low'||composer))return;
  release();current=next;if(next==='Low')return;
  try{
   renderer.getSize(size);composer=new EffectComposer(renderer);
   renderPass=new RenderPass(scene,camera);composer.addPass(renderPass);
   ao=new SSAOPass(scene,camera,Math.max(1,size.x),Math.max(1,size.y),next==='High'?32:16);
   ao.kernelRadius=next==='High'?7:4;ao.minDistance=.004;ao.maxDistance=.12;
   ao.output=SSAOPass.OUTPUT.Default;
   // SSAOPass renders a normal/depth override before compositing. Transparent
   // water, mist, decals and sky must not become solid occluders in that pass.
   const originalOverride=ao.renderOverride;
   if(typeof originalOverride==='function'){
    ao.renderOverride=function(r,overrideMaterial,target,clearColor,clearAlpha){
     const hidden=[];
     scene.traverse(o=>{
      if(!o.visible||!o.isMesh)return;
      const mats=Array.isArray(o.material)?o.material:[o.material];
      if(o.name==='Procedural atmosphere'||mats.some(m=>m&&(m.transparent||m.depthWrite===false||m.transmission>0))){
       hidden.push(o);o.visible=false;
      }
     });
     try{return originalOverride.call(this,r,overrideMaterial,target,clearColor,clearAlpha);}
     finally{for(const o of hidden)o.visible=true;}
    };
   }
   composer.addPass(ao);
   output=new OutputPass();composer.addPass(output);resize();
  }catch(e){release();console.warn('SSAO unavailable; direct rendering retained',e);}
 }
 function render(dt){if(disposed)return;if(composer&&!suspended){try{composer.render(dt);return;}catch(e){release();console.warn('SSAO render failed; direct rendering retained',e);}}renderer.render(scene,camera);}
 function dispose(){if(disposed)return;disposed=true;release();}
 setQuality(quality);return {render,resize,setQuality,setSuspended,dispose,get active(){return !!composer&&!suspended;}};
}
