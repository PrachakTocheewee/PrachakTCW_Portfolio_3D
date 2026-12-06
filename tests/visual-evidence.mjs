import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const out='review-evidence';await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
const browser=await chromium.launch();
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:4173')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 for(const [w,h] of [[390,844],[1920,1080]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},timezoneId:'Asia/Bangkok',reducedMotion:'no-preference'});
 await ctx.addInitScript(()=>{localStorage.setItem('garden-motion','on');localStorage.setItem('garden-performance-v1','balanced');localStorage.setItem('portfolio-theme-choice-v2','light');localStorage.setItem('portfolio-experience-v2','explore')});
 const p=await ctx.newPage();await p.goto('http://127.0.0.1:4173');await p.locator('#projects').scrollIntoViewIfNeeded();await p.locator('#projects .featured').screenshot({path:out+'/research-'+w+'.png'});
 for(const theme of ['light','dark']){
 if(theme==='dark')await p.getByRole('switch',{name:'Night mode'}).click();
 for(const s of ['spring','summer','rain','autumn','winter']){
 await p.locator('#season-controls select').selectOption(s);await p.waitForFunction(s=>document.documentElement.dataset.season===s,s);
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(1100);await p.screenshot({path:out+'/'+theme+'-'+s+'-'+w+'-sky.png'});
 await p.locator('#koi-garden').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.locator('#koi-garden').screenshot({path:out+'/'+theme+'-'+s+'-'+w+'-pond.png'});if(s==='spring'){await p.locator('#discovery-meadow').screenshot({path:out+'/'+theme+'-'+w+'-meadow.png'});const pond=p.locator('#koi-garden');const feed=pond.getByRole('button',{name:'Feed koi',exact:true});if(theme==='light'){await feed.click();await feed.click();await feed.click()}await pond.getByRole('button',{name:'Dragon Gate ✧',exact:true}).click();await p.waitForTimeout(5000);await pond.screenshot({path:out+'/'+theme+'-'+w+'-dragon.png'});await pond.locator('[data-dragon-gate]').waitFor({state:'detached',timeout:12000});const choice=pond.getByRole('combobox',{name:'Choose koi dragon'});for(const id of ['kohaku','sanke','shiro','asagi','butterfly','platinum']){await choice.selectOption(id);await pond.getByRole('button',{name:'Dragon Gate ✧',exact:true}).click();await pond.locator('[data-dragon-variant="'+id+'"]').waitFor({state:'attached'});await p.waitForTimeout(5000);await pond.screenshot({path:out+'/'+theme+'-'+w+'-dragon-'+id+'.png'});await pond.locator('[data-dragon-gate]').waitFor({state:'detached',timeout:12000})}await choice.selectOption('dragon')}
 }}
 await ctx.close();
 }
 const p=await browser.newPage({viewport:{width:1440,height:900}});const statuses=[];
 for(const [name,url] of [['find-your-hat','https://r35cpz.csb.app/'],['jammming','https://jammming-prachak-2026.surge.sh/'],['infinity-health','https://infinity-health.vercel.app/']]){
 try{const response=await p.goto(url,{waitUntil:'domcontentloaded',timeout:20000});await p.waitForTimeout(1400);statuses.push({name,url,finalUrl:p.url(),status:response?.status(),title:await p.title()});if(response?.ok())await p.screenshot({path:out+'/'+name+'-live.png'});}catch(e){statuses.push({name,url,error:String(e)})}
 }
 await writeFile(out+'/external-status.json',JSON.stringify(statuses,null,2));console.log(JSON.stringify(statuses,null,2));
}finally{await browser.close();server.kill()}
