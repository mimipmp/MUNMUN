export function classifyTouch(dx,dy) {
  if (Math.max(Math.abs(dx),Math.abs(dy))<8) return 'pending';
  return Math.abs(dx)>Math.abs(dy) ? 'rotate' : 'scroll';
}

export function bindRotationInput(element,onDrag) {
  let gesture=null;
  function release() {
    if (gesture && element.hasPointerCapture?.(gesture.id)) {
      try {element.releasePointerCapture(gesture.id);} catch { /* Native scrolling may already release it. */ }
    }
    gesture=null;
  }
  function down(event) {
    if (event.isPrimary===false) {release();return;}
    if (event.pointerType==='mouse' && event.button!==0) return;
    release();
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,phase:event.pointerType==='touch'?'pending':'rotate'};
    if(gesture.phase==='rotate')element.setPointerCapture?.(event.pointerId);
  }
  function move(event) {
    if(!gesture || event.pointerId!==gesture.id || gesture.phase==='scroll')return;
    if(gesture.phase==='pending') {
      gesture.phase=classifyTouch(event.clientX-gesture.x,event.clientY-gesture.y);
      if(gesture.phase!=='rotate')return;
      element.setPointerCapture?.(event.pointerId);
    }
    const dx=event.clientX-gesture.lastX,dy=event.clientY-gesture.lastY;
    gesture.lastX=event.clientX;gesture.lastY=event.clientY;
    onDrag(dx,dy);
  }
  function end(event){if(event.pointerId===gesture?.id)release();}
  const handlers={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for(const [type,handler] of Object.entries(handlers))element.addEventListener(type,handler);
  return ()=>{release();for(const [type,handler] of Object.entries(handlers))element.removeEventListener(type,handler);};
}
