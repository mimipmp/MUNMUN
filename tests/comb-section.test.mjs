import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initCombSection} from '../assets/js/comb/section.js';
class Element extends EventTarget {
 hidden=false; dataset={}; value='100'; textContent=''; attributes={};
 style={values:{},setProperty(name,value){this.values[name]=value;},removeProperty(name){delete this.values[name];}};
 constructor(){super();const values=new Set();this.classList={add:name=>values.add(name),remove:name=>values.delete(name),contains:name=>values.has(name),toggle(name,on){if(on)values.add(name);else values.delete(name);}};}
 setAttribute(name,value){this.attributes[name]=value;}
 getBoundingClientRect(){return {height:480,width:500,top:0,bottom:480};}
}
function fixture({observer=true,fail=false}={}){
 const root=new EventTarget(),view=new EventTarget(),section=new Element(),presentation=new Element(),stage=new Element(),fallback=new Element(),status=new Element(),range=new Element(),controls=new Element();
 const actions=Object.fromEntries(['load','left','right','reset','retry'].map(action=>[action,new Element()]));
 Object.entries(actions).forEach(([action,element])=>element.dataset.combAction=action);
 const elements={'[data-comb-presentation]':presentation,'[data-comb-stage]':stage,'[data-comb-fallback]':fallback,'[data-comb-status]':status,'[data-comb-assembly]':range,'[data-comb-controls]':controls};
 section.querySelector=selector=>elements[selector]||Object.values(actions).find(el=>selector.includes('"'+el.dataset.combAction+'"'))||null;
 section.querySelectorAll=selector=>selector==='[data-comb-action]'?Object.values(actions):[];
 const state={top:1000,imports:0,creates:0,disposals:0,fail,progress:null,orbit:{yaw:35,pitch:15},visible:null},frames=new Map(),observers=[];
 Object.assign(view,{innerHeight:800,scrollY:0,AbortController,requestAnimationFrame(fn){const id=Math.random();frames.set(id,fn);return id;},cancelAnimationFrame(id){frames.delete(id);}});
 const motion=new EventTarget();motion.matches=false;view.matchMedia=()=>motion;
 if(observer)view.IntersectionObserver=class {constructor(callback){this.callback=callback;observers.push(this);}observe(){}disconnect(){}};
 presentation.scrollHeight=480;stage.clientWidth=500;stage.clientHeight=360;
 section.getBoundingClientRect=()=>{const height=Math.max(480+(section.classList.contains('is-comb-enhanced')?Math.max(view.innerHeight,480):0),parseFloat(section.style.minHeight)||0);return {top:state.top,height,bottom:state.top+height,width:500};};
 root.defaultView=view;root.documentElement={lang:'en'};root.hidden=false;root.activeElement=null;
 root.querySelector=selector=>selector==='#inside-munmun'?section:selector==='.site-header'?{getBoundingClientRect:()=>({height:64})}:null;
 const manifest={schemaVersion:1,modelUrl:'/assets/models/comb/munmun-comb-v1.glb',parts:['FH01','FH02','FH03','FH04','FH06'].map((id,i)=>({id,nodeName:id,explodedOffset:[0,0,i*.1]}))};
 view.fetch=async()=>{if(state.fail)throw Error('missing');return {ok:true,json:async()=>manifest};};
 const viewer={setAssembly(p){state.progress=p;},setOrbit(orbit){state.orbit=orbit;},getOrbit(){return {...state.orbit};},setVisible(v){state.visible=v;},resize(){},dispose(){state.disposals++;}};
 const load=async()=>{state.imports++;return {async createCombViewer(options){state.creates++;state.options=options;return viewer;}};};
 function flush(){for(let i=0;frames.size && i<10;i++){const list=[...frames.values()];frames.clear();list.forEach(fn=>fn());}}
 return {root,view,section,presentation,stage,fallback,status,range,controls,actions,state,frames,observers,motion,load,flush};
}
const settle=async f=>{await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));f.flush();};
test('homepage adds one bilingual 3D section after Meet and before Why',async()=>{
 const html=await readFile('index.html','utf8'),ids=[...html.matchAll(/<section id="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(ids.slice(2,5),['meet-munmun','inside-munmun','why-munmun']);
 assert.match(html,/data-comb-fallback/);assert.match(html,/type="importmap"/);assert.match(html,/data-comb-assembly/);
 assert.equal((html.match(/data-asset-slot=/g)||[]).length,10);
});
test('controller loads lazily once, honors restored progress, and preserves manual pose on language and resize',async()=>{
 const f=fixture();const control=initCombSection(f.root,f.load);assert.equal(initCombSection(f.root,f.load),control);assert.equal(f.state.imports,0);
 f.state.top=-336;f.observers[0].callback([{isIntersecting:true}]);f.observers[0].callback([{isIntersecting:true}]);await settle(f);
 assert.equal(f.state.creates,1);assert.equal(f.state.progress,.5);assert.equal(f.fallback.hidden,true);
 f.range.value='30';f.range.dispatchEvent(new Event('input'));assert.equal(f.state.progress,.3);
 f.root.documentElement.lang='th';f.root.dispatchEvent(new Event('munmun:languagechange'));f.view.scrollY=1;f.view.dispatchEvent(new Event('scroll'));f.view.dispatchEvent(new Event('resize'));await settle(f);assert.equal(f.state.progress,.3);assert.equal(f.state.creates,1);
 f.state.top=-136;f.view.scrollY=100;f.view.dispatchEvent(new Event('scroll'));f.flush();assert.equal(f.state.progress,.25);
 f.actions.right.dispatchEvent(new Event('click'));assert.equal(f.state.orbit.yaw,50);assert.equal(f.state.progress,.25);
 f.actions.reset.dispatchEvent(new Event('click'));assert.equal(f.state.orbit.yaw,35);assert.equal(f.state.progress,.25);
 control.dispose();assert.equal(f.state.disposals,1);assert.equal(f.frames.size,0);
});
test('live reduced motion disables scroll assembly but retains explicit manual controls',async()=>{
 const f=fixture();f.state.top=-336;const control=initCombSection(f.root,f.load);f.observers[0].callback([{isIntersecting:true}]);await settle(f);
 f.motion.matches=true;f.motion.dispatchEvent(new Event('change'));f.flush();assert.equal(f.state.progress,1);assert.equal(f.section.classList.contains('is-comb-enhanced'),false);
 f.range.value='20';f.range.dispatchEvent(new Event('input'));f.view.scrollY=150;f.view.dispatchEvent(new Event('scroll'));f.flush();assert.equal(f.state.progress,.2);
 f.motion.matches=false;f.motion.dispatchEvent(new Event('change'));f.flush();assert.equal(f.state.progress,.5);control.dispose();
});
test('failure and context loss retain image fallback and allow retry without duplicate viewers',async()=>{
 const f=fixture({observer:false,fail:true});const control=initCombSection(f.root,f.load);
 assert.equal(f.state.imports,0);f.actions.load.dispatchEvent(new Event('click'));await settle(f);
 assert.equal(f.section.dataset.combState,'error');assert.equal(f.fallback.hidden,false);
 f.state.fail=false;f.actions.retry.dispatchEvent(new Event('click'));await settle(f);assert.equal(f.section.dataset.combState,'ready');assert.equal(f.state.creates,1);
 f.state.options.onUnavailable(Error('context lost'));assert.equal(f.fallback.hidden,false);assert.equal(f.section.dataset.combState,'error');control.dispose();
});
test('disposing during a pending load ignores its eventual result',async()=>{
 const f=fixture();let resolve;const pending=new Promise(done=>resolve=done);
 const control=initCombSection(f.root,()=>pending);f.observers[0].callback([{isIntersecting:true}]);control.dispose();
 resolve({async createCombViewer(){throw Error('should not initialize after disposal');}});await settle(f);
 assert.equal(f.state.creates,0);assert.equal(f.fallback.hidden,false);
});

test('restored history reserves the enhanced geometry without overwriting other entry state',async()=>{
 const f=fixture();f.view.innerHeight=1800;f.state.top=-1286;
 f.view.performance={getEntriesByType:()=>[{type:'reload'}]};
 f.view.history={state:{other:'preserved',munmunComb:{height:2280,scrollY:4000}},replaceState(state){this.state=state;}};
 f.view.scrollTo=options=>{f.state.restoredOffset=options.top;f.view.scrollY=options.top;};
 const controller=initCombSection(f.root,f.load);
 assert.equal(f.section.style.minHeight,'2280px');assert.equal(f.state.restoredOffset,4000);
 assert.equal(f.state.creates,0);
 f.observers[0].callback([{isIntersecting:true}]);await settle(f);
 assert.equal(f.state.progress,.75);assert.equal(f.section.style.minHeight,'');
 assert.equal(f.view.history.state.other,'preserved');assert.equal(f.view.history.state.munmunComb.height,2280);
 f.view.scrollY=4100;f.view.dispatchEvent(new Event('pagehide'));assert.equal(f.view.history.state.munmunComb.scrollY,4100);assert.equal(f.view.history.state.other,'preserved');
 controller.dispose();
});
