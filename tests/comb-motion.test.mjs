import test from 'node:test';
import assert from 'node:assert/strict';
import {getAssemblyProgress,getPartPosition,getOrbit,getEffectiveAssembly} from '../assets/js/comb/motion.js';
test('absolute section progress reverses correctly and clamps outside the travel',()=>{
 assert.equal(getAssemblyProgress(100,1600,800,64),0);
 assert.equal(getAssemblyProgress(-336,1600,800,64),.5);
 assert.equal(getAssemblyProgress(-736,1600,800,64),1);
 assert.equal(getAssemblyProgress(0,800,800,64),1);
 assert.equal(getAssemblyProgress(0,700,800,64),1);
 assert.equal(getAssemblyProgress(NaN,1600,800,64),1);
});
test('assembly uses immutable base positions and never accumulates drift',()=>{
 const base=Object.freeze([1,2,3]),offset=Object.freeze([0,0,2]);
 for(const [p,want] of [[0,[1,2,5]],[.5,[1,2,4]],[1,[1,2,3]],[0,[1,2,5]]])assert.deepEqual(getPartPosition(base,offset,p),want);
 for(const p of [0,.8,.2,1,0]){const position=getPartPosition(base,offset,p);assert.ok(position.every(Number.isFinite));}
 assert.deepEqual(getPartPosition(base,offset,NaN),[1,2,3]);
 assert.deepEqual(getPartPosition([NaN,0,0],offset,.5),[0,0,0]);
 assert.deepEqual(getPartPosition(base,[0,Infinity,0],.5),[1,2,3]);
 assert.deepEqual(getPartPosition(base,offset,-1),[1,2,5]);
 assert.deepEqual(getPartPosition(base,offset,2),[1,2,3]);
});
test('rotation permits a full turn while constraining pitch and rejecting invalid motion',()=>{
 assert.deepEqual(getOrbit({yaw:35,pitch:15},1200,1000),{yaw:395,pitch:80});
 assert.deepEqual(getOrbit({yaw:35,pitch:15},-1200,-1000),{yaw:-325,pitch:-80});
 assert.deepEqual(getOrbit(null,0,0),{yaw:35,pitch:15});
 assert.deepEqual(getOrbit({yaw:35,pitch:15},NaN,0),{yaw:35,pitch:15});
});
test('manual assembly overrides scroll and manual-only modes default to assembled',()=>{
 assert.equal(getEffectiveAssembly(.2,.7,false),.7);
 assert.equal(getEffectiveAssembly(.2,.7,true),.7);
 assert.equal(getEffectiveAssembly(.2,null,true),1);
 assert.equal(getEffectiveAssembly(.2,null,false),.2);
 assert.equal(getEffectiveAssembly(NaN,null,false),1);
});
