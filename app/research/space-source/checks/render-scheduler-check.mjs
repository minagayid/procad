import test from 'node:test';
import assert from 'node:assert/strict';
import {createRenderScheduler} from '../render-scheduler.mjs';

test('no idle frames; bursts coalesce, later input paints once', () => {
  const queue=[];
  let painted=0;
  const invalidate=createRenderScheduler(fn=>queue.push(fn),()=>painted++);
  assert.equal(queue.length,0);
  invalidate(); invalidate(); invalidate();
  assert.equal(queue.length,1);
  queue.shift()();
  assert.equal(painted,1);
  assert.equal(queue.length,0);
  invalidate(); queue.shift()();
  assert.equal(painted,2);
  assert.equal(queue.length,0);
});
test('damping can request a single next frame, then settles', () => {
  const queue=[];
  let painted=0;
  const invalidate=createRenderScheduler(fn=>queue.push(fn),()=>{
    if (++painted<4) { invalidate(); invalidate(); }
  });
  invalidate();
  for(let i=0;i<4;i++) {
    assert.equal(queue.length,1);
    queue.shift()();
  }
  assert.equal(painted,4);
  assert.equal(queue.length,0);
});
