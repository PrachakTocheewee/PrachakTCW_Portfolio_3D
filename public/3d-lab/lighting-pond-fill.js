import * as T from 'three';

/**
 * Optional underwater fill for Three.js r180 WebGL. No external assets.
 * Integration: createPondFill({parent: scene, x: pond.x, z: pond.z,
 * surfaceY: -.055, radius: pond.radius}); call setNight/setQuality alongside
 * realistic lighting, and dispose before destroying the scene.
 * Use actual pond center/radius in parent-local coordinates.
 * Reserve layer 7 for submerged opaque fish/bed meshes; enable it on those
 * meshes AND the camera, leaving their default layer enabled. Do not tag water,
 * sky, lanterns or shoreline. Three WebGL light collection is camera-layer based,
 * NOT per-object light linking: range and position constrain spill, not layers.
 * This is local artistic fill, not underwater scattering or caustics.
 */
export function createPondFill({parent,x,z,surfaceY=-.055,radius,quality='High'}){
 if(!parent?.isObject3D || ![x,z,surfaceY,radius].every(Number.isFinite)||radius<=0)
  throw new TypeError('Pond fill requires parent, finite center and positive radius');
 const group=new T.Group();group.name='Submerged neutral fill';parent.add(group);
 const lights=[new T.PointLight(0xd9ecff,0,Math.min(radius*.85,2.2),2),
               new T.PointLight(0xc5dcff,0,Math.min(radius*.85,2.2),2)];
 lights.forEach((light,i)=>{light.position.set(x+(i?1:-1)*radius*.28,surfaceY-.19,z);light.castShadow=false;group.add(light);});
 let night=false,disposed=false,tier='High';
 function sync(){
  if(disposed)return;
  lights.forEach((light,i)=>{
   light.visible=tier!=='Low'&&(tier==='High'||i===0);
   light.color.set(night?0xb8d2ff:0xe4f0ff);
   light.intensity=(night?.36:.20)*(tier==='Medium'?1.3:1);
  });
 }
 function setNight(value){night=!!value;sync();}
 function setQuality(value){tier=['Low','Medium','High'].includes(value)?value:'Medium';sync();}
 function dispose(){if(disposed)return;disposed=true;group.removeFromParent();group.clear();lights.forEach(l=>l.dispose());}
 setQuality(quality);
 return {group,setNight,setQuality,dispose};
}
