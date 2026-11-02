import {readFile, stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {MODEL_URL,MANIFEST_URL,PART_IDS,validateManifest} from '../assets/js/comb/model.js';

export function inspectGlb(bytes) {
  const result = {errors:[], partIds:[], triangles:0};
  try {
    if (bytes.length > 5*1024*1024) throw Error('GLB exceeds 5 MiB.');
    if (bytes.length < 20 || bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) throw Error('Invalid GLB header or length.');
    const chunks=[];
    for(let offset=12;offset<bytes.length;){
      if(offset+8>bytes.length)throw Error('Truncated GLB chunk.');
      const length=bytes.readUInt32LE(offset), type=bytes.readUInt32LE(offset+4);
      if(length%4 || offset+8+length>bytes.length)throw Error('Invalid GLB chunk length.');
      chunks.push({type,data:bytes.subarray(offset+8,offset+8+length)});offset+=8+length;
    }
    if(chunks.length!==2 || chunks[0].type!==0x4e4f534a || chunks[1].type!==0x004e4942)throw Error('GLB must contain JSON and binary chunks.');
    const doc=JSON.parse(chunks[0].data.toString('utf8').trim()), binary=chunks[1].data;
    if(doc.asset?.version!=='2.0' || doc.extensionsRequired?.length)throw Error('GLB has an unsupported version or required extension.');
    if(doc.buffers?.length!==1 || doc.buffers[0].uri || doc.buffers[0].byteLength>binary.length || (doc.images||[]).some(x=>x.uri))throw Error('GLB must be self-contained.');
    const nodes=doc.nodes||[], accessors=doc.accessors||[], views=doc.bufferViews||[];
    const components={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}, counts={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
    function accessor(index,kind) {
      const a=accessors[index],v=views[a?.bufferView];
      if(!a || !v || v.buffer!==0 || a.sparse || !Number.isInteger(a.count) || a.count<1 || !components[a.componentType] || !counts[a.type])throw Error('GLB has an invalid accessor.');
      const size=components[a.componentType]*counts[a.type],stride=v.byteStride||size,local=a.byteOffset||0,start=(v.byteOffset||0)+local,end=start+(a.count-1)*stride+size;
      if(local<0 || stride<size || end>(v.byteOffset||0)+v.byteLength || end>binary.length || v.byteLength<0)throw Error('GLB accessor exceeds its binary range.');
      if(kind==='position' && (a.type!=='VEC3'||a.componentType!==5126))throw Error('GLB position accessor must be float VEC3.');
      return {a,start,stride};
    }
    const parent=new Map();
    nodes.forEach((node,i)=>(node.children||[]).forEach(child=>{if(!nodes[child]||parent.has(child))throw Error('GLB has invalid or repeated child references.');parent.set(child,i);}));
    const partNodes=PART_IDS.map(id=>{
      const matches=nodes.map((node,i)=>[node,i]).filter(([node])=>node.name===id);
      if(matches.length!==1)throw Error('GLB must contain one node for '+id);
      result.partIds.push(id);return matches[0][1];
    });
    if(new Set(partNodes.map(index=>parent.get(index))).size!==1 || !parent.has(partNodes[0]))throw Error('GLB part groups must share a parent.');
    const scene=doc.scenes?.[doc.scene??0];
    if(!scene?.nodes?.length)throw Error('GLB has no default scene.');
    const visited=new Set();
    function walk(index,stack=new Set()){
      if(stack.has(index)||!nodes[index])throw Error('GLB contains an invalid scene graph.');
      const node=nodes[index];stack=new Set(stack).add(index);visited.add(index);
      let count=0;
      if(node.mesh!==undefined){
        const mesh=doc.meshes?.[node.mesh];if(!mesh?.primitives?.length)throw Error('GLB mesh has no primitives.');
        for(const primitive of mesh.primitives){
          if((primitive.mode??4)!==4)throw Error('GLB mesh must use triangles.');
          const position=accessor(primitive.attributes?.POSITION,'position');
          for(let i=0;i<position.a.count;i++)for(let axis=0;axis<3;axis++)if(!Number.isFinite(binary.readFloatLE(position.start+i*position.stride+axis*4)))throw Error('GLB contains nonfinite positions.');
          let indices=position.a.count;
          if(primitive.indices!==undefined){
            const idx=accessor(primitive.indices,'index');
            if(idx.a.type!=='SCALAR'||![5121,5123,5125].includes(idx.a.componentType))throw Error('GLB indices must be unsigned scalars.');
            indices=idx.a.count;
            for(let i=0;i<indices;i++){
              const offset=idx.start+i*idx.stride;
              const value=idx.a.componentType===5125?binary.readUInt32LE(offset):idx.a.componentType===5123?binary.readUInt16LE(offset):binary[offset];
              if(value>=position.a.count)throw Error('GLB index exceeds vertex count.');
            }
          }
          if(indices%3)throw Error('GLB triangle index count is invalid.');
          count+=indices/3;
        }
      }
      for(const child of node.children||[])count+=walk(child,stack);
      return count;
    }
    result.triangles=scene.nodes.reduce((sum,index)=>sum+walk(index),0);
    for(const index of partNodes)if(!visited.has(index)||walk(index)===0)throw Error('GLB component is empty or absent from the scene.');
    if(result.triangles>100000)throw Error('GLB exceeds 100,000 triangles.');
  }catch(error){result.errors.push('Comb GLB: '+error.message);}
  return result;
}

export async function checkCombModel(projectRoot) {
  const errors=[];
  let manifest;
  try{manifest=JSON.parse(await readFile(resolve(projectRoot,'.'+MANIFEST_URL),'utf8'));errors.push(...validateManifest(manifest));}
  catch(error){errors.push('Comb manifest: '+error.message);}
  try{errors.push(...inspectGlb(await readFile(resolve(projectRoot,'.'+MODEL_URL))).errors);}
  catch(error){errors.push('Comb GLB: '+error.message);}
  try{if(!(await stat(resolve(projectRoot,'assets/images/comb/assembled-reference.jpg'))).isFile())throw Error('Not a file.');}
  catch(error){errors.push('Comb reference image: '+error.message);}
  return errors;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const errors=await checkCombModel(fileURLToPath(new URL('../',import.meta.url)));
  if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('Comb assets passed: five verified parts, self-contained GLB, geometry and file budgets valid.');
}
