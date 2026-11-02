export const MODEL_URL = '/assets/models/comb/munmun-comb-v1.glb';
export const MANIFEST_URL = '/assets/models/comb/assembly.json';
export const PART_IDS = Object.freeze(['FH01','FH02','FH03','FH04','FH06']);

export function validateManifest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['Assembly manifest must be an object.'];
  const errors = [];
  if (value.schemaVersion !== 1) errors.push('Unsupported assembly manifest version.');
  if (value.modelUrl !== MODEL_URL) errors.push('Assembly model URL must be the local approved asset.');
  if (!Array.isArray(value.parts) || value.parts.length !== PART_IDS.length) errors.push('Assembly must contain all five verified parts.');
  const ids = new Set(), names = new Set();
  let hasOffset = false;
  for (const part of Array.isArray(value.parts) ? value.parts : []) {
    if (!part || !PART_IDS.includes(part.id) || part.nodeName !== part.id || ids.has(part.id) || names.has(part.nodeName)) errors.push('Invalid or duplicate assembly part.');
    ids.add(part?.id); names.add(part?.nodeName);
    const offset = part?.explodedOffset;
    if (!Array.isArray(offset) || offset.length !== 3 || !offset.every(Number.isFinite)) errors.push('Assembly offsets must be finite 3D vectors.');
    else if (offset.some(x => x !== 0)) hasOffset = true;
  }
  if (PART_IDS.some(id => !ids.has(id))) errors.push('A verified assembly part is missing.');
  if (!hasOffset) errors.push('Assembly must have a separated pose.');
  return errors;
}
