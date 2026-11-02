import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile,stat} from 'node:fs/promises';
import {createPreviewServer} from './serve.mjs';
const require=createRequire(import.meta.url),playwright=require(process.env.MUNMUN_PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.MUNMUN_BROWSER||'chromium',output='output/playwright/home-3d-comb';
await mkdir(output,{recursive:true});
const server=createPreviewServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=await playwright[engine].launch(engine==='chromium'?{channel:'msedge',headless:true}:{headless:true});
const failures=[],pageErrors=[],timings=[];let passed=0;
async function check(name,action){try{await action();passed++;console.log('PASS '+name);}catch(error){failures.push({name,message:error.message});console.error('FAIL '+name+': '+error.message);}}
async function context(options={}){
 const ctx=await browser.newContext(options);
 await ctx.route(/https:\/\/(?:www\.)?(?:instagram\.com|tiktok\.com)\//,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Social preview fixture</title>'}));
 ctx.on('page',page=>page.on('pageerror',error=>pageErrors.push(error.message)));
 await ctx.addInitScript(()=>{
   window.__combDrawCalls=0;window.__combFrameTimes=[];
   const proto=window.WebGL2RenderingContext?.prototype;
   if(proto){const original=proto.drawElements;proto.drawElements=function(...args){window.__combDrawCalls++;return original.apply(this,args);};}
   const original=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=callback=>original(time=>{const draws=window.__combDrawCalls,start=performance.now();callback(time);if(window.__combDrawCalls>draws)window.__combFrameTimes.push(performance.now()-start);});
 });
 return ctx;
}
async function settled(page){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));}
async function ready(page){await page.waitForSelector('#inside-munmun[data-comb-state="ready"]');await page.evaluate(()=>document.fonts.ready);await settled(page);}
async function position(page,p){
 await page.evaluate(p=>{const section=document.getElementById('inside-munmun'),rect=section.getBoundingClientRect(),wrapper=section.querySelector('[data-comb-presentation]'),header=document.querySelector('.site-header').getBoundingClientRect().height;window.scrollTo({top:scrollY+rect.top-header+(rect.height-wrapper.getBoundingClientRect().height)*p,behavior:'instant'});},p);
 await settled(page);
}
const progress=page=>page.locator('#inside-munmun').getAttribute('data-comb-progress').then(Number);
async function manual(page,value){await page.locator('[data-comb-assembly]').evaluate((el,value)=>{el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));},value);await settled(page);}
try{
 const ctx=await context({viewport:{width:1440,height:900}}),page=await ctx.newPage(),requests=[];
 page.on('request',request=>{if(/\/assets\/(?:vendor\/three\/|models\/comb\/)/.test(request.url()))requests.push(request.url());});
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(100);
 await check('3D vendor and model requests stay lazy above the section',async()=>assert.equal(requests.length,0));
 await page.locator('#inside-munmun').scrollIntoViewIfNeeded();await ready(page);
 for(const fragment of ['', '/#inside-munmun'])await check('restored mid-assembly scroll survives reload '+(fragment?'with fragment':'without fragment'),async()=>{
   const ctx=await context({viewport:{width:1440,height:1800}}),page=await ctx.newPage();
   try{
    await page.goto(base+(fragment||'/'),{waitUntil:'domcontentloaded'});
    await page.locator('#inside-munmun').scrollIntoViewIfNeeded();await ready(page);await position(page,.75);
    assert.ok(Math.abs(await progress(page)-.75)<.02);
    await page.reload({waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(800);await settled(page);
    assert.equal(await page.locator('#inside-munmun').getAttribute('data-comb-state'),'ready');
    assert.ok(Math.abs(await progress(page)-.75)<.02,'Restored assembly progress: '+await progress(page));
   }finally{await ctx.close();}
 });
 await check('menu navigation stays below the header while the model loads',async()=>{
   for(const motion of ['reduce','no-preference']){
    const ctx=await context({viewport:{width:390,height:844},reducedMotion:motion}),page=await ctx.newPage();
    let release;const delayed=new Promise(resolve=>release=resolve);
    try{
     await page.route('**/assets/models/comb/*.glb',async route=>{await delayed;await route.continue();});
     await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.locator('#language-controls').waitFor({state:'visible'});await page.evaluate(()=>document.fonts.ready);
     await page.locator('#menu-toggle').click();await page.locator('#primary-navigation a[href="/#why-munmun"]').click();await page.waitForTimeout(350);release();await ready(page);await page.waitForTimeout(700);
     const rect=await page.locator('#why-munmun').evaluate(el=>({top:el.getBoundingClientRect().top,header:document.querySelector('.site-header').getBoundingClientRect().height}));
     assert.ok(rect.top>=rect.header-1 && rect.top<844,'Menu anchor shifted during '+motion+': '+JSON.stringify(rect));
    }finally{release();await ctx.close();}
   }
 });
 await check('absolute scroll assembles and reverses without drift',async()=>{
   for(const p of [0,.5,1,.5,0]){await position(page,p);assert.ok(Math.abs(await progress(page)-p)<.02);}
 });
 await check('wheel over the canvas scrolls the page and reverses assembly',async()=>{
   await position(page,.35);const before=await page.evaluate(()=>scrollY),box=await page.locator('canvas.comb-canvas').boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,200);await page.waitForTimeout(100);await settled(page);
   assert.ok(await page.evaluate(()=>scrollY)>before);assert.ok(await progress(page)>.35);
   await page.mouse.wheel(0,-200);await page.waitForTimeout(100);await settled(page);assert.ok(Math.abs(await progress(page)-.35)<.03);
 });
 await check('mouse drag, 360-degree buttons and reset leave assembly unchanged',async()=>{
   await position(page,.5);await manual(page,100);
   const original=await page.locator('canvas.comb-canvas').screenshot();
   const box=await page.locator('canvas.comb-canvas').boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+90,box.y+box.height/2+15,{steps:8});await page.mouse.up();await settled(page);
   assert.notDeepEqual(await page.locator('canvas.comb-canvas').screenshot(),original);assert.equal(await progress(page),1);
   await page.locator('[data-comb-action="reset"]').click();for(let i=0;i<24;i++)await page.locator('[data-comb-action="right"]').click();
   await page.locator('[data-comb-action="reset"]').click();await settled(page);assert.equal(await progress(page),1);
   await page.screenshot({path:output+'/assembled-desktop.png'});
   for(let i=0;i<12;i++)await page.locator('[data-comb-action="right"]').click();await settled(page);await page.screenshot({path:output+'/rear-desktop.png'});
   await page.locator('[data-comb-action="reset"]').click();await manual(page,50);await page.screenshot({path:output+'/half-assembled-desktop.png'});await manual(page,0);await page.screenshot({path:output+'/exploded-desktop.png'});
 });
 await check('native range keyboard input and language switching preserve the existing viewer',async()=>{
   const range=page.locator('[data-comb-assembly]');await range.focus();await range.press('End');await settled(page);assert.equal(await progress(page),1);await range.press('ArrowLeft');await settled(page);assert.equal(await progress(page),.99);
   await manual(page,37);const before=requests.filter(url=>url.endsWith('.glb')).length,canvas=await page.locator('canvas.comb-canvas').getAttribute('class');
   await page.locator('[data-language="th"]').click();await page.evaluate(()=>document.fonts.ready);await settled(page);
   assert.equal(await progress(page),.37);assert.equal(await page.locator('canvas.comb-canvas').getAttribute('class'),canvas);assert.equal(requests.filter(url=>url.endsWith('.glb')).length,before);
   await page.locator('[data-language="en"]').click();await settled(page);
 });
 await check('live reduced motion retains manual assembly and disables scroll-driven motion',async()=>{
   await page.emulateMedia({reducedMotion:'reduce'});await settled(page);assert.equal(await progress(page),1);assert.equal(await page.locator('#inside-munmun').evaluate(el=>el.classList.contains('is-comb-enhanced')),false);
   await manual(page,20);await page.mouse.wheel(0,120);await page.waitForTimeout(100);assert.equal(await progress(page),.2);
   await page.emulateMedia({reducedMotion:'no-preference'});await settled(page);await position(page,.5);assert.ok(Math.abs(await progress(page)-.5)<.02);
 });
 await check('renderer stops while idle and offscreen then resumes',async()=>{
   await settled(page);await page.waitForTimeout(100);const idle=await page.evaluate(()=>window.__combDrawCalls);assert.ok(idle>0);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.__combDrawCalls),idle);
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await settled(page);const offscreen=await page.evaluate(()=>window.__combDrawCalls);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.__combDrawCalls),offscreen);
   await position(page,.5);assert.ok(await page.evaluate(()=>window.__combDrawCalls)>offscreen);
 });
 timings.push(...await page.evaluate(()=>window.__combFrameTimes));await ctx.close();

 await check('320–1440px English/Thai layouts and effective 200% zoom remain usable',async()=>{
   const ctx=await context(),page=await ctx.newPage();
   try{
    for(const [width,height] of [[320,900],[390,844],[768,1024],[1440,900],[720,450]]){
     await page.setViewportSize({width,height});await page.goto(base+'/#inside-munmun',{waitUntil:'domcontentloaded'});await ready(page);
     for(const language of ['en','th']){
      await page.locator('[data-language="'+language+'"]').click();await page.evaluate(()=>document.fonts.ready);await settled(page);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      for(const button of await page.locator('[data-comb-controls] button').all()){const box=await button.boundingBox();assert.ok(box.width>=44&&box.height>=44);}
      if(width===390)assert.equal(await page.locator('#inside-munmun').evaluate(el=>el.classList.contains('is-comb-enhanced')),true);
      await page.locator('#inside-munmun').evaluate(el=>window.scrollTo({top:scrollY+el.getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().height,behavior:'instant'}));await settled(page);
      await page.screenshot({path:output+'/layout-'+width+'x'+height+'-'+language+'.png'});
     }
    }
   }finally{await ctx.close();}
 });

 if(engine==='chromium')await check('native touch preserves vertical scrolling and rotates horizontally',async()=>{
   const ctx=await context({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),page=await ctx.newPage();
   try{
    await page.goto(base+'/#inside-munmun',{waitUntil:'domcontentloaded'});await ready(page);await position(page,.35);
    const client=await ctx.newCDPSession(page);
    async function swipe(dx,dy){
      const box=await page.locator('canvas.comb-canvas').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let i=1;i<=8;i++){await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y:y+dy*i/8}]});await page.waitForTimeout(20);}
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(200);await settled(page);
    }
    let before=await page.evaluate(()=>scrollY);await swipe(0,-100);assert.ok(await page.evaluate(()=>scrollY)>before+20);
    await position(page,.4);before=await page.evaluate(()=>scrollY);const original=await page.locator('canvas.comb-canvas').screenshot();await swipe(100,0);assert.ok(Math.abs(await page.evaluate(()=>scrollY)-before)<3);assert.notDeepEqual(await page.locator('canvas.comb-canvas').screenshot(),original);
   }finally{await ctx.close();}
 });

 for(const resource of ['manifest','model','vendor'])await check(resource+' load failure keeps fallback and supports retry',async()=>{
   const ctx=await context(),page=await ctx.newPage(),pattern=resource==='manifest'?'**/assets/models/comb/assembly.json':resource==='model'?'**/assets/models/comb/*.glb':'**/assets/vendor/three/**';
   try{
    await page.route(pattern,route=>route.abort());await page.goto(base+'/#inside-munmun',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#inside-munmun[data-comb-state="error"]');assert.equal(await page.locator('[data-comb-fallback]').isVisible(),true);
    await page.unroute(pattern);await page.locator('[data-comb-action="retry"]').click();await ready(page);
   }finally{await ctx.close();}
 });
 await check('context loss returns to the image and retry constructs a new viewer',async()=>{
   const ctx=await context(),page=await ctx.newPage();
   try{
    await page.goto(base+'/#inside-munmun',{waitUntil:'domcontentloaded'});await ready(page);
    await page.locator('canvas.comb-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await page.waitForSelector('#inside-munmun[data-comb-state="error"]');assert.equal(await page.locator('[data-comb-fallback]').isVisible(),true);
    await page.locator('[data-comb-action="retry"]').click();await ready(page);
   }finally{await ctx.close();}
 });
 await check('no-JavaScript fallback remains an ordinary readable section',async()=>{
   const ctx=await context({javaScriptEnabled:false}),page=await ctx.newPage();
   try{await page.goto(base+'/#inside-munmun',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('[data-comb-fallback]').isVisible(),true);assert.equal(await page.locator('canvas.comb-canvas').count(),0);assert.equal(await page.locator('[data-comb-controls]').isVisible(),false);}
   finally{await ctx.close();}
 });
 await check('there are no uncaught page errors',async()=>assert.deepEqual(pageErrors,[]));
}finally{await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
const median=timings.length?[...timings].sort((a,b)=>a-b)[Math.floor(timings.length/2)]:null;
const results={engine,passed,failures,modelBytes:(await stat('assets/models/comb/munmun-comb-v1.glb')).size,triangles:97236,renderCallbacks:timings.length,medianRenderCallbackMs:median,nativeMobileVerified:false};
await writeFile(output+'/results.json',JSON.stringify(results,null,2)+'\n');
console.log('Comb browser checks: '+passed+' passed, '+failures.length+' failed.');
if(failures.length)process.exitCode=1;
