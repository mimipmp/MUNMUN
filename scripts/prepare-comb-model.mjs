// Authoring only: convert locally decoded saved assembly meshes into a self-contained GLB.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const input=process.argv[2];if(!input)throw Error('Usage: node scripts/prepare-comb-model.mjs <assembly-meshes.json>');
const parts=JSON.parse(await readFile(input,'utf8')).filter(part=>!part.hidden);
const bounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
for(const part of parts)for(const v of part.vertices)for(let a=0;a<3;a++){bounds.min[a]=Math.min(bounds.min[a],v[a]);bounds.max[a]=Math.max(bounds.max[a],v[a]);}
const height=bounds.max[1]-bounds.min[1],center=bounds.min.map((x,a)=>(x+bounds.max[a])/2);
const doc={asset:{version:'2.0',generator:'MUNMUN saved assembly converter'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'MUNMUNAssembly',children:[]}],meshes:[],materials:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[]};
const buffers=[];let binaryLength=0;
function accessor(array,type,componentType,target,min,max){
 const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength),index=doc.bufferViews.length;
 doc.bufferViews.push({buffer:0,byteOffset:binaryLength,byteLength:bytes.length,target});
 buffers.push(bytes);binaryLength+=bytes.length;
 if(binaryLength%4){const padding=Buffer.alloc(4-binaryLength%4);buffers.push(padding);binaryLength+=padding.length;}
 const a={bufferView:index,componentType,count:array.length/(type==='VEC3'?3:1),type};
 if(min)a.min=min;if(max)a.max=max;
 return doc.accessors.push(a)-1;
}
const colors={FH01:[.59,.63,.69,1],FH02:[.76,.79,.69,1],FH03:[.89,.87,.75,1],FH04:[.76,.77,.68,1],FH06:[.16,.20,.17,1]};
const offsets={FH01:[0,0,.22],FH02:[0,.02,.02],FH03:[0,.015,.47],FH04:[0,0,-.25],FH06:[.17,.025,-.08]};
const manifest={schemaVersion:1,modelUrl:'/assets/models/comb/munmun-comb-v1.glb',parts:[]};
const metrics=[];
for(const part of parts){
 const id=part.name.split('-')[0];if(!colors[id])throw Error('Unknown assembly component '+id);
 const input=part.vertices.map(v=>v.map((x,a)=>(x-center[a])/height));
 // Keep hard CAD edges sharp while smoothing adjacent curved faces.
 const clusters=input.map(()=>[]),positionValues=[],normalValues=[],indexValues=[];
 for(const triangle of part.triangles){
  const [a,b,c]=triangle.map(i=>input[i]);
  const ab=b.map((x,k)=>x-a[k]),ac=c.map((x,k)=>x-a[k]);
  const normal=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
  const length=Math.hypot(...normal)||1,unit=normal.map(x=>x/length);
  for(const oldIndex of triangle){
   let cluster=clusters[oldIndex].find(entry=>entry.unit.reduce((n,x,k)=>n+x*unit[k],0)>=Math.cos(Math.PI/6));
   if(!cluster){cluster={index:positionValues.length/3,unit};clusters[oldIndex].push(cluster);positionValues.push(...input[oldIndex]);normalValues.push(0,0,0);}
   indexValues.push(cluster.index);for(let k=0;k<3;k++)normalValues[cluster.index*3+k]+=normal[k];
  }
 }
 const positions=new Float32Array(positionValues),indices=new Uint32Array(indexValues),normals=new Float32Array(normalValues);
 for(let i=0;i<normals.length;i+=3){const length=Math.hypot(normals[i],normals[i+1],normals[i+2])||1;for(let k=0;k<3;k++)normals[i+k]/=length;}
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<positions.length;i++) {const a=i%3;min[a]=Math.min(min[a],positions[i]);max[a]=Math.max(max[a],positions[i]);}
 const positionAccessor=accessor(positions,'VEC3',5126,34962,min,max),normalAccessor=accessor(normals,'VEC3',5126,34962),indexAccessor=accessor(indices,'SCALAR',5125,34963);
 const meshIndex=doc.meshes.length,materialIndex=doc.materials.length,groupIndex=doc.nodes.length;
 doc.materials.push({name:id+' reference appearance',pbrMetallicRoughness:{baseColorFactor:colors[id],metallicFactor:0,roughnessFactor:.75},doubleSided:true});
 doc.meshes.push({name:id,primitives:[{attributes:{POSITION:positionAccessor,NORMAL:normalAccessor},indices:indexAccessor,material:materialIndex}]});
 doc.nodes.push({name:id,children:[groupIndex+1]},{name:id+'Mesh',mesh:meshIndex});doc.nodes[0].children.push(groupIndex);
 manifest.parts.push({id,nodeName:id,explodedOffset:offsets[id]});
 metrics.push({id,triangles:indices.length/3,vertices:positions.length/3,sourceTransform:part.transform,normalizedBounds:{min,max}});
}
doc.buffers[0].byteLength=binaryLength;
let json=Buffer.from(JSON.stringify(doc));if(json.length%4)json=Buffer.concat([json,Buffer.alloc(4-json.length%4,0x20)]);
const bin=Buffer.concat(buffers),header=Buffer.alloc(12),jheader=Buffer.alloc(8),bheader=Buffer.alloc(8);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+bin.length,8);
jheader.writeUInt32LE(json.length,0);jheader.writeUInt32LE(0x4e4f534a,4);bheader.writeUInt32LE(bin.length,0);bheader.writeUInt32LE(0x004e4942,4);
await mkdir('assets/models/comb',{recursive:true});
await writeFile('assets/models/comb/munmun-comb-v1.glb',Buffer.concat([header,jheader,json,bheader,bin]));
await writeFile('assets/models/comb/assembly.json',JSON.stringify(manifest,null,2)+'\n');
await writeFile('docs/assets/comb-model-metrics.json',JSON.stringify({sourceUnits:'millimetres',displayHeight:1,sourceBounds:bounds,sourceCenter:center,parts:metrics},null,2)+'\n');
console.log(JSON.stringify({bytes:28+json.length+bin.length,triangles:metrics.reduce((n,p)=>n+p.triangles,0),parts:metrics.map(p=>({id:p.id,vertices:p.vertices,triangles:p.triangles}))}));
