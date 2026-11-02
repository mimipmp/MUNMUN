import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../assets/vendor/three/build/three.module.js';
import {createCombViewer} from '../assets/js/comb/viewer.js';
const ids=['FH01','FH02','FH03','FH04','FH06'];
const manifest=()=>({schemaVersion:1,modelUrl:'/assets/models/comb/munmun-comb-v1.glb',parts:ids.map((id,i)=>({id,nodeName:id,explodedOffset:[0,0,i*.1]}))});
function fixture(){
 const frames=new Map(),state={renders:0,rendererDisposals:0,geometryDisposals:0},controller=new AbortController();
 const view={devicePixelRatio:3,requestAnimationFrame(fn){const id=Math.random();frames.set(id,fn);return id;},cancelAnimationFrame(id){frames.delete(id);}};
 const mount={ownerDocument:{defaultView:view},clientWidth:600,clientHeight:500,children:[],append(canvas){this.children.push(canvas);canvas.remove=()=>{this.children=this.children.filter(c=>c!==canvas);};}};
 class Canvas extends EventTarget {style={};setPointerCapture(){}hasPointerCapture(){return false;}remove(){}}
 class Renderer{
  domElement=new Canvas();
  constructor(){state.renderer=this;}
  setPixelRatio(value){state.dpr=value;}setSize(){}render(){state.renders++;}dispose(){state.rendererDisposals++;}
 }
 const model=new THREE.Group();
 for(const id of ids){const group=new THREE.Group();group.name=id;const geometry=new THREE.BoxGeometry(.1,.4,.05);geometry.addEventListener('dispose',()=>state.geometryDisposals++);group.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial()));model.add(group);}
 let resolve,reject;
 const loaded=new Promise((a,b)=>{resolve=a;reject=b;});
 class Loader{loadAsync(){return loaded;}}
 return {model,mount,state,frames,controller,resolve:()=>resolve({scene:model}),reject,loadRuntime:async()=>({THREE:{...THREE,WebGLRenderer:Renderer},GLTFLoader:Loader}),options:{mount,manifest:manifest(),signal:controller.signal,onUnavailable(error){state.unavailable=error;}},
 flush(){const current=[...frames.values()];frames.clear();for(const fn of current)fn();}};
}
test('viewer renders once, coalesces changes, preserves base poses, and pauses offscreen',async()=>{
 const f=fixture();f.resolve();const viewer=await createCombViewer(f.options,f.loadRuntime);
 assert.equal(f.state.renders,1);assert.equal(f.state.dpr,1.5);
 viewer.setAssembly(0);viewer.setAssembly(1);viewer.setAssembly(0);assert.equal(f.frames.size,1);
 assert.equal(f.model.getObjectByName('FH06').position.z,.4);f.flush();assert.equal(f.frames.size,0);
 viewer.setVisible(false);viewer.setOrbit({yaw:395,pitch:15});assert.equal(f.frames.size,0);
 const orbit=viewer.getOrbit();orbit.yaw=0;assert.equal(viewer.getOrbit().yaw,395);
 viewer.setVisible(true);f.flush();assert.equal(f.state.renders,3);
 viewer.setAssembly(1);f.flush();assert.equal(f.model.getObjectByName('FH06').position.z,0);
 viewer.dispose();viewer.dispose();assert.equal(f.state.rendererDisposals,1);assert.equal(f.state.geometryDisposals,5);assert.equal(f.mount.children.length,0);
});
test('late model after abort is freed and never mounted',async()=>{
 const f=fixture(),pending=createCombViewer(f.options,f.loadRuntime);await new Promise(resolve=>setImmediate(resolve));f.controller.abort();f.resolve();
 await assert.rejects(pending,/abort/i);assert.equal(f.state.geometryDisposals,5);assert.equal(f.mount.children.length,0);assert.equal(f.state.rendererDisposals,1);
});
test('missing component and loader errors clean partial resources',async()=>{
 let f=fixture();f.model.children.pop();f.resolve();await assert.rejects(createCombViewer(f.options,f.loadRuntime),/FH06/);assert.equal(f.state.rendererDisposals,1);
 f=fixture();const pending=createCombViewer(f.options,f.loadRuntime);f.reject(Error('failed model'));await assert.rejects(pending,/failed model/);assert.equal(f.state.rendererDisposals,1);
});
test('context loss reports fallback and releases resources for a fresh retry',async()=>{
 const f=fixture();f.resolve();const viewer=await createCombViewer(f.options,f.loadRuntime);
 const event=new Event('webglcontextlost',{cancelable:true});f.state.renderer.domElement.dispatchEvent(event);
 assert.ok(f.state.unavailable);assert.equal(event.defaultPrevented,true);assert.equal(f.state.rendererDisposals,1);viewer.dispose();
});

test('pointer rotation and subsequent button stepping share the current orbit',async()=>{
 const f=fixture();f.resolve();const viewer=await createCombViewer(f.options,f.loadRuntime),canvas=f.state.renderer.domElement;
 function send(type,x){const event=new Event(type);Object.assign(event,{pointerId:1,pointerType:'mouse',isPrimary:true,button:0,clientX:x,clientY:0});canvas.dispatchEvent(event);}
 send('pointerdown',0);send('pointermove',100);send('pointerup',100);
 assert.equal(viewer.getOrbit().yaw,65);
 viewer.setOrbit({...viewer.getOrbit(),yaw:viewer.getOrbit().yaw+15});assert.equal(viewer.getOrbit().yaw,80);
 assert.equal(f.model.getObjectByName('FH06').position.z,0);viewer.dispose();assert.equal(f.frames.size,0);
});
