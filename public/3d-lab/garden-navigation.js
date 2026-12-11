// Keyboard translation in the horizontal camera frame. Opposite keys cancel.
export function navigationDelta(keys,yaw,dt,speed=3.8){
 const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
 const length=Math.hypot(x,z);if(!length||!Number.isFinite(yaw)||!Number.isFinite(dt)||dt<=0)return [0,0];
 const scale=Math.min(dt,.1)*speed/length;
 return [(Math.cos(yaw)*x+Math.sin(yaw)*z)*scale,(Math.sin(yaw)*x-Math.cos(yaw)*z)*scale];
}
export function createGardenNavigation({canvas,camera,controls,active,invalidate,limits=()=>22}){
 const keys=new Set(),recognized=new Set(['KeyW','KeyA','KeyS','KeyD']);let last=null,lastYaw=0;
 const editable=target=>target?.isContentEditable||/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(target?.tagName||'');
 function clear(){keys.clear();last=null;}
 function down(e){if(!recognized.has(e.code)||e.ctrlKey||e.altKey||e.metaKey||editable(e.target)||!active()||document.activeElement!==canvas)return;e.preventDefault();keys.add(e.code);}
 function up(e){keys.delete(e.code);}
 function focus(){if(active())canvas.focus({preventScroll:true});}
 function update(now){
  if(!active()||document.hidden||document.activeElement!==canvas){clear();return false;}
  const dt=last===null?0:(now-last)/1000;last=now;
  const dx=controls.target.x-camera.position.x,dz=controls.target.z-camera.position.z;
  if(Math.hypot(dx,dz)>1e-5)lastYaw=Math.atan2(dx,-dz);
  const [mx,mz]=navigationDelta(keys,lastYaw,dt,keys.size?3.8:0);
  if(!mx&&!mz)return false;
  const bound=limits(),x=Math.max(-bound,Math.min(bound,controls.target.x+mx))-controls.target.x,z=Math.max(-bound,Math.min(bound,controls.target.z+mz))-controls.target.z;
  camera.position.x+=x;camera.position.z+=z;controls.target.x+=x;controls.target.z+=z;invalidate();return true;
 }
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Garden view. Click and drag to pan, wheel to zoom, WASD to move.');
 canvas.addEventListener('pointerdown',focus);canvas.addEventListener('blur',clear);window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 return {update,clear,dispose(){clear();canvas.removeEventListener('pointerdown',focus);canvas.removeEventListener('blur',clear);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear)}};
}
