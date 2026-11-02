import {translations} from '../content.js';
import {MANIFEST_URL,validateManifest} from './model.js';
import {getAssemblyProgress,getEffectiveAssembly} from './motion.js';

const controllers=new WeakMap();
export function initCombSection(root,loadViewer=()=>import('./viewer.js')) {
  const section=root.querySelector('#inside-munmun');
  if(!section)return null;
  if(controllers.has(section))return controllers.get(section);
  const view=root.defaultView,presentation=section.querySelector('[data-comb-presentation]'),stage=section.querySelector('[data-comb-stage]');
  const fallback=section.querySelector('[data-comb-fallback]'),status=section.querySelector('[data-comb-status]'),range=section.querySelector('[data-comb-assembly]'),controls=section.querySelector('[data-comb-controls]');
  const actions=Object.fromEntries([...section.querySelectorAll('[data-comb-action]')].map(element=>[element.dataset.combAction,element]));
  const motion=view.matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[],layoutFrames=new Set();
  let layoutProtected=false,layoutEpoch=0,recordedHeight=null;
  let viewer=null,attempt=null,observer,resizeObserver,frame=null,disposed=false,serial=0,manual=null,manualMode=null,lastScroll=view.scrollY,lastSize='';
  function listen(target,type,handler,options){target.addEventListener(type,handler,options);cleanups.push(()=>target.removeEventListener(type,handler,options));}
  function rememberHeight(height,scrollY){
    if(scrollY===undefined && recordedHeight!==null && Math.abs(recordedHeight-height)<.5)return;
    try{
      const previous=view.history?.state;
      if(!view.history?.replaceState || (previous!==null && typeof previous!=='object') || Array.isArray(previous))return;
      view.history.replaceState({...previous,munmunComb:height>0?{height,...(Number.isFinite(scrollY)?{scrollY}:{} )}:null},'');
      recordedHeight=height;
    }catch { /* History can be unavailable; normal loading still works. */ }
  }
  function protectLayout(){
    const epoch=++layoutEpoch;layoutProtected=true;
    Promise.resolve(root.fonts?.ready).then(()=>{
      if(disposed)return;
      const first=view.requestAnimationFrame(()=>{
        layoutFrames.delete(first);
        const second=view.requestAnimationFrame(()=>{layoutFrames.delete(second);if(epoch===layoutEpoch)layoutProtected=false;});
        layoutFrames.add(second);
      });
      layoutFrames.add(first);
    });
  }
  function localize(){
    const key='comb.'+(section.dataset.combState==='ready' && manualMode?'readyManual':section.dataset.combState);
    status.dataset.i18n=key;status.textContent=translations[root.documentElement.lang==='th'?'th':'en'][key];
  }
  function state(value){
    section.dataset.combState=value;stage.setAttribute('aria-busy',String(value==='loading'));
    fallback.hidden=value==='ready';controls.hidden=value!=='ready';actions.load.hidden=value!=='idle';actions.retry.hidden=value!=='error';
    localize();
  }
  function measure(){
    frame=null;
    if(disposed || !viewer)return;
    const header=root.querySelector('.site-header')?.getBoundingClientRect().height||0;
    section.style.setProperty('--comb-header-height',header+'px');
    stage.style.height='';
    const available=view.innerHeight-header;
    let presentationHeight=presentation.getBoundingClientRect().height;
    const overflow=Math.max(presentationHeight,presentation.scrollHeight||0)-available;
    const stageHeight=stage.clientHeight||stage.getBoundingClientRect().height;
    if(!motion.matches && overflow>0 && stageHeight-overflow>=160){
      stage.style.height=(stageHeight-overflow)+'px';
      presentationHeight=presentation.getBoundingClientRect().height;
    }
    const fits=Math.max(presentationHeight,presentation.scrollHeight||0)<=available+1;
    const nextMode=motion.matches || !fits;
    manualMode=nextMode;localize();
    section.style.setProperty('--comb-header-height',header+'px');
    section.style.setProperty('--comb-presentation-height',presentationHeight+'px');
    section.style.setProperty('--comb-travel',Math.max(view.innerHeight,480)+'px');
    section.classList.toggle('is-comb-enhanced',!manualMode);
    const rect=section.getBoundingClientRect();
    rememberHeight(manualMode?0:rect.height);
    const scrollProgress=getAssemblyProgress(rect.top,rect.height,presentationHeight,header);
    const progress=getEffectiveAssembly(scrollProgress,manual,manualMode);
    section.dataset.combProgress=String(progress);range.value=String(Math.round(progress*100));
    const visible=!root.hidden && rect.bottom>header && rect.top<view.innerHeight;
    viewer.setVisible(visible);
    const width=stage.clientWidth||stage.getBoundingClientRect().width,height=stage.clientHeight||stage.getBoundingClientRect().height;
    const size=width+'x'+height;
    if(size!==lastSize){lastSize=size;viewer.resize(width,height);}
    viewer.setAssembly(progress);
  }
  function schedule(){if(!disposed && viewer && frame===null)frame=view.requestAnimationFrame(measure);}
  function fail(error,id){
    if(disposed || id!==serial)return;
    viewer?.dispose();viewer=null;lastSize='';
    section.style.minHeight='';section.classList.remove('is-comb-enhanced');rememberHeight(0);state('error');
  }
  async function start(){
    if(disposed || section.dataset.combState!=='idle')return;
    const id=++serial;attempt=new (view.AbortController||AbortController)();state('loading');
    try{
      const [module,response]=await Promise.all([loadViewer(),view.fetch(MANIFEST_URL,{signal:attempt.signal})]);
      if(disposed || id!==serial)return;
      if(!response.ok)throw Error('Assembly manifest unavailable.');
      const manifest=await response.json(),errors=validateManifest(manifest);
      if(errors.length)throw Error(errors.join(' '));
      if(disposed || id!==serial)return;
      const created=await module.createCombViewer({mount:stage,manifest,signal:attempt.signal,onUnavailable:error=>fail(error,id)});
      if(disposed || id!==serial){created.dispose();return;}
      viewer=created;section.style.minHeight='';state('ready');measure();
    }catch(error){fail(error,id);}
  }
  // Restored pixel offsets need the previous geometry before lazy-loading can see the section.
  try{
    const navigation=view.performance?.getEntriesByType('navigation')?.[0]?.type;
    const saved=view.history?.state?.munmunComb;
    const height=saved?.height;
    if(['reload','back_forward'].includes(navigation) && !motion.matches && Number.isFinite(height) && height>0){
      section.style.minHeight=height+'px';recordedHeight=height;
      if(Number.isFinite(saved.scrollY)){
        section.getBoundingClientRect(); // Flush anchoring before restoring the saved pixel offset.
        view.scrollTo({top:saved.scrollY,behavior:'instant'});
      }
    }
  }catch { /* A fresh visit keeps the ordinary fallback geometry. */ }
  for(const [action,button] of Object.entries(actions))listen(button,'click',()=>{
    if(action==='load'){void start();return;}
    if(action==='retry'){attempt?.abort();state('idle');void start();return;}
    if(!viewer)return;
    const orbit=viewer.getOrbit();
    viewer.setOrbit(action==='reset'?{yaw:35,pitch:15}:{...orbit,yaw:orbit.yaw+(action==='left'?-15:15)});
  });
  listen(section,'focusin',()=>{void start();});
  listen(range,'input',()=>{manual=Math.min(1,Math.max(0,Number(range.value)/100));measure();});
  listen(view,'scroll',()=>{
    if(view.scrollY!==lastScroll){lastScroll=view.scrollY;if(!manualMode && !layoutProtected)manual=null;}
    schedule();
  },{passive:true});
  listen(view,'pagehide',()=>{if(viewer)rememberHeight(manualMode?0:section.getBoundingClientRect().height,view.scrollY);});
  listen(view,'resize',()=>{protectLayout();schedule();});
  listen(view,'wheel',()=>{layoutProtected=false;},{passive:true});
  listen(view,'touchmove',()=>{layoutProtected=false;},{passive:true});
  listen(view,'keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key) && !['INPUT','SELECT','TEXTAREA'].includes(event.target?.tagName))layoutProtected=false;});
  listen(root,'visibilitychange',()=>{if(root.hidden)viewer?.setVisible(false);else schedule();});
  listen(root,'munmun:languagechange',()=>{protectLayout();localize();schedule();});
  listen(motion,'change',()=>{manual=null;measure();});
  if(view.IntersectionObserver){
    observer=new view.IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){void start();schedule();}
      else schedule();
    },{rootMargin:'300px 0px',threshold:0});
    observer.observe(section);
  }
  if(view.ResizeObserver){resizeObserver=new view.ResizeObserver(schedule);resizeObserver.observe(presentation);}
  state('idle');
  const controller={dispose(){
    if(disposed)return;disposed=true;serial++;attempt?.abort();viewer?.dispose();viewer=null;
    if(frame!==null)view.cancelAnimationFrame(frame);frame=null;
    layoutFrames.forEach(id=>view.cancelAnimationFrame(id));layoutFrames.clear();
    observer?.disconnect();resizeObserver?.disconnect();cleanups.forEach(cleanup=>cleanup());
    section.style.minHeight='';section.classList.remove('is-comb-enhanced');rememberHeight(0);fallback.hidden=false;controls.hidden=true;actions.load.hidden=true;actions.retry.hidden=true;
    controllers.delete(section);
  }};
  controllers.set(section,controller);
  return controller;
}
