import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {surfaceFromLogits} from '../core.js';
import {rustSurfaceFromInstance} from '../surface-rebuild.mjs';
const {instance,module}=await WebAssembly.instantiate(await readFile(new URL('../assets/surface-rebuild.wasm',import.meta.url)));
assert.deepEqual(WebAssembly.Module.imports(module),[]);
const rebuild=rustSurfaceFromInstance(instance);
const N=32**3;
const fixtures={
 'corner singleton':()=>{const q=new Float32Array(N);q[0]=1;return q;},
 'opposite corners':()=>{ const q=new Float32Array(N); q[0]=q[N-1]=1;return q;},
 'adjacent cubes':()=>{const q=new Float32Array(N);q[156]=q[157]=1;return q;},
 'solid cube':()=>new Float32Array(N).fill(1),
 'checkerboard':()=>Float32Array.from({length:N},(_,i)=>(i+Math.floor(i/32)+Math.floor(i/1024))%2?1:-1),
 'fixed pseudo-random lattice':()=>{let a=42;return Float32Array.from({length:N},()=>{a=(1664525*a+1013904223)>>>0;return a%23===0?.25000001:.2;});},
 'nonfinite branch parity':()=>{const q=new Float64Array(N);q[0]=NaN;q[7]=Infinity;q[8]=-Infinity;q[11]=1;return q;}
};
for(const [name,load] of Object.entries(fixtures)) test(name,()=>{
  const q=load();
  const th=name.includes('random')?.2:0;
  const result=rebuild(q,th), expected=surfaceFromLogits(q,th);
  assert.deepEqual(result,{points:Float64Array.from(expected.points),indices:Uint32Array.from(expected.indices),occupied:expected.occupied});
});
test('empty and invalid grids preserve errors',()=>{
  for(const q of [new Float32Array(N),new Float32Array(N-1)]){
    let expected;try{surfaceFromLogits(q);}catch(e){expected=e.message;}
    assert.throws(()=>rebuild(q),{message:expected});
  }
});

test('retains stable typed mesh data through consecutive reallocations',()=>{
  const a=rebuild(fixtures['corner singleton']()), copy={points:a.points.slice(),indices:a.indices.slice(),occupied:a.occupied};
  rebuild(fixtures.checkerboard());
  assert.deepEqual(a,copy);
});
