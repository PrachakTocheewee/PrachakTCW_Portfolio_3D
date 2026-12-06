import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './App.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)


 // Privacy-conscious, allow-listed interaction events; no input text or visitor IDs.
 const track = (name, data) => {
   try { Promise.resolve(window.umami?.track(name, data)).catch(() => {}); } catch {}
 };
 const projectHosts = {'r35cpz.csb.app':'find_your_hat','jammming-prachak-2026.surge.sh':'jammming','infinity-health.vercel.app':'infinity_health'};
 const sections = new Set(['about','projects','skills','experience','contact']);
 const seasons = new Set(['auto','spring','summer','rainy','rain','autumn','winter','sakura']);
 document.addEventListener('click', e => {
   const el = e.target instanceof Element ? e.target.closest('a,button') : null;
   if (!el) return;
   if (el instanceof HTMLAnchorElement) {
     const url = new URL(el.href, location.href);
     if (url.pathname === '/Resume_DataAnalyst_Prachak_Tocheewee_Eng.pdf') track(el.hasAttribute('download')?'resume_download':'resume_view');
     else if (url.pathname.endsWith('/Project-ST495.pdf')) track('research_report_open');
     else if (projectHosts[url.hostname]) track('project_open',{project:projectHosts[url.hostname]});
     else if (url.hostname === 'github.com') track('github_click');
     else if (url.hostname === 'linkedin.com' || url.hostname === 'www.linkedin.com') track('linkedin_click');
     else if (url.protocol === 'mailto:') track('email_click');
     else if (url.origin === location.origin && sections.has(url.hash.slice(1))) track('section_navigation',{section:url.hash.slice(1)});
   } else if (el.matches('.theme-switch')) track('theme_change',{theme:el.getAttribute('aria-checked')==='true'?'day':'night'});
   else if (el.matches('.auto-sky')) track('theme_change',{theme:'auto'});
   else if (el.matches('.living-grid button') && ['Default','Sakura','Mystical','Autumn','Winter'].includes(el.textContent.trim())) track('garden_palette_select',{palette:el.textContent.trim()});
   else if (el.matches('.featured-labs-grid button')) {
     const lab = el.getAttribute('aria-controls');
     if (['analytics-lab','discovery-lab','advanced-lab'].includes(lab)) track('featured_lab_open',{lab});
   } else if (el.closest('#analytics-lab,#discovery-lab,#advanced-lab')) {
     const lab=el.closest('#analytics-lab,#discovery-lab,#advanced-lab').id;
     track('lab_interaction',{lab});
   } else if (el.matches('.living-trigger,.experience-shortcut')) track('experience_open');
 }, true);
 document.addEventListener('change', e => {
   const el = e.target;
   if (!(el instanceof HTMLSelectElement)) return;
   if (el.matches('[aria-label="Garden season"],.living-season select') && seasons.has(el.value)) track('season_change',{season:el.value});
   else if (el.closest('#living-experience-panel') && ['normal','focus','explore'].includes(el.value)) track('experience_mode_change',{mode:el.value});
   else if (el.closest('#analytics-lab,#discovery-lab,#advanced-lab')) track('lab_interaction',{lab:el.closest('#analytics-lab,#discovery-lab,#advanced-lab').id});
 }, true);
 document.addEventListener('toggle', e => {
   const el=e.target;
   if (el instanceof HTMLDetailsElement && el.open && ['analytics-lab','discovery-lab','advanced-lab'].includes(el.id)) track('lab_open',{lab:el.id});
 }, true);
 const discoveredThisPage = new Set();
 window.addEventListener('garden-discover', e => {
   const id=e.detail;
   if (typeof id==='string' && /^[a-z0-9_-]{1,40}$/.test(id) && !discoveredThisPage.has(id)) {
     discoveredThisPage.add(id);track('garden_discovery',{discovery:id});
   }
 });
 const milestones = new Set();
 let scrollFrame = 0;
 window.addEventListener('scroll', () => {
   if(scrollFrame) return;
   scrollFrame=requestAnimationFrame(()=>{
     scrollFrame=0;
     const max=document.documentElement.scrollHeight-innerHeight;
     if(max<=0) return;
     const depth=Math.min(100,(scrollY+2)/max*100);
     for(const percent of [25,50,75,100]) if(depth>=percent&&!milestones.has(percent)) {
       milestones.add(percent);track('scroll_depth',{percent});
     }
   });
 }, {passive:true});
