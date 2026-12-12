import { test } from 'node:test';
import assert from 'node:assert/strict';
import {validateProjections as check} from './projection-guard.mjs';
const image = (value=1) => {
  const values = new Float32Array(4096);
  values[100] = value;
  return {width:64,height:64,values};
};
for(const [name,a,c,reason] of [
  ['valid',image(),image(2)], ['blank A',image(0),image(),/Blank/],
  ['blank C',image(),image(0),/Blank/],['same',image(),image(),/Duplicate/],
  ['missing A',null,image(),/Missing/], ['missing C',image(),null,/Missing/],
  ['not finite',image(NaN),image(),/Invalid pixel values/],
  ['negative',image(-1),image(),/Invalid pixel values/],
  ['wrong length',{...image(),width:65},image(),/dimensions/],
  ['different size',image(),{width:65,height:64,values:new Float32Array(65*64)},/same dimensions/]
]) test(name,()=> {
  const run=()=>check([a,null,c],[0,2]);
  if(reason) assert.throws(run,reason); else assert.doesNotThrow(run);
});
test('single and triple modes',()=>{
  assert.throws(()=>check([null,image(0)],[1]),/Blank/);
  assert.throws(()=>check([image(),image(2),image()],[0,1,2]),/Duplicate/);
  assert.doesNotThrow(()=>check([image(),image(2),image(3)],[0,1,2]));
  assert.doesNotThrow(()=>check([null,image()],[1]));
});