// Opt-in WebGL GTAO (not SSGI). CSS size; composer applies pixel ratio.
export async function createOptionalGTAO({renderer,scene,camera,enabled=false,width,height,load=()=>Promise.all([
 import('three/addons/postprocessing/EffectComposer.js'),
 import('three/addons/postprocessing/RenderPass.js'),
 import('three/addons/postprocessing/GTAOPass.js'),
 import('three/addons/postprocessing/OutputPass.js')
])}) {
 let composer, ao, output, renderPass, disposed=false;
 const direct=()=>renderer.render(scene,camera);
 function cleanup(){for(const p of [ao,output,renderPass,composer])p?.dispose?.();composer=ao=output=renderPass=null;}
 let reason=enabled?'unsupported':'disabled';
 if(enabled&&renderer.capabilities?.isWebGL2!==false){
  try {
   const [{EffectComposer},{RenderPass},{GTAOPass},{OutputPass}]=await load();
   composer=new EffectComposer(renderer);
   renderPass=new RenderPass(scene,camera);
   ao=new GTAOPass(scene,camera,width,height);
   output=new OutputPass();
   composer.addPass(renderPass);composer.addPass(ao);composer.addPass(output);
   composer.setSize(width,height);reason=null;
  } catch(e){cleanup();reason=String(e?.message??e);}
 }
 return {
  get tier(){return composer?'gtao':'direct'},get reason(){return reason},
  render(){if(disposed)throw Error('GTAO pipeline disposed');if(!composer)return direct();try{composer.render();}catch(e){cleanup();reason=String(e?.message??e);direct();}},
  resize(w,h){if(!disposed)composer?.setSize(w,h)},
  dispose(){if(!disposed){disposed=true;cleanup();}}
 };
}
