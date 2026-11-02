import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateManifest, MODEL_URL} from '../assets/js/comb/model.js';
import {checkCombModel, inspectGlb} from '../scripts/check-comb-model.mjs';
const ids=['FH01','FH02','FH03','FH04','FH06'];
const valid=()=>({schemaVersion:1,modelUrl:'/assets/models/comb/munmun-comb-v1.glb',parts:ids.map((id,i)=>({id,nodeName:id,explodedOffset:[0,0,i*.12]}))});
test('manifest accepts the verified assembly and rejects invalid inventories and vectors',()=>{
 assert.deepEqual(validateManifest(valid()),[]);
 for(const change of [
  value=>value.parts.pop(), value=>value.parts.push({...value.parts[0]}),
  value=>value.parts[0].id='FH07',value=>value.parts[0].nodeName='FH07',
  value=>value.parts[0].explodedOffset=[0,NaN,0],value=>value.parts[0].explodedOffset=[Infinity,0,0],
  value=>value.parts.forEach(part=>part.explodedOffset=[0,0,0]),
  value=>value.schemaVersion=2,value=>value.modelUrl='https://example.org/model.glb',
  value=>value.parts[0].explodedOffset=[0,1],value=>value.parts=null
 ]){const manifest=valid();change(manifest);assert.ok(validateManifest(manifest).length>0);}
 for(const value of [null,{},'bad',[]])assert.ok(validateManifest(value).length);
});
test('real GLB preserves each verified component and stays within the geometry budget',async()=>{
 const bytes=await readFile('.'+MODEL_URL);
 const result=inspectGlb(bytes);
 assert.deepEqual(result.errors,[]);
 assert.deepEqual(result.partIds.sort(),ids);
 assert.equal(result.triangles,97236);
 assert.ok(bytes.length<=5*1024*1024);
 assert.deepEqual(await checkCombModel(process.cwd()),[]);
});
test('checker reports missing assets and malformed model data without crashing',async()=>{
 const root=await mkdtemp(join(tmpdir(),'munmun-comb-'));
 try {
  assert.ok((await checkCombModel(root)).length>=3);
  assert.ok(inspectGlb(Buffer.from('bad')).errors.length>0);
  const bytes=await readFile('.'+MODEL_URL);
  const bad=Buffer.from(bytes);bad.writeUInt32LE(999,8);
  assert.ok(inspectGlb(bad).errors.length>0);
  await mkdir(join(root,'assets/models/comb'),{recursive:true});
  await writeFile(join(root,'assets/models/comb/assembly.json'),JSON.stringify(valid()));
  await writeFile(join(root,'assets/models/comb/munmun-comb-v1.glb'),'corrupt');
  assert.ok((await checkCombModel(root)).some(error=>/GLB/.test(error)));
 }finally{await rm(root,{recursive:true,force:true});}
});
