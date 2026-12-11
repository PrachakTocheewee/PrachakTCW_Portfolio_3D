// Render resolution is bounded by the selected visual tier, including high-DPI screens.
export function renderPixelRatio(width,height,dpr,quality){
 const pixels=Math.max(1,width)*Math.max(1,height),limit=quality==='High'?2800000:quality==='Medium'?1300000:650000,cap=quality==='High'?2:quality==='Medium'?1.5:1;
 return Math.min(Math.max(.5,Number.isFinite(dpr)?dpr:1),cap,Math.sqrt(limit/pixels));
}
// Water2 recursively renders reflection/refraction. The primary scene has already
// generated shadow maps. Reuse those maps for the two nested captures.
export function withExistingShadows(renderer,callback){
 const shadow=renderer.shadowMap,auto=shadow.autoUpdate,dirty=shadow.needsUpdate;
 shadow.autoUpdate=false;shadow.needsUpdate=false;
 try{return callback()}finally{shadow.autoUpdate=auto;shadow.needsUpdate=dirty}
}

// Shadow maps are reused for static scenes and refreshed at bounded intervals
// during motion. A scene mutation forces a fresh map on its next visible frame.
export function createShadowBudget(){
 let dirty=true,last=-Infinity;
 return {invalidate(){dirty=true},consume(now,{quality='Medium',playing=false,visible=true}={}){
  if(!visible||quality==='Low'||!Number.isFinite(now))return false;
  const interval=quality==='High'?1000/15:1000/8;
  if(!dirty&&(!playing||now-last<interval))return false;
  dirty=false;last=now;return true;
 }};
}

// Reuse both planar textures while their projection is still valid. Count
// frames so a slow device also gets frames without either nested scene pass.
export function createPondCaptureBudget(quality){
 const stride=quality==='Low'?3:quality==='Medium'?2:1;
 let framesUntilCapture=0;
 let previousProjection,previousTransform;
 const changed=(previous,current)=>!previous||current.some((value,index)=>Math.abs(value-previous[index])>1e-4);
 return {
  invalidate(){framesUntilCapture=0;},
  consume(projection,transform,force=false){
   if(!force&&framesUntilCapture>0&&!changed(previousProjection,projection)&&!changed(previousTransform,transform)){
    framesUntilCapture--;
    return false;
   }
   previousProjection=projection.slice();
   previousTransform=transform.slice();
   framesUntilCapture=stride-1;
   return true;
  }
 };
}
