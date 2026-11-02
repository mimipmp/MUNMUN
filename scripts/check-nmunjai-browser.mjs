import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { createPreviewServer } from './serve.mjs';
import { wardrobe, categories } from '../assets/js/nmunjai/catalog.js';
import { createDefaultOutfit, getOutfitLayers } from '../assets/js/nmunjai/outfit.js';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.MUNJAI_PLAYWRIGHT_MODULE || 'playwright');
const output='output/playwright/nmunjai/2026-11-02';
await mkdir(output,{recursive:true});
const server=createPreviewServer(); await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
let browser; let checks=0;
const pass=name=>{checks++;console.log('PASS',name);};
try {
 browser=await chromium.launch({channel:'msedge',headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1100},acceptDownloads:true});
 const page=await context.newPage();const errors=[];const missing=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
 const ready=async(p=page)=>{await p.locator('#customize-munjai').waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#mascot-stage').getAttribute('aria-busy')==='false');};
 const open=async(p=page)=>{await p.goto(base+'/nmunjai/');await ready(p);await p.locator('#customize-munjai').click();};
 const pick=async(category,kind,id,p=page)=>{
  if(await p.locator(`[data-category-trigger="${category}"]`).getAttribute('aria-pressed')!=='true')await p.locator(`[data-category-trigger="${category}"]`).click();
  await p.locator(`label[for="wardrobe-${category}-${kind}-${id}"]`).click();await ready(p);
 };
 const values=async(p=page)=>p.locator('#dress-up-form input:checked').evaluateAll(xs=>Object.fromEntries(xs.map(x=>[x.name,x.value])));
 await page.goto(base+'/nmunjai/');await ready();
 assert.equal(await page.locator('#munjai-editor').isVisible(),false);
 assert.equal(await page.locator('#customize-munjai').innerText(),'custom your own n’munjai\n↗');
 assert.match(await page.locator('#dress-up-fallback img').getAttribute('src'),/default-look.png$/);
 await page.screenshot({path:output+'/intro-desktop.png',fullPage:true});
 await page.locator('#customize-munjai').click();
 assert.equal(await page.locator('#munjai-editor-title').evaluate(x=>x===document.activeElement),true);
 assert.equal(await page.locator('#mascot-stage img').count(),5);
 pass('default story precedes explicit customization and focus enters editor');
 assert.ok(await page.locator('[data-element-thumbnail]').evaluateAll(xs=>xs.every(x=>x.querySelectorAll('image').length===1&&!/base\.png/.test(x.innerHTML))));
 assert.ok(await page.locator('[data-category-panel="hair"] fieldset').evaluateAll(xs=>xs[0].textContent.includes('Choose a style')&&xs[1].textContent.includes('Choose a color')));
 pass('cards contain isolated elements and style precedes color');
 const outfitPixels=await page.evaluate(async()=>{
  const {wardrobe}=await import('/assets/js/nmunjai/catalog.js');
  const {createDefaultOutfit,getOutfitLayers}=await import('/assets/js/nmunjai/outfit.js');
  const results=[];
  for(const style of wardrobe.shirt)for(const variant of style.variants){
   const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=2048;const ctx=canvas.getContext('2d');
   const look={...createDefaultOutfit(),shirt:{style:style.id,color:variant.color}};
   for(const layer of getOutfitLayers(look)){const img=new Image();img.src='/'+layer.src;await img.decode();ctx.drawImage(img,0,0,2048,2048);}
   const pixel=(x,y)=>[...ctx.getImageData(x,y,1,1).data];
   results.push({name:style.id+' '+variant.color,leftOldArm:pixel(759,1320)[3],rightOldArm:pixel(1342,1320)[3],leftHand:pixel(810,1250),rightHand:pixel(1266,1250),bottom:pixel(1050,1360)});
  }
  return results;
 });
 for(const look of outfitPixels){
  assert.equal(look.leftOldArm,0,look.name+' must not retain the temporary left arm');
  assert.equal(look.rightOldArm,0,look.name+' must not retain the temporary right arm');
  assert.deepEqual(look.leftHand,[243,208,188,255],look.name+' supplied left hand');
  assert.deepEqual(look.rightHand,[243,208,188,255],look.name+' supplied right hand');
  assert.equal(look.bottom[3],255,look.name+' remains a complete outfit');
 }
 pass('all four revised outfits keep supplied hands, remove old arms, and retain complete bottoms');
 for(const style of wardrobe.hair) {
  await pick('hair','style',style.id);
  for(const v of style.variants){await pick('hair','color',v.color);assert.ok((await page.locator('#mascot-stage img[data-layer="hair-front"]').getAttribute('src')).endsWith(`${style.id}-${v.color}.png`));}
 }
 assert.equal((await values())['shirt-style'],'original-dress');pass('all 20 supplied hair variants load without changing the outfit');
 for(const category of ['shirt','shoes','accessory'])for(const style of wardrobe[category]) {
  await pick(category,'style',style.id);
  for(const variant of style.variants){await pick(category,'color',variant.color);assert.equal((await values())[category+'-color'],variant.color);}
 }
 await pick('shirt','style','original-dress');await pick('shirt','color','purple');await pick('shirt','style','daisy-outfit');assert.equal((await values())['shirt-color'],'pink');
 await pick('shirt','color','blue');await pick('shoes','color','brown');assert.equal((await values())['shirt-color'],'blue');
 await pick('hair','style','long-hair');assert.equal((await values())['hair-color'],'red');assert.equal((await values())['shoes-color'],'brown');
 await pick('accessory','style','bow');assert.equal((await values())['accessory-color'],'pink');await pick('accessory','style','none');
 assert.equal(await page.locator('[data-colors-fieldset="accessory"]').isVisible(),false);assert.equal(await page.locator('#mascot-stage img[data-layer="accessory"]').count(),0);
 pass('style keeps color and other categories; None removes accessory and color controls');
 const before=await values();await page.locator('[data-language="th"]').click();assert.deepEqual(await values(),before);assert.match(await page.title(),/น้องมั่นใจ/);await page.locator('[data-language="en"]').click();
 await page.locator('#reset-outfit').click();await ready();
 await page.locator('[data-category-trigger="hair"]').click();await page.locator('#wardrobe-hair-style-bob').focus();await page.keyboard.press('ArrowRight');await ready();assert.equal((await values())['hair-style'],'braids');assert.equal(await page.locator('#wardrobe-hair-style-braids').evaluate(x=>x===document.activeElement),true);
 // Dispatch the same event used by the shared language module without shifting radio focus.
 await page.evaluate(async()=>{const {applyLanguage}=await import('/assets/js/language.js');applyLanguage('th',document,{titleKey:'munjai.meta.title',descriptionKey:'munjai.meta.description'});document.dispatchEvent(new CustomEvent('munmun:languagechange'));});
 assert.equal(await page.locator('#wardrobe-hair-style-braids').evaluate(x=>x===document.activeElement),true);
 pass('language and keyboard selection preserve state and focused inputs');
 await page.locator('[data-language="en"]').click();
 await page.screenshot({path:output+'/editor-desktop.png',fullPage:true});
 // A fresh context keeps held assets uncached. Hold a non-thumbnail color.
 const race=await browser.newContext();const rp=await race.newPage();let release;const gate=new Promise(r=>{release=r;});
 await rp.route('**/braids-red.png',async route=>{await gate;await route.continue();});
 await open(rp);await pick('hair','style','braids',rp);
 await rp.locator('label[for="wardrobe-hair-color-red"]').click();assert.equal(await rp.locator('#mascot-stage').getAttribute('aria-busy'),'true');assert.equal(await rp.locator('#download-munjai').isDisabled(),true);
 await rp.locator('label[for="wardrobe-hair-color-black"]').click();await ready(rp);release();await rp.waitForTimeout(200);
 assert.equal((await values(rp))['hair-color'],'black');assert.match(await rp.locator('#mascot-stage img[data-layer="hair-front"]').getAttribute('src'),/braids-black/);
 await race.close();pass('reselecting committed color cancels an older pending image');
 const resetContext=await browser.newContext();const resetPage=await resetContext.newPage();let releaseReset;const resetGate=new Promise(r=>{releaseReset=r;});
 await resetPage.route('**/bob-red.png',async route=>{await resetGate;await route.continue();});await open(resetPage);
 await resetPage.locator('label[for="wardrobe-hair-color-red"]').click();await resetPage.locator('#reset-outfit').click();await ready(resetPage);releaseReset();await resetPage.waitForTimeout(200);
 assert.equal((await values(resetPage))['hair-color'],'black');await resetContext.close();pass('Reset cancels pending choices and restores the approved default');
 const failed=await browser.newContext();const fp=await failed.newPage();await fp.route('**/body-support.svg',route=>route.abort());await fp.goto(base+'/nmunjai/');await fp.waitForFunction(()=>document.querySelector('#outfit-status').textContent.includes('could not load'));
 assert.equal(await fp.locator('#customize-munjai').isVisible(),false);assert.equal(await fp.locator('#dress-up-fallback img').isVisible(),true);
 await fp.unroute('**/body-support.svg');await open(fp);await fp.route('**/bob-red.png',route=>route.abort());await fp.locator('label[for="wardrobe-hair-color-red"]').click();await fp.waitForFunction(()=>document.querySelector('#outfit-status').textContent.includes('could not load'));assert.equal((await values(fp))['hair-color'],'black');await failed.close();
 pass('failed initial and subsequent loads retain default or committed complete character');

 await page.locator('#reset-outfit').click();await ready();
 const defaultPixels=await page.evaluate(async()=>{
  const {renderOutfitBlob}=await import('/assets/js/nmunjai/export.js');const {createDefaultOutfit}=await import('/assets/js/nmunjai/outfit.js');
  const generated=await createImageBitmap(await renderOutfitBlob(createDefaultOutfit(),'png',document));
  const original=await createImageBitmap(await (await fetch('/assets/images/nmunjai/default-look.png')).blob());
  const pixels=image=>{const c=document.createElement('canvas');c.width=1588;c.height=1552;const x=c.getContext('2d');x.drawImage(image,0,0);return x.getImageData(0,0,c.width,c.height).data;};
  const a=pixels(generated),b=pixels(original);return a.every((v,i)=>v===b[i]);
 });
 assert.ok(defaultPixels);pass('intro artwork and editable default export are pixel-identical');
 await pick('hair','style','double-buns');await pick('hair','color','brown');await pick('shirt','style','daisy-outfit');await pick('shirt','color','blue');await pick('shoes','color','brown');await pick('accessory','style','teddy');
 await page.locator('#download-munjai').click();assert.equal(await page.locator('#munjai-export-title').evaluate(x=>x===document.activeElement),true);
 const downloads=[];page.on('download',d=>downloads.push(d));
 for(const format of ['png','jpg']) {
  await page.locator('input[name="export-format"][value="'+format+'"]').check();
  const event=page.waitForEvent('download');await page.locator('#export-munjai').click();const download=await event;
  assert.equal(download.suggestedFilename(),'my-nmunjai.'+format);await download.saveAs(output+'/my-nmunjai.'+format);
  const encoded=(await readFile(output+'/my-nmunjai.'+format)).toString('base64');
  const pixels=await page.evaluate(async({encoded,format})=>{
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const image=await createImageBitmap(new Blob([bytes],{type:format==='png'?'image/png':'image/jpeg'}));
   const c=document.createElement('canvas');c.width=1588;c.height=1552;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
   const actual=ctx.getImageData(0,0,c.width,c.height).data;
   const expected=document.createElement('canvas');expected.width=c.width;expected.height=c.height;const x=expected.getContext('2d');
   if(format==='jpg'){x.fillStyle='#fff5d0';x.fillRect(0,0,c.width,c.height);}
   for(const img of document.querySelectorAll('#mascot-stage img'))x.drawImage(img,parseFloat(img.style.left)/100*1588,parseFloat(img.style.top)/100*1552,parseFloat(img.style.width)/100*1588,parseFloat(img.style.height)/100*1552);
   const reference=x.getImageData(0,0,c.width,c.height).data;let sum=0;let max=0;
   for(let i=0;i<actual.length;i++){const diff=Math.abs(actual[i]-reference[i]);sum+=diff;max=Math.max(max,diff);}
   const mime=bytes[0]===137?'image/png':bytes[0]===255&&bytes[1]===216?'image/jpeg':'unknown';
   return {width:image.width,height:image.height,corner:[...actual.slice(0,4)],mean:sum/actual.length,max,mime};
  },{encoded,format});
  assert.equal(pixels.width,1588);assert.equal(pixels.height,1552);assert.equal(pixels.mime,format==='png'?'image/png':'image/jpeg');
  if(format==='png'){assert.equal(pixels.corner[3],0);assert.ok(pixels.mean<0.1);}
  else{assert.ok(pixels.corner.every((v,i)=>Math.abs(v-[255,245,208,255][i])<=2));assert.ok(pixels.mean<2.5);}
 }
 assert.equal(downloads.length,2);pass('PNG and JPG downloads have correct filenames MIME dimensions pixels and backgrounds');
 await page.evaluate(()=>{window.originalToBlob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(fn){fn(null);};});
 const previous=await values();await page.locator('#export-munjai').click();await page.waitForFunction(()=>document.querySelector('#export-status').textContent.includes('could not be prepared'));
 assert.equal(downloads.length,2);assert.deepEqual(await values(),previous);assert.equal(await page.locator('#export-munjai').isDisabled(),false);
 await page.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=window.originalToBlob;});
 pass('encoding failure keeps the outfit restores controls and announces retry');
 await page.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=function(...args){const c=this;window.releaseEncoding=()=>window.originalToBlob.apply(c,args);};});
 await page.locator('#export-munjai').click();await page.waitForFunction(()=>typeof window.releaseEncoding==='function');assert.equal(await page.locator('#export-munjai').isDisabled(),true);
 await page.evaluate(()=>{document.querySelector('#export-munjai').dispatchEvent(new Event('click'));document.querySelector('#reset-outfit').dispatchEvent(new Event('click'));});
 const single=page.waitForEvent('download');await page.evaluate(()=>window.releaseEncoding());await single;await page.waitForFunction(()=>!document.querySelector('#export-munjai').disabled);
 assert.equal(downloads.length,3);assert.deepEqual(await values(),previous);await page.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=window.originalToBlob;});
 await page.locator('#back-to-styling').click();assert.equal(await page.locator('#download-munjai').evaluate(x=>x===document.activeElement),true);
 pass('in-flight export locks reset and prevents duplicate downloads; Back restores styling focus');


 // Inspect all artwork variants and overlap stress cases without generating 640 composite files.
 const looks=[];const initial=createDefaultOutfit();
 for(const category of categories)for(const style of wardrobe[category])for(const variant of style.variants){looks.push({name:category+' / '+style.id+' / '+variant.color,outfit:{...initial,[category]:{style:style.id,color:variant.color}}});}
 for(const hair of ['braids','double-buns','long-hair'])for(const accessory of ['bow','daisy-clip','teddy'])looks.push({name:hair+' + '+accessory,outfit:{...initial,hair:{style:hair,color:'brown'},accessory:{style:accessory,color:wardrobe.accessory.find(s=>s.id===accessory).defaultColor}}});
 const sheet=await context.newPage();
 const layerHtml=layer=>'<img src="/'+layer.src+'" style="left:'+layer.x/794*100+'%;top:'+layer.y/776*100+'%;width:'+layer.width/794*100+'%;height:'+layer.height/776*100+'%">';
 await sheet.setContent('<base href="'+base+'/"><style>body{margin:0;padding:12px;background:#fff5d0;display:grid;grid-template-columns:repeat(7,1fr);gap:10px;font:11px sans-serif;color:#294337}.look{background:#e5ead0;border-radius:10px;padding:6px;text-align:center}.stage{position:relative;aspect-ratio:794/776;overflow:hidden}.stage img{position:absolute;max-width:none}</style>'+looks.map(look=>'<div class="look"><div class="stage">'+getOutfitLayers(look.outfit).map(layerHtml).join('')+'</div>'+look.name+'</div>').join(''));
 await sheet.setViewportSize({width:1800,height:1500});await sheet.locator('img').evaluateAll(xs=>Promise.all(xs.map(x=>x.decode())));await sheet.screenshot({path:output+'/all-artwork.png',fullPage:true});await sheet.close();pass('29 selectable artwork variants and nine overlap cases load for visual inspection');
 for(const width of [320,390,768,1024,1440]) {
  await page.setViewportSize({width,height:1000});
  for(const language of ['en','th']) {
   await page.locator('[data-language="'+language+'"]').click();for(const category of categories){await page.locator('[data-category-trigger="'+category+'"]').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+language+' '+category);}assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+language);
   await page.locator('#download-munjai').click();assert.equal(await page.locator('#export-munjai').isVisible(),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'export '+width+' '+language);await page.locator('#back-to-styling').click();
   if(width===390||width===1440){await page.evaluate(()=>{document.activeElement.blur();window.scrollTo({top:0,behavior:'instant'});});await page.screenshot({path:output+'/'+width+'-'+language+'.png',fullPage:true});}
  }
 }
 await page.setViewportSize({width:720,height:540});await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await page.locator('.wardrobe-option label').first().evaluate(x=>getComputedStyle(x).transitionDuration),'0s');
 pass('EN/TH editor and export fit 320–1440px and effective 200% zoom with reduced motion');
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const np=await nojs.newPage();await np.goto(base+'/nmunjai/');assert.equal(await np.locator('#dress-up-fallback img').isVisible(),true);assert.equal(await np.locator('#munjai-editor').isVisible(),false);assert.equal(await np.locator('#customize-munjai').isVisible(),false);await np.screenshot({path:output+'/no-javascript.png',fullPage:true});await nojs.close();
 const denied=await browser.newContext();await denied.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Denied');}}));const dp=await denied.newPage();await open(dp);await dp.locator('[data-language="th"]').click();assert.equal(await dp.locator('html').getAttribute('lang'),'th');await denied.close();pass('no-JavaScript default and denied-storage language/editor fallback');
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/');await page.locator('#menu-toggle').click();await page.locator('#primary-navigation a[href="/nmunjai/"]').click();await ready();await page.locator('#menu-toggle').click();await page.locator('#primary-navigation a[href="/#our-story"]').click();await page.waitForURL(base+'/#our-story');await page.goBack();await ready();await page.goForward();await page.waitForURL(base+'/#our-story');pass('mobile links and browser Back/Forward keep direct routes usable');

 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);pass('normal flow has no page errors or missing requests');
 console.log(`Browser QA: ${checks} checks passed.`);
} finally {if(browser)await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
