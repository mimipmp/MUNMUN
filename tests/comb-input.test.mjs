import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyTouch,bindRotationInput} from '../assets/js/comb/input.js';
class Surface extends EventTarget {
  captured=null; setPointerCapture(id){this.captured=id;} hasPointerCapture(id){return this.captured===id;} releasePointerCapture(){this.captured=null;}
}
function pointer(target,type,properties={}){const event=new Event(type,{cancelable:true});Object.assign(event,{pointerId:1,pointerType:'touch',isPrimary:true,button:0,clientX:0,clientY:0},properties);target.dispatchEvent(event);return event;}
test('touch classifies horizontal rotation separately from vertical page scrolling',()=>{
 assert.equal(classifyTouch(7,0),'pending');assert.equal(classifyTouch(9,3),'rotate');assert.equal(classifyTouch(3,9),'scroll');assert.equal(classifyTouch(8,8),'scroll');
 const target=new Surface(),deltas=[],unbind=bindRotationInput(target,(...delta)=>deltas.push(delta));
 pointer(target,'pointerdown');assert.equal(pointer(target,'pointermove',{clientX:3,clientY:12}).defaultPrevented,false);
 pointer(target,'pointermove',{clientX:30,clientY:15});assert.deepEqual(deltas,[]);
 pointer(target,'pointerup');pointer(target,'pointerdown');
 pointer(target,'pointermove',{clientX:7,clientY:1});pointer(target,'pointermove',{clientX:12,clientY:2});pointer(target,'pointermove',{clientX:20,clientY:4});
 assert.deepEqual(deltas,[[12,2],[8,2]]);pointer(target,'pointercancel');pointer(target,'pointermove',{clientX:40});assert.equal(deltas.length,2);
 unbind();pointer(target,'pointerdown');pointer(target,'pointermove',{clientX:40});assert.equal(deltas.length,2);
});
test('mouse drag rotates and secondary touch cancels without trapping wheel or pinch gestures',()=>{
 const target=new Surface(),deltas=[];bindRotationInput(target,(...delta)=>deltas.push(delta));
 pointer(target,'pointerdown',{pointerType:'mouse'});pointer(target,'pointermove',{pointerType:'mouse',clientX:5,clientY:4});assert.deepEqual(deltas,[[5,4]]);
 pointer(target,'pointerup');pointer(target,'pointerdown');pointer(target,'pointerdown',{pointerId:2,isPrimary:false});pointer(target,'pointermove',{clientX:20});assert.equal(deltas.length,1);
 const wheel=new Event('wheel',{cancelable:true});target.dispatchEvent(wheel);assert.equal(wheel.defaultPrevented,false);
});
