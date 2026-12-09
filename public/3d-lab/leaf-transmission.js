// Thin-leaf backlighting approximation, not volumetric subsurface scattering.
// In Three.js r180 the directional lights and geometryNormal are in view space.
// Keep the standard PBR shading, adding a bounded diffuse transmission term
// only on backlit surfaces. No additional geometry or render pass.
export function foliageTransmissionStrength(kind){
 return kind==='sakura'?.24:kind==='ginkgo'?.19:kind==='maple'?.15:.12;
}
export function injectLeafTransmission(source){
 const marker='#include <lights_fragment_end>';
 if(!source.includes(marker))return {shader:source,applied:false};
 return {shader:source.replace(marker,marker+`
 #if NUM_DIR_LIGHTS > 0
  float leafBacklight = max(dot(-geometryNormal, directionalLights[0].direction), 0.0);
  float leafTransmission = leafBacklight * leafBacklight * gardenLeafTransmission;
  vec3 leafThroughColor = mix(diffuseColor.rgb, sqrt(max(diffuseColor.rgb, vec3(0.0))), 0.18);
  reflectedLight.indirectDiffuse += leafThroughColor * min(directionalLights[0].color, vec3(3.0)) * leafTransmission;
 #endif
 `),applied:true};
}
export function applyLeafTransmission(material,kind){
 const strength=foliageTransmissionStrength(kind),previous=material.onBeforeCompile,key=material.customProgramCacheKey.call(material);
 material.userData.leafTransmission=true;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  const tuned=injectLeafTransmission(shader.fragmentShader);
  if(tuned.applied){
   shader.uniforms.gardenLeafTransmission={value:strength};
   shader.fragmentShader='uniform float gardenLeafTransmission;\n'+tuned.shader;
  }else console.warn('Leaf backlight fallback: shader hook unavailable');
 };
 material.customProgramCacheKey=()=>key+'|garden-leaf-transmission-v1|'+kind;
 return material;
}
