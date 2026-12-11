import * as T from 'three';
import {createConstellationLayer} from './constellation-layer.js';
import {direction} from './bangkok-sky.js';
import {normalizeSkyView} from './sky-view-state.js';
export function createSkyExplorer({scene,renderer,controls,view,invalidate}){
 const $=id=>document.getElementById(id),canvas=renderer.domElement;
 const camera=new T.PerspectiveCamera(65,1,.1,120);camera.position.set(0,2,0);
 let active=false,state=normalizeSkyView(0,15,65),celestial=null;
 const catalog=createConstellationLayer(scene,invalidate);
 const pointers=new Map();let priorFocus=null;
 function update(yaw=state.yaw,pitch=state.pitch,fov=state.fov){
  state=normalizeSkyView(yaw,pitch,fov);const dir=direction({az:state.yaw,alt:state.pitch});
  camera.fov=state.fov;camera.lookAt(camera.position.clone().add(new T.Vector3(...dir)));camera.updateProjectionMatrix();
  $('sky-yaw').value=String(Math.min(359,Math.round(state.yaw)));$('sky-pitch').value=String(Math.round(state.pitch));$('sky-fov').value=String(Math.round(state.fov));
  $('sky-view-status').textContent='Az '+state.yaw.toFixed(1)+'° · Alt '+state.pitch.toFixed(1)+'° · FOV '+state.fov.toFixed(0)+'°';
  view.dataset.skyYaw=state.yaw.toFixed(2);view.dataset.skyPitch=state.pitch.toFixed(2);view.dataset.skyFov=state.fov.toFixed(2);invalidate();
 }
 function setOpen(on){if(active===on)return;active=on;catalog.setEnabled(on);controls.enabled=!on;$('sky-toggle').setAttribute('aria-pressed',String(on));$('sky-tools').hidden=!on;view.dataset.skyExplorer=on?'on':'off';pointers.clear();if(on){priorFocus=document.activeElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Sky explorer: drag or use arrow keys, wheel or pinch to zoom');canvas.focus({preventScroll:true});update();}else{canvas.tabIndex=0;canvas.setAttribute('aria-label','Garden view. Click and drag to pan, wheel to zoom, WASD to move.');priorFocus?.focus?.({preventScroll:true});invalidate();}}
 function setCelestial(s,date){celestial=s;if(date)catalog.setDate(date,s);$('sky-sun').disabled=!s.sunVisible;$('sky-moon').disabled=!s.moonVisible;}
 function find(which){const s=celestial;if(!s||!s[which+'Visible'])return;const p=which==='sun'?s.solar:s.lunar;update(p.az,p.alt,Math.min(state.fov,50))}
 $('sky-toggle').onclick=()=>setOpen(!active);$('sky-north').onclick=()=>update(0,15,65);$('sky-sun').onclick=()=>find('sun');$('sky-moon').onclick=()=>find('moon');
 $('sky-constellation').onchange=e=>{const p=catalog.choose(e.target.value);if(p)update(p.az,p.alt,65)};
 for(const [id,key] of [['sky-yaw','yaw'],['sky-pitch','pitch'],['sky-fov','fov']])$(id).oninput=e=>{const v={...state,[key]:Number(e.target.value)};update(v.yaw,v.pitch,v.fov)};
 function down(e){if(!active)return;e.preventDefault();canvas.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})}
 function move(e){if(!active||!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];const pos={x:e.clientX,y:e.clientY};pointers.set(e.pointerId,pos);if(other){const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(pos.x-other.x,pos.y-other.y);if(before>1&&after>1)update(state.yaw,state.pitch,state.fov*before/after)}else update(state.yaw-(pos.x-old.x)*.22,state.pitch+(pos.y-old.y)*.22)}
 function up(e){pointers.delete(e.pointerId)}
 function wheel(e){if(!active)return;e.preventDefault();update(state.yaw,state.pitch,state.fov+Math.sign(e.deltaY)*4)}
 function key(e){if(!active)return;const delta=({'ArrowLeft':[-5,0],'ArrowRight':[5,0],'ArrowUp':[0,5],'ArrowDown':[0,-5]})[e.key];if(delta){e.preventDefault();update(state.yaw+delta[0],state.pitch+delta[1])}else if(e.key==='Escape')setOpen(false)}
 const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['wheel',wheel],['keydown',key]];
 for(const [name,fn] of events)canvas.addEventListener(name,fn,{passive:false});
 function render(sky,eventSky){const states=scene.children.map(o=>[o,o.visible]),shadows=renderer.shadowMap.enabled;catalog.center(camera);try{renderer.shadowMap.enabled=false;for(const [o,visible] of states)o.visible=o===sky||((o===eventSky||o===catalog.host)&&visible);renderer.render(scene,camera)}finally{renderer.shadowMap.enabled=shadows;for(const [o,visible] of states)o.visible=visible}}
 function resize(w,h){camera.aspect=Math.max(1,w)/Math.max(1,h);camera.updateProjectionMatrix()}
 function dispose(){catalog.dispose();for(const [name,fn] of events)canvas.removeEventListener(name,fn);pointers.clear()}
 update();return {get active(){return active},close:()=>setOpen(false),focus(target){if(!target)return;setOpen(true);update(target.az,target.alt,42);},render,resize,setCelestial,dispose};
}
