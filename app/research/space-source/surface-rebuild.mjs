export function rustSurfaceFromInstance(instance) {
  const {grid_offset,rebuild_export,points_offset,points_len,indices_offset,indices_len,memory}=instance.exports;
  return function surfaceFromLogitsRust(logits, threshold=0) {
    if (logits.length !== 32**3) throw Error("Unexpected output volume.");
    const start=grid_offset(); // First access may allocate and grow WASM memory.
    new Float64Array(memory.buffer,start,logits.length).set(logits);
    const occupied=rebuild_export(threshold);
    if (!occupied) throw Error("The checkpoint produced an empty volume.");
    // Rebuild may grow memory. Read the buffers only after rebuild, copy typed arrays to keep the exact precision without sharing mutable WASM memory.
    const points=new Float64Array(memory.buffer,points_offset(),points_len()).slice();
    const indices=new Uint32Array(memory.buffer,indices_offset(),indices_len()).slice();
    return {points,indices,occupied};
  };
}

const rebuildUrl = new URL('./surface-rebuild.wasm', import.meta.url);
let rebuildLoad;
export async function rebuildMeshInRust(logits) {
  rebuildLoad ??= (async () => {
    const response = await fetch(rebuildUrl);
    if (!response.ok) throw Error('Rust surface builder unavailable');
    const {instance} = await WebAssembly.instantiate(await response.arrayBuffer());
    return rustSurfaceFromInstance(instance);
  })().catch(() => {
    rebuildLoad = undefined; // A failed asset fetch can be retried on a new reconstruction.
    throw Error('Rust surface builder unavailable. Export disabled.');
  });
  return (await rebuildLoad)(logits);
}
