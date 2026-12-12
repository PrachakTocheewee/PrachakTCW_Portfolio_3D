import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

const base='http://127.0.0.1:4175';
const threeRoot=resolve('node_modules/three');
const reviewDir=resolve('artifacts/garden3d');await mkdir(reviewDir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;for(let i=0;i<80;i++){try{if((await fetch(base)).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,250))}
 assert.ok(ready,'Preview server failed to start');
 const manifestResponse=await fetch(base+'/3d-lab/approved-assets/manifest.json');
 let hasAssets=false;if(manifestResponse.ok){try{const manifest=await manifestResponse.json();hasAssets=Object.keys(manifest.assets??{}).length===4}catch{}}
 if(process.env.GITHUB_REF==='refs/heads/preview/approved-garden-models')assert.ok(hasAssets,'Expected all four downloaded model entries');
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const [width,height] of [[1366,768],[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,timezoneId:'Asia/Bangkok',reducedMotion:width===768?'no-preference':'reduce',hasTouch:width<=768});
  // CI resolves the identical pinned Three.js version from installed files.
  // This checks application behavior independent of public CDN connectivity.
  await context.route('https://cdn.jsdelivr.net/npm/three@0.180.0/**',async route=>{
   const pathname=new URL(route.request().url()).pathname;
   const rel=decodeURIComponent(pathname.split('/three@0.180.0/')[1]||'');
   const target=resolve(threeRoot,rel);
   if(!target.startsWith(threeRoot+sep)){await route.abort();return}
   try{await stat(target);await route.fulfill({status:200,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:await readFile(target)})}catch{await route.abort()}
  });
  const host=await context.newPage();host.setDefaultTimeout(90000);let page=host; // Software WebGL CI may block on initial shader compilation; do not bypass actual click checks.
  const captures=[];let view,phase='startup',failure=null;const browserErrors=[];console.log('Begin 3D review '+width+'x'+height);
  async function capture(name){
   await view.scrollIntoViewIfNeeded({timeout:120000});
   await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.inView==='true',{},{timeout:120000});
   // Wait for a fresh frame after changing an event or camera, then save real browser output.
   const before=Number(await view.getAttribute('data-render-frames'));
   // Request a guaranteed invalidated frame before capture, even in paused mode.
   await view.locator('canvas').evaluate(c=>c.dispatchEvent(new Event('garden-review-frame')));
   await page.waitForFunction(n=>Number(document.querySelector('#viewport')?.dataset.renderFrames)>n,before,{timeout:120000});
   const stats=JSON.parse(await view.getAttribute('data-render-stats')||'{}');
   assert.ok(stats.calls>0&&stats.geometries>0&&stats.width>0&&stats.height>0,'Missing render counters');assert.equal(stats.scope,'all render passes per frame');assert.ok(Number.isFinite(stats.renderSubmitMs)&&stats.renderSubmitMs>=0);
   await view.screenshot({path:resolve(reviewDir,width+'x'+height+'-'+name+'.png'),timeout:120000,animations:'disabled'});
   captures.push({name,quality:await page.locator('#quality').inputValue(),event:await view.getAttribute('data-event'),pbr:await view.getAttribute('data-pbr'),hdri:await view.getAttribute('data-hdri'),realismTrees:await view.getAttribute('data-realism-trees'),realismTreeTriangles:await view.getAttribute('data-realism-tree-triangles'),pondSurface:await view.getAttribute('data-pond-surface'),stats});
  }
  const errors=[];page.on('pageerror',e=>{errors.push(e.stack||e.message);console.error('3D runtime',e.stack||e.message)});page.on('console',m=>{if(m.type()==='error'){if(browserErrors.length<50)browserErrors.push(m.text());console.error('Browser console:',m.text())}});page.on('crash',()=>{browserErrors.push('Page crashed');console.error('3D browser page crashed '+width+'x'+height)});
  try{
   await host.goto(base,{waitUntil:'domcontentloaded'});
   await host.waitForFunction(()=>document.documentElement.dataset.focus==='on');
   assert.equal(await host.locator('iframe.garden3d-frame').count(),0,'Focus mode must not mount WebGL');
   assert.equal(await host.locator('#about h1').isVisible(),true);
   await host.getByRole('button',{name:'Explore 3D Garden ↗',exact:true}).click();
   const modal=host.getByRole('dialog',{name:'Enchanted Garden 3D'});await modal.waitFor({state:'visible'});
   const frame=await modal.locator('iframe.garden3d-frame').elementHandle();page=await frame.contentFrame();assert.ok(page,'Embedded garden frame not found');
   await page.waitForURL('**/3d-lab/?embedded=1');assert.equal(new URL(host.url()).pathname,'/');await page.waitForFunction(()=>document.documentElement.dataset.embedded==='true');assert.equal(await page.locator('#design-comparison').getAttribute('open'),null);assert.ok(await page.locator('#viewport').evaluate(el=>el.getBoundingClientRect().top<80),'3D viewport must be visible near the top');
   await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.engineError||document.querySelector('#viewport canvas'),{},{timeout:120000});
   assert.equal(await page.locator('#viewport').getAttribute('data-engine-error'),null,'3D engine failed during module import: '+await page.locator('#status').innerText());
   await page.locator('#viewport canvas').waitFor({state:'visible',timeout:120000});
   await page.locator('#viewport').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.skyTime,{},{timeout:120000});
   view=page.locator('#viewport');
   const canvas=await view.locator('canvas').evaluate(c=>({w:c.width,h:c.height}));
   assert.ok(canvas.w>0&&canvas.h>0,'Canvas has zero dimensions');
   assert.ok(canvas.w*canvas.h<=2800000,'Initial canvas exceeds pixel budget');
   await page.waitForFunction(()=>Number(document.querySelector('#viewport')?.dataset.renderFrames)>0,{},{timeout:120000});
   const overlay=page.locator('#canvas-motion');
   if(width===768){
    phase='tablet live motion';
    assert.equal(await page.locator('#motion').innerText(),'Pause','Normal motion must start playing');
    assert.equal(await overlay.innerText(),'Pause motion');
    await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.motionState==='running');
    const firstImage=await view.locator('canvas').screenshot({timeout:120000});
    const firstTime=Number(await view.getAttribute('data-animation-time'));
    await page.waitForFunction(t=>Number(document.querySelector('#viewport')?.dataset.animationTime)>t+.5,firstTime,{timeout:120000});
    const secondImage=await view.locator('canvas').screenshot({timeout:120000});
    assert.ok(!firstImage.equals(secondImage),'Rendered canvas pixels stayed identical while animation clock advanced');
    await overlay.click();
    assert.equal(await page.locator('#motion').innerText(),'Play');
    await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.motionState==='paused');
    const frozen=await view.getAttribute('data-animation-time');
    await page.waitForTimeout(1000);
    assert.equal(await view.getAttribute('data-animation-time'),frozen);
    await capture('tablet-paused');
    await overlay.click();
    await page.waitForFunction(t=>Number(document.querySelector('#viewport')?.dataset.animationTime)>Number(t)+.2,frozen,{timeout:120000});
    await capture('tablet-live');
    assert.equal(await view.getAttribute('data-koi-count'),'8');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth<=2));
    await host.getByRole('button',{name:'← Focus Mode',exact:true}).click();
    await host.locator('iframe.garden3d-frame').waitFor({state:'detached'});
    assert.equal(await host.locator('html').getAttribute('data-focus'),'on');
    assert.deepEqual(errors,[]);
    console.log('PASS tablet live pixel change, pause/resume and Focus return');
    continue;
   }
   assert.equal(await page.locator('#motion').innerText(),'Play','Reduced motion must start paused');
   assert.equal(await overlay.innerText(),'Play motion');
   assert.equal(await page.locator('#audio-toggle').getAttribute('aria-pressed'),'false');
   assert.ok(await page.locator('#replay-20').isDisabled());assert.ok(await page.locator('#replay-40').isDisabled());assert.ok(await page.locator('#replay-60').isDisabled());
   assert.equal(await view.getAttribute('data-koi-count'),'8');
   assert.ok(Number(await view.getAttribute('data-foliage-batches'))>=3);assert.ok(Number(await view.getAttribute('data-meadow-blades'))>1000);assert.ok(Number(await view.getAttribute('data-edge-grass'))>100);assert.ok(Number(await view.getAttribute('data-woodland-trees'))>=110&&Number(await view.getAttribute('data-woodland-trees'))<=164,'Woodland keeps river and trail corridors clear');assert.ok(Number(await view.getAttribute('data-bird-nests'))>=1);assert.equal(await view.getAttribute('data-koi-count'),'8');assert.ok(Number(await view.getAttribute('data-woodland-understory'))>4000);assert.equal(await view.getAttribute('data-terrain'),'sculpted');assert.ok(Number(await view.getAttribute('data-terrain-triangles'))>10000);assert.ok(Number(await view.getAttribute('data-leaf-transmission-batches'))>=4);assert.equal(await view.getAttribute('data-curved-feature-trees'),'4');assert.equal(await view.getAttribute('data-cascade-cliff'),'true');assert.equal(await view.getAttribute('data-cascade-sheets'),'3');assert.ok(Number(await view.getAttribute('data-contact-shadow-vertices'))>1000);
   assert.equal(await page.locator('#quality').inputValue(),'Medium');
   phase='calendar';await page.locator('#clock-date').fill('2026-12-25');
   await page.locator('#clock-time').fill('12:00');
   await page.locator('#clock-preview').click();
   assert.equal(await view.getAttribute('data-sky-time'),'2026-12-25T05:00:00.000Z');
   assert.equal(await view.getAttribute('data-sun-visible'),'true');
   assert.equal(await view.getAttribute('data-moon-visible'),'false');
   assert.ok(Number(await view.getAttribute('data-sun-alt'))>45);const noonLight=Number(await view.getAttribute('data-direct-light'));assert.ok(noonLight>2);const noonDirection=JSON.parse(await view.getAttribute('data-light-direction'));assert.ok(noonDirection[1]>.7);
   await page.locator('#clock-time').fill('00:00');
   await page.locator('#clock-preview').click();
   assert.equal(await view.getAttribute('data-sky-time'),'2026-12-24T17:00:00.000Z');
   assert.equal(await view.getAttribute('data-sun-visible'),'false');assert.ok(Number(await view.getAttribute('data-direct-light'))<noonLight);
   assert.equal(await view.getAttribute('data-moon-visible'),String(Number(await view.getAttribute('data-moon-alt'))>=0));
   console.log('Calendar day/night verified '+width+'x'+height);
   const framesBefore=Number(await view.getAttribute('data-render-frames'));
   await page.waitForTimeout(1500);
   const framesAfter=Number(await view.getAttribute('data-render-frames'));
   assert.ok(framesAfter-framesBefore<=2,'Paused scene continuously renders: '+(framesAfter-framesBefore));
   await page.locator('#sky-toggle').click();
   assert.equal(await view.getAttribute('data-sky-explorer'),'on');
   assert.equal(await page.locator('#sky-constellation option').count(),13);
   assert.ok(Number(await view.getAttribute('data-catalog-stars'))>0);
   await page.locator('#sky-lines').uncheck();await page.locator('#sky-lines').check();
   const skyTime=await view.getAttribute('data-sky-time');
   await view.locator('canvas').press('ArrowRight');
   assert.equal(await view.getAttribute('data-sky-yaw'),'5.00');
   assert.equal(await view.getAttribute('data-sky-time'),skyTime);
   await page.locator('#sky-north').click();
   assert.equal(await view.getAttribute('data-sky-yaw'),'0.00');
   await page.locator('#sky-toggle').click();
   assert.equal(await view.getAttribute('data-sky-explorer'),'off');
   await page.locator('#clock-auto').click();
   assert.equal(await page.locator('#clock-auto').getAttribute('aria-pressed'),'true');
   await page.locator('#camera-view').selectOption('pond');
   assert.ok(Number((await page.locator('#journal-count').innerText()).split('/')[0].trim())>=1);
   const savedJournal=await page.evaluate(()=>JSON.parse(localStorage.getItem('portfolio-3d-journal-v1')||'[]'));assert.ok(savedJournal.some(x=>x.id==='pond'));assert.equal(Number((await page.locator('#journal-count').innerText()).split('/')[0].trim()),savedJournal.length);
   await page.locator('#reset').click();
   assert.equal(await page.locator('#camera-view').inputValue(),'garden');
   if(hasAssets){
    await page.waitForFunction(()=>/^\d+\/4$/.test(document.querySelector('#viewport')?.dataset.models||''),{},{timeout:120000});
    const status=await view.getAttribute('data-models');
    console.log(width+'x'+height+' model types loaded '+status);
    assert.equal(Number(status.split('/')[0]),4,'Expected all four imported model types');
   }
   const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
   assert.ok(horizontal<=2,'Horizontal overflow '+horizontal);
   for(const season of ['spring','summer','rain','autumn','winter']){await page.locator('#garden-season').selectOption(season);assert.equal(await view.getAttribute('data-season'),season);}
   await page.locator('#garden-season').selectOption('auto');
   await page.locator('#clock-date').fill('2026-12-25');await page.locator('#clock-time').fill('12:00');await page.locator('#clock-preview').click();
   phase='visual captures';await page.waitForFunction(()=>/^\d+\/3$/.test(document.querySelector('#viewport')?.dataset.realismTrees||''),{},{timeout:120000});console.log('Detailed vegetation types loaded '+await view.getAttribute('data-realism-trees'));await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.pondSurface==='enhanced',{},{timeout:120000});assert.equal(await view.getAttribute('data-water-distortion-tuned'),'true');await capture('day-garden');await page.locator('#camera-view').selectOption('walk');await capture('eye-level-garden');await page.locator('#camera-view').selectOption('waterfall');await capture('waterfall-closeup');await page.locator('#camera-view').selectOption('pond');await capture('koi-pond-closeup');await page.locator('#reset').click();
   await page.locator('#camera-view').selectOption('bridge');await capture('timber-bridge');await page.locator('#camera-view').selectOption('maple');await capture('maple');await page.locator('#camera-view').selectOption('ginkgo');await capture('ginkgo');await page.locator('#camera-view').selectOption('path');await capture('flower-path');await page.locator('#reset').click();
   await page.locator('#event-kind').selectOption('solar');await page.locator('#event-preview').click();assert.equal(await view.getAttribute('data-event'),'solar');await page.locator('#motion').click();assert.equal(await page.locator('#motion').innerText(),'Play');assert.equal(await view.getAttribute('data-event'),'solar','Pause must preserve the active preview');await page.locator('#event-sky-focus').click();assert.equal(await view.getAttribute('data-sky-explorer'),'on');await capture('solar-halo');assert.equal(await view.getAttribute('data-event'),'solar','Screenshot must capture the requested event, not an expired preview');await page.locator('#event-stop').click();assert.notEqual(await view.getAttribute('data-event'),'solar');await page.locator('#sky-toggle').click();
   await page.locator('#clock-time').fill('00:00');await page.locator('#clock-preview').click();
   await capture('night-garden');
   await page.locator('#event-kind').selectOption('lunar');await page.locator('#event-preview').click();assert.equal(await view.getAttribute('data-event'),'lunar');await page.locator('#motion').click();assert.equal(await page.locator('#motion').innerText(),'Play');assert.equal(await view.getAttribute('data-event'),'lunar','Pause must preserve the active preview');await page.locator('#event-sky-focus').click();assert.equal(await view.getAttribute('data-sky-explorer'),'on');await capture('lunar-eclipse');assert.equal(await view.getAttribute('data-event'),'lunar','Screenshot must capture the requested event, not an expired preview');await page.locator('#event-stop').click();assert.notEqual(await view.getAttribute('data-event'),'lunar');await page.locator('#sky-toggle').click();
   await page.locator('#clock-time').fill('12:00');await page.locator('#clock-preview').click();
   await page.locator('#event-kind').selectOption('lotus');await page.locator('#event-preview').click();assert.equal(await view.getAttribute('data-event'),'lotus');await page.locator('#event-stop').click();assert.equal(await view.getAttribute('data-event'),'idle');
   await page.locator('#event-kind').selectOption('finaleday');await page.locator('#finale-minute').selectOption('20');await page.locator('#event-preview').click();assert.ok((await page.locator('#finale-chapter').innerText()).includes('20-minute finale'));await page.locator('#event-stop').click();assert.equal(await page.locator('#finale-detail').isVisible(),false);
   phase='dragon controls';await page.locator('#dragon-preview').click();
   assert.equal(await view.getAttribute('data-dragon'),'Kohaku');
   assert.equal(await view.getAttribute('data-dragon-stage'),'Swimming to waterfall');
   assert.equal(await page.locator('#motion').innerText(),'Pause','An explicit dragon preview must start playback');
   await view.scrollIntoViewIfNeeded();const initialPreviewTime=Number(await view.getAttribute('data-animation-time'));
   await page.waitForFunction(t=>Number(document.querySelector('#viewport')?.dataset.animationTime)>t+.2,initialPreviewTime,{timeout:120000});
   await page.locator('#motion').click();assert.ok((await page.locator('#dragon-note').innerText()).includes('Paused'));
   await page.locator('#dragon-preview').click();
   assert.equal(await view.getAttribute('data-dragon'),'idle');
   assert.equal(await view.getAttribute('data-dragon-stage'),'idle');
   assert.equal(await page.locator('#dragon-variant option').count(),9);assert.ok(await page.locator('#rare-dragon').isChecked());
   for(const [index,name] of ['Kohaku','Sanke','Showa','Asagi','Butterfly Koi','Platinum','Yamabuki Ogon','Shusui'].entries()){await page.locator('#dragon-variant').selectOption(String(index));await page.locator('#dragon-preview').click();assert.equal(await view.getAttribute('data-dragon'),name);assert.ok(await page.locator('#dragon-variant').isDisabled());await page.locator('#dragon-preview').click();assert.equal(await view.getAttribute('data-dragon'),'idle');}await page.locator('#dragon-variant').selectOption('auto');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('portfolio-3d-journal-v1')||'[]').some(x=>x.id.startsWith('dragon:'))),false);
   phase='manual dragon play and pause';await page.locator('#dragon-preview').click();await view.scrollIntoViewIfNeeded();const clock=await page.locator('#event-clock').innerText();const start=Number(await view.getAttribute('data-animation-time'));
   assert.equal(await page.locator('#motion').innerText(),'Pause');
   await page.waitForFunction(t=>Number(document.querySelector('#viewport')?.dataset.animationTime)>t+.2,start,{timeout:120000});
   await page.locator('#motion').click();await view.scrollIntoViewIfNeeded();assert.equal(await page.locator('#motion').innerText(),'Play');const frozen=Number(await view.getAttribute('data-animation-time'));await page.waitForTimeout(1000);assert.equal(Number(await view.getAttribute('data-animation-time')),frozen);assert.equal(await page.locator('#event-clock').innerText(),clock);
   await page.locator('#motion').click();await view.scrollIntoViewIfNeeded();await page.waitForFunction(t=>Number(document.querySelector('#viewport')?.dataset.animationTime)>t+.2,frozen,{timeout:120000});
   assert.equal(await page.locator('#event-clock').innerText(),clock);await page.locator('#motion').click();await page.locator('#dragon-preview').click();
   phase='quality switches';await page.locator('#quality').selectOption('Low');
   assert.equal(await view.getAttribute('data-models'),'fallback');
   await page.locator('#quality').selectOption('Medium');
   if(hasAssets){await page.waitForFunction(()=>/^\d+\/4$/.test(document.querySelector('#viewport')?.dataset.models||''),{},{timeout:120000});const restored=await view.getAttribute('data-models');console.log('Medium restored model types: '+restored);assert.equal(restored,'4/4');}
   await view.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('#viewport')?.dataset.inView==='true');
   await page.locator('#quality').selectOption('High');
   await view.scrollIntoViewIfNeeded();
   if(hasAssets){await page.waitForFunction(()=>/^\d+\/4$/.test(document.querySelector('#viewport')?.dataset.models||''),{},{timeout:120000});assert.equal(await view.getAttribute('data-models'),'4/4');}
   phase='high quality capture';await capture('high-quality');
   phase='return to focus';await host.getByRole('button',{name:'← Focus Mode',exact:true}).click();await host.locator('iframe.garden3d-frame').waitFor({state:'detached'});assert.equal(await host.locator('html').getAttribute('data-focus'),'on');assert.equal(await host.locator('#about h1').isVisible(),true);assert.equal(new URL(host.url()).pathname,'/');assert.equal(await host.getByRole('button',{name:'Explore 3D Garden ↗',exact:true}).evaluate(el=>document.activeElement===el),true);assert.deepEqual(errors,[]);
   console.log('PASS integrated Focus / 3D Explore Chromium '+width+'x'+height);
  }catch(error){
   failure={phase,message:String(error?.message||error),stack:String(error?.stack||'')};console.error('3D review failure',JSON.stringify(failure));
   try{await host.screenshot({path:resolve(reviewDir,width+'x'+height+'-failure.png'),timeout:15000});}catch{}
   throw error;
  }finally{await writeFile(resolve(reviewDir,width+'x'+height+'-render-stats.json'),JSON.stringify({captures,errors,browserErrors,failure},null,2));await context.close()}
  /* finished review context */
 }
}finally{await browser?.close();server.kill()}
