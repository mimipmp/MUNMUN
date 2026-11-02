const clamp = value => Number.isFinite(value) ? Math.min(1,Math.max(0,value)) : 1;
const vector = value => Array.isArray(value) && value.length===3 && value.every(Number.isFinite);

export function getAssemblyProgress(top,sectionHeight,stageHeight,headerHeight) {
  if (![top,sectionHeight,stageHeight,headerHeight].every(Number.isFinite) || sectionHeight<=stageHeight) return 1;
  return clamp((headerHeight-top)/(sectionHeight-stageHeight));
}
export function getPartPosition(base,offset,progress) {
  if (!vector(base)) return [0,0,0];
  if (!vector(offset)) return [...base];
  const p=clamp(progress), separated=1-p*p*(3-2*p);
  return base.map((value,axis)=>value+offset[axis]*separated);
}
export function getOrbit(start,dx,dy) {
  if (![start?.yaw,start?.pitch,dx,dy].every(Number.isFinite)) return {yaw:35,pitch:15};
  return {yaw:start.yaw+dx*.3,pitch:Math.max(-80,Math.min(80,start.pitch+dy*.3))};
}
export function getEffectiveAssembly(scrollProgress,manualProgress,manualMode) {
  if (manualProgress!==null && Number.isFinite(manualProgress)) return clamp(manualProgress);
  return manualMode ? 1 : clamp(scrollProgress);
}
