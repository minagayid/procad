// This validates bounded geometry only; it neither reconstructs nor calibrates anatomy.
const wasmUrl = new URL('./mesh-guard.wasm', import.meta.url);
const descriptions = [
  'Validated',
  'Mesh size or layout is invalid',
  'Vertex is nonfinite or outside the normalized cube',
  'Mesh has no extent on at least one axis',
  'Triangle references a missing vertex',
  'Triangle repeats a vertex or has zero area',
];

export function meshGuardFromInstance(instance) {
  const {begin, points_offset, indices_offset, validate_current, memory} = instance.exports;
  return ({points, indices}) => {
    if (begin(points.length, indices.length) !== 0) throw Error(descriptions[1]);
    // Reject JS values that would otherwise be rounded/wrapped by Uint32Array.set.
    if (!indices.every(i => Number.isInteger(i) && i >= 0 && i <= 0xffffffff)) throw Error(descriptions[4]);
    new Float64Array(memory.buffer, points_offset(), points.length).set(points);
    new Uint32Array(memory.buffer, indices_offset(), indices.length).set(indices);
    const result = validate_current();
    if (result !== 0) throw Error(descriptions[result] ?? 'Unknown mesh validation result');
    return 'rust-wasm-normalized-geometry-v1';
  };
}
let guardLoad;
export async function validateMeshForExport(surface) {
  guardLoad ??= (async () => {
    const response = await fetch(wasmUrl);
    if (!response.ok) throw Error('Rust mesh validator unavailable');
    const {instance} = await WebAssembly.instantiate(await response.arrayBuffer());
    return meshGuardFromInstance(instance);
  })().catch(() => {
    guardLoad = undefined; // A failed asset fetch can be retried on a new reconstruction.
    throw Error('Rust mesh validator unavailable. Export disabled.');
  });
  return (await guardLoad)(surface);
}

