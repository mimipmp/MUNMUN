import {validateManifest} from './model.js';
import {getPartPosition,getOrbit} from './motion.js';
import {bindRotationInput} from './input.js';

async function loadThreeRuntime() {
  const [THREE,{GLTFLoader}]=await Promise.all([
    import('three'),
    import('../../vendor/three/examples/jsm/loaders/GLTFLoader.js')
  ]);
  return {THREE,GLTFLoader};
}

export async function createCombViewer({mount,manifest,signal,onUnavailable=()=>{}},loadRuntime=loadThreeRuntime) {
  const errors=validateManifest(manifest);
  if(errors.length)throw Error(errors.join(' '));
  const view=mount.ownerDocument.defaultView;
  let renderer,model,scene,camera,sphere,parts=[],frame=null,visible=true,disposed=false,unbind=()=>{};
  let orbit={yaw:35,pitch:15};
  const freed=new WeakSet();
  function disposeObject(object) {
    object?.traverse(node=>{
      const resources=[node.geometry,...(Array.isArray(node.material)?node.material:[node.material])];
      for(const resource of resources.filter(Boolean)){
        if(freed.has(resource))continue;
        freed.add(resource);
        for(const value of Object.values(resource))if(value?.isTexture && !freed.has(value)){
          freed.add(value);
          const image=value.source?.data;
          if(image && !freed.has(image)){freed.add(image);image.close?.();}
          value.dispose();
        }
        resource.dispose?.();
      }
    });
  }
  function dispose() {
    if(disposed)return;
    disposed=true;unbind();
    if(frame!==null)view.cancelAnimationFrame(frame);
    frame=null;
    signal?.removeEventListener('abort',dispose);
    renderer?.domElement.removeEventListener('webglcontextlost',contextLost);
    disposeObject(model);
    renderer?.dispose();renderer?.forceContextLoss?.();renderer?.domElement.remove();
  }
  function contextLost(event) {
    event.preventDefault();
    dispose();
    onUnavailable(Error('3D rendering context was lost.'));
  }
  function assertActive() {
    if(disposed || signal?.aborted)throw Error('Comb viewer aborted.');
  }
  function draw() {
    frame=null;
    if(!disposed && visible)renderer.render(scene,camera);
  }
  function invalidate() {
    if(!disposed && visible && frame===null)frame=view.requestAnimationFrame(draw);
  }
  function fit(width,height) {
    if(disposed)return;
    width=Math.max(1,width);height=Math.max(1,height);
    renderer.setSize(width,height,false);camera.aspect=width/height;
    const halfVertical=camera.fov*Math.PI/360;
    const halfHorizontal=Math.atan(Math.tan(halfVertical)*camera.aspect);
    const distance=sphere.radius/Math.sin(Math.min(halfVertical,halfHorizontal))*1.1;
    const yaw=orbit.yaw*Math.PI/180,pitch=orbit.pitch*Math.PI/180;
    camera.position.set(
      sphere.center.x+Math.sin(yaw)*Math.cos(pitch)*distance,
      sphere.center.y+Math.sin(pitch)*distance,
      sphere.center.z+Math.cos(yaw)*Math.cos(pitch)*distance
    );
    camera.near=Math.max(.001,distance-sphere.radius*2);
    camera.far=distance+sphere.radius*4+1;
    camera.lookAt(sphere.center);camera.updateProjectionMatrix();
  }
  let width=mount.clientWidth||600,height=mount.clientHeight||500;
  function setOrbit(next) {
    if(disposed)return;
    orbit=getOrbit(next,0,0);fit(width,height);invalidate();
  }
  signal?.addEventListener('abort',dispose,{once:true});
  try {
    assertActive();
    const {THREE,GLTFLoader}=await loadRuntime();
    assertActive();
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(view.devicePixelRatio||1,1.5));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    const canvas=renderer.domElement;
    canvas.className='comb-canvas';canvas.style.touchAction='pan-y pinch-zoom';
    canvas.setAttribute?.('aria-hidden','true');
    canvas.addEventListener('webglcontextlost',contextLost);
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(34,1,.01,20);
    scene.add(new THREE.HemisphereLight(0xffffff,0x84917e,2.0));
    const light=new THREE.DirectionalLight(0xffffff,2.5);light.position.set(-2,3,4);scene.add(light);
    const loaded=await new GLTFLoader().loadAsync(manifest.modelUrl);
    model=loaded.scene;
    if(disposed || signal?.aborted){disposeObject(model);assertActive();}
    for(const part of manifest.parts) {
      const matches=[];model.traverse(node=>{if(node.name===part.nodeName)matches.push(node);});
      if(matches.length!==1)throw Error('Missing or duplicate component '+part.nodeName);
      const node=matches[0];let meshes=0;node.traverse(child=>{if(child.isMesh)meshes++;});
      if(!meshes)throw Error('Empty component '+part.nodeName);
      parts.push({node,base:node.position.toArray(),offset:part.explodedOffset});
    }
    scene.add(model);
    const box=new THREE.Box3().setFromObject(model);
    for(const part of parts)part.node.position.fromArray(getPartPosition(part.base,part.offset,0));
    box.union(new THREE.Box3().setFromObject(model));
    for(const part of parts)part.node.position.fromArray(part.base);
    sphere=box.getBoundingSphere(new THREE.Sphere());
    if(!Number.isFinite(sphere.radius)||sphere.radius<=0)throw Error('Comb geometry has no valid bounds.');
    fit(width,height);
    renderer.render(scene,camera);
    assertActive();mount.append(canvas);
    unbind=bindRotationInput(canvas,(dx,dy)=>setOrbit(getOrbit(orbit,dx,dy)));
    return {
      setAssembly(progress) {
        if(disposed)return;
        for(const part of parts)part.node.position.fromArray(getPartPosition(part.base,part.offset,progress));
        invalidate();
      },
      setOrbit,
      getOrbit(){return {...orbit};},
      resize(nextWidth,nextHeight){if(disposed)return;width=nextWidth;height=nextHeight;fit(width,height);invalidate();},
      setVisible(next){if(disposed)return;visible=Boolean(next);if(!visible && frame!==null){view.cancelAnimationFrame(frame);frame=null;}else if(visible)invalidate();},
      dispose
    };
  }catch(error){dispose();throw error;}
}
