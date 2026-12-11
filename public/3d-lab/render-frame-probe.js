// Optional WebGL2 timing. Never stall the GPU; unsupported/disjoint samples are null.
export function createFrameProbe(renderer, {maxPending=4, clock=()=>performance.now()}={}) {
 const gl=renderer.getContext();
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const pending=[];
 let disposed=false;
 function poll(){
  if(!ext||disposed)return null;
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
   for(const q of pending)gl.deleteQuery(q);
   pending.length=0;return null;
  }
  const q=pending[0];
  if(!q||!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return null;
  pending.shift();
  const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
  gl.deleteQuery(q);return ms;
 }
 return {
  measure(render){
   if(disposed)throw new Error('Frame probe disposed');
   const gpuMs=poll(), info=renderer.info, previous=info.autoReset;
   info.autoReset=false;info.reset();
   let q=null;
   const start=clock();
   try {
    if(ext&&pending.length<maxPending&&!gl.getParameter(ext.GPU_DISJOINT_EXT)&&!gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){
     q=gl.createQuery();if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
    }
    render();
    const {calls,triangles,points,lines}=info.render;
    return {cpuMs:clock()-start,gpuMs,calls,triangles,points,lines,gpuSampleIsDelayed:true};
   } finally {
    if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(q);}
    info.autoReset=previous;
   }
  },
  dispose(){if(disposed)return;disposed=true;for(const q of pending)gl.deleteQuery(q);pending.length=0;}
 };
}
