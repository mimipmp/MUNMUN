import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultOutfit } from '../assets/js/nmunjai/outfit.js';

function fixture({decodeFails=false,noContext=false,nullBlob=false,wrongMime=false,clickFails=false}={}) {
 const log=[];const deferred=[];const context={fillStyle:'',fillRect(...a){log.push(['fill',this.fillStyle,...a]);},drawImage(image,...a){log.push(['draw',image.src,...a]);}};
 const root={defaultView:{URL:{createObjectURL(){log.push(['url']);return 'blob:test';},revokeObjectURL(u){log.push(['revoke',u]);}},setTimeout(fn){deferred.push(fn);}},body:{append(){log.push(['append']);}},createElement(tag){
  if(tag==='img')return {src:'',async decode(){if(decodeFails)throw Error('decode');}};
  if(tag==='canvas')return {width:0,height:0,getContext(){return noContext?null:context;},toBlob(fn,mime,quality){log.push(['encode',mime,quality,this.width,this.height]);fn(nullBlob?null:new Blob(['image'],{type:wrongMime?'image/webp':mime}));}};
  if(tag==='a')return {click(){log.push(['click']);if(clickFails)throw Error('click');},remove(){log.push(['remove']);}};
 }};
 return {root,log,deferred};
}

test('export options pin both formats dimensions backgrounds and filenames',async()=>{
 const {getExportOptions}=await import('../assets/js/nmunjai/export.js');
 assert.deepEqual(getExportOptions('png'),{mimeType:'image/png',width:1588,height:1552,background:null,quality:undefined,filename:'my-nmunjai.png'});
 assert.deepEqual(getExportOptions('jpg'),{mimeType:'image/jpeg',width:1588,height:1552,background:'#fff5d0',quality:0.92,filename:'my-nmunjai.jpg'});
 assert.throws(()=>getExportOptions('gif'),TypeError);
});

test('render snapshots choices and shares registered layer geometry',async()=>{
 const {renderOutfitBlob}=await import('../assets/js/nmunjai/export.js');
 const {root,log}=fixture();const outfit=createDefaultOutfit();const pending=renderOutfitBlob(outfit,'jpg',root);outfit.hair.color='red';
 assert.equal((await pending).type,'image/jpeg');
 assert.deepEqual(log[0],['fill','#fff5d0',0,0,1588,1552]);
 assert.match(log.filter(x=>x[0]==='draw')[2][1],/bob-black.png$/);
 assert.deepEqual(log.filter(x=>x[0]==='draw')[2].slice(2),[-324,-320,2200,2200]);
 assert.deepEqual(log.at(-1),['encode','image/jpeg',0.92,1588,1552]);
});

test('decode context null encoding and unsupported MIME failures reject without download',async()=>{
 const {renderOutfitBlob}=await import('../assets/js/nmunjai/export.js');
 for(const settings of [{decodeFails:true},{noContext:true},{nullBlob:true},{wrongMime:true}]) {
  const {root,log}=fixture(settings);await assert.rejects(()=>renderOutfitBlob(createDefaultOutfit(),'png',root));assert.ok(!log.some(x=>x[0]==='url'));
 }
});

test('download dispatch cleans anchors immediately and object URLs after deferred consumption',async()=>{
 const {downloadBlob}=await import('../assets/js/nmunjai/export.js');
 for(const clickFails of [false,true]) {
  const {root,log,deferred}=fixture({clickFails});
  if(clickFails)assert.throws(()=>downloadBlob(new Blob(['x']),'my-nmunjai.png',root));else downloadBlob(new Blob(['x']),'my-nmunjai.png',root);
  assert.equal(log.filter(x=>x[0]==='click').length,1);assert.equal(log.filter(x=>x[0]==='remove').length,1);
  assert.ok(!log.some(x=>x[0]==='revoke'));assert.equal(deferred.length,1);deferred[0]();assert.deepEqual(log.at(-1),['revoke','blob:test']);
 }
});
