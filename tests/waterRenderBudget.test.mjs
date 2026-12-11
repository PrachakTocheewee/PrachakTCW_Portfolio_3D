import test from 'node:test';import assert from 'node:assert/strict';import {renderPixelRatio,withExistingShadows,createPondCaptureBudget} from '../public/3d-lab/water-render-budget.js';
test('high DPI render resolution stays within each tier pixel budget',()=>{for(const [tier,budget] of [['High',2800000],['Medium',1300000],['Low',650000]])for(const [w,h] of [[390,844],[1366,768],[3840,2160]]){const r=renderPixelRatio(w,h,3,tier);assert.ok(r>0&&r<=2);assert.ok(w*h*r*r<=budget+.01)}});
test('nested water captures preserve existing shadow maps and restore settings even on errors',()=>{const r={shadowMap:{autoUpdate:true,needsUpdate:true}};assert.equal(withExistingShadows(r,()=>{assert.equal(r.shadowMap.autoUpdate,false);assert.equal(r.shadowMap.needsUpdate,false);return 7}),7);assert.deepEqual(r.shadowMap,{autoUpdate:true,needsUpdate:true});assert.throws(()=>withExistingShadows(r,()=>{throw Error('capture')}));assert.deepEqual(r.shadowMap,{autoUpdate:true,needsUpdate:true});});

test('pond reuses settled-camera captures and refreshes on projection, motion, or scene changes',()=>{
 const budget=createPondCaptureBudget('Low');
 const projection=[1],transform=[1];
 assert.deepEqual(Array.from({length:6},()=>budget.consume(projection,transform)),[true,false,false,true,false,false]);
 assert.equal(budget.consume(projection,transform),true);
 assert.equal(budget.consume([2],transform),true);
 assert.equal(budget.consume([2],[1.001]),true);
 assert.equal(budget.consume([2],[1.00101]),false);
 assert.equal(budget.consume([2],[1.00101],true),true);
 budget.invalidate();
 assert.equal(budget.consume([2],[1.00101]),true);
 const high=createPondCaptureBudget('High');
 assert.equal(high.consume(projection,transform),true);
 assert.equal(high.consume(projection,transform),true);
});
