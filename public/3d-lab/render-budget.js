// Keep animation alive only when requested. Static frames redraw on invalidation.
export function createRenderBudget(){
 let dirty=true;
 return {
  invalidate(){dirty=true},
  consume({playing=false,visible=true}={}){
   if(!visible||(!playing&&!dirty))return false;
   dirty=false;return true;
  }
 };
}
