import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {webkit,devices} from 'playwright';

const origin='http://127.0.0.1:4179';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4179','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let attempt=0;attempt<50;attempt++){
  try{if((await fetch(origin)).ok){ready=true;break;}}catch{}
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 assert.ok(ready,'The preview server did not start');
 browser=await webkit.launch();
 const context=await browser.newContext(devices['iPhone 13']);
 const page=await context.newPage();
 // Isolate the mobile dialog and focus behavior from WebGL availability.
 await page.route('**/3d-lab/**',route=>route.fulfill({
  contentType:'text/html',
  body:'<!doctype html><title>Garden frame</title><button>Garden control</button>'
 }));
 await page.goto(origin);
 const entry=page.getByRole('button',{name:'Explore 3D Garden ↗',exact:true});
 const dialog=page.getByRole('dialog',{name:'Enchanted Garden 3D'});
 for(const [width,height] of [[390,844],[844,390]]){
  await page.setViewportSize({width,height});
  await entry.evaluate(button=>{button.blur();button.click();});
  await dialog.waitFor({state:'visible'});
  const box=await dialog.boundingBox();
  assert.ok(box&&box.width<=width+1&&box.height<=height+1,JSON.stringify(box));
  await dialog.frameLocator('iframe').getByRole('button',{name:'Garden control'}).tap();
  await dialog.getByRole('button',{name:'← Focus Mode'}).tap();
  await dialog.waitFor({state:'detached'});
  assert.equal(await page.locator('html').getAttribute('data-focus'),'on');
  assert.equal(await entry.evaluate(button=>document.activeElement===button),true,
   'Closing Explore must restore focus to the opener even if activation did not focus it');
  console.log('PASS mobile WebKit Explore '+width+'x'+height);
 }
}finally{
 await browser?.close();
 server.kill();
}
