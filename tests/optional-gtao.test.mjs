import test from 'node:test';
import assert from 'node:assert/strict';
import {createOptionalGTAO} from '../public/3d-lab/optional-gtao.mjs';
function fixture(){let direct=0,draw=0,freed=0;class Pass{dispose(){freed++}}class Composer extends Pass{addPass(){}setSize(){}render(){draw++}}return {renderer:{render(){direct++}},scene:{},camera:{},width:800,height:600,load:async()=>[{EffectComposer:Composer},{RenderPass:Pass},{GTAOPass:Pass},{OutputPass:Pass}],counts:()=>[direct,draw,freed]}}
test('disabled never imports',async()=>{const f=fixture();const p=await createOptionalGTAO({...f,load:()=>{throw Error('unexpected')}});p.render();assert.equal(p.tier,'direct');assert.deepEqual(f.counts(),[1,0,0])});
test('enabled renders and disposes once',async()=>{const f=fixture();const p=await createOptionalGTAO({...f,enabled:true});assert.equal(p.tier,'gtao');p.render();p.dispose();p.dispose();assert.deepEqual(f.counts(),[0,1,4]);assert.throws(()=>p.render())});
test('import failure falls back',async()=>{const f=fixture();const p=await createOptionalGTAO({...f,enabled:true,load:async()=>{throw Error('missing')}});p.render();assert.equal(p.reason,'missing');assert.deepEqual(f.counts(),[1,0,0])});
