// Keep the standalone review layout unchanged. In Portfolio mode prioritize
// the actual garden, not the layout comparison or developer review notes.
if(window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1'){
 const root=document.documentElement,main=document.querySelector('main'),view=document.getElementById('viewport');
 root.dataset.embedded='true';
 const back=document.getElementById('portfolio-focus-return');
 const exit=()=>window.parent.postMessage({type:'portfolio-3d-exit'},location.origin);
 back.addEventListener('click',e=>{e.preventDefault();exit()});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&!e.repeat){
   const sky=document.getElementById('sky-toggle');
   if(sky?.getAttribute('aria-pressed')==='true'){sky.click();e.preventDefault();return}
   e.preventDefault();exit();
  }
 });
 const choices=main.querySelector('.choices'),intro=document.getElementById('design-intro');
 const details=document.createElement('details');details.id='design-comparison';details.className='event-panel';
 const summary=document.createElement('summary');summary.textContent='Alternative garden layouts & design notes';details.append(summary,intro,choices);
 const sky=main.querySelector('.sky-controls'),controls=main.querySelector('.controls');
 controls.classList.add('garden-primary-controls');
 const head=document.createElement('p');head.className='garden-embedded-heading';head.textContent='Enchanted Paradise · F+B';
 main.prepend(head,view,controls,sky);main.append(details,back);
}
