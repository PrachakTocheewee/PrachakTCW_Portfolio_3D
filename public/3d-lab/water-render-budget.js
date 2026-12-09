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
