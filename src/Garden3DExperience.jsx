import React,{useLayoutEffect,useRef} from 'react';
import './Garden3DExperience.css';

// Mount WebGL only when explicitly requested. Removing the frame destroys its
// browsing context, including the garden's animation and audio. Portfolio
// content, scroll position and interactive research remain mounted underneath.
export function Garden3DExperience({onClose,openerRef}){
 const dialogRef=useRef(null),frameRef=useRef(null),backRef=useRef(null),closeRef=useRef(onClose);
 closeRef.current=onClose;
 useLayoutEffect(()=>{
  const dialog=dialogRef.current,frame=frameRef.current;
  const opener=openerRef.current,body=document.body,root=document.documentElement;
  const previousOverflow=body.style.overflow,previousRootOverflow=root.style.overflow;
  const previousExperience=root.dataset.experience;
  const exit=()=>closeRef.current();
  const receive=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='portfolio-3d-exit')exit();};
  const cancel=e=>{e.preventDefault();exit();};
  window.addEventListener('message',receive);dialog.addEventListener('cancel',cancel);
  root.dataset.experience='3d';body.style.overflow='hidden';root.style.overflow='hidden';
  if(!dialog.open)dialog.showModal();
  backRef.current?.focus({preventScroll:true});
  return ()=>{
   window.removeEventListener('message',receive);dialog.removeEventListener('cancel',cancel);
   if(dialog.open)dialog.close();
   body.style.overflow=previousOverflow;root.style.overflow=previousRootOverflow;
   if(previousExperience===undefined)delete root.dataset.experience;else root.dataset.experience=previousExperience;
   if(opener instanceof HTMLElement&&opener.isConnected)opener.focus({preventScroll:true});
  };
 },[openerRef]);
 return <dialog ref={dialogRef} className="garden3d-experience" aria-labelledby="garden3d-title">
  <header className="garden3d-toolbar">
   <div className="garden3d-mode"><span className="garden3d-kicker">PT. / EXPERIENCE</span><h2 id="garden3d-title">Enchanted Garden 3D</h2></div>
   <div className="garden3d-mode-actions"><a className="garden3d-standalone" href="/3d-lab/" target="_blank" rel="noopener noreferrer">Open full page ↗</a><button className="garden3d-back" type="button" ref={backRef} onClick={onClose}>← Focus Mode</button></div>
  </header>
  <iframe ref={frameRef} src="/3d-lab/?embedded=1" title="Interactive Enchanted Garden 3D" className="garden3d-frame" allow="fullscreen" />
 </dialog>;
}
